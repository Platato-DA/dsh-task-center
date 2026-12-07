/**
 * Shared wire contract between the Host task engine and the browser manager UI.
 * Nothing here imports a DSH package: both halves stay dependency-free so the
 * Host bundle keeps working across DSH patch versions.
 */
import type {
  ReminderDelivery,
  ReminderHistory,
  ReminderRow,
  ReminderTimingChange,
} from '../host/reminders.ts'
import type { BootReport } from '../host/boot.ts'

export type { ReminderDelivery, ReminderHistory, ReminderRow, ReminderTimingChange, BootReport }

/** Real execution state of one run — delivery is never reported as success. */
export type RunStatus =
  | 'queued'
  | 'running'
  | 'waiting-approval'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'timeout'

/** Why a run exists, kept separate from its status. `flow` = an orchestration step. */
export type RunTrigger = 'schedule' | 'catchup' | 'manual' | 'retry' | 'flow'

/** Independent: a fresh Session per run. Persistent: one dedicated Session reused. */
export type SessionMode = 'independent' | 'persistent'

/** What to do when a scheduled occurrence was missed while DSH was not running. */
export type MissedPolicy = 'catchup' | 'skip'

/** Timing shapes the form offers; `cron` covers everything the presets do not. */
export type ScheduleKind = 'once' | 'interval' | 'daily' | 'weekly' | 'cron'

export interface ScheduleSpec {
  kind: ScheduleKind
  /** ISO instant for `once`. */
  at?: string | null
  /** Fixed interval length in minutes for `interval`. */
  everyMinutes?: number | null
  /** Local `HH:mm` wall-clock time inside the task time zone for daily/weekly. */
  time?: string | null
  /** ISO weekdays 1=Monday .. 7=Sunday for `weekly`. */
  weekdays?: number[] | null
  /** Five-field cron in the task time zone. */
  cron?: string | null
}

export interface ModelChoice {
  provider: string
  model: string
}

/** One thinking level a provider publishes for a model. */
export interface ReasoningEffortOption {
  id: string
  name: string
  description?: string
}

/** What the provider really advertises: never invent levels the model lacks. */
export interface ReasoningOffer {
  efforts: ReasoningEffortOption[]
  defaultEffort?: string
}

/** A Host-registered workspace the task may run inside. */
export interface WorkspaceEntry {
  id: string
  title: string
  path: string
}

/** One Host permission preset (the native three-mode table). */
export interface PermissionEntry {
  value: string
  name: string
  description?: string
}

/** How a task's working folder was chosen. */
export type WorkspaceSource = 'workspace' | 'custom' | 'task-dir'

/** Where a task's model pin came from. */
export type ModelSource = 'default' | 'explicit' | 'legacy'

/** Whether the permission knobs still match a Host preset. */
export type PermissionSource = 'preset' | 'legacy'

export interface ArtifactRef {
  /** Absolute Host path of a file the run produced or refreshed. */
  path: string
  size: number
  /** ISO mtime. */
  mtime: string
}

export interface RunLogEntry {
  at: string
  level: 'info' | 'warn' | 'error'
  text: string
}

