/**
 * Verify the exact installable package, without starting DSH or calling a model.
 *
 * Beyond "the tarball has the right files", this asserts the two release
 * invariants that a bad upgrade taught us to check in CI rather than in the
 * field:
 *
 *  - `engines.dsh` must be **wide enough to survive a patch release**: the lower
 *    bound may not exceed the version this release was verified on, and the
 *    upper bound must cover the next minor. A narrow range turns one DSH update
 *    into a plugin that refuses to load (`[no-fiber][disabled]`).
 *  - `lib/build-manifest.json` must describe the same version, wire protocol and
 *    state version as `package.json` and `src/shared/protocol.ts`. That is the
 *    signal that `lib/` was produced from this source tree, not from an older
 *    build left behind by a failed one.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Version this release is expected to run on — the floor for the range. */
const VERIFIED_ON = '0.2.2-rc.5'
/** Next minor the release must keep accepting; above it, a breaking change is assumed. */
const MUST_COVER_BELOW = '0.3.0'

/** Numeric-triple compare; enough to reason about range bounds. */
function triples(version) {
  const core = version.replace(/^[^0-9]*/, '').split(/[-+]/)[0]
  const parts = core.split('.').map((part) => Number.parseInt(part, 10))
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0]
}

function compare(left, right) {
  const a = triples(left)
  const b = triples(right)
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] < b[index] ? -1 : 1
  }
  return 0
}

