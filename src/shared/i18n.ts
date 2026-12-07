/**
 * Locale-aware presentation layer for the Task Center UI.
 *
 * Pure data + pure functions: no React, no DSH import, no browser globals beyond
 * `Intl`. The Host supplies the active locale (`ctx.locale`) and the registered
 * dictionaries; this module turns a locale + time zone into display strings.
 *
 * Two rules keep the rest of the plugin honest:
 *  1. The dictionary is the only place UI copy lives. A flat namespace with
 *     semantic keys, and `en` is typed against `zh`, so a missing English or
 *     Chinese key is a compile error rather than an `undefined` on screen.
 *  2. The Host dictionary performs `{name}` interpolation only — it has no
 *     plural rules — so counts go through `plural()` with `Intl.PluralRules`.
 */

import type { ReminderRow, RunStatus, RunTrigger, ScheduleSpec } from './types.ts'

export type LocaleId = 'zh' | 'en'
export const LOCALE_IDS: readonly LocaleId[] = ['zh', 'en']

export type MessageParams = Record<string, string | number>

/** The translation signature shared by the Host's `t` and this module's. */
export type Translate = (key: string, params?: MessageParams) => string

/* ------------------------------------------------------------- dictionaries */

const zh = {
  'app.title': '自动化任务',
  'app.subtitle':
    '自动执行任务到点真正跑起来并落盘产物；对话提醒由原生 schedule 服务投递回原会话。当前时区 {zone}',
  'app.connecting': '正在连接…',
  'boot.upgraded': '插件已更新到 {version}（之前 {previous}）',
  'boot.safeTitle': '安全模式：调度未启动',
  'boot.safeBody': '上次启动没有走完，为避免反复崩溃，本次只挂载了管理界面。原因：{detail}',
  'boot.safeUnknown': '未记录到具体错误',
  'boot.resume': '恢复完整启动',
  'boot.resuming': '正在恢复…',
  'boot.resumed': '调度与编排已恢复',
  'boot.repaired': '状态文件已从旧版本修复：{detail}',
  'boot.future': '状态文件来自更高版本的插件，已原样保留，本次不写入：{detail}',
  'boot.dshWarning': '{detail}',
  'compat.title': '界面缓存与宿主不是同一个版本',
  'compat.body': '页面协议 {found}，宿主协议 {expected}。刷新页面即可加载新界面；如果刷新后仍是这样，请重启 DSH。',
  'compat.reload': '刷新页面',
  'compat.copy': '复制诊断信息',
  'compat.copied': '已复制',
  'crash.title': '这个面板渲染失败了',
  'crash.body': '任务与运行记录仍保存在宿主磁盘上，没有丢失。错误信息：{message}',
  'crash.retry': '重新渲染',
  'crash.reload': '刷新页面',
  'crash.copy': '复制错误',
  'crash.copied': '已复制',
  'nav.tasks': '任务',
  'nav.flows': '编排',
  'nav.runs': '运行记录',

  'action.newFromTemplate': '从模板新建',
  'action.newTask': '＋ 新建任务',
  'action.retry': '重试',
  'action.cancel': '取消',
  'action.close': '关闭',
  'action.save': '保存',
  'action.saveRun': '保存并立即运行',
  'action.saving': '保存中…',
  'action.edit': '编辑',
  'action.duplicate': '复制',
  'action.delete': '删除',
  'action.confirmDelete': '确认删除',
  'action.runNow': '立即运行',
  'action.viewRuns': '查看记录',
  'action.details': '详情',
  'action.stop': '停止',
  'action.rerun': '重跑',
  'action.clearFinished': '清空已结束记录',
  'action.open': '打开',
  'action.openSession': '打开会话',
  'action.pickFolder': '选择其他文件夹…',
  'action.clearSelection': '取消选择',

  'filter.source': '来源',
  'filter.sourceAll': '全部',
  'filter.sourceAuto': '自动执行',
  'filter.sourceReminder': '对话提醒',
  'filter.status': '状态',
  'filter.statusAll': '全部',
  'filter.statusRunning': '运行中',
  'filter.statusPaused': '已暂停/已结束',
  'filter.searchPlaceholder': '搜索名称或提示词（两类都搜）',
  'filter.allStatuses': '全部状态',
  'filter.allTriggers': '全部触发方式',
  'filter.allTasks': '全部任务',

  'reminder.bannerUnavailable': '{message}（自动任务仍可正常使用）',

  'list.emptyNoTasks': '还没有任务。可以新建自动任务，或让对话里的 Agent 帮你创建。',
  'list.emptyNoMatch': '没有符合筛选条件的任务。',
  'list.emptyHint':
    '自动任务会在设定时间用你指定的模型、在指定文件夹里真正执行并留下产物；对话提醒只把消息投递回原会话。',
  'list.selected.one': '已选 {count} 项',
  'list.selected.other': '已选 {count} 项',
  'list.processing': '处理中…',
  'list.joinSeparator': '；',
  'list.detailSeparator': '：',
  'list.bulkEnable': '批量启用',
  'list.bulkPause': '批量暂停',
  'list.bulkDelete': '批量删除',
  'list.bulkDeleteConfirm.one': '删除 {count} 个任务？历史记录会保留',
  'list.bulkDeleteConfirm.other': '删除 {count} 个任务？历史记录会保留',
  'list.bulkDeleting': '删除中…',
  'list.bulkConfirmDelete': '确认批量删除',

  'toast.bulkEnabled.one': '已批量启用 {count} 个任务',
  'toast.bulkEnabled.other': '已批量启用 {count} 个任务',
  'toast.bulkPaused.one': '已批量暂停 {count} 个任务',
  'toast.bulkPaused.other': '已批量暂停 {count} 个任务',
  'toast.bulkDeleted.one': '已批量删除 {count} 个任务',
  'toast.bulkDeleted.other': '已批量删除 {count} 个任务',
  'toast.queued': '已加入运行队列',
  'toast.duplicated': '已复制任务',
  'toast.deleted': '已删除任务',
  'toast.reminderDeleted': '已删除提醒',
  'toast.remindersDeleted.one': '已删除 {count} 条提醒',
  'toast.remindersDeleted.other': '已删除 {count} 条提醒',
  'toast.remindersPartial': '删除 {done} 条，失败 {failed} 条：{detail}',
  'toast.reminderGone': '{id}：已不在列表里',
  'toast.retried': '已重新提交',
  'toast.stopRequested': '已请求停止',
  'toast.runsCleared': '已清空运行记录',
  'toast.savedTask': '已保存「{name}」',
  'toast.savedTaskNext': '已保存「{name}」，下次 {time}（{zone}）',
  'toast.savedAndStarted': '已保存并开始运行（运行 {run}，状态 {status}）',

  'reminder.selection.one':
    '已选 {count} 条对话提醒 · 原生提醒不支持批量启用/暂停，删除会逐条执行并汇报结果',
  'reminder.selection.other':
    '已选 {count} 条对话提醒 · 原生提醒不支持批量启用/暂停，删除会逐条执行并汇报结果',
  'reminder.bulkDelete': '批量删除提醒 {count}',
  'reminder.bulkDeleteConfirm.one': '删除 {count} 条提醒？',
  'reminder.bulkDeleteConfirm.other': '删除 {count} 条提醒？',

  'card.enabled': '已启用',
  'card.paused': '已暂停',
  'card.persistent': '持续会话',
  'card.modelDefault': '模型：未固化（跟随宿主默认）',
  'card.model': '模型：{model}',
  'card.workspace': '工作区 {id}',
  'card.workspaceUnregistered': '{path}（未登记）',
  'card.taskDir': '任务独立目录',
  'card.rule': '规则：{rule}',
  'card.next': '下次：{value}',
  'card.folder': '文件夹：{value}',
  'card.needsConfirm': '需要确认：{issues}',
  'card.missedPolicy': '漏跑策略：{value}',
  'card.timeout': '超时：{minutes} 分钟',
  'card.retries': '重试：{count} 次',
  'card.validity': '有效期：{value}',
  'card.validityForever': '长期',
  'card.validityPaused': '已暂停',
  'card.lastError': '上次异常：{message}',
  'card.overdue': '计划时间已过，等待调度循环处理',
  'card.deleteConfirm': '删除任务（保留历史记录）？',
  'card.pauseTitle': '点击暂停',
  'card.enableTitle': '点击启用',

  'schedule.onceUnset': '单次执行（时间未设置）',
  'schedule.once': '单次 {time}（{zone}）',
  'schedule.every': '每 {interval}执行一次',
  'schedule.intervalDays.one': '{count} 天',
  'schedule.intervalDays.other': '{count} 天',
  'schedule.intervalHours.one': '{count} 小时',
  'schedule.intervalHours.other': '{count} 小时',
  'schedule.intervalMinutes.one': '{count} 分钟',
  'schedule.intervalMinutes.other': '{count} 分钟',
  'schedule.daily': '每天 {time}（{zone}）',
  'schedule.weekly': '每周 {weekdays} {time}（{zone}）',
  'schedule.cron': 'Cron {expression}（{zone}）',
  'schedule.unset': '未设置',

  'status.queued': '排队中',
  'status.running': '运行中',
  'status.waiting-approval': '等待审批',
  'status.succeeded': '成功',
  'status.failed': '失败',
  'status.cancelled': '已取消',
  'status.timeout': '超时',

  'trigger.schedule': '定时',
  'trigger.catchup': '补跑',
  'trigger.manual': '手动',
  'trigger.retry': '重试',
  'trigger.flow': '编排步骤',

  'session.independent': '独立会话',
  'session.persistent': '持续会话',
  'session.independentCreate': '独立会话（每次新建）',
  'session.persistentReuse': '持续会话（复用专属会话）',

  'preset.read-only': '仅可查看',
  'preset.workspace-write': '工作区内修改',
  'preset.danger-full-access': '完全权限',
  'preset.legacy': '旧组合（沙箱 {sandbox} / 审批 {approval}）',
  'preset.unknown': '这个预设已经不在宿主目录里，请重新选择',

  'runs.empty': '还没有运行记录。',
  'runs.attempt': '第 {attempt} 次',
  'runs.artifacts': '产物 {count}：{names}',
  'runs.artifactsMore': ' …',

  'run.title': '运行详情 · {name}',
  'run.field.status': '状态',
  'run.field.trigger': '触发方式',
  'run.field.scheduled': '计划时间',
  'run.field.started': '开始时间',
  'run.field.ended': '结束时间',
  'run.field.duration': '耗时',
  'run.field.timeout': '超时设置',
  'run.field.timeoutPending': '—（尚未开始）',
  'run.field.timeoutLegacy': '—（旧记录未保存）',
  'run.field.timeoutMinutes': '{count} 分钟',
  'run.field.deadline': '截止时间',
  'run.field.sessionMode': '会话模式',
  'run.field.model': '实际模型',
  'run.field.permission': '权限预设',
  'run.legacyPermission': '旧组合',
  'run.field.session': '执行会话',
  'run.section.error': '错误',
  'run.section.artifacts': '产物（{count}）',
  'run.artifactsEmpty': '本次运行没有在工作文件夹里写入文件。',
  'run.section.tools': '调用的工具（{count}）',
  'run.section.output': '输出',
  'run.section.log': '执行日志',
  'run.errorCode': '（{code}）',

  'form.newTitle': '新建定时任务',
  'form.editTitle': '编辑定时任务',
  'form.name': '任务名称',
  'form.namePlaceholder': '例如：AI 新闻 HTML 日报',
  'form.prompt': '任务提示词',
  'form.promptPlaceholder': '到点后要真正执行的指令。写清楚要产出的文件与格式。',
  'form.model': '模型',
  'form.modelDefault': '跟随默认模型',
  'form.workspace': '工作文件夹',
  'form.workspaceTaskDir': '任务独立目录（插件自动创建）',
  'form.workspaceCustom': '自定义路径（未登记为宿主工作区）',
  'form.workspacePathPlaceholder': '绝对路径',
  'form.workspaceHintWorkspace':
    '会按宿主登记的工作区解析真实路径；工作区改名或移动后按宿主最新路径执行，被删除时会明确报错，不会悄悄换目录。',
  'form.workspaceHintCustom':
    '这是一条原始路径，没有登记为宿主工作区：目录被移走时任务会直接失败，不会自动改用其它目录。',
  'form.workspaceHintTaskDir': '插件会在自己的数据目录下为本任务建一个独立文件夹，产物只写在这里。',
  'form.workspaceCurrent': '当前：{path}',
  'form.reasoning': '思考档位（{model} 支持）',
  'form.reasoningDefault': '跟随模型默认',
  'form.reasoningSuffix': '（默认）',
  'form.sessionMode': '会话模式',
  'form.timeZone': '任务时区',
  'form.schedule': '调度配置',
  'form.repeat': '重复方式',
  'form.timeOrExpr': '时间 / 表达式',
  'form.intervalPlaceholder': '间隔分钟数',
  'form.weekdays': '每周哪几天',
  'form.validity': '有效期',
  'form.forever': '长期有效',
  'form.window': '指定期限',
  'form.missed': '错过时的处理',
  'form.catchup': '开机后补跑最近一次',
  'form.skip': '直接跳过',
  'form.startAt': '开始于',
  'form.endAt': '结束于',
  'form.retries': '失败重试',
  'form.timeout': '运行超时（分钟）',
  'form.status': '状态',
  'form.enabled': '启用',
  'form.paused': '暂停',
  'form.permissions': '权限（宿主原生三档）',
  'form.permissionPreset': '权限预设',
  'form.permissionNone': '（未选择预设 · 当前沿用旧组合）',
  'form.permissionHint':
    '预设只应用到本任务的会话，不改动其它会话或宿主默认权限。当前：{value}',
  'form.fullAccessTitle': '确认启用完全权限？',
  'form.fullAccessBody':
    '该任务会在无人值守的情况下拥有完全文件与命令权限，没有任何审批拦截。原生界面对这一档同样要求确认。',
  'form.fullAccessAccept': '我已了解风险，并愿意继续',
  'form.attachments':
    '参考附件（每行一个绝对路径；这是写进提示词的文件引用，不是聊天里的原生附件）',
  'form.noPicker': '当前宿主没有目录选择器，请直接填写绝对路径',
  'form.noPath': '宿主没有返回目录路径，请直接填写绝对路径',
  'form.saveFailed': '保存失败：{message}',
  'form.startedFail': '已保存「{name}」，但启动失败：{message}',

  'reminder.badge': '对话提醒',
  'reminder.statusActive': '投递中',
  'reminder.statusInactive': '已结束',
  'reminder.overdue': '已过触发时间，等待投递',
  'reminder.rule': '规则：{rule}',
  'reminder.next': '下次：{time}{zone}',
  'reminder.deliverTo': '投递到会话：',
  'reminder.unknownSession': '（未知会话）',
  'reminder.note':
    '原生提醒只负责把消息投递回原会话，不产生执行记录与产物；「已投递」不等于「已执行」。',
  'reminder.openHistory': '投递记录 / 编辑',
  'reminder.pauseDisabled': '暂停（原生不支持）',
  'reminder.pauseTitle': '原生提醒没有启用/暂停状态，暂停请删除提醒或改用自动执行任务',
  'reminder.deleteConfirm': '删除这条提醒？已排队的消息不会撤回',
  'reminder.detailTitle': '提醒：{title}',
  'reminder.detailNote':
    '这是 DSH 原生会话提醒，由原生 schedule 服务投递。它没有执行记录：下面的记录只说明消息在何时投递给哪个会话。',
  'reminder.name': '名称',
  'reminder.content': '内容',
  'reminder.triggerRule': '触发规则',
  'reminder.type': '类型',
  'reminder.typeDaily': '每天',
  'reminder.typeWeekly': '每周',
  'reminder.typeCron': 'Cron',
  'reminder.typeEvery': '固定间隔',
  'reminder.typeAt': '单次',
  'reminder.intervalSeconds': '间隔（秒）',
  'reminder.cronExpr': 'Cron 表达式',
  'reminder.time': '时间',
  'reminder.weekday': '星期',
  'reminder.timeZone': '时区',
  'reminder.saveNameContent': '只保存名称与内容',
  'reminder.saveWithRule': '保存并修改触发规则',
  'reminder.history': '投递记录',
  'reminder.historyLoading': '正在读取投递记录…',
  'reminder.historyEmpty': '还没有投递记录。',
  'reminder.delivered': '已投递 · {time}',
  'reminder.historyScheduled': '计划时间 {scheduled} · 消息 {id}',
  'reminder.historyPruned': '更早的记录已被保留策略清理',
  'reminder.historyRetention': '（保留 {days} 天 / {records} 条）',
  'reminder.savedWithRule': '已保存提醒名称、内容与触发规则',
  'reminder.savedNameContent': '已保存提醒名称与内容',
  'reminder.unnamed': '（未命名提醒）',
  'reminder.ruleOnce': '单次 {time}',
  'reminder.ruleAfter.one': '一次性 · 创建后 {count} 秒',
  'reminder.ruleAfter.other': '一次性 · 创建后 {count} 秒',
  'reminder.ruleEvery': '每 {interval}',
  'reminder.ruleUnknown': '未知规则',

  'template.pickerTitle': '从模板新建',
  'template.note': '模板说明（不是任务执行指令；任务执行指令由模板自带的提示词决定）',
  'template.command': '任务执行指令（原文，不随界面语言改变）',
  'template.aiNews.name': 'AI 新闻 HTML 日报',
  'template.aiNews.description':
    '每天在任务时区的固定时间检索 AI 新闻，生成带日期、摘要、来源链接的 HTML 日报文件。',
  'template.weekly.name': '工作文件夹周报',
  'template.weekly.description': '每周固定时间扫描指定文件夹的近期改动，生成一份 Markdown 周报。',
  'template.blank.name': '空白任务',
  'template.blank.description': '从零填写提示词与调度规则。',
  'template.blank.taskName': '新任务',

  'legacy.redirect': '自动化任务已并入原生「自动化任务」入口',

  'legacyIssue.permission_pair_unknown':
    '权限组合（沙箱 {sandbox} / 审批 {approval}）不对应任何宿主预设，请重新选择',
  'legacyIssue.workspace_unregistered': '工作文件夹是原始路径 {path}，未登记为宿主工作区',
  'legacyIssue.model_unpinned': '模型未固化（老任务，运行时跟随宿主默认模型）',

  'unit.hour.one': '1 小时',
  'unit.hour.other': '{count} 小时',
  'unit.minute.one': '1 分钟',
  'unit.minute.other': '{count} 分钟',
  'unit.second.one': '1 秒',
  'unit.second.other': '{count} 秒',
  'duration.ms': '{count} 毫秒',
  'duration.seconds': '{count} 秒',
  'duration.minutes': '{count} 分',
  'duration.minutesSeconds': '{minutes} 分 {seconds} 秒',

  'error.localeMissing': '宿主没有提供 locale 服务（@deepseek-ai/dsh-client-locale），任务中心暂时无法显示界面。',
  'error.localeMissingHint': '请确认插件清单 dsh.client.inject 里包含该 provider 包。',
  'error.network': '无法连接任务中心：{message}',
  'error.stateFailed': '读取任务中心状态失败。',
  'error.invalidTask': '任务校验没有通过：{message}',
  'error.taskNotFound': '任务不存在',
  'error.taskDeleted': '任务已被删除，无法重跑',
  'error.taskBusy': '该任务正在运行',
  'error.runNotFound': '运行记录不存在',
  'error.runNotActive': '该运行已结束',
  'error.sessionUnavailable': '无法创建会话',
  'error.diagnosticsDisabled': '诊断接口默认关闭；仅在明确需要时启用 diagnostics 配置',
  'error.methodNotAllowed': '{op} 只能通过 POST 调用',
  'error.unsupportedMediaType': '请求体必须是 application/json',
  'error.badJson': '请求体不是合法 JSON',
  'error.unknownOp': '未知操作 {op}',
  'error.internal': '接口异常：{message}',
  'error.timeout': '接口等待超时：{message}',
  'error.protocolMismatch': '界面与宿主版本不一致，请刷新页面或重启 DSH：{message}',
  'error.bootUnavailable': '本次挂载没有启动台账，无法切换启动模式',
  'error.bootResumeFailed': '恢复完整启动失败：{message}',
  'error.graphUnavailable': '读取会话图失败：{message}',
  'error.toolsUnavailable': '读取工具列表失败：{message}',
  'error.sessionPermissionFailed': '读取会话权限失败：{message}',
  'error.reminderHistoryFailed': '读取投递记录失败：{message}',
  'error.reminderUpdateFailed': '修改提醒失败：{message}',
  'error.reminderDeleteFailed': '删除提醒失败：{message}',
  'error.reminderDeleteUnavailable': '宿主没有 schedule.delete，无法删除原生提醒',
  'error.reminderDeleteUnexpected': '宿主 schedule.delete 返回了意外结果',
  'error.invalidFlow': '编排校验没有通过：{message}',
  'error.flowNotFound': '编排不存在',
  'error.flowBusy': '该编排正在运行，等待本次结束后才能再次启动',
  'error.flowRunNotFound': '编排运行记录不存在',
  'error.flowRunNotActive': '这次编排执行已结束',
  'error.stepNotRetryable': '该步骤现在不能重试',
  'error.stepNotFound': '找不到这个步骤',
  'error.flowsUnavailable': '此构建未包含编排引擎',
  'error.workspaceCreateFailed': '创建工作目录失败',

  'flow.viewDefs': '编排定义（{count}）',
  'flow.viewHistory': '编排历史（{count}）',
  'flow.searchPlaceholder': '搜索编排名称或描述…',
  'flow.filterAllFlows': '全部编排',
  'flow.newFromTemplate': '模板新建',
  'flow.newFlow': '新建编排',
  'flow.emptyTitle': '还没有编排',
  'flow.emptyNoMatch': '没有匹配的编排',
  'flow.emptyHint': '把多步工作拆给多个 Agent：前一步的产出自动传给后一步，评审不过就打回重做。',
  'flow.runningNow.one': '{count} 个编排正在运行',
  'flow.runningNow.other': '{count} 个编排正在运行',
  'flow.stepCount': '{count} 个步骤',
  'flow.hasReview': '含评审',
  'flow.manualOnly': '仅手动触发',
  'flow.manualOnlyHint': '不设调度，只从这里或工具手动运行',
  'flow.actionLatest': '最新运行',
  'flow.actionHistory': '运行历史',
  'flow.historyEmpty': '还没有编排运行记录',
  'flow.templateTitle': '从模板新建编排',
  'flow.templateNote': '模板只是起点：复制后可以自由改步骤、依赖、模型与调度。',
  'flow.templateSteps': '{count} 步：{names}',
  'flow.draftName': '新编排',
  'flow.formNew': '新建编排',
  'flow.formEdit': '编辑编排',
  'flow.namePlaceholder': '例如：调研→撰写→评审→发布',
  'flow.description': '描述',
  'flow.descriptionPlaceholder': '一句话说明这条流水线做什么（可选）',
  'flow.stepsTitle': '步骤（{count}）',
  'flow.stepsHint': '按依赖自动并行；没有依赖的步骤同时开跑。',
  'flow.stepAdd': '添加步骤',
  'flow.stepRemove': '删除步骤',
  'flow.stepNamePlaceholder': '步骤名（可选）',
  'flow.stepDeps': '依赖：',
  'flow.stepEntry': '入口步骤',
  'flow.stepPromptPlaceholder': '这一步让 Agent 做什么？可用 {{steps.xxx.output}}、{{steps.xxx.files}} 引用上游产出，{{feedback}} 引用评审意见。',
  'flow.stepOnFailHint': '本步失败后：stop 停掉整编排，continue 继续可继续的步骤',
  'flow.onFailStop': '失败即停',
  'flow.onFailContinue': '失败继续',
  'flow.stepTimeout': '超时（分钟）',
  'flow.stepPermission': '权限',
  'flow.stepPermissionInherit': '继承编排默认',
  'flow.reviewEnable': '加评审步骤（不过就打回重做）',
  'flow.reviewPromptPlaceholder': '评审标准：告诉评审 Agent 看什么、什么叫通过。输出包含标记词即通过。',
  'flow.reviewMarker': '通过标记',
  'flow.reviewRounds': '最多轮数',
  'flow.reviewBadge': '评审最多 {rounds} 轮',
  'flow.scheduleEnable': '调度运行（不勾 = 仅手动）',
  'flow.permission': '默认权限预设',
  'flow.permissionDefault': '使用宿主默认权限',
  'flow.defaultTimeout': '默认超时（分钟）',
  'flow.varsTitle': '变量',
  'flow.varsHint': '在步骤提示词里用 {{vars.键}} 引用；运行时还可临时覆盖。',
  'flow.varKeyPlaceholder': '键',
  'flow.varValuePlaceholder': '值',
  'flow.varRemove': '删除变量',
  'flow.varAdd': '添加变量',
  'flow.runVarsTitle': '运行「{name}」',
  'flow.runVarsHint': '这次运行使用的变量值；留空步骤提示里的 {{vars.xxx}} 原样保留。修改只影响本次。',
  'flow.runTitle': '编排运行：{name}',
  'flow.runProgress': '进度',
  'flow.runProgressValue': '{done}/{total} 步完成',
  'flow.runSteps': '步骤执行',
  'flow.stepExpand': '展开',
  'flow.stepCollapse': '收起',
    'flow.modeForm': '表单',
  'flow.modeJson': 'JSON',
  'flow.modeHint': '表单适合小白；JSON 模式可直接粘贴整个编排定义。',
  'flow.jsonInvalid': 'JSON 解析失败：{message}',
  'flow.jsonDiscardConfirm': 'JSON 里有未保存的改动，切回表单将丢弃这些改动。继续？',
  'flow.confirmClearRuns': '将清空全部已结束的编排执行记录。',
  'flow.stepRetrying': '重试中…',
  'flow.varsMissing': '以下变量还没有值：{names}',
  'flow.template.report-pipeline.name': '定时研究报告流水线',
  'flow.template.report-pipeline.description': '调研 → 分析 → 成稿：三步串行，成稿后由评审把关质量。',
  'flow.template.report-pipeline.step.research': '调研',
  'flow.template.report-pipeline.step.analyze': '分析',
  'flow.template.report-pipeline.step.draft': '成稿',
  'flow.template.parallel-summit.name': '多视角并行会诊',
  'flow.template.parallel-summit.description': '三个专家视角并行独立作答，最后综合成一版结论。',
  'flow.template.parallel-summit.step.optimist': '机会视角',
  'flow.template.parallel-summit.step.skeptic': '风险视角',
  'flow.template.parallel-summit.step.pragmatist': '落地视角',
  'flow.template.parallel-summit.step.synthesize': '综合',
  'flow.template.deep-dive-review.name': '写作 + 对抗评审',
  'flow.template.deep-dive-review.description': '初稿 → 评审 → 修订闭环：评审不通过自动带意见返工，最多 3 轮。',
  'flow.template.deep-dive-review.step.draft': '初稿',
  'flow.template.deep-dive-review.step.revise': '修订',
  'flow.stepArtifacts': '{count} 个产出',
  'flow.stepRuns': '关联运行',
  'flow.round': '第 {round} 轮',
  'flow.reviewCount': '评审 {count} 次',
  'flow.verdictPass': '通过',
  'flow.verdictFail': '未过',
  'flow.runStatus.running': '运行中',
  'flow.runStatus.succeeded': '已完成',
  'flow.runStatus.failed': '失败',
  'flow.runStatus.cancelled': '已取消',
  'flow.runStatus.interrupted': '已中断',
  'flow.stepStatus.pending': '等待',
  'flow.stepStatus.launched': '执行中',
  'flow.stepStatus.reviewing': '评审中',
  'flow.stepStatus.succeeded': '完成',
  'flow.stepStatus.failed': '失败',
  'flow.stepStatus.skipped': '跳过',
  'flow.stepStatus.cancelled': '已取消',
  'toast.savedFlow': '已保存编排「{name}」',
  'toast.flowQueued': '编排「{name}」已启动',
  'run.field.flow': '所属编排',
  'run.field.flowLine': '步骤 {step} · {role}',
  'run.field.flowRoleStep': '执行',
  'run.field.flowRoleReview': '评审',
  'run.field.flowOpen': '查看编排运行',
  'error.reminderServiceMissing': '宿主没有 schedule 服务，原生提醒不可用',
  'error.reminderCatalogMissing': '宿主 schedule 服务没有 catalog 方法，无法读取原生提醒',
  'error.reminderReadFailed': '读取原生提醒失败：{message}',
  'error.reminderHistoryUnavailable': '宿主没有 schedule.history，无法读取投递记录',
  'error.reminderHistoryUnexpected': '宿主 schedule.history 返回了意外结果',
  'error.reminderGone': '提醒已不存在（可能已被删除）',
  'error.reminderCursorMissing': '投递游标不存在',
  'error.reminderUpdateUnavailable': '宿主没有 schedule.update，无法修改原生提醒',
  'error.reminderUpdateUnexpected': '宿主 schedule.update 返回了意外结果',
  'error.reminderEnded': '提醒已经结束，无法修改',
  'error.reminderConflict': '提醒刚刚被改动过，请刷新后再试',
  'error.reminderTimingAt': '单次提醒需要 at',
  'error.reminderTimingEvery': '固定间隔需要 every_seconds',
  'error.reminderTimingDaily': '每天提醒需要 daily',
  'error.reminderTimingWeekly': '每周提醒需要 weekly',
  'error.reminderTimingCron': 'Cron 提醒需要 cron 表达式',
  'error.reminderTimingUnknown': '未知的提醒规则类型：{kind}',

  'runError.interrupted': '宿主在执行过程中退出或插件被重载，本次运行未完成',
  'runError.cancelled_in_queue': '排队中被取消',
  'runError.cancelled': '已手动停止（未收到轮次结束事件）',
  'runError.prompt_failed': '发起会话失败：{message}',
  'runError.workspace_unavailable': '工作文件夹不可用：{message}',
  'runError.timeout': '运行超过时限，已取消',

  'copySuffix': '（副本）',
} as const

