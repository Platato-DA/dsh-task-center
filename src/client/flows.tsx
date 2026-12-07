/**
 * Orchestration panel for『自动化任务』: multi-agent flows (DAG of agent steps
 * with optional review loops) plus their execution history.
 *
 * Same rules as the tasks view: render straight from the polled snapshot,
 * mutate only through the plugin API, and keep every string in the bilingual
 * dictionary. A flow run stays inspectable the whole time — step statuses,
 * per-step outputs and the run lineage back into the plain「执行记录」list.
 */

import * as React from 'react'

import type {
  Flow,
  FlowRun,
  FlowRunStatus,
  FlowStep,
  FlowStepRun,
  FlowStepStatus,
  FlowTemplate,
  ModelChoice,
  ReviewSpec,
  ScheduleSpec,
  StateSnapshot,
} from '../shared/types.ts'
import type { Translate } from '../shared/i18n.ts'
import { copySuffix, describeScheduleText, presetName, triggerLabel } from '../shared/i18n.ts'

import {
  C,
  Field,
  Modal,
  Notice,
  Row,
  SectionTitle,
  Switch,
  apiNotice,
  buttonStyle,
  call,
  card,
  inputStyle,
  useI18n,
} from './ui.tsx'
import { CrashBoundary } from './boundary.tsx'

/* ------------------------------------------------------------ labels/colors */

function flowRunLabel(status: FlowRunStatus, t: Translate): string {
  switch (status) {
    case 'running':
      return t('flow.runStatus.running')
    case 'succeeded':
      return t('flow.runStatus.succeeded')
    case 'failed':
      return t('flow.runStatus.failed')
    case 'cancelled':
      return t('flow.runStatus.cancelled')
    default:
      return t('flow.runStatus.interrupted')
  }
}

function flowStepLabel(status: FlowStepStatus, t: Translate): string {
  switch (status) {
    case 'pending':
      return t('flow.stepStatus.pending')
    case 'launched':
      return t('flow.stepStatus.launched')
    case 'reviewing':
      return t('flow.stepStatus.reviewing')
    case 'succeeded':
      return t('flow.stepStatus.succeeded')
    case 'failed':
      return t('flow.stepStatus.failed')
    case 'skipped':
      return t('flow.stepStatus.skipped')
    default:
      return t('flow.stepStatus.cancelled')
  }
}

function flowRunColor(status: FlowRunStatus): { fg: string; bg: string } {
  switch (status) {
    case 'succeeded':
      return { fg: C.success, bg: C.successSoft }
    case 'failed':
      return { fg: C.error, bg: C.warnSoft }
    case 'running':
      return { fg: C.brand, bg: C.layer2 }
    case 'interrupted':
      return { fg: C.warn, bg: C.warnSoft }
    default:
      return { fg: C.label2, bg: C.layer2 }
  }
}

function stepColor(status: FlowStepStatus): { fg: string; bg: string } {
  switch (status) {
    case 'succeeded':
      return { fg: C.success, bg: C.successSoft }
    case 'failed':
      return { fg: C.error, bg: C.warnSoft }
    case 'launched':
    case 'reviewing':
      return { fg: C.brand, bg: C.layer2 }
    case 'skipped':
      return { fg: C.label2, bg: C.layer2 }
    case 'cancelled':
      return { fg: C.warn, bg: C.warnSoft }
    default:
      return { fg: C.label3, bg: C.layer2 }
  }
}

function FlowRunBadge({ status }: { status: FlowRunStatus }): React.ReactElement {
  const { t } = useI18n()
  const color = flowRunColor(status)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: 11,
        lineHeight: '18px',
        padding: '0 8px',
        borderRadius: 999,
        color: color.fg,
        background: color.bg,
        border: `1px solid ${color.fg}22`,
      }}
    >
      {flowRunLabel(status, t)}
    </span>
  )
}

function StepBadge({ status }: { status: FlowStepStatus }): React.ReactElement {
  const { t } = useI18n()
  const color = stepColor(status)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: 10,
        lineHeight: '16px',
        padding: '0 7px',
        borderRadius: 999,
        color: color.fg,
        background: color.bg,
        border: `1px solid ${color.fg}22`,
      }}
    >
      {flowStepLabel(status, t)}
    </span>
  )
}

/* ----------------------------------------------------------------- helpers */

/** Topological layers of the step DAG; cyclic input falls back to file order. */
function stepLayers(steps: FlowStep[]): string[][] {
  const byId = new Map(steps.map((step) => [step.id, step]))
  const indegree = new Map<string, number>(steps.map((step) => [step.id, 0]))
  const outs = new Map<string, string[]>(steps.map((step) => [step.id, []]))
  for (const step of steps) {
    for (const dep of step.dependsOn) {
      if (!byId.has(dep)) continue
      indegree.set(step.id, (indegree.get(step.id) ?? 0) + 1)
      outs.get(dep)?.push(step.id)
    }
  }
  const layers: string[][] = []
  let frontier = steps.filter((step) => (indegree.get(step.id) ?? 0) === 0).map((step) => step.id)
  const seen = new Set<string>()
  while (frontier.length > 0) {
    layers.push(frontier)
    const next: string[] = []
    for (const id of frontier) {
      seen.add(id)
      for (const out of outs.get(id) ?? []) {
        const left = (indegree.get(out) ?? 0) - 1
        indegree.set(out, left)
        if (left === 0) next.push(out)
      }
    }
    frontier = next
  }
  // Cycle (engine rejects these anyway): append the leftovers in order.
  const rest = steps.filter((step) => !seen.has(step.id)).map((step) => step.id)
  if (rest.length > 0) layers.push(rest)
  return layers
}

function flowWorkspaceLabel(flow: Flow, t: Translate): string {
  if (flow.workspaceId !== null) return flow.workspace ?? t('card.workspace', { id: flow.workspaceId })
  if (flow.workspace !== null && flow.workspace.trim() !== '') {
    return t('card.workspaceUnregistered', { path: flow.workspace })
  }
  return t('card.taskDir')
}

function flowScheduleLabel(flow: Flow, t: Translate, locale: 'zh' | 'en'): string {
  if (flow.schedule === null) return t('flow.manualOnly')
  return describeScheduleText(flow.schedule, flow.timeZone, { locale, t })
}

/** Minimal valid step id suggestion that does not collide. */
function nextStepId(steps: FlowStep[]): string {
  const taken = new Set(steps.map((step) => step.id))
  for (let index = steps.length + 1; index < 100; index += 1) {
    const id = `step-${index}`
    if (!taken.has(id)) return id
  }
  return `step-${Date.now() % 10000}`
}

/** Localized template text: `flow.template.<id>.<part>` with the bundled
 * hardcoded string as fallback so new templates work without keys. */
function templateText(templateId: string, part: string, fallback: string, t: Translate): string {
  const looked = t(`flow.template.${templateId}.${part}`)
  return looked === `flow.template.${templateId}.${part}` ? fallback : looked
}

