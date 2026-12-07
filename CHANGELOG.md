# Changelog

## 0.1.0-beta.4 — 升级安全

### 修复

- `apply()` 整体 try/catch，永不向外抛：以前挂载里任何一处抛出都可能让整次启动
  失败；现在 `apply()` 捕获的失败只走 `mountDegraded()`，只挂管理接口
  （`engineStarted:false`），页面显示故障与重试入口。
- `inject` 从 `webServer`/`sessionController`/`tools`/`approval` 收窄为前三项：
  以前宿主缺少某个注入服务会让 fiber 停在 PENDING、`apply()` 永不执行、插件无声
  消失；现在 `approval`/`permissionPresets`/`connection` 改为运行时 `ctx.get` 探测。
- 新增启动台账 `boot.json`：以前启动中途死掉后每次重启都撞同一个异常；现在连续
  两次未走完即进入安全模式，只挂接口与台账，不启动调度/编排、不注册对话工具。
- `store.load()` 改为永不抛：以前坏 JSON、半写文件、旧字段都可能让挂载失败；现在
  坏文件隔离成 `state.json.corrupt-<ts>`、超大文件隔离、未来版本原位保留并只读、
  能修的字段就地修（时间、时区、枚举、悬空 `dependsOn`、超范围 `timeoutMinutes`）。
- `store.flush()` 改为临时文件 + `fsync` + 原子 rename，并返回 boolean：以前磁盘满
  会把异常抛给宿主；现在只记为“这次没写成”，上一份完整文件仍在。
- `scripts/build.mjs` 先构建到 `lib/.stage`、用 `node --check` 校验、再原子落位：
  以前构建中途失败会留下半份产物；现在失败保持上一代完整产物。
- `lib/index.js` 只 import 一次 `impl.js?v=<内容哈希前 12 位>`：以前静态 re-export
  加动态 import 各一次，模块被求值两次，模块级单例出现两份；revision 也从
  `Date.now()` 换成内容哈希，同样的构建复用同一个 URL。
- `finish`/`onTimeout`/`execute` 改为永不 reject 的 wrapper：以前异步异常会变成
  unhandled rejection，触发宿主的 fail-loud 钩子（`process.exit(1)`），表现为
  App 直接退出。

### 新增

- `src/client/boundary.tsx`：`CrashBoundary`（渲染异常显示错误卡片，不再白屏）、
  `CompatPanel`（页面与宿主协议不一致时提示刷新，而不是渲染错位）、`BootStrip`
  （安全模式一条恢复按钮）。
- 客户端 `call()` 加 20 秒超时，并把 HTML/非 JSON 响应识别为 `protocol_mismatch`；
  轮询改为自调度 `setTimeout` + `inflight` 去重 + 失败退避到 10 秒。
- `scripts/doctor.mjs`（`npm run doctor`）：只读诊断一个 profile 的装配、版本范围、
  产物与数据；`--fix` 才去重 patch 条目，且先备份为 `cordis.patch.yml.bak-doctor-<时间戳>`。
- `lib/build-manifest.json`：记录 version/protocol/stateVersion/builtAt 与各产物尺寸，
  让“磁盘上的 lib/ 不是这份 package.json 构建的”变成可检测状态。

### 变更

- `engines.dsh` 从 `>=0.2.2-rc.1 <0.3.0` 放宽到 `>=0.2.1 <0.4.0`：以前一次普通
  宿主升级就可能被 startup 预检 `disabled: true`（插件无声消失）；现在范围覆盖
  整个 0.2.x 与 0.3.x，未知版本只告警。
- 运行时只做 `dshVerdict()` 告警不拦截：宿主不向插件暴露版本，未知版本按 untested
  处理，`0.3.0` 及以上在页面顶部提示，但都继续加载。
- `STATE_VERSION` 升到 2、`PROTOCOL` 升到 3：旧状态向前迁移，未来状态只读；旧页面
  遇到新宿主会明确提示刷新。
- 安全模式超过 6 小时后，下一次启动自动按正常模式重试，避免一次偶发失败永久锁在
  只读状态。
- `gate` 固定为 `typecheck && test && test:upgrade && build && smoke && check:package`；
  `check:package` 额外校验 `engines.dsh` 的宽度以及 `build-manifest.json` 与
  `src/shared/protocol.ts` 的常量一致。

## 0.1.0-beta.3 — 2026-11-15

- **Multi-agent orchestration engine** (`src/host/flow.ts`): chain Agent steps
  into a DAG. Each step can specify its own model, reasoning effort, permission
  preset and timeout; steps run as guest Tasks through the existing engine, so
  they share the same run history, artifact scanning and session handling.
- Optional per-step **review loop**: the step output is sent to a reviewer
  Agent; a `PASS` mark (exact line, configurable via `passMarker`) passes,
  otherwise the step re-runs with the reviewer's feedback, up to `maxRounds`.
- Placeholders to pass data between steps: `{{steps.<id>.output}}`,
  `{{steps.<id>.files}}`, `{{steps.<id>.status}}`, `{{vars.<X>}}`, `{{feedback}}`,
  `{{produced.*}}`. Unknown placeholders are kept verbatim.
- Flow tools: `flow_create`, `flow_update`, `flow_delete`, `flow_list`,
  `flow_run`, `flow_status`, `flow_cancel`, `flow_retry` (retry a finished step
  and re-run downstream dependents).