export type MessageKey = keyof typeof zh

const en: Record<MessageKey, string> = {
  'app.title': 'Automation tasks',
  'app.subtitle':
    'Scheduled tasks really run on time and write artifacts to disk; conversation reminders are delivered back into their own session by the native schedule service. Display time zone: {zone}',
  'app.connecting': 'Connecting…',
  'boot.upgraded': 'Plugin updated to {version} (previously {previous})',
  'boot.safeTitle': 'Safe mode: scheduler stopped',
  'boot.safeBody':
    'The previous start did not finish, so this one mounts the interface only to avoid a crash loop. Reason: {detail}',
  'boot.safeUnknown': 'No failure was recorded',
  'boot.resume': 'Resume full start',
  'boot.resuming': 'Resuming…',
  'boot.resumed': 'Scheduler and orchestration resumed',
  'boot.repaired': 'State file repaired from an older version: {detail}',
  'boot.future': 'The state file comes from a newer plugin version and is kept untouched: {detail}',
  'boot.dshWarning': '{detail}',
  'compat.title': 'The cached interface and the Host are different versions',
  'compat.body':
    'Page protocol {found}, Host protocol {expected}. Reload the page to load the new interface; if it stays like this, restart DSH.',
  'compat.reload': 'Reload page',
  'compat.copy': 'Copy diagnostics',
  'compat.copied': 'Copied',
  'crash.title': 'This panel failed to render',
  'crash.body': 'Tasks and run records are still on the Host disk and were not lost. Error: {message}',
  'crash.retry': 'Render again',
  'crash.reload': 'Reload page',
  'crash.copy': 'Copy error',
  'crash.copied': 'Copied',
  'nav.tasks': 'Tasks',
  'nav.flows': 'Flows',
  'nav.runs': 'Runs',

  'action.newFromTemplate': 'New from template',
  'action.newTask': '+ New task',
  'action.retry': 'Retry',
  'action.cancel': 'Cancel',
  'action.close': 'Close',
  'action.save': 'Save',
  'action.saveRun': 'Save and run now',
  'action.saving': 'Saving…',
  'action.edit': 'Edit',
  'action.duplicate': 'Duplicate',
  'action.delete': 'Delete',
  'action.confirmDelete': 'Confirm delete',
  'action.runNow': 'Run now',
  'action.viewRuns': 'View runs',
  'action.details': 'Details',
  'action.stop': 'Stop',
  'action.rerun': 'Run again',
  'action.clearFinished': 'Clear finished runs',
  'action.open': 'Open',
  'action.openSession': 'Open session',
  'action.pickFolder': 'Choose another folder…',
  'action.clearSelection': 'Clear selection',

  'filter.source': 'Source',
  'filter.sourceAll': 'All',
  'filter.sourceAuto': 'Scheduled',
  'filter.sourceReminder': 'Conversation reminders',
  'filter.status': 'Status',
  'filter.statusAll': 'All',
  'filter.statusRunning': 'Active',
  'filter.statusPaused': 'Paused / ended',
  'filter.searchPlaceholder': 'Search names or prompts (both kinds)',
  'filter.allStatuses': 'All statuses',
  'filter.allTriggers': 'All triggers',
  'filter.allTasks': 'All tasks',

  'reminder.bannerUnavailable': '{message} (automation tasks keep working)',

  'list.emptyNoTasks': 'No tasks yet. Create one, or ask the Agent in a chat to create it for you.',
  'list.emptyNoMatch': 'No task matches the current filters.',
  'list.emptyHint':
    'Scheduled tasks really run at the configured time, with your chosen model, inside the chosen folder, and leave artifacts behind; conversation reminders only deliver a message back into their session.',
  'list.selected.one': '{count} selected',
  'list.selected.other': '{count} selected',
  'list.processing': 'Working…',
  'list.joinSeparator': '; ',
  'list.detailSeparator': ': ',
  'list.bulkEnable': 'Enable selected',
  'list.bulkPause': 'Pause selected',
  'list.bulkDelete': 'Delete selected',
  'list.bulkDeleteConfirm.one': 'Delete {count} task? Run history is kept',
  'list.bulkDeleteConfirm.other': 'Delete {count} tasks? Run history is kept',
  'list.bulkDeleting': 'Deleting…',
  'list.bulkConfirmDelete': 'Confirm bulk delete',

  'toast.bulkEnabled.one': 'Enabled {count} task',
  'toast.bulkEnabled.other': 'Enabled {count} tasks',
  'toast.bulkPaused.one': 'Paused {count} task',
  'toast.bulkPaused.other': 'Paused {count} tasks',
  'toast.bulkDeleted.one': 'Deleted {count} task',
  'toast.bulkDeleted.other': 'Deleted {count} tasks',
  'toast.queued': 'Run queued',
  'toast.duplicated': 'Task duplicated',
  'toast.deleted': 'Task deleted',
  'toast.reminderDeleted': 'Reminder deleted',
  'toast.remindersDeleted.one': 'Deleted {count} reminder',
  'toast.remindersDeleted.other': 'Deleted {count} reminders',
  'toast.remindersPartial': 'Deleted {done}, {failed} failed: {detail}',
  'toast.reminderGone': '{id}: no longer in the list',
  'toast.retried': 'Run resubmitted',
  'toast.stopRequested': 'Stop requested',
  'toast.runsCleared': 'Run history cleared',
  'toast.savedTask': 'Saved “{name}”',
  'toast.savedTaskNext': 'Saved “{name}”, next run {time} ({zone})',
  'toast.savedAndStarted': 'Saved and started (run {run}, status {status})',

  'reminder.selection.one':
    '{count} conversation reminder selected · native reminders cannot be enabled or paused in bulk; deletion runs one by one and reports each result',
  'reminder.selection.other':
    '{count} conversation reminders selected · native reminders cannot be enabled or paused in bulk; deletion runs one by one and reports each result',
  'reminder.bulkDelete': 'Delete {count} reminders',
  'reminder.bulkDeleteConfirm.one': 'Delete {count} reminder?',
  'reminder.bulkDeleteConfirm.other': 'Delete {count} reminders?',

  'card.enabled': 'Enabled',
  'card.paused': 'Paused',
  'card.persistent': 'Persistent session',
  'card.modelDefault': 'Model: not pinned (follows the Host default)',
  'card.model': 'Model: {model}',
  'card.workspace': 'Workspace {id}',
  'card.workspaceUnregistered': '{path} (unregistered)',
  'card.taskDir': 'Task folder',
  'card.rule': 'Rule: {rule}',
  'card.next': 'Next: {value}',
  'card.folder': 'Folder: {value}',
  'card.needsConfirm': 'Needs review: {issues}',
  'card.missedPolicy': 'Missed while off: {value}',
  'card.timeout': 'Timeout: {minutes} min',
  'card.retries': 'Retries: {count}',
  'card.validity': 'Active window: {value}',
  'card.validityForever': 'always',
  'card.validityPaused': 'paused',
  'card.lastError': 'Last error: {message}',
  'card.overdue': 'Scheduled time has passed; waiting for the scheduler loop',
  'card.deleteConfirm': 'Delete this task (run history is kept)?',
  'card.pauseTitle': 'Click to pause',
  'card.enableTitle': 'Click to enable',

  'schedule.onceUnset': 'Once (time not set)',
  'schedule.once': 'Once · {time} ({zone})',
  'schedule.every': 'Every {interval}',
  'schedule.intervalDays.one': '{count} day',
  'schedule.intervalDays.other': '{count} days',
  'schedule.intervalHours.one': '{count} hour',
  'schedule.intervalHours.other': '{count} hours',
  'schedule.intervalMinutes.one': '{count} minute',
  'schedule.intervalMinutes.other': '{count} minutes',
  'schedule.daily': 'Daily · {time} ({zone})',
  'schedule.weekly': 'Weekly · {weekdays} {time} ({zone})',
  'schedule.cron': 'Cron {expression} ({zone})',
  'schedule.unset': 'Not set',

  'status.queued': 'Queued',
  'status.running': 'Running',
  'status.waiting-approval': 'Waiting for approval',
  'status.succeeded': 'Succeeded',
  'status.failed': 'Failed',
  'status.cancelled': 'Cancelled',
  'status.timeout': 'Timed out',

  'trigger.schedule': 'Scheduled',
  'trigger.catchup': 'Catch-up',
  'trigger.manual': 'Manual',
  'trigger.retry': 'Retry',
  'trigger.flow': 'Flow step',

  'session.independent': 'Independent session',
  'session.persistent': 'Persistent session',
  'session.independentCreate': 'Independent session (new each run)',
  'session.persistentReuse': 'Persistent session (reuse one dedicated session)',

  'preset.read-only': 'Read-only',
  'preset.workspace-write': 'Workspace writes',
  'preset.danger-full-access': 'Full access',
  'preset.legacy': 'Legacy pair (sandbox {sandbox} / approval {approval})',
  'preset.unknown': 'This preset is no longer in the Host catalog; choose again',

  'runs.empty': 'No runs yet.',
  'runs.attempt': 'Attempt {attempt}',
  'runs.artifacts': 'Artifacts ({count}): {names}',
  'runs.artifactsMore': ' …',

  'run.title': 'Run details · {name}',
  'run.field.status': 'Status',
  'run.field.trigger': 'Trigger',
  'run.field.scheduled': 'Scheduled for',
  'run.field.started': 'Started',
  'run.field.ended': 'Ended',
  'run.field.duration': 'Duration',
  'run.field.timeout': 'Timeout',
  'run.field.timeoutPending': '— (not started yet)',
  'run.field.timeoutLegacy': '— (not recorded in this older run)',
  'run.field.timeoutMinutes': '{count} min',
  'run.field.deadline': 'Deadline',
  'run.field.sessionMode': 'Session mode',
  'run.field.model': 'Model used',
  'run.field.permission': 'Permission preset',
  'run.legacyPermission': 'Legacy pair',
  'run.field.session': 'Run session',
  'run.section.error': 'Error',
  'run.section.artifacts': 'Artifacts ({count})',
  'run.artifactsEmpty': 'This run wrote no files into the working folder.',
  'run.section.tools': 'Tools called ({count})',
  'run.section.output': 'Output',
  'run.section.log': 'Execution log',
  'run.errorCode': ' ({code})',

  'form.newTitle': 'New scheduled task',
  'form.editTitle': 'Edit scheduled task',
  'form.name': 'Task name',
  'form.namePlaceholder': 'e.g. Daily AI news HTML brief',
  'form.prompt': 'Task prompt',
  'form.promptPlaceholder':
    'The instruction that really runs on schedule. State the files and formats it must produce.',
  'form.model': 'Model',
  'form.modelDefault': 'Follow the default model',
  'form.workspace': 'Working folder',
  'form.workspaceTaskDir': 'Task folder (created by the plugin)',
  'form.workspaceCustom': 'Custom path (not a registered Host workspace)',
  'form.workspacePathPlaceholder': 'Absolute path',
  'form.workspaceHintWorkspace':
    'Resolved through the workspace registered in the Host. After a rename or move the task follows the Host’s latest path, and a deleted workspace fails loudly instead of silently switching folders.',
  'form.workspaceHintCustom':
    'This is a raw path that is not a registered Host workspace: if the folder moves, the run fails instead of falling back elsewhere.',
  'form.workspaceHintTaskDir':
    'The plugin creates a dedicated folder for this task inside its own data directory; artifacts are written only there.',
  'form.workspaceCurrent': 'Current: {path}',
  'form.reasoning': 'Thinking level ({model} supports this)',
  'form.reasoningDefault': 'Follow the model default',
  'form.reasoningSuffix': ' (default)',
  'form.sessionMode': 'Session mode',
  'form.timeZone': 'Task time zone',
  'form.schedule': 'Schedule',
  'form.repeat': 'Repeat',
  'form.timeOrExpr': 'Time / expression',
  'form.intervalPlaceholder': 'Interval in minutes',
  'form.weekdays': 'Days of the week',
  'form.validity': 'Active window',
  'form.forever': 'No end date',
  'form.window': 'Custom range',
  'form.missed': 'When a run is missed',
  'form.catchup': 'Catch up the latest one after startup',
  'form.skip': 'Skip it',
  'form.startAt': 'Starts',
  'form.endAt': 'Ends',
  'form.retries': 'Retries on failure',
  'form.timeout': 'Run timeout (minutes)',
  'form.status': 'Status',
  'form.enabled': 'Enabled',
  'form.paused': 'Paused',
  'form.permissions': 'Permissions (the Host’s three native presets)',
  'form.permissionPreset': 'Permission preset',
  'form.permissionNone': '(no preset · keeps the legacy pair)',
  'form.permissionHint':
    'The preset applies only to this task’s session; it never changes other sessions or the Host default. Current: {value}',
  'form.fullAccessTitle': 'Enable full access?',
  'form.fullAccessBody':
    'This task will have full file and command access while running unattended, with no approval interception. The native UI asks for the same confirmation.',
  'form.fullAccessAccept': 'I understand the risk and want to continue',
  'form.attachments':
    'Reference attachments (one absolute path per line; these are file references written into the prompt, not native chat attachments)',
  'form.noPicker': 'This Host has no directory picker; type an absolute path instead',
  'form.noPath': 'The Host returned no directory path; type an absolute path instead',
  'form.saveFailed': 'Save failed: {message}',
  'form.startedFail': 'Saved “{name}”, but starting it failed: {message}',

  'reminder.badge': 'Conversation reminder',
  'reminder.statusActive': 'Delivering',
  'reminder.statusInactive': 'Ended',
  'reminder.overdue': 'Past its trigger time; waiting for delivery',
  'reminder.rule': 'Rule: {rule}',
  'reminder.next': 'Next: {time}{zone}',
  'reminder.deliverTo': 'Delivers to session:',
  'reminder.unknownSession': '(unknown session)',
  'reminder.note':
    'A native reminder only delivers its message back into the session; it produces no run record and no artifacts. “Delivered” is not “executed”.',
  'reminder.openHistory': 'Delivery history / Edit',
  'reminder.pauseDisabled': 'Pause (not supported natively)',
  'reminder.pauseTitle':
    'Native reminders have no enabled/paused state; to stop one, delete it or use a scheduled task',
  'reminder.deleteConfirm': 'Delete this reminder? Messages already queued are not recalled',
  'reminder.detailTitle': 'Reminder: {title}',
  'reminder.detailNote':
    'This is a native DSH conversation reminder delivered by the native schedule service. It has no run records: the entries below only say when a message was delivered and to which session.',
  'reminder.name': 'Name',
  'reminder.content': 'Content',
  'reminder.triggerRule': 'Trigger rule',
  'reminder.type': 'Type',
  'reminder.typeDaily': 'Daily',
  'reminder.typeWeekly': 'Weekly',
  'reminder.typeCron': 'Cron',
  'reminder.typeEvery': 'Fixed interval',
  'reminder.typeAt': 'Once',
  'reminder.intervalSeconds': 'Interval (seconds)',
  'reminder.cronExpr': 'Cron expression',
  'reminder.time': 'Time',
  'reminder.weekday': 'Weekday',
  'reminder.timeZone': 'Time zone',
  'reminder.saveNameContent': 'Save name and content only',
  'reminder.saveWithRule': 'Save and change the trigger rule',
  'reminder.history': 'Delivery history',
  'reminder.historyLoading': 'Reading delivery history…',
  'reminder.historyEmpty': 'No deliveries yet.',
  'reminder.delivered': 'Delivered · {time}',
  'reminder.historyScheduled': 'Scheduled {scheduled} · message {id}',
  'reminder.historyPruned': 'Older entries were removed by the retention policy',
  'reminder.historyRetention': ' (kept: {days} days / {records} entries)',
  'reminder.savedWithRule': 'Saved the reminder name, content and trigger rule',
  'reminder.savedNameContent': 'Saved the reminder name and content',
  'reminder.unnamed': '(untitled reminder)',
  'reminder.ruleOnce': 'Once · {time}',
  'reminder.ruleAfter.one': 'One-shot · {count} second after creation',
  'reminder.ruleAfter.other': 'One-shot · {count} seconds after creation',
  'reminder.ruleEvery': 'Every {interval}',
  'reminder.ruleUnknown': 'Unknown rule',

  'template.pickerTitle': 'New from template',
  'template.note':
    'Template description (not the task instruction; the instruction comes from the template’s own prompt)',
  'template.command': 'Task instruction (stored text, not translated)',
  'template.aiNews.name': 'Daily AI news HTML brief',
  'template.aiNews.description':
    'Search AI news at a fixed time in the task’s time zone and produce a dated HTML brief with a summary and source links.',
  'template.weekly.name': 'Working-folder weekly report',
  'template.weekly.description':
    'Scan a chosen folder for recent changes at a fixed weekly time and produce a Markdown weekly report.',
  'template.blank.name': 'Blank task',
  'template.blank.description': 'Write the prompt and schedule from scratch.',
  'template.blank.taskName': 'New task',

  'legacy.redirect': 'Automation tasks are merged into the native “Automation tasks” entry',

  'legacyIssue.permission_pair_unknown':
    'The permission pair (sandbox {sandbox} / approval {approval}) matches no Host preset; choose one again',
  'legacyIssue.workspace_unregistered':
    'The working folder is the raw path {path}, which is not a registered Host workspace',
  'legacyIssue.model_unpinned':
    'The model is not pinned (older task; it follows the Host default model at run time)',

  'unit.hour.one': '1 hour',
  'unit.hour.other': '{count} hours',
  'unit.minute.one': '1 minute',
  'unit.minute.other': '{count} minutes',
  'unit.second.one': '1 second',
  'unit.second.other': '{count} seconds',
  'duration.ms': '{count} ms',
  'duration.seconds': '{count} s',
  'duration.minutes': '{count} min',
  'duration.minutesSeconds': '{minutes} min {seconds} s',

  'error.localeMissing':
    'The Host did not provide its locale service (@deepseek-ai/dsh-client-locale), so Task Center cannot render.',
  'error.localeMissingHint': 'Check that the plugin manifest lists that provider in dsh.client.inject.',
  'error.network': 'Cannot reach Task Center: {message}',
  'error.stateFailed': 'Could not read the Task Center state.',
  'error.invalidTask': 'The task did not pass validation: {message}',
  'error.taskNotFound': 'The task does not exist',
  'error.taskDeleted': 'The task was deleted and cannot be re-run',
  'error.taskBusy': 'That task is already running',
  'error.runNotFound': 'The run record does not exist',
  'error.runNotActive': 'That run has already finished',
  'error.sessionUnavailable': 'Could not create a session',
  'error.diagnosticsDisabled':
    'Diagnostic endpoints are off by default; enable the diagnostics option only when you really need them',
  'error.methodNotAllowed': '{op} can only be called with POST',
  'error.unsupportedMediaType': 'The request body must be application/json',
  'error.badJson': 'The request body is not valid JSON',
  'error.unknownOp': 'Unknown operation {op}',
  'error.internal': 'Endpoint failed: {message}',
  'error.timeout': 'The endpoint did not answer in time: {message}',
  'error.protocolMismatch': 'The interface and the Host are different versions — reload the page or restart DSH: {message}',
  'error.bootUnavailable': 'This mount has no boot ledger, so the start mode cannot be switched',
  'error.bootResumeFailed': 'Resuming the full start failed: {message}',
  'error.graphUnavailable': 'Could not read the session graph: {message}',
  'error.toolsUnavailable': 'Could not read the tool list: {message}',
  'error.sessionPermissionFailed': 'Could not read the session permissions: {message}',
  'error.reminderHistoryFailed': 'Could not read delivery history: {message}',
  'error.reminderUpdateFailed': 'Could not update the reminder: {message}',
  'error.reminderDeleteFailed': 'Could not delete the reminder: {message}',
  'error.reminderDeleteUnavailable': 'The Host has no schedule.delete, so native reminders cannot be deleted',
  'error.reminderDeleteUnexpected': 'schedule.delete returned an unexpected result',
  'error.invalidFlow': 'The flow did not pass validation: {message}',
  'error.flowNotFound': 'The flow does not exist',
  'error.flowBusy': 'This flow is already running; wait for it to finish before starting again',
  'error.flowRunNotFound': 'The flow run record does not exist',
  'error.flowRunNotActive': 'That flow run has already finished',
  'error.stepNotRetryable': 'This step cannot be retried now',
  'error.stepNotFound': 'Step not found',
  'error.flowsUnavailable': 'This build ships without the orchestration engine',
  'error.workspaceCreateFailed': 'Failed to create the working directory',

  'flow.viewDefs': 'Flows ({count})',
  'flow.viewHistory': 'Flow runs ({count})',
  'flow.searchPlaceholder': 'Search flow name or description…',
  'flow.filterAllFlows': 'All flows',
  'flow.newFromTemplate': 'From template',
  'flow.newFlow': 'New flow',
  'flow.emptyTitle': 'No flows yet',
  'flow.emptyNoMatch': 'No matching flows',
  'flow.emptyHint': 'Split work across agents: each step hands its output to the next, and a failed review sends it back for another round.',
  'flow.runningNow.one': '{count} flow running',
  'flow.runningNow.other': '{count} flows running',
  'flow.stepCount': '{count} steps',
  'flow.hasReview': 'with review',
  'flow.manualOnly': 'Manual only',
  'flow.manualOnlyHint': 'No schedule — run it from here or from tools',
  'flow.actionLatest': 'Latest run',
  'flow.actionHistory': 'Run history',
  'flow.historyEmpty': 'No flow runs yet',
  'flow.templateTitle': 'New flow from template',
  'flow.templateNote': 'A template is only a starting point: edit steps, dependencies, models and schedule freely after copying.',
  'flow.templateSteps': '{count} steps: {names}',
  'flow.draftName': 'New flow',
  'flow.formNew': 'New flow',
  'flow.formEdit': 'Edit flow',
  'flow.namePlaceholder': 'e.g. Research → Draft → Review → Publish',
  'flow.description': 'Description',
  'flow.descriptionPlaceholder': 'One line on what this pipeline does (optional)',
  'flow.stepsTitle': 'Steps ({count})',
  'flow.stepsHint': 'Independent steps run in parallel; the DAG orders the rest.',
  'flow.stepAdd': 'Add step',
  'flow.stepRemove': 'Remove step',
  'flow.stepNamePlaceholder': 'Step name (optional)',
  'flow.stepDeps': 'Depends on:',
  'flow.stepEntry': 'entry step',
  'flow.stepPromptPlaceholder': 'What should this agent do? Reference upstream output with {{steps.xxx.output}} / {{steps.xxx.files}} and review notes with {{feedback}}.',
  'flow.stepOnFailHint': 'If this step fails: stop halts the flow, continue lets unaffected steps proceed',
  'flow.onFailStop': 'Stop on fail',
  'flow.onFailContinue': 'Continue on fail',
  'flow.stepTimeout': 'Timeout (min)',
  'flow.stepPermission': 'Permission',
  'flow.stepPermissionInherit': 'Inherit flow default',
  'flow.reviewEnable': 'Add a review step (a failed review reruns this step)',
  'flow.reviewPromptPlaceholder': 'Review rubric: what to check and what counts as a pass. Output containing the marker passes.',
  'flow.reviewMarker': 'Pass marker',
  'flow.reviewRounds': 'Max rounds',
  'flow.reviewBadge': 'Review up to {rounds} rounds',
  'flow.scheduleEnable': 'Run on a schedule (unchecked = manual only)',
  'flow.permission': 'Default permission preset',
  'flow.permissionDefault': 'Use Host default permission',
  'flow.defaultTimeout': 'Default timeout (min)',
  'flow.varsTitle': 'Variables',
  'flow.varsHint': 'Reference them as {{vars.key}} inside step prompts; they can be overridden per run.',
  'flow.varKeyPlaceholder': 'key',
  'flow.varValuePlaceholder': 'value',
  'flow.varRemove': 'Remove variable',
  'flow.varAdd': 'Add variable',
  'flow.runVarsTitle': 'Run “{name}”',
  'flow.runVarsHint': 'Variable values for this run; untouched {{vars.xxx}} placeholders stay literal. Changes apply to this run only.',
  'flow.runTitle': 'Flow run: {name}',
  'flow.runProgress': 'Progress',
  'flow.runProgressValue': '{done}/{total} steps done',
  'flow.runSteps': 'Step execution',
  'flow.stepExpand': 'Expand',
  'flow.stepCollapse': 'Collapse',
    'flow.modeForm': 'Form',
  'flow.modeJson': 'JSON',
  'flow.modeHint': 'Form mode suits newcomers; JSON mode pastes the whole definition.',
  'flow.jsonInvalid': 'JSON parse failed: {message}',
  'flow.jsonDiscardConfirm': 'JSON edits will be lost if you switch back to Form. Continue?',
  'flow.confirmClearRuns': 'This clears all finished flow-run records.',
  'flow.stepRetrying': 'Retrying…',
  'flow.varsMissing': 'These variables still need values: {names}',
  'flow.template.report-pipeline.name': 'Scheduled research pipeline',
  'flow.template.report-pipeline.description': 'Research → analyze → draft: three serial steps, with a review gate on the final draft.',
  'flow.template.report-pipeline.step.research': 'Research',
  'flow.template.report-pipeline.step.analyze': 'Analyze',
  'flow.template.report-pipeline.step.draft': 'Draft',
  'flow.template.parallel-summit.name': 'Parallel expert summit',
  'flow.template.parallel-summit.description': 'Three expert lenses answer in parallel, then a synthesis step merges the conclusions.',
  'flow.template.parallel-summit.step.optimist': 'Opportunity lens',
  'flow.template.parallel-summit.step.skeptic': 'Risk lens',
  'flow.template.parallel-summit.step.pragmatist': 'Pragmatic lens',
  'flow.template.parallel-summit.step.synthesize': 'Synthesize',
  'flow.template.deep-dive-review.name': 'Draft + adversarial review',
  'flow.template.deep-dive-review.description': 'Draft → review → revise loop: a failed review sends the step back with feedback, up to 3 rounds.',
  'flow.template.deep-dive-review.step.draft': 'Draft',
  'flow.template.deep-dive-review.step.revise': 'Revise',
  'flow.stepArtifacts': '{count} artifacts',
  'flow.stepRuns': 'Linked runs',
  'flow.round': 'Round {round}',
  'flow.reviewCount': '{count} reviews',
  'flow.verdictPass': 'passed',
  'flow.verdictFail': 'rejected',
  'flow.runStatus.running': 'Running',
  'flow.runStatus.succeeded': 'Succeeded',
  'flow.runStatus.failed': 'Failed',
  'flow.runStatus.cancelled': 'Cancelled',
  'flow.runStatus.interrupted': 'Interrupted',
  'flow.stepStatus.pending': 'Pending',
  'flow.stepStatus.launched': 'Running',
  'flow.stepStatus.reviewing': 'Reviewing',
  'flow.stepStatus.succeeded': 'Done',
  'flow.stepStatus.failed': 'Failed',
  'flow.stepStatus.skipped': 'Skipped',
  'flow.stepStatus.cancelled': 'Cancelled',
  'toast.savedFlow': 'Flow “{name}” saved',
  'toast.flowQueued': 'Flow “{name}” started',
  'run.field.flow': 'Flow',
  'run.field.flowLine': 'step {step} · {role}',
  'run.field.flowRoleStep': 'step',
  'run.field.flowRoleReview': 'review',
  'run.field.flowOpen': 'Open flow run',
  'error.reminderServiceMissing': 'The Host has no schedule service; native reminders are unavailable',
  'error.reminderCatalogMissing':
    'The Host schedule service has no catalog method, so native reminders cannot be read',
  'error.reminderReadFailed': 'Could not read native reminders: {message}',
  'error.reminderHistoryUnavailable':
    'The Host has no schedule.history, so delivery history cannot be read',
  'error.reminderHistoryUnexpected': 'schedule.history returned an unexpected result',
  'error.reminderGone': 'The reminder no longer exists (it may have been deleted)',
  'error.reminderCursorMissing': 'The delivery cursor does not exist',
  'error.reminderUpdateUnavailable':
    'The Host has no schedule.update, so native reminders cannot be changed',
  'error.reminderUpdateUnexpected': 'schedule.update returned an unexpected result',
  'error.reminderEnded': 'The reminder has ended and cannot be changed',
  'error.reminderConflict': 'The reminder was just changed elsewhere; reload and try again',
  'error.reminderTimingAt': 'A one-off reminder needs `at`',
  'error.reminderTimingEvery': 'A fixed interval needs `every_seconds`',
  'error.reminderTimingDaily': 'A daily reminder needs `daily`',
  'error.reminderTimingWeekly': 'A weekly reminder needs `weekly`',
  'error.reminderTimingCron': 'A Cron reminder needs a cron expression',
  'error.reminderTimingUnknown': 'Unknown reminder rule type: {kind}',

  'runError.interrupted': 'The Host exited or the plugin reloaded mid-run; this run did not finish',
  'runError.cancelled_in_queue': 'Cancelled while queued',
  'runError.cancelled': 'Stopped manually (no turn-complete event arrived)',
  'runError.prompt_failed': 'Could not start the session: {message}',
  'runError.workspace_unavailable': 'The working folder is unavailable: {message}',
  'runError.timeout': 'The run exceeded its deadline and was cancelled',

  'copySuffix': ' (copy)',
}

