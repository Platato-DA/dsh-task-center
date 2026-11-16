# UI 国际化验证记录 / UI i18n verification

本轮改动让插件界面跟随 DSH 的界面语言（`zh` / `en`）。本文只记录**实际执行过**的检查、
命令退出状态和证据，以及仍未执行、需要维护者确认真实宿主安装后才能完成的部分。

## 1. 语言来源与更新路径

| 环节 | 实现 | 依据 |
| --- | --- | --- |
| 语言来源 | 宿主 `locale` 服务（`getSnapshot().active`） | 插件不读 `navigator`、不读聊天语言、不读任务名或时区 |
| 运行时依赖 | `export const inject = ['slots', 'locale']` | 与 `ctx.slots` 同级注入，服务缺失时给出可诊断日志 |
| 装配声明 | `package.json` → `dsh.client.inject` 增加 `@deepseek-ai/dsh-client-locale` | 这是**装配包名**，与 `inject` 里的**服务名** `locale` 不同 |
| 词典 | `ctx.effect(() => ctx.locale.register('task-center', { zh, en }), 'task-center dictionaries')` | disposer 进入插件 effect 生命周期，卸载即撤出 |
| 下发 | 两个 `main` 注册都带 `locale: 'task-center'`，组件拿宿主 `props.t` | 宿主渲染层按 revision 换 `t` 引用并重渲染 outlet，entry key 不含 locale |
| 后代传递 | 小型带类型的 React Context（`t` + `active`） | 不使用 `ctx.locale.bind` 自建订阅；仅格式化需要 `active` |
| 格式化 | `src/shared/i18n.ts` 显式接收 `locale` / 时区 | 展示层与算法层分离，`time.ts` 的固定 Intl 格式未改 |

用户可见文本全部走扁平语义 key（332 个），中英词典 key 与 `{param}` 占位符一一对应。
单复数由 `Intl.PluralRules` 显式实现（宿主词典只做 `{name}` 插值，不提供 plural）。

## 2. 用户数据边界

原样显示、永不翻译：任务名称与提示词、模型标识、工作区名称、文件路径、cron 表达式、
IANA 时区、工具名、provider/model id、运行输出、执行日志、历史状态字段。
插件自带占位文本（`未命名提醒`、`旧记录未保存`、`未选择预设`）属于受控 UI，已本地化。

模板卡片：标题与说明按语言显示，卡片同时列出中文原始任务指令，界面上明确区分
“模板说明”和“到点后真正执行的指令”。内置 `task.prompt` 本轮保持中文原文。

## 3. 自动化检查（已执行）

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `tsc -p <临时工程> --noEmit`（见第 5 节说明） | 退出码 0 |
| 引擎 / API / i18n | `node scripts/test.mjs` | 引擎通过；API `44 通过，0 失败`；i18n `765 checks passed, 0 failed`；退出码 0 |
| 构建 | `node scripts/build.mjs` | `✓ lib/impl.js + lib/index.js`、`✓ lib/client.js` |
| 产物稳定性 | 连续两次构建后 `shasum -a 256 lib/*.js` | 三个文件哈希一致（`client.js bdcf52bd…`、`impl.js fddb55fc…`、`index.js 6b14ad5f…`） |
| 客户端装配冒烟 | `node scripts/smoke-client.mjs` | 88 项断言全通过，输出“客户端冒烟测试通过”，退出码 0 |
| 打包 | `node scripts/check-package.mjs`（隔离目录，见第 5 节） | `Package verified: dsh-external-dsh-task-center-0.1.0-beta.2.tgz (11 files, 158518 bytes)` |
| 超时墙钟回归 | `node scripts/verify-timeout.mjs --minutes=0.02` | 退出码 0，运行记录 `status: timeout`、`durationMs: 1203`、`listenersAfterDispose: 0` |

冒烟覆盖（摘录）：`inject` 含 `locale`；两个入口都带 `locale: 'task-center'`；词典经单个
`ctx.effect`（标签 `task-center dictionaries`）注册并可被卸载撤出；缺 locale 服务时仍注册
入口且日志含 `dsh-client-locale`；原生优先/插件优先两种装配顺序、卸载后原生页恢复、旧
`task-center` key 消失；中文页（标题、页签、计数、提醒规则、`暂停（原生不支持）`、日期
`2026年10月31日 09:00`）；英文页（`Automation tasks`、`Search names or prompts (both kinds)`、
`Rule: Daily · 09:00 (America/New_York)`、`Next: Oct 31, 2026, 09:00 AM`）且用户数据仍为中文；
切到英文再切回中文时草稿名、搜索词、弹窗与表单标题均保留，弹窗仍是同一个 `role="dialog"`；
模板选择器在英文下显示 `Daily AI news HTML brief` 与 `Task instruction (stored text, not translated)`，
其下是中文原文 `生成今天的「AI 新闻 HTML 日报」`；运行详情在英文下显示 `Run details ·`、`Status`、`Artifacts (…)`、`Execution log` 与本地化字段名，
日志正文仍是原文，切回中文后同一个弹窗继续打开并恢复中文标题。宿主优先关系另有两条断言：沙箱 `navigator.language`
在中文断言里设为 `en-US`、在英文断言里设为 `zh-CN`，渲染结果始终跟随宿主 locale；同时静态检查
构建产物中不出现 `navigator.language(s)`（插件不实现竞争规则）。