export interface Task {
  id: string
  name: string
  prompt: string
  /** Absolute Host paths of reference files attached at creation time. */
  attachments: string[]
  /** Pinned model. New tasks freeze the Host default at creation time. */
  model: ModelChoice | null
  /** `default` = frozen from the Host default at creation, `explicit` = chosen, `legacy` = pre-migration task. */
  modelSource: ModelSource
  /**
   * Thinking level forwarded with the model choice; `null` keeps the provider
   * default. Only offered when the selected model publishes its levels, so the
   * control is never a switch that does nothing.
   */
  reasoningEffort: string | null
  /**
   * Host-registered workspace the run executes in. When set, the Host resolves
   * the directory from the registry so a rename or move follows automatically.
   */
  workspaceId: string | null
  /** Absolute path used when `workspaceId` is null (custom path or the per-task folder). */
  workspace: string | null
  /** Which of the three folder choices this task uses. */
  workspaceSource: WorkspaceSource
  sessionMode: SessionMode
  /** Dedicated Session id, only for `persistent` mode. */
  sessionId: string | null
  /**
   * Model pin the current persistent Session was created with. A Session keeps
   * the model of its last request, so a changed pin needs a new Session to take
   * effect — this is what makes "switch back to follow the Host default" real.
   */
  sessionModelKey: string | null
  /**
   * Host permission preset applied to this task's Session (the native three
   * modes). `null` means the legacy knob pair below still drives the run.
   */
  permissionPreset: string | null
  /** `preset` when the knobs match a Host preset, `legacy` when they do not. */
  permissionSource: PermissionSource
  /**
   * Legacy knob pair from before preset support. Kept verbatim so an old task
   * never silently changes behaviour; it only drives the run while
   * `permissionPreset` is null.
   */
  permission: {
    /** `ask` waits for a human and therefore normally ends in the run timeout. */
    approval: 'ask' | 'never'
    sandbox: 'read-only' | 'workspace-write' | 'danger-full-access'
  }
  schedule: ScheduleSpec
  /** IANA zone the schedule is authored and evaluated in. */
  timeZone: string
  /** Validity window start (ISO); `null` means "from now on". */
  startAt: string | null
  /** Validity window end (ISO); `null` means "no end". */
  endAt: string | null
  missedPolicy: MissedPolicy
  enabled: boolean
  /** Failure retries per run (missed-run catch-up is a separate concept). */
  maxRetries: number
  /** Hard run timeout; the run is cancelled and recorded as `timeout`. */
  timeoutMinutes: number
  createdAt: string
  updatedAt: string
  /** Cached next occurrence (ISO) so the tick loop stays cheap. */
  nextRunAt: string | null
  lastRunAt: string | null
  lastRunStatus: RunStatus | null
  /** Last failure surfaced as the card's exception hint. */
  lastError: { message: string; at: string } | null
  /** Template this task was created from, if any. */
  templateId: string | null
  /**
   * Migration notes the editor must show until the user confirms them, e.g. a
   * legacy task whose permission pair matches no Host preset. Never silent.
   */
  legacyIssues: string[]
  /**
   * Structured form of the same review notes, so the UI can translate them
   * instead of parroting the Host's Chinese sentence. Absent on old data.
   */
  legacyIssueDetails?: LegacyIssue[]
}

/** One migration note: a stable code plus the values the sentence interpolates. */
export interface LegacyIssue {
  code: 'permission_pair_unknown' | 'workspace_unregistered' | 'model_unpinned' | string
  params?: Record<string, string | number>
}

export interface Run {
  id: string
  taskId: string
  taskName: string
  status: RunStatus
  trigger: RunTrigger
  /** Planned occurrence this run serves (null for manual runs). */
  scheduledFor: string | null
  createdAt: string
  startedAt: string | null
  endedAt: string | null
  durationMs: number | null
  /** Runtime limit captured when execution starts; absent on legacy records. */
  timeoutMinutes?: number
  /** Absolute execution deadline; absent on legacy records or queued runs. */
  timeoutAt?: string
  sessionId: string | null
  sessionMode: SessionMode
  /**
   * Working folder this run executed in, recorded at enqueue. Artifact previews
   * authorize against this instead of the task's *current* folder, so history
   * keeps working after the task is edited or deleted.
   */
  workspace: string
  /** Exact model configuration this run actually asked for. */
  modelSnapshot: { provider: string; model: string; reasoningEffort: string | null } | null
  /** Permission preset this run applied; `null` when the legacy pair was used. */
  permissionPreset: string | null
  /** 1 for the first attempt; increments on retry. */
  attempt: number
  /** When a bounded failure retry is due; persisted so a restart keeps it. */
  retryAt: string | null
  error: { message: string; code: string | null } | null
  /** Final assistant text of the turn (bounded). */
  output: string | null
  artifacts: ArtifactRef[]
  tools: Array<{ name: string; title: string }>
  log: RunLogEntry[]
  /**
   * Orchestration lineage of a step run. Absent on plain task runs. The taskId
   * of a flow step run is a per-step guest id (`flow:<flowRunId>:<stepId>`),
   * never a Task id, so `flowMeta` is how the UI links the run back to its flow.
   */
  flowMeta?: { flowId: string; flowRunId: string; stepId: string; role: 'step' | 'review' }
}