export const MESSAGES: Readonly<Record<LocaleId, Readonly<Record<MessageKey, string>>>> = { zh, en }

/** Map any Host locale id (including regional tags) onto a dictionary we ship. */
export function normalizeLocale(id: string | null | undefined): LocaleId {
  const value = typeof id === 'string' ? id.trim().toLowerCase() : ''
  if (value === '') return 'en'
  if (value.startsWith('zh')) return 'zh'
  return 'en'
}

/**
 * Look one key up with the Host's fallback order: active dictionary, English,
 * then the key itself (visible during development instead of an empty string).
 */
export function translate(locale: LocaleId, key: string, params?: MessageParams): string {
  const dict = MESSAGES[locale] as Readonly<Record<string, string>>
  const template = dict[key] ?? (MESSAGES.en as Readonly<Record<string, string>>)[key] ?? key
  return interpolate(template, params)
}

function interpolate(template: string, params?: MessageParams): string {
  if (params === undefined) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  )
}

/** A translator bound to one locale, for call sites outside React. */
export function translator(locale: LocaleId): Translate {
  return (key, params) => translate(locale, key, params)
}

/**
 * Count-sensitive message. The Host dictionary has no ICU plural support, so the
 * category comes from `Intl.PluralRules` and the key suffix is chosen here.
 * `baseKey.one` / `baseKey.other` (and any other CLDR category) live in the
 * dictionaries; a missing category falls back to `.other`, then to `baseKey`.
 */
