/**
 * Durable state for the task centre: one JSON file next to the other Host
 * storage files, written atomically (temp file + rename) so a crash mid-write
 * cannot truncate the task book. The file is intentionally independent of any
 * DSH storage domain: it must survive DSH upgrades and be readable by hand.
 *
 * Update safety is the whole point of the extra machinery here. An update swaps
 * the code that reads this file while the file itself stays on disk, so *every*
 * shape the previous version could legally have written must still load. Three
 * rules, in this order:
 *
 *  1. Never throw. `load()` repairs, drops or quarantines; it does not crash a
 *     mount. A `null` in `tasks` used to be enough to make the plugin fail to
 *     start, and a failed mount can take the whole Host profile with it.
 *  2. Never silently change meaning. Repair fills *missing* fields with the
 *     value the current defaults would produce and records what it touched, so
 *     an old task keeps its schedule, permissions and workspace.
 *  3. Never destroy evidence. The previous file is kept as `state.json.bak`
 *     before a load that had to repair, and an unreadable or newer-than-me file
 *     is *renamed*, never overwritten.
 */

import {
  closeSync,
  copyFileSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
  writeSync,
} from 'node:fs'
import { dirname, join } from 'node:path'

import { STATE_VERSION } from '../shared/protocol.ts'
import type {
  Flow,
  FlowRun,
  FlowRunStatus,
  FlowStep,
  FlowStepRun,
  Run,
  RunStatus,
  Task,
} from '../shared/types.ts'

/** Schema version this build writes; older files are migrated up to it. */
const VERSION = STATE_VERSION

/** A state file larger than this is not a state file any more. */
const MAX_STATE_BYTES = 64 * 1024 * 1024

export const MAX_RUNS = 2000
export const MAX_FLOW_RUNS = 500

/** Entries kept per run/flow-run log. Older lines are dropped, newest kept. */
export const MAX_LOG_ENTRIES = 200

export interface PersistedState {
  version: number
  tasks: Task[]
  runs: Run[]
  flows: Flow[]
  flowRuns: FlowRun[]
}

export interface LoadReport {
  /** Something had to be repaired, dropped, migrated or quarantined. */
  recovered: boolean
  message: string | null
  dropped: number
  /** Schema version found on disk before migration; `null` for a fresh file. */
  fromVersion: number | null
  /** `true` when the file was written by a newer build and was set aside. */
  future: boolean
  /** Fields repaired per collection, for the log line only. */
  repaired: number
}

export function emptyState(): PersistedState {
  return { version: VERSION, tasks: [], runs: [], flows: [], flowRuns: [] }
}

/* ------------------------------------------------------------- small tools */

function asObject(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function asNonEmpty(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function asInt(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, Math.floor(value)))
}

/** An ISO instant we can trust, or `null`. Never a number, never `undefined`. */
function asInstant(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? value : null
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

/** Same, but an unrecognised value becomes `null` instead of a default. */
function oneOfNullable<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : null
}

function validZone(value: unknown, fallback: string): string {
  if (typeof value === 'string' && value !== '') {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: value })
      return value
    } catch {
      /* fall through to the fallback zone */
    }
  }
  return fallback
}

const SCHEDULE_KINDS = ['once', 'interval', 'daily', 'weekly', 'cron'] as const
const RUN_STATUSES = ['queued', 'running', 'waiting-approval', 'succeeded', 'failed', 'cancelled', 'timeout'] as const
const RUN_TRIGGERS = ['schedule', 'catchup', 'manual', 'retry', 'flow'] as const
const SESSION_MODES = ['independent', 'persistent'] as const
const MISSED_POLICIES = ['catchup', 'skip'] as const
const WORKSPACE_SOURCES = ['workspace', 'custom', 'task-dir'] as const
const MODEL_SOURCES = ['default', 'explicit', 'legacy'] as const
const PERMISSION_SOURCES = ['preset', 'legacy'] as const
const FLOW_RUN_STATUSES = ['running', 'succeeded', 'failed', 'cancelled', 'interrupted'] as const
const STEP_STATUSES = ['pending', 'launched', 'reviewing', 'succeeded', 'failed', 'skipped', 'cancelled'] as const
const FAIL_POLICIES = ['stop', 'continue'] as const
const APPROVALS = ['ask', 'never'] as const
const SANDBOXES = ['read-only', 'workspace-write', 'danger-full-access'] as const

