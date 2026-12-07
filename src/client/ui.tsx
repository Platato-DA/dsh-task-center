/**
 * Shared UI foundation for the task-center page: the localization context every
 * component reads, the design tokens, and the small composite components
 * (Modal, Field, SectionTitle, Switch, StatusBadge) both the tasks and flows
 * views render with. Kept in its own module so feature panels (index.tsx,
 * flows.tsx) never import each other.
 */

import * as React from 'react'

import type { ApiErr, ApiResult, Run, RunStatus } from '../shared/types.ts'
import type { LocaleId, MessageParams, Translate } from '../shared/i18n.ts'
import {
  describeRunError,
  formatBytes,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatTime,
  formatWeekday,
  normalizeLocale,
  pluralKey,
  presetName,
  sessionModeLabel,
  statusLabel,
  translate,
  triggerLabel,
} from '../shared/i18n.ts'

export const API = '/dsh-task-center/api'
export const POLL_MS = 2500
export const TOAST_MS = 3200

/* -------------------------------------------------------------- localization */

export interface LocaleSnapshot {
  active: string
  revision: number
}

/** The narrow face of `ctx.locale` this page needs. */
export interface LocaleService {
  getSnapshot: () => LocaleSnapshot
  subscribe: (listener: () => void) => () => void
  register: (namespace: string, dictionaries: Record<string, Record<string, string>>) => () => void
  bind: (namespace: string) => Translate
}

const EMPTY_SNAPSHOT: LocaleSnapshot = Object.freeze({ active: 'en', revision: 0 })
const NO_SUBSCRIBE = (): (() => void) => () => {}
const EMPTY_SNAPSHOT_READ = (): LocaleSnapshot => EMPTY_SNAPSHOT

export function adoptLocale(face: unknown): LocaleService | null {
  if (face === null || typeof face !== 'object') return null
  const candidate = face as Partial<LocaleService>
  if (
    typeof candidate.getSnapshot !== 'function' ||
    typeof candidate.subscribe !== 'function' ||
    typeof candidate.register !== 'function'
  ) {
    return null
  }
  return {
    getSnapshot: () => candidate.getSnapshot!(),
    subscribe: (listener) => candidate.subscribe!(listener),
    register: (namespace, dictionaries) => candidate.register!(namespace, dictionaries),
    bind: (namespace) =>
      typeof candidate.bind === 'function'
        ? candidate.bind(namespace)
        : (key: string, params?: MessageParams) => translate('en', key, params),
  }
}

/** Locale-dependent helpers every component needs, resolved once per render. */
export interface I18n {
  locale: LocaleId
  t: Translate
  /** Count-sensitive text: `Intl.PluralRules` picks `key.one` / `key.other`. */
  tp: (baseKey: string, count: number, params?: MessageParams) => string
  when: (value: string | number | null | undefined, timeZone: string) => string
  time: (value: string | number | null | undefined, timeZone: string) => string
  duration: (ms: number | null | undefined) => string
  bytes: (size: number) => string
  weekday: (isoWeekday: number) => string
  number: (value: number) => string
}

export const I18nContext = React.createContext<I18n | null>(null)

export function makeI18n(locale: LocaleId, t: Translate): I18n {
  return {
    locale,
    t,
    tp: (baseKey, count, params) => t(pluralKey(locale, baseKey, count), { count, ...(params ?? {}) }),
    when: (value, timeZone) => formatDateTime(value, locale, timeZone),
    time: (value, timeZone) => formatTime(value, locale, timeZone),
    duration: (ms) => formatDuration(ms, t),
    bytes: (size) => formatBytes(size, locale),
    weekday: (isoWeekday) => formatWeekday(isoWeekday, locale),
    number: (value) => formatNumber(value, locale),
  }
}

export function useI18n(): I18n {
  const value = React.useContext(I18nContext)
  if (value === null) throw new Error('dsh-task-center: component used outside its localization provider')
  return value
}

