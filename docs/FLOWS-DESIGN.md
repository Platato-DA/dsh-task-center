# Flow 编排设计（v0.2.0）

## 定位

Flow 是把多个 agent 会话按 DAG 组织的一次编排执行：**控制平面极简**（DAG +
就绪发射 + 步骤结算 + 评审环），**数据平面走文件与运行产物**（上游输出摘要
注入下游提示词，大产物用产物路径引用，不做全文群聊广播）。

设计依据（调研沉淀）：
- Orca（stablyai/orca）：Run/Task 依赖图、`task-list --ready`、worker_done
  结算、起完等唤醒（事件驱动，不轮询）。
- Anthropic multi-agent research：产物落文件、只回传路径+摘要；并发预算显式化。
- OpenAI Agents SDK：evaluator-optimizer while-loop + maxRounds 硬门。
- 知识库「多Agent评测入门」：步骤级 trace + 交接证据 + 分层验收。
- 不搬：LangGraph checkpointer、AutoGen 全量广播群聊、重型 manager 层级。

## 实体

```
Flow           编排定义：steps[]（DAG）、调度（复用 ScheduleSpec）、失败策略
FlowStep       { id, name, prompt(模板), dependsOn[], onFail, review?, timeoutMinutes?,
                 model?, reasoningEffort?, permissionPreset? }
ReviewSpec     { prompt(模板), passMarker='PASS', maxRounds<=5, reviewer overrides }
FlowRun        一次编排执行：status、steps[]、vars、trigger
FlowStepRun    { status: pending|launched|reviewing|succeeded|failed|skipped|cancelled,
                 runIds[], round(当前制作轮), reviewRounds, verdict, output, artifactPaths[] }
Run.flowMeta   { flowId, flowRunId, stepId, role: 'step'|'review' }   —— 步骤运行仍进统一运行历史
```

## 执行模型

- `FlowEngine` 拥有 `store.flows` / `store.flowRuns`；步骤运行走 `TaskEngine`
  新增的**客串任务（guest task）**通道：内存注册、不持久化、不出现在任务列表，
  `trigger='flow'`，复用同一会话/权限/模型/产物/超时管线与全局并发队列。
- DAG：某步 `dependsOn` 全部 `succeeded` → 就绪发射；依赖失败/跳过 → `skipped`。
- `step.onFail`：`stop`（默认，立即停止发射新步）/ `continue`（独立分支继续）。
- 评审环：制作步 succeeded → 跑评审步（注入制作输出）；评审输出含
  `passMarker` → 步成功；否则把评审意见作为反馈追加进下一轮制作提示词，直到
  `maxRounds` 用完 → 步失败。`flowRun.status`：全步 succeeded/skipped →
  succeeded；有步失败 → failed；全部跳过 → failed。
- 模板：`{{vars.X}}` `{{flow.name}}` `{{flow.trigger}}` `{{step.id}}`
  `{{step.round}}` `{{steps.<id>.output}}` `{{steps.<id>.files}}`
  `{{feedback}}`。未知变量原样保留。
- 调度：`FlowEngine.tick` 复用 `nextOccurrence/previousOccurrence/withinWindow`
  + `missedPolicy` catchup/skip；独立计时器、30s 上限。
- 恢复：重启时把未完成 FlowRun 标 `interrupted`（步骤 cancel）；TaskEngine
  既有 orphan reconcile 标步骤 Run interrupted。

## API / 工具 / UI

- API：`flow.save|flow.delete|flow.enabled|flow.duplicate|flow.run.now|flowrun.cancel|`
  `flowruns.list|flowrun.detail`；`state` 增加 `flows/flowRuns/flowTemplates`。
- 对话工具：`flow_list flow_get flow_create flow_update flow_run flow_delete
  flowrun_list flowrun_cancel`（reviewer/step 的 danger-full-access 沿用 chat 禁止）。
- UI：顶部子导航加「编排」视图 = Flow 列表 + Flow 编辑器（引导/JSON 双模）+
  FlowRun 详情（拓扑分层布局 + 步骤卡 + 运行/产物链接）。模板：内容创作
  （写-审-改）、并行调研汇总、顺序数据管线、空白。
- 小白/专家双轨：引导模式每步一张卡（名称/提示词/依赖多选/失败策略/评审开关），
  专家模式 JSON 编辑 + 校验。所有新文案 zh/en 双语。

## 明确不做（v1）

条件分支/if-else、子 Flow 嵌套、跨 Flow 变量、人工审批步（由权限预设的
approval 语义覆盖）、FlowRun 断点续跑、并行预算的自动建议。
