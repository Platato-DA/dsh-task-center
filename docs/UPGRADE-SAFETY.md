# 升级安全 / Upgrade safety

**一句话结论**：从 `0.1.0-beta.4` 起，升级的风险面被收敛到三个明确、可操作的结果：**可观测、可自愈、可回滚**。挂载整体抛错会降级成「只挂管理界面」，连续两次启动失败会进安全模式，坏数据会被隔离并尽量修复，构建原子落位，页面与宿主协议不一致时会明说——不再只剩「App 打不开」和「插件不见了」两种哑结果。

本文面向两类读者：正在升级本插件的用户，以及以后要改这块代码的维护者。文中所有路径都以 `$DSH_HOME` 为根；未设置 `DSH_HOME` 时就是 `~/.dsh/`。

## 为什么以前一更新就崩

「崩」在用户眼里是同一件事，实际至少有三种：App 起不来、插件不见了、页面空白。它们的根因不同，处理方式也不同。

### 1. 同一个 id 被装配了两次

- **症状**：更新后 App 打不开，日志里有 `entry <id> is not contained in root` 一类加载错误；把插件删掉就恢复。
- **原因**：profile 的 `package.json` 里，`dsh.profile.bundles` 决定装配哪些包；`cordis.patch.yml` 的 `- insert:` 列表可以**额外**插入 entry。同一个 id 同时出现在两处，就变成两个 parent 下的同名 entry，loader 拒绝该层。`insert` 本身不去重（实现就是 `config.push(...)`）。最常见的形态是：CLI 把包写进了 `bundles`，而早先手工加在 patch 里的 `insert` 还在。
- **现在怎么防**：装包只走 `dsh plugin` CLI，不手改 profile 的 patch。`npm run doctor` 把这种双装配报成 P0，`--fix` 只删本插件的那条 `insert`，保留 `bundles` 声明（那是 CLI 的权威写法）。

### 2. patch 里同一个 id 写了两条

- **症状**：插件「自己消失了」，或者文件里明明写着启用，实际却是禁用。
- **原因**：同一 id 在 patch 里出现多条时，只有最后一条生效。前面一条 `disabled: false`、末尾又一条 `disabled: true`，结果就是禁用；读文件的人很容易以为它是启用的。
- **现在怎么防**：doctor 把重复条目报成 P0（`duplicate-entries`）。`--fix` 保留最后一条（loader 本来就只认这条）、删掉其余，改之前把 patch 备份成 `cordis.patch.yml.bak-doctor-<时间戳>`。

### 3. `engines.dsh` 不满足，被启动预检静默 disabled

- **症状**：升级 DSH 之后插件不见了，profile 其余部分正常，App 也没崩。
- **原因**：版本范围不满足时，启动预检只把该插件降级为 disabled，stderr 打一行 `disabling profile plugin <id>`，没有弹窗。用户看到的是「升级后插件消失」，不是崩溃。
- **现在怎么防**：范围放宽到 `>=0.2.1 <0.4.0`；运行时只做 `dshVerdict()` 告警，不拦截加载；`check:package` 在打包时强制校验「下界不高于已验证版本、上界覆盖下一个 minor」，防止再被一次普通的 patch 升级挡住。

### 4. 异步错误变成 unhandled rejection，宿主 fail-loud 退出

- **症状**：App 直接退出——不是页面报错，是进程没了。
- **原因**：DSH 对 unhandled rejection 有自己的 fail-loud 钩子（`process.exit(1)`）。插件里任何一个没被接住的 `finish` / `onTimeout` / `execute` 都会走到那里，宿主为了不带着未知状态继续跑，选择直接退出。
- **现在怎么防**：这三处改成永不 reject 的 wrapper，错误记为一次运行失败或一条日志；`apply()` 整体 try/catch，失败只降级、不向外抛。

### 5. 宿主不向插件暴露版本，插件做不了版本门禁

- **症状**：想做「检测到不兼容就不加载」，结果要么误伤用户，要么什么都检测不到。
- **原因**：DSH 0.2.2-rc.5 没有把版本暴露给插件（没有 `app` 服务，也没有 `DSH_VERSION`），只有能力可以探测。
- **现在怎么防**：`inject` 只声明挂载离不开的三个服务：`webServer`、`sessionController`、`tools`；`approval`、`permissionPresets`、`connection` 改为运行时 `ctx.get` 探测。**声明了但宿主没有的服务会让整个 fiber 停在 PENDING，`apply()` 永远不执行**——这比报错更糟，因为插件是无声消失的。版本只用于提示，不用于拦截。

### 另外：数据文件也曾是崩溃源

旧版的 `state.json` 只要有一个 `null`、一处半截写入，`load()` 就可能抛；抛在 `apply()` 里就是一次挂载失败，而失败的 fiber 可能带倒整个 profile。这一版把 `load()` 做成 total 的（见下文），所以「数据坏了」不再等于「起不来」。