export function useActiveLocale(service: LocaleService | null): LocaleId {
  const snapshot = React.useSyncExternalStore(
    service?.subscribe ?? NO_SUBSCRIBE,
    service?.getSnapshot ?? EMPTY_SNAPSHOT_READ,
    service?.getSnapshot ?? EMPTY_SNAPSHOT_READ,
  )
  return normalizeLocale(snapshot?.active)
}

/**
 * One provider for the whole page. It never gets a `key`, so a Host language
 * switch re-renders the same tree instead of recreating it.
 */
export function Localized(props: {
  slotT?: unknown
  service: LocaleService | null
  children: React.ReactNode
}): React.ReactElement {
  const locale = useActiveLocale(props.service)
  const slot = typeof props.slotT === 'function' ? (props.slotT as Translate) : null
  const t = React.useMemo<Translate>(() => {
    const fallback = (key: string, params?: MessageParams): string => translate(locale, key, params)
    if (slot === null) return fallback
    // The Host's `t` is authoritative; the local dictionary only fills the gap
    // before this plugin's namespace has registered.
    return (key, params) => {
      const value = slot(key, params)
      return value === key ? fallback(key, params) : value
    }
  }, [slot, locale])
  const value = React.useMemo<I18n>(() => makeI18n(locale, t), [locale, t])
  return <I18nContext.Provider value={value}>{props.children}</I18nContext.Provider>
}

export function LocaleMissing(): React.ReactElement {
  const t = (key: string): string => translate('en', key)
  return (
    <div
      role="alert"
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'var(--dsw-alias-bg-base)',
        color: 'var(--dsw-alias-label-secondary)',
        fontSize: 13,
        lineHeight: 1.6,
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: 560 }}>
        <div style={{ color: 'var(--dsw-alias-label-error)', marginBottom: 6 }}>{t('error.localeMissing')}</div>
        <div>{t('error.localeMissingHint')}</div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- transport */

/** A controlled message keeps its key, so it re-renders in the new language. */
export interface Notice {
  key?: string
  params?: MessageParams
  /** Machine time, formatted at render so a switch re-formats it too. */
  at?: string | null
  atZone?: string
  raw?: string
}

export function noticeText(notice: Notice, i18n: I18n): string {
  if (notice.key === undefined) return notice.raw ?? ''
  const params: MessageParams = { ...(notice.params ?? {}) }
  if (notice.at !== undefined && notice.at !== null) {
    params.time = i18n.when(notice.at, notice.atZone ?? 'UTC')
    params.zone = notice.atZone ?? 'UTC'
  }
  return i18n.t(notice.key, params)
}

export const ERROR_KEYS: Readonly<Record<string, string>> = {
  invalid_task: 'error.invalidTask',
  task_not_found: 'error.taskNotFound',
  task_busy: 'error.taskBusy',
  run_not_found: 'error.runNotFound',
  run_not_active: 'error.runNotActive',
  session_unavailable: 'error.sessionUnavailable',
  diagnostics_disabled: 'error.diagnosticsDisabled',
  internal: 'error.internal',
  graph_unavailable: 'error.graphUnavailable',
  tools_unavailable: 'error.toolsUnavailable',
  session_permission_failed: 'error.sessionPermissionFailed',
  reminder_history_failed: 'error.reminderHistoryFailed',
  reminder_update_failed: 'error.reminderUpdateFailed',
  reminder_delete_failed: 'error.reminderDeleteFailed',
  invalid_flow: 'error.invalidFlow',
  flow_not_found: 'error.flowNotFound',
  flow_busy: 'error.flowBusy',
  flowrun_not_found: 'error.flowRunNotFound',
  flows_unavailable: 'error.flowsUnavailable',
  flowrun_not_active: 'error.flowRunNotActive',
  step_not_retryable: 'error.stepNotRetryable',
  step_not_found: 'error.stepNotFound',
  unknown_op: 'error.unknownOp',
  method_not_allowed: 'error.methodNotAllowed',
  unsupported_media_type: 'error.unsupportedMediaType',
  bad_json: 'error.badJson',
  workspace_create_failed: 'error.workspaceCreateFailed',
  network: 'error.network',
  timeout: 'error.timeout',
  protocol_mismatch: 'error.protocolMismatch',
  boot_unavailable: 'error.bootUnavailable',
  boot_resume_failed: 'error.bootResumeFailed',
}