export function plural(locale: LocaleId, baseKey: string, count: number, params?: MessageParams): string {
  let category = 'other'
  try {
    category = new Intl.PluralRules(locale).select(count)
  } catch {
    category = 'other'
  }
  const dict = MESSAGES[locale] as Readonly<Record<string, string>>
  const english = MESSAGES.en as Readonly<Record<string, string>>
  const template =
    dict[`${baseKey}.${category}`] ??
    dict[`${baseKey}.other`] ??
    english[`${baseKey}.${category}`] ??
    english[`${baseKey}.other`] ??
    dict[baseKey] ??
    english[baseKey] ??
    baseKey
  return interpolate(template, { count, ...(params ?? {}) })
}

/**
 * The dictionary key a count should read: `baseKey.<CLDR category>` with a
 * `.other` fallback, so `t()` can stay the single lookup mechanism.
 */
export function pluralKey(locale: LocaleId, baseKey: string, count: number): string {
  let category = 'other'
  try {
    category = new Intl.PluralRules(locale).select(count)
  } catch {
    category = 'other'
  }
  const dict = MESSAGES[locale] as Readonly<Record<string, string>>
  const english = MESSAGES.en as Readonly<Record<string, string>>
  for (const candidate of [`${baseKey}.${category}`, `${baseKey}.other`]) {
    if (dict[candidate] !== undefined || english[candidate] !== undefined) return candidate
  }
  return baseKey
}