function draftFlow(template: FlowTemplate | null, zone: string, t: Translate): Flow {
  const nowIso = new Date().toISOString()
  const base: Partial<Flow> = template === null ? {} : template.flow
  const steps: FlowStep[] = (base.steps ?? []).map((step) => ({ ...step, dependsOn: [...step.dependsOn] }))
  if (steps.length === 0) {
    steps.push({ id: 'step-1', name: '', prompt: '', dependsOn: [], onFail: 'stop' })
  }
  return {
    id: '',
    name: base.name ?? t('flow.draftName'),
    description: base.description ?? '',
    steps,
    enabled: true,
    schedule: base.schedule === undefined ? null : base.schedule,
    timeZone: base.timeZone ?? zone,
    missedPolicy: base.missedPolicy ?? 'catchup',
    startAt: null,
    endAt: null,
    defaultTimeoutMinutes: base.defaultTimeoutMinutes ?? 20,
    workspaceId: base.workspaceId ?? null,
    workspace: base.workspace ?? null,
    workspaceSource: base.workspaceSource ?? 'task-dir',
    permissionPreset: base.permissionPreset ?? null,
    permission: base.permission ?? { approval: 'never', sandbox: 'workspace-write' },
    vars: { ...(base.vars ?? {}) },
    createdAt: nowIso,
    updatedAt: nowIso,
    nextRunAt: null,
    lastRunAt: null,
    lastRunStatus: null,
    lastError: null,
  }
}

/* =================================================================== panel */

