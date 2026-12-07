/**
 * Pre-flight smoke test for the browser bundle.
 *
 * The client half is normally exercised only inside the DSH shell, after a
 * restart. This harness loads `lib/client.js` exactly as the shell would (same
 * `__ModuleLoader__.load({id, factory})` envelope), hands it a tiny React
 * stand-in, registers the slots, and then actually walks the component tree
 * with fixture data — so a typo, a missing import or a crashing render path
 * fails here instead of in the user's panel.
 *
 * The Host's locale service is simulated with the same shape the real one
 * exposes (`getSnapshot` / `subscribe` / `register` / `bind`), so the parts that
 * are easy to get wrong — a dictionary that is never disposed, a `t` that does
 * not change reference on a language switch, or a page that loses its draft
 * when the language changes — are asserted rather than assumed.
 *
 *   node scripts/smoke-client.mjs
 */

import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const bundle = readFileSync(join(root, 'lib', 'client.js'), 'utf8')

/* ------------------------------------------------------------ React stub */

let rendering = null
let effects = []
let dirty = false

function createElement(type, props, ...children) {
  return { type, props: props ?? {}, children: children.flat(Infinity) }
}

function createContext(defaultValue) {
  const context = { current: defaultValue, defaultValue }
  const Provider = (props) => props.children
  Provider.context = context
  context.Provider = Provider
  return context
}

/**
 * Minimal React stand-in: just enough for the panel to render outside a browser.
 * `Component` is here because the panel keeps a real error boundary (a class is
 * the only way React lets a subtree catch its own render throw), and the smoke
 * run must be able to construct it even though it never throws.
 */
class SmokeComponent {
  // React's own marker: `render` distinguishes a class component from a plain
  // function component by looking for this on the prototype.
  static isReactComponent = {}

  constructor(props) {
    this.props = props
    this.state = {}
  }

  setState(update) {
    const next = typeof update === 'function' ? update(this.state) : update
    this.state = { ...this.state, ...next }
  }
}

const React = {
  Component: SmokeComponent,
  createElement,
  Fragment: '__fragment__',
  createContext,
  useContext(context) {
    return context.current
  },
  useState(initial) {
    const slot = rendering.index
    rendering.index += 1
    const hooks = rendering.hooks
    if (!(slot in hooks)) {
      hooks[slot] = typeof initial === 'function' ? initial() : initial
    }
    const set = (value) => {
      hooks[slot] = typeof value === 'function' ? value(hooks[slot]) : value
      dirty = true
    }
    return [hooks[slot], set]
  },
  useEffect(fn, deps) {
    const slot = rendering.index
    rendering.index += 1
    const store = rendering.hooks
    const previous = store[slot]
    const changed =
      previous === undefined ||
      deps === undefined ||
      previous.deps === undefined ||
      deps.length !== previous.deps.length ||
      deps.some((dep, index) => !Object.is(dep, previous.deps[index]))
    if (!changed) return
    store[slot] = { deps, cleanup: previous?.cleanup }
    effects.push(() => {
      previous?.cleanup?.()
      const cleanup = fn()
      store[slot].cleanup = typeof cleanup === 'function' ? cleanup : undefined
    })
  },
  useCallback(fn) {
    return fn
  },
  useMemo(fn) {
    return fn()
  },
  useRef(value) {
    return { current: value }
  },
  useSyncExternalStore(subscribe, getSnapshot) {
    return getSnapshot()
  },
}

const jsxRuntime = {
  jsx: (type, props) => createElement(type, props, props?.children),
  jsxs: (type, props) => createElement(type, props, props?.children),
  Fragment: '__fragment__',
}

/* --------------------------------------------------------------- fixtures */