/* ---------------------------------------------------------------- schedule */

function normalizeSchedule(raw: unknown): Task['schedule'] {
  const source = asObject(raw)
  if (source === null) return { kind: 'once', at: null }
  const kind = oneOf(source.kind, SCHEDULE_KINDS, 'once')
  const schedule: Task['schedule'] = { kind }
  const at = asInstant(source.at)
  if (at !== null) schedule.at = at
  if (typeof source.everyMinutes === 'number' && Number.isFinite(source.everyMinutes) && source.everyMinutes > 0) {
    schedule.everyMinutes = source.everyMinutes
  }
  if (typeof source.time === 'string' && /^\d{1,2}:\d{2}$/.test(source.time)) schedule.time = source.time
  if (Array.isArray(source.weekdays)) {
    const days = source.weekdays
      .filter((day): day is number => typeof day === 'number' && Number.isInteger(day) && day >= 1 && day <= 7)
    if (days.length > 0) schedule.weekdays = days
  }
  if (typeof source.cron === 'string' && source.cron.trim() !== '') schedule.cron = source.cron
  return schedule
}

function normalizeModel(raw: unknown): Task['model'] {
  const source = asObject(raw)
  if (source === null) return null
  const provider = asNonEmpty(source.provider)
  const model = asNonEmpty(source.model)
  if (provider === null || model === null) return null
  return { provider, model }
}

/* -------------------------------------------------------------------- task */

/**
 * Repair one task. Returns `null` only when the record cannot be identified at
 * all (no usable id) — identity is the one thing a repair must not invent,
 * because run history and the artifact paths hang off it.
 */
export function normalizeTask(raw: unknown, nowIso: string, defaultZone: string): Task | null {
  const source = asObject(raw)
  if (source === null) return null
  const id = asNonEmpty(source.id)
  if (id === null) return null
  // An id plus *something a user would recognise* is the bar. A record with only
  // an id is a fragment of a bigger write that failed; keeping it would add an
  // empty row the user cannot explain and would never want to run.
  const name = asString(source.name)
  const prompt = asString(source.prompt)
  if ((name ?? '').trim() === '' && (prompt ?? '').trim() === '') return null
  const permission = asObject(source.permission)
  const approval = oneOf(permission?.approval, APPROVALS, 'never')
  const sandbox = oneOf(permission?.sandbox, SANDBOXES, 'workspace-write')
  const workspace = asString(source.workspace)
  const lastError = asObject(source.lastError)
  const createdAt = asInstant(source.createdAt) ?? nowIso
  const issues = asStringArray(source.legacyIssues)
  const details = Array.isArray(source.legacyIssueDetails)
    ? source.legacyIssueDetails
        .map((entry) => asObject(entry))
        .filter((entry): entry is Record<string, unknown> => entry !== null && typeof entry.code === 'string')
        .map((entry) => ({
          code: entry.code as string,
          ...(asObject(entry.params) === null
            ? {}
            : { params: asObject(entry.params) as Record<string, string | number> }),
        }))
    : undefined

  const task: Task = {
    id,
    name: asString(source.name) ?? id,
    prompt: asString(source.prompt) ?? '',
    attachments: asStringArray(source.attachments),
    model: normalizeModel(source.model),
    modelSource: oneOf(source.modelSource, MODEL_SOURCES, 'legacy'),
    reasoningEffort: asNonEmpty(source.reasoningEffort),
    workspaceId: asNonEmpty(source.workspaceId),
    workspace,
    workspaceSource: oneOf(source.workspaceSource, WORKSPACE_SOURCES, workspace === null ? 'workspace' : 'custom'),
    sessionMode: oneOf(source.sessionMode, SESSION_MODES, 'independent'),
    sessionId: asNonEmpty(source.sessionId),
    sessionModelKey: asNonEmpty(source.sessionModelKey),
    permissionPreset: asNonEmpty(source.permissionPreset),
    permissionSource: oneOf(source.permissionSource, PERMISSION_SOURCES, 'legacy'),
    permission: { approval, sandbox },
    schedule: normalizeSchedule(source.schedule),
    timeZone: validZone(source.timeZone, defaultZone),
    startAt: asInstant(source.startAt),
    endAt: asInstant(source.endAt),
    missedPolicy: oneOf(source.missedPolicy, MISSED_POLICIES, 'skip'),
    enabled: asBool(source.enabled, true),
    maxRetries: asInt(source.maxRetries, 0, 0, 20),
    timeoutMinutes: asInt(source.timeoutMinutes, 20, 1, 24 * 60),
    createdAt,
    updatedAt: asInstant(source.updatedAt) ?? createdAt,
    nextRunAt: asInstant(source.nextRunAt),
    lastRunAt: asInstant(source.lastRunAt),
    lastRunStatus: oneOfNullable<RunStatus>(source.lastRunStatus, RUN_STATUSES),
    lastError: lastError !== null && typeof lastError.message === 'string'
      ? { message: lastError.message, at: asInstant(lastError.at) ?? createdAt }
      : null,
    templateId: asNonEmpty(source.templateId),
    legacyIssues: issues,
  }
  if (details !== undefined && details.length > 0) task.legacyIssueDetails = details
  return task
}

