/**
 * The orchestration engine: flows (DAGs of agent steps) → flow runs → real
 * agent sessions through the task engine's guest-task lane.
 *
 * Design contract (docs/FLOWS-DESIGN.md): a minimal control plane — DAG, ready
 * launch, per-step settlement, evaluator–optimizer review rounds — on top of
 * the file/artifact data plane the task engine already provides. A step is
 * never "done" because a message was sent; it settles only when its Run
 * record lands a terminal status.
 *
 * Owns:
 *  - the flow book (definitions) and the flow-run ledger (persisted in the
 *    same store file as tasks/runs)
 *  - its own re-armed scheduler timer (mirrors the task engine, same helpers)
 *  - the DAG advance loop and review rounds
 *  - guest task registration with the task engine
 */

import { randomUUID } from 'node:crypto'

import type {
  ApiErr,
  ApiResult,
  Flow,
  FlowRun,
  FlowRunFilter,
  FlowStep,
  FlowStepRun,
  ReviewSpec,
  Run,
  RunTrigger,
  ScheduleSpec,
  Task,
} from '../shared/types.ts'
import { FLOW_TEMPLATES } from './flow-templates.ts'
import type { TaskEngine } from './engine.ts'
import type { TaskStore } from './store.ts'
import {
  assertTimeZone,
  nextOccurrence,
  previousOccurrence,
  withinWindow,
} from './time.ts'

const MAX_FLOW_RUNS = 200
const MAX_STEP_OUTPUT = 2000
const MAX_STEPS = 64
const TIMER_CEILING_MS = 30_000

export interface FlowEngineOptions {
  dataRoot: string
  graceSeconds: number
  log: (level: 'info' | 'warn' | 'error', text: string) => void
  clock?: () => number
}

export class FlowEngine {
  private readonly engine: TaskEngine
  private readonly store: TaskStore
  private readonly options: FlowEngineOptions
  private readonly now: () => number

  private timer: ReturnType<typeof setTimeout> | null = null
  private listeners = new Set<() => void>()
  private settled = new Set<string>()
  private guestsByStep = new Map<string, Set<string>>() // `${flowRunId}:${stepId}` -> guest task ids
  private stopArmed = new Set<string>() // flowRunIds with onFail:stop already hit
  private advancing = false
  private disposeOff: (() => void) | null = null
  private disposed = false

  constructor(engine: TaskEngine, store: TaskStore, options: FlowEngineOptions) {
    this.engine = engine
    this.store = store
    this.options = options
    this.now = options.clock ?? (() => Date.now())
  }

  /* ------------------------------------------------------------------ life */

  start(): void {
    // `start()` is called from an async continuation after the task engine
    // resolves; a reload in that window would otherwise re-attach this disposed
    // generation's listener and let a dead orchestrator keep advancing steps.
    if (this.disposed) return
    // Step settlement rides the task engine's change signal: finish() persists
    // the Run record *before* notify fires, so store.runs already shows the
    // final status when we look.
    this.disposeOff = this.engine.onChange(() => this.onEngineChange())
    this.reconcileOrphans()
    for (const flow of this.store.flows) this.tryRecomputeFlow(flow, this.now())
    this.arm()
    this.log('info', `编排引擎已启动：${this.store.flows.length} 个编排，${this.store.flowRuns.length} 条执行记录`)
  }

  dispose(): void {
    this.disposed = true
    if (this.timer !== null) clearTimeout(this.timer)
    this.timer = null
    if (this.disposeOff !== null) {
      try {
        this.disposeOff()
      } catch {
        /* listener already gone */
      }
      this.disposeOff = null
    }
    for (const ids of this.guestsByStep.values()) {
      for (const id of ids) this.engine.forgetGuest(id)
    }
    this.guestsByStep.clear()
    this.listeners.clear()
  }