## 正确的升级流程

升级不是「覆盖一个文件」，而是「换掉一代代码」。已安装的同名包再 `add` 一次会被 `already-installed` 拒绝，所以顺序固定为 **remove → add**：

```sh
# 0. 先备份。任务、运行记录、编排定义都在这个目录里
cp -R "$HOME/.dsh/storages/dsh-task-center" \
      "$HOME/dsh-task-center-backup-$(date +%Y%m%d-%H%M%S)"

# 1. 完全退出 DSH（Desktop 与 web 宿主都要退出），然后换包
dsh plugin --profile <profile> list
dsh plugin --profile <profile> remove @dsh-external/dsh-task-center
dsh plugin --profile <profile> add ./dsh-external-dsh-task-center-0.1.0-beta.4.tgz

# 2. 启动 DSH，打开「自动化任务」页面
# 3. 在仓库目录跑一次只读自检（不启动 DSH、不调用模型、不改任何东西）
npm run doctor -- --profile <profile>
```

几条容易踩的规则：

- **装包只走 CLI，不要手改 profile 的 `cordis.patch.yml` 的 `insert`。** 包里自带的 `cordis.patch.yml` 是正常的 bundle 声明，不需要动；有问题的是 profile 目录下手工追加的 `insert` 条目。
- **升级后必须关掉页面重开**（或点页面上的「刷新页面」/重新加载）。浏览器按 release 缓存客户端包，旧标签页会继续跑旧的 `client.js`，与新的宿主对不上；页面会显示「界面缓存与宿主不是同一个版本」，刷新即可，不用重装。
- **不要用「再 `add` 一次」来升级**。被拒绝不是故障，是保护：避免同 id 两条装配。
- 数据目录不随卸载删除；`remove` 不会清任务、历史或产物。

## 出事了怎么救

### 第一步：只读诊断

```sh
npm run doctor -- --profile desktop   # desktop 只是例子，换成你的 profile
```

doctor 只读地看四类东西，按 P0 / P1 / INFO 输出，有 P0 时退出码为 1：

| 类别 | 看什么 | 对应的「症状」 |
| --- | --- | --- |
| assembly | `bundles` 与 patch `insert` 是否双装配、同 id 是否多条 | App 打不开、插件消失 |
| engines | 宿主版本是否落在 `engines.dsh` 内 | 升级后插件被静默 disabled |
| artifacts | `lib/` 是否与 `package.json`、`build-manifest.json` 对得上 | 跑的不是你以为的那份代码 |
| data | `state.json` 与 `boot.json` 的健康度、遗留的隔离文件 | 打开是空的、反复进安全模式 |

`--json` 输出机器可读结果，`--home` 指定非默认的 `DSH_HOME`。诊断不会启动宿主，也不会调用模型。

### 第二步：去重 patch（会先备份）

```sh
npm run doctor -- --profile <profile> --fix
```

`--fix` 只做一件事：删掉本插件重复的 patch 条目（双装配里的 `insert`、同 id 的多余条目），写回前备份为 `cordis.patch.yml.bak-doctor-<时间戳>`。它不改数据文件、不改 `engines.dsh`、不重新构建产物。改完重启 DSH 生效。

### 第三步：安全模式

连续两次启动没有走完，插件会进入安全模式：只挂管理接口和启动台账，**不启动调度与编排，也不注册对话工具**（一个能收任务却永远不会执行的工具，比没有工具更糟）。页面顶部会出现黄色条，写明上次失败的原因，并给一个「恢复完整启动」按钮；按钮调用 `boot.reset`，成功即恢复调度，失败会把原因显示在条上，不会假装已恢复。

安全模式超过 6 小时后，下一次启动会自动按正常模式重试，避免一次偶发失败把插件永久锁在只读状态。

如果你确认环境已经修好、想立刻重来，可以删掉台账让插件重新计数：

```sh
rm "$HOME/.dsh/storages/dsh-task-center/boot.json"   # 插件会重建它
```

代价是：如果真正的故障还在，下一次启动会再走一遍同样的失败路径（仍然被 `apply()` 的 catch 接住）。

### 状态文件的几种后缀

| 文件 | 谁写的 | 含义 | 怎么处置 |
| --- | --- | --- | --- |
| `state.json.corrupt-<ts>` | 加载时隔离 | 不是合法 JSON、读不出来，或顶层不是对象；本次以空状态启动 | 任务还在这个文件里。想找回：退出 DSH，修好 JSON 后改名回 `state.json` |
| `state.json.oversize-<ts>` | 加载时隔离 | 超过 64 MB，已不被当作状态文件 | 同上；先确认文件里是不是混进了别的内容 |
| `state.json.invalid-<ts>.bak` | 加载时复制 | 本次加载跳过了无法识别的记录；这是**加载前**那份文件的副本，原文件仍是当前状态文件 | 需要找回被跳过的记录时再打开它，不要直接覆盖回去 |
| `state.json.bak` | 首次读取状态文件时保留 | 第一次读到的那份原文，已存在就不覆盖，所以它记录的是最早一次读取的内容 | 需要整体回退到升级前那份状态时，退出 DSH 后复制回 `state.json` |
| `state.json.pre-workspace-*.bak` | 旧版迁移 | 早期版本改工作目录字段时留下的备份（历史遗留） | 一般不用管 |

