/**
 * Upgrade-recovery suite on its own, for the CI job that only needs to know
 * whether an older state file still loads. Same esbuild lookup as the main
 * runner, no DSH and no model involved.
 */

import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveEsbuild } from './esbuild-bin.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'tests', 'out')
mkdirSync(outDir, { recursive: true })
const outfile = join(outDir, 'upgrade.test.mjs')

execFileSync(resolveEsbuild(root), [
  'tests/upgrade.test.ts',
  '--bundle',
  '--platform=node',
  '--format=esm',
  '--target=node20',
  '--packages=external',
  `--outfile=${outfile}`,
  '--log-level=warning',
], { stdio: 'inherit', cwd: root })

execFileSync('node', [outfile], { stdio: 'inherit', cwd: root })