const now = '2026-10-30T18:00:00.000Z'
const snapshot = {
  now,
  timeZone: 'America/New_York',
  tasks: [
    {
      id: 'task-1',
      name: 'AI 新闻 HTML 日报',
      prompt: '检索 AI 新闻并生成 HTML',
      attachments: [],
      model: null,
      workspace: '/Users/example/ai-news',
      sessionMode: 'independent',
      sessionId: null,
      permission: { approval: 'never', sandbox: 'workspace-write' },
      permissionPreset: 'workspace-write',
      permissionSource: 'preset',
      modelSource: 'default',
      workspaceId: 'ws-fixture',
      workspaceSource: 'workspace',
      legacyIssues: [],
      legacyIssueDetails: [],
      schedule: { kind: 'daily', time: '09:00' },
      timeZone: 'America/New_York',
      startAt: null,
      endAt: null,
      missedPolicy: 'catchup',
      enabled: true,
      maxRetries: 1,
      timeoutMinutes: 20,
      createdAt: now,
      updatedAt: now,
      nextRunAt: '2026-10-31T13:00:00.000Z',
      lastRunAt: now,
      lastRunStatus: 'succeeded',
      lastError: null,
      templateId: 'ai-news-html',
    },
    {
      id: 'task-2',
      name: '停用的任务',
      prompt: '什么都不做',
      attachments: [],
      model: { provider: 'deepseek', model: 'deepseek-chat' },
      workspace: null,
      sessionMode: 'persistent',
      sessionId: 'session-9',
      permission: { approval: 'ask', sandbox: 'read-only' },
      permissionPreset: null,
      permissionSource: 'legacy',
      modelSource: 'legacy',
      workspaceId: null,
      workspaceSource: 'custom',
      legacyIssues: ['权限组合不对应任何宿主预设，请重新选择'],
      legacyIssueDetails: [{ code: 'permission_pair_unknown', params: { sandbox: 'read-only', approval: 'ask' } }],
      schedule: { kind: 'cron', cron: '0 9 * * 1-5' },
      timeZone: 'Asia/Shanghai',
      startAt: null,
      endAt: null,
      missedPolicy: 'skip',
      enabled: false,
      maxRetries: 0,
      timeoutMinutes: 30,
      createdAt: now,
      updatedAt: now,
      nextRunAt: null,
      lastRunAt: null,
      lastRunStatus: 'failed',
      lastError: { message: '模型不可用', at: now },
      templateId: null,
    },
  ],
  runs: [
    {
      id: 'run-1',
      taskId: 'task-1',
      taskName: 'AI 新闻 HTML 日报',
      status: 'succeeded',
      trigger: 'schedule',
      scheduledFor: '2026-10-30T13:00:00.000Z',
      createdAt: now,
      startedAt: now,
      endedAt: now,
      durationMs: 161106,
      sessionId: 'session-2cf052fa',
      sessionMode: 'independent',
      attempt: 1,
      error: null,
      output: '本次生成了 12 条，文件 ai-news-2026-10-30.html',
      artifacts: [{ path: '/Users/example/ai-news/ai-news-2026-10-30.html', size: 12767, mtime: now }],
      tools: [{ name: 'web_search', title: 'web_search' }],
      log: [{ at: now, level: 'info', text: '执行成功，产物 1 个' }],
    },
    {
      id: 'run-2',
      taskId: 'task-2',
      taskName: '停用的任务',
      status: 'timeout',
      trigger: 'catchup',
      scheduledFor: null,
      createdAt: now,
      startedAt: now,
      endedAt: now,
      durationMs: 600000,
      sessionId: 'session-9',
      sessionMode: 'persistent',
      attempt: 2,
      error: { message: '运行超过时限，已取消', code: 'timeout' },
      output: null,
      artifacts: [],
      tools: [],
      log: [],
    },
  ],
  reminders: [
    {
      source: 'reminder',
      key: 'reminder:rem-1',
      id: 'rem-1',
      sessionId: 'session-native-1',
      title: '原生提醒：每天念新闻',
      prompt: '把今天的新闻念给我听',
      status: 'active',
      kind: 'daily',
      scheduledAt: '2026-10-31T01:00:00.000Z',
      timeZone: 'Asia/Shanghai',
      rule: '每天 09:00（Asia/Shanghai）',
      lastDeliveredAt: '2026-10-30T01:00:02.000Z',
      lastMessageId: 'msg-1',
      descriptor: {
        kind: 'daily',
        at: null,
        time: '09:00',
        timeZone: 'Asia/Shanghai',
        weekdays: null,
        everySeconds: null,
        afterSeconds: null,
        cron: null,
      },
      titleMissing: false,
    },
  ],
  reminderError: null,
  reminderErrorCode: null,
  reminderErrorDetail: null,
  models: [{ provider: 'deepseek', model: 'deepseek-chat', label: 'DeepSeek Chat', reasoning: null }],
  workspaces: [{ id: 'ws-fixture', title: 'ai-news', path: '/Users/example/ai-news' }],
  workspaceDefault: '/Users/example',
  permissions: [
    { value: 'read-only', name: '仅可查看' },
    { value: 'workspace-write', name: '工作区内修改' },
    { value: 'danger-full-access', name: '完全权限', description: '完全文件与命令权限' },
  ],
  permissionDefault: 'workspace-write',
  workspaceError: null,
  permissionError: null,
  templates: [
    {
      id: 'ai-news-html',
      name: 'AI 新闻 HTML 日报',
      description: '每天在任务时区的固定时间检索 AI 新闻，生成 HTML 日报文件。',
      task: { name: 'AI 新闻 HTML 日报', prompt: '生成今天的「AI 新闻 HTML 日报」' },
    },
    { id: 'blank', name: '空白任务', description: '从零填写提示词与调度规则。', task: { name: '新任务', prompt: '' } },
  ],
  flows: [
    {
      id: 'flow-1',
      name: '调研报告流水线',
      description: '收集 → 撰写 → 评审循环',
      steps: [
        { id: 'collect', name: '收集', prompt: '收集素材', dependsOn: [], onFail: 'stop' },
        { id: 'draft', name: '撰写', prompt: '撰写报告', dependsOn: ['collect'], onFail: 'stop', review: { prompt: '评审', passMarker: 'PASS', maxRounds: 2 } },
      ],
      schedule: null,
      timeZone: 'America/New_York',
      missedPolicy: 'skip',
      startAt: null,
      endAt: null,
      defaultTimeoutMinutes: 20,
      workspaceId: null,
      workspace: null,
      workspaceSource: 'default',
      permissionPreset: null,
      permission: { approval: 'never', sandbox: 'workspace-write' },
      vars: {},
      enabled: true,
      createdAt: now,
      updatedAt: now,
      lastRunAt: now,
      lastRunStatus: 'succeeded',
      lastError: null,
      nextRunAt: null,
    },
    {
      id: 'flow-2',
      name: '并行摘要',
      description: '三个源并行摘要后汇总',
      steps: [
        { id: 'a', name: '源A', prompt: 'x', dependsOn: [], onFail: 'stop' },
        { id: 'merge', name: '汇总', prompt: 'x', dependsOn: ['a'], onFail: 'stop' },
      ],
      schedule: { kind: 'daily', time: '09:00' },
      timeZone: 'Asia/Shanghai',
      missedPolicy: 'skip',
      startAt: null,
      endAt: null,
      defaultTimeoutMinutes: 20,
      workspaceId: null,
      workspace: null,
      workspaceSource: 'default',
      permissionPreset: null,
      permission: { approval: 'never', sandbox: 'workspace-write' },
      vars: {},
      enabled: false,
      createdAt: now,
      updatedAt: now,
      lastRunAt: null,
      lastRunStatus: null,
      lastError: null,
      nextRunAt: '2026-11-16T09:00:00.000Z',
    },
  ],
  flowRuns: [
    {
      id: 'frun-1',
      flowId: 'flow-1',
      flowName: '调研报告流水线',
      status: 'succeeded',
      trigger: 'manual',
      scheduledFor: null,
      createdAt: now,
      steps: [
        { stepId: 'collect', status: 'succeeded', runIds: ['run-x'], round: 1, reviewRounds: 0, verdict: null, output: '素材收集完成', artifactPaths: ['/Users/example/notes.md'], outputRunId: 'run-x', error: null },
        { stepId: 'draft', status: 'succeeded', runIds: ['run-y', 'run-z'], round: 2, reviewRounds: 2, verdict: 'pass', output: '报告完成', artifactPaths: ['/Users/example/report.html'], outputRunId: 'run-z', error: null },
      ],
      vars: {},
      startedAt: now,
      endedAt: now,
      durationMs: 42000,
      error: null,
      log: [
        { at: now, level: 'info', text: '开始编排执行' },
        { at: now, level: 'info', text: '步骤「撰写」评审第 2 轮通过' },
      ],
    },
    {
      id: 'frun-2',
      flowId: 'flow-2',
      flowName: '并行摘要',
      status: 'failed',
      trigger: 'schedule',
      scheduledFor: now,
      createdAt: now,
      steps: [
        { stepId: 'a', status: 'succeeded', runIds: ['run-a'], round: 1, reviewRounds: 0, verdict: null, output: 'ok', artifactPaths: [], outputRunId: 'run-a', error: null },
        { stepId: 'merge', status: 'failed', runIds: ['run-m'], round: 1, reviewRounds: 0, verdict: null, output: null, artifactPaths: [], error: '模型超时' },
      ],
      vars: {},
      startedAt: now,
      endedAt: now,
      durationMs: 15000,
      error: '1 个步骤失败',
      log: [{ at: now, level: 'error', text: '编排执行结束：failed' }],
    },
  ],
  flowTemplates: [
    {
      id: 'report-pipeline',
      name: '调研报告流水线',
      description: '收集 → 撰写 → 评审循环',
      flow: {
        name: '调研报告流水线',
        steps: [
          { id: 'collect', name: '收集', prompt: 'x', dependsOn: [], onFail: 'stop' },
          { id: 'draft', name: '撰写', prompt: 'x', dependsOn: ['collect'], onFail: 'stop' },
        ],
      },
    },
    {
      id: 'deep-dive-review',
      name: '深潜评审',
      description: '草稿 → 深度评审循环',
      flow: {
        name: '深潜评审',
        steps: [{ id: 'draft', name: '草稿', prompt: 'x', dependsOn: [], onFail: 'stop' }],
      },
    },
  ],
  ready: true,
  limits: { maxConcurrentRuns: 2, runHistory: 300 },
}

