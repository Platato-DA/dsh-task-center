/**
 * Upgrade-recovery tests.
 *
 * These reproduce, on purpose, the states that turned a routine plugin update
 * into a dead plugin in the field:
 *
 *  - a state file whose shape is older than the code (missing arrays, a
 *    `permission` that is a string, an unknown `status`, a dangling `dependsOn`);
 *  - a state file that is truncated or not JSON at all (power loss mid-write);
 *  - a state file written by a *newer* build, opened by an older one (the user
 *    rolled back the plugin);
 *  - a mount that died half-way, twice, which is what "safe mode" exists for.
 *
 * Everything here must end in a working plugin: readable tasks, no throw, and a
 * quarantine copy the user can inspect. Run directly with
 *
 *   node scripts/test-upgrade.mjs
 */

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

import { BootGuard } from '../src/host/boot.ts'
import { MAX_RUNS, TaskStore } from '../src/host/store.ts'
import { PROTOCOL, STATE_VERSION, compareVersions, dshVerdict, parseVersion } from '../src/shared/protocol.ts'

/* ------------------------------------------------------------------ harness */

let failures = 0
let passes = 0

function check(name: string, condition: boolean, detail = ''): void {
  if (condition) {
    passes += 1
    console.log(`  ✓ ${name}`)
    return
  }
  failures += 1
  console.log(`  ✗ ${name}${detail === '' ? '' : ` — ${detail}`}`)
}

function eq(name: string, actual: unknown, expected: unknown): void {
  const left = JSON.stringify(actual)
  const right = JSON.stringify(expected)
  check(name, left === right, `expected ${right}, got ${left}`)
}

function files(dir: string): string[] {
  return readdirSync(dir).sort()
}

const root = mkdtempSync(join(tmpdir(), 'dsh-task-center-upgrade-'))
const quiet = (): void => {}

function fresh(name: string): { dir: string; file: string } {
  const dir = join(root, name)
  mkdirSync(dir, { recursive: true })
  return { dir, file: join(dir, 'state.json') }
}

/** One task that a beta.x build could plausibly have written. */
function legacyTask(): Record<string, unknown> {
  return {
    id: 'legacy-task',
    name: '每天九点总结',
    prompt: '整理今天的会话',
    schedule: { kind: 'daily', at: '09:00' },
    timeZone: 'Asia/Shanghai',
    enabled: true,
    permission: { approval: 'never', sandbox: 'workspace-write' },
    createdAt: '2026-01-02T03:04:05.000Z',
    updatedAt: '2026-01-02T03:04:05.000Z',
  }
}

/* ------------------------------------------------- 1. fresh and missing file */

console.log('\n▶ 状态文件不存在 / 损坏 / 旧版本 / 未来版本')

{
  const { file } = fresh('missing')
  const store = new TaskStore(file, () => Date.parse('2026-06-01T00:00:00.000Z'))
  const report = store.load()
  eq('缺文件：recovered 为 false', report.recovered, false)
  eq('缺文件：状态为空', [store.view.tasks.length, store.view.runs.length], [0, 0])
  eq('缺文件：版本号已写成本版', store.view.version, STATE_VERSION)
}

{
  const { dir, file } = fresh('truncated')
  // Exactly what a power loss in the middle of a write used to leave behind.
  writeFileSync(file, '{"version":1,"tasks":[{"id":"a","na', 'utf8')
  const store = new TaskStore(file, () => Date.parse('2026-06-01T00:00:00.000Z'))
  const report = store.load()
  eq('截断 JSON：判定为需要恢复', report.recovered, true)
  check('截断 JSON：不抛异常且状态可用', store.view.tasks.length === 0)
  check('截断 JSON：原件被隔离成 .corrupt-*', files(dir).some((name) => name.includes('.corrupt-')))
}