/* --------------------------------------------------------------------- run */

export function normalizeRun(raw: unknown, nowIso: string): Run | null {
  const source = asObject(raw)
  if (source === null) return null
  const id = asNonEmpty(source.id)
  const taskId = asNonEmpty(source.taskId)
  if (id === null || taskId === null) return null
  const error = asObject(source.error)
  const snapshot = normalizeModel(asObject(source.modelSnapshot))
  const flowMeta = asObject(source.flowMeta)
  const createdAt = asInstant(source.createdAt) ?? nowIso
  const artifacts = Array.isArray(source.artifacts)
    ? source.artifacts
        .map((entry) => asObject(entry))
        .filter((entry): entry is Record<string, unknown> => entry !== null && typeof entry.path === 'string')
        .map((entry) => ({
          path: entry.path as string,
          size: typeof entry.size === 'number' && Number.isFinite(entry.size) ? entry.size : 0,
          mtime: asInstant(entry.mtime) ?? createdAt,
        }))
    : []
  const tools = Array.isArray(source.tools)
    ? source.tools
        .map((entry) => asObject(entry))
        .filter((entry): entry is Record<string, unknown> => entry !== null && typeof entry.name === 'string')
        .map((entry) => ({ name: entry.name as string, title: asString(entry.title) ?? (entry.name as string) }))
    : []
  const log = Array.isArray(source.log)
    ? source.log
        .map((entry) => asObject(entry))
        .filter((entry): entry is Record<string, unknown> => entry !== null && typeof entry.text === 'string')
        .map((entry) => ({
          at: asInstant(entry.at) ?? createdAt,
          level: oneOf(entry.level, ['info', 'warn', 'error'] as const, 'info'),
          text: entry.text as string,
        }))
    : []

  const run: Run = {
    id,
    taskId,
    taskName: asString(source.taskName) ?? taskId,
    status: oneOf(source.status, RUN_STATUSES, 'failed'),
    trigger: oneOf(source.trigger, RUN_TRIGGERS, 'manual'),
    scheduledFor: asInstant(source.scheduledFor),
    createdAt,
    startedAt: asInstant(source.startedAt),
    endedAt: asInstant(source.endedAt),
    durationMs: typeof source.durationMs === 'number' && Number.isFinite(source.durationMs) ? source.durationMs : null,
    sessionId: asNonEmpty(source.sessionId),
    sessionMode: oneOf(source.sessionMode, SESSION_MODES, 'independent'),
    workspace: asString(source.workspace) ?? '',
    modelSnapshot: snapshot === null
      ? null
      : { provider: snapshot.provider, model: snapshot.model, reasoningEffort: asNonEmpty(source.reasoningEffort) },
    permissionPreset: asNonEmpty(source.permissionPreset),
    attempt: asInt(source.attempt, 1, 1, 999),
    retryAt: asInstant(source.retryAt),
    error: error !== null && typeof error.message === 'string'
      ? { message: error.message, code: asString(error.code) }
      : null,
    output: asString(source.output),
    artifacts,
    tools,
    log,
  }
  if (typeof source.timeoutMinutes === 'number' && Number.isFinite(source.timeoutMinutes)) {
    run.timeoutMinutes = source.timeoutMinutes
  }
  const timeoutAt = asInstant(source.timeoutAt)
  if (timeoutAt !== null) run.timeoutAt = timeoutAt
  if (flowMeta !== null && typeof flowMeta.flowId === 'string' && typeof flowMeta.flowRunId === 'string' && typeof flowMeta.stepId === 'string') {
    run.flowMeta = {
      flowId: flowMeta.flowId,
      flowRunId: flowMeta.flowRunId,
      stepId: flowMeta.stepId,
      role: oneOf(flowMeta.role, ['step', 'review'] as const, 'step'),
    }
  }
  return run
}