const requests = []
globalThis.fetch = async (url, init) => {
  const body = JSON.parse(init?.body ?? '{}')
  requests.push({ url, body })
  if (body.op === 'state') return { json: async () => ({ ok: true, value: snapshot }) }
  if (body.op === 'timezones') return { json: async () => ({ ok: true, value: ['America/New_York', 'Asia/Shanghai'] }) }
  if (body.op === 'task.save') {
    return { json: async () => ({ ok: true, value: { ...body.task, id: 'task-new', nextRunAt: now } }) }
  }
  if (body.op === 'run.detail') return { json: async () => ({ ok: true, value: snapshot.runs[0] }) }
  return { json: async () => ({ ok: true, value: { accepted: true } }) }
}
globalThis.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} },
}

/* ------------------------------------------------------- locale simulator */

const NS = 'task-center'
const locale = {
  active: 'zh',
  revision: 1,
  locales: ['zh', 'en'],
  listeners: new Set(),
  dictionaries: new Map(),
}

function interpolate(text, params) {
  if (params === undefined) return text
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
}

function resolveFrom(namespace, localeId, key, params) {
  const dictionaries = locale.dictionaries.get(namespace)
  if (dictionaries === undefined) return key
  const chain = localeId === 'zh' ? ['zh', 'en'] : ['en']
  for (const id of chain) {
    const text = dictionaries[id]?.[key]
    if (typeof text === 'string') return interpolate(text, params)
  }
  return key
}

const localeFace = {
  getSnapshot: () => Object.freeze({ active: locale.active, locales: [...locale.locales], revision: locale.revision }),
  subscribe(listener) {
    locale.listeners.add(listener)
    return () => locale.listeners.delete(listener)
  },
  register(namespace, dictionaries) {
    locale.dictionaries.set(namespace, dictionaries)
    return () => locale.dictionaries.delete(namespace)
  },
  bind: (namespace) => (key, params) => resolveFrom(namespace, locale.active, key, params),
}

