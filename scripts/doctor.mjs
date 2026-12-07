#!/usr/bin/env node
/**
 * Diagnose one DSH profile for the failure modes that make an update look like
 * a crash. Read-only unless `--fix` is passed.
 *
 *   node scripts/doctor.mjs                       # the `desktop` profile
 *   node scripts/doctor.mjs --profile web
 *   node scripts/doctor.mjs --profile /abs/path   # a profile directory
 *   node scripts/doctor.mjs --fix                 # dedupe the patch entries
 *   node scripts/doctor.mjs --json                # machine readable
 *
 * What it looks at, and why each check exists:
 *
 *   assembly   A bundle that is ALSO listed in a patch `insert:` block becomes
 *              two loader entries with the same id under different parents, and
 *              the loader refuses to start that layer. Two patch entries for the
 *              same id are just as confusing: only the last one wins, so a file
 *              that says `disabled: false` twice can still end up disabled.
 *   engines    An out-of-range `engines.dsh` does not crash the profile: the
 *              startup pre-check silently disables the plugin. That reads as
 *              "the plugin vanished after the update".
 *   artifacts  A `lib/` that does not match `package.json` means the tree was
 *              rebuilt by someone else (or half-rebuilt) and the running code is
 *              not the code in the manifest.
 *   data       State and boot-ledger damage explains "it opens, but empty" and
 *              "it keeps starting in safe mode".
 *
 * Exit code: 0 when nothing needs a human, 1 when at least one P0 remains.
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const PLUGIN = '@dsh-external/dsh-task-center'
const MARKER = 'dsh-task-center'
/** Mirror of `STATE_VERSION` in src/shared/protocol.ts (read, never imported). */
const STATE_VERSION = 2

/* --------------------------------------------------------------- arguments */

function parseArgs(argv) {
  const options = { profile: 'desktop', fix: false, json: false, home: null }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--fix') options.fix = true
    else if (arg === '--json') options.json = true
    else if (arg === '--profile') options.profile = argv[++i] ?? options.profile
    else if (arg === '--home') options.home = argv[++i] ?? null
    else if (arg === '--help' || arg === '-h') options.help = true
    else throw new Error(`未知参数：${arg}（--profile / --fix / --json / --home）`)
  }
  return options
}

const OPTIONS = parseArgs(process.argv.slice(2))

if (OPTIONS.help) {
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^\/\*\*?/, ''))
  process.exit(0)
}

const findings = []
const fixed = []

function note(level, code, title, detail, action = null) {
  findings.push({ level, code, title, detail, action })
}

/* ------------------------------------------------------------------- input */

const home = OPTIONS.home ?? process.env.DSH_HOME ?? join(homedir(), '.dsh')
const profileArg = OPTIONS.profile
const profileDir = profileArg.includes('/') || profileArg.includes('\\')
  ? resolve(profileArg)
  : join(home, 'profiles', profileArg)
const profileName = basename(profileDir)
const packageFile = join(profileDir, 'package.json')
const patchFile = join(profileDir, 'cordis.patch.yml')

if (!existsSync(profileDir)) {
  note('P0', 'profile-missing', 'profile 目录不存在', `${profileDir} 不存在，请确认 --profile 名称`, `ls ${join(home, 'profiles')}`)
}

/* ------------------------------------------------------- patch file parsing */

/**
 * Split the patch file into loader entries. A block starts at a line that is a
 * top-level `- ` item and runs until the next one, which is exactly how the
 * loader reads the file (a top-level YAML array).
 */
