# DSH Task Center：跟随宿主语言的 UI 国际化 Master Prompt

用途：在本项目工作目录中交给 coding Agent 执行。下面代码块是完整提示词；它要求实现与验收，而不是再生成一份泛化建议。

编写依据：本仓库当前源码，以及本机 DSH 0.2.1-rc.5 的已安装语言运行时。源码行号仅是定位线索，执行时以实际文件与宿主契约为准。

当前产品默认值：本轮覆盖中文和英文，直接跟随 DSH，不增加插件独立语言开关；模板标题与说明双语，模板中的任务执行提示词暂保留原内容。英文模板提示词属于可单独确认的产品扩展，不作为本轮 UI 国际化的隐含改动。

---

```text
你正在维护 @dsh-external/dsh-task-center。请在现有项目上完成一轮“跟随 DSH 宿主语言的 UI 国际化”，保留既有调度、运行、提醒和权限行为。目标是交付可运行、可验证的改动，而非示例页面或方案演示。

一、用户目标与本轮边界

核心体验：DSH 显示 English 时，Task Center 的界面也显示英文；DSH 显示中文时，插件显示中文。用户在 DSH 设置中切换语言后，已打开的插件页面随之更新，保留正在编辑的草稿与当前操作状态。

“英文用户”按 DSH 实际生效的 UI locale 判断，不通过聊天内容、模型输出语言、国籍、任务名称或用户时区猜测。

本轮默认：
- 支持 DSH 当前内置的 zh / en；架构允许以后增加字典，暂不额外承诺其他语言。
- 复用宿主的语言设置、检测、持久化和回退链；插件只消费这个结果。
- 模板卡片标题、说明、空白任务默认名称本地化；内置模板实际 task.prompt 暂保持现有内容。界面明确区分“模板说明”和“任务执行指令”，列出中文原始模板提示词这一内容边界。
- 用户保存的名称、prompt、模型标识、工作区名称、文件路径、原始日志、模型输出和历史运行内容原样保留。
- 延续现有 UI 风格与布局，仅做英文长度、可访问性及国际化所需的调整。
- 本轮不执行付费模型任务，不主动安装/热重载插件，不更改 DSH 的全局语言设置，不提交 commit、push 或发布版本。宿主运行时装配和发布由用户单独确认。

如果用户另行确认“新建模板的执行指令也要英文”，仅在创建新草稿时选择对应语言的内置 prompt，并验证两版任务语义等价；已经打开、编辑或保存的任务不随 locale 重写。

二、先建立项目与宿主契约

先检查本会话技能目录及已安装工具，加载与本任务直接匹配的技能。若委派子任务，要求子 Agent 同样先选技能；避免为了使用工具而引入无关流程。

先读取当前仓库的规则、git diff、package.json，以及以下实际实现：
- README.md / README.en.md / docs/ARCHITECTURE.md / docs/COMPATIBILITY.md
- src/client/index.tsx
- src/shared/types.ts
- src/host/time.ts / src/host/templates.ts / src/host/reminders.ts
- src/host/api.ts / src/host/engine.ts
- scripts/build.mjs / scripts/smoke-client.mjs / scripts/check-package.mjs
- .github/workflows/ci.yml

以当前文件为准核对这些已有约束：
- 这是 DSH Task Center 插件，不是 DSH 整体重写；当前项目版本为 0.1.0-beta.2，支持范围锁定 DSH 0.2.1-rc.5。
- React 18 + TypeScript + esbuild；host 是 ESM，client 是 window.__ModuleLoader__ 装配的 CJS bundle。
- 主页面占用原生 main/schedules 的 key、priority -10；原生入口保持单一；旧 task-center key 只负责跳转；插件卸载后原生页面恢复。
- 自动执行任务和原生对话提醒有不同的数据源与生命周期。提醒“已投递”不等于 Agent 任务“执行成功”。
- 仓库包含预构建 lib，交付时源码与 lib 必须一致。

宿主接口的已核实线索：
- 包名：@deepseek-ai/dsh-client-locale。
- 内置 locale id 为 zh 和 en；zh-CN 是宿主 document.lang 的映射，不是另一个插件语言 id。
- ctx.locale 提供 getLocale()/getSnapshot()/subscribe()/register()/bind() 等能力。
- getSnapshot() 的结果包含 active、locales、revision，引用在变化前保持稳定。
- register(namespace, { zh, en }) 返回 disposer，词典应进入插件 effect 生命周期。
- 宿主通过 slots.installLocale 接入共享渲染层。
- 当前已安装 locale client bundle 没有导出 useI18n。不要编造这个 hook 或从不存在的运行时导出中导入。
- 宿主语言设置优先于浏览器检测；默认和词典回退最终指向英文。插件复用宿主判定，不实现一套竞争规则。

本次已核实的位置（相对于 DSH 实现根目录，行号是当前安装版的线索）：
- node_modules/@deepseek-ai/dsh-client-locale/lib/client.js:1135-1264、1387-1434、1491-1568：locale id、snapshot、词典、装配及真实导出。
- node_modules/@deepseek-ai/dsh-client-ui-renderer/lib/client.js:533-609、736-745、1117-1127、1178-1181：t 按 revision 换引用、slot 翻译注入、重渲染及稳定 entry key。
- node_modules/@deepseek-ai/dsh-client-ui-settings-general/lib/client.js:1063-1104：官方 namespace、locale 服务与词典 effect 用法。
- node_modules/@deepseek-ai/dsh-client-ui-settings-general/package.json:32-44：locale provider 的 manifest 装配声明。

进一步核对这些 slots 注册、翻译 props 与重渲染契约，区分静态实现依据与真实浏览器验证。宿主位于 app.asar 时，按工具支持读取已知成员；本地路径枚举失败不代表该包不存在。

阶段完成条件：用简短的变更计划说明语言来源、词典注册、React 更新路径、后端文本处理和测试切入点，随后开始实现。只有会改变产品行为的实质歧义才提问，普通实现选择自行按本提示词收敛。

三、采用原生集成，保持单一语言来源

标准 slot 方案：
1. 客户端运行时依赖加入 locale 服务：export const inject = ['slots', 'locale']；同时在 package.json 的 dsh.client.inject 中保留现有 renderer 并加入 @deepseek-ai/dsh-client-locale provider 包。服务名、装配包名、runtime external 是三种不同声明。
2. 为插件注册独占 namespace，例如 task-center，使用 ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'task-center dictionaries') 管理 disposer，并补足当前手写 ctx 类型所需的精确接口。
3. 现有两个 main 注册添加 locale: NS，TaskCenterPage 与 LegacyRedirect 接收标准 props.t，再通过小型、带类型的本地 React Context 向后代传递。保持 key、priority、uiWorkspace/selectPanel 注入和卸载行为。
4. 保持注册与组件身份稳定。已核实 renderer 订阅 locale revision，并按 revision 为 slot 生成新 t 引用；React entry key 不包含 locale，因此可通过正常重渲染更新 Context，无需另建 DOM observer 或轮询。

区分两个 t：ctx.locale.bind(NS) 原始函数是稳定引用；renderer 提供的 slot props.t 在 revision 改变时换引用。优先消费 slot props.t。仅在采用原始 bind 的自定义订阅路径中，才额外以 getSnapshot()/subscribe() 与 React.useSyncExternalStore 驱动更新。

日期/数字格式化还需要 active locale：随 slot t 更新，在渲染期读取 ctx.locale.getSnapshot().active 并传到本地格式化层；t 本身不是 locale id。避免在只执行一次的 slot inject props 中缓存初始 active 值。Context 或格式化缓存的依赖应反映真实语言变化。

实现要求：
- 使用宿主支持的 flat 字典与稳定语义 key，例如 task.create；以 TypeScript 检查中文/英文 key 与插值参数，处理变量、计数和英文单复数。宿主基础字符串插值不等于自动支持 ICU plural，单复数需要显式实现和测试。
- 保持框架轻量；优先使用宿主字典与原生 Intl，新增依赖需说明现有能力的缺口。
- type-only import 与 runtime import 分开；host 端不依赖浏览器 locale 实例。若导入 SDK 公共类型，在清洁 CI 环境声明可重现的开发依赖与锁文件；不依赖本机安装目录或未声明的全局依赖。
- 复用宿主语言偏好与 html.lang 管理，插件不新增竞争设置。
- locale provider 通过上述装配依赖在页面渲染前就绪；服务缺失要可诊断，不用另建语言系统掩盖依赖错误。
- 未支持语言和缺失词条沿宿主回退链处理；正常中英文路径不应露出翻译 key 或 undefined。

四、翻译完整的“界面”，而非只替换 JSX 中文

先建立受控 UI 文本清单，逐项迁移：
- 页面标题、说明、标签页、来源筛选、状态筛选、搜索框、计数、空态、加载态、连接失败。
- 任务列表、详情、创建/编辑表单、保存与取消、批量操作、二次确认、Toast、校验提示。
- 所有任务状态、运行状态、触发来源、会话模式、补跑策略、重试、超时和权限预设的展示名称。
- 模型/工作区选择器的内置提示、占位文字；保留宿主提供的自定义名称及协议 ID。
- 模板卡片、帮助文案、标题/说明；按已约定边界保留实际任务指令。
- 运行详情、工具列表标题、产物数量、无产物说明、日志区标题、历史字段缺失提示。
- 原生提醒的规则、详情、编辑、投递历史、保留策略、失败状态与旧入口跳转文案。
- title、placeholder、aria-label、按钮辅助文本和所有隐藏在条件分支中的提示。

统一术语。可以参考 Task、Run、Conversation reminder、Scheduled、Catch-up、Waiting for approval；最终与宿主同概念用词保持一致。原生导航标题由宿主管理，保持单一入口。

内容边界：
- 已保存的中文任务在英文 UI 中仍保持中文名称与 prompt；这是用户数据，不是漏翻。
- 文件名、路径、工具名、provider/model ID、cron、IANA time zone 和协议枚举值原样保留。
- 插件内置的“未命名”“未选择”“旧记录未保存”等占位提示属于 UI，应翻译；与真实用户文本分开建模。
- 原始服务报错和历史日志可以展示原文，外层分类标题、操作建议与受控诊断必须可本地化。

五、处理后端来源的中文，保持协议兼容

重点核查：
1. src/host/time.ts 的 describeSchedule() 当前拼接中文，前端直接调用会留下中文摘要。
2. src/host/reminders.ts 的 describeReminder()/toRow() 生成中文 rule，前端直接显示 reminder.rule；现有 ReminderRow 缺少部分结构化 daily/weekly/every 参数。
3. src/host/templates.ts 的 TEMPLATES、默认任务名和描述来自后端。
4. API message、snapshot 错误、legacyIssues、run.error、运行日志与复制任务默认后缀，也可能包含插件生成的中文。

用最小兼容改动打通这些展示链路：
- 调度/提醒优先传递足够的结构化字段，再在客户端格式化；必要时追加 messageKey/params 或语义化诊断元数据。
- 延续旧 rule/message 字段作为兼容与原始详情回退；不批量迁移或改写历史任务、运行、提醒记录。
- 对已知诊断按稳定 code + 细分语义 key + params 映射。invalid_task 这类粗粒度 code 对应多个原因，需保留具体校验原因，而非全部替换成一个泛化错误。
- 对未知 provider/工具错误显示本地化外层说明 + 原始内容；保留可排错的信息。
- Toast、表单校验、连接错误等尽量保存消息描述而非只保存翻译后的字符串，确保切换语言后仍在屏幕上的受控消息更新。
- 原始运行日志保持历史证据属性；新受控日志若增加本地化元数据，继续保留原始文本。
- 避免正则猜测中文、客户端全文替换后端 message、调用在线翻译服务或把 locale 写进调度引擎的全局状态。
- 保持 API 路径、权限判定、GET/写操作约束、提醒更新并发控制和现有工具参数语义。

六、语言与调度语义严格分离

新增或整理仅用于“展示”的日期、时间、星期、时长、数字和字节格式化函数，显式接收 locale 与显示时区。

必须保持：
- 任务的 UTC 时间、IANA time zone、下一次执行时间、DST、补跑、超时、cron 语义完全一致。
- ISO weekday 编号维持 1=周一、7=周日，翻译星期标签不重编号。
- src/host/time.ts 中用于时间计算的固定 Intl 格式，以及前端 toZoneInput()/fromZoneInput()/offsetAt() 的固定格式按算法需要保留。
- datetime-local、ISO 串和排序字段仍用机器格式；展示变化不反向污染表单序列化和存储。
- 核查 shortTime(...).slice(11) 这类依赖固定显示字符串位置的代码。界面采用 locale 格式后，应改成明确的日期/时间格式化函数，避免英文下截取错误。

七、语言切换保持交互状态

切换语言是重渲染，不是重新创建页面或任务。
- 保留未保存草稿、用户已经输入的文本、模型/权限/时区/调度选择。
- 保留当前 tab、搜索、筛选、选中行、打开的详情或确认弹窗。
- 已打开表单与弹窗内的受控 UI 文案即时更新。
- 没有 key={locale} 造成的根组件 remount，也没有 locale effect 重新执行 draftTask() 或重置表单。
- 新建草稿的默认值只在创建时确定；此后视为草稿内容，语言变化不覆盖用户编辑。
- 英文长文本在现有窄屏布局可阅读，按钮不被截断，弹窗和选择器可操作；保留键盘与辅助技术标签。

八、测试和构建必须与真实装配一致

先增加能暴露现有缺陷的测试，再实现对应行为。至少覆盖：
A. 中英文词典 key、插值参数、单复数及缺词回退。
B. zh/en 的调度摘要、六类提醒规则（at/after/every/daily/weekly/cron）、星期与时长；时间计算结果不变。
C. 两种 locale 下的列表、表单、模板展示、运行详情、提醒详情、错误和空态。
D. 宿主 locale 切换后组件更新，同时保留编辑草稿、tab、筛选、弹窗和受控消息。
E. DSH=en 且浏览器=zh 时显示英文；DSH=zh 且浏览器=en 时显示中文。测试针对宿主优先关系，不复制测试整个宿主实现。
F. 中文用户内容、原始日志和输出在英文界面中原样显示；旧数据与未知错误可回退。
G. locale 词典注册与 disposer；原生/插件先后装配、旧入口跳转、卸载恢复原生行为继续通过。
H. 实际 client bundle 的模块依赖可被宿主加载，无第二份 React、重复 locale runtime 或未注册 require。

注意 scripts/smoke-client.mjs 当前使用极简 React/DOM 模拟，只接受特定 require。新增 Context/hook/locale 注入时，按真实契约增强测试 seam，保留原生接管、卸载恢复、权限和提醒回归断言，并补充 locale/effect、slot props.t 与词典生命周期模拟。

如果新增 runtime external，同步核对 scripts/build.mjs 的 external、__ModuleLoader__ 注册、发布依赖及 smoke loader；优先避免非必要 runtime external。纯类型导入不应出现在运行时 require 中。词典应进入现有客户端构建产物，安装预构建包后不依赖 src 或本机 DSH 源码路径。

按仓库现有 gate 与 CI 执行并报告准确结果，通常包括：
- pnpm gate
- pnpm check:package
- pnpm verify:timeout --minutes=0.02（按当前 CI 定义保留适用的回归边界）
- 其他当前 CI 要求的检查，明确哪些已执行、哪些待 CI 环境执行。

更新 lib，核对第二次构建的稳定性与产物差异。CI 中 git diff --exit-code -- lib 用来检查已提交预构建文件与源码一致；本地尚未提交的新实现存在 lib diff 是预期，不应为了清空 diff 回滚正确产物。

真实 DSH 验收：
- 将需要的安装/热重载与宿主语言切换步骤列成用户确认事项；获得确认后验证现有 GUI URL，不另起独立 Vite 页面冒充宿主运行结果。
- 若宿主实际装配尚未执行，本轮仍完成源码、构建、模拟装配与测试；报告“真实宿主验收待执行”，不声称已在安装态通过。
- 验收矩阵至少含：首次打开中文、首次打开英文、zh→en→zh、打开编辑表单时切换、原生提醒与自动任务两个来源、旧入口、卸载恢复。
- 使用真实浏览器工具记录英文页、中文页和切换保留草稿的证据，检查控制台和资源加载错误。截图可用合成数据，不启动付费模型任务。
- 文档区分自动化 smoke、真实宿主 UI 验收与真实 provider 执行，不将其中一项当成另一项。

九、交付清单与完成标准

交付：
1. 已实现功能与改动文件清单，包含语言来源和更新机制。
2. 需要解释的架构选择，尤其是宿主 slot/locale 契约、后端展示元数据和用户内容边界。
3. 测试命令、退出状态、覆盖范围、构建与打包结果。
4. 中英文验收矩阵及截图/记录；未执行项写清具体缺口。
5. 同步 README.md、README.en.md、docs/COMPATIBILITY.md 等受影响说明，撤下已过时的 Chinese-only 表述；保留原有版本、平台和运行可靠性限制。
6. 剩余项与用户决策，例如英文模板执行指令；不将待确认项混入“已完成”。

完成标准：宿主语言决定插件界面；中英文受控 UI 文本完整；切换不损失交互状态；用户数据和调度结果不变；既有接管/卸载/权限/提醒回归通过；源码和预构建产物一致；验证声明与实际证据相符。

现在从核对仓库与宿主 locale/slots 契约开始，按小步可验证的顺序推进到上述交付清单。
```