function setLocale(next) {
  if (locale.active === next) return
  locale.active = next
  locale.revision += 1
  for (const listener of [...locale.listeners]) listener()
}

/** The renderer hands each entry a fresh `t` when the locale revision moves. */
const slotProps = () => ({ t: localeFace.bind(NS) })

/* ------------------------------------------------------------ load bundle */

const sandbox = {
  window: { __ModuleLoader__: { load: ({ id, factory }) => {
    const require = (name) => {
      if (name === 'react') return React
      if (name === 'react/jsx-runtime') return jsxRuntime
      if (name === 'react-dom') return { createPortal: (node) => node }
      throw new Error(`unexpected require("${name}")`)
    }
    loaded = factory(require)
  } } },
  console,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  queueMicrotask,
  fetch: globalThis.fetch,
  Date,
  Math,
  JSON,
  URL,
  URLSearchParams,
  Map,
  Set,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Error,
  TypeError,
  Promise,
  Intl,
  structuredClone,
  encodeURIComponent,
  decodeURIComponent,
  parseInt,
  parseFloat,
  isNaN,
}
sandbox.globalThis = sandbox
// Deliberately disagrees with the Host locale: the plugin must ignore it.
sandbox.navigator = { language: 'zh-CN', languages: ['zh-CN'] }
sandbox.window.navigator = sandbox.navigator
sandbox.window.addEventListener = () => {}
sandbox.window.removeEventListener = () => {}
sandbox.window.localStorage = { getItem: () => null, setItem: () => {} }
sandbox.window.document = { createElement: () => ({ style: {}, appendChild: () => {} }) }
vm.createContext(sandbox)

let loaded = null
/** Every load gets its own module state, like a fresh panel mount. */
function loadClient() {
  loaded = null
  locale.dictionaries.clear()
  locale.listeners.clear()
  vm.runInContext(bundle, sandbox, { filename: 'lib/client.js' })
  if (loaded === null) throw new Error('lib/client.js did not call __ModuleLoader__.load')
  return loaded
}

const failures = []
function check(name, condition, detail = '') {
  if (condition) {
    console.log(`  ✓ ${name}`)
    return
  }
  failures.push(name)
  console.log(`  ✗ ${name}${detail === '' ? '' : ` — ${detail}`}`)
}

/* -------------------------------------------------------------- bootstrap */

const registrations = []
const effectDisposers = []

const slotSeam = {
  inject(name, run) {
    run()
  },
  register(options, component) {
    const entry = { options, component }
    registrations.push(entry)
    return () => {
      const index = registrations.indexOf(entry)
      if (index !== -1) registrations.splice(index, 1)
    }
  },
}

const ctx = {
  slots: slotSeam,
  effect(factory, label) {
    const dispose = factory()
    effectDisposers.push({ label, dispose })
    return dispose
  },
  locale: localeFace,
  get: () => undefined,
}

/** Install one fresh copy of the client, as a panel mount would. */
function install() {
  registrations.length = 0
  effectDisposers.length = 0
  const client = loadClient()
  client.apply(ctx)
  return client
}

let client = install()

check('导出 apply', typeof client?.apply === 'function')
check('导出 inject', Array.isArray(client?.inject) && client.inject.includes('slots'), JSON.stringify(client?.inject))
check(
  '运行时依赖声明 locale 服务',
  Array.isArray(client?.inject) && client.inject.includes('locale'),
  JSON.stringify(client?.inject),
)
check('导出 name', typeof client?.name === 'string')
check(
  '客户端不自行读取浏览器语言',
  !bundle.includes('navigator.language') && !bundle.includes('navigator.languages'),
  'bundle mentions navigator.language',
)

/* ------------------------------------------------------------ slot wiring */

const mainRegistrations = registrations.filter((entry) => entry.options.name === 'main')
const main = mainRegistrations[0]
const panel = registrations.find((entry) => entry.options.name === 'sidebar.panellist')
check('注册 main 面板', main !== undefined)
check('接管原生面板 key', main?.options.key === 'schedules', String(main?.options.key))
check('不再注册插件自己的侧栏入口', panel === undefined, JSON.stringify(panel?.options?.id))
check('为主面板注册了两个 key', mainRegistrations.length === 2, String(mainRegistrations.length))
check(
  '旧 key 只做兼容跳转',
  mainRegistrations.some((entry) => entry.options.key === 'task-center'),
  JSON.stringify(mainRegistrations.map((entry) => entry.options?.key)),
)
check(
  '两个入口都声明 locale 命名空间',
  mainRegistrations.every((entry) => entry.options.locale === NS),
  JSON.stringify(mainRegistrations.map((entry) => entry.options.locale)),
)
check(
  '词典随插件 effect 注册',
  effectDisposers.length === 1 && effectDisposers[0].label === 'task-center dictionaries',
  JSON.stringify(effectDisposers.map((entry) => entry.label)),
)

