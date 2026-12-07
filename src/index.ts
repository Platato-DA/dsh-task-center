/**
 * Host half of the task centre.
 *
 * Owns the durable task book, the execution engine and the browser API, and
 * releases all three when the fiber unloads (reload / disable / uninstall), so
 * no timer or Session listener outlives the plugin.
 *
 * Update safety is a first-class concern here, because this file is what an
 * update replaces underneath a running Host:
 *
 *  - `apply()` has a last-resort try/catch. A throw inside a plugin's entry
 *    point can fail the fiber, and on some Host builds a failed fiber is enough
 *    to stop the profile from coming up; a plugin must never cost the user their
 *    app just because it was replaced.
 *  - Every mount opens a boot ledger entry (`boot.ts`) and only closes it once
 *    the API is actually mounted. Two unfinished mounts in a row drop the plugin
 *    into safe mode: interface and tools only, no scheduler, no flow engine. The
 *    page then offers one click to resume.
 *  - The store load is total (`store.ts`), so an old or half-written
 *    `state.json` degrades into "some records were repaired" instead of a throw.
 */

import { homedir } from 'node:os'
import { join } from 'node:path'

import { BootGuard } from './host/boot.ts'
import { registerApi } from './host/api.ts'
import { TaskEngine } from './host/engine.ts'
import { FlowEngine } from './host/flow.ts'
import { TaskStore } from './host/store.ts'
import { registerTools } from './host/tools.ts'
import { PLUGIN_VERSION, describeVersion, dshVerdict } from './shared/protocol.ts'

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyCtx = any

export const name = 'dsh-task-center'

/**
 * Host services this plugin needs. `tools` is what makes a task creatable from a
 * plain conversation: the model-visible tools below write into the same store the
 * panel reads. `connection` is optional (read through `ctx.get`) and only used for
 * the Host's request-trust check.
 */
/**
 * Only what the mount cannot work without. A service listed here that a later
 * DSH renames or removes keeps the whole fiber in `PENDING`, so `apply()` never
 * runs and the plugin disappears with no error anywhere (`approval`,
 * `connection`, `permissionPresets` are read through `ctx.get` instead).
 */
export const inject = ['webServer', 'sessionController', 'tools']

export interface Config {
  /** Runs executing at the same time across all tasks. */
  maxConcurrentRuns?: number
  /** How many finished run records to keep. */
  runHistory?: number
  /** Fallback run timeout when a task does not set one. */
  defaultTimeoutMinutes?: number
  /** A tick later than this is treated as a missed occurrence, not a normal one. */
  graceSeconds?: number
  /** Enable diagnostic operations, including probes that can run a real model. */
  diagnostics?: boolean
}

const DEFAULTS: Required<Config> = {
  maxConcurrentRuns: 2,
  runHistory: 300,
  defaultTimeoutMinutes: 20,
  graceSeconds: 90,
  diagnostics: false,
}

export function apply(ctx: AnyCtx, config: Config = {}): void {
  const options = { ...DEFAULTS, ...config }
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  const dataRoot = join(home, 'storages', 'dsh-task-center')
  const stateFile = join(dataRoot, 'state.json')
  const log = makeLog(ctx)
  const guard = new BootGuard(join(dataRoot, 'boot.json'), log)

  try {
    mount(ctx, options, { dataRoot, stateFile, log, guard })
  } catch (error) {
    // Nothing below this line may throw: this is the boundary between "the
    // plugin is broken" and "the user's Host will not start".
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
    try {
      guard.fail(message)
    } catch {
      /* the ledger is best-effort; losing it must not rethrow */
    }
    log('error', `任务中心挂载失败：${message}`)
    log('error', '本次不启动调度；已写入启动台账，下次启动将进入安全模式（界面与工具仍可用）')
    try {
      mountDegraded(ctx, { dataRoot, log, guard, message })
    } catch (fallbackError) {
      log('error', `安全模式也未能挂载：${(fallbackError as Error).message}`)
    }
  }
}

