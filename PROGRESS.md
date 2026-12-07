# PROGRESS — dsh-task-center 编排升级

> 版本：@dsh-external/dsh-task-center **0.1.0-beta.3** · git commit `e1c7a9a` · tag `v0.1.0-beta.3`
> 目标运行时：DSH `>=0.2.2-rc.1 <0.3.0`（实测 0.2.2-rc.3，GUI 端口 51536）
> 最后更新：2026-11-16（纽约时间）

---

> **0.1.0-beta.4 追加（本次）**：升级安全治理。详见 `docs/UPGRADE-SAFETY.md`。

---

## 1. 本轮交付

新增「多 agent 编排（Flows）」子系统，让自动化任务中心从"单任务定时跑"升级为"DAG 编排多步 agent 协作"：

| 层 | 交付物 | 文件 |
|---|---|---|
| 契约 | Flow / FlowStep / FlowRun / FlowStepRun / ReviewSpec / Run.flowMeta / ApiRequest flow.* | `src/shared/types.ts`、`docs/FLOWS-DESIGN.md` |
| 持久化 | flows + flowRuns 进 `PersistedState`，容错加载、原子写 | `src/host/store.ts` |
| 引擎 | `FlowEngine`：DAG advance + 每步结算 + review 评审环 + guest task 接入 + `retryStep` 手动重试 | `src/host/flow.ts`、`engine.ts`（runGuest/forgetGuest/guests） |
| 模板 | 3 个内置编排模板：report-pipeline / parallel-summit / deep-dive-review | `src/host/flow-templates.ts` |
| API | `flow.*` 与 `flowrun.*` 全量 op + `flowrun.step.retry` | `src/host/api.ts` |
| 对话工具 | `flow_create / flow_list / flow_run / flow_status / flow_cancel / flow_update / flow_delete / flow_retry`（8 个） | `src/host/tools.ts` |
| 前端 | 编排页（DAG 层级图 + 编辑器（表单/JSON 双模式）+ 运行详情 + 步骤重试按钮 + 变量必填校验 + 模板 i18n） | `src/client/flows.tsx`、`index.tsx`、`ui.tsx` |
| 国际化 | 中英双语 ~130 条 `flow.*` 文案（含模板三语言） | `src/shared/i18n.ts` |

---

## 2. 通过的检查与证据

### 静态
- `pnpm typecheck` — 全绿
- `pnpm test` — 267 engine checks + 44 host checks + 999 i18n checks 全过
- `pnpm build` — `lib/impl.js` + `lib/index.js` + `lib/client.js`（client 267KB）
- `pnpm smoke` — client 模块加载冒烟通过（含编排页 15 项断言：卡片/切换/历史/编辑器/JSON 模式）

### 运行时（实测，非静态推断）
- **装配**：重启后 `GET /dsh-task-center/ping` → `{"ok":true,"value":{"pong":true,"version":2,"marker":"b2"}}`（端口 51536）
- **状态 API**：`{op:'state'}` 返回 `flows`（含 `e2e-smoke`）、`flowRuns`、`flowTemplates` 三模板
- **编排 E2E**（两次）：
  - flowRun `63ba5e50` → succeeded（重启前，端口 63588）
  - flowRun `d09669cb` → succeeded（重启后，端口 51536）
    - `draft` succeeded round 1 → 产物 `smoke-a.txt` = `hello-flow-A`
    - `merge` succeeded round 1 → 产物 `smoke-b.txt` = `merged-e2e-smoke-ok`
    - 日志闭环：`开始编排执行 → draft 成功 → merge 成功 → 编排执行结束：succeeded`
- **产物落盘**：两次运行产物均写入 workspace 并经 `run.detail.artifacts` 上报绝对路径

### 装配层修复（运行时硬卡点）
- `engines.dsh`：`0.2.1-rc.5` → `>=0.2.2-rc.1 <0.3.0`（原值与 DSH 0.2.2 不兼容 → profile startup 拒载，表现为 `[no-fiber][disabled]`）
- `package.json` 版本：`0.1.0-beta.2` → `0.1.0-beta.3`
- profile 三层冲突清理（desktop patch `disabled:false` / bundles 补包名 / `.dsh-market` disabled 移除 / web patch `disabled:false`）

---

## 3. 本轮复审修复（lauren-product-lead GO-WITH-FIXES → 已修）

复审报告（lauren-review）标记 4 个 P1 + 若干 P2，全部落地：