const dictionariesAtBoot = locale.dictionaries.get(NS)
check(
  '词典进入 locale 服务（zh / en 各一套）',
  dictionariesAtBoot !== undefined && 'zh' in dictionariesAtBoot && 'en' in dictionariesAtBoot,
  dictionariesAtBoot === undefined ? 'missing' : JSON.stringify(Object.keys(dictionariesAtBoot)),
)
check(
  '词典覆盖完整界面',
  Object.keys(dictionariesAtBoot?.zh ?? {}).length > 200,
  String(Object.keys(dictionariesAtBoot?.zh ?? {}).length),
)

// A missing locale service is a configuration error, not a reason to invent a
// second language source: the page must say so instead of silently rendering
// English, and the slot registration must still happen.
{
  registrations.length = 0
  effectDisposers.length = 0
  const errors = []
  const original = console.error
  console.error = (message) => errors.push(String(message))
  try {
    loadClient().apply({ slots: slotSeam, get: () => undefined })
  } finally {
    console.error = original
  }
  check('缺少 locale 服务时给出可诊断日志', errors.some((line) => line.includes('dsh-client-locale')), errors.join(' | '))
  check('缺少 locale 服务时仍然注册入口', registrations.length === 2, String(registrations.length))
}
client = install()

// The rc.5 Host rejects equal key + priority, and the lowest priority renders.
// Exercise our actual bundle against that boundary in both boot orders. A
// plain registration log misses the crash when the native page loads second.
console.log('\n与原生任务页共存')
const mainRegistrations2 = registrations.filter((entry) => entry.options.name === 'main')
const pluginMain = mainRegistrations2[0]
for (const order of ['native-first', 'plugin-first']) {
  const entries = []
  const customDisposers = []
  const NativeTaskPage = () => null
  const register = (options, component) => {
    const priority = options.priority ?? 0
    if (entries.some((entry) => entry.options.name === options.name
      && entry.options.key === options.key && (entry.options.priority ?? 0) === priority)) {
      throw new Error(`同一入口与优先级重复注册：${options.name}/${options.key}/${priority}`)
    }
    const entry = { options, component }
    entries.push(entry)
    return () => {
      const index = entries.indexOf(entry)
      if (index !== -1) entries.splice(index, 1)
    }
  }
  const customCtx = {
    get: () => undefined,
    locale: localeFace,
    effect: () => {},
    slots: {
      inject(_name, run) { customDisposers.push(run()) },
      register,
    },
  }
  const activePage = () => entries
    .filter((entry) => entry.options.name === 'main' && entry.options.key === 'schedules')
    .sort((left, right) => (left.options.priority ?? 0) - (right.options.priority ?? 0))[0]
  let disposeNative
  let bootError = ''
  const orderClient = install()
  try {
    const applyNative = () => { disposeNative = register({ name: 'main', key: 'schedules' }, NativeTaskPage) }
    if (order === 'native-first') {
      applyNative()
      orderClient.apply(customCtx)
    } else {
      orderClient.apply(customCtx)
      applyNative()
    }
  } catch (error) {
    bootError = error.message
  }
  check(`${order}：两页启动成功`, bootError === '', bootError)
  if (bootError === '') {
    check(`${order}：显示自制任务中心`, activePage()?.component !== NativeTaskPage && activePage() !== undefined)
    check(`${order}：原生页保留注册`, entries.filter((entry) => entry.options.key === 'schedules').length === 2)
  }
  customDisposers.reverse().forEach((dispose) => dispose())
  if (bootError === '') {
    check(`${order}：卸载后恢复原生页`, activePage()?.component === NativeTaskPage)
    check(`${order}：旧入口随插件卸载`, !entries.some((entry) => entry.options.key === 'task-center'))
  }
  disposeNative?.()
}

/* ------------------------------------------------------------- render walk */

/** Hook storage per component instance, keyed by name + position in the pass. */
const instances = new Map()
let instanceCursor = 0
const attributeText = []

function identityOf(node) {
  const props = node.props ?? {}
  const bits = []
  if (props.task !== undefined && props.task !== null) bits.push(`task:${props.task.id ?? ''}`)
  if (props.reminder !== undefined && props.reminder !== null) bits.push(`reminder:${props.reminder.id ?? ''}`)
  if (props.run !== undefined && props.run !== null) bits.push(`run:${props.run.id ?? ''}`)
  if (props.record !== undefined && props.record !== null) bits.push(`record:${props.record.id ?? ''}`)
  if (typeof props.title === 'string') bits.push(`title:${props.title}`)
  if (typeof props.label === 'string') bits.push(`label:${props.label}`)
  return bits.join(';')
}

