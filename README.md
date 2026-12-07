# DSH Task Center · 自动化任务中心

[![CI](https://github.com/Platato-DA/dsh-task-center/actions/workflows/ci.yml/badge.svg)](https://github.com/Platato-DA/dsh-task-center/actions/workflows/ci.yml)
[![License: BSD-3-Clause](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)](LICENSE)
[![DSH 0.2.2-rc.5](https://img.shields.io/badge/DSH-0.2.2--rc.5-333333)](docs/COMPATIBILITY.md)
[![Public beta](https://img.shields.io/badge/status-public%20beta-orange.svg)](https://github.com/Platato-DA/dsh-task-center/releases)

**在 DeepSeek Harness 里定时执行 Agent 任务、编排多 Agent 协作，留下运行记录和真实文件产物。**

[English](README.en.md) · [安装与使用](docs/USAGE.md) · [兼容性与限制](docs/COMPATIBILITY.md) · [升级安全](docs/UPGRADE-SAFETY.md) · [发布检查](docs/RELEASE-READINESS.md) · [Release 下载](https://github.com/Platato-DA/dsh-task-center/releases)

这是独立的社区插件，适配 **DeepSeek Harness 0.2.2-rc.5**（`engines.dsh` 约束 `>=0.2.1 <0.4.0`）。当前版本为 **0.1.0-beta.4**，欢迎试用和反馈；界面语言跟随 DSH 的界面语言设置。

![安装后的自动化任务页面](docs/screenshots/task-list.png)

上图与下方表单图均来自维护者实际安装后的 DSH，由维护者于 2026-10-31 提供。首页是空任务状态；截图中的“14 条运行记录”是该安装环境的历史计数，不代表公开测试覆盖或新安装自带的数据。

## 界面语言

插件不自己保存语言偏好，只用 DSH 已经生效的界面语言：DSH 是中文时插件显示中文，DSH 是英文时插件显示英文。在 DSH 设置里切换语言后，已经打开的自动化任务页会一起切换，正在编辑的草稿、当前页签、搜索词、筛选和已打开的弹窗都保持原样；切换是重渲染，不是重新加载页面，也不会把表单重置成默认值。

- 支持范围：DSH 当前内置的 `zh` 与 `en`。词典是扁平的语义 key（例如 `task.create`），新增语言只需补一套词典，界面代码不动。
- 回退链由宿主负责：未支持的语言和缺失词条按宿主规则回退，正常中英文界面不会露出翻译 key 或 `undefined`。
- 模板卡片的标题与说明会本地化；卡片上会同时列出中文原始任务指令，说明“模板说明”和“到点后真正执行的指令”的区别。内置模板的 `task.prompt` 本轮仍是中文原文，不随界面语言改写。
- 你保存的任务名称、提示词、模型标识、工作区名称、文件路径、原始日志、模型输出和历史运行内容永远按原样显示，不翻译；已保存的中文任务在英文界面里仍然是中文，这是用户数据，不是漏翻。
- 日期、时间、星期、时长和文件大小按当前语言格式化；任务的时区、cron、补跑、超时和 DST 计算与语言无关，切换语言不会改变任何调度结果。

## 可以做什么

- **按计划执行**：单次、固定间隔、每天、每周和五字段 Cron；每个任务保存独立的 IANA 时区，支持错过后补跑最近一次。
- **按任务配置**：指定模型与思考强度、绑定宿主工作区或使用独立目录、选择原生权限预设。
- **保存执行结果**：查看成功、失败、等待审批、取消和超时状态，以及耗时、工具、错误、执行会话和文件产物。
- **选择会话模式**：每次新建独立会话，或持续使用该任务的专属会话；跨次数据可以保存在任务自己的数据目录。
- **在对话中管理**：通过 `task_create`、`task_list` 等九个工具创建和管理任务，与界面共用校验与存储。
- **复用原有入口**：接入原生“自动化任务”页面，同屏显示自动执行任务与原生对话提醒。提醒继续由 DSH 投递，两类数据分别保存。
- **升级安全**：挂载整体抛错时会降级成“只挂管理界面”并给出重试入口，不再让一次失败拖垮整次启动；连续两次启动失败自动进入安全模式，坏状态文件就地隔离，未来版本的状态文件只读不覆盖。根因与救援步骤见 [升级安全](docs/UPGRADE-SAFETY.md)。

| 类型 | 到点后的行为 | 记录含义 |
| --- | --- | --- |
| 自动执行任务 | 创建或复用会话，调用模型，在工作目录执行任务 | Agent 轮次的实际结束状态和扫描到的文件 |
| 原生对话提醒 | 由宿主把一条消息投递回原会话 | 消息投递结果；不表示任务已经执行 |

## 安装

需要已经初始化的 DSH Desktop（支持 **0.2.1 及以上、`0.4.0` 之前**；实测版本 0.2.2-rc.5），以及该版本配套的 `dsh` 终端命令。先启动 Desktop 一次完成初始化，安装前**完全退出应用**。终端命令的设置见 [DSH 官方 Desktop 文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/README.md#terminal-command)。

从 [Releases](https://github.com/Platato-DA/dsh-task-center/releases) 下载 `dsh-external-dsh-task-center-0.1.0-beta.4.tgz`，在下载目录执行：

```sh
dsh --version
# 预期：0.2.1 ~ 0.4.0 之前
dsh plugin --profile <profile> add ./dsh-external-dsh-task-center-0.1.0-beta.4.tgz
```

`<profile>` 换成实际的 profile 名，例如 `desktop`。重新打开 Desktop，进入左侧原有的“自动化任务”。Release 附带 `SHA256SUMS.txt`，可用于核对下载文件。

也可以安装固定的 GitHub 标签（仓库已包含 `lib/`，无需安装时编译）：

```sh
dsh plugin --profile <profile> add 'github:Platato-DA/dsh-task-center#v0.1.0-beta.4'
```

DSH 启动时会按 `engines.dsh` 做预检：范围外的插件直接降级为 disabled（插件无声消失，其余功能照常），所以不要把范围外的版本当成能用。运行时插件对未知版本只告警、不拦截。升级必须先 `remove` 再 `add`（已安装的同名包不能原地覆盖），换包后关掉页面重新打开，再跑一次 `npm run doctor -- --profile <profile>` 自检。完整流程见 [升级安全](docs/UPGRADE-SAFETY.md) 与 [使用指南](docs/USAGE.md)。本项目目前通过 GitHub 分发，尚未发布到 npm。

## 多 Agent 编排（0.1.0-beta.3 新增）

把多个 Agent 步骤连成一个有向无环图（DAG）依次执行：上一步的产出自动喂给下一步，支持并行分支、独立模型/权限/超时和可选评审循环。

**功能**：

- DAG 编排：步骤按 `dependsOn` 声明依赖，同级自动并行
- 每步可独立指定：模型、思考强度、权限预设、超时
- 可选评审循环：步骤产出送评审 Agent，含 `PASS` 标记过审（默认 `PASS`），否则带评审意见返工，最多 N 轮
- 占位符 `{{steps.<id>.output}}`/`{{vars.<X>}}`/`{{feedback}}` 在步骤间传数据
- 执行详情：每步状态、轮次、输出、产物文件（可下载）、日志
- 手动触发或定时触发；每步失败可单独重试（连带未完成的下游）
- 预置模板：报告流水线、并行汇总、深度评审

**怎么使用**：

1. 左侧「自动化任务」→ 顶部「编排」页签 → 「编排定义」→「新建编排」（或「模板新建」）
2. 表单或 JSON 模式写步骤：必填 `id`/`name`/`prompt`，可选 `dependsOn`/`model`/`timeoutMinutes`/`permissionPreset`/`review`
3. 运行：点「立即运行」（需填 `vars` 时会先出变量弹窗）
4. 查看：「编排历史」→ 点开一条执行 → 展开步骤看输出/产物/日志；终态步骤可「重试」

**对话工具**：`flow_create` / `flow_update` / `flow_delete` / `flow_list` / `flow_run` / `flow_status` / `flow_cancel` / `flow_retry`，与界面共用校验。

详细设计见 [FLOWS-DESIGN.md](docs/FLOWS-DESIGN.md)。

## 第一个任务

1. 点击“新建任务”或“从模板新建”。
2. 选择模型和工作文件夹，写清提示词与预期产物，例如“读取本目录的 Markdown，生成一份 `summary.md`”。
3. 选择权限和任务时区，设定执行时间。建议先保存为暂停状态，检查配置后再启用。
4. 可用“立即运行”验证一次；调用模型会按你自己的 provider 配置计费。
5. 在“运行记录”查看执行会话、状态、错误和产物。

<details>
<summary>查看实际安装后的新建任务表单</summary>

![新建定时任务表单](docs/screenshots/create-task.png)

表单较长，截图显示的是其主要配置区域。

</details>

对话创建示例：

> 帮我创建一个每天 09:00 的自动执行任务，时区 Asia/Shanghai，整理工作目录里的 Markdown，生成 summary.md。先保存为暂停状态，权限选择 workspace-write。

创建任务会安排将来的模型调用。请明确告诉 Agent 使用 `task_create`；宿主自带的 `schedule_create` 创建的是原生对话提醒。

## 使用边界

- **DSH 运行时才调度**。退出或休眠期间无法准点执行，恢复后按补跑策略处理。
- 模型和权限作用于任务会话；独立目录有助于整理文件，实际访问能力由 DSH 的权限机制决定。
- 取消和超时会记录结果并请求宿主停止，外部 provider 或已启动的命令可能仍需人工检查。
- 超时会在准备返回、会话事件及调度恢复时再次核对截止时间。旧文档所指的运行实际在截止前被重载中断或手动取消，已更正；调查、修复与验证范围见 [超时调查](docs/TIMEOUT-INVESTIGATION.md)。
- 文件产物由目录扫描推断，不等于模型输出质量已获验证。扫描有深度和数量上限。
- 首版的实际安装截图来自 macOS；其他系统的真实 DSH 安装体验仍需反馈。详见 [完整限制](docs/COMPATIBILITY.md)。

## 开发与验证

开发环境：Node.js **22+**、pnpm **9.15.9**。

```sh
git clone https://github.com/Platato-DA/dsh-task-center.git
cd dsh-task-center
corepack enable
pnpm install --frozen-lockfile
pnpm gate
pnpm check:package
```

完整实际计时验证可运行 `pnpm verify:timeout --minutes=20`，需等待约 20 分钟，使用真实执行引擎与受控宿主接口，不调用付费模型。它覆盖准备不返回、模型请求不返回和取消不返回；不能替代真实 provider 的长期验收。

`gate` 包含严格类型检查、引擎/API 回归、构建与客户端加载/组件冒烟检查；本地检查使用模拟宿主，不会运行真实模型。`check:package` 会检查最终安装包的文件清单并从解包后的产物加载宿主入口。CI 在 Linux（Node 22/24）和 macOS（Node 22）执行这些检查，另查预构建文件是否与源码一致及依赖漏洞。

仓库保留预构建的 `lib/`，方便从 GitHub 标签安装；修改源码后需重新构建并一起提交。欢迎阅读 [贡献指南](CONTRIBUTING.md) 和 [架构说明](docs/ARCHITECTURE.md)。

## 反馈与许可

普通问题和建议请提交 [Issues](https://github.com/Platato-DA/dsh-task-center/issues)。报告前移除密钥、个人目录、任务数据库和完整会话；安全漏洞请按 [安全政策](SECURITY.md) 私下反馈。

本项目沿用现有包声明的 **BSD-3-Clause** 许可证，正文见 [LICENSE](LICENSE)。第三方依赖与产品名称说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