export function apiNotice(error: ApiErr): Notice {
  if (typeof error.key === 'string' && error.key !== '') {
    return { key: error.key, params: { message: error.message, ...(error.params ?? {}) }, raw: error.message }
  }
  const mapped = ERROR_KEYS[error.code]
  if (mapped === undefined) return { raw: error.message }
  return { key: mapped, params: { message: error.message }, raw: error.message }
}

/** A request that never settles leaves the page "connecting" forever. */
const CALL_TIMEOUT_MS = 20_000

/**
 * One JSON round trip, with the three failure modes this transport really sees:
 *
 *  - the Host is restarting, so the fetch itself fails (`network`);
 *  - the Host is restarting and the browser gets the Host's HTML error page
 *    instead of JSON — after an update that is a *version* mismatch, and calling
 *    it "network" sends the user looking in the wrong place (`protocol_mismatch`);
 *  - the Host half is busy or restarted mid-request, so no answer arrives
 *    (`timeout`).
 */
export async function call<T>(request: Record<string, unknown>): Promise<ApiResult<T>> {
  const controller = typeof AbortController === 'function' ? new AbortController() : null
  const timer = controller === null ? null : setTimeout(() => controller.abort(), CALL_TIMEOUT_MS)
  try {
    const response = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      credentials: 'same-origin',
      ...(controller === null ? {} : { signal: controller.signal }),
    })
    // Only trust the header when there is one: a fetch stub (and some older
    // runtimes) omit `headers`, and calling `.get` on that would surface as a
    // connection failure instead of what it is.
    const headers = (response as { headers?: { get?: (name: string) => string | null } }).headers
    const type = typeof headers?.get === 'function' ? headers.get('content-type') ?? '' : ''
    if (type !== '' && !type.includes('json')) {
      return {
        ok: false,
        code: 'protocol_mismatch',
        message: `接口返回了 ${type}（HTTP ${String(response.status)}），通常是插件刚更新而页面还是旧缓存`,
      }
    }
    let body: unknown
    try {
      body = await response.json()
    } catch {
      return {
        ok: false,
        code: 'protocol_mismatch',
        message: `接口返回的不是 JSON（HTTP ${String(response.status)}），通常是插件刚更新而页面还是旧缓存`,
      }
    }
    if (body === null || typeof body !== 'object' || typeof (body as { ok?: unknown }).ok !== 'boolean') {
      return { ok: false, code: 'protocol_mismatch', message: '接口返回的结构不符合预期，通常是插件刚更新而页面还是旧缓存' }
    }
    return body as ApiResult<T>
  } catch (error) {
    const aborted = (error as { name?: string }).name === 'AbortError'
    return {
      ok: false,
      code: aborted ? 'timeout' : 'network',
      message: aborted
        ? `接口 ${String(CALL_TIMEOUT_MS / 1000)} 秒没有响应，宿主可能正在重启`
        : (error as Error).message,
    }
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
}

/* ------------------------------------------------------------------ tokens */

export const C = {
  base: 'var(--dsw-alias-bg-base)',
  layer1: 'var(--dsw-alias-bg-layer-1)',
  layer2: 'var(--dsw-alias-bg-layer-2)',
  layer3: 'var(--dsw-alias-bg-layer-3)',
  border: 'var(--dsw-alias-border-l2)',
  borderSoft: 'var(--dsw-alias-border-l1)',
  label: 'var(--dsw-alias-label-primary)',
  label2: 'var(--dsw-alias-label-secondary)',
  label3: 'var(--dsw-alias-label-tertiary)',
  caption: 'var(--dsw-alias-label-caption)',
  error: 'var(--dsw-alias-label-error)',
  brand: 'var(--dsw-alias-brand-primary)',
  primary: 'var(--dsw-alias-button-primary-fill)',
  primaryHover: 'var(--dsw-alias-button-primary-hover)',
  onPrimary: 'var(--dsw-alias-label-primary-foreground)',
  hover: 'var(--dsw-alias-interactive-bg-hover)',
  hoverDanger: 'var(--dsw-alias-interactive-bg-hover-danger)',
  success: 'var(--dsw-alias-state-success-primary)',
  successSoft: 'var(--dsw-alias-state-success-tertiary)',
  warn: 'var(--dsw-alias-state-warn-primary)',
  warnSoft: 'var(--dsw-alias-state-warn-tertiary)',
  danger: 'var(--dsw-alias-state-error-primary)',
}