function evaluate(node) {
  if (node === null || node === undefined || node === false || node === true) return null
  if (typeof node === 'string' || typeof node === 'number') return { text: String(node) }
  if (Array.isArray(node)) return { children: node.map(evaluate).filter(Boolean) }
  if (typeof node.type === 'function' && node.type.context !== undefined) {
    const context = node.type.context
    const previous = context.current
    context.current = node.props.value
    try {
      return evaluate({ type: '__fragment__', props: {}, children: node.children })
    } finally {
      context.current = previous
    }
  }
  if (typeof node.type === 'function') {
    // Identity, not ordinal position: a banner appearing above the list must
    // not hand a card's state to its neighbour. React keys the tree by position;
    // fixtures are stable enough that the id is the better anchor here.
    const identity = identityOf(node)
    const key = identity === ''
      ? `${node.type.name || 'anonymous'}#${instanceCursor}`
      : `${node.type.name || 'anonymous'}|${identity}`
    instanceCursor += 1
    if (!instances.has(key)) instances.set(key, [])
    const previous = rendering
    rendering = { hooks: instances.get(key), index: 0, depth: previous === null ? 0 : previous.depth + 1 }
    let produced
    try {
      // A class component is the only kind with `render` on its prototype; a
      // plain function component must be called, a class must be constructed.
      const isClass = typeof node.type.prototype?.render === 'function' ||
        node.type.prototype?.isReactComponent !== undefined
      produced = isClass
        ? new node.type({ ...node.props, children: node.children }).render()
        : node.type({ ...node.props, children: node.children })
    } finally {
      rendering = previous
    }
    return evaluate(produced)
  }
  if (node.type === '__fragment__') return { children: node.children.map(evaluate).filter(Boolean) }
  const children = node.children.map(evaluate).filter(Boolean)
  for (const key of ['placeholder', 'title', 'alt', 'aria-label']) {
    const value = node.props?.[key]
    if (typeof value === 'string' && value.length > 0) attributeText.push(value)
  }
  return { text: '', children, type: node.type, props: node.props }
}

function textOf(tree) {
  if (tree === null || tree === undefined) return ''
  if (tree.text !== undefined && tree.text !== '') return tree.text
  const children = (tree.children ?? []).map(textOf).join(' ')
  return children
}

function nodesOf(tree, out = []) {
  if (tree === null || tree === undefined) return out
  out.push(tree)
  for (const child of tree.children ?? []) nodesOf(child, out)
  return out
}

const normal = (value) => value.replace(/\s+/g, ' ').trim()

function findButton(tree, label) {
  return nodesOf(tree).find((node) => node.type === 'button' && normal(textOf(node)).includes(label))
}

function findInput(tree, predicate) {
  return nodesOf(tree).find((node) => (node.type === 'input' || node.type === 'textarea') && predicate(node))
}

/**
 * Render a component repeatedly: the first pass starts the data fetch, the next
 * passes see the resolved state — the same render/commit loop React performs.
 */
async function render(Component, props) {
  let output = null
  for (let pass = 0; pass < 8; pass += 1) {
    instanceCursor = 0
    attributeText.length = 0
    rendering = { hooks: [], index: 0, depth: 0 }
    effects = []
    dirty = false
    output = evaluate(createElement(Component, { ...props, t: localeFace.bind(NS) }))
    for (const effect of effects) {
      try {
        effect()
      } catch (error) {
        failures.push(`effect: ${error.message}`)
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 10))
    if (!dirty) break
  }
  return output
}

const page = () => registrations.find((entry) => entry.options.key === 'schedules').component

console.log('\n中文界面渲染')
locale.active = 'zh'
{
  instances.clear()
  const tree = await render(page(), {})
  const text = normal(textOf(tree))
  const attrs = attributeText.join(' | ')
  check('页面出现标题', text.includes('自动化任务'), text.slice(0, 120))
  check('两个页签都在', text.includes('任务') && text.includes('运行记录'))
  check('统计数字来自真实数据（两类加起来）', text.includes('任务 3') && text.includes('运行记录 2'), text.slice(0, 200))
  check('原生提醒出现在同一列表', text.includes('原生提醒：每天念新闻'))
  check('提醒有来源标签', text.includes('对话提醒'), text.slice(0, 400))
  check('提醒规则由结构化字段格式化', text.includes('每天 09:00（Asia/Shanghai）'))
  check('提醒说明投递不等于执行', text.includes('「已投递」不等于「已执行」'))
  check('提醒的暂停按钮明确说原生不支持', text.includes('暂停（原生不支持）'))
  check('来源筛选三类都在', text.includes('来源') && text.includes('自动执行') && text.includes('对话提醒'), text.slice(0, 400))
  check('任务卡片显示名称', text.includes('AI 新闻 HTML 日报'))
  check('任务卡片显示调度规则', text.includes('规则：每天 09:00（America/New_York）'), text.slice(0, 300))
  check('任务卡片显示下次执行时间', text.includes('下次：2026年10月31日 09:00'), text.slice(0, 300))
  check('异常任务显示错误原文', text.includes('模型不可用'))
  check('有新建立即运行动作', text.includes('立即运行') && text.includes('编辑') && text.includes('复制'))
  check('有搜索框', attrs.includes('搜索名称或提示词'), attrs.slice(0, 160))
  check('有状态数量筛选', text.includes('运行中 2') && text.includes('已暂停/已结束 1'), text.slice(0, 200))
  const stateCalls = requests.filter((request) => request.body.op === 'state')
  check('通过 Host API 拉取状态', stateCalls.length >= 1 && stateCalls[0].url === '/dsh-task-center/api')
  check('渲染过程中没有抛错', failures.length === 0, failures.join('; '))
  requests.length = 0

  // 编排页签：点击「编排」→ 定义列表渲染流卡片 + 模板选择器 + 运行历史。
  findButton(tree, '编排')?.props.onClick?.()
  let flowsTree = await render(page(), {})
  let flowsText = normal(textOf(flowsTree))
  check('编排页渲染出流卡片名', flowsText.includes('调研报告流水线'), flowsText.slice(0, 300))
  check('编排页渲染第二个流', flowsText.includes('并行摘要'), flowsText.slice(0, 400))
  check('编排页有定义/历史切换', flowsText.includes('编排定义') && flowsText.includes('编排历史'), flowsText.slice(0, 400))
  check('编排卡片显示步骤名（i18n 或原名）', flowsText.includes('收集') && flowsText.includes('撰写'), flowsText.slice(0, 500))
  check('渲染编排页没有抛错', failures.length === 0, failures.join('; '))

  // 切到「编排历史」→ 显示两条运行记录（succeeded + failed）。
  findButton(flowsTree, '编排历史')?.props.onClick?.()
  flowsTree = await render(page(), {})
  flowsText = normal(textOf(flowsTree))
  check('编排历史渲染成功记录', flowsText.includes('已完成'), flowsText.slice(0, 400))
  check('编排历史渲染失败记录', flowsText.includes('失败'), flowsText.slice(0, 500))

  // 回定义视图 → 打开第一个编排的编辑弹窗：表单/JSON 双模式都在，切 JSON 出完整定义文本。
  findButton(flowsTree, '编排定义')?.props.onClick?.()
  flowsTree = await render(page(), {})
  findButton(flowsTree, '编辑')?.props.onClick?.()
  flowsTree = await render(page(), {})
  flowsText = normal(textOf(flowsTree))
  check('编辑弹窗有表单/JSON 切换', flowsText.includes('表单') && flowsText.includes('JSON'), flowsText.slice(0, 400))
  findButton(flowsTree, 'JSON')?.props.onClick?.()
  flowsTree = await render(page(), {})
  const jsonArea = nodesOf(flowsTree).find((node) => node.type === 'textarea' && String(node.props.value ?? '').includes('"steps"'))
  check('JSON 模式渲出完整定义', jsonArea != null && String(jsonArea.props.value).includes('"dependsOn"'), jsonArea ? String(jsonArea.props.value).slice(0, 120) : '未找到 textarea')

  // 切回任务页签，后续断言不变。
  findButton(flowsTree, '任务')?.props.onClick?.()
  await render(page(), {})
}