  onChange(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private notify(): void {
    for (const listener of this.listeners) {
      try {
        listener()
      } catch {
        /* a broken subscriber must not break the engine */
      }
    }
  }

  private log(level: 'info' | 'warn' | 'error', text: string): void {
    this.options.log(level, text)
  }

  private persist(): void {
    if (this.disposed) return
    try {
      this.store.flush()
    } catch (error) {
      this.log('error', `写入编排存储失败：${(error as Error).message}`)
    }
  }

  /**
   * A fresh process cannot resume a DAG that was mid-flight; close those flow
   * runs honestly, the same way the task engine closes orphan runs.
   */
  private reconcileOrphans(): void {
    const at = new Date(this.now()).toISOString()
    let touched = false
    for (const flowRun of this.store.flowRuns) {
      if (flowRun.status !== 'running') continue
      flowRun.status = 'interrupted'
      flowRun.endedAt = at
      flowRun.durationMs = flowRun.startedAt === null ? null : Math.max(0, this.now() - Date.parse(flowRun.startedAt))
      flowRun.error = '宿主在执行过程中退出或插件被重载，本次编排未完成'
      flowRun.log.push({ at, level: 'error', text: '启动时发现上次编排没有结局，标记为中断' })
      for (const step of flowRun.steps) {
        if (step.status === 'launched' || step.status === 'reviewing' || step.status === 'pending') {
          step.status = 'cancelled'
          step.error = '编排被中断'
          this.forgetStepGuests(flowRun.id, step.stepId)
        }
      }
      touched = true
    }
    if (touched) {
      this.persist()
      this.notify()
      this.log('warn', '上次退出时有编排执行没有结局，已按「中断」收尾')
    }
  }

  /* -------------------------------------------------------------- snapshot */

  flows(): Flow[] {
    return [...this.store.flows].sort((left, right) => left.createdAt.localeCompare(right.createdAt))
  }

  flowRuns(): FlowRun[] {
    return [...this.store.flowRuns].sort((left, right) => right.createdAt.localeCompare(left.createdAt))
  }

  listFlowRuns(filter?: FlowRunFilter): FlowRun[] {
    let runs = this.flowRuns()
    if (filter?.status !== undefined && filter.status !== 'all') {
      runs = runs.filter((run) => run.status === filter.status)
    }
    if (filter?.flowId !== undefined && filter.flowId !== 'all') {
      runs = runs.filter((run) => run.flowId === filter.flowId)
    }
    return runs.slice(0, filter?.limit ?? 100)
  }

  findFlowRun(flowRunId: string): FlowRun | null {
    return this.store.flowRuns.find((run) => run.id === flowRunId) ?? null
  }

  findFlow(flowId: string): Flow | null {
    return this.store.flows.find((flow) => flow.id === flowId) ?? null
  }

  flowByIdOrName(key: string): Flow | null {
    const wanted = key.trim()
    if (wanted.length === 0) return null
    const byId = this.store.flows.find((flow) => flow.id === wanted)
    if (byId !== undefined) return byId
    const lower = wanted.toLowerCase()
    const exact = this.store.flows.filter((flow) => flow.name.toLowerCase() === lower)
    if (exact.length === 1) return exact[0] as Flow
    const partial = this.store.flows.filter((flow) => flow.name.toLowerCase().includes(lower))
    return partial.length === 1 ? (partial[0] as Flow) : null
  }

  templates(): typeof FLOW_TEMPLATES {
    return FLOW_TEMPLATES
  }

  /* ------------------------------------------------------------- mutations */

  saveFlow(input: Flow): ApiResult<Flow> {
    const existing = this.store.flows.find((flow) => flow.id === input.id)
    let flow: Flow
    try {
      flow = normalizeFlow(input, existing, this.engine.validationDefaults())
    } catch (error) {
      return { ok: false, code: 'invalid_flow', message: (error as Error).message }
    }
    if (existing === undefined) this.store.flows.push(flow)
    else Object.assign(existing, flow)
    if (existing !== undefined) {
      // An edited flow keeps running instances as-is; only its schedule moves.
      if (!flow.enabled || flow.schedule === null) flow.nextRunAt = null
      else this.tryRecomputeFlow(flow, this.now())
      const live = this.activeFlowRunOf(flow.id)
      if (live !== null) {
        live.log.push({
          at: new Date(this.now()).toISOString(),
          level: 'warn',
          text: '编排定义在本次执行期间被修改：在途步骤按启动时的定义继续结算',
        })
      }
    } else {
      this.tryRecomputeFlow(flow, this.now())
    }
    this.persist()
    this.notify()
    this.arm()
    return { ok: true, value: flow }
  }

  deleteFlow(id: string): ApiResult<{ id: string }> {
    const index = this.store.flows.findIndex((flow) => flow.id === id)
    if (index === -1) return { ok: false, code: 'flow_not_found', message: '编排不存在' }
    // A running execution of the deleted definition is cancelled first: its
    // step runs would otherwise point at a flow nothing can show.
    for (const flowRun of this.store.flowRuns) {
      if (flowRun.flowId === id && flowRun.status === 'running') this.cancelFlowRun(flowRun.id)
    }
    this.store.flows.splice(index, 1)
    this.persist()
    this.notify()
    this.arm()
    return { ok: true, value: { id } }
  }

  setFlowEnabled(id: string, enabled: boolean): ApiResult<Flow> {
    const flow = this.store.flows.find((entry) => entry.id === id)
    if (flow === undefined) return { ok: false, code: 'flow_not_found', message: '编排不存在' }
    flow.enabled = enabled
    flow.updatedAt = new Date(this.now()).toISOString()
    if (!enabled) flow.nextRunAt = null
    else this.tryRecomputeFlow(flow, this.now())
    this.persist()
    this.notify()
    this.arm()
    return { ok: true, value: flow }
  }

  duplicateFlow(id: string, suffix?: string): ApiResult<Flow> {
    const source = this.store.flows.find((entry) => entry.id === id)
    if (source === undefined) return { ok: false, code: 'flow_not_found', message: '编排不存在' }
    const at = new Date(this.now()).toISOString()
    const copy: Flow = {
      ...structuredClone(source),
      id: randomUUID(),
      name: `${source.name}${suffix ?? '（副本）'}`,
      enabled: false,
      createdAt: at,
      updatedAt: at,
      nextRunAt: null,
      lastRunAt: null,
      lastRunStatus: null,
      lastError: null,
    }
    this.store.flows.push(copy)
    this.persist()
    this.notify()
    return { ok: true, value: copy }
  }

  /**
   * Manual launch. One live execution per flow keeps shared-folder writes and
   * `{{steps.*}}` semantics unambiguous — a second trigger is queued by the
   * caller (schedule catch-up) or rejected loudly for the user.
   */
  runNow(flowId: string, vars?: Record<string, string>): ApiResult<FlowRun> {
    const flow = this.store.flows.find((entry) => entry.id === flowId)
    if (flow === undefined) return { ok: false, code: 'flow_not_found', message: '编排不存在' }
    if (this.activeFlowRunOf(flowId) !== null) {
      return { ok: false, code: 'flow_busy', message: '该编排正在执行中，请等待完成或先取消' }
    }
    const flowRun = this.startFlowRun(flow, 'manual', null, vars ?? {})
    return { ok: true, value: flowRun }
  }

  cancelFlowRun(flowRunId: string): ApiResult<{ flowRunId: string }> {
    const flowRun = this.store.flowRuns.find((run) => run.id === flowRunId)
    if (flowRun === undefined) return { ok: false, code: 'flowrun_not_found', message: '编排执行记录不存在' }
    if (flowRun.status !== 'running') return { ok: false, code: 'flowrun_not_active', message: '该编排执行已结束' }
    const at = new Date(this.now()).toISOString()
    flowRun.log.push({ at, level: 'warn', text: '收到停止请求，正在取消未完成的步骤' })
    for (const step of flowRun.steps) {
      if (step.status === 'launched' || step.status === 'reviewing') {
        this.cancelStepRuns(flowRun, step)
        step.status = 'cancelled'
        step.error = '手动停止'
      } else if (step.status === 'pending') {
        step.status = 'skipped'
        step.error = '编排被取消，未启动'
      }
    }
    flowRun.status = 'cancelled'
    flowRun.endedAt = at
    flowRun.durationMs = flowRun.startedAt === null ? null : Math.max(0, this.now() - Date.parse(flowRun.startedAt))
    flowRun.error = '已手动停止'
    this.pruneFlowRunCaches(flowRun)
    this.persist()
    this.notify()
    return { ok: true, value: { flowRunId } }
  }

  /**
   * Manually retry one step inside a terminal flow run. The target step and
   * every downstream step that never completed successfully (skipped / failed
   * / cancelled) reset to pending; succeeded steps keep their outputs so
   * `{{steps.*}}` references stay meaningful. Not a breakpoint resume — this
   * is a user-triggered re-execution of part of the DAG.
   */
  retryStep(flowRunId: string, stepId: string): ApiResult<{ flowRunId: string; stepId: string }> {
    const flowRun = this.store.flowRuns.find((run) => run.id === flowRunId)
    if (flowRun === undefined) return { ok: false, code: 'flowrun_not_found', message: '编排执行记录不存在' }
    if (flowRun.status === 'running') {
      return { ok: false, code: 'flowrun_not_active', message: '该编排执行还在进行中，请先取消或等待结束' }
    }
    const flow = this.store.flows.find((entry) => entry.id === flowRun.flowId)
    if (flow === undefined) return { ok: false, code: 'flow_not_found', message: '编排定义已删除' }
    const step = flow.steps.find((entry) => entry.id === stepId)
    const stepState = flowRun.steps.find((entry) => entry.stepId === stepId)
    if (step === undefined || stepState === undefined) {
      return { ok: false, code: 'step_not_found', message: `编排定义里已没有步骤「${stepId}」` }
    }
    if (stepState.status === 'pending' || stepState.status === 'launched' || stepState.status === 'reviewing') {
      return { ok: false, code: 'step_not_retryable', message: '该步骤尚未结束' }
    }
    // Downstream reachability over the CURRENT definition: reset only steps
    // that never completed (skipped / failed / cancelled); succeeded
    // downstream keeps its result unless retried explicitly.
    const downstream = new Set<string>()
    const frontier = [step.id]
    while (frontier.length > 0) {
      const current = frontier.pop() as string
      for (const candidate of flow.steps) {
        if (candidate.dependsOn.includes(current) && !downstream.has(candidate.id)) {
          downstream.add(candidate.id)
          frontier.push(candidate.id)
        }
      }
    }
    const at = new Date(this.now()).toISOString()
    const resetIds = new Set<string>([step.id])
    for (const state of flowRun.steps) {
      if (downstream.has(state.stepId) && state.status !== 'succeeded') resetIds.add(state.stepId)
    }
    for (const state of flowRun.steps) {
      if (!resetIds.has(state.stepId)) continue
      state.status = 'pending'
      state.error = null
      state.verdict = null
      state.reviewRounds = 0
      state.reviewCycleRounds = 0
      // A retried producer's stale output must not feed downstream prompts
      // before the new round lands; succeeded downstream keeps its own copy.
      state.output = null
      state.artifactPaths = []
      state.outputRunId = undefined
    }
    this.stopArmed.delete(flowRun.id)
    flowRun.status = 'running'
    flowRun.endedAt = null
    flowRun.durationMs = null
    flowRun.error = null
    flowRun.log.push({
      at,
      level: 'info',
      text: `手动重试步骤「${step.name}」，${resetIds.size - 1} 个下游步骤一并重跑`,
    })
    this.persist()
    this.notify()
    this.advance(flowRun)
    return { ok: true, value: { flowRunId, stepId } }
  }

  clearFlowRuns(flowId?: string): ApiResult<{ removed: number }> {
    const live = new Set(this.store.flowRuns.filter((run) => run.status === 'running').map((run) => run.id))
    const keep = this.store.flowRuns.filter(
      (run) => live.has(run.id) || (flowId !== undefined && run.flowId !== flowId),
    )
    const removed = this.store.flowRuns.length - keep.length
    this.store.flowRuns.splice(0, this.store.flowRuns.length, ...keep)
    this.persist()
    this.notify()
    return { ok: true, value: { removed } }
  }

  private activeFlowRunOf(flowId: string): FlowRun | null {
    return this.store.flowRuns.find((run) => run.flowId === flowId && run.status === 'running') ?? null
  }

  /* -------------------------------------------------------------- scheduler */

  /** Evaluate every enabled flow's schedule once; mirrors TaskEngine.tick. */
  tick(nowMs?: number): void {
    if (this.disposed) return
    const now = nowMs ?? this.now()
    let changed = false
    for (const flow of this.store.flows) {
      if (flow === null || typeof flow !== 'object') continue
      if (!flow.enabled) {
        if (flow.nextRunAt !== null) {
          flow.nextRunAt = null
          changed = true
        }
        continue
      }
      if (flow.schedule === null) {
        if (flow.nextRunAt !== null) {
          flow.nextRunAt = null
          changed = true
        }
        continue
      }
      const scheduled = flow.nextRunAt === null ? Number.NaN : Date.parse(flow.nextRunAt)
      if (!Number.isFinite(scheduled)) {
        this.tryRecomputeFlow(flow, now)
        changed = true
        continue
      }
      if (scheduled > now) continue
      if (!withinWindow(now, flow.startAt, flow.endAt)) {
        this.log('info', `编排「${flow.name}」超出有效期窗口，停止排期`)
        this.tryRecomputeFlow(flow, now)
        changed = true
        continue
      }
      const lateMs = now - scheduled
      const plan = flow.nextRunAt
      this.tryRecomputeFlow(flow, now)
      changed = true
      if (this.activeFlowRunOf(flow.id) !== null) {
        this.log('info', `编排「${flow.name}」上一次执行尚未结束，本次计划不启动`)
        continue
      }
      if (lateMs <= this.options.graceSeconds * 1000) {
        this.startFlowRun(flow, 'schedule', plan, {})
      } else if (flow.missedPolicy === 'catchup') {
        const missed = this.latestMissed(flow, now)
        this.log('info', `编排「${flow.name}」补跑最近一次漏跑（计划 ${missed ?? plan ?? '?'}）`)
        this.startFlowRun(flow, 'catchup', missed ?? plan, {})
      } else {
        this.log('info', `编排「${flow.name}」错过一次计划执行，策略为跳过`)
      }
    }
    if (changed) {
      this.persist()
      this.notify()
    }
    this.arm()
  }

  /**
   * One corrupt persisted flow (bad timezone, impossible cron…) must not kill
   * the whole scheduler tick. Disable it, log loudly, keep looping.
   */
  private tryRecomputeFlow(flow: Flow, fromMs: number): void {
    try {
      this.recomputeFlow(flow, fromMs)
    } catch (error) {
      flow.enabled = false
      flow.nextRunAt = null
      this.log(
        'error',
        `编排「${flow.name}」的排期数据无法解析（${(error as Error).message}），已自动暂停`,
      )
    }
  }

  private recomputeFlow(flow: Flow, fromMs: number): void {
    if (!flow.enabled || flow.schedule === null) {
      flow.nextRunAt = null
      return
    }
    const next = nextOccurrence({
      spec: flow.schedule,
      timeZone: flow.timeZone,
      fromMs,
      anchorMs: Date.parse(flow.createdAt),
    })
    flow.nextRunAt = next === null ? null : new Date(next).toISOString()
  }

  private latestMissed(flow: Flow, now: number): string | null {
    if (flow.schedule === null) return null
    const previous = previousOccurrence({
      spec: flow.schedule,
      timeZone: flow.timeZone,
      atMs: now,
      anchorMs: Date.parse(flow.createdAt),
    })
    if (previous === null) return null
    if (flow.startAt !== null && previous < Date.parse(flow.startAt)) return null
    return new Date(previous).toISOString()
  }

  /** Re-arm the single timer to the nearest pending occurrence. */
  private arm(): void {
    if (this.disposed) return
    if (this.timer !== null) clearTimeout(this.timer)
    this.timer = null
    let soonest = Number.POSITIVE_INFINITY
    const now = this.now()
    for (const flow of this.store.flows) {
      if (!flow.enabled || flow.nextRunAt === null) continue
      const at = Date.parse(flow.nextRunAt)
      if (Number.isFinite(at) && at < soonest) soonest = at
    }
    if (!Number.isFinite(soonest)) return
    const delay = Math.min(Math.max(soonest - now, 0), TIMER_CEILING_MS)
    this.timer = setTimeout(() => {
      this.timer = null
      try {
        this.tick()
      } catch (error) {
        this.log('error', `编排排期失败：${(error as Error).message}`)
        this.arm()
      }
    }, delay)
    ;(this.timer as unknown as { unref?: () => void }).unref?.()
  }

  /* ------------------------------------------------------------- execution */

  private startFlowRun(flow: Flow, trigger: RunTrigger, scheduledFor: string | null, vars: Record<string, string>): FlowRun {
    const at = new Date(this.now()).toISOString()
    const flowRun: FlowRun = {
      id: randomUUID(),
      flowId: flow.id,
      flowName: flow.name,
      status: 'running',
      trigger,
      scheduledFor,
      createdAt: at,
      startedAt: at,
      endedAt: null,
      durationMs: null,
      vars: { ...flow.vars, ...vars },
      steps: flow.steps.map((step) => ({
        stepId: step.id,
        status: 'pending',
        runIds: [],
        round: 0,
        reviewRounds: 0,
        verdict: null,
        output: null,
        artifactPaths: [],
        error: null,
      })),
      error: null,
      log: [{ at, level: 'info', text: `开始编排执行（${flow.steps.length} 个步骤，触发：${trigger}）` }],
    }
    this.store.flowRuns.push(flowRun)
    if (this.store.flowRuns.length > MAX_FLOW_RUNS) {
      // Keep the newest history; live runs are always newest by construction.
      this.store.flowRuns.splice(0, this.store.flowRuns.length - MAX_FLOW_RUNS)
    }
    flow.lastRunAt = at
    this.persist()
    this.notify()
    this.advance(flowRun)
    return flowRun
  }

  /**
   * The DAG settle-check and launch loop. Idempotent and re-entrancy safe:
   * launching a step only appends queue work, so calling advance after any
   * state change converges the flow run to its next stable state.
   */
  private advance(flowRun: FlowRun): void {
    if (this.advancing) {
      // Re-entered through an engine notify while launching; rerun deferred.
      queueMicrotask(() => {
        if (!this.disposed) this.advance(flowRun)
      })
      return
    }
    this.advancing = true
    try {
      const flow = this.store.flows.find((entry) => entry.id === flowRun.flowId)
      if (flow === undefined || flowRun.status !== 'running') return
      const byId = new Map(flow.steps.map((step) => [step.id, step]))
      const stateById = new Map(flowRun.steps.map((step) => [step.stepId, step]))
      let progressed = true
      while (progressed) {
        progressed = false
        for (const stepState of flowRun.steps) {
          if (stepState.status !== 'pending') continue
          const step = byId.get(stepState.stepId)
          if (step === undefined) {
            stepState.status = 'failed'
            stepState.error = '步骤定义不存在'
            progressed = true
            continue
          }
          const deps = step.dependsOn.map((id) => stateById.get(id))
          if (deps.some((dep) => dep === undefined || dep.status === 'pending' || dep.status === 'launched' || dep.status === 'reviewing')) {
            continue
          }
          if (deps.some((dep) => dep === undefined || dep.status === 'failed' || dep.status === 'skipped' || dep.status === 'cancelled')) {
            stepState.status = 'skipped'
            stepState.error = '上游步骤未成功，本步跳过'
            flowRun.log.push({ at: new Date(this.now()).toISOString(), level: 'warn', text: `步骤「${step.name}」因上游未成功而跳过` })
            progressed = true
            continue
          }
          if (this.stopArmed.has(flowRun.id)) {
            stepState.status = 'skipped'
            stepState.error = '存在失败步骤且策略为停止，本步跳过'
            progressed = true
            continue
          }
          this.launchStep(flow, flowRun, step, stepState)
          progressed = true
        }
      }
      this.settle(flowRun)
    } finally {
      this.advancing = false
    }
  }

  /** Terminal bookkeeping once nothing can move forward anymore. */
  private settle(flowRun: FlowRun): void {
    if (flowRun.status !== 'running') return
    const open = flowRun.steps.some(
      (step) => step.status === 'pending' || step.status === 'launched' || step.status === 'reviewing',
    )
    if (open) return
    const at = new Date(this.now()).toISOString()
    const failed = flowRun.steps.filter((step) => step.status === 'failed')
    const cancelled = flowRun.steps.filter((step) => step.status === 'cancelled')
    flowRun.status = failed.length === 0 && cancelled.length === 0 ? 'succeeded' : 'failed'
    flowRun.endedAt = at
    flowRun.durationMs = flowRun.startedAt === null ? null : Math.max(0, this.now() - Date.parse(flowRun.startedAt))
    flowRun.error =
      flowRun.status === 'succeeded'
        ? null
        : [...failed, ...cancelled].map((step) => `${step.stepId}: ${step.error ?? '未成功'}`).join('；')
    flowRun.log.push({
      at,
      level: flowRun.status === 'succeeded' ? 'info' : 'error',
      text: `编排执行结束：${flowRun.status}`,
    })
    const flow = this.store.flows.find((entry) => entry.id === flowRun.flowId)
    if (flow !== undefined) {
      flow.lastRunAt = flowRun.endedAt
      flow.lastRunStatus = flowRun.status
      flow.lastError = flowRun.error === null ? null : { message: flowRun.error, at }
    }
    this.pruneFlowRunCaches(flowRun)
    this.persist()
    this.notify()
  }

  /**
   * In-memory tracking keyed by flowRun id accumulates one entry per settled
   * run; drop it once the flow run is terminal. `guestsByStep` is also scoped
   * to this flow run and any dangling entry is a leak.
   */
  private pruneFlowRunCaches(flowRun: FlowRun): void {
    for (const key of [...this.settled]) {
      if (key.startsWith(`${flowRun.id}:`)) this.settled.delete(key)
    }
    this.stopArmed.delete(flowRun.id)
    for (const key of [...this.guestsByStep.keys()]) {
      if (key.startsWith(`${flowRun.id}:`)) {
        const ids = this.guestsByStep.get(key)
        if (ids !== undefined) for (const id of ids) this.engine.forgetGuest(id)
        this.guestsByStep.delete(key)
      }
    }
  }

  /** Build the guest task for one step round and enqueue it. */
  private launchStep(flow: Flow, flowRun: FlowRun, step: FlowStep, stepState: FlowStepRun, feedback: string | null = null): void {
    stepState.round += 1
    stepState.reviewCycleRounds = (stepState.reviewCycleRounds ?? 0) + 1
    const guestId = `flow:${flowRun.id}:${step.id}:r${stepState.round}`
    const prompt = renderPrompt(step.prompt, {
      flowRun,
      step,
      feedback,
      produced: null,
    })
    const guest = this.guestTask(flow, step, null, guestId, prompt, 'step')
    const result = this.engine.runGuest(guest, {
      flowId: flow.id,
      flowRunId: flowRun.id,
      stepId: step.id,
      role: 'step',
    })
    if (!result.ok) {
      stepState.status = 'failed'
      stepState.error = result.message
      flowRun.log.push({ at: new Date(this.now()).toISOString(), level: 'error', text: `步骤「${step.name}」启动失败：${result.message}` })
      this.noteStepFailure(flowRun, step)
      return
    }
    stepState.status = 'launched'
    stepState.runIds.push(result.value.id)
    this.trackGuest(flowRun.id, step.id, guestId)
    flowRun.log.push({
      at: new Date(this.now()).toISOString(),
      level: 'info',
      text: `步骤「${step.name}」第 ${stepState.round} 轮已启动（运行 ${result.value.id.slice(0, 8)}）`,
    })
    this.persist()
    this.notify()
  }

  /** Launch the reviewer for the step's latest producer output. */
  private launchReview(flow: Flow, flowRun: FlowRun, step: FlowStep, stepState: FlowStepRun, produced: Run): void {
    const review = step.review as ReviewSpec
    stepState.reviewRounds += 1
    const guestId = `flow:${flowRun.id}:${step.id}:rev${stepState.reviewRounds}`
    const prompt = renderPrompt(review.prompt, {
      flowRun,
      step,
      feedback: null,
      produced: {
        output: produced.output ?? '',
        files: produced.artifacts.map((artifact) => artifact.path),
      },
    })
    const guest = this.guestTask(flow, step, review, guestId, prompt, 'review')
    const result = this.engine.runGuest(guest, {
      flowId: flow.id,
      flowRunId: flowRun.id,
      stepId: step.id,
      role: 'review',
    })
    if (!result.ok) {
      stepState.status = 'failed'
      stepState.error = `评审启动失败：${result.message}`
      flowRun.log.push({ at: new Date(this.now()).toISOString(), level: 'error', text: `步骤「${step.name}」评审启动失败：${result.message}` })
      this.noteStepFailure(flowRun, step)
      return
    }
    stepState.status = 'reviewing'
    stepState.runIds.push(result.value.id)
    this.trackGuest(flowRun.id, step.id, guestId)
    flowRun.log.push({
      at: new Date(this.now()).toISOString(),
      level: 'info',
      text: `步骤「${step.name}」进入第 ${stepState.reviewRounds} 轮评审（运行 ${result.value.id.slice(0, 8)}）`,
    })
    this.persist()
    this.notify()
  }

  /**
   * Assemble the Task-shaped guest record. Everything the task engine reads is
   * real: workspace resolution, permission preset, model pin, timeout. The
   * fields that make a task schedulable are deliberately inert.
   */
  private guestTask(flow: Flow, step: FlowStep, overrides: ReviewSpec | null, guestId: string, prompt: string, role: 'step' | 'review'): Task {
    const timeout =
      role === 'review'
        ? (overrides?.timeoutMinutes ?? flow.defaultTimeoutMinutes)
        : (step.timeoutMinutes ?? flow.defaultTimeoutMinutes)
    const model = role === 'review' ? (overrides?.model ?? null) : (step.model ?? null)
    const effort = role === 'review' ? (overrides?.reasoningEffort ?? null) : (step.reasoningEffort ?? null)
    const preset =
      role === 'review'
        ? (overrides?.permissionPreset ?? step.permissionPreset ?? flow.permissionPreset)
        : (step.permissionPreset ?? flow.permissionPreset)
    const at = new Date(this.now()).toISOString()
    return {
      id: guestId,
      name: `${flow.name} · ${step.name}${role === 'review' ? '（评审）' : ''}`,
      prompt,
      attachments: [],
      model,
      modelSource: model === null ? 'legacy' : 'explicit',
      reasoningEffort: effort,
      workspaceId: flow.workspaceId,
      workspace: flow.workspace,
      workspaceSource: flow.workspaceSource,
      sessionMode: 'independent',
      sessionId: null,
      sessionModelKey: null,
      permissionPreset: preset,
      permissionSource: preset === null ? 'legacy' : 'preset',
      permission: flow.permission,
      schedule: { kind: 'once', at: null },
      timeZone: flow.timeZone,
      startAt: null,
      endAt: null,
      missedPolicy: 'skip',
      enabled: false,
      maxRetries: 0,
      timeoutMinutes: timeout,
      createdAt: at,
      updatedAt: at,
      nextRunAt: null,
      lastRunAt: null,
      lastRunStatus: null,
      lastError: null,
      templateId: null,
      legacyIssues: [],
    }
  }

  private trackGuest(flowRunId: string, stepId: string, guestId: string): void {
    const key = `${flowRunId}:${stepId}`
    const set = this.guestsByStep.get(key) ?? new Set<string>()
    set.add(guestId)
    this.guestsByStep.set(key, set)
  }

  private forgetStepGuests(flowRunId: string, stepId: string): void {
    const key = `${flowRunId}:${stepId}`
    const set = this.guestsByStep.get(key)
    if (set === undefined) return
    for (const id of set) this.engine.forgetGuest(id)
    this.guestsByStep.delete(key)
  }

  /** Stop whatever this step has in flight, best effort across both queues. */
  private cancelStepRuns(flowRun: FlowRun, step: FlowStepRun): void {
    for (const runId of step.runIds) {
      const result = this.engine.cancelRun(runId)
      if (!result.ok && result.code !== 'run_not_active') {
        flowRun.log.push({
          at: new Date(this.now()).toISOString(),
          level: 'warn',
          text: `取消运行 ${runId.slice(0, 8)} 失败：${result.message}`,
        })
      }
    }
    this.forgetStepGuests(flowRun.id, step.stepId)
  }

  /* --------------------------------------------------------- settle events */

  /** Task engine state changed: settle finished step/review runs and advance. */
  private onEngineChange(): void {
    if (this.disposed) return
    const byId = new Map(this.store.runs.map((run) => [run.id, run]))
    for (const flowRun of this.store.flowRuns) {
      if (flowRun.status !== 'running') continue
      let touched = false
      for (const stepState of flowRun.steps) {
        if (stepState.status !== 'launched' && stepState.status !== 'reviewing') continue
        // Only inspect the newest run of the current phase; earlier round runs
        // were already settled into step output/history.
        const runId = stepState.runIds[stepState.runIds.length - 1]
        if (runId === undefined || this.settled.has(`${flowRun.id}:${runId}`)) continue
        const run = byId.get(runId)
        if (run === undefined) continue
        if (run.status === 'queued' || run.status === 'running' || run.status === 'waiting-approval') continue
        this.settled.add(`${flowRun.id}:${runId}`)
        this.onRunSettled(flowRun, stepState, run)
        touched = true
      }
      if (touched) this.advance(flowRun)
    }
  }

  private onRunSettled(flowRun: FlowRun, stepState: FlowStepRun, run: Run): void {
    const flow = this.store.flows.find((entry) => entry.id === flowRun.flowId)
    const step = flow?.steps.find((entry) => entry.id === stepState.stepId)
    const at = new Date(this.now()).toISOString()
    if (flow === undefined || step === undefined) {
      // The flow definition was edited or deleted while this run was in flight.
      // Never leave the step stuck in launched/reviewing: mark it failed and arm
      // stop so no new step is launched from a half-mutated DAG.
      stepState.status = 'failed'
      stepState.error = '编排定义在运行中被修改或删除，本步骤无法结算'
      stepState.outputRunId = run.id
      flowRun.log.push({
        at,
        level: 'error',
        text: `步骤「${stepState.stepId}」的编排定义已变更：标记失败并停止后续启动`,
      })
      this.stopArmed.add(flowRun.id)
      return
    }
    const role = run.flowMeta?.role ?? 'step'
    if (role === 'step') {
      if (run.status === 'succeeded') {
        stepState.output = clipStep(run.output)
        stepState.artifactPaths = run.artifacts.map((artifact) => artifact.path)
        stepState.outputRunId = run.id
        if (step.review === null || step.review === undefined) {
          stepState.status = 'succeeded'
          flowRun.log.push({ at, level: 'info', text: `步骤「${step.name}」成功` })
        } else {
          this.launchReview(flow, flowRun, step, stepState, run)
        }
        return
      }
      stepState.outputRunId = run.id
      this.failStep(flowRun, step, stepState, run.error?.message ?? `运行结束：${run.status}`)
      return
    }
    // review run
    if (run.status === 'succeeded') {
      const review = step.review ?? null
      if (review === null) {
        // The review spec was removed while the review run was in flight:
        // treat it as configured without review and pass the step.
        stepState.status = 'succeeded'
        stepState.verdict = 'pass'
        flowRun.log.push({
          at,
          level: 'warn',
          text: `步骤「${step.name}」的评审配置已被移除：按无评审通过`,
        })
        return
      }
      const verdict = this.verdictPassed(run.output ?? '', review.passMarker) ? 'pass' : 'fail'
      stepState.verdict = verdict
      if (verdict === 'pass') {
        stepState.status = 'succeeded'
        flowRun.log.push({ at, level: 'info', text: `步骤「${step.name}」评审通过` })
        return
      }
      if ((stepState.reviewCycleRounds ?? stepState.round) < review.maxRounds) {
        const feedback = (run.output ?? '').slice(0, MAX_STEP_OUTPUT)
        flowRun.log.push({
          at,
          level: 'warn',
          text: `步骤「${step.name}」评审未通过（第 ${stepState.reviewCycleRounds ?? stepState.round}/${review.maxRounds} 轮），按评审意见返工`,
        })
        this.launchStep(flow, flowRun, step, stepState, feedback)
        return
      }
      this.failStep(flowRun, step, stepState, `评审未通过且已达最大轮次 ${review.maxRounds}`)
      return
    }
    this.failStep(flowRun, step, stepState, `评审运行失败：${run.error?.message ?? run.status}`)
  }

  /**
   * PASS verdict must be anchored: a bare substring match lets prose like
   * "this does NOT pass" slip through. Require the marker to occupy a whole
   * line (optionally preceded by a short verdict label such as `VERDICT:`).
   */
  private verdictPassed(output: string, passMarker: string): boolean {
    const marker = passMarker.trim()
    if (marker === '') return false
    const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const pattern = new RegExp(`^\\s*(?:verdict\\s*[:：]?\\s*|结论\\s*[:：]?\\s*)?${escaped}\\s*$`, 'im')
    return pattern.test(output)
  }

  private failStep(flowRun: FlowRun, step: FlowStep, stepState: FlowStepRun, message: string): void {
    stepState.status = 'failed'
    stepState.error = message
    flowRun.log.push({ at: new Date(this.now()).toISOString(), level: 'error', text: `步骤「${step.name}」失败：${message}` })
    this.noteStepFailure(flowRun, step)
  }

  private noteStepFailure(flowRun: FlowRun, step: FlowStep): void {
    if (step.onFail !== 'stop') return
    if (this.stopArmed.has(flowRun.id)) return
    this.stopArmed.add(flowRun.id)
    flowRun.log.push({
      at: new Date(this.now()).toISOString(),
      level: 'warn',
      text: `步骤「${step.name}」失败策略为停止：不再启动新步骤`,
    })
  }

}

/* =================================================================== render */

interface RenderContext {
  flowRun: FlowRun
  step: FlowStep
  /** Feedback injected into the next producer round (review text). */
  feedback: string | null
  /** The producer run under review; only set inside review prompts. */
  produced: { output: string; files: string[] } | null
}

/**
 * `{{path.to.value}}` template substitution. Unknown placeholders stay verbatim
 * so an agent (or a prompt with literal braces) never loses text silently.
 */
export function renderPrompt(template: string, ctx: RenderContext): string {
  return template.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (match, path: string) => {
    const value = resolvePlaceholder(path.trim(), ctx)
    return value === undefined ? match : value
  })
}