const temporary = mkdtempSync(join(tmpdir(), 'dsh-task-center-package-'))
try {
  const [packed] = JSON.parse(execFileSync('npm', [
    'pack', '--ignore-scripts', '--json', '--pack-destination', temporary,
  ], { cwd: root, encoding: 'utf8' }))
  const required = [
    'package.json', 'cordis.patch.yml', 'LICENSE', 'README.md', 'README.en.md',
    'CHANGELOG.md', 'THIRD_PARTY_NOTICES.md',
    'lib/index.js', 'lib/impl.js', 'lib/impl.js.map', 'lib/client.js', 'lib/build-manifest.json',
  ]
  const paths = packed.files.map((file) => file.path).sort()
  assert.deepEqual(paths, required.sort(), 'The release must contain only the reviewed runtime and documentation files')
  execFileSync('tar', ['-xzf', join(temporary, packed.filename), '-C', temporary])
  const extracted = join(temporary, 'package')
  const manifest = JSON.parse(readFileSync(join(extracted, 'package.json'), 'utf8'))
  assert.ok(existsSync(join(extracted, manifest.main)))
  assert.ok(existsSync(join(extracted, manifest.dsh.bundle.patch)))
  assert.equal(manifest.license, 'BSD-3-Clause')
  assert.ok(!manifest.scripts.prepare && !manifest.scripts.install && !manifest.scripts.postinstall,
    'Installing the prebuilt package must not run a build script')

  /* -------------------------------------------------- engines.dsh must be wide */

  const range = /^>=(\S+)\s+<(\S+)$/.exec(manifest.engines.dsh)
  assert.ok(range !== null, `engines.dsh must look like ">=x.y.z <a.b.c", got ${manifest.engines.dsh}`)
  const [, lower, upper] = range
  assert.ok(compare(lower, VERIFIED_ON) <= 0,
    `engines.dsh lower bound ${lower} is above the verified DSH ${VERIFIED_ON}: that blocks a plain DSH update`)
  assert.ok(compare(upper, MUST_COVER_BELOW) >= 0,
    `engines.dsh upper bound ${upper} does not cover DSH ${MUST_COVER_BELOW}`)

  /* ------------------------------------- build manifest must match this source */

  const buildManifest = JSON.parse(readFileSync(join(extracted, 'lib/build-manifest.json'), 'utf8'))
  assert.equal(buildManifest.plugin, manifest.name)
  assert.equal(buildManifest.version, manifest.version, 'lib/ was built from a different version — rebuild before packing')
  const constants = readFileSync(join(root, 'src/shared/protocol.ts'), 'utf8')
  const constant = (key) => {
    const match = new RegExp(`${key}\\s*=\\s*['"]?([0-9]+)['"]?`).exec(constants)
    assert.ok(match !== null, `src/shared/protocol.ts is missing ${key}`)
    return Number(match[1])
  }
  assert.equal(buildManifest.protocol, constant('PROTOCOL'), 'build manifest protocol does not match protocol.ts')
  assert.equal(buildManifest.stateVersion, constant('STATE_VERSION'),
    'build manifest stateVersion does not match protocol.ts — the store would migrate the wrong way')
  assert.ok(Array.isArray(buildManifest.files) && buildManifest.files.length >= 4)

  /* ------------------------------------------------------------ runtime shape */

  const plugin = await import(pathToFileURL(join(extracted, manifest.main)).href)
  assert.equal(typeof plugin.apply, 'function')
  // `approval` is deliberately *not* injected: a missing injected service keeps
  // the fiber PENDING and the plugin vanishes with no error. It is read through
  // `ctx.get` at run time instead.
  assert.deepEqual([...plugin.inject].sort(), ['sessionController', 'tools', 'webServer'])
  assert.ok(!plugin.inject.includes('approval'))

  const client = readFileSync(join(extracted, 'lib/client.js'), 'utf8')
  assert.ok(client.startsWith('window.__ModuleLoader__.load({'), 'lib/client.js must keep the loader envelope')

  const map = JSON.parse(readFileSync(join(extracted, 'lib/impl.js.map'), 'utf8'))
  assert.ok(map.sources.every((source) => !source.startsWith('/') && !/^[A-Za-z]:/.test(source)),
    'Source maps must not contain absolute local paths')


  /* ------------------------------------ a reload must survive a failed mount */

  // The failure this guards against: the Host's route table rejects a second
  // registration of the same prefix, and it lives outside the plugin's fiber.
  // A mount that dies halfway used to leave its route behind, so *every* later
  // reload threw "duplicate prefix route" and only restarting DSH helped.
  const { mkdirSync } = await import('node:fs')
  const home = join(temporary, 'home')
  mkdirSync(home, { recursive: true })
  process.env.DSH_HOME = home

  const PENDING = Symbol.for('dsh.task-center.pending')
  const fakeHost = (options = {}) => {
    const routes = new Map()
    const tools = new Map()
    const disposers = []
    const ctx = {
      webServer: {
        register(route) {
          if (routes.has(route.path)) {
            throw new Error(`webserver: duplicate ${route.kind} route "${route.path}"`)
          }
          routes.set(route.path, route)
          return () => routes.delete(route.path)
        },
      },
      tools: {
        register(definition) {
          if (options.refuseTools === 'all' || options.refuseTools?.includes(definition.name)) {
            throw new TypeError(`unsupported JSON Schema keyword in ${definition.name}`)
          }
          tools.set(definition.name, definition)
          return () => tools.delete(definition.name)
        },
      },
      sessionController: {},
      get(name) {
        return name === 'connection' ? { isTrusted: () => true } : undefined
      },
      on() {
        return () => {}
      },
      effect(run) {
        disposers.push(run())
        return () => {}
      },
    }
    return { ctx, routes, tools, disposers }
  }

  const mount = async (host) => {
    await plugin.apply(host.ctx)
    const dispose = host.disposers.at(-1)
    return () => {
      if (typeof dispose === 'function') dispose()
    }
  }

  // 1. Mount, unload, mount again on the same Host: no duplicate-route throw.
  const normal = fakeHost()
  const unmount1 = await mount(normal)
  assert.ok(normal.routes.has('/dsh-task-center'), 'apply must mount the API route')
  unmount1()
  const unmount2 = await mount(normal)
  assert.ok(normal.routes.has('/dsh-task-center'), 'a reload must be able to mount again')
  unmount2()

  // 2. A route leaked by a generation that died mid-mount is cleaned up by the
  //    next one — this is the exact shape of the "restart DSH to fix it" bug.
  const leaked = fakeHost()
  leaked.routes.set('/dsh-task-center', { kind: 'prefix', path: '/dsh-task-center' })
  let drained = false
  globalThis[PENDING] = [() => {
    drained = true
    leaked.routes.delete('/dsh-task-center')
  }]
  const unmount3 = await mount(leaked)
  assert.equal(drained, true, 'the next mount must run the disposers a dead mount left behind')
  assert.ok(leaked.routes.has('/dsh-task-center'), 'and then mount its own route')
  unmount3()

  // 3. A Host that refuses one tool schema costs the conversation tools only:
  //    the page must still come up, and the mount must not leak.
  const strict = fakeHost({ refuseTools: 'all' })
  const unmount4 = await mount(strict)
  assert.ok(strict.routes.has('/dsh-task-center'), 'a refused tool must not take the API down with it')
  assert.equal(strict.tools.size, 0, 'nothing may stay registered after a refused tool')
  unmount4()
  const unmount5 = await mount(strict)
  assert.ok(strict.routes.has('/dsh-task-center'), 'a later reload must still work')
  unmount5()

  console.log(`Package verified: ${packed.filename} (${paths.length} files, ${packed.size} bytes)`)
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