function parsePatch(text) {
  const lines = text.split('\n')
  const blocks = []
  let current = null
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (/^-(\s|$)/.test(line)) {
      if (current !== null) {
        current.end = index - 1
        blocks.push(current)
      }
      current = { start: index, end: index, lines: [line] }
    } else if (current !== null) {
      current.lines.push(line)
      current.end = index
    }
  }
  if (current !== null) blocks.push(current)
  for (const block of blocks) {
    block.id = null
    block.mentions = []
    block.insert = false
    block.disabled = null
    for (const line of block.lines) {
      if (/^\s*-?\s*insert:\s*$/.test(line)) block.insert = true
      const idLine = line.match(/^\s*-?\s*id:\s*['"]?([^'"#\n]+?)['"]?\s*(#.*)?$/)
      if (idLine !== null) {
        const value = idLine[1].trim()
        block.mentions.push(value)
        if (block.id === null) block.id = value
      }
      const disabledLine = line.match(/^\s*disabled:\s*(true|false)/)
      if (disabledLine !== null) block.disabled = disabledLine[1] === 'true'
    }
  }
  return { lines, blocks }
}

/** Delete one `- id: <name>` entry (its own lines only) from a block's body. */
function withoutEntry(lines, block, name) {
  const body = lines.slice(block.start, block.end + 1)
  const index = body.findIndex((line) => {
    const match = line.match(/^(\s*)-?\s*id:\s*['"]?([^'"#\n]+?)['"]?\s*(#.*)?$/)
    return match !== null && match[2].trim() === name
  })
  if (index === -1) return null
  const indent = (body[index].match(/^(\s*)/) ?? ['', ''])[1].length
  let stop = index + 1
  while (stop < body.length) {
    const line = body[stop]
    if (line.trim() === '') {
      stop += 1
      continue
    }
    const lineIndent = (line.match(/^(\s*)/) ?? ['', ''])[1].length
    if (lineIndent < indent) break
    if (lineIndent === indent && /^\s*-\s/.test(line)) break
    stop += 1
  }
  // Drop the trailing blank line that separated this entry from the next one.
  while (stop > index + 1 && body[stop - 1].trim() === '') stop -= 1
  return { head: body.slice(0, index), tail: body.slice(stop) }
}

/* ------------------------------------------------------------ the assembly */

const STATE = { manifest: null, patch: null, view: null, inBundles: false, dependency: null, disabledByPatch: false, installedDsh: null, pluginPackage: null }

function readPackage() {
  if (!existsSync(packageFile)) return null
  try {
    return JSON.parse(readFileSync(packageFile, 'utf8'))
  } catch (error) {
    note('P0', 'package-unreadable', 'profile 的 package.json 无法解析', `${packageFile}：${error.message}`)
    return null
  }
}

function dshVersion() {
  const binary = process.env.DSH_BIN ?? 'dsh'
  try {
    const output = execFileSync(binary, ['--version'], { encoding: 'utf8', timeout: 4000, stdio: ['ignore', 'pipe', 'ignore'] })
    const match = output.match(/(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)/)
    return match === null ? null : match[1]
  } catch {
    return null
  }
}

function triples(text) {
  const match = String(text).trim().replace(/^[v=]+/, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/)
  if (match === null) return null
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), pre: match[4] === undefined ? [] : match[4].split('.') }
}

function compare(left, right) {
  for (const key of ['major', 'minor', 'patch']) {
    if (left[key] !== right[key]) return left[key] < right[key] ? -1 : 1
  }
  if (left.pre.length === 0 && right.pre.length === 0) return 0
  if (left.pre.length === 0) return 1
  if (right.pre.length === 0) return -1
  for (let index = 0; index < Math.max(left.pre.length, right.pre.length); index += 1) {
    const a = left.pre[index]
    const b = right.pre[index]
    if (a === undefined) return -1
    if (b === undefined) return 1
    const na = Number(a)
    const nb = Number(b)
    if (Number.isFinite(na) && Number.isFinite(nb)) {
      if (na !== nb) return na < nb ? -1 : 1
      continue
    }
    if (a !== b) return a < b ? -1 : 1
  }
  return 0
}

/**
 * Every check, in one pass. Runs twice when `--fix` is used (once to decide,
 * once to report), so it must read the world fresh and must not accumulate.
 */
function audit() {
  findings.length = 0
  const manifest = readPackage()
  const patch = existsSync(patchFile) ? parsePatch(readFileSync(patchFile, 'utf8')) : parsePatch('')
  const dependency = manifest?.dependencies?.[PLUGIN] ?? null
  const bundles = Array.isArray(manifest?.dsh?.profile?.bundles) ? manifest.dsh.profile.bundles : []
  const inBundles = bundles.includes(PLUGIN)
  const ours = patch.blocks.filter((block) => block.mentions.includes(MARKER))
  const view = {
    ours,
    inserts: ours.filter((block) => block.insert),
    direct: ours.filter((block) => !block.insert),
  }
  const lastDirect = view.direct.at(-1) ?? null
  const disabledByPatch = lastDirect?.disabled === true
  const installedDsh = dshVersion()
  const pluginManifest = join(resolve(profileDir, String(dependency ?? '').replace(/^(link:|file:|workspace:)/, '')), 'package.json')
  let pluginPackage = null
  if (existsSync(pluginManifest)) {
    try {
      pluginPackage = JSON.parse(readFileSync(pluginManifest, 'utf8'))
    } catch {
      pluginPackage = null
    }
  }
  Object.assign(STATE, { manifest, patch, view, inBundles, dependency, disabledByPatch, installedDsh, pluginPackage })

  if (manifest === null) {
    note('P0', 'no-package', 'profile 没有可用的 package.json', '这个目录可能不是 profile，或文件已损坏')
  } else if (dependency === null && !inBundles && ours.length === 0) {
    note('INFO', 'not-installed', '这个 profile 没有安装本插件', `${PLUGIN} 既不是依赖，也不在 bundles 或 patch 里`)
  }

  if (manifest !== null) {
    const source = String(dependency ?? '')
    if (source.startsWith('link:') || source.startsWith('file:')) {
      const target = resolve(profileDir, source.slice(source.indexOf(':') + 1))
      if (!existsSync(target)) {
        note(
          'P0',
          'link-missing',
          '依赖指向的目录不存在',
          `${PLUGIN} = ${source}，但 ${target} 不存在：启动时会报模块找不到`,
          `重新安装：dsh plugin --profile ${profileName} add <仓库目录或 tgz>`,
        )
      } else if (target.includes(' ') || target.startsWith(join(homedir(), 'Desktop'))) {
        note(
          'P1',
          'link-fragile',
          '依赖指向一个「会动的」目录',
          `${target} 位于桌面/iCloud 同步区：被系统驱逐成占位文件时，宿主读取会卡死（曾出现过 SF_DATALESS 占位文件卡在 uv_fs_read）`,
          '把仓库移到 ~/Developer 之类不受同步影响的目录，再重新 add',
        )
      }
    }
  }

  if (inBundles && view.inserts.length > 0) {
    const lines = view.inserts.map((block) => entryLine(block, MARKER)).join('、')
    note(
      'P0',
      'double-assembly',
      '装配路径重复',
      `bundles 里已有 ${PLUGIN}，patch 的 insert 里又插了一次（第 ${lines} 行）：同一个 id 会变成两个 parent 下的 entry，` +
        'loader 拒绝该层，表现就是「更新之后打不开」',
      OPTIONS.fix ? '本次 --fix 会删掉 insert 里的那一条（保留 bundles 这条正规路径）' : `node scripts/doctor.mjs --profile ${profileName} --fix`,
    )
  }

  if (view.direct.length > 1) {
    note(
      'P0',
      'duplicate-entries',
      '同一个 id 在 patch 里写了多条',
      `第 ${view.direct.map((block) => block.start + 1).join('、')} 行都是 ${MARKER}：只有最后一条生效，` +
        '前面写的（例如 disabled: false）会被静默覆盖',
      OPTIONS.fix ? '本次 --fix 只保留最后一条' : `node scripts/doctor.mjs --profile ${profileName} --fix`,
    )
  }

  if (!inBundles && view.inserts.length === 0 && manifest !== null && dependency !== null && !disabledByPatch) {
    note(
      'P1',
      'not-assembled',
      '装了但没装配',
      `依赖里有 ${PLUGIN}，可是 bundles 没有它、patch 也没有 insert：这个插件根本不会被加载`,
      `dsh plugin --profile ${profileName} add ${PLUGIN}（走 CLI，不要手改 patch）`,
    )
  }

  if (disabledByPatch) {
    note(
      'INFO',
      'disabled',
      'patch 显式禁用了本插件',
      `第 ${lastDirect.start + 1} 行：disabled: true。如果这不是你的本意，删掉这一条即可（同 id 仍然只能留一条）`,
    )
  }

  if (pluginPackage === null) {
    if (dependency !== null) note('INFO', 'plugin-unknown', '读不到插件自己的 package.json', pluginManifest)
  } else if (installedDsh !== null) {
    const range = String(pluginPackage.engines?.dsh ?? '')
    const match = range.match(/^>=(\S+)\s+<(\S+)$/)
    if (match === null) {
      note('P1', 'engines-shape', 'engines.dsh 不是「>=A <B」形式', `${PLUGIN}@${pluginPackage.version}: ${range}：安装器无法判断兼容性`)
    } else {
      const low = triples(match[1])
      const high = triples(match[2])
      const current = triples(installedDsh)
      if (low !== null && high !== null && current !== null && (compare(current, low) < 0 || compare(current, high) >= 0)) {
        note(
          'P0',
          'engines-mismatch',
          '当前 DSH 版本不在插件的 engines 范围内',
          `DSH ${installedDsh} 不在 ${range} 内：启动预检会把这个插件静默 disabled（stderr 只有一行 disabling profile plugin）`,
          `升级插件：dsh plugin --profile ${profileName} add ${PLUGIN}@latest`,
        )
      }
    }
  }

  auditArtifacts(pluginPackage, pluginManifest)
  auditData()
}

/** The line number of `- id: <name>` inside a block, for a useful message. */
function entryLine(block, name) {
  const index = block.lines.findIndex((line) => {
    const match = line.match(/^\s*-?\s*id:\s*['"]?([^'"#\n]+?)['"]?\s*(#.*)?$/)
    return match !== null && match[1].trim() === name
  })
  return index === -1 ? block.start + 1 : block.start + index + 1
}

/** A `lib/` that does not match its own manifest is not the code you think. */
function auditArtifacts(pluginPackage, pluginManifest) {
  if (pluginPackage === null) return
  const pluginRoot = resolve(pluginManifest, '..')
  const manifestFile = join(pluginRoot, 'lib', 'build-manifest.json')
  if (!existsSync(manifestFile)) {
    note('INFO', 'no-build-manifest', '产物里没有 build-manifest.json', '这是 0.1.0-beta.3 及更早的构建方式；beta.4 起每次构建都会写')
    return
  }
  let built = null
  try {
    built = JSON.parse(readFileSync(manifestFile, 'utf8'))
  } catch (error) {
    note('P1', 'manifest-unreadable', 'build-manifest.json 无法解析', error.message)
    return
  }
  if (built.version !== pluginPackage.version) {
    note(
      'P1',
      'stale-build',
      '产物与 package.json 版本不一致',
      `lib/ 是 ${built.version} 构建的，package.json 是 ${pluginPackage.version}：跑的不是你以为的那份代码`,
      '在仓库里重新 npm run build（原子落位，失败不影响上一代）',
    )
  }
  for (const file of built.files ?? []) {
    const target = join(pluginRoot, 'lib', file.name)
    if (!existsSync(target)) {
      note('P0', 'artifact-missing', `产物缺文件：lib/${file.name}`, '插件加载会直接失败', '重新 npm run build')
      continue
    }
    const size = statSync(target).size
    if (typeof file.bytes === 'number' && size !== file.bytes) {
      note('P1', 'artifact-drift', `产物尺寸与清单不符：lib/${file.name}`, `清单 ${file.bytes}B，实际 ${size}B：文件被改过或写入中断`, '重新 npm run build')
    }
  }
}

/** Data and boot-ledger damage explains "opens but empty" and "always safe mode". */
function auditData() {
  const stateDir = join(home, 'storages', 'dsh-task-center')
  const stateFile = join(stateDir, 'state.json')
  const bootFile = join(stateDir, 'boot.json')

  if (existsSync(stateFile)) {
    const size = statSync(stateFile).size
    let parsed = null
    try {
      parsed = JSON.parse(readFileSync(stateFile, 'utf8'))
    } catch (error) {
      note('P0', 'state-corrupt', 'state.json 无法解析', `${error.message}：下次启动会隔离成 .corrupt-<时间戳> 并空状态启动`)
    }
    if (parsed !== null) {
      const version = Number(parsed.version ?? 1)
      if (version > STATE_VERSION) {
        note(
          'P0',
          'state-future',
          '数据文件版本高于当前插件',
          `文件是 version ${version}，当前只认到 ${STATE_VERSION}：插件会以只读方式启动（不覆盖你的数据），先把插件升到同一代`,
          '按同一代重新安装插件；或从 state.json.bak 恢复',
        )
      }
      note(
        'INFO',
        'state',
        `数据文件正常（${(size / 1024).toFixed(1)} KB, version ${version}）`,
        `tasks=${(parsed.tasks ?? []).length}, runs=${(parsed.runs ?? []).length}, flows=${(parsed.flows ?? []).length}, flowRuns=${(parsed.flowRuns ?? []).length}`,
      )
      if ((parsed.runs ?? []).length > 2000) {
        note('P1', 'state-large', '运行记录超过上限', `${parsed.runs.length} 条：下次加载会裁到 2000 条（保留最新的）`)
      }
    }
  } else if (existsSync(stateDir)) {
    note('INFO', 'state-empty', '还没有数据文件', '第一次运行后才会创建')
  }

  if (existsSync(stateDir)) {
    const leftovers = readdirSync(stateDir).filter((name) => name.startsWith('state.json.corrupt-') || name.includes('.invalid-') || name === 'state.json.bak')
    if (leftovers.length > 0) {
      note(
        'INFO',
        'leftovers',
        '目录里有自动隔离/备份文件',
        leftovers.map((name) => `${name}（${(statSync(join(stateDir, name)).size / 1024).toFixed(1)} KB）`).join('、'),
      )
    }
  }

  if (existsSync(bootFile)) {
    let boot = null
    try {
      boot = JSON.parse(readFileSync(bootFile, 'utf8'))
    } catch (error) {
      note('P1', 'boot-corrupt', '启动台账无法解析', `${error.message}：下次启动会隔离并重建（不影响数据）`)
    }
    if (boot !== null) {
      if (boot.safeMode === true) {
        note(
          'P1',
          'safe-mode',
          '插件目前处于安全模式',
          `streak=${boot.streak}，上次失败：${boot.lastFailure ?? '（未记录）'}。安全模式下不调度任务、不注册对话工具`,
          '打开任务中心点黄色条上的「重试」；或在页面上执行一次 boot.reset',
        )
      } else if (Number(boot.streak ?? 0) > 0) {
        note('INFO', 'boot-streak', `启动失败计数 streak=${boot.streak}`, `上次失败：${boot.lastFailure ?? '（未记录）'}；正常启动一次就会归零`)
      } else {
        note('INFO', 'boot', '启动台账正常', `lastReadyVersion=${boot.lastReadyVersion ?? '（无）'}，attempts=${boot.attempts ?? 0}`)
      }
    }
  }
}

/* ------------------------------------------------------------------- fixes */

/** Remove the assembly duplicates. Only touches entries for this plugin. */
function applyFixes() {
  if (!existsSync(patchFile)) return
  const original = readFileSync(patchFile, 'utf8')
  const before = auditSnapshot(original)
  const needsInsert = before.inBundles && before.view.inserts.length > 0
  const needsDedupe = before.view.direct.length > 1
  if (!needsInsert && !needsDedupe) return

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backup = `${patchFile}.bak-doctor-${stamp}`
  copyFileSync(patchFile, backup)

  let text = original
  let changed = 0

  // 1) The bundle declaration is the canonical assembly path, so every insert
  //    entry for this plugin goes. Re-parse after each cut: line numbers shift.
  for (let guard = 0; guard < 10; guard += 1) {
    const view = auditSnapshot(text).view
    if (!needsInsert || view.inserts.length === 0) break
    const next = cutEntry(text, view.inserts[0], MARKER)
    if (next === null) break
    text = next
    changed += 1
  }

  // 2) One direct entry remains: the last one, which is the one the loader was
  //    already honouring. Deleting the earlier ones changes nothing at runtime.
  for (let guard = 0; guard < 10; guard += 1) {
    const view = auditSnapshot(text).view
    if (view.direct.length <= 1) break
    const next = cutEntry(text, view.direct[0], MARKER)
    if (next === null) break
    text = next
    changed += 1
  }

  if (changed === 0) return
  // Blank lines left behind by a removed entry carry no meaning in YAML.
  writeFileSync(patchFile, text.replace(/\n{3,}/g, '\n\n'), 'utf8')
  fixed.push(`已删除 ${changed} 条重复的 ${MARKER} 条目（备份：${basename(backup)}）`)
}

/** Cut one `- id: <name>` entry out of the text and return the new text. */
function cutEntry(text, block, name) {
  const payload = parsePatch(text)
  const target = payload.blocks.find((candidate) => candidate.start === block.start)
  if (target === undefined) return null
  const cut = withoutEntry(payload.lines, target, name)
  if (cut === null) return null
  const lines = payload.lines
  return [...lines.slice(0, target.start), ...cut.head, ...cut.tail, ...lines.slice(target.end + 1)].join('\n')
}

/** Read just enough of a patch text for the fixer, without emitting findings. */
function auditSnapshot(text) {
  const manifest = existsSync(packageFile)
    ? (() => {
        try {
          return JSON.parse(readFileSync(packageFile, 'utf8'))
        } catch {
          return null
        }
      })()
    : null
  const patch = parsePatch(text)
  const bundles = Array.isArray(manifest?.dsh?.profile?.bundles) ? manifest.dsh.profile.bundles : []
  const ours = patch.blocks.filter((block) => block.mentions.includes(MARKER))
  return {
    inBundles: bundles.includes(PLUGIN),
    view: { ours, inserts: ours.filter((block) => block.insert), direct: ours.filter((block) => !block.insert) },
  }
}

/* ---------------------------------------------------------------- reporting */

audit()
if (OPTIONS.fix) {
  applyFixes()
  audit()
}

const view = STATE.view
const inBundles = STATE.inBundles
const disabledByPatch = STATE.disabledByPatch
const installedDsh = STATE.installedDsh
const pluginPackage = STATE.pluginPackage
const remaining = findings.filter((entry) => entry.level === 'P0')

if (OPTIONS.json) {
  console.log(JSON.stringify({ profile: profileName, profileDir, fixed, findings }, null, 2))
} else {
  console.log(`\n任务中心医生 · profile=${profileName}`)
  console.log(`目录：${profileDir}`)
  console.log(`DSH：${installedDsh ?? '（读不到 dsh --version）'}`)
  console.log(`插件：${pluginPackage === null ? PLUGIN : `${PLUGIN}@${pluginPackage.version}`}`)
  console.log(
    `装配：bundles=${inBundles ? '有' : '无'}，patch insert=${view.inserts.length} 条，patch 直接条目=${view.direct.length} 条` +
      `${disabledByPatch ? '（被 disabled: true 禁用）' : ''}`,
  )
  const order = { P0: 0, P1: 1, INFO: 2 }
  const sorted = [...findings].sort((a, b) => order[a.level] - order[b.level])
  if (sorted.length === 0) console.log('\n没有任何发现。')
  for (const entry of sorted) {
    console.log(`\n[${entry.level}] ${entry.title}`)
    console.log(`  ${entry.detail}`)
    if (entry.action !== null) console.log(`  处理：${entry.action}`)
  }
  for (const line of fixed) console.log(`\n已修：${line}`)
  console.log(
    remaining.length === 0
      ? `\n结论：没有阻塞项${findings.some((entry) => entry.level === 'P1') ? '（P1 项建议处理）' : ''}。`
      : `\n结论：${remaining.length} 个 P0 需要处理。`,
  )
}

process.exit(remaining.length > 0 ? 1 : 0)