export const card: React.CSSProperties = {
  background: C.layer1,
  border: `1px solid ${C.borderSoft}`,
  borderRadius: 10,
  padding: '14px 16px',
}

export const inputStyle: React.CSSProperties = {
  font: 'inherit',
  fontSize: 13,
  color: C.label,
  background: C.layer2,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: '6px 10px',
  outline: 'none',
  minWidth: 0,
}

export function buttonStyle(kind: 'primary' | 'ghost' | 'danger' = 'ghost'): React.CSSProperties {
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

function statusColor(status: RunStatus): { fg: string; bg: string } {
  switch (status) {
    case 'succeeded':
      return { fg: C.success, bg: C.successSoft }
    case 'failed':
    case 'timeout':
      return { fg: C.error, bg: C.warnSoft }
    case 'running':
      return { fg: C.brand, bg: C.layer2 }
    case 'waiting-approval':
      return { fg: C.warn, bg: C.warnSoft }
    default:
      return { fg: C.label2, bg: C.layer2 }
  }
}

export function StatusBadge({ status }: { status: RunStatus }): React.ReactElement {
  const { t } = useI18n()
  const color = statusColor(status)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        fontSize: 11,
        lineHeight: '18px',
        padding: '0 8px',
        borderRadius: 999,
        color: color.fg,
        background: color.bg,
        border: `1px solid ${color.fg}22`,
      }}
    >
      {statusLabel(status, t)}
    </span>
  )
}

export function Switch({ on, onToggle }: { on: boolean; onToggle: () => void }): React.ReactElement {
  const { t } = useI18n()
  return (
    <button
      onClick={onToggle}
      title={on ? t('card.pauseTitle') : t('card.enableTitle')}
      aria-label={on ? t('card.pauseTitle') : t('card.enableTitle')}
      aria-pressed={on}
      style={{
        width: 38,
        height: 22,
        borderRadius: 999,
        border: `1px solid ${on ? 'transparent' : C.border}`,
        background: on ? C.success : C.layer3,
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 140ms ease',
        padding: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          left: on ? 18 : 2,
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: 'var(--dsw-alias-switch-thumb, #fff)',
          transition: 'left 140ms ease',
        }}
      />
    </button>
  )
}

/* ------------------------------------------------------------- form pieces */

export function Field(props: { label: string; children: React.ReactNode }): React.ReactElement {
  return (
    <>
      <div style={{ color: C.label2 }}>{props.label}</div>
      <div style={{ minWidth: 0 }}>{props.children}</div>
    </>
  )
}

export function SectionTitle(props: { children: React.ReactNode }): React.ReactElement {
  return (
    <div style={{ fontSize: 11, color: C.label3, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 6 }}>
      {props.children}
    </div>
  )
}

export function Row(props: { label: string; children: React.ReactNode }): React.ReactElement {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div style={{ fontSize: 11, color: C.label2 }}>{props.label}</div>
      {props.children}
    </div>
  )
}

/* ------------------------------------------------------------------- modal */