export interface ModelCatalogEntry {
  provider: string
  model: string
  label: string
  inputModalities?: string[]
  /** Thinking levels the provider publishes for this model, if any. */
  reasoning: ReasoningOffer | null
}

export interface TaskTemplate {
  id: string
  name: string
  description: string
  task: Partial<Task> & { name: string; prompt: string }
}

/* ================================================================ flows */

/**
 * What a failed step does to the rest of the DAG. `stop` halts new launches
 * (running steps still settle); `continue` lets independent branches finish.
 */
export type StepFailPolicy = 'stop' | 'continue'

/**
 * One orchestration step: a prompt template plus its DAG position and optional
 * per-step overrides. `review` turns the step into an evaluator–optimizer loop:
 * the step's producer run is judged by a reviewer run, and a FAIL verdict feeds
 * the review text back into the next producer round (bounded by `maxRounds`).
 */
export interface FlowStep {
  /** Stable id inside the flow, referenced by `dependsOn` and templates. */
  id: string
  name: string
  /**
   * Prompt template. Placeholders: `{{vars.X}}`, `{{flow.name}}`,
   * `{{flow.trigger}}`, `{{step.id}}`, `{{step.round}}`,
   * `{{steps.<id>.output}}`, `{{steps.<id>.files}}`, `{{feedback}}`.
   * Unknown placeholders are left verbatim.
   */
  prompt: string
  /** Step ids that must succeed before this step launches; `[]` = entry step. */
  dependsOn: string[]
  onFail: StepFailPolicy
  /** Per-step runtime cap; absent = the flow's defaultTimeoutMinutes. */
  timeoutMinutes?: number | null
  /** Per-step model pin; absent = the Host default at launch time. */
  model?: ModelChoice | null
  reasoningEffort?: string | null
  /** Per-step Host permission preset; absent = the flow-level / legacy pair. */
  permissionPreset?: string | null
  review?: ReviewSpec | null
}

export interface ReviewSpec {
  /**
   * Reviewer prompt template. In addition to step placeholders it sees
   * `{{produced.output}}` and `{{produced.files}}` of the current round.
   */
  prompt: string
  /** Verdict marker: the review passes when its output contains this token. */
  passMarker: string
  /** Hard cap on producer→review cycles (1..5). */
  maxRounds: number
  model?: ModelChoice | null
  reasoningEffort?: string | null
  permissionPreset?: string | null
  timeoutMinutes?: number | null
}

/** An orchestration definition: a DAG of agent steps plus an optional schedule. */
export interface Flow {
  id: string
  name: string
  description: string
  steps: FlowStep[]
  enabled: boolean
  schedule: ScheduleSpec | null
  /** IANA zone for the schedule and display. */
  timeZone: string
  missedPolicy: MissedPolicy
  /** Validity window (ISO); null = unbounded. */
  startAt: string | null
  endAt: string | null
  /** Fallback run timeout for steps that do not set their own. */
  defaultTimeoutMinutes: number
  /** Workspace selection, same semantics as Task. */
  workspaceId: string | null
  workspace: string | null
  workspaceSource: WorkspaceSource
  /** Flow-level permission preset; step-level preset wins when both exist. */
  permissionPreset: string | null
  permission: { approval: 'ask' | 'never'; sandbox: 'read-only' | 'workspace-write' | 'danger-full-access' }
  /** Caller-supplied variables, merged into `{{vars.*}}` at run start. */
  vars: Record<string, string>
  createdAt: string
  updatedAt: string
  nextRunAt: string | null
  lastRunAt: string | null
  lastRunStatus: FlowRunStatus | null
  lastError: { message: string; at: string } | null
}