function resolvePlaceholder(path: string, ctx: RenderContext): string | undefined {
  if (path === 'flow.name') return ctx.flowRun.flowName
  if (path === 'flow.trigger') return ctx.flowRun.trigger
  if (path === 'step.id') return ctx.step.id
  if (path === 'step.name') return ctx.step.name
  if (path === 'step.round') return String(ctx.flowRun.steps.find((s) => s.stepId === ctx.step.id)?.round ?? 1)
  if (path === 'feedback') return ctx.feedback ?? ''
  if (path === 'produced.output') return ctx.produced?.output ?? ''
  if (path === 'produced.files') return ctx.produced === null ? '' : ctx.produced.files.join('\n')
  if (path.startsWith('vars.')) return ctx.flowRun.vars[path.slice(5)]
  if (path.startsWith('steps.')) {
    const rest = path.slice(6)
    const dot = rest.lastIndexOf('.')
    if (dot === -1) return undefined
    const stepId = rest.slice(0, dot)
    const field = rest.slice(dot + 1)
    const state = ctx.flowRun.steps.find((entry) => entry.stepId === stepId)
    if (state === undefined) return undefined
    if (field === 'output') return state.output ?? ''
    if (field === 'files') return state.artifactPaths.join('\n')
    if (field === 'status') return state.status
    return undefined
  }
  return undefined
}