interface MountEnv {
  dataRoot: string
  stateFile: string
  log: (level: 'info' | 'warn' | 'error', text: string) => void
  guard: BootGuard
}

function mount(ctx: AnyCtx, options: Required<Config>, env: MountEnv): void {
  const { dataRoot, stateFile, log, guard } = env
  const plan = guard.begin()
  const dshVersion = detectDshVersion(ctx)
  const verdict = dshVerdict(dshVersion)
  if (verdict === 'untested-newer') {
    log('warn', `当前 DSH ${describeVersion(dshVersion)} 高于本插件验证过的版本；插件继续运行，如遇异常请在设置里暂停本插件`)
  } else if (verdict === 'too-old') {
    log('warn', `当前 DSH ${describeVersion(dshVersion)} 低于本插件要求的 ${'0.2.1'}；部分接口可能不可用`)
  }
  if (plan.upgraded) {
    log('info', `插件已从 ${describeVersion(plan.previousVersion)} 更新到 ${PLUGIN_VERSION}`)
  }

  const store = new TaskStore(stateFile)
  const restored = store.load()
  if (restored.future) {
    log('error', restored.message ?? '状态文件来自更新的版本，已原样保留')
    log('error', '为避免覆盖更新的数据，本次不启动调度：请升级插件到相同或更新的版本，或手动恢复备份')
  } else if (restored.recovered) {
    log('warn', `任务存储已修复：${restored.message ?? ''}`)
  }

  const engine = new TaskEngine(ctx, store, {
    maxConcurrentRuns: options.maxConcurrentRuns,
    runHistory: options.runHistory,
    defaultTimeoutMinutes: options.defaultTimeoutMinutes,
    graceSeconds: options.graceSeconds,
    dataRoot,
    log,
  })
  const flowEngine = new FlowEngine(engine, store, {
    graceSeconds: options.graceSeconds,
    dataRoot,
    log,
  })

  const mountedAt = new Date().toISOString()
  /** `false` until both engines are actually running. */
  let engineStarted = false
  /** `true` while the engines are being started, so a double resume is a no-op. */
  let starting = false
  // A state file from a newer build is not ours to rewrite: stay in safe mode
  // until the user upgrades, instead of flushing over their data.
  const safeMode = plan.safeMode || restored.future

  const startEngines = async (): Promise<void> => {
    if (engineStarted || starting) return
    starting = true
    try {
      await engine.start()
      // The flow engine rides the task engine's change signal, so it only arms
      // after the task engine is listening for session events.
      flowEngine.start()
      engineStarted = true
    } catch (error) {
      const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
      guard.fail(message)
      log('error', `任务中心调度启动失败：${message}`)
      throw error
    } finally {
      starting = false
    }
  }

  ctx.effect(() => {
    // A reload can leave an older fiber of this same plugin alive in the process
    // (its HTTP route and timers would duplicate ours). Tear it down first: the
    // registry lives on globalThis so it survives module reloads.
    const previous = installed() as { dispose?: () => void } | undefined
    if (typeof previous?.dispose === 'function') {
      try {
        previous.dispose()
        log('warn', '检测到上一代任务中心仍在运行，已先停掉它再挂载新的')
      } catch {
        /* the old generation is already gone */
      }
    }
    // A mount that died before it could register itself leaves its route and
    // tools behind (the Host's route table lives outside the fiber). Clear them
    // first, or this mount dies on the very same duplicate-prefix throw.
    drainPendingDisposers(log)

    const bootState = {
      report: () => ({
        ...guard.report(mountedAt),
        engineStarted,
        dshWarning:
          verdict === 'untested-newer'
            ? `DSH ${describeVersion(dshVersion)} 高于验证过的版本（< 0.3.0），插件按最新适配运行`
            : verdict === 'too-old'
              ? `DSH ${describeVersion(dshVersion)} 低于最低要求 0.2.1，部分接口可能不可用`
              : null,
      }),
      resume: async () => {
        guard.resume()
        await startEngines()
      },
    }

    // In safe mode the conversation tools are deliberately not registered: a
    // tool that accepts a task and then never runs it is worse than no tool.
    let disposeTools: () => void = (): void => {}
    let toolsError: string | null = null
    let apiMounted = true
    const disposeApi = (() => {
      // Tools first: their registration is the step that a newer Host validates
      // (tool schemas, reserved names) and can refuse. Failing there must cost
      // the conversation tools only, never the page.
      if (!safeMode) {
        try {
          disposeTools = trackDisposer(registerTools(ctx, { engine, flowEngine, ctx }))
        } catch (error) {
          toolsError = error instanceof Error ? error.message : String(error)
          log('error', `对话工具未注册：${toolsError}`)
        }
      }
      try {
        return trackDisposer(
          registerApi(ctx, {
            engine,
            flowEngine,
            store,
            dataRoot,
            log,
            diagnostics: options.diagnostics,
            boot: bootState,
          }),
        )
      } catch (error) {
        // The route is the mount: without it there is nothing to keep, and the
        // registrations already made must be undone now — otherwise the route
        // table stays occupied and every later reload fails the same way.
        drainPendingDisposers(log)
        apiMounted = false
        const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
        guard.fail(message)
        log('error', `管理接口挂载失败，本次不启动调度：${message}`)
        return (): void => {}
      }
    })()

    // Without the route there is no panel, so there is nothing to schedule for:
    // start nothing and leave the ledger entry open (it counts as a failed mount
    // and the next one, after two in a row, comes up in safe mode).
    if (!apiMounted) return (): void => {}

    if (safeMode) {
      log('warn', '安全模式：只挂载了管理接口，调度与编排未启动。在“自动化任务”页点“恢复完整启动”即可重试')
    } else {
      void startEngines().catch(() => {
        /* already logged and recorded in the ledger */
      })
      if (toolsError === null) {
        log('info', '对话工具已注册：task_* / run_* / flow_create / flow_list / flow_run / flow_status / flow_cancel')
      }
    }
    // Past this point the mount is complete: a later crash must not be blamed on
    // this entry, and the next start is allowed to try a normal mount again.
    guard.ready()
    // Ownership of the disposers moves to the cleanup below.
    settleDisposers()

    const dispose = (): void => {
      try {
        disposeTools()
      } catch {
        /* already unregistered */
      }
      try {
        disposeApi()
      } catch {
        /* the route table may be gone on shutdown */
      }
      flowEngine.dispose()
      engine.dispose()
    }
    const record = { dispose }
    install(record)
    return () => {
      if (installed() === record) uninstall()
      dispose()
      log('info', '任务中心已卸载：工具、计时器、会话监听与运行资源已释放')
    }
  }, 'dsh-task-center: engine + api + tools')
}