/* -------------------------------------------------------------------- flow */

function normalizeStep(raw: unknown, index: number): FlowStep | null {
  const source = asObject(raw)
  if (source === null) return null
  const id = asNonEmpty(source.id) ?? `step-${String(index + 1)}`
  const review = asObject(source.review)
  const step: FlowStep = {
    id,
    name: asString(source.name) ?? id,
    prompt: asString(source.prompt) ?? '',
    dependsOn: asStringArray(source.dependsOn),
    onFail: oneOf(source.onFail, FAIL_POLICIES, 'stop'),
  }
  if (typeof source.timeoutMinutes === 'number' && Number.isFinite(source.timeoutMinutes)) {
    step.timeoutMinutes = source.timeoutMinutes
  }
  const model = normalizeModel(source.model)
  if (model !== null) step.model = model
  const effort = asNonEmpty(source.reasoningEffort)
  if (effort !== null) step.reasoningEffort = effort
  const preset = asNonEmpty(source.permissionPreset)
  if (preset !== null) step.permissionPreset = preset
  if (review !== null && typeof review.prompt === 'string') {
    step.review = {
      prompt: review.prompt,
      passMarker: asString(review.passMarker) ?? 'PASS',
      maxRounds: asInt(review.maxRounds, 1, 1, 5),
      model: normalizeModel(review.model),
      reasoningEffort: asNonEmpty(review.reasoningEffort),
      permissionPreset: asNonEmpty(review.permissionPreset),
      timeoutMinutes: typeof review.timeoutMinutes === 'number' && Number.isFinite(review.timeoutMinutes)
        ? review.timeoutMinutes
        : null,
    }
  }
  return step
}

