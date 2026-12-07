/**
 * Manager UI for the unified『自动化任务』page: tasks that really execute, plus
 * the Host's own Session reminders, in one list.
 *
 * Rendered through the Host's own Slots: it takes over the native panel key
 * (`schedules`), so the shipped sidebar entry keeps its id, position and label
 * and there is still exactly one visible entry. Only React is imported from the
 * shared registry.
 *
 * Localization follows the Host: both slot entries declare `locale: task-center`
 * and consume the `t` the renderer hands down. That `t` changes reference on
 * every locale revision, which is what makes an open page update in place — no
 * remount, so a half-written draft, the open tab, filters and dialogs survive a
 * language switch. `ctx.locale` is read for one more thing only: the active id
 * that drives `Intl` date, weekday, duration, number and byte formatting.
 */

import * as React from 'react'

import type {
  ApiErr,
  FlowRun,
  ReminderDelivery,
  ReminderHistory,
  ReminderRow,
  ReminderTimingChange,
  Run,
  RunStatus,
  RunTrigger,
  StateSnapshot,
  Task,
  TaskTemplate,
} from '../shared/types.ts'
import type { Translate } from '../shared/i18n.ts'
import {
  MESSAGES,
  copySuffix,
  describeLegacyIssue,
  describeReminderText,
  describeRunError,
  describeScheduleText,
  draftTaskName,
  joinList,
  pluralKey,
  presetLabel,
  presetName,
  reminderBannerText,
  sessionModeLabel,
  statusLabel,
  templateDescription,
  templateName,
  triggerLabel,
} from '../shared/i18n.ts'
import { BootStrip, CompatPanel, CrashBoundary } from './boundary.tsx'
import { FlowsPanel } from './flows.tsx'
import { PROTOCOL } from '../shared/protocol.ts'
import {
  POLL_MS,
  TOAST_MS,
  type LocaleService,
  Localized,
  LocaleMissing,
  adoptLocale,
  useI18n,
  type Notice,
  noticeText,
  apiNotice,
  call,
  C,
  card,
  inputStyle,
  StatusBadge,
  Switch,
  Field,
  SectionTitle,
  Row,
  Modal,
  RunDetail,
} from './ui.tsx'

/** The native panel key this page takes over, so the sidebar entry stays. */
const NATIVE_PANEL_ID = 'schedules'
/** The plugin's own former key, kept only so an old selection still lands here. */
const LEGACY_PANEL_ID = 'task-center'
/** Dictionary namespace; the Host merges it into its own locale registry. */
export const NS = 'task-center'

/* -------------------------------------------------------------- localization */


let localeService: LocaleService | null = null


/* --------------------------------------------------------------- transport */

/** A stale page after an update: the payload speaks a protocol this build lacks. */
export interface Mismatch {
  found: number | null
  pluginVersion: string | null
}

interface SnapshotState {
  snapshot: StateSnapshot | null
  error: ApiErr | null
  mismatch: Mismatch | null
  reload: () => void
}

/**
 * Poll the Host once per `POLL_MS`.
 *
 * Two properties matter more than the polling itself, and both were learned the
 * hard way: a slow answer must not stack up behind the next tick (that turns a
 * restart into a burst of failing requests), and a protocol the page cannot read
 * must not be rendered at all. So the loop is a self-rescheduling timeout, it
 * skips a tick while one is in flight, it backs off while the Host is away, and
 * it validates `protocol` before handing the payload to the page.
 */
function useSnapshot(): SnapshotState {
  const [snapshot, setSnapshot] = React.useState<StateSnapshot | null>(null)
  const [error, setError] = React.useState<ApiErr | null>(null)
  const [mismatch, setMismatch] = React.useState<Mismatch | null>(null)
  const inflight = React.useRef(false)
  const alive = React.useRef(true)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const failures = React.useRef(0)

  const apply = React.useCallback((result: Awaited<ReturnType<typeof call<StateSnapshot>>>): void => {
    if (!alive.current) return
    if (!result.ok) {
      failures.current += 1
      setError(result)
      return
    }
    failures.current = 0
    setError(null)
    const value = result.value
    const protocol = typeof value.protocol === 'number' ? value.protocol : null
    if (protocol !== null && protocol !== PROTOCOL) {
      // Keep the old snapshot off screen: it belongs to a different contract.
      setMismatch({ found: protocol, pluginVersion: value.pluginVersion ?? null })
      setSnapshot(null)
      return
    }
    setMismatch(null)
    setSnapshot(value)
  }, [])

  const tick = React.useCallback(async (): Promise<void> => {
    if (!alive.current) return
    if (inflight.current) return
    inflight.current = true
    try {
      apply(await call<StateSnapshot>({ op: 'state' }))
    } finally {
      inflight.current = false
      if (!alive.current) return
      // Back off to 10 s while the Host is away, so a restart is not hammered.
      const delay = failures.current === 0 ? POLL_MS : Math.min(POLL_MS * 4, 10_000)
      timer.current = setTimeout(() => void tick(), delay)
    }
  }, [apply])

  React.useEffect(() => {
    alive.current = true
    void tick()
    return () => {
      alive.current = false
      if (timer.current !== null) clearTimeout(timer.current)
    }
  }, [tick])

  const reload = React.useCallback((): void => {
    if (timer.current !== null) clearTimeout(timer.current)
    void tick()
  }, [tick])

  return { snapshot, error, mismatch, reload }
}

/* ------------------------------------------------------------------ tokens */

function buttonStyle(kind: 'primary' | 'ghost' | 'danger' = 'ghost'): React.CSSProperties {
  const base: React.CSSProperties = {
    font: 'inherit',
    fontSize: 12,
    borderRadius: 8,
    padding: '5px 11px',
    cursor: 'pointer',
    border: `1px solid ${kind === 'primary' ? 'transparent' : C.border}`,
    transition: 'background var(--ds-transition-duration, 120ms) var(--ds-ease-in-out, ease)',
    whiteSpace: 'nowrap',
  }
  if (kind === 'primary') {
    return { ...base, background: C.primary, color: C.onPrimary, borderColor: 'transparent' }
  }
  if (kind === 'danger') {
    return { ...base, background: 'transparent', color: C.error, borderColor: C.border }
  }
  return { ...base, background: C.layer2, color: C.label }
}

/* ------------------------------------------------------------------ status */

/* -------------------------------------------------------------------- page */

export function TaskCenterPage(props: Record<string, unknown>): React.ReactElement {
  const service = localeService
  if (service === null) return <LocaleMissing />
  return (
    <Localized slotT={props.t} service={service}>
      <CrashBoundary>
        <TaskCenterScreen uiWorkspace={props.uiWorkspace as UiWorkspace | undefined} />
      </CrashBoundary>
    </Localized>
  )
}

interface UiWorkspace {
  openSession?: (sessionId: string) => void
  pickDirectory?: () => Promise<unknown>
}

