/**
 * Deterministic tests for the display layer: dictionaries, formatters and the
 * structured schedule / reminder descriptions the UI renders.
 *
 * The rule this file protects is that *presentation* is locale-dependent while
 * *arithmetic* is not: `nextOccurrence` and friends must produce the same
 * instants before and after a language switch, and a user's own text must never
 * be translated.
 *
 *   node scripts/test.mjs
 */

import {
  MESSAGES,
  copySuffix,
  describeError,
  describeLegacyIssue,
  describeReminderText,
  describeRunError,
  describeScheduleText,
  draftTaskName,
  formatBytes,
  formatDate,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatTime,
  formatWeekday,
  formatWeekdayList,
  joinList,
  normalizeLocale,
  plural,
  pluralKey,
  presetLabel,
  reminderBannerText,
  sessionModeLabel,
  statusLabel,
  templateDescription,
  templateName,
  translate,
  translator,
  triggerLabel,
} from '../src/shared/i18n.ts'
import type { ReminderDescriptor } from '../src/shared/i18n.ts'
import { describeSchedule, nextOccurrence, parseCron } from '../src/host/time.ts'
import type { ReminderRow } from '../src/host/reminders.ts'
import type { ScheduleSpec } from '../src/shared/types.ts'

/* ------------------------------------------------------------------ harness */

let failures = 0
let passes = 0

function check(name: string, condition: boolean, detail = ''): void {
  if (condition) {
    passes += 1
    return
  }
  failures += 1
  console.error(`FAIL ${name}${detail === '' ? '' : ` - ${detail}`}`)
}

function equal<T>(name: string, actual: T, expected: T): void {
  check(name, Object.is(actual, expected), `expected ${String(expected)}, got ${String(actual)}`)
}

function includes(name: string, haystack: string, needle: string): void {
  check(name, haystack.includes(needle), `${JSON.stringify(haystack)} does not contain ${JSON.stringify(needle)}`)
}

const zh = translator('zh')
const en = translator('en')

/* -------------------------------------------------------------- dictionaries */

// A missing key silently renders as the key itself in the Host runtime, which is
// exactly the failure a screenshot review cannot catch, so the two dictionaries
// are compared key by key here.
const zhKeys = Object.keys(MESSAGES.zh).sort()
const enKeys = Object.keys(MESSAGES.en).sort()
check(
  'zh and en define the same keys',
  zhKeys.length === enKeys.length && zhKeys.every((key, index) => key === enKeys[index]),
  `${zhKeys.length} zh vs ${enKeys.length} en`,
)
check('dictionary is not trivially small', zhKeys.length > 200, `${zhKeys.length} keys`)

const paramsOf = (text: string): string[] =>
  [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? '').sort()

const zhMap = MESSAGES.zh as Readonly<Record<string, string>>
const enMap = MESSAGES.en as Readonly<Record<string, string>>

for (const key of zhKeys) {
  const zhText = zhMap[key] ?? ''
  const enText = enMap[key] ?? ''
  check(`no empty text: ${key}`, zhText.trim() !== '' && enText.trim() !== '', JSON.stringify([zhText, enText]))
  equal(`same placeholders: ${key}`, paramsOf(enText).join(','), paramsOf(zhText).join(','))
}

// Placeholders are filled, not printed.
equal('interpolation', en('toast.bulkEnabled.one', { count: 3 }), 'Enabled 3 task')
includes('unknown key falls back to the key', en('no.such.key'), 'no.such.key')
includes('missing placeholder stays literal', en('toast.bulkDeleted.other', {}), '{count}')

// English needs a real plural choice; Chinese does not, so both are asserted.
equal('plural one', plural('en', 'toast.bulkEnabled', 1), 'Enabled 1 task')
equal('plural other', plural('en', 'toast.bulkEnabled', 3), 'Enabled 3 tasks')
equal('plural key en one', pluralKey('en', 'toast.bulkEnabled', 1), 'toast.bulkEnabled.one')
equal('plural key en many', pluralKey('en', 'toast.bulkEnabled', 5), 'toast.bulkEnabled.other')
equal('plural key zh falls back to other', pluralKey('zh', 'toast.bulkEnabled', 1), 'toast.bulkEnabled.other')
equal('plural zh text', plural('zh', 'toast.bulkEnabled', 3), '已批量启用 3 个任务')

equal('locale normalisation zh-CN', normalizeLocale('zh-CN'), 'zh')
equal('locale normalisation en-GB', normalizeLocale('en-GB'), 'en')
equal('unknown locale falls back to English', normalizeLocale('fr-FR'), 'en')
equal('missing locale falls back to English', normalizeLocale(null), 'en')
// The Host decides; nothing here reads a browser default. A `t` built for one
// locale stays in that locale regardless of the environment's ICU defaults.
equal('explicit locale wins over the environment', translate('zh', 'nav.tasks'), '任务')

