/**
 * Failure surfaces for the manager UI.
 *
 * Three things can go wrong in front of the user, and all three used to end in
 * the same place — an empty panel, or a white page with no explanation:
 *
 *  1. **The cached bundle is older than the Host.** After an update the browser
 *     keeps running the previous `client.js` while the Host serves the new
 *     payload shape. That is a version mismatch, not a bug: show it as one, with
 *     the two protocol numbers and a reload button.
 *  2. **A render throws.** One unexpected `undefined` used to unmount the whole
 *     page. A boundary keeps the shell alive and shows the error text, so the
 *     user can copy it into a report instead of guessing.
 *  3. **The Host half is in safe mode.** The page has to say so plainly and give
 *     one button that tries the full start again.
 *
 * None of these import DSH code: they render from the shared dictionaries and
 * the tokens `ui.tsx` already exports.
 */

import * as React from 'react'

import type { BootState } from '../shared/types.ts'
import type { I18n } from './ui.tsx'
import { C, I18nContext, buttonStyle, call } from './ui.tsx'

/* --------------------------------------------------------------- utilities */

/** The i18n context may be missing while the boundary itself is rendering. */
function safeT(i18n: I18n | null, key: string, params?: Record<string, string | number>): string {
  if (i18n !== null) {
    try {
      return i18n.t(key, params)
    } catch {
      /* fall through to the bilingual literals */
    }
  }
  return BI([key, params])
}

/** Bilingual fallback used only when no dictionary is available. */
const RAW: Record<string, [string, string]> = {
  'compat.title': ['界面缓存与宿主不是同一个版本', 'The cached interface and the Host are different versions'],
  'compat.body': [
    '页面协议 {found}，宿主协议 {expected}。刷新页面即可加载新界面；如果刷新后仍是这样，请重启 DSH。',
    'Page protocol {found}, Host protocol {expected}. Reload the page to load the new interface; if it stays like this, restart DSH.',
  ],
  'compat.reload': ['刷新页面', 'Reload page'],
  'compat.copy': ['复制诊断信息', 'Copy diagnostics'],
  'compat.copied': ['已复制', 'Copied'],
  'crash.title': ['这个面板渲染失败了', 'This panel failed to render'],
  'crash.body': [
    '任务与运行记录仍保存在宿主磁盘上，没有丢失。错误信息：{message}',
    'Tasks and run records are still on the Host disk and were not lost. Error: {message}',
  ],
  'crash.retry': ['重新渲染', 'Render again'],
  'crash.reload': ['刷新页面', 'Reload page'],
  'crash.copy': ['复制错误', 'Copy error'],
  'crash.copied': ['已复制', 'Copied'],
  'boot.safeTitle': ['安全模式：调度未启动', 'Safe mode: scheduler stopped'],
  'boot.safeBody': [
    '上次启动没有走完，为避免反复崩溃，本次只挂载了管理界面。原因：{detail}',
    'The previous start did not finish, so this one mounts the interface only to avoid a crash loop. Reason: {detail}',
  ],
  'boot.safeUnknown': ['未记录到具体错误', 'No failure was recorded'],
  'boot.resume': ['恢复完整启动', 'Resume full start'],
  'boot.resuming': ['正在恢复…', 'Resuming…'],
  'boot.repaired': ['状态文件已从旧版本修复：{detail}', 'State file repaired from an older version: {detail}'],
  'boot.future': [
    '状态文件来自更高版本的插件，已原样保留，本次不写入：{detail}',
    'The state file comes from a newer plugin version and is kept untouched: {detail}',
  ],
}

function BI([key, params]: [string, Record<string, string | number> | undefined]): string {
  const pair = RAW[key]
  if (pair === undefined) return key
  const text = `${pair[0]} / ${pair[1]}`
  if (params === undefined) return text
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => {
    const value = params[name]
    return value === undefined ? whole : String(value)
  })
}

/** Clipboard with a silent failure: copying is a convenience, never a dialog. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard !== undefined) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the textarea trick */
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

/* -------------------------------------------------------- protocol mismatch */

/**
 * Shown instead of the page when the payload's protocol is not the one this
 * bundle was built with. Rendering anyway is how a stale tab turns into
 * `Cannot read properties of undefined` three components deep.
 */