export function FlowsPanel(props: {
  snapshot: StateSnapshot | null
  zone: string
  busy: boolean
  setBusy: (busy: boolean) => void
  onNotify: (notice: Notice) => void
  /** Selected flow run surfaced up to the page so「执行记录」can open it. */
  focusRun: FlowRun | null
  onFocusRun: (flowRun: FlowRun | null) => void
}): React.ReactElement {
  const i18n = useI18n()
  const { t, when, locale } = i18n
  const { snapshot, zone, busy, setBusy, onNotify } = props
  const flows = snapshot?.flows ?? []
  const flowRuns = snapshot?.flowRuns ?? []
  const templates = snapshot?.flowTemplates ?? []

  const [view, setView] = React.useState<'defs' | 'history'>('defs')
  const [query, setQuery] = React.useState('')
  const [editing, setEditing] = React.useState<Flow | null>(null)
  const [templatePicker, setTemplatePicker] = React.useState(false)
  const [historyFlowId, setHistoryFlowId] = React.useState<string>('all')
  const [varsRun, setVarsRun] = React.useState<Flow | null>(null)
  const [clearing, setClearing] = React.useState(false)
  const [cancelling, setCancelling] = React.useState<string | null>(null)

  const act = async (request: Record<string, unknown>, success?: Notice): Promise<boolean> => {
    setBusy(true)
    const result = await call<unknown>(request)
    setBusy(false)
    if (!result.ok) {
      onNotify(apiNotice(result))
      return false
    }
    if (success !== undefined) onNotify(success)
    return true
  }

  const matches = (flow: Flow): boolean => {
    const needle = query.trim().toLowerCase()
    if (needle.length === 0) return true
    return `${flow.name}\n${flow.description}`.toLowerCase().includes(needle)
  }

  const runningNow = flowRuns.filter((run) => run.status === 'running')
  // Do not rely on backend ordering: pick the most recently started run.
  const latestOf = (flowId: string): FlowRun | null => {
    let best: FlowRun | null = null
    for (const run of flowRuns) {
      if (run.flowId !== flowId) continue
      if (best === null || (run.startedAt ?? run.createdAt ?? 0) > (best.startedAt ?? best.createdAt ?? 0)) best = run
    }
    return best
  }

  const historyRows = flowRuns.filter((run) => historyFlowId === 'all' || run.flowId === historyFlowId)

  return (
    <div>
      {/* header row */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
        <button style={buttonStyle(view === 'defs' ? 'primary' : 'ghost')} aria-pressed={view === 'defs'} onClick={() => setView('defs')}>
          {t('flow.viewDefs', { count: flows.length })}
        </button>
        <button
          style={buttonStyle(view === 'history' ? 'primary' : 'ghost')}
          aria-pressed={view === 'history'}
          onClick={() => setView('history')}
        >
          {t('flow.viewHistory', { count: flowRuns.length })}
        </button>
        {view === 'defs' ? (
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('flow.searchPlaceholder')}
            aria-label={t('flow.searchPlaceholder')}
            style={{ ...inputStyle, width: 220, maxWidth: '100%' }}
          />
        ) : (
          <select
            style={inputStyle}
            value={historyFlowId}
            aria-label={t('flow.filterAllFlows')}
            onChange={(event) => setHistoryFlowId(event.target.value)}
          >
            <option value="all">{t('flow.filterAllFlows')}</option>
            {flows.map((flow) => (
              <option key={flow.id} value={flow.id}>
                {flow.name}
              </option>
            ))}
          </select>
        )}
        <div style={{ flex: 1 }} />
        <button style={buttonStyle('ghost')} onClick={() => setTemplatePicker(true)} disabled={busy}>
          {t('flow.newFromTemplate')}
        </button>
        <button style={buttonStyle('primary')} onClick={() => setEditing(draftFlow(null, zone, t))} disabled={busy}>
          {t('flow.newFlow')}
        </button>
      </div>

      {runningNow.length > 0 && view === 'defs' ? (
        <div
          style={{
            ...card,
            borderColor: C.brand,
            background: C.layer2,
            fontSize: 12,
            color: C.label2,
            marginBottom: 12,
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ color: C.brand, fontWeight: 600 }}>{tp('flow.runningNow', runningNow.length)}</span>
          {runningNow.slice(0, 3).map((run) => (
            <button key={run.id} style={buttonStyle()} onClick={() => props.onFocusRun(run)}>
              {run.flowName}
            </button>
          ))}
        </div>
      ) : null}

      {view === 'defs' ? (
        flows.filter(matches).length === 0 ? (
          <div style={{ ...card, textAlign: 'center', padding: '44px 20px', color: C.label2 }}>
            <div style={{ fontSize: 13, marginBottom: 6 }}>
              {flows.length === 0 ? t('flow.emptyTitle') : t('flow.emptyNoMatch')}
            </div>
            <div style={{ fontSize: 12, color: C.caption }}>{t('flow.emptyHint')}</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {flows.filter(matches).map((flow) => (
              <FlowCard
                key={flow.id}
                flow={flow}
                latest={latestOf(flow.id)}
                busy={busy}
                onToggle={() => void act({ op: 'flow.enabled', id: flow.id, enabled: !flow.enabled })}
                onRun={() => setVarsRun(flow)}
                onEdit={() => setEditing(flow)}
                onDuplicate={() => void act({ op: 'flow.duplicate', id: flow.id, suffix: copySuffix(locale) }, { key: 'toast.duplicated' })}
                onDelete={() => void act({ op: 'flow.delete', id: flow.id }, { key: 'toast.deleted' })}
                onOpenLatest={() => {
                  const run = latestOf(flow.id)
                  if (run !== null) props.onFocusRun(run)
                }}
                onHistory={() => {
                  setHistoryFlowId(flow.id)
                  setView('history')
                }}
              />
            ))}
          </div>
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {historyRows.length === 0 ? (
            <div style={{ ...card, textAlign: 'center', padding: '40px 20px', color: C.label2, fontSize: 13 }}>
              {t('flow.historyEmpty')}
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 2 }}>
                {clearing ? (
                  <>
                    <span style={{ fontSize: 11, color: C.error }}>{t('flow.confirmClearRuns')}</span>
                    <button
                      style={buttonStyle('danger')}
                      disabled={busy}
                      onClick={() => {
                        setClearing(false)
                        void act(
                          { op: 'flowruns.clear', flowId: historyFlowId === 'all' ? undefined : historyFlowId },
                          { key: 'toast.runsCleared' },
                        )
                      }}
                    >
                      {t('action.confirmDelete')}
                    </button>
                    <button style={buttonStyle()} onClick={() => setClearing(false)}>
                      {t('action.cancel')}
                    </button>
                  </>
                ) : (
                  <button style={buttonStyle()} disabled={busy} onClick={() => setClearing(true)}>
                    {t('action.clearFinished')}
                  </button>
                )}
              </div>
              {historyRows.map((run) => (
                <div key={run.id} style={{ ...card, padding: '10px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <FlowRunBadge status={run.status} />
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{run.flowName}</span>
                    <span style={{ fontSize: 11, color: C.caption, border: `1px solid ${C.border}`, borderRadius: 999, padding: '0 7px', lineHeight: '17px' }}>
                      {triggerLabel(run.trigger, t)}
                    </span>
                    <StepStrip steps={run.steps} />
                    <div style={{ flex: 1 }} />
                    <span style={{ fontSize: 11, color: C.label2 }}>{when(run.startedAt ?? run.createdAt, zone)}</span>
                    <button style={buttonStyle()} onClick={() => props.onFocusRun(run)}>
                      {t('action.details')}
                    </button>
                    {run.status === 'running' ? (
                      cancelling === run.id ? (
                        <>
                          <button
                            style={buttonStyle('danger')}
                            disabled={busy}
                            onClick={() => {
                              setCancelling(null)
                              void act({ op: 'flowrun.cancel', flowRunId: run.id }, { key: 'toast.stopRequested' })
                            }}
                          >
                            {t('action.confirmDelete')}
                          </button>
                          <button style={buttonStyle()} onClick={() => setCancelling(null)}>
                            {t('action.cancel')}
                          </button>
                        </>
                      ) : (
                        <button style={buttonStyle('danger')} disabled={busy} onClick={() => setCancelling(run.id)}>
                          {t('action.stop')}
                        </button>
                      )
                    ) : null}
                  </div>
                  {run.error == null ? null : (
                    <div style={{ fontSize: 12, color: C.error, marginTop: 6 }}>{run.error}</div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {templatePicker ? (
        <Modal title={t('flow.templateTitle')} onClose={() => setTemplatePicker(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 11, color: C.caption, lineHeight: 1.5 }}>{t('flow.templateNote')}</div>
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => {
                  setEditing(draftFlow(template, zone, t))
                  setTemplatePicker(false)
                }}
                style={{ ...card, textAlign: 'left', cursor: 'pointer', background: C.layer2, border: `1px solid ${C.border}` }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{templateText(template.id, 'name', template.name, t)}</div>
                <div style={{ fontSize: 12, color: C.label2, lineHeight: 1.5 }}>{templateText(template.id, 'description', template.description, t)}</div>
                <div style={{ fontSize: 11, color: C.caption, marginTop: 6 }}>
                  {t('flow.templateSteps', {
                    count: template.flow.steps.length,
                    names: template.flow.steps.map((step) => templateText(template.id, `step.${step.id}`, step.name || step.id, t)).join(' → '),
                  })}
                </div>
              </button>
            ))}
          </div>
        </Modal>
      ) : null}

      {editing !== null ? (
        <FlowEditor
          flow={editing}
          snapshot={snapshot}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setEditing(null)
            onNotify({ key: 'toast.savedFlow', params: { name: saved.name } })
          }}
        />
      ) : null}

      {varsRun !== null ? (
        <RunVarsModal
          flow={varsRun}
          busy={busy}
          onClose={() => setVarsRun(null)}
          onRun={(vars) => {
            setVarsRun(null)
            void act({ op: 'flow.run.now', id: varsRun.id, vars }, { key: 'toast.flowQueued', params: { name: varsRun.name } })
          }}
        />
      ) : null}

      {props.focusRun !== null ? (
        <CrashBoundary title={props.focusRun.flowName}>
          <FlowRunDetail flowRun={props.focusRun} zone={zone} onClose={() => props.onFocusRun(null)} />
        </CrashBoundary>
      ) : null}
    </div>
  )

  // tp bound here so the running banner stays plural-correct.
  function tp(baseKey: string, count: number): string {
    return i18n.tp(baseKey, count)
  }
}

/* ------------------------------------------------------------- flow card */

function FlowCard(props: {
  flow: Flow
  latest: FlowRun | null
  busy: boolean
  onToggle: () => void
  onRun: () => void
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
  onOpenLatest: () => void
  onHistory: () => void
}): React.ReactElement {
  const { t, when, locale } = useI18n()
  const { flow } = props
  const [confirming, setConfirming] = React.useState(false)
  const layers = stepLayers(flow.steps)
  const running = props.latest !== null && props.latest.status === 'running'
  return (
    <div style={{ ...card, opacity: flow.enabled ? 1 : 0.72 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{flow.name}</span>
            <span
              style={{
                fontSize: 11,
                color: flow.enabled ? C.success : C.label3,
                background: flow.enabled ? C.successSoft : C.layer2,
                borderRadius: 999,
                padding: '0 8px',
                lineHeight: '18px',
              }}
            >
              {flow.enabled ? t('card.enabled') : t('card.paused')}
            </span>
            <span style={{ fontSize: 11, color: C.caption }}>
              {t('flow.stepCount', { count: flow.steps.length })}
              {flow.steps.some((step) => step.review != null) ? ` · ${t('flow.hasReview')}` : ''}
            </span>
            {running ? <FlowRunBadge status="running" /> : null}
          </div>
          {flow.description === '' ? null : (
            <div style={{ fontSize: 12, color: C.label2, marginTop: 4 }}>{flow.description}</div>
          )}
          {/* step DAG preview */}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
            {layers.map((layer, depth) => (
              <React.Fragment key={depth}>
                {depth === 0 ? null : <span style={{ color: C.caption, fontSize: 11 }}>→</span>}
                <span style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
                  {layer.map((id) => {
                    const step = flow.steps.find((entry) => entry.id === id)
                    const live = props.latest?.steps.find((entry) => entry.stepId === id)
                    return (
                      <span
                        key={id}
                        title={step?.prompt ?? ''}
                        style={{
                          fontSize: 11,
                          padding: '2px 8px',
                          borderRadius: 6,
                          border: `1px solid ${step?.review != null ? C.brand : C.border}`,
                          background: C.layer2,
                          color: C.label,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        {step?.name === '' ? id : step?.name ?? id}
                        {step?.review != null ? (
                          <span style={{ fontSize: 9, color: C.brand }} title={t('flow.reviewBadge', { rounds: step.review.maxRounds })}>
                            ◎{step.review.maxRounds}
                          </span>
                        ) : null}
                        {live !== undefined ? <StepBadge status={live.status} /> : null}
                      </span>
                    )
                  })}
                </span>
              </React.Fragment>
            ))}
          </div>
          <div style={{ fontSize: 12, color: C.label2, marginTop: 8, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <span>{flowScheduleLabel(flow, t, locale)}</span>
            <span>
              {flow.schedule === null
                ? t('flow.manualOnlyHint')
                : t('card.next', {
                    value: flow.enabled ? `${when(flow.nextRunAt, flow.timeZone)} (${flow.timeZone})` : t('card.validityPaused'),
                  })}
            </span>
            <span>{t('card.folder', { value: flowWorkspaceLabel(flow, t) })}</span>
            {flow.permissionPreset !== null ? <span>{presetName(flow.permissionPreset, t)}</span> : null}
          </div>
          {flow.lastError !== null ? (
            <div style={{ fontSize: 12, color: C.error, marginTop: 6, background: C.warnSoft, borderRadius: 6, padding: '4px 8px' }}>
              {t('card.lastError', { message: flow.lastError.message })}
            </div>
          ) : null}
        </div>
        {flow.schedule !== null ? <Switch on={flow.enabled} onToggle={props.onToggle} /> : null}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        <button style={buttonStyle('primary')} onClick={props.onRun} disabled={props.busy || running}>
          {t('action.runNow')}
        </button>
        <button style={buttonStyle()} onClick={props.onEdit} disabled={props.busy}>
          {t('action.edit')}
        </button>
        <button style={buttonStyle()} onClick={props.onDuplicate} disabled={props.busy}>
          {t('action.duplicate')}
        </button>
        <button style={buttonStyle()} onClick={props.latest === null ? props.onHistory : props.onOpenLatest}>
          {props.latest === null ? t('flow.actionHistory') : t('flow.actionLatest')}
        </button>
        <div style={{ flex: 1 }} />
        {confirming ? (
          <>
            <span style={{ fontSize: 12, color: C.label2, alignSelf: 'center' }}>{t('card.deleteConfirm')}</span>
            <button style={buttonStyle('danger')} onClick={props.onDelete}>
              {t('action.confirmDelete')}
            </button>
            <button style={buttonStyle()} onClick={() => setConfirming(false)}>
              {t('action.cancel')}
            </button>
          </>
        ) : (
          <button style={buttonStyle('danger')} onClick={() => setConfirming(true)} disabled={running}>
            {t('action.delete')}
          </button>
        )}
      </div>
    </div>
  )
}

/** Compact per-step status strip used inside the history rows. */
function StepStrip({ steps }: { steps: FlowRun['steps'] }): React.ReactElement | null {
  if (steps.length === 0) return null
  return (
    <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {steps.map((step, index) => (
        <React.Fragment key={step.stepId}>
          {index === 0 ? null : <span style={{ color: C.caption, fontSize: 10 }}>·</span>}
          <StepBadge status={step.status} />
        </React.Fragment>
      ))}
    </span>
  )
}

/* ------------------------------------------------------------ run variables */

function RunVarsModal(props: {
  flow: Flow
  busy: boolean
  onClose: () => void
  onRun: (vars: Record<string, string>) => void
}): React.ReactElement {
  const { t } = useI18n()
  // Every {{vars.X}} referenced in step/review prompts must have a value at
  // run time; unknown placeholders otherwise ship verbatim to the model.
  const required = React.useMemo(() => {
    const keys = new Set<string>()
    const collect = (text: string): void => {
      for (const match of text.matchAll(/\{\{vars\.([A-Za-z0-9_]+)\}\}/g)) keys.add(match[1] as string)
    }
    for (const step of props.flow.steps) {
      collect(step.prompt)
      if (step.review !== undefined && step.review !== null) collect(step.review.prompt)
    }
    return keys
  }, [props.flow])
  const [rows, setRows] = React.useState<Array<[string, string]>>(() => {
    const seed: Array<[string, string]> = Object.entries(props.flow.vars)
    for (const key of required) {
      if (!seed.some(([existing]) => existing === key)) seed.push([key, ''])
    }
    return seed
  })
  const [newKey, setNewKey] = React.useState('')
  const [newValue, setNewValue] = React.useState('')
  const [missingError, setMissingError] = React.useState<string | null>(null)
  const submit = (): void => {
    const vars: Record<string, string> = {}
    for (const [key, value] of rows) {
      if (key.trim() !== '') vars[key.trim()] = value
    }
    if (newKey.trim() !== '') vars[newKey.trim()] = newValue
    const missing = [...required].filter((key) => (vars[key] ?? '').trim() === '')
    if (missing.length > 0) {
      setMissingError(t('flow.varsMissing', { names: missing.map((key) => `{{vars.${key}}}`).join('、') }))
      return
    }
    props.onRun(vars)
  }
  return (
    <Modal title={t('flow.runVarsTitle', { name: props.flow.name })} onClose={props.onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 12, color: C.label2, lineHeight: 1.6 }}>{t('flow.runVarsHint')}</div>
        {missingError === null ? null : (
          <div style={{ fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: '8px 10px' }}>{missingError}</div>
        )}
        {rows.map(([key, value], index) => (
          <div key={index} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 30px', gap: 8, alignItems: 'center' }}>
            <code style={{ fontSize: 11, fontFamily: 'var(--ds-font-family-code, monospace)', color: C.label2 }}>
              {`{{vars.${key}}}`}
              {required.has(key) ? <span style={{ color: C.error }}> *</span> : null}
            </code>
            <input style={inputStyle} value={value} onChange={(event) => setRows((current) => current.map((row, i) => (i === index ? [row[0], event.target.value] : row)))} />
            <button
              style={{ ...buttonStyle('danger'), padding: '4px 8px' }}
              onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
              aria-label={t('flow.varRemove')}
            >
              ×
            </button>
          </div>
        ))}
        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 30px', gap: 8, alignItems: 'center' }}>
          <input
            style={{ ...inputStyle, fontFamily: 'var(--ds-font-family-code, monospace)', fontSize: 11 }}
            placeholder={t('flow.varKeyPlaceholder')}
            value={newKey}
            onChange={(event) => setNewKey(event.target.value)}
          />
          <input style={inputStyle} placeholder={t('flow.varValuePlaceholder')} value={newValue} onChange={(event) => setNewValue(event.target.value)} />
          <span />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 6 }}>
          <button style={buttonStyle()} onClick={props.onClose}>
            {t('action.cancel')}
          </button>
          <button style={buttonStyle('primary')} onClick={submit} disabled={props.busy}>
            {t('action.runNow')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ---------------------------------------------------------------- editor */

function FlowEditor(props: {
  flow: Flow
  snapshot: StateSnapshot | null
  onClose: () => void
  onSaved: (flow: Flow) => void
}): React.ReactElement {
  const i18n = useI18n()
  const { t } = i18n
  const [draft, setDraft] = React.useState<Flow>(() => structuredClone(props.flow))
  const [error, setError] = React.useState<Notice | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [zones, setZones] = React.useState<string[]>([])
  // 'form' for guided editing, 'json' for power users who paste an existing
  // definition. Switching to JSON snapshots the form so round-trips never lose
  // edits the user has already made.
  const [mode, setMode] = React.useState<'form' | 'json'>('form')
  const [jsonText, setJsonText] = React.useState<string | null>(null)
  const [jsonError, setJsonError] = React.useState<string | null>(null)
  const workspaces = props.snapshot?.workspaces ?? []
  const permissions = props.snapshot?.permissions ?? []
  const models = props.snapshot?.models ?? []

  const patch = (next: Partial<Flow>): void => setDraft((current) => ({ ...current, ...next }))
  const patchSchedule = (next: Partial<ScheduleSpec>): void =>
    setDraft((current) => ({ ...current, schedule: { ...(current.schedule ?? { kind: 'daily', time: '09:00' }), ...next } }))
  const patchStep = (index: number, next: Partial<FlowStep>): void =>
    setDraft((current) => ({
      ...current,
      steps: current.steps.map((step, i) => (i === index ? { ...step, ...next } : step)),
    }))
  const patchReview = (index: number, next: Partial<ReviewSpec>): void =>
    patchStep(index, {
      review: {
        prompt: '',
        passMarker: 'PASS',
        maxRounds: 2,
        ...(draft.steps[index]?.review ?? {}),
        ...next,
      },
    })

  React.useEffect(() => {
    void call<string[]>({ op: 'timezones' }).then((result) => {
      if (result.ok) setZones(result.value)
    })
  }, [])

  const workspaceKind: 'task-dir' | 'workspace' | 'custom' =
    draft.workspaceId !== null ? 'workspace' : draft.workspace !== null && draft.workspace.trim() !== '' ? 'custom' : 'task-dir'

  const save = async (): Promise<void> => {
    setSaving(true)
    const result = await call<Flow>({ op: 'flow.save', flow: draft })
    setSaving(false)
    if (!result.ok) {
      setError(apiNotice(result))
      return
    }
    props.onSaved(result.value)
  }

  const saveJson = async (): Promise<void> => {
    const text = jsonText ?? ''
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch (error) {
      setJsonError(t('flow.jsonInvalid', { message: (error as Error).message }))
      return
    }
    setSaving(true)
    const result = await call<Flow>({ op: 'flow.save', flow: parsed })
    setSaving(false)
    if (!result.ok) {
      setJsonError(result.message)
      return
    }
    props.onSaved(result.value)
  }

  const toggleMode = (next: 'form' | 'json'): void => {
    setError(null)
    setJsonError(null)
    if (next === 'json') {
      setJsonText(JSON.stringify(draft, null, 2))
      setMode('json')
      return
    }
    // JSON → form: if the user edited the textarea, try to sync it back into
    // the draft; otherwise prompt before discarding their JSON edits.
    if (jsonText !== null && jsonText !== JSON.stringify(draft, null, 2)) {
      try {
        const parsed = JSON.parse(jsonText) as Partial<Flow>
        if (Array.isArray(parsed.steps)) {
          setDraft((current) => ({ ...current, ...parsed }))
          setMode('form')
          return
        }
      } catch {
        // fall through to confirm
      }
      if (!window.confirm(t('flow.jsonDiscardConfirm'))) return
    }
    setMode('form')
  }

  const move = (index: number, delta: -1 | 1): void => {
    setDraft((current) => {
      const steps = [...current.steps]
      const target = index + delta
      if (target < 0 || target >= steps.length) return current
      const [step] = steps.splice(index, 1)
      steps.splice(target, 0, step)
      return { ...current, steps }
    })
  }

  const removeStep = (index: number): void => {
    setDraft((current) => {
      const gone = current.steps[index]?.id
      const steps = current.steps.filter((_, i) => i !== index)
      // Strip dangling references so saving never fails on a stale dependsOn.
      return { ...current, steps: steps.map((step) => ({ ...step, dependsOn: step.dependsOn.filter((dep) => dep !== gone) })) }
    })
  }

  const modelSelect = (value: string): ModelChoice | null => {
    if (value === '') return null
    const [provider, ...rest] = value.split('/')
    return { provider: provider ?? '', model: rest.join('/') }
  }

  return (
    <Modal title={draft.id === '' ? t('flow.formNew') : t('flow.formEdit')} onClose={props.onClose} wide>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ fontSize: 12, color: C.label2 }}>{t('flow.modeHint')}</div>
          <div style={{ display: 'inline-flex', border: `1px solid ${C.border}`, borderRadius: 999, overflow: 'hidden' }}>
            <button
              type="button"
              onClick={() => toggleMode('form')}
              style={{ ...buttonStyle(), borderRadius: 0, border: 'none', padding: '4px 10px', background: mode === 'form' ? C.layer3 : 'transparent' }}
            >
              {t('flow.modeForm')}
            </button>
            <button
              type="button"
              onClick={() => toggleMode('json')}
              style={{ ...buttonStyle(), borderRadius: 0, border: 'none', borderLeft: `1px solid ${C.border}`, padding: '4px 10px', background: mode === 'json' ? C.layer3 : 'transparent' }}
            >
              {t('flow.modeJson')}
            </button>
          </div>
        </div>

        {mode === 'json' ? (
          <>
            <textarea
              value={jsonText ?? ''}
              onChange={(event) => setJsonText(event.target.value)}
              rows={22}
              spellCheck={false}
              style={{
                ...inputStyle,
                width: '100%',
                fontFamily: 'var(--ds-font-family-code, monospace)',
                fontSize: 11,
                lineHeight: 1.5,
                resize: 'vertical',
              }}
            />
            {jsonError === null ? null : (
              <div style={{ fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: '8px 10px', whiteSpace: 'pre-wrap' }}>
                {jsonError}
              </div>
            )}
          </>
        ) : (
          <>
        <Row label={t('form.name')}>
          <input style={{ ...inputStyle, width: '100%' }} value={draft.name} onChange={(event) => patch({ name: event.target.value })} placeholder={t('flow.namePlaceholder')} />
        </Row>
        <Row label={t('flow.description')}>
          <input
            style={{ ...inputStyle, width: '100%' }}
            value={draft.description}
            onChange={(event) => patch({ description: event.target.value })}
            placeholder={t('flow.descriptionPlaceholder')}
          />
        </Row>

        {/* steps */}
        <div style={{ borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600 }}>{t('flow.stepsTitle', { count: draft.steps.length })}</div>
            <div style={{ fontSize: 11, color: C.caption, flex: 1 }}>{t('flow.stepsHint')}</div>
            <button
              style={buttonStyle()}
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  steps: [
                    ...current.steps,
                    { id: nextStepId(current.steps), name: '', prompt: '', dependsOn: [], onFail: 'stop' },
                  ],
                }))
              }
            >
              {t('flow.stepAdd')}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {draft.steps.map((step, index) => (
              <div key={index} style={{ ...card, background: C.layer2, border: `1px solid ${C.borderSoft}`, padding: '12px 14px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, color: C.caption, fontWeight: 600 }}>{index + 1}</span>
                  <input
                    style={{ ...inputStyle, width: 110, fontFamily: 'var(--ds-font-family-code, monospace)', fontSize: 11 }}
                    value={step.id}
                    placeholder="id"
                    onChange={(event) => {
                      const nextId = event.target.value
                      const oldId = step.id
                      setDraft((current) => ({
                        ...current,
                        steps: current.steps.map((entry, i) =>
                          i === index
                            ? { ...entry, id: nextId }
                            : { ...entry, dependsOn: entry.dependsOn.map((dep) => (dep === oldId ? nextId : dep)) },
                        ),
                      }))
                    }}
                  />
                  <input
                    style={{ ...inputStyle, flex: 1, minWidth: 120 }}
                    value={step.name}
                    placeholder={t('flow.stepNamePlaceholder')}
                    onChange={(event) => patchStep(index, { name: event.target.value })}
                  />
                  <select
                    style={{ ...inputStyle, width: 120 }}
                    value={step.onFail}
                    title={t('flow.stepOnFailHint')}
                    onChange={(event) => patchStep(index, { onFail: event.target.value === 'continue' ? 'continue' : 'stop' })}
                  >
                    <option value="stop">{t('flow.onFailStop')}</option>
                    <option value="continue">{t('flow.onFailContinue')}</option>
                  </select>
                  <button style={{ ...buttonStyle(), padding: '4px 8px' }} onClick={() => move(index, -1)} disabled={index === 0} aria-label="up">
                    ↑
                  </button>
                  <button style={{ ...buttonStyle(), padding: '4px 8px' }} onClick={() => move(index, 1)} disabled={index === draft.steps.length - 1} aria-label="down">
                    ↓
                  </button>
                  <button style={{ ...buttonStyle('danger'), padding: '4px 8px' }} onClick={() => removeStep(index)} aria-label={t('flow.stepRemove')}>
                    ×
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, color: C.label2 }}>{t('flow.stepDeps')}</span>
                  {draft.steps
                    .filter((candidate) => candidate.id !== step.id)
                    .map((candidate) => {
                      const active = step.dependsOn.includes(candidate.id)
                      return (
                        <button
                          key={candidate.id}
                          style={{ ...buttonStyle(active ? 'primary' : 'ghost'), padding: '2px 8px', fontSize: 11, borderRadius: 999 }}
                          aria-pressed={active}
                          onClick={() =>
                            patchStep(index, {
                              dependsOn: active ? step.dependsOn.filter((dep) => dep !== candidate.id) : [...step.dependsOn, candidate.id],
                            })
                          }
                        >
                          {candidate.name === '' ? candidate.id : candidate.name}
                        </button>
                      )
                    })}
                  {step.dependsOn.length === 0 ? <span style={{ fontSize: 11, color: C.caption }}>{t('flow.stepEntry')}</span> : null}
                </div>

                <textarea
                  style={{ ...inputStyle, width: '100%', minHeight: 84, resize: 'vertical', lineHeight: 1.6, fontSize: 12 }}
                  value={step.prompt}
                  placeholder={t('flow.stepPromptPlaceholder')}
                  onChange={(event) => patchStep(index, { prompt: event.target.value })}
                />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8, marginTop: 8 }}>
                  <Row label={t('form.model')}>
                    <select
                      style={{ ...inputStyle, width: '100%' }}
                      value={step.model == null ? '' : `${step.model.provider}/${step.model.model}`}
                      onChange={(event) => patchStep(index, { model: modelSelect(event.target.value) })}
                    >
                      <option value="">{t('form.modelDefault')}</option>
                      {models.map((entry) => (
                        <option key={`${entry.provider}/${entry.model}`} value={`${entry.provider}/${entry.model}`}>
                          {entry.provider} · {entry.label}
                        </option>
                      ))}
                    </select>
                  </Row>
                  <Row label={t('flow.stepTimeout')}>
                    <input
                      type="number"
                      min={1}
                      style={{ ...inputStyle, width: '100%' }}
                      value={step.timeoutMinutes ?? ''}
                      placeholder={String(draft.defaultTimeoutMinutes)}
                      onChange={(event) =>
                        patchStep(index, { timeoutMinutes: event.target.value === '' ? null : Number(event.target.value) })
                      }
                    />
                  </Row>
                  <Row label={t('flow.stepPermission')}>
                    <select
                      style={{ ...inputStyle, width: '100%' }}
                      value={step.permissionPreset ?? ''}
                      onChange={(event) => patchStep(index, { permissionPreset: event.target.value === '' ? null : event.target.value })}
                    >
                      <option value="">{t('flow.stepPermissionInherit')}</option>
                      {permissions.map((entry) => (
                        <option key={entry.value} value={entry.value}>
                          {presetName(entry.value, t)}
                        </option>
                      ))}
                    </select>
                  </Row>
                </div>

                {/* review loop */}
                <div style={{ marginTop: 10, borderTop: `1px dashed ${C.borderSoft}`, paddingTop: 8 }}>
                  <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: C.label2, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={step.review != null}
                      onChange={(event) => patchStep(index, { review: event.target.checked ? { prompt: '', passMarker: 'PASS', maxRounds: 2 } : null })}
                      style={{ accentColor: C.brand }}
                    />
                    {t('flow.reviewEnable')}
                  </label>
                  {step.review == null ? null : (
                    <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <textarea
                        style={{ ...inputStyle, width: '100%', minHeight: 64, resize: 'vertical', lineHeight: 1.6, fontSize: 12 }}
                        value={step.review.prompt}
                        placeholder={t('flow.reviewPromptPlaceholder')}
                        onChange={(event) => patchReview(index, { prompt: event.target.value })}
                      />
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
                        <Row label={t('flow.reviewMarker')}>
                          <input
                            style={{ ...inputStyle, width: '100%', fontFamily: 'var(--ds-font-family-code, monospace)' }}
                            value={step.review.passMarker}
                            onChange={(event) => patchReview(index, { passMarker: event.target.value })}
                          />
                        </Row>
                        <Row label={t('flow.reviewRounds')}>
                          <input
                            type="number"
                            min={1}
                            max={5}
                            style={{ ...inputStyle, width: '100%' }}
                            value={step.review.maxRounds}
                            onChange={(event) => patchReview(index, { maxRounds: Number(event.target.value) })}
                          />
                        </Row>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* schedule + shared options */}
        <div style={{ borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600 }}>{t('form.schedule')}</div>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: C.label2, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={draft.schedule !== null}
                onChange={(event) => patch({ schedule: event.target.checked ? { kind: 'daily', time: '09:00' } : null })}
                style={{ accentColor: C.brand }}
              />
              {t('flow.scheduleEnable')}
            </label>
          </div>
          {draft.schedule === null ? (
            <div style={{ fontSize: 12, color: C.caption }}>{t('flow.manualOnlyHint')}</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <Row label={t('form.repeat')}>
                <select
                  style={{ ...inputStyle, width: '100%' }}
                  value={draft.schedule.kind}
                  onChange={(event) => patchSchedule({ kind: event.target.value as ScheduleSpec['kind'] })}
                >
                  <option value="once">{t('reminder.typeAt')}</option>
                  <option value="interval">{t('reminder.typeEvery')}</option>
                  <option value="daily">{t('reminder.typeDaily')}</option>
                  <option value="weekly">{t('reminder.typeWeekly')}</option>
                  <option value="cron">{t('reminder.cronExpr')}</option>
                </select>
              </Row>
              <Row label={t('form.timeOrExpr')}>
                {draft.schedule.kind === 'once' ? (
                  <input
                    type="datetime-local"
                    style={{ ...inputStyle, width: '100%' }}
                    value={draft.schedule.at === null || draft.schedule.at === undefined ? '' : String(draft.schedule.at).slice(0, 16)}
                    onChange={(event) => patchSchedule({ at: event.target.value === '' ? null : new Date(event.target.value).toISOString() })}
                  />
                ) : null}
                {draft.schedule.kind === 'interval' ? (
                  <input
                    type="number"
                    min={1}
                    style={{ ...inputStyle, width: '100%' }}
                    value={draft.schedule.everyMinutes ?? 60}
                    onChange={(event) => patchSchedule({ everyMinutes: Number(event.target.value) })}
                  />
                ) : null}
                {draft.schedule.kind === 'daily' || draft.schedule.kind === 'weekly' ? (
                  <input
                    type="time"
                    style={{ ...inputStyle, width: '100%' }}
                    value={draft.schedule.time ?? '09:00'}
                    onChange={(event) => patchSchedule({ time: event.target.value })}
                  />
                ) : null}
                {draft.schedule.kind === 'cron' ? (
                  <input
                    style={{ ...inputStyle, width: '100%' }}
                    value={draft.schedule.cron ?? '0 9 * * *'}
                    onChange={(event) => patchSchedule({ cron: event.target.value })}
                    placeholder="0 9 * * *"
                  />
                ) : null}
              </Row>
              <Row label={t('form.timeZone')}>
                <input
                  style={{ ...inputStyle, width: '100%' }}
                  list="dsh-flow-timezones"
                  value={draft.timeZone}
                  onChange={(event) => patch({ timeZone: event.target.value })}
                />
                <datalist id="dsh-flow-timezones">
                  {zones.map((zone) => (
                    <option key={zone} value={zone} />
                  ))}
                </datalist>
              </Row>
              <Row label={t('form.missed')}>
                <select
                  style={{ ...inputStyle, width: '100%' }}
                  value={draft.missedPolicy}
                  onChange={(event) => patch({ missedPolicy: event.target.value === 'skip' ? 'skip' : 'catchup' })}
                >
                  <option value="catchup">{t('form.catchup')}</option>
                  <option value="skip">{t('form.skip')}</option>
                </select>
              </Row>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <Row label={t('form.workspace')}>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={workspaceKind === 'workspace' ? `ws:${draft.workspaceId ?? ''}` : workspaceKind === 'custom' ? 'custom' : 'task-dir'}
              onChange={(event) => {
                const value = event.target.value
                if (value === 'task-dir') {
                  patch({ workspaceId: null, workspace: null, workspaceSource: 'task-dir' })
                  return
                }
                if (value === 'custom') {
                  patch({ workspaceId: null, workspace: draft.workspace ?? '', workspaceSource: 'custom' })
                  return
                }
                const id = value.slice(3)
                const entry = workspaces.find((candidate) => candidate.id === id)
                patch({ workspaceId: id, workspace: entry?.path ?? draft.workspace, workspaceSource: 'workspace' })
              }}
            >
              <option value="task-dir">{t('form.workspaceTaskDir')}</option>
              {workspaces.map((entry) => (
                <option key={entry.id} value={`ws:${entry.id}`}>
                  {entry.title} — {entry.path}
                </option>
              ))}
              <option value="custom">{t('form.workspaceCustom')}</option>
            </select>
            {workspaceKind === 'custom' ? (
              <input
                style={{ ...inputStyle, width: '100%', marginTop: 6 }}
                value={draft.workspace ?? ''}
                onChange={(event) => patch({ workspace: event.target.value.trim() === '' ? null : event.target.value, workspaceId: null })}
                placeholder={t('form.workspacePathPlaceholder')}
              />
            ) : null}
          </Row>
          <Row label={t('flow.permission')}>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={draft.permissionPreset ?? ''}
              onChange={(event) => patch({ permissionPreset: event.target.value === '' ? null : event.target.value })}
            >
              <option value="">{t('flow.permissionDefault')}</option>
              {permissions.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {presetName(entry.value, t)}
                </option>
              ))}
            </select>
          </Row>
          <Row label={t('flow.defaultTimeout')}>
            <input
              type="number"
              min={1}
              style={{ ...inputStyle, width: '100%' }}
              value={draft.defaultTimeoutMinutes}
              onChange={(event) => patch({ defaultTimeoutMinutes: Number(event.target.value) })}
            />
          </Row>
        </div>

        {/* vars */}
        <div style={{ borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{t('flow.varsTitle')}</div>
          <div style={{ fontSize: 11, color: C.caption, marginBottom: 8 }}>{t('flow.varsHint')}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.entries(draft.vars).map(([key, value]) => (
              <div key={key} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 30px', gap: 8, alignItems: 'center' }}>
                <code style={{ fontSize: 11, fontFamily: 'var(--ds-font-family-code, monospace)', color: C.label2 }}>{`{{vars.${key}}}`}</code>
                <input
                  style={inputStyle}
                  value={value}
                  onChange={(event) => patch({ vars: { ...draft.vars, [key]: event.target.value } })}
                />
                <button
                  style={{ ...buttonStyle('danger'), padding: '4px 8px' }}
                  onClick={() => {
                    const next = { ...draft.vars }
                    delete next[key]
                    patch({ vars: next })
                  }}
                  aria-label={t('flow.varRemove')}
                >
                  ×
                </button>
              </div>
            ))}
            <VarAdder
              onAdd={(key, value) => patch({ vars: { ...draft.vars, [key]: value } })}
            />
          </div>
        </div>

        {error === null ? null : (
          <div style={{ fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: '8px 10px' }}>
            {error.raw ?? t('form.saveFailed', { message: error.raw ?? '' })}
          </div>
        )}
          </>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }}>
          <button style={buttonStyle()} onClick={props.onClose}>
            {t('action.cancel')}
          </button>
          <button
            style={buttonStyle('primary')}
            onClick={() => void (mode === 'json' ? saveJson() : save())}
            disabled={saving || (mode === 'form' && draft.steps.length === 0)}
          >
            {saving ? t('action.saving') : t('action.save')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function VarAdder(props: { onAdd: (key: string, value: string) => void }): React.ReactElement {
  const { t } = useI18n()
  const [key, setKey] = React.useState('')
  const [value, setValue] = React.useState('')
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 30px', gap: 8, alignItems: 'center' }}>
      <input
        style={{ ...inputStyle, fontFamily: 'var(--ds-font-family-code, monospace)', fontSize: 11 }}
        placeholder={t('flow.varKeyPlaceholder')}
        value={key}
        onChange={(event) => setKey(event.target.value)}
      />
      <input style={inputStyle} placeholder={t('flow.varValuePlaceholder')} value={value} onChange={(event) => setValue(event.target.value)} />
      <button
        style={{ ...buttonStyle(), padding: '4px 8px' }}
        onClick={() => {
          if (key.trim() === '') return
          props.onAdd(key.trim(), value)
          setKey('')
          setValue('')
        }}
        aria-label={t('flow.varAdd')}
      >
        +
      </button>
    </div>
  )
}

/* ------------------------------------------------------------ run detail */

const LIVE_FLOW_STATUSES: FlowRunStatus[] = ['running']
const RETRYABLE_STEP_STATUSES: FlowStepRun['status'][] = ['succeeded', 'failed', 'skipped', 'cancelled']

function FlowRunDetail(props: { flowRun: FlowRun; zone: string; onClose: () => void }): React.ReactElement {
  const { t, when, duration, time } = useI18n()
  const [flowRun, setFlowRun] = React.useState<FlowRun>(props.flowRun)
  const [expanded, setExpanded] = React.useState<string | null>(null)
  const [retrying, setRetrying] = React.useState<string | null>(null)
  const [retryError, setRetryError] = React.useState<string | null>(null)
  React.useEffect(() => {
    setFlowRun(props.flowRun)
  }, [props.flowRun])
  React.useEffect(() => {
    if (!LIVE_FLOW_STATUSES.includes(flowRun.status)) return
    let alive = true
    const tick = (): void => {
      void call<FlowRun>({ op: 'flowrun.detail', flowRunId: flowRun.id }).then((result) => {
        if (alive && result.ok) setFlowRun(result.value)
      })
    }
    const handle = setInterval(tick, 1500)
    return () => {
      alive = false
      clearInterval(handle)
    }
  }, [flowRun.id, flowRun.status])
  const log = flowRun.log ?? []
  // A run recorded by an older build may predate `steps`/`vars`, and the record
  // is kept as-is by the store's normalizer. Reading through defaults keeps an
  // old history entry from taking the whole panel down when it is opened.
  const steps = Array.isArray(flowRun.steps) ? flowRun.steps : []
  const vars = flowRun.vars !== null && typeof flowRun.vars === 'object' ? flowRun.vars : {}
  const doneCount = steps.filter((step) => step.status === 'succeeded').length
  return (
    <Modal title={t('flow.runTitle', { name: flowRun.flowName })} onClose={props.onClose} wide>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(96px, 120px) 1fr', gap: '8px 12px', fontSize: 12 }}>
        <Field label={t('run.field.status')}>
          <FlowRunBadge status={flowRun.status} />
        </Field>
        <Field label={t('run.field.trigger')}>{triggerLabel(flowRun.trigger, t)}</Field>
        <Field label={t('run.field.started')}>{when(flowRun.startedAt, props.zone)}</Field>
        <Field label={t('run.field.ended')}>{when(flowRun.endedAt, props.zone)}</Field>
        <Field label={t('run.field.duration')}>{duration(flowRun.durationMs)}</Field>
        <Field label={t('flow.runProgress')}>
          {t('flow.runProgressValue', { done: doneCount, total: steps.length })}
        </Field>
        {Object.keys(vars).length === 0 ? null : (
          <Field label={t('flow.varsTitle')}>
            <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
              {Object.entries(vars).map(([key, value]) => (
                <span key={key} style={{ fontSize: 11, background: C.layer2, border: `1px solid ${C.border}`, borderRadius: 6, padding: '1px 7px' }}>
                  {key}={value}
                </span>
              ))}
            </span>
          </Field>
        )}
      </div>

      {retryError === null ? null : (
        <div style={{ marginTop: 12, fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: '8px 10px' }}>
          {retryError}
        </div>
      )}
      {flowRun.error == null ? null : (
        <section style={{ marginTop: 14 }}>
          <SectionTitle>{t('run.section.error')}</SectionTitle>
          <div style={{ fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: '8px 10px', whiteSpace: 'pre-wrap' }}>
            {flowRun.error}
          </div>
        </section>
      )}

      <section style={{ marginTop: 16 }}>
        <SectionTitle>{t('flow.runSteps')}</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((step) => {
            const open = expanded === step.stepId
            return (
              <div key={step.stepId} style={{ ...card, background: C.layer2, border: `1px solid ${C.borderSoft}`, padding: '10px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <StepBadge status={step.status} />
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{step.stepId}</span>
                  {step.round > 1 ? <span style={{ fontSize: 11, color: C.caption }}>{t('flow.round', { round: step.round })}</span> : null}
                  {step.reviewRounds > 0 ? (
                    <span style={{ fontSize: 11, color: C.caption }}>
                      {t('flow.reviewCount', { count: step.reviewRounds })}
                      {step.verdict !== null ? ` · ${step.verdict === 'pass' ? t('flow.verdictPass') : t('flow.verdictFail')}` : ''}
                    </span>
                  ) : null}
                  {(step.artifactPaths ?? []).length > 0 ? (
                    <span style={{ fontSize: 11, color: C.caption }}>{t('flow.stepArtifacts', { count: (step.artifactPaths ?? []).length })}</span>
                  ) : null}
                  <div style={{ flex: 1 }} />
                  {flowRun.status !== 'running' && RETRYABLE_STEP_STATUSES.includes(step.status) ? (
                    <button
                      style={buttonStyle()}
                      disabled={retrying !== null}
                      onClick={() => {
                        setRetrying(step.stepId)
                        void call<unknown>({ op: 'flowrun.step.retry', flowRunId: flowRun.id, stepId: step.stepId })
                          .then((result) => {
                            setRetrying(null)
                            if (result.ok) {
                              setRetryError(null)
                              void call<FlowRun>({ op: 'flowrun.detail', flowRunId: flowRun.id }).then((fresh) => {
                                if (fresh.ok) setFlowRun(fresh.value)
                              })
                            } else {
                              setRetryError(result.message)
                            }
                          })
                          .catch((error) => {
                            setRetrying(null)
                            setRetryError(error instanceof Error ? error.message : String(error))
                          })
                      }}
                    >
                      {retrying === step.stepId ? t('flow.stepRetrying') : t('flow.stepRetry')}
                    </button>
                  ) : null}
                  <button style={buttonStyle()} onClick={() => setExpanded(open ? null : step.stepId)}>
                    {open ? t('flow.stepCollapse') : t('flow.stepExpand')}
                  </button>
                </div>
                {step.error == null ? null : (
                  <div style={{ fontSize: 12, color: C.error, marginTop: 6 }}>{step.error}</div>
                )}
                {!open ? null : (
                  <div style={{ marginTop: 8 }}>
                    {step.output == null ? null : (
                      <pre
                        style={{
                          fontFamily: 'var(--ds-font-family-code, monospace)',
                          fontSize: 11,
                          lineHeight: 1.6,
                          background: 'var(--dsw-alias-markdown-code-block)',
                          borderRadius: 8,
                          padding: '10px 12px',
                          margin: '0 0 8px',
                          whiteSpace: 'pre-wrap',
                          maxHeight: 200,
                          overflow: 'auto',
                        }}
                      >
                        {step.output}
                      </pre>
                    )}
                    {(step.artifactPaths ?? []).length === 0 ? null : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {(step.artifactPaths ?? []).map((path) => {
                          const canDownload = step.outputRunId != null
                          if (!canDownload) {
                            return (
                              <div key={path} style={{ fontSize: 11, color: C.label2, fontFamily: 'var(--ds-font-family-code, monospace)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={path}>
                                {path}
                              </div>
                            )
                          }
                          return (
                            <button
                              key={path}
                              type="button"
                              title={path}
                              style={{
                                ...buttonStyle(),
                                fontSize: 11,
                                color: 'var(--dsw-alias-text-link, #4f7cff)',
                                fontFamily: 'var(--ds-font-family-code, monospace)',
                                border: 'none',
                                background: 'none',
                                padding: 0,
                                cursor: 'pointer',
                                textAlign: 'left',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                              onClick={() => {
                                const url = `/dsh-task-center/artifact?runId=${encodeURIComponent(step.outputRunId ?? '')}&path=${encodeURIComponent(path)}`
                                fetch(url, { credentials: 'same-origin' })
                                  .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(`HTTP ${response.status}`))))
                                  .then((blob) => {
                                    const objectUrl = URL.createObjectURL(blob)
                                    const link = document.createElement('a')
                                    link.href = objectUrl
                                    link.download = path.split('/').pop() ?? 'artifact'
                                    link.style.display = 'none'
                                    document.body.appendChild(link)
                                    link.click()
                                    document.body.removeChild(link)
                                    setTimeout(() => URL.revokeObjectURL(objectUrl), 5000)
                                  })
                                  .catch(() => {
                                    // Fallback: navigate current tab (works when fetch is fine but download was blocked).
                                    window.location.href = url
                                  })
                              }}
                            >
                              {path.split('/').pop()}
                            </button>
                          )
                        })}
                      </div>
                    )}
                    {(step.runIds ?? []).length === 0 ? null : (
                      <div style={{ fontSize: 11, color: C.caption, marginTop: 6 }}>
                        {t('flow.stepRuns')}: {(step.runIds ?? []).map((id) => id.slice(0, 8)).join(', ')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <section style={{ marginTop: 16 }}>
        <SectionTitle>{t('run.section.log')}</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 220, overflow: 'auto' }}>
          {log.map((entry, index) => (
            <div key={`${entry.at}-${index}`} style={{ display: 'flex', gap: 8, fontSize: 11 }}>
              <span style={{ color: C.caption, flexShrink: 0 }}>{time(entry.at, props.zone)}</span>
              <span style={{ color: entry.level === 'error' ? C.error : entry.level === 'warn' ? C.warn : C.label2 }}>{entry.text}</span>
            </div>
          ))}
        </div>
      </section>
    </Modal>
  )
}