function clipStep(text: string | null): string | null {
  if (text === null) return null
  if (text.length <= MAX_STEP_OUTPUT) return text
  return `${text.slice(0, MAX_STEP_OUTPUT)}\n…（已截断）`
}

/* ================================================================ normalize */

/**
 * Validate and complete a flow write. The shape is user input: every field is
 * re-derived here, and only checked fields make it into the stored record.
 */
export function normalizeFlow(
  input: Flow,
  existing: Flow | undefined,
  defaults: { workspaceIds: Set<string> | null; presets: string[] | null },
): Flow {
  const name = String(input.name ?? '').trim()
  if (name.length === 0) throw new Error('编排名称不能为空')
  if (name.length > 120) throw new Error('编排名称过长（最多 120 字）')
  const description = typeof input.description === 'string' ? input.description.slice(0, 500) : ''
  const steps = normalizeSteps(input.steps, defaults.presets)
  const timeZone = assertTimeZone(String(input.timeZone ?? ''))
  const defaultTimeoutMinutes = Number(input.defaultTimeoutMinutes ?? 20)
  if (!Number.isFinite(defaultTimeoutMinutes) || defaultTimeoutMinutes <= 0) {
    throw new Error('默认运行超时必须大于 0 分钟')
  }
  const startAt = input.startAt ?? null
  const endAt = input.endAt ?? null
  if (startAt !== null && endAt !== null && Date.parse(startAt) >= Date.parse(endAt)) {
    throw new Error('有效期结束时间必须晚于开始时间')
  }
  const workspaceId =
    typeof input.workspaceId === 'string' && input.workspaceId.trim().length > 0 ? input.workspaceId.trim() : null
  if (workspaceId !== null && defaults.workspaceIds !== null && !defaults.workspaceIds.has(workspaceId)) {
    throw new Error(`工作区 ${workspaceId} 不在宿主的工作区列表里，请重新选择`)
  }
  const workspacePath =
    typeof input.workspace === 'string' && input.workspace.trim().length > 0 ? input.workspace.trim() : null
  const permissionPreset =
    typeof input.permissionPreset === 'string' && input.permissionPreset.trim().length > 0
      ? input.permissionPreset.trim()
      : null
  if (permissionPreset !== null && defaults.presets !== null && !defaults.presets.includes(permissionPreset)) {
    throw new Error(`权限预设 ${permissionPreset} 不在宿主目录里，请重新选择`)
  }
  const schedule = normalizeFlowSchedule(input.schedule, timeZone)
  const vars: Record<string, string> = {}
  if (input.vars !== null && typeof input.vars === 'object') {
    for (const [key, value] of Object.entries(input.vars)) {
      if (typeof key !== 'string' || key.length === 0 || typeof value !== 'string') continue
      vars[key] = value
    }
  }
  const nowIso = new Date().toISOString()
  return {
    id: typeof input.id === 'string' && input.id.length > 0 ? input.id : randomUUID(),
    name,
    description,
    steps,
    enabled: input.enabled !== false,
    schedule,
    timeZone,
    missedPolicy: input.missedPolicy === 'skip' ? 'skip' : 'catchup',
    startAt,
    endAt,
    defaultTimeoutMinutes,
    workspaceId,
    workspace: workspacePath,
    workspaceSource: workspaceId !== null ? 'workspace' : workspacePath !== null ? 'custom' : 'task-dir',
    permissionPreset,
    permission: {
      approval: input.permission?.approval === 'ask' ? 'ask' : 'never',
      sandbox:
        input.permission?.sandbox === 'danger-full-access' || input.permission?.sandbox === 'read-only'
          ? input.permission.sandbox
          : 'workspace-write',
    },
    vars,
    createdAt: existing?.createdAt ?? input.createdAt ?? nowIso,
    updatedAt: nowIso,
    nextRunAt: existing?.nextRunAt ?? null,
    lastRunAt: existing?.lastRunAt ?? null,
    lastRunStatus: existing?.lastRunStatus ?? null,
    lastError: existing?.lastError ?? null,
  }
}

