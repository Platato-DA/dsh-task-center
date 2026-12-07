/**
 * Version and compatibility constants shared by both halves of the plugin.
 *
 * Why this file exists: an update replaces `lib/` underneath a Host that is
 * already running, and it replaces the Host underneath a browser tab that is
 * already open. Both halves therefore have to be able to *detect* a mismatch and
 * say so, instead of rendering `undefined` until something throws. Nothing here
 * imports a DSH package, so it stays valid in the browser, in the Host bundle
 * and in the packaging scripts.
 */

export const PLUGIN_NAME = '@dsh-external/dsh-task-center'

/**
 * Bump on every published build. `scripts/build.mjs` copies it into
 * `lib/build-manifest.json`, and `npm run doctor` compares the manifest with the
 * package to prove the shipped `lib/` belongs to the shipped `package.json`.
 */
export const PLUGIN_VERSION = '0.1.0-beta.4'

/**
 * Wire protocol between the Host half and the browser half.
 *
 * Bump whenever a payload shape changes in a way the other side would misread —
 * a renamed field, a changed discriminant, a new required property. Both sides
 * compare it on the first `state` answer: the browser then shows a "restart to
 * pick up the new build" panel instead of a white page, and the Host records the
 * mismatch in its boot report.
 */
export const PROTOCOL = 3

/**
 * Persisted `state.json` schema version. `store.ts` migrates forward from any
 * older version it still knows, and refuses (with a backup) anything newer.
 */
export const STATE_VERSION = 2

/* ------------------------------------------------------------- DSH versions */

export interface ParsedVersion {
  major: number
  minor: number
  patch: number
  /** Dot-separated pre-release identifiers, `[]` for a release build. */
  pre: string[]
}

/** Parse `1.2.3`, `1.2.3-rc.5`, `v1.2.3`. Returns `null` on anything else. */
export function parseVersion(raw: string | null | undefined): ParsedVersion | null {
  if (typeof raw !== 'string') return null
  const text = raw.trim().replace(/^v/i, '')
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(text)
  if (match === null) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    pre: match[4] === undefined ? [] : match[4].split('.'),
  }
}

/**
 * Semver ordering, including pre-release rules: `1.0.0-rc.1 < 1.0.0`, and
 * `rc.2 < rc.10` (numeric identifiers compare numerically). Enough for the
 * compatibility verdict; never used to resolve dependency ranges.
 */
export function compareVersions(left: string, right: string): number {
  const a = parseVersion(left)
  const b = parseVersion(right)
  if (a === null || b === null) return 0
  for (const key of ['major', 'minor', 'patch'] as const) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1
  }
  if (a.pre.length === 0 && b.pre.length === 0) return 0
  if (a.pre.length === 0) return 1
  if (b.pre.length === 0) return -1
  const length = Math.max(a.pre.length, b.pre.length)
  for (let index = 0; index < length; index += 1) {
    const x = a.pre[index]
    const y = b.pre[index]
    if (x === undefined) return -1
    if (y === undefined) return 1
    const nx = Number(x)
    const ny = Number(y)
    const numericX = Number.isFinite(nx) && /^\d+$/.test(x)
    const numericY = Number.isFinite(ny) && /^\d+$/.test(y)
    if (numericX && numericY) {
      if (nx !== ny) return nx < ny ? -1 : 1
      continue
    }
    // Numeric identifiers have lower precedence than alphanumeric ones.
    if (numericX !== numericY) return numericX ? -1 : 1
    if (x !== y) return x < y ? -1 : 1
  }
  return 0
}

/**
 * Lowest DSH this build is known to work with, and the first DSH major that has
 * not been verified. Kept here (not only in `package.json`) so the Host can
 * report the verdict at runtime: the packaging gate reads the same numbers.
 */
export const DSH_MIN = '0.2.1'
export const DSH_VERIFIED_UNTIL = '0.3.0'

export type DshVerdict = 'verified' | 'untested-newer' | 'too-old' | 'unknown'

/**
 * Classify the running Host version. `untested-newer` is deliberately *not* a
 * refusal: installing a plugin must never make the Host fail to start, so a
 * newer DSH runs the plugin and the boot report carries the caveat instead.
 */
export function dshVerdict(version: string | null | undefined): DshVerdict {
  const parsed = parseVersion(version ?? null)
  if (parsed === null) return 'unknown'
  if (compareVersions(version as string, DSH_MIN) < 0) return 'too-old'
  if (compareVersions(version as string, DSH_VERIFIED_UNTIL) >= 0) return 'untested-newer'
  return 'verified'
}

/** Short, log-safe description of a busy object without throwing on cycles. */
export function describeVersion(version: string | null | undefined): string {
  return typeof version === 'string' && version.trim() !== '' ? version.trim() : 'unknown'
}