/* --------------------------------------------------------------- formatters */

const dateTimeFormats = new Map<string, Intl.DateTimeFormat>()

function formatter(locale: LocaleId, timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const tag = locale === 'zh' ? 'zh-CN' : 'en-US'
  const cacheKey = `${tag}|${timeZone}|${JSON.stringify(options)}`
  const cached = dateTimeFormats.get(cacheKey)
  if (cached !== undefined) return cached
  const created = new Intl.DateTimeFormat(tag, { timeZone, ...options })
  dateTimeFormats.set(cacheKey, created)
  return created
}

function instantOf(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null
  const at = typeof value === 'number' ? value : Date.parse(value)
  return Number.isFinite(at) ? at : null
}

/** `Oct 30, 2026, 2:00 PM` / `2026年10月30日 14:00`, in the given zone. */
export function formatDateTime(value: string | number | null | undefined, locale: LocaleId, timeZone: string): string {
  const at = instantOf(value)
  if (at === null) return '—'
  const date = formatter(locale, timeZone, { year: 'numeric', month: 'short', day: 'numeric' }).format(at)
  const time = formatTime(at, locale, timeZone)
  return locale === 'en' ? `${date}, ${time}` : `${date} ${time}`
}

/** Time of day only — what the run-log column used to take from `slice(11)`. */
export function formatTime(value: string | number | null | undefined, locale: LocaleId, timeZone: string): string {
  const at = instantOf(value)
  if (at === null) return '—'
  return formatter(locale, timeZone, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: locale === 'en',
  }).format(at)
}