| 级别 | 问题 | 修复 |
|---|---|---|
| P1 | 运行中编辑 flow → 步骤永久卡 `launched` | `onRunSettled` 不再 `return`，步骤标 `failed` + `stopArmed`；`saveFlow` 向在途执行写 warn 日志；评审 spec 被删按「无评审通过」结算 |
| P1 | 评审 verdict 子串匹配假 PASS（"this does NOT pass" 也算过） | `verdictPassed`：锚定整行匹配，允许 `VERDICT:` / `结论：` 前缀 |
| P1 | 坏持久化 flow 毒化调度（`isFlowRecord` 浅 + `recomputeFlow` 无护栏） | `isFlowRecord` 增查 schedule 形状 + `Intl.DateTimeFormat` 验时区；`tryRecomputeFlow` 包 try/catch：出错自动 `enabled=false` + error 日志 |
| P1 | 产物在 flow 详情不可点 | `FlowStepRun.outputRunId`（产出方 runId，持久化可选字段）；flows.tsx 渲 `/dsh-task-center/artifact?runId&path` 链接 |
| P2 | 内存泄漏 `settled`/`stopArmed`/`guestsByStep` 不清 | `pruneFlowRunCaches` 在 `settle`/`cancelFlowRun` 收口清理 |
| P2 | `flow_invalid` vs `invalid_flow` 错误码笔误 | 统一 `invalid_flow` |
| P2 | 取消后 pending 步骤悬空 | 标 `skipped` + `error` |
| P2 | `flow_create` 工具缺步级字段 | `FLOW_STEP_SCHEMA` 补 `model/reasoningEffort/timeoutMinutes/permissionPreset` + review 同名字段，映射进 `FlowStep`/`ReviewSpec`；抽 `mapFlowSteps` 供 create/update 共用 |
| P2 | 无 step retry / `flow_update`/`flow_delete` 工具 | `FlowEngine.retryStep`（仅终态、重置未成功下游+目标步、重入 running）；`flow_update`/`flow_delete`/`flow_retry` 三工具；`flowrun.step.retry` op；UI 步骤行「重试」按钮 |
| P3 | 模板 name/description 硬编码中文 | `templateText` 帮助函数 + `flow.template.<id>.{name,description,step.<id>}` 三模板双语 keys（回退硬编码） |
| P3 | vars 无必填校验 | RunVarsModal 收集步骤/review prompt 的 `{{vars.X}}` 必填项、标红星、缺值红条拦截 |

**回归测试**：engine.test.ts「编排引擎」区块 9 组用例（DAG 成功+flowMeta+outputRunId、PASS 整行、子串 PASS 不误判、运行中删步骤→failed、评审被移除→succeeded、取消→cancelled/skipped、坏时区拒收、retryStep 重跑下游、running 拒绝重试）。

## 4. 通过的检查与证据（修复后）

- `pnpm typecheck` 全绿
- `pnpm test`：**267 checks + 44 host checks + 1003 i18n checks 全过**
- `pnpm build` + `pnpm smoke` 全绿

---

## 5. 第二轮复审修复（Lauren 复审 flows.tsx 全量 GO-WITH-FIXES → 已修）

复审 `src/client/flows.tsx` 全文 1583 行 + 对照 `api.ts` 契约。结论：**GO-WITH-FIXES**，API op 名 100% 对上。已落地修复：

| 级别 | 问题 | 修复 |
|---|---|---|
| P1 | JSON→表单 切换静默丢弃 JSON 编辑 | `toggleMode` 先 `JSON.parse` 写回 `draft`（`steps` 数组存在才接受），失败弹 `window.confirm` |
| P1 | 持久化字段裸读缺 `??` 防线（`.length` on undefined → 崩溃） | `flowRun.error`/`step.error`/`step.output`/`artifactPaths`/`runIds` 全改 `!= null` + `?? []` |
| P2 | `flowruns.clear`/`flowrun.cancel` 无确认 | 复用 FlowCard 两步确认模式 |
| P2 | `latestOf` 依赖后端排序 | `reduce` 取 `startedAt` 最大 |
| P2 | RunVarsModal `key=key\|\|index` 碰撞 | `key={index}` |
| P3 | `retryError` 成功重试后不清空 | `result.ok` 分支里 `setRetryError(null)` |

新增 i18n：`flow.jsonDiscardConfirm`、`flow.confirmClearRuns`（双语）。`pnpm test` 1003 i18n checks 全过。

---

## 6. 已知剩余缺口（下一轮优先）

1. **编排 UI 浏览器端走查未实证**：smoke 已验证编排页 15 项断言，但真 GUI 里 artifact 下载、重试按钮、JSON 模式切换仍待重载后实测截图。
2. **编排能力缺口**：不支持条件分支 / 子 Flow / 人工确认步 / 断点续跑 / flowRun 暂停（Lauren 建议先不做）。
3. **遗留**：无（staging 工具已 `dev_stage_demote` ×5 全清）。
4. **防卡策略**：`dev_reload_package` / `dev_install_package` 会触发宿主重启，验证一律走 `curl`；勿再用其做装配。