- Flow API ops: `flow.save/delete/enabled/duplicate/run.now`, `flowrun.cancel`,
  `flowruns.list/detail/clear`, `flowrun.step.retry`.
- Flow UI (`src/client/flows.tsx`): definitions / run history / run detail with
  expandable per-step output, artifacts and logs; FlowEditor in form or JSON
  mode; RunVarsModal collects `{{vars.*}}` with required-key validation;
  templates picker localized; artifact download uses `fetch` + Blob (replaces
  a plain link that was not clickable inside the panel).
- Three built-in templates (`src/host/flow-templates.ts`): report pipeline,
  parallel summit, deep-dive review.
- Store persists `flows` and `flowRuns` alongside tasks and runs; invalid
  records are skipped on load; `isFlowRecord`/`isFlowRunRecord` validate
  schedule shape and time zone.
- Fixes after three review rounds: run-settled steps survive mid-run edits
  (marked failed instead of stuck `launched`), review verdict uses an
  anchored line match instead of a substring, persisted corrupt flows are
  disabled instead of poisoning the scheduler, flow-run caches are pruned
  on finish/cancel, `retryStep` resets the review cycle counter instead of
  the step round, the engine timer re-arms after a callback throws, and
  `flow.save` validates the payload shape.
- Interface language follows DSH (see the Unreleased notes below for details).

## 0.1.0-beta.2 — interface language follows DSH

- Follow the DSH UI locale (`zh` / `en`) instead of hard-coded Simplified Chinese:
  the client injects the host `locale` service, registers a `task-center`
  dictionary in an effect, and puts `locale: 'task-center'` on both `main`
  registrations, so the host's `t` and locale revision drive the page.
- Translate the full controlled surface: navigation, filters, counts, empty and
  loading states, task cards, run list and details, task form, template cards,
  reminder cards/details/history, confirmations, toasts, validation messages,
  titles, placeholders, `aria-label`s and hidden branches.
- Format schedules, reminders, dates, weekdays, durations, numbers and byte sizes
  per locale, replacing the position-dependent `shortTime(...).slice(11)`. Time
  zone, cron, catch-up, timeout and DST arithmetic are unchanged.
- Keep user data verbatim: saved names/prompts, model ids, workspace names, paths,
  raw logs, model output and historical runs are never translated. Built-in
  template prompts stay Chinese; cards now state that boundary explicitly.
- Carry host diagnostics as `code` + optional `key`/`params` (`ApiErr`, reminder
  errors, `legacyIssueDetails`, run errors) with the original message kept as the
  fallback; reminder rows expose a structured `ReminderDescriptor` and a
  `titleMissing` flag instead of a pre-formatted Chinese rule.
- Switch languages without losing interaction state: no `key={locale}`, no
  remount, drafts, tabs, search, filters and dialogs survive; plugin-generated
  names (new draft default name, duplicate suffix) are decided once at creation.
- Extend the automated checks: `tests/i18n.test.ts` (dictionary parity, plurals,
  formatters, schedule/reminder text, error mapping), and a rewritten client
  smoke harness with a locale service, context/`useSyncExternalStore` stand-ins,
  zh/en rendering, switch-keeps-draft, dictionary disposal and the existing
  native-takeover/unload assertions.

## 0.1.0-beta.2 — 2026-10-31

- Enforce each run's captured deadline when asynchronous preparation returns,
  when a session event arrives, and when the scheduler resumes. Late completion
  events cannot bypass a delayed timeout callback.
- Start a fresh persistent session after timeout or cancellation, so a delayed
  end event from the previous run cannot terminate the next queued run.
- Guard late session-helper results and resumed watchdog ticks against writes
  after a timeout, disposal or generation change.
- Save the configured timeout and absolute deadline in run history and show
  them in run details. Existing records remain readable.
- Add deadline-boundary, delayed-callback, nonresponsive-cancellation and
  persistent-session regressions, plus an opt-in real elapsed-time verifier
  using instrumented host seams without a real model provider.
- Correct the beta.1 historical warning: the cited 20-minute runs were
  interrupted or manually cancelled before their deadlines. Those records did
  not establish an overdue 20-minute timeout. See the
  [investigation](docs/TIMEOUT-INVESTIGATION.md).

## 0.1.0-beta.1 — 2026-10-31

First public beta for DeepSeek Harness **0.2.1-rc.5**.

- Run scheduled Agent tasks with per-task models, reasoning effort, workspaces,
  permission presets, independent or persistent sessions, and saved artifacts.
- Support one-off, interval, daily, weekly, and five-field cron schedules with
  IANA time zones, missed-run catch-up, retries, cancellation, and timeouts.
- Combine executable tasks and native conversation reminders in the existing
  Automation page while keeping their storage and behavior separate.
- Provide nine chat tools for task and run management.
- Protect artifact previews with recorded-file authorization, real-path checks,
  internal-file exclusions, and sandbox policies for active content.
- Disable diagnostic operations by default; prevent GET probes from creating
  sessions; handle both synchronous and asynchronous cancellation errors.
- Preserve a backup before repairing partially invalid task stores and write
  task state with owner-only file permissions on Unix.
- Remove an unused Cordis peer declaration; host services are injected without
  importing or installing a second framework instance.
- Add Chinese and English documentation, real installed screenshots, a license,
  contribution and security policies, issue templates, CI, and package checks.

This is a beta, with the boundaries listed in [compatibility and known
limitations](docs/COMPATIBILITY.md). There is no stable 1.0 release yet.