/* ---------------------------------------------------------- display formats */

const instant = '2026-10-30T18:00:00.000Z'
equal('en date-time keeps the zone wall clock', formatDateTime(instant, 'en', 'America/New_York'), 'Oct 30, 2026, 02:00 PM')
equal('zh date-time keeps the zone wall clock', formatDateTime(instant, 'zh', 'America/New_York'), '2026年10月30日 14:00')
equal('missing instant renders a dash', formatDateTime(null, 'en', 'America/New_York'), '—')
equal('invalid instant renders a dash', formatDateTime('not-a-date', 'en', 'America/New_York'), '—')
// The old UI sliced characters 11.. out of a fixed-format string; that is what
// this replaces, so the time must not carry a date prefix.
equal('en time only', formatTime(instant, 'en', 'America/New_York'), '02:00 PM')
equal('zh time only', formatTime(instant, 'zh', 'America/New_York'), '14:00')
equal('time only has no date part', formatTime(instant, 'en', 'America/New_York').includes('2026'), false)
equal('en date', formatDate(instant, 'en', 'America/New_York'), 'Oct 30, 2026')
equal('weekday label 1 is Monday', formatWeekday(1, 'en'), 'Mon')
equal('weekday label 7 is Sunday', formatWeekday(7, 'en'), 'Sun')
equal('weekday numbers are not re-indexed', formatWeekday(3, 'zh'), '周三')
equal('weekday list zh joins with a Chinese comma', formatWeekdayList([3, 1], 'zh'), '周一、周三')
equal('weekday list en joins with a comma', formatWeekdayList([3, 1], 'en'), 'Mon, Wed')
equal('weekday list drops out-of-range values', formatWeekdayList([0, 9, 5], 'en'), 'Fri')
equal('join list zh', joinList(['a', 'b'], 'zh'), 'a；b')
equal('join list en', joinList(['a', 'b'], 'en'), 'a; b')
equal('format number en', formatNumber(1234567, 'en'), '1,234,567')
equal('duration under a second', formatDuration(240, en), '240 ms')
equal('duration seconds', formatDuration(45_000, en), '45 s')
equal('duration minutes', formatDuration(120_000, en), '2 min')
equal('duration minutes and seconds', formatDuration(125_000, en), '2 min 5 s')
equal('duration zh', formatDuration(125_000, zh), '2 分 5 秒')
equal('duration dash', formatDuration(null, en), '—')
equal('bytes', formatBytes(2048, 'en'), '2.0 KB')
equal('bytes small', formatBytes(512, 'en'), '512 B')
equal('bytes dash', formatBytes(-1, 'zh'), '—')

/* ------------------------------------------------------- schedule descriptor */

const daily: ScheduleSpec = { kind: 'daily', time: '09:00' }
const weekly: ScheduleSpec = { kind: 'weekly', time: '18:00', weekdays: [5, 1] }
const interval: ScheduleSpec = { kind: 'interval', everyMinutes: 120 }
const once: ScheduleSpec = { kind: 'once', at: '2026-11-02T14:00:00.000Z' }
const cron: ScheduleSpec = { kind: 'cron', cron: '0 9 * * 1-5' }

equal('daily zh', describeScheduleText(daily, 'Asia/Shanghai', { locale: 'zh', t: zh }), '每天 09:00（Asia/Shanghai）')
equal('daily en', describeScheduleText(daily, 'Asia/Shanghai', { locale: 'en', t: en }), 'Daily · 09:00 (Asia/Shanghai)')
equal(
  'weekly zh lists ISO weekdays in order',
  describeScheduleText(weekly, 'Asia/Shanghai', { locale: 'zh', t: zh }),
  '每周 周一、周五 18:00（Asia/Shanghai）',
)
equal(
  'weekly en lists ISO weekdays in order',
  describeScheduleText(weekly, 'Asia/Shanghai', { locale: 'en', t: en }),
  'Weekly · Mon, Fri 18:00 (Asia/Shanghai)',
)
equal('interval zh', describeScheduleText(interval, 'UTC', { locale: 'zh', t: zh }), '每 2 小时执行一次')
equal('interval en', describeScheduleText(interval, 'UTC', { locale: 'en', t: en }), 'Every 2 hours')
equal('interval minutes en', describeScheduleText({ kind: 'interval', everyMinutes: 90 }, 'UTC', { locale: 'en', t: en }), 'Every 90 minutes')
equal('cron keeps the expression', describeScheduleText(cron, 'UTC', { locale: 'en', t: en }), 'Cron 0 9 * * 1-5 (UTC)')
equal(
  'once renders the zone wall clock',
  describeScheduleText(once, 'Asia/Shanghai', { locale: 'en', t: en }),
  'Once · Nov 2, 2026, 10:00 PM (Asia/Shanghai)',
)
equal('empty spec zh', describeScheduleText({ kind: 'once' }, 'UTC', { locale: 'zh', t: zh }), '单次执行（时间未设置）')
equal('null spec', describeScheduleText(null, 'UTC', { locale: 'en', t: en }), en('schedule.unset'))