export function normalizeFlow(raw: unknown, nowIso: string, defaultZone: string): Flow | null {
  const source = asObject(raw)
  if (source === null) return null
  const id = asNonEmpty(source.id)
  if (id === null) return null
  // Same bar as a task: an id alone is not a flow. A step list or a name is.
  const rawSteps = Array.isArray(source.steps) ? source.steps : []
  if (rawSteps.length === 0 && (asString(source.name) ?? '').trim() === '') return null
  const steps = rawSteps
    .map((entry, index) => normalizeStep(entry, index))
    .filter((entry): entry is FlowStep => entry !== null)
  // A DAG whose dependsOn names a step that no longer exists can never launch:
  // drop the dangling edge instead of loading a flow that hangs forever.
  const known = new Set(steps.map((step) => step.id))
  for (const step of steps) step.dependsOn = step.dependsOn.filter((dep) => known.has(dep) && dep !== step.id)
  const permission = asObject(source.permission)
  const error = asObject(source.lastError)
  const vars: Record<string, string> = {}
  const rawVars = asObject(source.vars)
  if (rawVars !== null) {
    for (const [key, value] of Object.entries(rawVars)) {
      if (typeof value === 'string') vars[key] = value
    }
  }
  const createdAt = asInstant(source.createdAt) ?? nowIso
  const flow: Flow = {
    id,
    name: asString(source.name) ?? id,
    description: asString(source.description) ?? '',
    steps,
    enabled: asBool(source.enabled, true),
    schedule: source.schedule === null || source.schedule === undefined ? null : normalizeSchedule(source.schedule),
    timeZone: validZone(source.timeZone, defaultZone),
    missedPolicy: oneOf(source.missedPolicy, MISSED_POLICIES, 'skip'),
    startAt: asInstant(source.startAt),
    endAt: asInstant(source.endAt),
    defaultTimeoutMinutes: asInt(source.defaultTimeoutMinutes, 20, 1, 24 * 60),
    workspaceId: asNonEmpty(source.workspaceId),
    workspace: asString(source.workspace),
    workspaceSource: oneOf(source.workspaceSource, WORKSPACE_SOURCES, 'workspace'),
    permissionPreset: asNonEmpty(source.permissionPreset),
    permission: {
      approval: oneOf(permission?.approval, APPROVALS, 'never'),
      sandbox: oneOf(permission?.sandbox, SANDBOXES, 'workspace-write'),
    },
    vars,
    createdAt,
    updatedAt: asInstant(source.updatedAt) ?? createdAt,
    nextRunAt: asInstant(source.nextRunAt),
    lastRunAt: asInstant(source.lastRunAt),
    lastRunStatus: oneOfNullable<FlowRunStatus>(source.lastRunStatus, FLOW_RUN_STATUSES),
    lastError: error !== null && typeof error.message === 'string'
      ? { message: error.message, at: asInstant(error.at) ?? createdAt }
      : null,
  }
  return flow
}

function normalizeStepRun(raw: unknown, index: number): FlowStepRun | null {
  const source = asObject(raw)
  if (source === null) return null
  const stepId = asNonEmpty(source.stepId) ?? `step-${String(index + 1)}`
  return {
    stepId,
    status: oneOf(source.status, STEP_STATUSES, 'pending'),
    runIds: asStringArray(source.runIds),
    round: asInt(source.round, 0, 0, 9999),
    reviewRounds: asInt(source.reviewRounds, 0, 0, 9999),
    reviewCycleRounds: typeof source.reviewCycleRounds === 'number'
      ? asInt(source.reviewCycleRounds, 0, 0, 9999)
      : undefined,
    verdict: source.verdict === 'pass' || source.verdict === 'fail' ? source.verdict : null,
    output: asString(source.output),
    artifactPaths: asStringArray(source.artifactPaths),
    outputRunId: asNonEmpty(source.outputRunId) ?? undefined,
    error: asString(source.error),
  }
}