function TaskCenterScreen(props: { uiWorkspace?: UiWorkspace }): React.ReactElement {
  const i18n = useI18n()
  const { t, tp, locale } = i18n
  void locale
  const { snapshot, error, mismatch, reload } = useSnapshot()
  const [tab, setTab] = React.useState<'tasks' | 'flows' | 'runs'>('tasks')
  const [statusFilter, setStatusFilter] = React.useState<'all' | 'enabled' | 'paused'>('all')
  const [query, setQuery] = React.useState('')
  const [selected, setSelected] = React.useState<string[]>([])
  const [editing, setEditing] = React.useState<Task | null>(null)
  const [templatePicker, setTemplatePicker] = React.useState(false)
  const [detailRun, setDetailRun] = React.useState<Run | null>(null)
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [confirmBulk, setConfirmBulk] = React.useState(false)
  const [confirmReminderBulk, setConfirmReminderBulk] = React.useState(false)
  const [runTaskId, setRunTaskId] = React.useState<string>('all')
  const [sourceFilter, setSourceFilter] = React.useState<'all' | 'auto' | 'reminder'>('all')
  const [pickedReminders, setPickedReminders] = React.useState<string[]>([])
  const [reminderDetail, setReminderDetail] = React.useState<ReminderRow | null>(null)
  const [focusFlowRun, setFocusFlowRun] = React.useState<FlowRun | null>(null)

  const openSession = React.useCallback(
    (sessionId: string | null) => {
      if (sessionId === null) return
      props.uiWorkspace?.openSession?.(sessionId)
    },
    [props.uiWorkspace],
  )

  React.useEffect(() => {
    if (notice === null) return
    const handle = setTimeout(() => setNotice(null), TOAST_MS)
    return () => clearTimeout(handle)
  }, [notice])

  const tasks = snapshot?.tasks ?? []
  const runs = snapshot?.runs ?? []
  const reminders = snapshot?.reminders ?? []
  const reminderError = snapshot?.reminderError ?? null
  const zone = snapshot?.timeZone ?? 'UTC'

  const counts = {
    all: tasks.length + reminders.length,
    enabled: tasks.filter((task) => task.enabled).length + reminders.filter((row) => row.status === 'active').length,
    paused: tasks.filter((task) => !task.enabled).length + reminders.filter((row) => row.status === 'inactive').length,
    auto: tasks.length,
    reminder: reminders.length,
  }

  const matches = (name: string, prompt: string): boolean => {
    const needle = query.trim().toLowerCase()
    if (needle.length === 0) return true
    return `${name}\n${prompt}`.toLowerCase().includes(needle)
  }

  type UnifiedRow =
    | { kind: 'auto'; key: string; task: Task; nextAt: string | null }
    | { kind: 'reminder'; key: string; reminder: ReminderRow; nextAt: string | null }

  const rows: UnifiedRow[] = []
  if (sourceFilter !== 'reminder') {
    for (const task of tasks) {
      if (statusFilter === 'enabled' && !task.enabled) continue
      if (statusFilter === 'paused' && task.enabled) continue
      if (!matches(task.name, task.prompt)) continue
      rows.push({ kind: 'auto', key: `auto:${task.id}`, task, nextAt: task.enabled ? task.nextRunAt : null })
    }
  }
  if (sourceFilter !== 'auto') {
    for (const reminder of reminders) {
      const active = reminder.status === 'active'
      if (statusFilter === 'enabled' && !active) continue
      if (statusFilter === 'paused' && active) continue
      if (!matches(reminder.title, reminder.prompt)) continue
      rows.push({
        kind: 'reminder',
        key: reminder.key,
        reminder,
        nextAt: active && reminder.scheduledAt !== '' ? reminder.scheduledAt : null,
      })
    }
  }
  rows.sort((left, right) => {
    if (left.nextAt === null && right.nextAt === null) return left.key.localeCompare(right.key)
    if (left.nextAt === null) return 1
    if (right.nextAt === null) return -1
    return left.nextAt.localeCompare(right.nextAt)
  })

  const act = async (request: Record<string, unknown>, success?: Notice): Promise<boolean> => {
    setBusy(true)
    const result = await call<unknown>(request)
    setBusy(false)
    if (!result.ok) {
      setNotice(apiNotice(result))
      return false
    }
    if (success !== undefined) setNotice(success)
    return true
  }

  const startNew = (templateId: string | null): void => {
    const template = (snapshot?.templates ?? []).find((entry) => entry.id === templateId) ?? null
    setEditing(draftTask(template, zone, t))
    setTemplatePicker(false)
  }

  const bulk = async (action: 'enable' | 'pause' | 'delete'): Promise<void> => {
    const count = selected.length
    setBusy(true)
    const succeeded = await act(
      { op: 'task.bulk', ids: selected, action },
      { key: pluralKey(locale, `toast.bulk${action === 'enable' ? 'Enabled' : action === 'pause' ? 'Paused' : 'Deleted'}`, count), params: { count } },
    )
    setBusy(false)
    if (succeeded) setSelected([])
    if (succeeded && action === 'delete') setConfirmBulk(false)
  }

  // A stale bundle must not be rendered against a newer payload: show the two
  // protocol numbers instead of letting the shape mismatch throw deeper in.
  if (mismatch !== null) {
    return <CompatPanel found={mismatch.found} expected={PROTOCOL} pluginVersion={mismatch.pluginVersion} />
  }

  return (
    <div style={{ height: '100%', overflow: 'auto', background: C.base, color: C.label }}>
      <div style={{ maxWidth: 1040, margin: '0 auto', padding: '28px 28px 80px' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ font: 'inherit', fontSize: 20, fontWeight: 600, margin: 0 }}>{t('app.title')}</h1>
            <div style={{ fontSize: 12, color: C.label2, marginTop: 4 }}>
              {t('app.subtitle', { zone })}
              {snapshot === null ? ` · ${t('app.connecting')}` : ''}
            </div>
          </div>
          <button style={buttonStyle('ghost')} onClick={() => setTemplatePicker(true)} disabled={busy}>
            {t('action.newFromTemplate')}
          </button>
          <button style={buttonStyle('primary')} onClick={() => startNew('blank')} disabled={busy}>
            {t('action.newTask')}
          </button>
        </header>

        <BootStrip boot={snapshot?.boot} onResumed={reload} />

        {error !== null ? (
          <div style={{ ...card, marginTop: 14, borderColor: C.danger, color: C.error, fontSize: 12 }} role="alert">
            {error.code === 'network' ? (
              <div>{t('error.network', { message: error.message })}</div>
            ) : (
              <>
                <div>{t('error.stateFailed')}</div>
                <div style={{ color: C.label2, marginTop: 4 }}>{error.message}</div>
              </>
            )}
          </div>
        ) : null}

        <nav style={{ display: 'flex', gap: 18, borderBottom: `1px solid ${C.borderSoft}`, margin: '16px 0 18px' }}>
          {(['tasks', 'flows', 'runs'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              aria-current={tab === key ? 'page' : undefined}
              style={{
                font: 'inherit',
                fontSize: 13,
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${tab === key ? C.brand : 'transparent'}`,
                color: tab === key ? C.label : C.label2,
                padding: '6px 2px 8px',
                cursor: 'pointer',
                fontWeight: tab === key ? 600 : 400,
              }}
            >
              {key === 'tasks' ? t('nav.tasks') : key === 'flows' ? t('nav.flows') : t('nav.runs')}
              <span style={{ marginLeft: 6, fontSize: 11, color: C.caption }}>
                {key === 'tasks' ? counts.all : key === 'flows' ? (snapshot?.flows ?? []).length : runs.length}
              </span>
            </button>
          ))}
        </nav>

        {tab === 'tasks' ? (
          <>
            {reminderError !== null ? (
              <div
                style={{
                  ...card,
                  borderColor: C.warn,
                  color: C.warn,
                  fontSize: 12,
                  marginBottom: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
                role="alert"
              >
                <span style={{ flex: 1, minWidth: 200 }}>
                  {reminderBannerText(
                    reminderError,
                    snapshot?.reminderErrorCode ?? null,
                    snapshot?.reminderErrorDetail ?? null,
                    t,
                  )}
                </span>
                <button style={buttonStyle()} onClick={() => reload()}>
                  {t('action.retry')}
                </button>
              </div>
            ) : null}

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: C.caption }}>{t('filter.source')}</span>
              {(
                [
                  ['all', t('filter.sourceAll'), counts.all],
                  ['auto', t('filter.sourceAuto'), counts.auto],
                  ['reminder', t('filter.sourceReminder'), counts.reminder],
                ] as const
              ).map(([key, label, count]) => (
                <button
                  key={key}
                  onClick={() => setSourceFilter(key)}
                  aria-pressed={sourceFilter === key}
                  style={{ ...buttonStyle(sourceFilter === key ? 'primary' : 'ghost'), borderRadius: 999 }}
                >
                  {label} {count}
                </button>
              ))}
              <div style={{ flex: 1 }} />
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
              <span style={{ fontSize: 12, color: C.caption }}>{t('filter.status')}</span>
              {(
                [
                  ['all', t('filter.statusAll'), counts.all],
                  ['enabled', t('filter.statusRunning'), counts.enabled],
                  ['paused', t('filter.statusPaused'), counts.paused],
                ] as const
              ).map(([key, label, count]) => (
                <button
                  key={key}
                  onClick={() => setStatusFilter(key)}
                  aria-pressed={statusFilter === key}
                  style={{ ...buttonStyle(statusFilter === key ? 'primary' : 'ghost'), borderRadius: 999 }}
                >
                  {label} {count}
                </button>
              ))}
              <div style={{ flex: 1 }} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('filter.searchPlaceholder')}
                aria-label={t('filter.searchPlaceholder')}
                style={{ ...inputStyle, width: 240, maxWidth: '100%' }}
              />
            </div>

            {selected.length > 0 ? (
              <div
                style={{
                  ...card,
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center',
                  marginBottom: 12,
                  padding: '8px 12px',
                  background: C.layer2,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 12, color: C.label2 }}>
                  {tp('list.selected', selected.length)}
                  {busy ? ` · ${t('list.processing')}` : ''}
                </span>
                <div style={{ flex: 1 }} />
                <button style={buttonStyle()} disabled={busy} onClick={() => void bulk('enable')}>
                  {t('list.bulkEnable')}
                </button>
                <button style={buttonStyle()} disabled={busy} onClick={() => void bulk('pause')}>
                  {t('list.bulkPause')}
                </button>
                {confirmBulk ? (
                  <>
                    <span style={{ fontSize: 12, color: C.error }}>{tp('list.bulkDeleteConfirm', selected.length)}</span>
                    <button style={buttonStyle('danger')} disabled={busy} onClick={() => void bulk('delete')}>
                      {busy ? t('list.bulkDeleting') : t('list.bulkConfirmDelete')}
                    </button>
                    <button style={buttonStyle()} disabled={busy} onClick={() => setConfirmBulk(false)}>
                      {t('action.cancel')}
                    </button>
                  </>
                ) : (
                  <button style={buttonStyle('danger')} disabled={busy} onClick={() => setConfirmBulk(true)}>
                    {t('list.bulkDelete')}
                  </button>
                )}
              </div>
            ) : null}

            {rows.length === 0 ? (
              <div style={{ ...card, textAlign: 'center', padding: '44px 20px', color: C.label2 }}>
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  {counts.all === 0 ? t('list.emptyNoTasks') : t('list.emptyNoMatch')}
                </div>
                <div style={{ fontSize: 12, color: C.caption }}>{t('list.emptyHint')}</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {rows.map((row) =>
                  row.kind === 'auto' ? (
                    <TaskCard
                      key={row.key}
                      task={row.task}
                      zone={zone}
                      busy={busy}
                      checked={selected.includes(row.task.id)}
                      onCheck={(checked) =>
                        setSelected((current) =>
                          checked ? [...current, row.task.id] : current.filter((id) => id !== row.task.id),
                        )
                      }
                      onToggle={() => void act({ op: 'task.enabled', id: row.task.id, enabled: !row.task.enabled })}
                      onRun={() => void act({ op: 'run.now', id: row.task.id }, { key: 'toast.queued' })}
                      onEdit={() => setEditing(row.task)}
                      onDuplicate={() =>
                        void act(
                          { op: 'task.duplicate', id: row.task.id, suffix: copySuffix(locale) },
                          { key: 'toast.duplicated' },
                        )
                      }
                      onDelete={() => void act({ op: 'task.delete', id: row.task.id }, { key: 'toast.deleted' })}
                      onOpenRuns={() => {
                        setTab('runs')
                        setQuery('')
                        setRunTaskId(row.task.id)
                      }}
                    />
                  ) : (
                    <ReminderCard
                      key={row.key}
                      reminder={row.reminder}
                      zone={zone}
                      busy={busy}
                      checked={pickedReminders.includes(row.reminder.id)}
                      onCheck={(checked) =>
                        setPickedReminders((current) =>
                          checked ? [...current, row.reminder.id] : current.filter((id) => id !== row.reminder.id),
                        )
                      }
                      onOpen={() => setReminderDetail(row.reminder)}
                      onOpenSession={(sessionId) => openSession(sessionId)}
                      onDelete={async () => {
                        const result = await call<unknown>({
                          op: 'reminder.delete',
                          id: row.reminder.id,
                          sessionId: row.reminder.sessionId,
                        })
                        setNotice(result.ok ? { key: 'toast.reminderDeleted' } : apiNotice(result))
                        if (result.ok) {
                          setPickedReminders((current) => current.filter((id) => id !== row.reminder.id))
                          reload()
                        }
                      }}
                    />
                  ),
                )}
              </div>
            )}

            {pickedReminders.length > 0 ? (
              <div
                style={{
                  ...card,
                  marginTop: 12,
                  background: C.layer2,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 12, color: C.label2, flex: 1, minWidth: 220 }}>
                  {tp('reminder.selection', pickedReminders.length)}
                </span>
                {confirmReminderBulk ? (
                  <>
                    <span style={{ fontSize: 12, color: C.error }}>{tp('reminder.bulkDeleteConfirm', pickedReminders.length)}</span>
                    <button
                      style={buttonStyle('danger')}
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true)
                        setConfirmReminderBulk(false)
                        const done: string[] = []
                        const failed: string[] = []
                        const results = await Promise.allSettled(
                          pickedReminders.map(async (id) => {
                            const row = reminders.find((entry) => entry.id === id)
                            if (row === undefined) return { ok: false, label: t('toast.reminderGone', { id }) }
                            const result = await call<unknown>({ op: 'reminder.delete', id: row.id, sessionId: row.sessionId })
                            return { ok: result.ok, label: reminderTitle(row, t), code: result.ok ? null : (result as { code?: string }).code }
                          }),
                        )
                        for (const outcome of results) {
                          if (outcome.status === 'fulfilled' && outcome.value.ok) done.push(outcome.value.label)
                          else {
                            const label = outcome.status === 'fulfilled' ? outcome.value.label : '?'
                            const code = outcome.status === 'fulfilled' ? (outcome.value.code ?? '') : ''
                            failed.push(`${label}${t('list.detailSeparator')}${code || t('error.unknown')}`)
                          }
                        }
                        setBusy(false)
                        setPickedReminders([])
                        reload()
                        setNotice(
                          failed.length === 0
                            ? { key: pluralKey(locale, 'toast.remindersDeleted', done.length), params: { count: done.length } }
                            : {
                                key: 'toast.remindersPartial',
                                params: { done: done.length, failed: failed.length, detail: joinList(failed, locale) },
                              },
                        )
                      }}
                    >
                      {busy ? t('list.bulkDeleting') : t('list.bulkConfirmDelete')}
                    </button>
                    <button style={buttonStyle()} disabled={busy} onClick={() => setConfirmReminderBulk(false)}>
                      {t('action.cancel')}
                    </button>
                  </>
                ) : (
                  <button style={buttonStyle('danger')} disabled={busy} onClick={() => setConfirmReminderBulk(true)}>
                    {t('reminder.bulkDelete', { count: pickedReminders.length })}
                  </button>
                )}
                <button style={buttonStyle()} disabled={busy} onClick={() => setPickedReminders([])}>
                  {t('action.clearSelection')}
                </button>
              </div>
            ) : null}
          </>
        ) : tab === 'flows' ? (
          <FlowsPanel
            snapshot={snapshot}
            zone={zone}
            busy={busy}
            setBusy={setBusy}
            onNotify={(next) => setNotice(next)}
            focusRun={focusFlowRun}
            onFocusRun={setFocusFlowRun}
          />
        ) : (
          <RunsView
            runs={runs}
            tasks={tasks}
            zone={zone}
            taskId={runTaskId}
            onTaskId={setRunTaskId}
            onDetail={(run) => setDetailRun(run)}
            onRetry={(run) => void act({ op: 'run.retry', runId: run.id }, { key: 'toast.retried' })}
            onCancel={(run) => void act({ op: 'run.cancel', runId: run.id }, { key: 'toast.stopRequested' })}
            onClear={() => void act({ op: 'runs.clear' }, { key: 'toast.runsCleared' })}
          />
        )}
      </div>

      {templatePicker ? (
        <Modal title={t('template.pickerTitle')} onClose={() => setTemplatePicker(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 11, color: C.caption, lineHeight: 1.5 }}>{t('template.note')}</div>
            {(snapshot?.templates ?? []).map((template) => (
              <button
                key={template.id}
                onClick={() => startNew(template.id)}
                style={{ ...card, textAlign: 'left', cursor: 'pointer', background: C.layer2, border: `1px solid ${C.border}` }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{templateName(template, t)}</div>
                <div style={{ fontSize: 12, color: C.label2, lineHeight: 1.5 }}>{templateDescription(template, t)}</div>
                {template.task.prompt.trim() === '' ? null : (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: 11, color: C.caption, marginBottom: 4 }}>{t('template.command')}</div>
                    {(() => {
                      // The stored prompt is user-facing evidence of what will run: show it
                      // verbatim (Chinese in this release) instead of machine-translating it.
                      const prompt = template.task.prompt.trim()
                      const shown = prompt.length > 160 ? `${prompt.slice(0, 160)}…` : prompt
                      return (
                        <pre
                          style={{
                            margin: 0,
                            fontFamily: 'var(--ds-font-family-code, monospace)',
                            fontSize: 11,
                            lineHeight: 1.5,
                            color: C.label2,
                            background: 'var(--dsw-alias-markdown-code-block)',
                            borderRadius: 6,
                            padding: '6px 8px',
                            whiteSpace: 'pre-wrap',
                            maxHeight: 96,
                            overflow: 'auto',
                          }}
                        >
                          {shown}
                        </pre>
                      )
                    })()}
                  </div>
                )}
              </button>
            ))}
          </div>
        </Modal>
      ) : null}

      {editing !== null ? (
        <TaskForm
          task={editing}
          snapshot={snapshot}
          uiWorkspace={props.uiWorkspace}
          onReload={reload}
          onClose={() => setEditing(null)}
          onSaved={(saved, savedNotice) => {
            setEditing(null)
            setNotice(
              savedNotice ?? {
                key: 'toast.savedTaskNext',
                params: { name: saved.name },
                at: saved.nextRunAt,
                atZone: saved.timeZone,
              },
            )
          }}
        />
      ) : null}

      {detailRun !== null ? (
        <RunDetail
          run={detailRun}
          zone={zone}
          onClose={() => setDetailRun(null)}
          onOpenSession={openSession}
          onOpenFlowRun={(flowRunId) => {
            const open = (found: FlowRun | undefined): void => {
              if (found === undefined) return
              setDetailRun(null)
              setTab('flows')
              setFocusFlowRun(found)
            }
            const found = (snapshot?.flowRuns ?? []).find((row) => row.id === flowRunId)
            if (found !== undefined) {
              open(found)
              return
            }
            // Pruned runs may not sit in the snapshot; fetch the record directly.
            void call<FlowRun>({ op: 'flowrun.detail', flowRunId }).then((result) => {
              open(result.ok ? result.value : undefined)
            })
          }}
        />
      ) : null}

      {reminderDetail === null ? null : (
        <ReminderDetail
          reminder={reminderDetail}
          zone={zone}
          onClose={() => setReminderDetail(null)}
          onToast={(next) => setNotice(next)}
          onChanged={() => reload()}
        />
      )}

      {notice !== null ? (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 28,
            transform: 'translateX(-50%)',
            maxWidth: 'min(720px, calc(100vw - 48px))',
            background: 'var(--dsw-alias-toast-bg)',
            color: 'var(--dsw-alias-toast-label)',
            fontSize: 12,
            padding: '8px 16px',
            borderRadius: 999,
            zIndex: 60,
            boxShadow: '0 6px 24px rgba(0,0,0,.18)',
          }}
        >
          {noticeText(notice, i18n)}
        </div>
      ) : null}
    </div>
  )
}

/** Native reminder titles are user data; a missing one is a UI placeholder. */
function reminderTitle(row: ReminderRow, t: Translate): string {
  return row.titleMissing || row.title === '' ? t('reminder.unnamed') : row.title
}

/* --------------------------------------------------------------- task card */

interface TaskCardProps {
  task: Task
  zone: string
  busy: boolean
  checked: boolean
  onCheck: (checked: boolean) => void
  onToggle: () => void
  onRun: () => void
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
  onOpenRuns: () => void
}

/**
 * What the card says about model, folder and permission has to be the truth the
 * scheduler will act on — a label that promises isolation the engine does not
 * deliver is worse than no label.
 */
function modelLabel(task: Task, t: Translate): string {
  if (task.model === null) return t('card.modelDefault')
  const effort = task.reasoningEffort === null ? '' : ` · ${task.reasoningEffort}`
  return t('card.model', { model: `${task.model.provider}/${task.model.model}${effort}` })
}

function workspaceLabel(task: Task, t: Translate): string {
  if (task.workspaceId !== null) return task.workspace ?? t('card.workspace', { id: task.workspaceId })
  if (task.workspace !== null && task.workspace.trim() !== '') {
    return t('card.workspaceUnregistered', { path: task.workspace })
  }
  return t('card.taskDir')
}

function permissionLabel(task: Task, t: Translate): string {
  if (task.permissionPreset !== null) return presetName(task.permissionPreset, t)
  return t('preset.legacy', { sandbox: task.permission.sandbox, approval: task.permission.approval })
}

function TaskCard(props: TaskCardProps): React.ReactElement {
  const { t, when, locale } = useI18n()
  const { task } = props
  const [confirming, setConfirming] = React.useState(false)
  const next = task.nextRunAt === null ? null : Date.parse(task.nextRunAt)
  const overdue = next !== null && next < Date.now()
  const issues = task.legacyIssueDetails ?? []
  return (
    <div style={{ ...card, opacity: task.enabled ? 1 : 0.72 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <input
          type="checkbox"
          checked={props.checked}
          onChange={(event) => props.onCheck(event.target.checked)}
          aria-label={task.name}
          style={{ marginTop: 4, accentColor: C.brand }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{task.name}</span>
            <span
              style={{
                fontSize: 11,
                color: task.enabled ? C.success : C.label3,
                background: task.enabled ? C.successSoft : C.layer2,
                borderRadius: 999,
                padding: '0 8px',
                lineHeight: '18px',
              }}
            >
              {task.enabled ? t('card.enabled') : t('card.paused')}
            </span>
            {task.sessionMode === 'persistent' ? (
              <span style={{ fontSize: 11, color: C.label2, border: `1px solid ${C.border}`, borderRadius: 999, padding: '0 8px', lineHeight: '18px' }}>
                {sessionModeLabel('persistent', t)}
              </span>
            ) : null}
            <span style={{ fontSize: 11, color: C.caption }}>{modelLabel(task, t)}</span>
            <span style={{ fontSize: 11, color: C.caption }}>{permissionLabel(task, t)}</span>
          </div>
          <div style={{ fontSize: 12, color: C.label2, marginTop: 6, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <span>{t('card.rule', { rule: describeScheduleText(task.schedule, task.timeZone, { locale, t }) })}</span>
            <span>
              {t('card.next', {
                value: task.enabled
                  ? `${when(task.nextRunAt, task.timeZone)} (${task.timeZone})`
                  : t('card.validityPaused'),
              })}
            </span>
            <span>{t('card.folder', { value: workspaceLabel(task, t) })}</span>
          </div>
          {task.legacyIssues.length === 0 && issues.length === 0 ? null : (
            <div style={{ fontSize: 11, color: C.warn, marginTop: 4, lineHeight: 1.6 }}>
              {t('card.needsConfirm', {
                issues:
                  issues.length > 0
                    ? issues.map((issue) => describeLegacyIssue(issue, t)).join(t('list.joinSeparator'))
                    : task.legacyIssues.join(t('list.joinSeparator')),
              })}
            </div>
          )}
          <div style={{ fontSize: 12, color: C.caption, marginTop: 4, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <span>{t('card.missedPolicy', { value: task.missedPolicy === 'catchup' ? t('form.catchup') : t('form.skip') })}</span>
            <span>{t('card.timeout', { minutes: task.timeoutMinutes })}</span>
            <span>{t('card.retries', { count: task.maxRetries })}</span>
            <span>
              {t('card.validity', {
                value:
                  task.startAt === null && task.endAt === null
                    ? t('card.validityForever')
                    : `${when(task.startAt, task.timeZone)} → ${when(task.endAt, task.timeZone)}`,
              })}
            </span>
          </div>
          {task.lastError !== null ? (
            <div style={{ fontSize: 12, color: C.error, marginTop: 6, background: C.warnSoft, borderRadius: 6, padding: '4px 8px' }}>
              {t('card.lastError', { message: task.lastError.message })}
            </div>
          ) : null}
          {overdue && task.enabled ? (
            <div style={{ fontSize: 11, color: C.warn, marginTop: 6 }}>{t('card.overdue')}</div>
          ) : null}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <Switch on={task.enabled} onToggle={props.onToggle} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12, paddingLeft: 26, flexWrap: 'wrap' }}>
        <button style={buttonStyle('primary')} onClick={props.onRun} disabled={props.busy}>
          {t('action.runNow')}
        </button>
        <button style={buttonStyle()} onClick={props.onEdit} disabled={props.busy}>
          {t('action.edit')}
        </button>
        <button style={buttonStyle()} onClick={props.onDuplicate} disabled={props.busy}>
          {t('action.duplicate')}
        </button>
        <button style={buttonStyle()} onClick={props.onOpenRuns}>
          {t('action.viewRuns')}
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
          <button style={buttonStyle('danger')} onClick={() => setConfirming(true)}>
            {t('action.delete')}
          </button>
        )}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- runs list */

interface RunsViewProps {
  runs: Run[]
  tasks: Task[]
  zone: string
  onDetail: (run: Run) => void
  onRetry: (run: Run) => void
  onCancel: (run: Run) => void
  onClear: () => void
  /** Current task filter, owned by the page so 「查看记录」can scope it. */
  taskId: string
  onTaskId: (taskId: string) => void
}

const RUN_STATUSES: RunStatus[] = ['queued', 'running', 'waiting-approval', 'succeeded', 'failed', 'cancelled', 'timeout']
const RUN_TRIGGERS: RunTrigger[] = ['schedule', 'catchup', 'manual', 'retry']

function RunsView(props: RunsViewProps): React.ReactElement {
  const { t, when, duration } = useI18n()
  const [status, setStatus] = React.useState<RunStatus | 'all'>('all')
  const [trigger, setTrigger] = React.useState<RunTrigger | 'all'>('all')
  const taskId = props.taskId
  const filtered = props.runs.filter((run) => {
    if (status !== 'all' && run.status !== status) return false
    if (trigger !== 'all' && run.trigger !== trigger) return false
    if (taskId !== 'all' && run.taskId !== taskId) return false
    return true
  })
  return (
    <>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
        <select
          style={inputStyle}
          value={status}
          aria-label={t('run.field.status')}
          onChange={(event) => setStatus(event.target.value as RunStatus | 'all')}
        >
          <option value="all">{t('filter.allStatuses')}</option>
          {RUN_STATUSES.map((key) => (
            <option key={key} value={key}>
              {statusLabel(key, t)}
            </option>
          ))}
        </select>
        <select
          style={inputStyle}
          value={trigger}
          aria-label={t('run.field.trigger')}
          onChange={(event) => setTrigger(event.target.value as RunTrigger | 'all')}
        >
          <option value="all">{t('filter.allTriggers')}</option>
          {RUN_TRIGGERS.map((key) => (
            <option key={key} value={key}>
              {triggerLabel(key, t)}
            </option>
          ))}
        </select>
        <select
          style={inputStyle}
          value={taskId}
          aria-label={t('filter.allTasks')}
          onChange={(event) => props.onTaskId(event.target.value)}
        >
          <option value="all">{t('filter.allTasks')}</option>
          {props.tasks.map((task) => (
            <option key={task.id} value={task.id}>
              {task.name}
            </option>
          ))}
        </select>
        <div style={{ flex: 1 }} />
        <button style={buttonStyle()} onClick={props.onClear}>
          {t('action.clearFinished')}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div style={{ ...card, textAlign: 'center', padding: '40px 20px', color: C.label2, fontSize: 13 }}>
          {t('runs.empty')}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((run) => {
            const error = describeRunError(run.error, t)
            return (
              <div key={run.id} style={{ ...card, padding: '10px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <StatusBadge status={run.status} />
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{run.taskName}</span>
                  <span style={{ fontSize: 11, color: C.caption, border: `1px solid ${C.border}`, borderRadius: 999, padding: '0 7px', lineHeight: '17px' }}>
                    {triggerLabel(run.trigger, t)}
                  </span>
                  {run.attempt > 1 ? <span style={{ fontSize: 11, color: C.caption }}>{t('runs.attempt', { attempt: run.attempt })}</span> : null}
                  <div style={{ flex: 1 }} />
                  <span style={{ fontSize: 11, color: C.label2 }}>{when(run.startedAt ?? run.createdAt, props.zone)}</span>
                  <span style={{ fontSize: 11, color: C.caption }}>{duration(run.durationMs)}</span>
                  <button style={buttonStyle()} onClick={() => props.onDetail(run)}>
                    {t('action.details')}
                  </button>
                  {run.status === 'running' || run.status === 'queued' || run.status === 'waiting-approval' ? (
                    <button style={buttonStyle('danger')} onClick={() => props.onCancel(run)}>
                      {t('action.stop')}
                    </button>
                  ) : (
                    <button style={buttonStyle()} onClick={() => props.onRetry(run)}>
                      {t('action.rerun')}
                    </button>
                  )}
                </div>
                {error.text === '' ? null : (
                  <div style={{ fontSize: 12, color: C.error, marginTop: 6 }}>{error.text}</div>
                )}
                {(run.artifacts ?? []).length > 0 ? (
                  <div style={{ fontSize: 11, color: C.label2, marginTop: 6 }}>
                    {t('runs.artifacts', {
                      count: (run.artifacts ?? []).length,
                      names: (run.artifacts ?? []).slice(0, 2).map((item) => item.path.split('/').pop()).join(', '),
                    })}
                    {(run.artifacts ?? []).length > 2 ? t('runs.artifactsMore') : ''}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

/* -------------------------------------------------------------- run detail */



/* ------------------------------------------------------------------- modal */

/* --------------------------------------------------------------- task form */

function draftTask(template: TaskTemplate | null, zone: string, t: Translate): Task {
  const base: Partial<Task> = template === null ? {} : template.task
  const nowIso = new Date().toISOString()
  return {
    id: '',
    name: base.name ?? draftTaskName(template, t),
    prompt: base.prompt ?? '',
    attachments: [],
    model: base.model ?? null,
    reasoningEffort: base.reasoningEffort ?? null,
    workspace: base.workspace ?? null,
    sessionMode: base.sessionMode ?? 'independent',
    sessionId: null,
    sessionModelKey: null,
    permission: base.permission ?? { approval: 'never', sandbox: 'workspace-write' },
    permissionPreset: base.permissionPreset ?? null,
    permissionSource: base.permissionSource ?? 'legacy',
    modelSource: base.modelSource ?? 'default',
    workspaceId: base.workspaceId ?? null,
    workspaceSource: base.workspaceSource ?? 'task-dir',
    legacyIssues: [],
    schedule: base.schedule ?? { kind: 'daily', time: '09:00' },
    timeZone: base.timeZone ?? zone,
    startAt: null,
    endAt: null,
    missedPolicy: base.missedPolicy ?? 'catchup',
    enabled: true,
    maxRetries: base.maxRetries ?? 1,
    timeoutMinutes: base.timeoutMinutes ?? 20,
    createdAt: nowIso,
    updatedAt: nowIso,
    nextRunAt: null,
    lastRunAt: null,
    lastRunStatus: null,
    lastError: null,
    templateId: template?.id ?? null,
  }
}

function TaskForm(props: {
  task: Task
  snapshot: StateSnapshot | null
  uiWorkspace?: UiWorkspace
  onReload?: () => void
  onClose: () => void
  onSaved: (task: Task, notice?: Notice) => void
}): React.ReactElement {
  const i18n = useI18n()
  const { t, weekday } = i18n
  const [draft, setDraft] = React.useState<Task>(() => structuredClone(props.task))
  const [error, setError] = React.useState<Notice | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [zones, setZones] = React.useState<string[]>([])
  const models = props.snapshot?.models ?? []
  // Only a model that publishes thinking levels gets a thinking control: a
  // selector the Host cannot honour would be a fake switch.
  const selectedEntry =
    draft.model === null
      ? null
      : models.find((entry) => entry.provider === draft.model?.provider && entry.model === draft.model?.model) ?? null
  const reasoningOptions = selectedEntry?.reasoning?.efforts ?? []
  const [pendingFull, setPendingFull] = React.useState(false)
  const workspaces = props.snapshot?.workspaces ?? []
  const permissions = props.snapshot?.permissions ?? []
  const workspaceKind: 'task-dir' | 'workspace' | 'custom' =
    draft.workspaceId !== null
      ? 'workspace'
      : draft.workspace !== null && draft.workspace.trim() !== ''
        ? 'custom'
        : 'task-dir'
  const workspacePathHint =
    draft.workspaceId !== null ? (workspaces.find((entry) => entry.id === draft.workspaceId)?.path ?? draft.workspace) : draft.workspace
  const permissionHint =
    draft.permissionPreset === null ? null : presetLabelValue(permissions, draft.permissionPreset, t)
  const permissionError =
    draft.permissionPreset !== null && permissions.length > 0 && permissionHint === draft.permissionPreset
      ? t('preset.unknown')
      : null

  const patch = (next: Partial<Task>): void => setDraft((current) => ({ ...current, ...next }))
  const patchSchedule = (next: Partial<Task['schedule']>): void =>
    setDraft((current) => ({ ...current, schedule: { ...current.schedule, ...next } }))

  // "Choose another folder" must go through the Host: only a registered
  // workspace gives the scheduler a path it can keep in sync after a rename.
  const pickFolder = async (): Promise<void> => {
    setError(null)
    try {
      const ui = props.uiWorkspace
      if (ui === undefined || typeof ui.pickDirectory !== 'function') throw new Error(t('form.noPicker'))
      const picked = await ui.pickDirectory()
      const path =
        typeof picked === 'string'
          ? picked
          : typeof (picked as { path?: unknown } | null)?.path === 'string'
            ? String((picked as { path: string }).path)
            : ''
      if (path.trim() === '') throw new Error(t('form.noPath'))
      const created = await call<{ workspaceId: string; path: string }>({ op: 'workspace.create', path: path.trim() })
      if (!created.ok) throw new Error(created.message)
      patch({ workspaceId: created.value.workspaceId, workspace: created.value.path })
      props.onReload?.()
    } catch (caught) {
      setError({ raw: (caught as Error).message })
    }
  }

  React.useEffect(() => {
    void call<string[]>({ op: 'timezones' }).then((result) => {
      if (result.ok) setZones(result.value)
    })
  }, [])

  const save = async (): Promise<void> => {
    setSaving(true)
    const result = await call<Task>({ op: 'task.save', task: draft })
    setSaving(false)
    if (!result.ok) {
      setError(apiNotice(result))
      return
    }
    props.onSaved(result.value)
  }

  const runLater = async (): Promise<void> => {
    setSaving(true)
    setError(null)
    const saved = await call<Task>({ op: 'task.save', task: draft })
    if (!saved.ok) {
      setSaving(false)
      setError({ key: 'form.saveFailed', params: { message: saved.message }, raw: saved.message })
      return
    }
    const started = await call<Run>({ op: 'run.now', id: saved.value.id })
    setSaving(false)
    if (!started.ok) {
      // Saved but not started: keep the dialog open with the real reason.
      setError({
        key: 'form.startedFail',
        params: { name: saved.value.name, message: started.message },
        raw: started.message,
      })
      return
    }
    props.onSaved(saved.value, {
      key: 'toast.savedAndStarted',
      params: { run: started.value.id, status: statusLabel(started.value.status, t) },
      raw: started.value.id,
    })
  }

  return (
    <Modal title={props.task.id === '' ? t('form.newTitle') : t('form.editTitle')} onClose={props.onClose} wide>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Row label={t('form.name')}>
          <input
            style={{ ...inputStyle, width: '100%' }}
            value={draft.name}
            onChange={(event) => patch({ name: event.target.value })}
            placeholder={t('form.namePlaceholder')}
          />
        </Row>

        <Row label={t('form.prompt')}>
          <textarea
            style={{ ...inputStyle, width: '100%', minHeight: 120, resize: 'vertical', lineHeight: 1.6 }}
            value={draft.prompt}
            onChange={(event) => patch({ prompt: event.target.value })}
            placeholder={t('form.promptPlaceholder')}
          />
        </Row>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <Row label={t('form.model')}>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={draft.model === null ? '' : `${draft.model.provider}/${draft.model.model}`}
              onChange={(event) => {
                const value = event.target.value
                if (value === '') {
                  patch({ model: null })
                  return
                }
                const [provider, ...rest] = value.split('/')
                patch({ model: { provider: provider ?? '', model: rest.join('/') } })
              }}
            >
              <option value="">{t('form.modelDefault')}</option>
              {models.map((entry) => {
                const value = `${entry.provider}/${entry.model}`
                return (
                  <option key={value} value={value}>
                    {entry.provider} · {entry.label}
                  </option>
                )
              })}
            </select>
          </Row>
          <Row label={t('form.workspace')}>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={workspaceKind === 'workspace' ? `ws:${draft.workspaceId ?? ''}` : workspaceKind === 'custom' ? 'custom' : 'task-dir'}
              onChange={(event) => {
                const value = event.target.value
                if (value === 'task-dir') {
                  patch({ workspaceId: null, workspace: null })
                  return
                }
                if (value === 'custom') {
                  patch({ workspaceId: null, workspace: draft.workspace ?? '' })
                  return
                }
                const id = value.slice(3)
                const entry = workspaces.find((candidate) => candidate.id === id)
                patch({ workspaceId: id, workspace: entry?.path ?? draft.workspace })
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
              <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                <input
                  style={{ ...inputStyle, flex: 1, minWidth: 160 }}
                  value={draft.workspace ?? ''}
                  onChange={(event) => patch({ workspace: event.target.value.trim() === '' ? null : event.target.value, workspaceId: null })}
                  placeholder={t('form.workspacePathPlaceholder')}
                />
                <button style={buttonStyle()} onClick={() => void pickFolder()}>
                  {t('action.pickFolder')}
                </button>
              </div>
            ) : null}
            <div style={{ fontSize: 11, color: C.caption, lineHeight: 1.5 }}>
              {workspaceKind === 'workspace'
                ? t('form.workspaceHintWorkspace')
                : workspaceKind === 'custom'
                  ? t('form.workspaceHintCustom')
                  : t('form.workspaceHintTaskDir')}
              {workspacePathHint === null ? '' : t('form.workspaceCurrent', { path: workspacePathHint })}
            </div>
          </Row>
        </div>

        {reasoningOptions.length > 0 ? (
          <Row label={t('form.reasoning', { model: selectedEntry?.label ?? '' })}>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={draft.reasoningEffort ?? ''}
              onChange={(event) => patch({ reasoningEffort: event.target.value === '' ? null : event.target.value })}
            >
              <option value="">{t('form.reasoningDefault')}</option>
              {reasoningOptions.map((effort) => (
                <option key={effort.id} value={effort.id} title={effort.description ?? ''}>
                  {effort.name}
                  {selectedEntry?.reasoning?.defaultEffort === effort.id ? t('form.reasoningSuffix') : ''}
                </option>
              ))}
            </select>
          </Row>
        ) : null}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <Row label={t('form.sessionMode')}>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={draft.sessionMode}
              onChange={(event) => patch({ sessionMode: event.target.value as Task['sessionMode'] })}
            >
              <option value="independent">{t('session.independentCreate')}</option>
              <option value="persistent">{t('session.persistentReuse')}</option>
            </select>
          </Row>
          <Row label={t('form.timeZone')}>
            <input
              style={{ ...inputStyle, width: '100%' }}
              list="dsh-task-center-timezones"
              value={draft.timeZone}
              onChange={(event) => patch({ timeZone: event.target.value })}
            />
            <datalist id="dsh-task-center-timezones">
              {zones.map((zone) => (
                <option key={zone} value={zone} />
              ))}
            </datalist>
          </Row>
        </div>

        <div style={{ borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>{t('form.schedule')}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <Row label={t('form.repeat')}>
              <select
                style={{ ...inputStyle, width: '100%' }}
                value={draft.schedule.kind}
                onChange={(event) => patchSchedule({ kind: event.target.value as Task['schedule']['kind'] })}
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
                  value={toZoneInput(draft.schedule.at ?? null, draft.timeZone)}
                  onChange={(event) => patchSchedule({ at: fromZoneInput(event.target.value, draft.timeZone) })}
                />
              ) : null}
              {draft.schedule.kind === 'interval' ? (
                <input
                  type="number"
                  min={1}
                  style={{ ...inputStyle, width: '100%' }}
                  value={draft.schedule.everyMinutes ?? 60}
                  onChange={(event) => patchSchedule({ everyMinutes: Number(event.target.value) })}
                  placeholder={t('form.intervalPlaceholder')}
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
          </div>

          {draft.schedule.kind === 'weekly' ? (
            <Row label={t('form.weekdays')}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                  const active = (draft.schedule.weekdays ?? []).includes(day)
                  return (
                    <button
                      key={day}
                      style={buttonStyle(active ? 'primary' : 'ghost')}
                      aria-pressed={active}
                      onClick={() => {
                        const current = new Set(draft.schedule.weekdays ?? [])
                        if (current.has(day)) current.delete(day)
                        else current.add(day)
                        patchSchedule({ weekdays: [...current].sort((a, b) => a - b) })
                      }}
                    >
                      {weekday(day)}
                    </button>
                  )
                })}
              </div>
            </Row>
          ) : null}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginTop: 12 }}>
            <Row label={t('form.validity')}>
              <select
                style={{ ...inputStyle, width: '100%' }}
                value={draft.startAt === null && draft.endAt === null ? 'forever' : 'window'}
                onChange={(event) => {
                  if (event.target.value === 'forever') {
                    patch({ startAt: null, endAt: null })
                    return
                  }
                  const start = new Date()
                  const end = new Date(Date.now() + 30 * 24 * 3600 * 1000)
                  patch({ startAt: start.toISOString(), endAt: end.toISOString() })
                }}
              >
                <option value="forever">{t('form.forever')}</option>
                <option value="window">{t('form.window')}</option>
              </select>
            </Row>
            <Row label={t('form.missed')}>
              <select
                style={{ ...inputStyle, width: '100%' }}
                value={draft.missedPolicy}
                onChange={(event) => patch({ missedPolicy: event.target.value as Task['missedPolicy'] })}
              >
                <option value="catchup">{t('form.catchup')}</option>
                <option value="skip">{t('form.skip')}</option>
              </select>
            </Row>
          </div>

          {draft.startAt !== null || draft.endAt !== null ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginTop: 12 }}>
              <Row label={t('form.startAt')}>
                <input
                  type="datetime-local"
                  style={{ ...inputStyle, width: '100%' }}
                  value={toZoneInput(draft.startAt, draft.timeZone)}
                  onChange={(event) => patch({ startAt: fromZoneInput(event.target.value, draft.timeZone) })}
                />
              </Row>
              <Row label={t('form.endAt')}>
                <input
                  type="datetime-local"
                  style={{ ...inputStyle, width: '100%' }}
                  value={toZoneInput(draft.endAt, draft.timeZone)}
                  onChange={(event) => patch({ endAt: fromZoneInput(event.target.value, draft.timeZone) })}
                />
              </Row>
            </div>
          ) : null}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 12 }}>
            <Row label={t('form.retries')}>
              <input
                type="number"
                min={0}
                max={5}
                style={{ ...inputStyle, width: '100%' }}
                value={draft.maxRetries}
                onChange={(event) => patch({ maxRetries: Number(event.target.value) })}
              />
            </Row>
            <Row label={t('form.timeout')}>
              <input
                type="number"
                min={1}
                style={{ ...inputStyle, width: '100%' }}
                value={draft.timeoutMinutes}
                onChange={(event) => patch({ timeoutMinutes: Number(event.target.value) })}
              />
            </Row>
            <Row label={t('form.status')}>
              <select
                style={{ ...inputStyle, width: '100%' }}
                value={draft.enabled ? 'on' : 'off'}
                onChange={(event) => patch({ enabled: event.target.value === 'on' })}
              >
                <option value="on">{t('form.enabled')}</option>
                <option value="off">{t('form.paused')}</option>
              </select>
            </Row>
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>{t('form.permissions')}</div>
          <Row label={t('form.permissionPreset')}>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={draft.permissionPreset ?? ''}
              onChange={(event) => {
                const value = event.target.value
                if (value === '') {
                  patch({ permissionPreset: null, permissionSource: 'legacy' })
                  return
                }
                if (value === 'danger-full-access') {
                  setPendingFull(true)
                  return
                }
                patch({ permissionPreset: value, permissionSource: 'preset' })
              }}
            >
              {draft.permissionPreset === null ? <option value="">{t('form.permissionNone')}</option> : null}
              {permissions.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {presetLabel(entry, t)}
                  {entry.description === undefined ? '' : ` — ${entry.description}`}
                </option>
              ))}
            </select>
            <div style={{ fontSize: 11, color: C.caption, lineHeight: 1.5 }}>
              {t('form.permissionHint', {
                value:
                  permissionHint === null
                    ? t('preset.legacy', { sandbox: draft.permission.sandbox, approval: draft.permission.approval })
                    : permissionHint,
              })}
            </div>
            {permissionError === null ? null : (
              <div style={{ fontSize: 11, color: C.warn, marginTop: 4 }}>{permissionError}</div>
            )}
            {pendingFull ? (
              <div style={{ marginTop: 10, border: `1px solid ${C.warn}`, borderRadius: 8, padding: '10px 12px', background: C.warnSoft }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{t('form.fullAccessTitle')}</div>
                <div style={{ fontSize: 11, color: C.label2, lineHeight: 1.6, marginBottom: 8 }}>
                  {t('form.fullAccessBody')}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    style={buttonStyle('primary')}
                    onClick={() => {
                      patch({ permissionPreset: 'danger-full-access', permissionSource: 'preset' })
                      setPendingFull(false)
                    }}
                  >
                    {t('form.fullAccessAccept')}
                  </button>
                  <button style={buttonStyle()} onClick={() => setPendingFull(false)}>
                    {t('action.cancel')}
                  </button>
                </div>
              </div>
            ) : null}
          </Row>
        </div>

        <Row label={t('form.attachments')}>
          <textarea
            style={{ ...inputStyle, width: '100%', minHeight: 54, resize: 'vertical', lineHeight: 1.5 }}
            value={draft.attachments.join('\n')}
            onChange={(event) =>
              patch({ attachments: event.target.value.split('\n').map((line) => line.trim()).filter((line) => line.length > 0) })
            }
            placeholder="/Users/you/notes/brand.md"
          />
        </Row>

        {error !== null ? (
          <div style={{ fontSize: 12, color: C.error }} role="alert">
            {noticeText(error, i18n)}
          </div>
        ) : null}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 4, flexWrap: 'wrap' }}>
          <button style={buttonStyle()} onClick={props.onClose}>
            {t('action.cancel')}
          </button>
          <button style={buttonStyle()} onClick={() => void runLater()} disabled={saving}>
            {t('action.saveRun')}
          </button>
          <button style={buttonStyle('primary')} onClick={() => void save()} disabled={saving}>
            {saving ? t('action.saving') : t('action.save')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/** The hint for a saved preset id, or the id itself when the Host dropped it. */
function presetLabelValue(permissions: { value: string; name: string }[], value: string, t: Translate): string {
  const entry = permissions.find((candidate) => candidate.value === value)
  return entry === undefined ? value : presetLabel(entry, t)
}

/** Render an instant as the wall clock of `timeZone`, in the `<input>` shape. */
function toZoneInput(iso: string | null, timeZone: string): string {
  if (iso === null) return ''
  const at = Date.parse(iso)
  if (!Number.isFinite(at)) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(at))
  const pick = (type: string): string => parts.find((part) => part.type === type)?.value ?? '00'
  const hour = pick('hour') === '24' ? '00' : pick('hour')
  return `${pick('year')}-${pick('month')}-${pick('day')}T${hour}:${pick('minute')}`
}

/** Interpret `<input>` wall clock as a wall clock in `timeZone`. */
function fromZoneInput(value: string, timeZone: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim())
  if (match === null) return null
  const [, year, month, day, hour, minute] = match
  // Two offset probes are enough to resolve the zone's offset at that wall time.
  const guess = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute))
  let instant = guess
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const shifted = guess - offsetAt(instant, timeZone)
    if (shifted === instant) break
    instant = shifted
  }
  return Number.isFinite(instant) ? new Date(instant).toISOString() : null
}

function offsetAt(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date(instant))
  const pick = (type: string): number => Number(parts.find((part) => part.type === type)?.value ?? 0)
  const hour = pick('hour') === 24 ? 0 : pick('hour')
  const asUtc = Date.UTC(pick('year'), pick('month') - 1, pick('day'), hour, pick('minute'), pick('second'))
  return asUtc - instant
}

/* ------------------------------------------------------- native reminders */

function sourceBadge(source: 'auto' | 'reminder'): React.CSSProperties {
  return {
    fontSize: 11,
    padding: '1px 7px',
    borderRadius: 999,
    background: source === 'auto' ? C.successSoft : C.layer3,
    color: source === 'auto' ? C.success : C.label2,
    border: `1px solid ${source === 'auto' ? 'transparent' : C.borderSoft}`,
    whiteSpace: 'nowrap',
  }
}

interface ReminderCardProps {
  reminder: ReminderRow
  zone: string
  busy: boolean
  checked: boolean
  onCheck: (checked: boolean) => void
  onOpen: () => void
  onDelete: () => void
  onOpenSession: (sessionId: string) => void
}

function ReminderCard(props: ReminderCardProps): React.ReactElement {
  const { t, locale, when } = useI18n()
  const { reminder } = props
  const [confirming, setConfirming] = React.useState(false)
  const next = reminder.scheduledAt === '' ? null : Date.parse(reminder.scheduledAt)
  const overdue = reminder.status === 'active' && next !== null && next < Date.now()
  const color = reminder.status === 'active' ? C.warn : C.label2
  const title = reminderTitle(reminder, t)
  return (
    <div style={{ ...card, background: C.layer1 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <input
          type="checkbox"
          checked={props.checked}
          onChange={(event) => props.onCheck(event.target.checked)}
          aria-label={title}
          style={{ marginTop: 4, accentColor: C.brand }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
            <span style={sourceBadge('reminder')}>{t('reminder.badge')}</span>
            <span style={{ fontSize: 11, color }}>{reminder.status === 'active' ? t('reminder.statusActive') : t('reminder.statusInactive')}</span>
            {overdue ? <span style={{ fontSize: 11, color: C.warn }}>{t('reminder.overdue')}</span> : null}
          </div>
          <div style={{ fontSize: 12, color: C.label2, marginTop: 6 }}>
            {t('reminder.rule', { rule: describeReminderText(reminder, props.zone, { locale, t }) })}
          </div>
          <div style={{ fontSize: 12, color: C.label2, marginTop: 2 }}>
            {t('reminder.next', {
              time: reminder.scheduledAt === '' ? '—' : when(reminder.scheduledAt, reminder.timeZone ?? props.zone),
              zone: reminder.timeZone === null ? '' : ` (${reminder.timeZone})`,
            })}
          </div>
          <div style={{ fontSize: 12, color: C.label2, marginTop: 2 }}>
            {t('reminder.deliverTo')}
            <button
              style={{
                font: 'inherit',
                fontSize: 12,
                background: 'transparent',
                border: 'none',
                color: C.brand,
                cursor: reminder.sessionId === '' ? 'default' : 'pointer',
                padding: 0,
              }}
              disabled={reminder.sessionId === ''}
              onClick={() => props.onOpenSession(reminder.sessionId)}
            >
              {reminder.sessionId === '' ? t('reminder.unknownSession') : reminder.sessionId}
            </button>
          </div>
          <div style={{ fontSize: 11, color: C.caption, marginTop: 4 }}>{t('reminder.note')}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        <button style={buttonStyle()} onClick={props.onOpen} disabled={props.busy}>
          {t('reminder.openHistory')}
        </button>
        <span
          style={{
            ...buttonStyle(),
            color: C.caption,
            cursor: 'not-allowed',
            background: 'transparent',
          }}
          title={t('reminder.pauseTitle')}
          aria-disabled="true"
        >
          {t('reminder.pauseDisabled')}
        </span>
        {confirming ? (
          <>
            <span style={{ fontSize: 12, color: C.error }}>{t('reminder.deleteConfirm')}</span>
            <button style={buttonStyle('danger')} disabled={props.busy} onClick={props.onDelete}>
              {t('action.confirmDelete')}
            </button>
            <button style={buttonStyle()} disabled={props.busy} onClick={() => setConfirming(false)}>
              {t('action.cancel')}
            </button>
          </>
        ) : (
          <button style={buttonStyle('danger')} disabled={props.busy} onClick={() => setConfirming(true)}>
            {t('action.delete')}
          </button>
        )}
      </div>
    </div>
  )
}

interface ReminderDetailProps {
  reminder: ReminderRow
  zone: string
  onClose: () => void
  onToast: (notice: Notice) => void
  onChanged: () => void
}

function ReminderDetail(props: ReminderDetailProps): React.ReactElement {
  const i18n = useI18n()
  const { t, when, weekday } = i18n
  const { reminder } = props
  const [history, setHistory] = React.useState<ReminderHistory | null>(null)
  const [historyError, setHistoryError] = React.useState<Notice | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [title, setTitle] = React.useState(reminderTitle(reminder, t))
  const [prompt, setPrompt] = React.useState(reminder.prompt)
  const [kind, setKind] = React.useState<ReminderTimingChange['kind']>(reminder.kind === 'after' ? 'every' : reminder.kind)
  const [time, setTime] = React.useState('09:00')
  const [zone, setZone] = React.useState(reminder.timeZone ?? props.zone)
  const [expression, setExpression] = React.useState('*/15 9-17 * * 1-5')
  const [weekdays, setWeekdays] = React.useState<number[]>([5])
  const [everySeconds, setEverySeconds] = React.useState(3600)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<Notice | null>(null)

  const loadHistory = React.useCallback(async () => {
    setLoading(true)
    const result = await call<ReminderHistory>({
      op: 'reminder.history',
      id: reminder.id,
      sessionId: reminder.sessionId,
      limit: 50,
    })
    setLoading(false)
    if (result.ok) {
      setHistory(result.value)
      setHistoryError(null)
    } else {
      setHistoryError(apiNotice(result))
    }
  }, [reminder.id, reminder.sessionId])

  React.useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  const change = (): ReminderTimingChange => {
    const timeZone = zone.trim()
    switch (kind) {
      case 'daily':
        return { kind: 'daily', daily: { time, time_zone: timeZone } }
      case 'weekly':
        return { kind: 'weekly', weekly: { time, time_zone: timeZone, weekdays } }
      case 'cron':
        return { kind: 'cron', cron: { expression, time_zone: timeZone } }
      case 'every':
        return { kind: 'every', every_seconds: everySeconds }
      default:
        return { kind: 'at', at: { date: toZoneInput(new Date().toISOString(), timeZone).slice(0, 10), time, time_zone: timeZone } }
    }
  }

  const save = async (withTiming: boolean): Promise<void> => {
    setSaving(true)
    setError(null)
    const result = await call<unknown>({
      op: 'reminder.update',
      id: reminder.id,
      sessionId: reminder.sessionId,
      title,
      prompt,
      ...(withTiming ? { change: change() } : {}),
    })
    setSaving(false)
    if (!result.ok) {
      setError(apiNotice(result))
      return
    }
    props.onToast({ key: withTiming ? 'reminder.savedWithRule' : 'reminder.savedNameContent' })
    props.onChanged()
  }

  const zoneLabel = reminder.timeZone ?? props.zone
  return (
    <Modal title={t('reminder.detailTitle', { title })} onClose={props.onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ ...card, background: C.layer2, fontSize: 12, color: C.label2 }}>{t('reminder.detailNote')}</div>

        <Field label={t('reminder.name')}>
          <input value={title} onChange={(event) => setTitle(event.target.value)} style={{ ...inputStyle, width: '100%' }} />
        </Field>
        <Field label={t('reminder.content')}>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            rows={3}
            style={{ ...inputStyle, resize: 'vertical', width: '100%' }}
          />
        </Field>

        <SectionTitle>{t('reminder.triggerRule')}</SectionTitle>
        <Row label={t('reminder.type')}>
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as ReminderTimingChange['kind'])}
            style={{ ...inputStyle, width: '100%' }}
          >
            <option value="daily">{t('reminder.typeDaily')}</option>
            <option value="weekly">{t('reminder.typeWeekly')}</option>
            <option value="cron">{t('reminder.typeCron')}</option>
            <option value="every">{t('reminder.typeEvery')}</option>
            <option value="at">{t('reminder.typeAt')}</option>
          </select>
        </Row>
        {kind === 'every' ? (
          <Row label={t('reminder.intervalSeconds')}>
            <input
              type="number"
              min={60}
              value={everySeconds}
              onChange={(event) => setEverySeconds(Number(event.target.value))}
              style={{ ...inputStyle, width: '100%' }}
            />
          </Row>
        ) : kind === 'cron' ? (
          <Row label={t('reminder.cronExpr')}>
            <input value={expression} onChange={(event) => setExpression(event.target.value)} style={{ ...inputStyle, width: '100%' }} />
          </Row>
        ) : (
          <Row label={t('reminder.time')}>
            <input value={time} onChange={(event) => setTime(event.target.value)} style={{ ...inputStyle, width: '100%' }} />
          </Row>
        )}
        {kind === 'weekly' ? (
          <Row label={t('reminder.weekday')}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const active = weekdays.includes(day)
                return (
                  <button
                    key={day}
                    style={buttonStyle(active ? 'primary' : 'ghost')}
                    aria-pressed={active}
                    onClick={() =>
                      setWeekdays((current) =>
                        active ? current.filter((value) => value !== day) : [...current, day].sort((a, b) => a - b),
                      )
                    }
                  >
                    {weekday(day)}
                  </button>
                )
              })}
            </div>
          </Row>
        ) : null}
        {kind !== 'every' ? (
          <Row label={t('reminder.timeZone')}>
            <input value={zone} onChange={(event) => setZone(event.target.value)} style={{ ...inputStyle, width: '100%' }} />
          </Row>
        ) : null}

        {error !== null ? (
          <div style={{ fontSize: 12, color: C.error }} role="alert">
            {noticeText(error, i18n)}
          </div>
        ) : null}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button style={buttonStyle('primary')} disabled={saving} onClick={() => void save(false)}>
            {t('reminder.saveNameContent')}
          </button>
          <button style={buttonStyle()} disabled={saving} onClick={() => void save(true)}>
            {t('reminder.saveWithRule')}
          </button>
        </div>

        <SectionTitle>{t('reminder.history')}</SectionTitle>
        {loading ? (
          <div style={{ fontSize: 12, color: C.label2 }}>{t('reminder.historyLoading')}</div>
        ) : historyError !== null ? (
          <div style={{ fontSize: 12, color: C.error }} role="alert">
            {noticeText(historyError, i18n)}
            <button style={{ ...buttonStyle(), marginLeft: 8 }} onClick={() => void loadHistory()}>
              {t('action.retry')}
            </button>
          </div>
        ) : history === null || history.records.length === 0 ? (
          <div style={{ fontSize: 12, color: C.label2 }}>{t('reminder.historyEmpty')}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {history.records.map((record: ReminderDelivery) => (
              <div
                key={`${record.messageId}-${record.deliveredAt}`}
                style={{ ...card, background: C.layer2, padding: '8px 10px', fontSize: 12 }}
              >
                <div style={{ color: C.label }}>
                  {t('reminder.delivered', { time: when(record.deliveredAt, zoneLabel) })}
                </div>
                <div style={{ color: C.label2, marginTop: 2 }}>
                  {t('reminder.historyScheduled', {
                    scheduled: when(record.scheduledAt, zoneLabel),
                    message: record.messageId,
                  })}
                </div>
                {record.prompt === null ? null : (
                  <div style={{ color: C.caption, marginTop: 4, whiteSpace: 'pre-wrap' }}>{record.prompt}</div>
                )}
              </div>
            ))}
            {history.earlierRecordsPruned ? (
              <div style={{ fontSize: 11, color: C.caption }}>
                {t('reminder.historyPruned')}
                {history.retention === null
                  ? ''
                  : t('reminder.historyRetention', { days: history.retention.days, records: history.retention.records })}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </Modal>
  )
}

/** One-line hand-off for a panel selection persisted under the old key. */
function LegacyRedirect(props: Record<string, unknown>): React.ReactElement {
  const service = localeService
  if (service === null) return <LocaleMissing />
  return (
    <Localized slotT={props.t} service={service}>
      <LegacyNotice selectPanel={(props as { selectPanel?: (id: string) => void }).selectPanel} />
    </Localized>
  )
}

function LegacyNotice(props: { selectPanel?: (id: string) => void }): React.ReactElement {
  const { t } = useI18n()
  React.useEffect(() => {
    props.selectPanel?.(NATIVE_PANEL_ID)
    // The hand-off runs once; a language switch must not re-select the panel.
  }, [props.selectPanel])
  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: C.base,
        color: C.label2,
        fontSize: 13,
        gap: 10,
        flexWrap: 'wrap',
        padding: 16,
        textAlign: 'center',
      }}
    >
      {t('legacy.redirect')}
      <button style={buttonStyle()} onClick={() => props.selectPanel?.(NATIVE_PANEL_ID)}>
        {t('action.open')}
      </button>
    </div>
  )
}

/* --------------------------------------------------------------- entry bits */

/**
 * Client half. The Host rejects equal key + priority registrations; the lowest
 * priority renders. Shadow the native `schedules` page at -10, leaving its
 * default-priority registration alive regardless of which plugin starts first.
 * The shipped sidebar entry still opens this page without a second entry.
 *
 * The plugin's former key stays registered as a one-line hand-off, so a panel
 * selection persisted before the upgrade still lands on the real page. Both
 * registrations live inside `ctx.slots.inject`, so disposing the plugin gives the
 * native page back.
 *
 * `locale: NS` makes the renderer hand both entries the Host's `t` for this
 * namespace, and re-render them (with a fresh `t`) whenever the language
 * changes. The dictionaries themselves live in a plugin effect, so unloading
 * the plugin also withdraws them.
 */
export function apply(ctx: {
  slots: {
    inject: (name: string, run: () => unknown) => void
    register: (options: Record<string, unknown>, component: unknown) => unknown
  }
  locale?: unknown
  effect?: (factory: () => (() => void) | void, label?: string) => unknown
  get?: (name: string, strict?: boolean) => unknown
}): void {
  localeService = adoptLocale(ctx.locale)
  if (localeService === null) {
    console.error(
      '[dsh-task-center] missing Host locale service (ctx.locale); declare @deepseek-ai/dsh-client-locale in dsh.client.inject',
    )
  } else {
    const service = localeService
    const install = (): (() => void) => service.register(NS, { zh: { ...MESSAGES.zh }, en: { ...MESSAGES.en } })
    if (typeof ctx.effect === 'function') ctx.effect(install, 'task-center dictionaries')
    else install()
  }

  const get = typeof ctx.get === 'function' ? ctx.get.bind(ctx) : () => undefined
  const uiWorkspace = get('uiWorkspace', false)
  // `layout` is read defensively: a missing service must not stop the page from
  // registering, and the hand-off below is all it is needed for.
  const layout = get('layout', false) as { selectPanel?: (id: string) => void } | undefined
  const selectPanel = (id: string): void => {
    try {
      layout?.selectPanel?.(id)
    } catch {
      /* the shell may be mid-teardown */
    }
  }

  ctx.slots.inject('main', () =>
    ctx.slots.register(
      { name: 'main', key: NATIVE_PANEL_ID, priority: -10, locale: NS, inject: () => ({ uiWorkspace }) },
      TaskCenterPage,
    ),
  )
  ctx.slots.inject('main', () =>
    ctx.slots.register(
      { name: 'main', key: LEGACY_PANEL_ID, locale: NS, inject: () => ({ selectPanel }) },
      LegacyRedirect,
    ),
  )
}

export const source = { nativePanel: NATIVE_PANEL_ID }
export const name = 'dsh-client-task-center'
export const inject = ['slots', 'locale']