export function CompatPanel(props: {
  found: number | null
  expected: number
  pluginVersion: string | null
}): React.ReactElement {
  const i18n = React.useContext(I18nContext)
  const [copied, setCopied] = React.useState(false)
  const found = props.found === null ? 'unknown' : String(props.found)
  const detail = `protocol page=${found} host=${String(props.expected)} plugin=${props.pluginVersion ?? 'unknown'}`
  return (
    <div style={{ padding: 28, background: C.base, color: C.label, minHeight: '100%' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', ...cardBox }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>
          {safeT(i18n, 'compat.title')}
        </div>
        <div style={{ fontSize: 12.5, color: C.label2, lineHeight: 1.7, marginBottom: 14 }}>
          {safeT(i18n, 'compat.body', { found, expected: String(props.expected) })}
        </div>
        <div style={{ fontSize: 11.5, color: C.label3, fontFamily: 'var(--ds-font-family-mono, monospace)', marginBottom: 16 }}>
          {detail}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" style={buttonStyle('primary')} onClick={() => window.location.reload()}>
            {safeT(i18n, 'compat.reload')}
          </button>
          <button
            type="button"
            style={buttonStyle()}
            onClick={() => {
              void copyText(detail).then((ok) => {
                if (ok) setCopied(true)
              })
            }}
          >
            {copied ? safeT(i18n, 'compat.copied') : safeT(i18n, 'compat.copy')}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ crashing */

interface BoundaryState {
  error: Error | null
  /** Bumped by "render again" so the subtree remounts after a transient throw. */
  attempt: number
}

/**
 * Catches a render throw and keeps the surrounding Host panel alive. Without it
 * one bad record (a `null` where the payload promised an object) unmounted the
 * entire automation page and left the user with a blank rectangle.
 */
export class CrashBoundary extends React.Component<
  { children: React.ReactNode; title?: string },
  BoundaryState
> {
  state: BoundaryState = { error: null, attempt: 0 }

  static getDerivedStateFromError(error: Error): Partial<BoundaryState> {
    return { error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // The console line is the only place a developer can see the component stack.
    console.error('[task-center] 界面渲染失败', error, info.componentStack)
  }

  private retry = (): void => {
    this.setState((previous) => ({ error: null, attempt: previous.attempt + 1 }))
  }

  render(): React.ReactNode {
    const { error } = this.state
    if (error === null) {
      return <React.Fragment key={this.state.attempt}>{this.props.children}</React.Fragment>
    }
    return <CrashPanel error={error} onRetry={this.retry} />
  }
}

function CrashPanel(props: { error: Error; onRetry: () => void }): React.ReactElement {
  const i18n = React.useContext(I18nContext)
  const [copied, setCopied] = React.useState(false)
  const detail = `${props.error.name}: ${props.error.message}\n${props.error.stack ?? ''}`
  return (
    <div style={{ padding: 28, background: C.base, color: C.label }}>
      <div style={{ maxWidth: 720, margin: '0 auto', ...cardBox }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8, color: C.danger }}>
          {safeT(i18n, 'crash.title')}
        </div>
        <div style={{ fontSize: 12.5, color: C.label2, lineHeight: 1.7, marginBottom: 12 }}>
          {safeT(i18n, 'crash.body', { message: props.error.message })}
        </div>
        <pre
          style={{
            fontFamily: 'var(--ds-font-family-mono, monospace)',
            fontSize: 11,
            color: C.label3,
            background: C.layer2,
            border: `1px solid ${C.borderSoft}`,
            borderRadius: 8,
            padding: 10,
            maxHeight: 220,
            overflow: 'auto',
            margin: '0 0 14px',
            whiteSpace: 'pre-wrap',
          }}
        >
          {detail}
        </pre>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" style={buttonStyle('primary')} onClick={props.onRetry}>
            {safeT(i18n, 'crash.retry')}
          </button>
          <button type="button" style={buttonStyle()} onClick={() => window.location.reload()}>
            {safeT(i18n, 'crash.reload')}
          </button>
          <button
            type="button"
            style={buttonStyle()}
            onClick={() => {
              void copyText(detail).then((ok) => {
                if (ok) setCopied(true)
              })
            }}
          >
            {copied ? safeT(i18n, 'crash.copied') : safeT(i18n, 'crash.copy')}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- safe mode */

/**
 * The strip above the task list when the Host half is in safe mode or when the
 * state file was repaired. `null` when there is nothing to say, so the normal
 * page is unchanged for the 99% case.
 */
export function BootStrip(props: { boot: BootState | undefined; onResumed: () => void }): React.ReactElement | null {
  const i18n = React.useContext(I18nContext)
  const boot = props.boot
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState<string | null>(null)
  if (boot === undefined) return null

  // `engineStarted` is false for a moment during a normal first mount (the
  // engines start in the background), so a missing engine only counts as a
  // warning when the ledger already recorded a failure — otherwise the yellow
  // bar would flash on every page load.
  const safe = boot.safeMode || (!boot.engineStarted && boot.lastFailure !== null)
  if (!safe && boot.dshWarning === null) return null

  const resume = async (): Promise<void> => {
    setBusy(true)
    setFailed(null)
    const result = await call<BootState>({ op: 'boot.reset' })
    setBusy(false)
    if (result.ok) {
      props.onResumed()
      return
    }
    setFailed(result.message)
  }

  return (
    <div
      style={{
        border: `1px solid ${safe ? C.warn : C.borderSoft}`,
        background: safe ? C.warnSoft : C.layer2,
        borderRadius: 10,
        padding: '10px 12px',
        margin: '10px 0 14px',
        display: 'flex',
        gap: 12,
        alignItems: 'flex-start',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ flex: 1, minWidth: 240, fontSize: 12.5, lineHeight: 1.6 }}>
        <div style={{ fontWeight: 600, marginBottom: 2 }}>
          {safe ? safeT(i18n, 'boot.safeTitle') : ''}
          {!safe && boot.dshWarning !== null ? boot.dshWarning : ''}
        </div>
        {safe ? (
          <div style={{ color: C.label2 }}>
            {safeT(i18n, 'boot.safeBody', { detail: boot.lastFailure ?? safeT(i18n, 'boot.safeUnknown') })}
          </div>
        ) : null}
        {failed !== null ? <div style={{ color: C.danger, marginTop: 4 }}>{failed}</div> : null}
      </div>
      {safe ? (
        <button type="button" style={buttonStyle('primary')} disabled={busy} onClick={() => void resume()}>
          {busy ? safeT(i18n, 'boot.resuming') : safeT(i18n, 'boot.resume')}
        </button>
      ) : null}
    </div>
  )
}

const cardBox: React.CSSProperties = {
  border: `1px solid ${C.border}`,
  background: C.layer1,
  borderRadius: 12,
  padding: '18px 20px',
}