function normalizeFlowSchedule(schedule: ScheduleSpec | null | undefined, timeZone: string): ScheduleSpec | null {
  if (schedule === null || schedule === undefined) return null
  const spec = { ...schedule }
  // Eager validation: a broken cron must fail the save, not the scheduler.
  nextOccurrence({ spec, timeZone, fromMs: Date.now() - 1000 })
  return spec
}

function normalizeSteps(input: FlowStep[] | undefined, presets: string[] | null): FlowStep[] {
  if (!Array.isArray(input) || input.length === 0) throw new Error('编排至少需要一个步骤')
  if (input.length > MAX_STEPS) throw new Error(`编排步骤过多（最多 ${MAX_STEPS} 个）`)
  const seen = new Set<string>()
  const steps: FlowStep[] = input.map((raw, index) => {
    const id = String(raw?.id ?? '').trim() || `step-${index + 1}`
    if (!/^[a-zA-Z0-9_-]{1,48}$/.test(id)) throw new Error(`步骤 id「${id}」只允许字母、数字、-、_（1–48 字）`)
    if (seen.has(id)) throw new Error(`步骤 id「${id}」重复`)
    seen.add(id)
    const name = String(raw?.name ?? '').trim() || id
    const prompt = String(raw?.prompt ?? '').trim()
    if (prompt.length === 0) throw new Error(`步骤「${name}」的提示词不能为空`)
    const dependsOn = Array.isArray(raw?.dependsOn) ? raw.dependsOn.map((dep) => String(dep ?? '').trim()).filter(Boolean) : []
    const timeout = raw?.timeoutMinutes === null || raw?.timeoutMinutes === undefined ? null : Number(raw.timeoutMinutes)
    if (timeout !== null && (!Number.isFinite(timeout) || timeout <= 0)) {
      throw new Error(`步骤「${name}」的超时必须大于 0 分钟`)
    }
    const stepPreset =
      typeof raw?.permissionPreset === 'string' && raw.permissionPreset.trim().length > 0 ? raw.permissionPreset.trim() : null
    if (stepPreset !== null && presets !== null && !presets.includes(stepPreset)) {
      throw new Error(`步骤「${name}」的权限预设 ${stepPreset} 不在宿主目录里，请重新选择`)
    }
    return {
      id,
      name,
      prompt,
      dependsOn,
      onFail: raw?.onFail === 'continue' ? 'continue' : 'stop',
      ...(timeout === null ? {} : { timeoutMinutes: timeout }),
      ...(raw?.model === null || raw?.model === undefined
        ? {}
        : { model: { provider: String(raw.model.provider ?? ''), model: String(raw.model.model ?? '') } }),
      ...(typeof raw?.reasoningEffort === 'string' && raw.reasoningEffort.trim().length > 0
        ? { reasoningEffort: raw.reasoningEffort.trim() }
        : {}),
      ...(stepPreset === null ? {} : { permissionPreset: stepPreset }),
      review: normalizeReview(raw?.review, name, presets),
    }
  })
  // Dependency integrity: every dep exists, nothing depends on itself, and the
  // graph is acyclic — checked once here instead of at every launch.
  const ids = new Set(steps.map((step) => step.id))
  for (const step of steps) {
    for (const dep of step.dependsOn) {
      if (dep === step.id) throw new Error(`步骤「${step.name}」不能依赖自身`)
      if (!ids.has(dep)) throw new Error(`步骤「${step.name}」依赖了不存在的步骤「${dep}」`)
    }
  }
  assertAcyclic(steps)
  return steps
}