// The label changed; the arithmetic must not. This is the regression guard for
// "formatting leaked into scheduling".
const from = Date.parse('2026-10-30T12:00:00.000Z')
const before = nextOccurrence({ spec: weekly, timeZone: 'Asia/Shanghai', fromMs: from, anchorMs: from })
describeScheduleText(weekly, 'Asia/Shanghai', { locale: 'en', t: en })
const after = nextOccurrence({ spec: weekly, timeZone: 'Asia/Shanghai', fromMs: from, anchorMs: from })
equal('next occurrence unchanged by formatting', after, before)
equal('next weekly occurrence is Friday 18:00 Shanghai', before, Date.parse('2026-11-02T10:00:00.000Z'))
check('cron still parses weekdays', parseCron('0 9 * * 1-5').daysOfWeek.size > 0)
equal('host fallback text stays available for tool output', typeof describeSchedule(daily, 'UTC'), 'string')
// A formatted label must never be fed back into the schedule spec.
equal('formatting does not mutate the spec', weekly.weekdays?.join(','), '5,1')

/* ------------------------------------------------------- reminder descriptor */

function descriptor(overrides: Partial<ReminderDescriptor>): ReminderDescriptor {
  return {
    kind: 'daily',
    at: null,
    time: '09:00',
    timeZone: 'Asia/Shanghai',
    weekdays: null,
    everySeconds: null,
    afterSeconds: null,
    cron: null,
    ...overrides,
  }
}

function reminder(overrides: Partial<ReminderRow>): ReminderRow {
  return {
    source: 'reminder',
    key: 'reminder:r1',
    id: 'r1',
    sessionId: 's1',
    title: '喝水',
    prompt: '喝水',
    status: 'active',
    kind: 'daily',
    scheduledAt: '2026-11-02T01:00:00.000Z',
    timeZone: 'Asia/Shanghai',
    rule: '每天 09:00（Asia/Shanghai）',
    lastDeliveredAt: null,
    lastMessageId: null,
    descriptor: descriptor({}),
    titleMissing: false,
    ...overrides,
  }
}

equal('reminder daily zh', describeReminderText(reminder({}), 'UTC', { locale: 'zh', t: zh }), '每天 09:00（Asia/Shanghai）')
equal('reminder daily en', describeReminderText(reminder({}), 'UTC', { locale: 'en', t: en }), 'Daily · 09:00 (Asia/Shanghai)')
equal(
  'reminder weekly uses ISO weekdays',
  describeReminderText(
    reminder({ kind: 'weekly', descriptor: descriptor({ kind: 'weekly', time: '18:00', timeZone: 'UTC', weekdays: [7, 1] }) }),
    'UTC',
    { locale: 'en', t: en },
  ),
  'Weekly · Mon, Sun 18:00 (UTC)',
)
equal(
  'reminder every seconds',
  describeReminderText(reminder({ kind: 'every', descriptor: descriptor({ kind: 'every', everySeconds: 5400 }) }), 'UTC', {
    locale: 'en',
    t: en,
  }),
  'Every 1 hour 30 minutes',
)
equal(
  'reminder every minutes only',
  describeReminderText(reminder({ kind: 'every', descriptor: descriptor({ kind: 'every', everySeconds: 3600 }) }), 'UTC', {
    locale: 'en',
    t: en,
  }),
  'Every 1 hour',
)
equal(
  'reminder after seconds zh',
  describeReminderText(reminder({ kind: 'after', descriptor: descriptor({ kind: 'after', afterSeconds: 30 }) }), 'UTC', {
    locale: 'zh',
    t: zh,
  }),
  '一次性 · 创建后 30 秒',
)
equal(
  'reminder cron keeps the expression',
  describeReminderText(
    reminder({ kind: 'cron', descriptor: descriptor({ kind: 'cron', cron: '*/15 * * * *', timeZone: 'UTC' }) }),
    'UTC',
    { locale: 'en', t: en },
  ),
  'Cron */15 * * * * (UTC)',
)
equal(
  'reminder at renders the wall clock',
  describeReminderText(
    reminder({
      kind: 'at',
      scheduledAt: '2026-11-02T01:00:00.000Z',
      descriptor: descriptor({ kind: 'at', at: '2026-11-02T01:00:00.000Z' }),
    }),
    'UTC',
    { locale: 'en', t: en },
  ),
  'Once · Nov 2, 2026, 09:00 AM',
)
equal(
  'reminder falls back to the stored rule when no descriptor exists',
  describeReminderText(reminder({ descriptor: null, rule: '原始规则' }), 'UTC', { locale: 'en', t: en }),
  '原始规则',
)
equal(
  'reminder without descriptor and without rule',
  describeReminderText(reminder({ descriptor: null, rule: '' }), 'UTC', { locale: 'en', t: en }),
  en('reminder.ruleUnknown'),
)

