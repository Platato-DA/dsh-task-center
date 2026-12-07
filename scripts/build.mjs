/**
 * Two-artifact build, no dsh checkout required.
 *
 *  - lib/impl.js    … Host plugin: one ESM file, every dependency external.
 *  - lib/client.js  … Browser plugin: one CJS file wrapped in the Host's
 *                     `window.__ModuleLoader__.load({ id, factory })` envelope,
 *                     with React left to the shared registry.
 *
 * Safety rules, learned the hard way (see docs/UPGRADE-SAFETY.md):
 *
 *  1. **Nothing is written in place.** Every artifact is built into `lib/.stage`
 *     and published with `renameSync`, which is atomic on one filesystem. A
 *     crash, a full disk, an esbuild error or a `kill -9` therefore leaves the
 *     previous complete generation in `lib/` — never a half-written bundle that
 *     the loader would import and choke on.
 *  2. **The browser bundle is built before the Host bundle.** The client is the
 *     step that can fail on a machine without React types; publishing the Host
 *     half first would expose a `client.js` that no longer matches it.
 *  3. **`lib/build-manifest.json` records what was published** (version, wire
 *     protocol, per-file byte sizes). `npm run doctor` compares it against the
 *     package manifest, so "the files on disk are from another build" stops
 *     being a silent condition.
 *
 * esbuild is looked up through $ESBUILD_BIN or the project's own install
 * checkout, so this works on a machine without a DSH source checkout.
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveEsbuild } from './esbuild-bin.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const pkg = manifest.name
const outDir = join(root, 'lib')
const stage = join(outDir, '.stage')
mkdirSync(outDir, { recursive: true })

const esbuild = resolveEsbuild(root)
const clientOnly = process.argv.includes('--client-only')

/** Files published by this run, in publish order. */
const published = []

function run(args) {
  execFileSync(esbuild, args, { stdio: 'inherit', cwd: root })
}

/**
 * Move one staged artifact into `lib/`. `renameSync` is atomic within a
 * filesystem, and both paths are under `lib/`, so a reader sees either the old
 * complete file or the new complete file.
 */
function publish(name) {
  const from = join(stage, name)
  const to = join(outDir, name)
  renameSync(from, to)
  published.push({ name, bytes: statSync(to).size })
}

/** Read-only probe of the shared constants, so the manifest cannot drift. */
function readProtocol() {
  const text = readFileSync(join(root, 'src/shared/protocol.ts'), 'utf8')
  const pick = (key) => {
    const match = new RegExp(`${key}\\s*=\\s*['"]?([0-9][0-9.]*)['"]?`).exec(text)
    if (match === null) throw new Error(`src/shared/protocol.ts 缺少 ${key}`)
    return match[1]
  }
  return { protocol: Number(pick('PROTOCOL')), stateVersion: Number(pick('STATE_VERSION')) }
}

/**
 * The Host entry is a stable two-file pair:
 *   lib/index.js … never-changing shim that imports the implementation with a
 *                  per-load query (Node's ESM registry caches by URL, so this
 *                  is what makes a rebuild visible without restarting DSH).
 *   lib/impl.js  … the real plugin, rebuilt on every `npm run build`.
 */
/**
 * The Host entry. Two rules, both learned from broken updates:
 *
 *  1. **One import.** An earlier version re-exported `inject` statically and
 *     imported `impl.js` again with a cache-busting query for `apply`, so the
 *     module was evaluated twice: module-level singletons existed in two copies
 *     and the dispose/singleton bookkeeping could disagree about which one was
 *     live.
 *  2. **A content revision, not a timestamp.** `?v=<Date.now()>` gave every load
 *     a new URL, so nothing was ever reused and a mount could race a rebuild.
 *     The revision is the hash of the published `impl.js`: identical build, same
 *     URL (cached); new build, new URL (picked up on the next load).
 */
const shim = (revision) => `// Stable Host entry. The implementation is imported once, with a content
// revision in the query so a rebuild is picked up on the next load without
// restarting DSH (Node's ESM registry caches modules by URL). If you change the
// exports here, keep name, inject and apply — the loader reads exactly those
// three.
export const name = 'dsh-task-center'

const impl = await import(new URL(\`./impl.js?v=${revision}\`, import.meta.url).href)

export const inject = impl.inject
export const apply = impl.apply
`

rmSync(stage, { recursive: true, force: true })
mkdirSync(stage, { recursive: true })

try {
  /* ---------------------------------------------------------- browser first */

  run([
    'src/client/index.tsx',
    '--bundle',
    '--platform=browser',
    '--format=cjs',
    '--target=es2020',
    '--jsx=automatic',
    '--define:process.env.NODE_ENV="production"',
    '--external:react',
    '--external:react-dom',
    '--external:react/jsx-runtime',
    `--outfile=${join(stage, 'client.raw.js')}`,
    '--log-level=warning',
  ])

  const built = readFileSync(join(stage, 'client.raw.js'), 'utf8')

  const envelope = `window.__ModuleLoader__.load({
\tid: ${JSON.stringify(pkg)},
\tfactory: (require) => {
\t\tvar module = { exports: {} };
\t\tvar exports = module.exports;
\t\tObject.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
${built
  .replace(/^\/\/# sourceMappingURL=.*$/gm, '')
  .split('\n')
  .map((line) => (line.length === 0 ? '' : `\t\t${line}`))
  .join('\n')}
\t\treturn module.exports;
\t}
});
`
  writeFileSync(join(stage, 'client.js'), envelope, 'utf8')
  rmSync(join(stage, 'client.raw.js'), { force: true })

  /* ------------------------------------------------------------- host half */

  if (!clientOnly) {
    run([
      'src/index.ts',
      '--bundle',
      '--platform=node',
      '--format=esm',
      '--target=node20',
      '--packages=external',
      '--sourcemap',
      `--outfile=${join(stage, 'impl.js')}`,
      '--log-level=warning',
    ])
    // A syntax error in the published file is a fiber failure (or, on a required
    // entry, a fatal load failure). Catch it here, before it replaces a working
    // generation, instead of in the user's next start.
    execFileSync('node', ['--check', join(stage, 'impl.js')], { stdio: 'inherit' })
    const revision = createHash('sha256').update(readFileSync(join(stage, 'impl.js'))).digest('hex').slice(0, 12)
    writeFileSync(join(stage, 'index.js'), shim(revision), 'utf8')
  }

  /* ------------------------------------------------------------- publish it */

  // The browser bundle and the map go first, the Host entry last: if this
  // process dies between two renames, `index.js` still points at a complete
  // `impl.js` from the previous generation.
  publish('client.js')
  if (!clientOnly) {
    publish('impl.js.map')
    publish('impl.js')
    publish('index.js')
  }

  if (!clientOnly) {
    const { protocol, stateVersion } = readProtocol()
    const buildManifest = {
      plugin: pkg,
      version: manifest.version,
      protocol,
      stateVersion,
      builtAt: new Date().toISOString(),
      files: published,
    }
    writeFileSync(join(stage, 'build-manifest.json'), `${JSON.stringify(buildManifest, null, 2)}\n`, 'utf8')
    publish('build-manifest.json')
  }

  console.log(`✓ lib/client.js${clientOnly ? '' : ' + lib/impl.js + lib/index.js + lib/build-manifest.json'}`)
} finally {
  // A failed build leaves `lib/` exactly as it was; only the scratch dir goes.
  rmSync(stage, { recursive: true, force: true })
}