export type FlowRunStatus = 'running' | 'succeeded' | 'failed' | 'cancelled' | 'interrupted'

export type FlowStepStatus =
  | 'pending'
  | 'launched'
  | 'reviewing'
  | 'succeeded'
  | 'failed'
  | 'skipped'
  | 'cancelled'

export interface FlowStepRun {
  stepId: string
  status: FlowStepStatus
  /** Every Run id this step produced (round attempts + review runs), in order. */
  runIds: string[]
  /**
   * Producer attempt counter for this flow run. Monotonic across manual
   * retries — it feeds guest ids (`flow:<id>:<step>:r<round>`) so rounds must
   * never be reused or guest ids collide. NOT the same as "rounds within the
   * current review cycle": `reviewRounds` tracks that; `reviewCycleRounds`
   * is what `maxRounds` compares against.
   */
  round: number
  /** Completed review rounds. */
  reviewRounds: number
  /**
   * Rounds produced within the CURRENT review cycle. Reset by `retryStep` so
   * a manually retried step gets a fresh `maxRounds` budget; left untouched
   * by `retryStep` for succeeded steps that keep their history.
   */
  reviewCycleRounds?: number
  verdict: 'pass' | 'fail' | null
  /** Clipped producer output captured for downstream injection and display. */
  output: string | null
  artifactPaths: string[]
  /**
   * Run id that produced `output`/`artifactPaths` (the last settled producer
   * run). The artifact endpoint needs a concrete runId, and runIds mixes
   * producer + review runs so it cannot be inferred reliably.
   */
  outputRunId?: string
  error: string | null
}

export interface FlowRun {
  id: string
  flowId: string
  flowName: string
  status: FlowRunStatus
  trigger: RunTrigger
  /** Planned occurrence for scheduled/catchup triggers. */
  scheduledFor: string | null
  createdAt: string
  startedAt: string | null
  endedAt: string | null
  durationMs: number | null
  vars: Record<string, string>
  steps: FlowStepRun[]
  error: string | null
  log: RunLogEntry[]
}

export interface FlowTemplate {
  id: string
  name: string
  description: string
  flow: Partial<Flow> & { name: string; steps: FlowStep[] }
}

/** One consistent snapshot the manager UI renders from. */
export interface StateSnapshot {
  now: string
  timeZone: string
  tasks: Task[]
  runs: Run[]
  flows: Flow[]
  flowRuns: FlowRun[]
  models: ModelCatalogEntry[]
  templates: TaskTemplate[]
  flowTemplates: FlowTemplate[]
  /** True while DSH is still binding the web listener. */
  ready: boolean
  limits: { maxConcurrentRuns: number; runHistory: number }
  /** Native Session reminders, merged for display only (never copied). */
  reminders: ReminderRow[]
  /** Non-null when the Host reminder service failed; tasks stay usable. */
  reminderError: string | null
  /** Stable code for `reminderError` (absent on older payloads). */
  reminderErrorCode?: string | null
  /** The lower-level failure text behind `reminderError`, for diagnosis. */
  reminderErrorDetail?: string | null
  /** Host-registered workspaces the editor offers. */
  workspaces: WorkspaceEntry[]
  /** Directory the Host would default to, shown as the first suggestion. */
  workspaceDefault: string | null
  /** Native permission presets (read-only / workspace-write / danger-full-access). */
  permissions: PermissionEntry[]
  /** Preset new sessions would get, for the editor's default selection. */
  permissionDefault: string | null
  /** Non-null when a catalog read failed; the rest of the page still works. */
  workspaceError: string | null
  permissionError: string | null
  /**
   * Wire protocol this payload was built with. The browser compares it before
   * rendering: after an update the open tab still runs the *old* client bundle,
   * and a payload it cannot read is a white page. Absent on builds before the
   * field existed, which the client treats as "same generation".
   */
  protocol?: number
  /** Build identity, for the "restart DSH" panel and the bug report. */
  pluginVersion?: string
  /**
   * Boot ledger: safe mode, upgrade detection, the failure that stopped the
   * last mount. Absent when the Host half is too old to have one.
   */
  boot?: BootState
}