export function formatDate(value: string | number | null | undefined, locale: LocaleId, timeZone: string): string {
  const at = instantOf(value)
  if (at === null) return '—'
  return formatter(locale, timeZone, { year: 'numeric', month: 'short', day: 'numeric' }).format(at)
}

/** ISO weekday (1 = Monday … 7 = Sunday) as a short localized label. */
export function formatWeekday(isoWeekday: number, locale: LocaleId): string {
  const day = Number.isFinite(isoWeekday) ? Math.min(7, Math.max(1, Math.trunc(isoWeekday))) : 1
  // 2024-01-01 is a Monday: noon UTC keeps the wall date stable in every zone.
  const reference = Date.UTC(2024, 0, day, 12)
  return formatter(locale, 'UTC', { weekday: 'short' }).format(reference)
}

/** Sorted ISO weekdays rendered with the locale's list separator. */
export function formatWeekdayList(days: readonly number[], locale: LocaleId): string {
  const labels = [...new Set(days.map((day) => Math.trunc(Number(day))))]
    .filter((day) => Number.isFinite(day) && day >= 1 && day <= 7)
    .sort((left, right) => left - right)
    .map((day) => formatWeekday(day, locale))
  return labels.join(locale === 'zh' ? '、' : ', ')
}

/** Join already-localized fragments with the locale's own clause separator. */
export function joinList(parts: readonly string[], locale: LocaleId): string {
  return parts.filter((part) => part !== '').join(locale === 'zh' ? '；' : '; ')
}

