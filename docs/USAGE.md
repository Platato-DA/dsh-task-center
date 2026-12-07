# 安装与使用 / Usage

## 版本与安装

实测环境为 DSH **0.2.2-rc.5**（`engines.dsh` 为 `>=0.2.1 <0.4.0`），插件
**0.1.0-beta.4**。首次使用 Desktop 应先启动一次完成初始化，再完全退出。安装前
保留自己的 DSH 配置与任务数据备份。

推荐下载 GitHub Release 的 `.tgz`，在下载目录执行：

```sh
dsh plugin --profile <profile> add ./dsh-external-dsh-task-center-0.1.0-beta.4.tgz
```

也可以安装带预构建产物的固定标签：

```sh
dsh plugin --profile <profile> add 'github:Platato-DA/dsh-task-center#v0.1.0-beta.4'
```

开发者可克隆后构建，再通过绝对路径安装本地目录：

```sh
pnpm install --frozen-lockfile
pnpm gate
dsh plugin --profile <profile> add "$(pwd)"
```

路径安装通常会链接到源码目录。后续构建可能改变下一次加载的插件代码，删除源码目录也会使该安装失效。正式使用建议采用 Release 包。

`<profile>` 换成实际的 profile 名，例如 `desktop` 或 `web`；首版的实际安装截图与既有宿主验收来自 macOS Desktop，其他环境请参阅 [兼容范围](COMPATIBILITY.md)。

## 升级与卸载

升级是换一代代码，不是覆盖一个文件。顺序固定为 **remove → add**：已安装的同名包
再 `add` 一次会被 `already-installed` 拒绝。先备份数据，再换包：

```sh
# 1. 备份任务、运行记录与编排定义
cp -R "$HOME/.dsh/storages/dsh-task-center" \
      "$HOME/dsh-task-center-backup-$(date +%Y%m%d-%H%M%S)"

# 2. 完全退出 DSH，然后换包
dsh plugin --profile <profile> list
dsh plugin --profile <profile> remove @dsh-external/dsh-task-center
dsh plugin --profile <profile> add ./dsh-external-dsh-task-center-0.1.0-beta.4.tgz

# 3. 启动后在仓库目录做一次只读自检
npm run doctor -- --profile <profile>
```

**升级后必须关掉「自动化任务」页面重新打开**（或在页面上点「刷新页面」/重新加载）。
客户端包按 release 缓存，旧标签页会继续跑旧的 `client.js`；宿主已经是新的，
页面却还是旧的，就会显示「界面缓存与宿主不是同一个版本」。刷新即可，不需要重装。

不要手改 profile 的 `cordis.patch.yml` 的 `insert`：装包只走 CLI。包自带的
`cordis.patch.yml` 是正常的 bundle 声明；会出问题的是 profile 目录里手工追加的条目。
如果页面顶部出现黄色条，说明这次没有进入完整启动（安全模式只挂管理界面、不调度），
原因和「恢复完整启动」按钮都在条上。

不要卸载原生 `@deepseek-ai/dsh-client-ui-schedule`；本插件依靠其原有侧栏入口。
完整的原因、救援步骤与失败面说明见 [升级安全](UPGRADE-SAFETY.md)。

卸载后重新打开 DSH，自动化任务页恢复为原生页面。插件任务、历史记录与产物留在磁盘上，不会被卸载命令主动清理。删除任务也不会删除产物与历史记录。

## 新建任务

- **模型**：可选 provider/model 与模型公布的思考强度。新建时选择默认模型会固化创建时的选择；运行配置只作用于任务会话。
- **工作目录**：宿主登记的工作区、自定义绝对路径或任务独立目录。绑定工作区消失会明确失败，需在编辑器里重新选择。
- **会话模式**：独立模式每次新建；持续模式复用该任务的专属会话。更换模型或目录可能需要新会话。
- **权限**：选择 DSH 的原生预设。完全权限须在表单中人工确认，对话工具不能直接把权限设为完全权限。旧任务可能显示“旧组合”，应在编辑中确认。
- **附件**：每行一个绝对路径，仅将路径写进提示词，不会复制或上传文件。
- **状态**：先暂停保存可避免未来自动触发；“立即运行”仍然可以手动执行暂停任务。

提示词应给出输入范围、产物文件名、格式以及完成条件。模板提供 AI 新闻 HTML 日报、工作文件夹周报和空白任务；新闻模板依赖宿主有可用的检索工具。

## 调度

