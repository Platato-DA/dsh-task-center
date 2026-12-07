/**
 * Boot ledger: the one piece of state that survives a crash *of the Host*, and
 * the reason an update cannot turn into a boot loop.
 *
 * The failure this file exists for: a plugin update lands, the new Host half
 * throws during `apply()` (a changed service, a reparsed state file, a missing
 * field), DSH marks the fiber failed — and on a Host build where a failed fiber
 * is fatal, the app no longer starts. Restarting does not help, because the same
 * code throws again. The user only has "delete the plugin" left.
 *
 * Two rules make that recoverable without asking anyone:
 *
 *  1. Every mount writes `pending: true` *before* doing any work and flips it to
 *     `false` only once the API and tools are actually registered. A `pending`
 *     flag left behind therefore means "the previous mount never finished" —
 *     which is exactly what a crashed boot looks like from the next boot.
 *  2. Two failed mounts in a row set `safeMode`. A safe-mode mount skips the
 *     scheduler and the flow engine entirely, serves the API and the tools, and
 *     shows a "resume full start" action. So the third start cannot hit the same
 *     throw on the same path, and the user keeps a working page to fix things
 *     from.
 *
 * Everything here is best-effort: a read-only `$DSH_HOME` or a corrupt ledger
 * must never be the reason a mount fails, so no method throws.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { PLUGIN_VERSION } from '../shared/protocol.ts'

/** Bump only if the ledger's own shape changes; it is not the state schema. */
const LEDGER_VERSION = 1

/** Consecutive bad mounts that put the plugin into safe mode. */
const SAFE_MODE_AFTER = 2

/** A safe-mode mount older than this is retried as a normal mount. */
const SAFE_MODE_MAX_AGE_MS = 6 * 60 * 60 * 1000

export interface BootRecord {
  version: number
  /** `true` while a mount is in progress; leftover `true` = that mount died. */
  pending: boolean
  /** Consecutive mounts that did not reach "ready". */
  streak: number
  safeMode: boolean
  /** ISO instant of the mount that set `safeMode`, for the age-out rule. */
  safeModeAt: string | null
  attempts: number
  lastReadyAt: string | null
  lastReadyVersion: string | null
  lastFailureAt: string | null
  lastFailure: string | null
}

/** What this mount should do, decided once at the start of `apply()`. */
export interface BootPlan {
  /** Skip the scheduler, the flow engine and every state write. */
  safeMode: boolean
  /** Consecutive failed mounts before this one. */
  streak: number
  /** `true` when `lastReadyVersion` names a different plugin version. */
  upgraded: boolean
  previousVersion: string | null
  /** Failure text left by the previous mount, if any. */
  lastFailure: string | null
}

/** What the browser shows in the "升级/自愈" strip. */
export interface BootReport {
  pluginVersion: string
  safeMode: boolean
  streak: number
  upgraded: boolean
  previousVersion: string | null
  lastFailure: string | null
  lastReadyAt: string | null
  attempts: number
  /** The mount that is currently serving this page. */
  mountedAt: string
}

function emptyRecord(): BootRecord {
  return {
    version: LEDGER_VERSION,
    pending: false,
    streak: 0,
    safeMode: false,
    safeModeAt: null,
    attempts: 0,
    lastReadyAt: null,
    lastReadyVersion: null,
    lastFailureAt: null,
    lastFailure: null,
  }
}

function iso(now: number): string {
  return new Date(now).toISOString()
}

/**
 * Reads and writes one small JSON file. `read()` is total: a missing file is a
 * fresh ledger, a corrupt one is quarantined and replaced by a fresh ledger, and
 * any I/O error degrades to in-memory-only bookkeeping.
 */
export class BootGuard {
  private record: BootRecord | null = null
  private readonly file: string
  private readonly log: (level: 'info' | 'warn' | 'error', text: string) => void
  private readonly now: () => number
  private writeFailed = false

  constructor(
    file: string,
    log: (level: 'info' | 'warn' | 'error', text: string) => void,
    now: () => number = Date.now,
  ) {
    this.file = file
    this.log = log
    this.now = now
  }

  /** Read-only view; never mutates and never throws. */
  read(): BootRecord {
    if (this.record !== null) return this.record
    this.record = this.load()
    return this.record
  }

  /** Mark the start of a mount and decide whether this one runs in safe mode. */
  begin(): BootPlan {
    const record = this.read()
    const previousVersion = record.lastReadyVersion
    const upgraded = previousVersion !== null && previousVersion !== PLUGIN_VERSION
    record.attempts += 1
    // A pending flag from the previous run means that mount never reached
    // "ready": the Host died (or the fiber threw) somewhere inside it.
    if (record.pending) record.streak += 1
    record.pending = true
    if (record.streak >= SAFE_MODE_AFTER) {
      if (!record.safeMode) {
        record.safeMode = true
        record.safeModeAt = iso(this.now())
      }
    } else if (record.safeMode && this.safeModeExpired(record)) {
      this.log('warn', '安全模式已超过 6 小时，本次按正常模式启动')
      record.safeMode = false
      record.safeModeAt = null
      record.streak = 0
    }
    this.write()
    const plan: BootPlan = {
      safeMode: record.safeMode,
      streak: record.streak,
      upgraded,
      previousVersion,
      lastFailure: record.lastFailure,
    }
    if (plan.safeMode) {
      this.log('warn', `连续 ${String(record.streak)} 次启动未完成，本次进入安全模式（仅挂载管理接口，不启动调度）`)
    }
    if (upgraded) {
      this.log('info', `插件已从 ${describe(previousVersion)} 更新到 ${PLUGIN_VERSION}`)
    }
    return plan
  }