/**
 * The mount itself failed (corrupt store beyond repair, a Host service that
 * changed shape). Serve just enough for the page to explain what happened and
 * to let the user try again, and never touch the scheduler.
 */
function mountDegraded(ctx: AnyCtx, env: Omit<MountEnv, 'stateFile'> & { message: string }): void {
  const { dataRoot, log, guard, message } = env
  ctx.effect(() => {
    const disposeApi = registerApi(ctx, {
      engine: new TaskEngine(ctx, new TaskStore(join(dataRoot, 'state.json')), {
        maxConcurrentRuns: 0,
        runHistory: 0,
        defaultTimeoutMinutes: 20,
        graceSeconds: 90,
        dataRoot,
        log,
      }),
      store: new TaskStore(join(dataRoot, 'state.json')),
      dataRoot,
      log,
      diagnostics: false,
      boot: {
        report: () => ({
          ...guard.report(new Date().toISOString()),
          engineStarted: false,
          dshWarning: `本次挂载失败：${message}`,
        }),
        resume: async () => {
          guard.resume()
          throw new Error(`挂载失败尚未修复：${message}`)
        },
      },
    })
    return () => {
      try {
        disposeApi()
      } catch {
        /* the route table may be gone on shutdown */
      }
    }
  }, 'dsh-task-center: degraded api')
  log('warn', '已挂载降级接口：只报告故障，不提供任务与运行记录')
}