export function formatNumber(value: number, locale: LocaleId): string {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat(localeTag(locale)).format(value)
}

/** BCP-47 tag for the active UI locale (the Host's ids are `zh` / `en`). */
export function localeTag(locale: LocaleId): string {
  return locale === 'zh' ? 'zh-CN' : 'en-US'
}

export function formatDuration(ms: number | null | undefined, t: Translate): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return '—'
  if (ms < 1000) return t('duration.ms', { count: Math.round(ms) })
  const seconds = Math.round(ms / 1000)
  if (seconds < 60) return t('duration.seconds', { count: seconds })
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return rest === 0
    ? t('duration.minutes', { count: minutes })
    : t('duration.minutesSeconds', { minutes, seconds: rest })
}

export function formatBytes(size: number, locale: LocaleId): string {
  if (!Number.isFinite(size) || size < 0) return '—'
  if (size < 1024) return `${formatNumber(size, locale)} B`
  if (size < 1024 * 1024) return `${decimal(size / 1024, locale)} KB`
  return `${decimal(size / (1024 * 1024), locale)} MB`
}

function decimal(value: number, locale: LocaleId): string {
  return new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)
}

/* ----------------------------------------------------------- schedule text */

export interface TextOptions {
  locale: LocaleId
  t: Translate
}

/** `每天 09:00（Asia/Shanghai）` / `Daily · 09:00 (Asia/Shanghai)`, from data. */
export function describeScheduleText(
  spec: ScheduleSpec | null | undefined,
  timeZone: string,
  options: TextOptions,
): string {
  const { locale, t } = options
  if (spec === null || spec === undefined) return t('schedule.unset')
  switch (spec.kind) {
    case 'once': {
      if (spec.at === null || spec.at === undefined || spec.at === '') return t('schedule.onceUnset')
      return t('schedule.once', { time: formatDateTime(spec.at, locale, timeZone), zone: timeZone })
    }
    case 'interval':
      return t('schedule.every', { interval: intervalText(spec.everyMinutes ?? 60, locale) })
    case 'daily':
      return t('schedule.daily', { time: spec.time ?? '09:00', zone: timeZone })
    case 'weekly':
      return t('schedule.weekly', {
        weekdays: formatWeekdayList(spec.weekdays ?? [], locale),
        time: spec.time ?? '09:00',
        zone: timeZone,
      })
    case 'cron':
      return t('schedule.cron', { expression: spec.cron ?? '', zone: timeZone })
    default:
      return t('schedule.unset')
  }
}

function intervalText(minutes: number, locale: LocaleId): string {
  const value = Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : 60
  if (value % (24 * 60) === 0) return plural(locale, 'schedule.intervalDays', value / (24 * 60))
  if (value % 60 === 0) return plural(locale, 'schedule.intervalHours', value / 60)
  return plural(locale, 'schedule.intervalMinutes', value)
}

/* ----------------------------------------------------------- reminder text */

export interface ReminderDescriptor {
  readonly kind: 'at' | 'after' | 'every' | 'daily' | 'weekly' | 'cron'
  readonly at: string | null
  readonly time: string | null
  readonly timeZone: string | null
  readonly weekdays: number[] | null
  readonly everySeconds: number | null
  readonly afterSeconds: number | null
  readonly cron: string | null
}

/**
 * The reminder rule, rebuilt from structured fields. `row.rule` (the Host text)
 * stays the fallback for rows written before the descriptor existed.
 */
export function describeReminderText(
  row: Pick<ReminderRow, 'kind' | 'rule' | 'timeZone' | 'scheduledAt'> & {
    readonly descriptor?: ReminderDescriptor | null
  },
  fallbackZone: string,
  options: TextOptions,
): string {
  const { locale, t } = options
  const descriptor = row.descriptor ?? null
  if (descriptor === null) return row.rule === '' ? t('reminder.ruleUnknown') : row.rule
  const zone = descriptor.timeZone ?? row.timeZone ?? fallbackZone
  switch (descriptor.kind) {
    case 'at': {
      const time = descriptor.at ?? (row.scheduledAt === '' ? null : row.scheduledAt)
      return time === null ? t('schedule.onceUnset') : t('reminder.ruleOnce', { time: formatDateTime(time, locale, zone) })
    }
    case 'after':
      return plural(locale, 'reminder.ruleAfter', descriptor.afterSeconds ?? 0)
    case 'every': {
      const seconds = descriptor.everySeconds ?? 0
      return t('reminder.ruleEvery', { interval: secondsText(seconds, locale) })
    }
    case 'daily':
      return t('schedule.daily', { time: descriptor.time ?? '09:00', zone })
    case 'weekly':
      return t('schedule.weekly', {
        weekdays: formatWeekdayList(descriptor.weekdays ?? [], locale),
        time: descriptor.time ?? '09:00',
        zone,
      })
    case 'cron':
      return t('schedule.cron', { expression: descriptor.cron ?? '', zone })
    default:
      return row.rule
  }
}