/**
 * Boot ledger as the page sees it. `engineStarted` is the honest signal: safe
 * mode can serve the page while the scheduler is deliberately not running.
 */
export interface BootState extends BootReport {
  engineStarted: boolean
  /** Non-null when the running DSH is outside the version this build verified. */
  dshWarning?: string | null
}

export type ApiRequest =
  | { op: 'state' }
  | { op: 'boot.reset' }
  | { op: 'task.save'; task: Task }
  | { op: 'task.delete'; id: string }
  | { op: 'task.enabled'; id: string; enabled: boolean }
  | { op: 'task.bulk'; ids: string[]; action: 'enable' | 'pause' | 'delete' }
  | { op: 'task.duplicate'; id: string; suffix?: string }
  | { op: 'run.now'; id: string }
  | { op: 'run.cancel'; runId: string }
  | { op: 'run.retry'; runId: string }
  | { op: 'runs.list'; filter?: RunFilter }
  | { op: 'run.detail'; runId: string }
  | { op: 'runs.clear' }
  | { op: 'models' }
  | { op: 'timezones' }
  | { op: 'tick'; now?: string }
  | { op: 'open.run'; runId: string }
  | { op: 'debug' }
  | { op: 'graph' }
  | { op: 'tools'; sessionId?: string }
  | { op: 'verify.chat'; name?: string; prompt?: string }
  | { op: 'reminder.history'; id: string; sessionId: string; limit?: number }
  | { op: 'reminder.update'; id: string; sessionId: string; title?: string; prompt?: string; change?: ReminderTimingChange }
  | { op: 'reminder.delete'; id: string; sessionId: string }
  | { op: 'session.permission'; sessionId: string }
  | { op: 'workspaces' }
  | { op: 'permissions' }
  | { op: 'workspace.create'; path: string }
  | { op: 'flow.save'; flow: Flow }
  | { op: 'flow.delete'; id: string }
  | { op: 'flow.enabled'; id: string; enabled: boolean }
  | { op: 'flow.duplicate'; id: string; suffix?: string }
  | { op: 'flow.run.now'; id: string; vars?: Record<string, string> }
  | { op: 'flowrun.cancel'; flowRunId: string }
  | { op: 'flowrun.step.retry'; flowRunId: string; stepId: string }
  | { op: 'flowruns.list'; filter?: FlowRunFilter }
  | { op: 'flowrun.detail'; flowRunId: string }
  | { op: 'flowruns.clear'; flowId?: string }

export interface FlowRunFilter {
  status?: FlowRunStatus | 'all'
  flowId?: string | 'all'
  limit?: number
}

export interface RunFilter {
  status?: RunStatus | 'all'
  trigger?: RunTrigger | 'all'
  taskId?: string | 'all'
  limit?: number
}

export interface ApiOk<T> {
  ok: true
  value: T
}

export interface ApiErr {
  ok: false
  code: string
  /** Host-side sentence; shown verbatim when no translation applies. */
  message: string
  /**
   * Optional semantic key + interpolation values for known diagnostics. The
   * message stays the fallback, so an older client never shows a blank error.
   */
  key?: string
  params?: Record<string, string | number>
}

export type ApiResult<T> = ApiOk<T> | ApiErr