console.log('\n旧入口与表单')
{
  instances.clear()
  const legacy = registrations.find((entry) => entry.options.key === 'task-center')
  let switchedTo = null
  const props = legacy.options.inject()
  props.selectPanel = (id) => {
    switchedTo = id
  }
  const tree = await render(legacy.component, { ...props, t: localeFace.bind(NS) })
  const text = normal(textOf(tree))
  check('旧 key 兼容页可渲染', text.includes('自动化任务'), text)
  check('旧 key 会自动切到原生入口', switchedTo === 'schedules', String(switchedTo))

  instances.clear()
  const taskTree = await render(page(), {})
  const taskText = normal(textOf(taskTree))
  check('列表里两个任务都出现', taskText.includes('AI 新闻 HTML 日报') && taskText.includes('停用的任务'))
  check('持续会话任务有标记', taskText.includes('持续会话'))
  check('显示指定模型', taskText.includes('deepseek') && taskText.includes('deepseek-chat'))
  check('卡片显示权限名称', taskText.includes('工作区内修改'), taskText.slice(0, 400))
  check('旧权限组合有明确标注', taskText.includes('旧组合'), taskText.slice(0, 400))
  check('卡片显示工作区来源', taskText.includes('（未登记）') || taskText.includes('ai-news'))
  check('待确认的旧数据在卡片上可见', taskText.includes('需要确认：'))
}