function normalizeReview(input: ReviewSpec | null | undefined, stepName: string, presets: string[] | null): ReviewSpec | null {
  if (input === null || input === undefined) return null
  const prompt = String(input.prompt ?? '').trim()
  if (prompt.length === 0) throw new Error(`步骤「${stepName}」开启了评审但评审提示词为空`)
  const passMarker = String(input.passMarker ?? '').trim() || 'PASS'
  const maxRounds = Number(input.maxRounds ?? 2)
  if (!Number.isFinite(maxRounds) || maxRounds < 1 || maxRounds > 5) {
    throw new Error(`步骤「${stepName}」的最大轮次需在 1–5 之间`)
  }
  const timeout = input.timeoutMinutes === null || input.timeoutMinutes === undefined ? null : Number(input.timeoutMinutes)
  if (timeout !== null && (!Number.isFinite(timeout) || timeout <= 0)) {
    throw new Error(`步骤「${stepName}」的评审超时必须大于 0 分钟`)
  }
  const reviewPreset =
    typeof input.permissionPreset === 'string' && input.permissionPreset.trim().length > 0 ? input.permissionPreset.trim() : null
  if (reviewPreset !== null && presets !== null && !presets.includes(reviewPreset)) {
    throw new Error(`步骤「${stepName}」的评审权限预设 ${reviewPreset} 不在宿主目录里，请重新选择`)
  }
  return {
    prompt,
    passMarker,
    maxRounds: Math.floor(maxRounds),
    ...(input.model === null || input.model === undefined
      ? {}
      : { model: { provider: String(input.model.provider ?? ''), model: String(input.model.model ?? '') } }),
    ...(typeof input.reasoningEffort === 'string' && input.reasoningEffort.trim().length > 0
      ? { reasoningEffort: input.reasoningEffort.trim() }
      : {}),
    ...(reviewPreset === null ? {} : { permissionPreset: reviewPreset }),
    ...(timeout === null ? {} : { timeoutMinutes: timeout }),
  }
}

/** Kahn's algorithm: a cycle would deadlock the launch loop, so reject it. */
function assertAcyclic(steps: FlowStep[]): void {
  const indegree = new Map<string, number>()
  const children = new Map<string, string[]>()
  for (const step of steps) {
    indegree.set(step.id, step.dependsOn.length)
    for (const dep of step.dependsOn) {
      children.set(dep, [...(children.get(dep) ?? []), step.id])
    }
  }
  const queue = steps.filter((step) => step.dependsOn.length === 0).map((step) => step.id)
  let visited = 0
  while (queue.length > 0) {
    const id = queue.shift() as string
    visited += 1
    for (const child of children.get(id) ?? []) {
      const left = (indegree.get(child) ?? 0) - 1
      indegree.set(child, left)
      if (left === 0) queue.push(child)
    }
  }
  if (visited !== steps.length) throw new Error('步骤依赖存在环路，请调整 dependsOn')
}

/** Shared failure shape for API handlers (kept local like engine.fail). */
export function failFlow(code: string, message: string): ApiErr {
  return { ok: false, code, message }
}