/* ------------------------------------------------------- single generation */

const INSTALLED = Symbol.for('dsh.task-center.installed')

/**
 * Disposers of a mount that has not finished registering yet.
 *
 * This is the fix for the worst update failure: the Host's route table rejects
 * a second registration of the same prefix with a synchronous throw, and that
 * table survives a plugin reload. So if a mount dies halfway (a tool schema the
 * new Host refuses, a changed service shape), the leaked route makes *every
 * later* reload fail the same way — the panel shows `[no-fiber]` and only
 * restarting DSH helps. Recording each disposer on `globalThis` the moment it is
 * obtained means the next mount can always start from a clean table.
 */
const PENDING = Symbol.for('dsh.task-center.pending')

function pendingDisposers(): Array<() => void> {
  const slot = globalThis as unknown as Record<symbol, Array<() => void> | undefined>
  const existing = slot[PENDING]
  if (Array.isArray(existing)) return existing
  const created: Array<() => void> = []
  slot[PENDING] = created
  return created
}

/** Remember how to undo a registration, before anything else can throw. */
function trackDisposer(dispose: () => void): () => void {
  pendingDisposers().push(dispose)
  return dispose
}

/** Run and forget everything a previous, unfinished mount left behind. */
function drainPendingDisposers(log: (level: 'info' | 'warn' | 'error', text: string) => void): number {
  const list = pendingDisposers().splice(0)
  for (const dispose of list.reverse()) {
    try {
      dispose()
    } catch {
      /* the resource is already gone */
    }
  }
  if (list.length > 0) log('warn', `清理了上次未完成挂载留下的 ${list.length} 项注册（路由/工具）`)
  return list.length
}

/** The mount completed: its disposers now belong to the returned cleanup. */
function settleDisposers(): void {
  pendingDisposers().length = 0
}

function installed(): unknown {
  return (globalThis as Record<symbol, unknown>)[INSTALLED]
}

function install(record: { dispose: () => void }): void {
  ;(globalThis as Record<symbol, unknown>)[INSTALLED] = record
}

function uninstall(): void {
  delete (globalThis as Record<symbol, unknown>)[INSTALLED]
}

/**
 * Best-effort DSH version. The Host exposes it through different seams across
 * releases, so every candidate is optional and a miss is not an error: the
 * verdict then reads "unknown" and nothing is blocked.
 */
function detectDshVersion(ctx: AnyCtx): string | null {
  const candidates: unknown[] = [
    () => ctx.get?.('app')?.version,
    () => ctx.app?.version,
    () => ctx.base?.version,
    () => ctx.get?.('base')?.version,
    () => process.env.DSH_VERSION,
    () => (globalThis as Record<string, unknown>).__DSH_VERSION__,
  ]
  for (const read of candidates) {
    try {
      const value = (read as () => unknown)()
      if (typeof value === 'string' && /^\d+\.\d+\.\d+/.test(value)) return value
    } catch {
      /* this seam does not exist on this Host build */
    }
  }
  return null
}

/** Prefer the Host's logger; fall back to the console for unit-style runs. */
function makeLog(ctx: AnyCtx): (level: 'info' | 'warn' | 'error', text: string) => void {
  return (level, text) => {
    const line = `[task-center] ${text}`
    try {
      const logger = typeof ctx.logger === 'function' ? ctx.logger('task-center') : ctx.logger
      const sink = logger?.[level] ?? logger?.log
      if (typeof sink === 'function') {
        sink.call(logger, line)
        return
      }
    } catch {
      /* fall through to the console */
    }
    if (level === 'error') console.error(line)
    else if (level === 'warn') console.warn(line)
    else console.log(line)
  }
}