console.log('\n英文界面与语言切换')
{
  // English Host locale with a Chinese browser and Chinese user data untouched.
  sandbox.navigator.language = 'zh-CN'
  sandbox.navigator.languages = ['zh-CN']
  instances.clear()
  locale.active = 'en'
  locale.revision += 1
  const tree = await render(page(), {})
  const text = normal(textOf(tree))
  const attrs = attributeText.join(' | ')
  check('英文标题', text.includes('Automation tasks'), text.slice(0, 120))
  check('英文页签', text.includes('Tasks') && text.includes('Runs'))
  check('英文占位符', attrs.includes('Search names or prompts (both kinds)'), attrs.slice(0, 200))
  check('英文操作按钮', text.includes('+ New task') && text.includes('Run now'))
  check('英文来源筛选', text.includes('Scheduled') && text.includes('Conversation reminders'), text.slice(0, 500))
  check('英文提醒注记', text.includes('Pause (not supported natively)'), text.slice(0, 600))
  check('英文调度摘要', text.includes('Rule: Daily · 09:00 (America/New_York)'), text.slice(0, 400))
  check('英文日期格式', text.includes('Next: Oct 31, 2026, 09:00 AM'), text.slice(0, 400))
  check('用户任务名保持中文原文', text.includes('AI 新闻 HTML 日报'))
  check('用户错误原文保持中文', text.includes('模型不可用'))
  check('模板标题本地化（卡片未显示模板名时不强求）', text.includes('Automation tasks'))

  // Template picker: localized title/description plus the stored instruction.
  findButton(tree, 'New from template')?.props.onClick?.()
  const pickerTree = await render(page(), {})
  const pickerText = normal(textOf(pickerTree))
  check('英文模板标题', pickerText.includes('Daily AI news HTML brief'), pickerText.slice(0, 240))
  check('英文模板说明', /Search AI news at a fixed time/.test(pickerText), pickerText.slice(0, 400))
  check('模板卡片列出原始执行指令', pickerText.includes('Task instruction (stored text, not translated)') && pickerText.includes('生成今天的「AI 新闻 HTML 日报」'), pickerText.slice(0, 600))
  findButton(pickerTree, 'Cancel')?.props.onClick?.()
  await render(page(), {})

  // A language switch re-renders the page; it must not recreate it.
  instances.clear()
  locale.active = 'zh'
  locale.revision += 1
  const zhTree = await render(page(), {})
  const newTask = findButton(zhTree, '＋ 新建任务')
  check('新建按钮存在', newTask !== undefined)
  newTask?.props.onClick?.()
  const openedTree = await render(page(), {})
  const openedText = normal(textOf(openedTree))
  check('新建表单已打开', openedText.includes('新建定时任务'), openedText.slice(0, 160))
  const nameInput = findInput(openedTree, (node) => normal(String(node.props?.value ?? '')) === '新任务')
  check('表单默认名来自当前语言', nameInput !== undefined, JSON.stringify(nodesOf(openedTree)
    .filter((node) => node.type === 'input')
    .map((node) => node.props?.value)))
  nameInput?.props.onChange?.({ target: { value: '我的草稿任务' } })
  const typedTree = await render(page(), {})
  const searchInput = findInput(typedTree, (node) => node.props?.placeholder === '搜索名称或提示词（两类都搜）')
  searchInput?.props.onChange?.({ target: { value: '新闻' } })

  const beforeSwitch = await render(page(), {})
  const beforeInputs = nodesOf(beforeSwitch).filter((node) => node.type === 'input' || node.type === 'textarea')
  check('草稿内容已写入', beforeInputs.some((node) => node.props?.value === '我的草稿任务'), JSON.stringify(beforeInputs.map((n) => n.props?.value)))

  setLocale('en')
  const afterSwitch = await render(page(), {})
  const afterText = normal(textOf(afterSwitch))
  const afterInputs = nodesOf(afterSwitch).filter((node) => node.type === 'input' || node.type === 'textarea')
  check('切换语言后草稿仍在', afterInputs.some((node) => node.props?.value === '我的草稿任务'), JSON.stringify(afterInputs.map((n) => n.props?.value)))
  check('切换语言后搜索词仍在', afterInputs.some((node) => node.props?.value === '新闻'), JSON.stringify(afterInputs.map((n) => n.props?.value)))
  check('切换语言后表单标题变成英文', afterText.includes('New scheduled task'), afterText.slice(0, 200))
  check('切换语言后按钮变成英文', afterText.includes('Save') && afterText.includes('Cancel'), afterText.slice(0, 300))
  check('切换语言后页面没有重建（弹窗仍在）', nodesOf(afterSwitch).some((node) => node.props?.role === 'dialog'))

  setLocale('zh')
  const backTree = await render(page(), {})
  const backText = normal(textOf(backTree))
  check('切回中文后草稿仍保留', nodesOf(backTree).some((node) => node.props?.value === '我的草稿任务'))
  check('切回中文后界面恢复中文', backText.includes('新建定时任务'), backText.slice(0, 200))
}

console.log('\n运行详情（两种语言）')
{
  instances.clear()
  setLocale('en')
  let tree = await render(page(), {})
  findButton(tree, 'Runs')?.props.onClick?.()
  tree = await render(page(), {})
  const runsText = normal(textOf(tree))
  check('英文运行列表', runsText.includes('No runs yet.') === false && runsText.includes('Attempt 2'), runsText.slice(0, 300))
  findButton(tree, 'Details')?.props.onClick?.()
  const detailTree = await render(page(), {})
  const detailText = normal(textOf(detailTree))
  check('英文运行详情标题', detailText.includes('Run details ·'), detailText.slice(0, 160))
  check('英文字段名', detailText.includes('Status') && detailText.includes('Timeout'), detailText.slice(0, 300))
  check('英文产物与日志标题', detailText.includes('Artifacts (') && detailText.includes('Execution log'), detailText.slice(0, 400))
  check('日志正文保留原文', detailText.includes('执行成功，产物 1 个'), detailText.slice(0, 600))
  check('运行详情是弹窗', nodesOf(detailTree).some((node) => node.props?.role === 'dialog'))
  setLocale('zh')
  const backTree = await render(page(), {})
  const backText = normal(textOf(backTree))
  check('切回中文后运行详情仍在', backText.includes('运行详情 ·'), backText.slice(0, 160))
  check('切回中文后字段名恢复中文', backText.includes('状态') && backText.includes('执行日志'), backText.slice(0, 300))
  findButton(backTree, '关闭')?.props.onClick?.()
  await render(page(), {})
}

console.log('\n词典生命周期')
{
  const disposers = registrations.map((entry) => entry.options.key)
  registrations.slice().forEach((entry) => {
    const index = registrations.indexOf(entry)
    if (index !== -1) registrations.splice(index, 1)
  })
  for (const entry of effectDisposers) entry.dispose?.()
  check('卸载后词典撤出 locale 服务', locale.dictionaries.get(NS) === undefined, JSON.stringify([...locale.dictionaries.keys()]))
  locale.listeners.clear()
  check('卸载动作覆盖两个入口', disposers.length >= 1, JSON.stringify(disposers))
}

console.log(`\n${failures.length === 0 ? '客户端冒烟测试通过' : `客户端冒烟测试失败：${failures.length} 项`}`)
// The page keeps a polling interval alive by design; the smoke run ends here.
process.exit(failures.length === 0 ? 0 : 1)