{
  const { dir, file } = fresh('hostile')
  // Every field wrong on purpose; only `id` is worth keeping.
  writeFileSync(file, JSON.stringify({
    version: 1,
    tasks: [
      null,
      42,
      {},
      'nope',
      {
        id: 'salvage',
        name: 17, // wrong type: repaired to the id, the record survives
        prompt: '把这条旧任务救回来',
        schedule: { kind: 'nonsense' },
        timeZone: 'Mars/Olympus',
        permission: 'trusted', // a string where an object is expected
        attachments: 'file.txt',
        maxRetries: 'many',
        timeoutMinutes: -5,
        missedPolicy: 'explode',
        sessionMode: 'telepathy',
        lastRunStatus: 'hallucinating',
        createdAt: 12345,
        extraUnknownField: { deep: [1, 2, 3] },
      },
      legacyTask(),
    ],
    runs: [
      { id: 'run-bad', taskId: 'salvage', status: 'not-a-status', log: 'not-an-array' },
      null,
    ],
    flows: 'not-an-array',
    flowRuns: [{ id: 'flowrun-bad' }],
  }), 'utf8')
  const store = new TaskStore(file, () => Date.parse('2026-06-01T00:00:00.000Z'))
  const report = store.load()
  eq('脏数据：两条任务全部留下', store.view.tasks.map((task) => task.id).sort(), ['legacy-task', 'salvage'])
  check('脏数据：丢弃计数被记录', report.dropped > 0, `dropped=${String(report.dropped)}`)
  check('脏数据：原件有 .invalid-* 备份', files(dir).some((name) => name.includes('.invalid-')))
  const salvage = store.view.tasks.find((task) => task.id === 'salvage')
  eq('脏数据：字符串 permission 被降级为对象', typeof salvage?.permission, 'object')
  check('脏数据：未知 timeZone 回落到合法时区', typeof salvage?.timeZone === 'string' && salvage?.timeZone !== 'Mars/Olympus' && salvage?.timeZone.length > 0)
  eq('脏数据：非法 timeoutMinutes 被夹到范围内', salvage?.timeoutMinutes, 1)
  eq('脏数据：未知 status 被丢弃', salvage?.lastRunStatus, null)
  eq('脏数据：非数组 runs 只保留可救那条', store.view.runs.map((run) => run.id), ['run-bad'])
  check('脏数据：非法 run.status 换成已知值',
    store.view.runs.every((run) => ['queued', 'running', 'succeeded', 'failed', 'cancelled', 'skipped', 'interrupted']
      .includes(run.status)))
  check('脏数据：flows 非数组不炸', Array.isArray(store.view.flows))
}

{
  const { dir, file } = fresh('future')
  const future = {
    version: STATE_VERSION + 1,
    tasks: [legacyTask()],
    runs: [],
    flows: [],
    flowRuns: [],
    futureOnlyField: true,
  }
  const original = JSON.stringify(future)
  writeFileSync(file, original, 'utf8')
  const store = new TaskStore(file, () => Date.parse('2026-06-01T00:00:00.000Z'))
  const report = store.load()
  eq('未来版本：标记 future', report.future, true)
  check('未来版本：原文件被原样保留', readFileSync(file, 'utf8') === original)
  check('未来版本：不留隔离副本（原文件原位）', files(dir).length === 1)
  check('未来版本：不覆盖用户数据', !store.flush() || readFileSync(file, 'utf8') === original)
}

/* --------------------------------------- 2. migration is stable and repeatable */

{
  const { file } = fresh('migrate')
  writeFileSync(file, JSON.stringify({ version: 1, tasks: [legacyTask()], runs: [], flows: [], flowRuns: [] }), 'utf8')
  const first = new TaskStore(file, () => Date.parse('2026-06-01T00:00:00.000Z'))
  const firstReport = first.load()
  eq('迁移：报告旧版本号', firstReport.fromVersion, 1)
  check('迁移：写回新版本', first.flush())
  eq('迁移：落盘版本号', JSON.parse(readFileSync(file, 'utf8')).version, STATE_VERSION)

  const second = new TaskStore(file, () => Date.parse('2026-06-01T00:00:00.000Z'))
  const secondReport = second.load()
  eq('二次加载：不再需要修复', secondReport.recovered, false)
  eq('二次加载：任务内容一致',
    second.view.tasks.map((task) => [task.id, task.name, task.schedule.kind, task.timeZone]),
    [['legacy-task', '每天九点总结', 'daily', 'Asia/Shanghai']])

  const mode = statSync(file).mode & 0o777
  eq('落盘权限为 0600', mode.toString(8), '600')
}

/* ------------------------------------------------------- 3. run history budget */

{
  const { file: historyFile } = fresh('history')
  const now = Date.parse('2026-06-01T00:00:00.000Z')
  const runs = Array.from({ length: MAX_RUNS + 120 }, (_, index) => ({
    id: `run-${String(index).padStart(5, '0')}`,
    taskId: 'legacy-task',
    status: 'succeeded',
    trigger: 'schedule',
    startedAt: new Date(now + index * 1000).toISOString(),
    endedAt: new Date(now + index * 1000 + 500).toISOString(),
    log: [],
    artifacts: [],
  }))
  writeFileSync(historyFile, JSON.stringify({ version: STATE_VERSION, tasks: [legacyTask()], runs, flows: [], flowRuns: [] }), 'utf8')
  const store = new TaskStore(historyFile, () => now)
  store.load()
  eq(`运行历史裁剪到 ${String(MAX_RUNS)} 条`, store.view.runs.length, MAX_RUNS)
  check('裁剪保留最新的一条', store.view.runs.some((run) => run.id === `run-${String(MAX_RUNS + 119).padStart(5, '0')}`))
}