i18n 单元测试覆盖：词典 key 对齐与占位符对齐、`one/other` 复数、`formatDateTime/Time/Date/
Weekday/WeekdayList/Duration/Bytes`、`describeScheduleText`（once/interval/daily/weekly/cron/
未设置）、`describeReminderText`（at/after/every/daily/weekly/cron 无 descriptor 回退）、
`describeError` 的 key→code→原文回退层级、`copySuffix`、`normalizeLocale` 前缀匹配，
以及 `nextOccurrence` 在切换 locale 前后返回同一时间戳（调度结果不受语言影响）。

## 4. 真实宿主验收矩阵（待执行，需维护者确认）

以下步骤会安装/热重载插件并改动会话中的页面，属于用户单独确认范围，本轮未执行：

1. 构建 tgz 并安装到 DSH Desktop 0.2.1-rc.5（或热重载已注入的同版本包）。
2. 在 DSH 设置里切换界面语言，再回到“自动化任务”页。

| # | 场景 | 期望 | 证据 |
| --- | --- | --- | --- |
| A | 首次打开，DSH=zh | 全中文界面，无 key / undefined | 待截图 |
| B | 首次打开，DSH=en | 全英文界面，用户中文任务名/提示词保持原文 | 待截图 |
| C | zh → en → zh 往返 | 界面文案切换，计数、列表、筛选保持 | 待截图 |
| D | 打开编辑表单时切换 | 草稿、时区、调度选择、下拉项保留；标题与按钮即时切换 | 待录屏/截图 |
| E | 原生提醒来源 | 规则按结构化字段格式化（两种语言），投递历史与保留策略本地化 | 待截图 |
| F | 自动执行任务来源 | 状态、触发来源、运行详情、日志表头本地化；日志正文原文 | 待截图 |
| G | 旧 `task-center` 入口 | 跳到原生入口并显示新的本地化提示 | 待截图 |
| H | 卸载插件 | 原生页面恢复，词典撤出，无残留侧栏入口 | 待截图 |
| I | 浏览器语言与 DSH 相反 | 以 DSH 设置为准（DSH=en + 浏览器 zh → 英文） | 待截图 |

## 5. 本地环境的替代措施（如实记录）

工作区位于 iCloud 同步的 Desktop，`node_modules` 与部分历史产物被标记为 `dataless`；
本机不允许 `brctl download`，读取这些文件会永久阻塞。因此：

- **类型检查**：用临时工程 `/tmp/tsenv`（`typescript@5.9.3` + 对应 `@types`）扩展仓库
  `tsconfig.json`，`include` 指向同一份 `src/**` 与 `tests/*.ts`。这是同一份源码与同一套
  类型定义，替换的只是无法读取的 `node_modules`。
- **`check:package`**：仓库根的 `npm pack` 会遍历体积巨大且部分不可读的 `node_modules`
  并停止响应（已确认不是 npm 缓存权限问题：指定可写缓存后仍在同一处阻塞）。改为在隔离目录
  中放入 `files` 声明的全部文件与 `scripts/check-package.mjs`，执行同一脚本，得到同样的
  文件清单、清单断言与宿主入口导入结果。
- **`verify:timeout` 与 `smoke`**：均在仓库内直接执行成功，未做替代。

CI（Linux）上 `pnpm typecheck` / `pnpm check:package` 应正常执行；本地替代只针对上述
iCloud 投毒文件，不改变被验证的源码或产物。

## 6. 未执行 / 未声称

- 未安装、未热重载插件，未改动 DSH 全局语言设置，未运行付费模型任务。
- 未提交 commit、未 push、未发布版本；`lib/` 已按源码重建，但仓库中尚无提交，
  因此 `git diff --exit-code -- lib` 在本地会显示预期差异。
- 未做独立无障碍审计；英文长度只通过代码检查与冒烟文本断言覆盖，未做真实浏览器窄屏测量。
- 真实宿主截图（第 4 节）待维护者确认安装步骤后补齐。