还有一种**没有后缀**的情况：状态文件版本高于本插件（降级安装）。此时原文件**原位保留、一个字节都不改**，`flush()` 直接拒绝写入，并且本次按**安全模式**启动（不调度、不注册对话工具），避免在不可写的状态上继续产出。宿主日志（前缀 `[task-center]`）会说明原因，doctor 会报 `state-future`。正确处理是把插件升回同一代；点「恢复完整启动」虽然能启动调度，但状态仍不可写，运行结果不会落盘，不建议这样用。

页面上的「状态文件已修复」一类细节目前只写进宿主日志（前缀 `[task-center]`）和这些文件本身；doctor 会把目录里的隔离/备份文件列出来。

## 三条失败面

升级后用户能看到的异常，都被收敛到三个明确的界面，而不是白屏：

| 现象 | 页面表现 | 处理 |
| --- | --- | --- |
| 页面协议与宿主协议不一致（旧标签页跑旧客户端包） | 「界面缓存与宿主不是同一个版本」，显示 page/host 两个协议号，附「刷新页面」「复制诊断信息」 | 刷新或关掉页面重开；刷新后仍不一致就重启 DSH |
| 某个组件渲染时抛异常 | 局部「这个面板渲染失败了」卡片，带错误与堆栈，附「重新渲染」「刷新页面」「复制错误」 | 先重新渲染；反复出现就把复制的错误贴进 issue。任务与运行记录仍在磁盘上，没有丢 |
| 连续两次启动没走完 | 顶部黄色条「安全模式：调度未启动」，写明上次失败原因，附「恢复完整启动」 | 先按原因修环境（多半是 patch 装配或数据文件），再点恢复；详情见日志与 `boot.json` |

传输层还有两个小保护：单次请求 20 秒超时；宿主返回 HTML 或非 JSON（典型是刚更新完、路由还没接上）会识别为 `protocol_mismatch`，而不是含糊的「网络错误」。轮询改为自调度的 `setTimeout`，请求在途时跳过下一次，宿主离线时退避到 10 秒，重启期间不会堆起一串失败请求。

## `boot.json` 字段

位置：`$DSH_HOME/storages/dsh-task-center/boot.json`。它只记录「启动是否走完」，不参与任务数据；损坏时会被隔离成 `boot.json.corrupt-<ts>` 并按首次启动处理。

| 字段 | 含义 |
| --- | --- |
| `streak` | 连续失败的次数：上一次挂载没走到 ready（`pending` 残留）或本次已捕获的启动失败都会 +1；挂载完成时归零，达到 2 进入安全模式 |
| `safeMode` | 是否处于安全模式（只挂接口与台账，不调度、不注册对话工具） |
| `lastFailure` | 上一次失败的文本（截断到 500 字符），黄色条显示的就是它 |
| `lastReadyVersion` | 上一次成功挂载时的插件版本；与当前版本不同即视为刚升级，日志会提示 |
| `pending` | 挂载进行中的标记。启动后仍是 `true`，说明上一次挂载中途死了——这是崩溃检测的依据 |
| `attempts` | 累计挂载次数，仅供诊断 |
| `safeModeAt` | 进入安全模式的时间；超过 6 小时后的下一次启动会自动按正常模式重试 |

## 维护者不变量

改动这块代码时，下面几条不要破坏：

1. `apply()` 永不向外抛；降级路径本身也不能抛。
2. `inject` 只放挂载离不开的服务；可选能力一律 `ctx.get` 探测。新增 inject 之前先问：宿主没有它时，fiber 会不会停在 PENDING。
3. `store.load()` 永不抛；`flush()` 返回 boolean；未来版本的文件只读、不覆盖。
4. 构建先写 `lib/.stage`，校验后再 `renameSync`；`lib/index.js` 只 import 一次实现文件，revision 用内容哈希，不用时间戳。
5. 载荷形状变了就升 `PROTOCOL`；旧页面必须能识别出不匹配并提示刷新，而不是渲染 `undefined`。
6. `gate` 保持为 `typecheck && test && test:upgrade && build && smoke && check:package`。`check:package` 会校验 `engines.dsh` 的宽度和 `build-manifest.json` 与源码常量一致。
7. 面向用户的升级说明里，只写「remove → add → 关页面重开 → doctor」，不要建议手改 profile patch。