  /** The mount finished: clear the pending flag and the failure streak. */
  ready(): void {
    const record = this.read()
    record.pending = false
    record.streak = 0
    record.lastReadyAt = iso(this.now())
    record.lastReadyVersion = PLUGIN_VERSION
    this.write()
  }

  /**
   * Record a failure that did not kill the process (a caught throw). Counted the
   * same way as a crash so a throwing mount also trips safe mode.
   */
  fail(text: string): void {
    const record = this.read()
    record.pending = false
    record.streak += 1
    record.lastFailureAt = iso(this.now())
    record.lastFailure = text.length > 500 ? `${text.slice(0, 500)}…` : text
    if (record.streak >= SAFE_MODE_AFTER) {
      record.safeMode = true
      record.safeModeAt = iso(this.now())
    }
    this.write()
  }

  /** Leave safe mode on purpose (the user pressed "resume full start"). */
  resume(): void {
    const record = this.read()
    record.safeMode = false
    record.safeModeAt = null
    record.streak = 0
    record.lastFailure = null
    this.write()
    this.log('info', '安全模式已解除，调度与编排恢复启动')
  }

  report(mountedAt: string): BootReport {
    const record = this.read()
    const previousVersion = record.lastReadyVersion
    return {
      pluginVersion: PLUGIN_VERSION,
      safeMode: record.safeMode,
      streak: record.streak,
      upgraded: previousVersion !== null && previousVersion !== PLUGIN_VERSION,
      previousVersion,
      lastFailure: record.lastFailure,
      lastReadyAt: record.lastReadyAt,
      attempts: record.attempts,
      mountedAt,
    }
  }

  /* ------------------------------------------------------------ internals */

  private safeModeExpired(record: BootRecord): boolean {
    if (record.safeModeAt === null) return true
    const at = Date.parse(record.safeModeAt)
    if (!Number.isFinite(at)) return true
    return this.now() - at > SAFE_MODE_MAX_AGE_MS
  }

  private load(): BootRecord {
    let text: string
    try {
      text = readFileSync(this.file, 'utf8')
    } catch (error) {
      const code = (error as { code?: string }).code
      if (code !== 'ENOENT') {
        this.log('warn', `启动台账读不出来，按首次启动处理：${(error as Error).message}`)
      }
      return emptyRecord()
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      this.quarantine('无法解析')
      return emptyRecord()
    }
    if (parsed === null || typeof parsed !== 'object') {
      this.quarantine('不是对象')
      return emptyRecord()
    }
    return this.coerce(parsed as Partial<BootRecord>)
  }

  /** Field-by-field repair: a half-written ledger still yields a usable plan. */
  private coerce(raw: Partial<BootRecord>): BootRecord {
    const base = emptyRecord()
    const num = (value: unknown, fallback: number): number =>
      typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback
    const str = (value: unknown, fallback: string | null): string | null =>
      typeof value === 'string' && value !== '' ? value : fallback
    return {
      version: num(raw.version, base.version),
      pending: raw.pending === true,
      streak: num(raw.streak, 0),
      safeMode: raw.safeMode === true,
      safeModeAt: str(raw.safeModeAt, null),
      attempts: num(raw.attempts, 0),
      lastReadyAt: str(raw.lastReadyAt, null),
      lastReadyVersion: str(raw.lastReadyVersion, null),
      lastFailureAt: str(raw.lastFailureAt, null),
      lastFailure: str(raw.lastFailure, null),
    }
  }

  private quarantine(reason: string): void {
    const target = `${this.file}.corrupt-${String(Date.now())}`
    try {
      renameSync(this.file, target)
      this.log('warn', `启动台账${reason}，已挪到 ${target}，本次按首次启动处理`)
    } catch {
      /* the file stays where it is; the next write replaces it */
    }
  }

  private write(): void {
    if (this.record === null) return
    const body = `${JSON.stringify(this.record, null, 2)}\n`
    try {
      mkdirSync(dirname(this.file), { recursive: true, mode: 0o700 })
      const temp = `${this.file}.tmp-${String(process.pid)}`
      writeFileSync(temp, body, { encoding: 'utf8', mode: 0o600 })
      renameSync(temp, this.file)
      this.writeFailed = false
    } catch (error) {
      // A ledger that cannot be written must not fail a mount: the in-memory
      // copy keeps this process consistent, and only crash detection is lost.
      if (!this.writeFailed) {
        this.writeFailed = true
        this.log('warn', `启动台账写不进去（${(error as Error).message}），本次仅在内存里记录`)
      }
    }
  }
}

function describe(version: string | null): string {
  return version === null || version === '' ? '未知版本' : version
}

/** Convenience: does the ledger say this install has ever completed a mount? */
export function hasBooted(file: string): boolean {
  try {
    if (!existsSync(file)) return false
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as Partial<BootRecord>
    return parsed.lastReadyAt !== undefined && parsed.lastReadyAt !== null
  } catch {
    return false
  }
}