/* ------------------------------------------------------- labels and statuses */

equal('run status zh', statusLabel('waiting-approval', zh), '等待审批')
equal('run status en', statusLabel('waiting-approval', en), 'Waiting for approval')
equal('run status unknown stays raw', statusLabel('mystery', en), 'mystery')
equal('trigger zh', triggerLabel('catchup', zh), '补跑')
equal('trigger en', triggerLabel('catchup', en), 'Catch-up')
equal('session mode zh', sessionModeLabel('persistent', zh), '持续会话')
equal('session mode en', sessionModeLabel('persistent', en), 'Persistent session')
equal('preset builtin en', presetLabel({ value: 'read-only', name: 'read-only' }, en), 'Read-only')
equal('preset builtin zh', presetLabel({ value: 'workspace-write', name: 'workspace-write' }, zh), '工作区内修改')
equal('preset keeps the Host name', presetLabel({ value: 'x', name: 'Custom preset' }, en), 'Custom preset')

/* ------------------------------------------------------------ user content */

// The template's name and one-line description are plugin UI; the prompt is the
// user-visible instruction that stays as authored.
equal('template name en', templateName({ id: 'ai-news-html', name: 'AI 新闻 HTML 日报' }, en), 'Daily AI news HTML brief')
equal('template name zh', templateName({ id: 'ai-news-html', name: 'AI 新闻 HTML 日报' }, zh), 'AI 新闻 HTML 日报')
equal('unknown template keeps its own name', templateName({ id: 'mine', name: '我的模板' }, en), '我的模板')
includes('template description en is localised', templateDescription({ id: 'ai-news-html', description: '每天…生成 HTML' }, en), 'HTML')
equal('blank template name en', templateName({ id: 'blank', name: '空白任务' }, en), 'Blank task')
equal('default draft name en', draftTaskName({ id: 'blank' }, en), 'New task')
equal('default draft name zh', draftTaskName({ id: 'blank' }, zh), '新任务')
equal('copy suffix zh', copySuffix('zh'), '（副本）')
equal('copy suffix en', copySuffix('en'), ' (copy)')

/* --------------------------------------------------------------- diagnostics */

const withKey = describeError({ code: 'invalid_task', message: '任务名称不能为空', key: 'error.invalidTask' }, en)
includes('explicit key wins over the raw message', withKey.text, 'did not pass validation')
includes('raw message kept inside the localised sentence', withKey.text, '任务名称不能为空')
check('no duplicated detail when the sentence already carries it', withKey.detail === null, withKey.detail ?? 'null')

const coarse = describeError({ code: 'invalid_task', message: '提示词不能为空' }, en)
includes('coarse code still localised', coarse.text, 'validation')
includes('specific reason kept verbatim', `${coarse.text} ${coarse.detail ?? ''}`, '提示词不能为空')

const taskNotFound = describeError({ code: 'task_not_found', message: '任务不存在' }, en)
equal('transport code localised', taskNotFound.text, en('error.taskNotFound'))

const unknownProvider = describeError({ code: 'prompt_failed', message: 'DeepSeek 401: invalid api key' }, en)
includes('provider error keeps the original text', `${unknownProvider.text} ${unknownProvider.detail ?? ''}`, '401')
check('provider error gets a localised wrapper', unknownProvider.text !== unknownProvider.detail, unknownProvider.text)

const legacy = describeLegacyIssue({ code: 'permission_pair_unknown', params: { sandbox: 'workspace-write', approval: 'never' } }, en)
includes('legacy issue localised', legacy, 'workspace-write')
const legacyRaw = describeLegacyIssue({ code: 'something_new', params: {} }, en)
check('unknown legacy code stays visible', legacyRaw !== '', legacyRaw)

const runError = describeRunError({ code: 'timeout', message: '运行超时' }, en)
equal('run error code localised', runError.text, en('runError.timeout'))
const runErrorRaw = describeRunError({ code: 'weird', message: 'kaboom' }, en)
equal('unknown run error keeps the message', runErrorRaw.text, 'kaboom')

const banner = reminderBannerText('读取原生提醒失败：boom', 'reminder_read_failed', 'boom', en)
includes('reminder banner localised', banner, 'native reminders')
includes('reminder banner keeps the raw detail', banner, 'boom')

/* ----------------------------------------------------------------- reporting */

console.log(`\n${passes} checks passed, ${failures} failed`)
if (failures > 0) process.exit(1)