export function normalizeFlowRun(raw: unknown, nowIso: string): FlowRun | null {
  const source = asObject(raw)
  if (source === null) return null
  const id = asNonEmpty(source.id)
  const flowId = asNonEmpty(source.flowId)
  if (id === null || flowId === null) return null
  const vars: Record<string, string> = {}
  const rawVars = asObject(source.vars)
  if (rawVars !== null) {
    for (const [key, value] of Object.entries(rawVars)) {
      if (typeof value === 'string') vars[key] = value
    }
  }
  const createdAt = asInstant(source.createdAt) ?? nowIso
  const log = Array.isArray(source.log)
    ? source.log
        .map((entry) => asObject(entry))
        .filter((entry): entry is Record<string, unknown> => entry !== null && typeof entry.text === 'string')
        .map((entry) => ({
          at: asInstant(entry.at) ?? createdAt,
          level: oneOf(entry.level, ['info', 'warn', 'error'] as const, 'info'),
          text: entry.text as string,
        }))
    : []
  return {
    id,
    flowId,
    flowName: asString(source.flowName) ?? flowId,
    status: oneOf(source.status, FLOW_RUN_STATUSES, 'interrupted'),
    trigger: oneOf(source.trigger, RUN_TRIGGERS, 'manual'),
    scheduledFor: asInstant(source.scheduledFor),
    createdAt,
    startedAt: asInstant(source.startedAt),
    endedAt: asInstant(source.endedAt),
    durationMs: typeof source.durationMs === 'number' && Number.isFinite(source.durationMs) ? source.durationMs : null,
    vars,
    steps: (Array.isArray(source.steps) ? source.steps : [])
      .map((entry, index) => normalizeStepRun(entry, index))
      .filter((entry): entry is FlowStepRun => entry !== null),
    error: asString(source.error),
    log,
  }
}

/* ------------------------------------------------------------------- store */

/**
 * Read + write the plugin's own storage file.
 *
 * Every mutation goes through {@link replace} or {@link flush} so the in-memory
 * view and the file never disagree: the file is the source of truth after a
 * restart, memory after a mutation.
 */
export class TaskStore {
  readonly file: string
  private state: PersistedState = emptyState()
  private writes = 0
  private lastError: string | null = null
  /**
   * Set when the file on disk belongs to a newer build. Nothing is written back:
   * the user's data is the newer build's, and flushing would silently drop the
   * fields this build does not know about.
   */
  private readOnly = false
  private readonly now: () => number

  constructor(file: string, now: () => number = Date.now) {
    this.file = file
    this.now = now
  }

  get tasks(): Task[] {
    return this.state.tasks
  }

  get runs(): Run[] {
    return this.state.runs
  }

  get flows(): Flow[] {
    return this.state.flows
  }

  get flowRuns(): FlowRun[] {
    return this.state.flowRuns
  }

  /** Whole-state view for tests, the doctor script and diagnostics. */
  get view(): PersistedState {
    return this.state
  }

  get stats(): { writes: number; lastError: string | null; version: number } {
    return { writes: this.writes, lastError: this.lastError, version: this.state.version }
  }