/* ---------------------------------------------------------- 4. boot 台账与安全模式 */

console.log('\n▶ 启动台账：崩溃计数、安全模式、自愈')

{
  const { dir } = fresh('boot')
  const ledger = join(dir, 'boot.json')
  const now = Date.parse('2026-06-01T00:00:00.000Z')
  const guard = new BootGuard(ledger, quiet, () => now)
  const first = guard.begin()
  eq('首次启动：不进安全模式', first.safeMode, false)
  eq('首次启动：streak 为 0', first.streak, 0)
  guard.ready()

  // One mount dies without ever reaching ready (apply threw, process killed).
  const dying = new BootGuard(ledger, quiet, () => now)
  const plan = dying.begin()
  dying.fail('boom: Cannot read properties of undefined')
  eq('崩一次：仍不进安全模式', plan.safeMode, false)

  // A second failure in a row is what trips it: one bad mount is bad luck, two
  // is an upgrade that cannot start on this Host, and a third attempt would just
  // take the app down again.
  const dyingAgain = new BootGuard(ledger, quiet, () => now)
  dyingAgain.begin()
  dyingAgain.fail('boom: Cannot read properties of undefined')

  const afterCrash = new BootGuard(ledger, quiet, () => now)
  const safePlan = afterCrash.begin()
  eq('连续未就绪：进入安全模式', safePlan.safeMode, true)
  check('安全模式：带上上次的失败原因', (safePlan.lastFailure ?? '').includes('boom'))
  const report = afterCrash.report(new Date(now).toISOString())
  eq('安全模式：report 标记', report.safeMode, true)
  check('安全模式：report 版本号正确', typeof report.pluginVersion === 'string' && report.pluginVersion !== '')

  afterCrash.resume()
  const resumed = afterCrash.report(new Date(now).toISOString())
  eq('自愈：resume 后退出安全模式', resumed.safeMode, false)
  afterCrash.ready()
  const healed = new BootGuard(ledger, quiet, () => now)
  const healedPlan = healed.begin()
  eq('自愈：下一次启动不再安全模式', healedPlan.safeMode, false)
  eq('自愈：streak 归零', healedPlan.streak, 0)

  check('台账文件存在', files(dir).includes('boot.json'))
}

{
  const { dir } = fresh('boot-corrupt')
  const ledger = join(dir, 'boot.json')
  writeFileSync(ledger, 'not json at all', 'utf8')
  const guard = new BootGuard(ledger, quiet, () => Date.parse('2026-06-01T00:00:00.000Z'))
  const plan = guard.begin()
  eq('台账损坏：仍能启动（非安全模式）', plan.safeMode, false)
  check('台账损坏：原件被隔离', files(dir).some((name) => name.includes('.corrupt-')))
}

{
  // An unreadable directory must degrade, never throw: a read-only $DSH_HOME is a
  // working install, just without persistence.
  const guard = new BootGuard('/proc/definitely-not-writable/boot.json', quiet, () => Date.now())
  let threw = false
  try {
    guard.begin()
    guard.ready()
  } catch {
    threw = true
  }
  check('台账不可写：不抛异常', !threw)
}

/* -------------------------------------------------------- 5. 协议与版本判定 */

console.log('\n▶ 协议与 DSH 版本判定')

{
  check('PROTOCOL 是正整数', Number.isInteger(PROTOCOL) && PROTOCOL > 0)
  check('STATE_VERSION 覆盖到当前结构', STATE_VERSION >= 2)
  eq('parseVersion 处理 v 前缀与构建号', parseVersion('v1.2.3+build.9'), { major: 1, minor: 2, patch: 3, pre: [] })
  eq('parseVersion 处理 rc', parseVersion('0.2.2-rc.5')?.pre, ['rc', '5'])
  eq('compareVersions rc < 正式版', compareVersions('0.2.2-rc.5', '0.2.2'), -1)
  eq('compareVersions 相等', compareVersions('0.2.2', '0.2.2'), 0)
  eq('当前 DSH 0.2.2-rc.5 判定为 verified', dshVerdict('0.2.2-rc.5'), 'verified')
  eq('更新的 DSH 只告警', dshVerdict('0.3.9'), 'untested-newer')
  eq('过老的 DSH 告警', dshVerdict('0.1.0'), 'too-old')
  eq('未知版本不阻塞', dshVerdict(null), 'unknown')
}