---

## 7. 下次第一步

1. 用户重载/重启后实测编排页：渲染、artifact 下载、步骤重试按钮、JSON 模式切换（截图存证）
2. UX 走查：小白视角跑一遍「模板 → 填变量 → 运行」路径，记录困惑点
3. （能力缺口待决策）条件分支 / 子 Flow / 人工步

> 备注：本轮 `lib/` 已重建为最新源码，但宿主进程在重建前加载了入口 —— 需重启一次才吃到 `flowrun.step.retry` 等全部新 op。

---

## 8. 本轮收尾确认（Round 12）

- `flow_update` 空 `steps: []` 已由 `normalizeSteps`（`flow.ts:1145`）拒收，无清空风险
- `retryStep` 完整实现且全部 op 已注册 dispatch —— `unknown_op` 纯因宿主加载旧 build，重启即消
- `git diff --stat HEAD`：20 文件 +8387 / −2087（含全部 flow 工作 + 两轮复审修复）
- 最终状态：代码全绿；只剩 GUI 实测一项需重启后走查
- **API 运行时探测发现真 bug**（旧 build，重启即消）：`flow.save` 缺 `request.flow` 空判 → `Cannot read properties of undefined` → `internal`。已在 `api.ts:289` 加 `request.flow === null || typeof !== 'object'` → `invalid_flow` 守卫。新 build 已含修复。
- **GUI 实测（2026-11-15 21:55）**：用户在真浏览器确认「产物链接可下载」「JSON/表单切换正常」——全部验收项闭环。

### 8.1 Lauren 全量审查（/lauren-product-lead）修复

| 级别 | 问题 | 修法 |
|---|---|---|
| P1 | `check-package.mjs` engines 硬编码 '0.2.1-rc.5' | 改 `assert.match(/^\>=\S+ <\S+$/)` |
| P1 | `ReminderDetail` 'at' 用 UTC 日期 | 改 `toZoneInput(new Date().toISOString(), timeZone).slice(0,10)` |
| P1 | `retryStep` 把评审 round 也重置（maxRounds 语义混乱） | `FlowStepRun.reviewCycleRounds` 拆分轮次；`retryStep` 重置它 |
| P1 | `engine.ts` timer 回调抛错后不 re-arm（静默停摆） | `.catch(log).finally(()=>{ if(timer===null&&!disposed) arm() })` |
| P2 | `normalizeSteps`/`normalizeReview` 步级 preset 不校验 | 加 `presets: string[] | null` 参数按白名单校验 |
| P2 | `verify.chat` 诊断会话不 dispose | try/finally 里 `off?.() + controller.dispose(sessionId)` |
| P2 | `pickedReminders` 批量删除无确认 | 两段确认 + `Promise.allSettled` 并发 + 失败明细 |
| P2 | `resolveModel` 裸名多 provider 歧义 | exact 命中优先；裸名多 provider 时报错要求写 `provider/model` |
| P2 | `ERROR_KEYS` 缺 8 个错误码 | 补齐 `src/client/ui.tsx` + i18n.zh/en 翻译 |
| P3 | `artifacts` 截断（500 条）无 warn | `engine.ts` 两处 `scanArtifacts` 后 log warn |
| P3 | `weekdays: []` 空数组 | 已闭环：`scheduleFrom` 的 `days.length === 0` 检查原本就有 |

验证：`typecheck` 0 / `test` 1015 checks / `build` / `smoke` 全过（修复过程中删过一次 `error.*` 重复 key）。

---

## 9. Lauren 复审 Round 3（flow tools 三个新 op：flow_update / flow_delete / flow_retry）

判定：GO-WITH-FIXES，3 个 P2 已修：

| P2 | 问题 | 修复 |
|---|---|---|
| 1 | `enabled` 与字段更新非原子（saveFlow 先持久化、setFlowEnabled 后执行） | `patch.enabled` 先写进 patch 再 saveFlow，删掉单独 toggle 段 |
| 2 | `workspaceId`/`workspace` 传 `""`/`null` 静默忽略，无法回 task-dir | 空串 = 回默认独立目录（`workspaceSource='task-dir'`） |
| 3 | `missedPolicy`/`startAt`/`endAt`/`defaultTimeoutMinutes` 无法修改 | 已在 `flow_update` 补参数 |

P3 顺手修：`flow_retry` description 补「步骤未结束时报 step_not_retryable」「重试范围=该次执行已存在的步骤」。