| 规则 | 输入 |
| --- | --- |
| 单次 | 日期与时间 |
| 固定间隔 | 分钟数，以创建时间为锚点 |
| 每天 | `HH:mm` |
| 每周 | 星期与 `HH:mm` |
| Cron | 五字段 `分 时 日 月 周`，最小一分钟 |

时区保存为 IANA 名称，如 `Asia/Shanghai` 或 `America/New_York`。DST 春季缺失时刻跳过；秋季重复时刻取较早一次。Cron 支持 `@daily` 等常用别名，暂不支持秒字段、`L/W/#` 或月份名。

错过时可选择补跑最近一次或跳过。补跑不逐次重放所有历史计划。同一任务串行，全局并发默认 2。失败/超时可按次数重试，默认 1 次，退避为 60 秒乘尝试次数。重试可能重复外部副作用，请让任务自行保持幂等。

## 结果与数据

默认数据根为 `$DSH_HOME/storages/dsh-task-center/`，`DSH_HOME` 未设置时使用 `~/.dsh/`。

| 位置 | 内容 |
| --- | --- |
| `state.json` | 任务定义与运行记录，JSON 原子写入 |
| `workspaces/<taskId>/` | 默认的任务工作目录 |
| `tasks/<taskId>/` | 未指定工作目录任务的跨次数据 |
| `<工作目录>/.dsh-task-center/<taskId>/` | 指定工作目录任务的跨次数据 |
| `<工作目录>` | 实际产物 |

运行记录展示真实 `turn/end` 状态，但不会评价内容质量。产物按运行开始后的文件修改时间扫描，深度默认 3，最多 500 个文件，忽略点目录、符号链接及常见构建目录。其他程序同期改动的文件也可能被收录。

beta.2 起，运行详情保存并显示本次实际的超时设置和截止时间。期限在开始执行时固定，包含准备会话、模型和权限所花的时间；编辑任务不会追溯改变已经开始的运行。期限之后才到达的完成事件按超时处理，避免定时器晚回调时误记成功。持续会话在超时或取消后会改用新会话，隔离旧运行迟到的事件。旧历史没有这两个新字段时会显示“旧记录未保存”。

状态文件损坏时会保留 `.corrupt-*` 文件（超过 64 MB 则是 `.oversize-*`）；记录部分不合法时先保留 `.invalid-*.bak` 备份，再加载可识别记录。旧格式迁移另写 `.pre-workspace-*.bak`。若文件来自更新版本的插件，原文件原位保留、本次只读且不启动调度，不会覆盖。各后缀的含义与处置见 [升级安全](UPGRADE-SAFETY.md#状态文件的几种后缀)。备份包含私人提示词与路径，请不要上传到 issue。

## 宿主配置与诊断

默认值：`maxConcurrentRuns: 2`、`runHistory: 300`、`defaultTimeoutMinutes: 20`、`graceSeconds: 90`、`diagnostics: false`。可在 DSH 的插件配置层覆盖该插件行的 `config`。修改前遵循宿主的配置说明并备份；无需修改全局模型。

管理界面使用同源 `POST /dsh-task-center/api`，只读状态可用 `GET .../api?op=state`；探针为 `GET /dsh-task-center/ping`。端口来自宿主，不应硬编码。

`debug`、`graph`、`tools`、`session.permission`、`tick`、`verify.chat` 仅在
`diagnostics: true` 时可用。`tools` 可以创建会话，`tick` 可以触发计划，
`verify.chat` 会真实调用模型、可能收费并创建任务。请在隔离测试环境中明确需要时才启用。

## 常见问题

- **看不到入口或有重复页注册错误**：确认宿主在支持范围内（实测版本 0.2.2-rc.5）、原生侧栏插件仍启用、重启后刷新了界面。本插件用 `main/schedules` 的 `priority: -10`，保留原生注册。
- **页面 503**：缺少宿主信任检查能力时接口拒绝访问；不要绕过校验，确认宿主版本和服务加载情况。
- **任务失败**：打开运行详情，再进入执行会话查错误。模型被移除、工作区消失或权限服务不可用均会明确失败。
- **一直等待审批**：所选原生权限要求人工审批。无人应答最终会超时；请检查任务需要的操作与权限，勿默认改成完全权限。
- **HTML 预览部分内容不可用**：预览禁止脚本及外部资源，允许内联样式与部分内嵌资源，以保护宿主来源。
- **退出后没准点运行**：插件没有后台守护服务，DSH 退出或系统休眠期间不执行。

故障报告请包含插件/DSH/系统版本、任务规则、时区、会话模式及脱敏错误。安全问题见 [SECURITY.md](../SECURITY.md)。