/* ----------------------------------------------- 6. 医生：装配路径与自修  */

console.log('\n▶ 医生：装配路径诊断与 --fix')

// `tests/out/upgrade.test.mjs` → repo root is two levels up. `npm run doctor`
// is the same script the user runs, so this is the real path, not a mock.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const doctor = join(repoRoot, 'scripts', 'doctor.mjs')
const pluginDir = repoRoot

function labProfile(name: string, packageJson: unknown, patch: string) {
  const dir = join(root, 'doctor', 'profiles', name)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'package.json'), JSON.stringify(packageJson, null, 2))
  writeFileSync(join(dir, 'cordis.patch.yml'), patch)
  return dir
}

function runDoctor(home: string, args: string[]) {
  try {
    const output = execFileSync(process.execPath, [doctor, '--profile', 'lab', ...args], {
      encoding: 'utf8',
      env: { ...process.env, DSH_HOME: home },
    })
    return { code: 0, output }
  } catch (error) {
    return { code: (error as { status?: number }).status ?? 1, output: String((error as { stdout?: string }).stdout ?? '') }
  }
}

const doublePatch = `- id: some-other
  config:
    x: 1

- insert:

    - id: dsh-task-center
      name: '@dsh-external/dsh-task-center'

    - id: dsh-purge
      name: dsh-purge

- id: dsh-task-center
  disabled: false
- id: dsh-task-center
  disabled: true
`

{
  const home = join(root, 'doctor')
  mkdirSync(home, { recursive: true })
  const dir = labProfile('lab', {
    name: 'lab-profile',
    dependencies: { '@dsh-external/dsh-task-center': `link:${pluginDir}` },
    dsh: { profile: { bundles: ['@deepseek-ai/dsh-base', '@dsh-external/dsh-task-center'] } },
  }, doublePatch)

  const dry = runDoctor(home, ['--json'])
  const report = JSON.parse(dry.output)
  const codes = report.findings.map((entry: { code: string }) => entry.code)
  check('医生：两条装配路径被识别为 P0', codes.includes('double-assembly'))
  check('医生：同 id 多条条目被识别为 P0', codes.includes('duplicate-entries'))
  eq('医生：只读模式退出码为 1', dry.code, 1)
  eq('医生：只读模式没有写备份文件',
    readdirSync(dir).filter((name) => name.includes('.bak-doctor-')).length, 0)

  const fix = runDoctor(home, ['--fix', '--json'])
  const after = JSON.parse(fix.output)
  const afterCodes = after.findings.map((entry: { code: string }) => entry.code)
  check('医生：修完不再有 P0', !afterCodes.includes('double-assembly') && !afterCodes.includes('duplicate-entries'))
  eq('医生：修完退出码为 0', fix.code, 0)
  eq('医生：--fix 留了备份',
    readdirSync(dir).filter((name) => name.includes('.bak-doctor-')).length, 1)

  const patched = readFileSync(join(dir, 'cordis.patch.yml'), 'utf8')
  check('医生：insert 里本插件的条目被删掉', !patched.includes("name: '@dsh-external/dsh-task-center'"))
  check('医生：insert 里别的插件保留', patched.includes('dsh-purge'))
  check('医生：保留最后一条 patch 条目（disabled: true）',
    patched.trimEnd().endsWith('- id: dsh-task-center\n  disabled: true'))
  check('医生：无关条目原样保留', patched.includes('- id: some-other'))
  eq('医生：同一个 id 只剩一条', patched.split('id: dsh-task-center').length - 1, 1)
}

{
  // A plugin that is installed but not assembled is the other silent mode:
  // "I updated it and nothing happened".
  labProfile('lab', {
    name: 'lab-profile',
    dependencies: { '@dsh-external/dsh-task-center': `link:${pluginDir}` },
    dsh: { profile: { bundles: ['@deepseek-ai/dsh-base'] } },
  }, '- id: some-other\n  config:\n    x: 1\n')
  const home = join(root, 'doctor')
  const report = JSON.parse(runDoctor(home, ['--json']).output)
  check('医生：装了但没装配被点名',
    report.findings.some((entry: { code: string }) => entry.code === 'not-assembled'),
    `findings: ${report.findings.map((entry: { code: string }) => entry.code).join(',')}`)
}

/* ------------------------------------------------------------------- result */

rmSync(root, { recursive: true, force: true })
console.log(`\n${passes} passed, ${failures} failed`)
if (failures > 0) process.exit(1)