export function Modal(props: {
  title: string
  children: React.ReactNode
  onClose: () => void
  wide?: boolean
}): React.ReactElement {
  const { t } = useI18n()
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') props.onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // The dialog stays open while the language changes, so only the close
    // callback identity matters here.
  }, [props.onClose])
  return (
    <div
      onClick={props.onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--dsw-alias-bg-mask-1, rgba(0,0,0,.32))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        zIndex: 50,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={props.title}
        onClick={(event) => event.stopPropagation()}
        style={{
          width: props.wide === true ? 720 : 560,
          maxWidth: '100%',
          maxHeight: '86vh',
          overflow: 'auto',
          background: C.layer1,
          color: C.label,
          border: `1px solid ${C.border}`,
          borderRadius: 14,
          boxShadow: '0 24px 64px rgba(0,0,0,.28)',
          padding: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 600, flex: 1, minWidth: 0 }}>{props.title}</div>
          <button style={buttonStyle()} onClick={props.onClose}>
            {t('action.close')}
          </button>
        </div>
        {props.children}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- run detail */

const LIVE_STATUSES: RunStatus[] = ['queued', 'running', 'waiting-approval']

export function RunDetail(props: {
  run: Run
  zone: string
  onClose: () => void
  onOpenSession: (sessionId: string | null) => void
  /** Optional lineage jump: opens the flow run this step run belongs to. */
  onOpenFlowRun?: (flowRunId: string) => void
}): React.ReactElement {
  const { t, when, duration, bytes, time } = useI18n()
  // The record on screen keeps following the Host while it is still live, so
  // status, tool list and artifacts fill in without closing the dialog.
  const [run, setRun] = React.useState<Run>(props.run)
  React.useEffect(() => {
    setRun(props.run)
  }, [props.run])
  React.useEffect(() => {
    if (!LIVE_STATUSES.includes(run.status)) return
    let alive = true
    const tick = (): void => {
      void call<Run>({ op: 'run.detail', runId: run.id }).then((result) => {
        if (alive && result.ok) setRun(result.value)
      })
    }
    const handle = setInterval(tick, 1500)
    return () => {
      alive = false
      clearInterval(handle)
    }
  }, [run.id, run.status])
  // Older persisted runs may predate some fields; render them as "not recorded"
  // instead of crashing on an undefined member.
  const artifacts = run.artifacts ?? []
  const tools = run.tools ?? []
  const log = run.log ?? []
  const model = run.modelSnapshot ?? null
  const preset = run.permissionPreset ?? null
  const sessionId = run.sessionId ?? null
  const flowMeta = run.flowMeta ?? null
  const error = describeRunError(run.error ?? null, t)
  return (
    <Modal title={t('run.title', { name: run.taskName })} onClose={props.onClose} wide>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(96px, 120px) 1fr', gap: '8px 12px', fontSize: 12 }}>
        <Field label={t('run.field.status')}>
          <StatusBadge status={run.status} />
        </Field>
        <Field label={t('run.field.trigger')}>{triggerLabel(run.trigger, t)}</Field>
        <Field label={t('run.field.scheduled')}>{when(run.scheduledFor, props.zone)}</Field>
        <Field label={t('run.field.started')}>{when(run.startedAt, props.zone)}</Field>
        <Field label={t('run.field.ended')}>{when(run.endedAt, props.zone)}</Field>
        <Field label={t('run.field.duration')}>{duration(run.durationMs)}</Field>
        <Field label={t('run.field.timeout')}>
          {run.timeoutMinutes === undefined
            ? run.startedAt === null
              ? t('run.field.timeoutPending')
              : t('run.field.timeoutLegacy')
            : t('run.field.timeoutMinutes', { minutes: run.timeoutMinutes })}
        </Field>
        <Field label={t('run.field.deadline')}>{when(run.timeoutAt ?? null, props.zone)}</Field>
        <Field label={t('run.field.sessionMode')}>{sessionModeLabel(run.sessionMode, t)}</Field>
        <Field label={t('run.field.model')}>
          {model === null
            ? '—'
            : `${model.provider}/${model.model}${model.reasoningEffort === null || model.reasoningEffort === undefined ? '' : ` · ${model.reasoningEffort}`}`}
        </Field>
        <Field label={t('run.field.permission')}>{preset === null ? t('run.legacyPermission') : presetName(preset, t)}</Field>
        {flowMeta === null ? null : (
          <Field label={t('run.field.flow')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span>
                {t('run.field.flowLine', {
                  step: flowMeta.stepId,
                  role: flowMeta.role === 'review' ? t('run.field.flowRoleReview') : t('run.field.flowRoleStep'),
                })}
              </span>
              {props.onOpenFlowRun === undefined ? null : (
                <button style={buttonStyle()} onClick={() => props.onOpenFlowRun?.(flowMeta.flowRunId)}>
                  {t('run.field.flowOpen')}
                </button>
              )}
            </span>
          </Field>
        )}
        <Field label={t('run.field.session')}>
          {sessionId === null ? (
            '—'
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <code style={{ fontFamily: 'var(--ds-font-family-code, monospace)', fontSize: 11 }}>{sessionId}</code>
              <button style={buttonStyle()} onClick={() => props.onOpenSession(sessionId)}>
                {t('action.openSession')}
              </button>
            </span>
          )}
        </Field>
      </div>

      {run.error !== null ? (
        <section style={{ marginTop: 16 }}>
          <SectionTitle>{t('run.section.error')}</SectionTitle>
          <div style={{ fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: '8px 10px', whiteSpace: 'pre-wrap' }}>
            {error.text}
            {error.detail === null ? '' : <div style={{ color: C.label2, marginTop: 4 }}>{error.detail}</div>}
          </div>
        </section>
      ) : null}

      <section style={{ marginTop: 16 }}>
        <SectionTitle>{t('run.section.artifacts', { count: artifacts.length })}</SectionTitle>
        {artifacts.length === 0 ? (
          <div style={{ fontSize: 12, color: C.label2 }}>{t('run.artifactsEmpty')}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {artifacts.map((artifact) => (
              <div key={artifact.path} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, minWidth: 0 }}>
                <button
                  type="button"
                  title={artifact.path}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: C.brand,
                    fontSize: 12,
                    fontFamily: 'inherit',
                    textAlign: 'left',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  onClick={() => {
                    const url = `/dsh-task-center/artifact?runId=${encodeURIComponent(run.id)}&path=${encodeURIComponent(artifact.path)}`
                    fetch(url, { credentials: 'same-origin' })
                      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(`HTTP ${response.status}`))))
                      .then((blob) => {
                        const objectUrl = URL.createObjectURL(blob)
                        const link = document.createElement('a')
                        link.href = objectUrl
                        link.download = artifact.path.split('/').pop() ?? 'artifact'
                        link.style.display = 'none'
                        document.body.appendChild(link)
                        link.click()
                        document.body.removeChild(link)
                        setTimeout(() => URL.revokeObjectURL(objectUrl), 5000)
                      })
                      .catch(() => {
                        window.location.href = url
                      })
                  }}
                >
                  {artifact.path.split('/').pop()}
                </button>
                <span style={{ fontSize: 11, color: C.caption, flexShrink: 0 }}>{bytes(artifact.size)}</span>
                <span style={{ fontSize: 11, color: C.caption, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={artifact.path}>
                  {artifact.path}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {tools.length > 0 ? (
        <section style={{ marginTop: 16 }}>
          <SectionTitle>{t('run.section.tools', { count: tools.length })}</SectionTitle>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {tools.map((tool) => (
              <span key={tool.name} style={{ fontSize: 11, background: C.layer2, border: `1px solid ${C.border}`, borderRadius: 6, padding: '2px 7px' }} title={tool.title}>
                {tool.name}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {run.output !== null ? (
        <section style={{ marginTop: 16 }}>
          <SectionTitle>{t('run.section.output')}</SectionTitle>
          <pre
            style={{
              fontFamily: 'var(--ds-font-family-code, monospace)',
              fontSize: 11,
              lineHeight: 1.6,
              background: 'var(--dsw-alias-markdown-code-block)',
              borderRadius: 8,
              padding: '10px 12px',
              margin: 0,
              whiteSpace: 'pre-wrap',
              maxHeight: 260,
              overflow: 'auto',
            }}
          >
            {run.output}
          </pre>
        </section>
      ) : null}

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