  /**
   * Load the file, tolerating absence, corruption, an older schema and a file
   * written by a *newer* build. Never throws.
   */
  load(): LoadReport {
    const nowIso = new Date(this.now()).toISOString()
    const empty: LoadReport = { recovered: false, message: null, dropped: 0, fromVersion: null, future: false, repaired: 0 }
    let text: string
    try {
      const stat = statSync(this.file)
      if (stat.size > MAX_STATE_BYTES) {
        const backup = this.setAside('oversize')
        this.state = emptyState()
        this.lastError = `状态文件 ${String(stat.size)} 字节，超过上限，已挪到 ${backup}`
        return { ...empty, recovered: true, message: this.lastError }
      }
      text = readFileSync(this.file, 'utf8')
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      this.state = emptyState()
      if (code === 'ENOENT') return empty
      // Keep the unreadable file for inspection instead of overwriting it.
      const backup = this.setAside('corrupt')
      this.lastError = `${(error as Error).message} (备份: ${backup})`
      return { ...empty, recovered: true, message: this.lastError }
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch (error) {
      const backup = this.setAside('corrupt')
      this.state = emptyState()
      this.lastError = `状态文件不是合法 JSON：${(error as Error).message}（已挪到 ${backup}）`
      return { ...empty, recovered: true, message: this.lastError }
    }

    const source = asObject(parsed)
    if (source === null) {
      const backup = this.setAside('corrupt')
      this.state = emptyState()
      this.lastError = `状态文件顶层不是对象（已挪到 ${backup}）`
      return { ...empty, recovered: true, message: this.lastError }
    }

    const fromVersion = typeof source.version === 'number' && Number.isFinite(source.version)
      ? Math.floor(source.version)
      : null

    // A downgrade: a newer build already wrote fields this one cannot read.
    // The file is left *exactly* where it is — moving it away would look like
    // data loss to the user, and overwriting it would drop the newer fields — so
    // this mount runs read-only until the newer build comes back.
    if (fromVersion !== null && fromVersion > VERSION) {
      this.readOnly = true
      this.state = emptyState()
      this.lastError =
        `状态文件版本 ${String(fromVersion)} 高于本插件支持的 ${String(VERSION)}：本次只读，不会改写（原文件未动）`
      return { ...empty, recovered: true, message: this.lastError, fromVersion, future: true }
    }
    this.readOnly = false

    this.keepBackup(text)

    const zone = defaultTimeZone()
    const rawTasks = Array.isArray(source.tasks) ? source.tasks : []
    const rawRuns = Array.isArray(source.runs) ? source.runs : []
    const rawFlows = Array.isArray(source.flows) ? source.flows : []
    const rawFlowRuns = Array.isArray(source.flowRuns) ? source.flowRuns : []

    const tasks = rawTasks.map((raw) => normalizeTask(raw, nowIso, zone)).filter((task): task is Task => task !== null)
    const runs = rawRuns.map((raw) => normalizeRun(raw, nowIso)).filter((run): run is Run => run !== null)
    const flows = rawFlows.map((raw) => normalizeFlow(raw, nowIso, zone)).filter((flow): flow is Flow => flow !== null)
    const flowRuns = rawFlowRuns
      .map((raw) => normalizeFlowRun(raw, nowIso))
      .filter((run): run is FlowRun => run !== null)

    const dropped =
      rawTasks.length - tasks.length +
      (rawRuns.length - runs.length) +
      (rawFlows.length - flows.length) +
      (rawFlowRuns.length - flowRuns.length)

    // Repair is invisible in the record count: compare the serialized shapes
    // to report "loaded, fields repaired" separately from "records dropped".
    const repaired = countRepairs(rawTasks, tasks) + countRepairs(rawRuns, runs) +
      countRepairs(rawFlows, flows) + countRepairs(rawFlowRuns, flowRuns)

    this.state = {
      version: VERSION,
      tasks,
      runs: runs.slice(-MAX_RUNS),
      flows,
      flowRuns: flowRuns.slice(-MAX_FLOW_RUNS),
    }

    const migrated = fromVersion !== null && fromVersion < VERSION
    if (dropped > 0) {
      const backup = this.keepTheOriginal(`invalid`)
      this.lastError = `跳过 ${String(dropped)} 条无法识别的记录 (备份: ${backup})`
    } else if (repaired > 0) {
      this.lastError = `已修复 ${String(repaired)} 处缺失字段（旧版本数据）`
    } else if (migrated) {
      this.lastError = `状态已从版本 ${String(fromVersion)} 迁移到 ${String(VERSION)}`
    }
    return {
      recovered: dropped > 0 || repaired > 0 || migrated,
      message: this.lastError,
      dropped,
      fromVersion,
      future: false,
      repaired,
    }
  }

  /**
   * Replace the task/run half and persist it. Flow collections are untouched:
   * the task engine owns this call signature, while the flow engine mutates the
   * `flows`/`flowRuns` getters in place and flushes.
   */
  replace(tasks: Task[], runs: Run[]): void {
    this.state = { ...this.state, tasks, runs }
    this.flush()
  }

  /**
   * Persist the current in-memory state.
   *
   * Returns `false` instead of throwing when the disk refuses the write: a full
   * disk must surface as "this change was not saved", not as a failed run and
   * certainly not as a failed mount.
   */
  flush(): boolean {
    if (this.readOnly) return false
    // Logs are the unbounded part of a run record: an agentic run can append
    // hundreds of lines, and every flush rewrites the whole file.
    for (const run of this.state.runs) {
      if (run.log.length > MAX_LOG_ENTRIES) run.log.splice(0, run.log.length - MAX_LOG_ENTRIES)
    }
    for (const flowRun of this.state.flowRuns) {
      if (flowRun.log.length > MAX_LOG_ENTRIES) flowRun.log.splice(0, flowRun.log.length - MAX_LOG_ENTRIES)
    }
    const dir = dirname(this.file)
    const tmp = join(dir, `.${String(this.now())}-${Math.random().toString(36).slice(2, 8)}.tmp`)
    try {
      mkdirSync(dir, { recursive: true, mode: 0o700 })
      const body = `${JSON.stringify(this.state, null, 2)}\n`
      // Write + fsync before the rename: without the fsync a power loss can leave
      // the renamed file empty, which is the one corruption the atomic rename
      // alone does not prevent.
      const handle = openSync(tmp, 'w', 0o600)
      try {
        writeSync(handle, body)
        fsyncSync(handle)
      } finally {
        closeSync(handle)
      }
      renameSync(tmp, this.file)
      this.writes += 1
      return true
    } catch (error) {
      this.lastError = `写入状态失败：${(error as Error).message}`
      try {
        rmSync(tmp, { force: true })
      } catch {
        /* the temp file is already gone */
      }
      return false
    }
  }

  /** Remove the state file (used by the tests only). */
  destroy(): void {
    this.state = emptyState()
    try {
      rmSync(this.file, { force: true })
    } catch {
      /* nothing to remove */
    }
  }

  /* ------------------------------------------------------------ internals */

  /**
   * Keep exactly one previous good file, written at most once per process, so a
   * bad migration is recoverable by copying `state.json.bak` back.
   */
  private keepBackup(text: string): void {
    const backup = `${this.file}.bak`
    try {
      if (statSync(backup).size > 0) return
    } catch {
      /* no backup yet: write the one we just read */
    }
    try {
      writeFileSync(backup, text, { encoding: 'utf8', mode: 0o600 })
    } catch {
      /* a backup that cannot be written must not fail the load */
    }
  }

  private keepTheOriginal(suffix: string): string {
    const target = `${this.file}.${suffix}-${String(this.now())}.bak`
    try {
      copyFileSync(this.file, target)
      return target
    } catch {
      return this.file
    }
  }

  /** Move the file out of the way (never delete it) and return where it went. */
  private setAside(reason: string): string {
    const target = `${this.file}.${reason}-${String(this.now())}`
    try {
      renameSync(this.file, target)
      return target
    } catch {
      return this.file
    }
  }
}

/** Count records whose normalized serialization differs from what was on disk. */
function countRepairs(raw: unknown[], normalized: unknown[]): number {
  let count = 0
  for (let index = 0; index < normalized.length && index < raw.length; index += 1) {
    const before = raw[index]
    if (before === null || typeof before !== 'object') continue
    // A cheap structural comparison: same key count and same values for the keys
    // the normalizer always writes. Enough to say "this record was repaired".
    const keysBefore = Object.keys(before as Record<string, unknown>)
    const keysAfter = Object.keys(normalized[index] as Record<string, unknown>)
    if (keysBefore.length !== keysAfter.length) {
      count += 1
      continue
    }
    const record = before as Record<string, unknown>
    const after = normalized[index] as Record<string, unknown>
    for (const key of keysAfter) {
      if (!(key in record)) {
        count += 1
        break
      }
      const left = JSON.stringify(record[key])
      const right = JSON.stringify(after[key])
      if (left !== right) {
        count += 1
        break
      }
    }
  }
  return count
}

function defaultTimeZone(): string {
  try {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}