/**
 * Fixed-interval durations spelled out in words, so English gets `1 hour
 * 30 minutes` rather than `1 hours 30 minutes`. Whole days, hours and minutes
 * keep the familiar shape; anything else is a compound of the three units.
 */
function secondsText(seconds: number, locale: LocaleId): string {
  const value = Number.isFinite(seconds) && seconds > 0 ? Math.trunc(seconds) : 60
  const hours = Math.trunc(value / 3600)
  const minutes = Math.trunc((value % 3600) / 60)
  const rest = value % 60
  const parts: string[] = []
  if (hours > 0) parts.push(plural(locale, 'unit.hour', hours))
  if (minutes > 0) parts.push(plural(locale, 'unit.minute', minutes))
  if (rest > 0) parts.push(plural(locale, 'unit.second', rest))
  return parts.length === 0 ? plural(locale, 'unit.second', value) : parts.join(' ')
}

/* ------------------------------------------------------------------ labels */

export const RUN_STATUS_KEYS: Readonly<Record<RunStatus, MessageKey>> = {
  queued: 'status.queued',
  running: 'status.running',
  'waiting-approval': 'status.waiting-approval',
  succeeded: 'status.succeeded',
  failed: 'status.failed',
  cancelled: 'status.cancelled',
  timeout: 'status.timeout',
}

export const RUN_TRIGGER_KEYS: Readonly<Record<RunTrigger, MessageKey>> = {
  schedule: 'trigger.schedule',
  catchup: 'trigger.catchup',
  manual: 'trigger.manual',
  retry: 'trigger.retry',
  flow: 'trigger.flow',
}

export const SESSION_MODE_KEYS = {
  independent: 'session.independent',
  persistent: 'session.persistent',
} as const satisfies Record<string, MessageKey>

export const PRESET_KEYS: Readonly<Record<string, MessageKey>> = {
  'read-only': 'preset.read-only',
  'workspace-write': 'preset.workspace-write',
  'danger-full-access': 'preset.danger-full-access',
}

export function statusLabel(status: string, t: Translate): string {
  const key = (RUN_STATUS_KEYS as Record<string, MessageKey>)[status]
  return key === undefined ? status : t(key)
}

export function triggerLabel(trigger: string, t: Translate): string {
  const key = (RUN_TRIGGER_KEYS as Record<string, MessageKey>)[trigger]
  return key === undefined ? trigger : t(key)
}

export function sessionModeLabel(mode: string, t: Translate): string {
  return t(mode === 'persistent' ? 'session.persistent' : 'session.independent')
}

/** Host catalog names may be raw keys; map the three native presets. */
export function presetLabel(entry: { value: string; name: string }, t: Translate): string {
  const key = PRESET_KEYS[entry.value]
  return entry.name === entry.value && key !== undefined ? t(key) : entry.name
}

export function presetName(value: string, t: Translate): string {
  const key = PRESET_KEYS[value]
  return key === undefined ? value : t(key)
}

/* --------------------------------------------------------------- templates */

export const TEMPLATE_KEYS: Readonly<Record<string, { name: MessageKey; description: MessageKey }>> = {
  'ai-news-html': { name: 'template.aiNews.name', description: 'template.aiNews.description' },
  'folder-weekly-report': { name: 'template.weekly.name', description: 'template.weekly.description' },
  blank: { name: 'template.blank.name', description: 'template.blank.description' },
}

/** Template titles are UI copy for the built-in set; unknown ids keep their own text. */
export function templateName(template: { id: string; name: string }, t: Translate): string {
  const entry = TEMPLATE_KEYS[template.id]
  return entry === undefined ? template.name : t(entry.name)
}

export function templateDescription(template: { id: string; description: string }, t: Translate): string {
  const entry = TEMPLATE_KEYS[template.id]
  return entry === undefined ? template.description : t(entry.description)
}

/** The default name of a brand-new draft, localized at creation time only. */
export function draftTaskName(template: { id: string; task?: { name?: string } } | null, t: Translate): string {
  if (template === null) return t('template.blank.taskName')
  if (template.id === 'blank') return t('template.blank.taskName')
  return template.task?.name ?? t('template.blank.taskName')
}

/** Suffix the Host appends when duplicating; sent with the request, so it is data. */
export function copySuffix(locale: LocaleId): string {
  return translate(locale, 'copySuffix')
}

/* ------------------------------------------------------------------ errors */

/** Stable diagnostic codes → semantic keys. Unknown codes keep the raw message. */
export const ERROR_KEYS: Readonly<Record<string, MessageKey>> = {
  invalid_task: 'error.invalidTask',
  task_not_found: 'error.taskNotFound',
  task_deleted: 'error.taskDeleted',
  task_busy: 'error.taskBusy',
  run_not_found: 'error.runNotFound',
  run_not_active: 'error.runNotActive',
  session_unavailable: 'error.sessionUnavailable',
  diagnostics_disabled: 'error.diagnosticsDisabled',
  method_not_allowed: 'error.methodNotAllowed',
  unsupported_media_type: 'error.unsupportedMediaType',
  bad_json: 'error.badJson',
  unknown_op: 'error.unknownOp',
  internal: 'error.internal',
  graph_unavailable: 'error.graphUnavailable',
  tools_unavailable: 'error.toolsUnavailable',
  session_permission_failed: 'error.sessionPermissionFailed',
  reminder_history_failed: 'error.reminderHistoryFailed',
  reminder_update_failed: 'error.reminderUpdateFailed',
  reminder_delete_failed: 'error.reminderDeleteFailed',
  reminder_delete_unavailable: 'error.reminderDeleteUnavailable',
  reminder_delete_unexpected: 'error.reminderDeleteUnexpected',
  reminder_service_missing: 'error.reminderServiceMissing',
  reminder_catalog_missing: 'error.reminderCatalogMissing',
  reminder_read_failed: 'error.reminderReadFailed',
  reminder_history_unavailable: 'error.reminderHistoryUnavailable',
  reminder_history_unexpected: 'error.reminderHistoryUnexpected',
  reminder_gone: 'error.reminderGone',
  reminder_cursor_missing: 'error.reminderCursorMissing',
  reminder_update_unavailable: 'error.reminderUpdateUnavailable',
  reminder_update_unexpected: 'error.reminderUpdateUnexpected',
  reminder_ended: 'error.reminderEnded',
  reminder_conflict: 'error.reminderConflict',
  reminder_timing_at: 'error.reminderTimingAt',
  reminder_timing_every: 'error.reminderTimingEvery',
  reminder_timing_daily: 'error.reminderTimingDaily',
  reminder_timing_weekly: 'error.reminderTimingWeekly',
  reminder_timing_cron: 'error.reminderTimingCron',
  reminder_timing_unknown: 'error.reminderTimingUnknown',
}

export interface ErrorLike {
  readonly code?: string | null
  readonly key?: string | null
  readonly params?: MessageParams | null
  readonly message?: string | null
}

/**
 * Localize a transport/API failure. Returns the display text plus the raw
 * detail to show underneath when the two differ — a coarse code such as
 * `invalid_task` must never hide the specific reason the Host gave.
 */
export function describeError(error: ErrorLike, t: Translate): { text: string; detail: string | null } {
  const raw = typeof error.message === 'string' ? error.message : ''
  const code = typeof error.code === 'string' ? error.code : ''
  const explicit = typeof error.key === 'string' ? error.key : null
  const params = { message: raw, ...(error.params ?? {}) }
  if (explicit !== null) {
    const text = t(explicit, params)
    return { text: text === explicit ? raw || explicit : text, detail: text === explicit ? null : nonEmptyDiff(text, raw) }
  }
  const mapped = ERROR_KEYS[code]
  if (mapped !== undefined) {
    const text = t(mapped, params)
    return { text, detail: nonEmptyDiff(text, raw) }
  }
  return { text: raw === '' ? code : raw, detail: null }
}

function nonEmptyDiff(text: string, raw: string): string | null {
  if (raw === '') return null
  if (raw === text) return null
  if (text.includes(raw)) return null
  return raw
}

/**
 * The banner for a failed native-reminder read. `detail` is the lower-level
 * failure (when the Host captured one); without it the sentence still stands.
 */
export function reminderBannerText(
  error: string | null,
  code: string | null | undefined,
  detail: string | null | undefined,
  t: Translate,
): string {
  if (error === null) return ''
  const key = typeof code === 'string' ? ERROR_KEYS[code] : undefined
  if (key === undefined) return error
  return t(key, detail === null || detail === undefined ? undefined : { message: detail })
}

/** A run's own failure: known codes are localized, everything else is raw. */
export function describeRunError(
  error: { message: string; code: string | null } | null,
  t: Translate,
): { text: string; detail: string | null } {
  if (error === null) return { text: '', detail: null }
  const key = error.code === null ? undefined : RUN_ERROR_KEYS[error.code]
  if (key === undefined) return { text: error.message, detail: null }
  const text = t(key, { message: error.message })
  return { text, detail: nonEmptyDiff(text, error.message) }
}

export const RUN_ERROR_KEYS: Readonly<Record<string, MessageKey>> = {
  interrupted: 'runError.interrupted',
  cancelled_in_queue: 'runError.cancelled_in_queue',
  cancelled: 'runError.cancelled',
  prompt_failed: 'runError.prompt_failed',
  workspace_unavailable: 'runError.workspace_unavailable',
  timeout: 'runError.timeout',
}

export interface LegacyIssue {
  readonly code: string
  readonly params?: MessageParams
}

export const LEGACY_ISSUE_KEYS: Readonly<Record<string, MessageKey>> = {
  permission_pair_unknown: 'legacyIssue.permission_pair_unknown',
  workspace_unregistered: 'legacyIssue.workspace_unregistered',
  model_unpinned: 'legacyIssue.model_unpinned',
}

/** One legacy review note: structured when the Host sent it, raw text otherwise. */
export function describeLegacyIssue(issue: LegacyIssue | string, t: Translate): string {
  if (typeof issue === 'string') return issue
  const key = LEGACY_ISSUE_KEYS[issue.code]
  return key === undefined ? issue.code : t(key, issue.params)
}
