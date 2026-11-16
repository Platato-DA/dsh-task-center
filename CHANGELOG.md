# Changelog

## 0.1.0-beta.3 — 2026-11-15

- **Multi-agent orchestration engine** (`src/host/flow.ts`): chain Agent steps
  into a DAG. Each step can specify its own model, reasoning effort, permission
  preset and timeout; steps run as guest Tasks through the existing engine, so
  they share the same run history, artifact scanning and session handling.
- Optional per-step **review loop**: the step output is sent to a reviewer
  Agent; a `PASS` mark (exact line, configurable via `passMarker`) passes,
  otherwise the step re-runs with the reviewer's feedback, up to `maxRounds`.
- Placeholders to pass data between steps: `{{steps.<id>.output}}`,
  `{{steps.<id>.files}}`, `{{steps.<id>.status}}`, `{{vars.<X>}}`, `{{feedback}}`,
  `{{produced.*}}`. Unknown placeholders are kept verbatim.
- Flow tools: `flow_create`, `flow_update`, `flow_delete`, `flow_list`,
  `flow_run`, `flow_status`, `flow_cancel`, `flow_retry` (retry a finished step
  and re-run downstream dependents).
- Flow API ops: `flow.save/delete/enabled/duplicate/run.now`, `flowrun.cancel`,
  `flowruns.list/detail/clear`, `flowrun.step.retry`.
- Flow UI (`src/client/flows.tsx`): definitions / run history / run detail with
  expandable per-step output, artifacts and logs; FlowEditor in form or JSON
  mode; RunVarsModal collects `{{vars.*}}` with required-key validation;
  templates picker localized; artifact download uses `fetch` + Blob (replaces
  a plain link that was not clickable inside the panel).
- Three built-in templates (`src/host/flow-templates.ts`): report pipeline,
  parallel summit, deep-dive review.
- Store persists `flows` and `flowRuns` alongside tasks and runs; invalid
  records are skipped on load; `isFlowRecord`/`isFlowRunRecord` validate
  schedule shape and time zone.
- Fixes after three review rounds: run-settled steps survive mid-run edits
  (marked failed instead of stuck `launched`), review verdict uses an
  anchored line match instead of a substring, persisted corrupt flows are
  disabled instead of poisoning the scheduler, flow-run caches are pruned
  on finish/cancel, `retryStep` resets the review cycle counter instead of
  the step round, the engine timer re-arms after a callback throws, and
  `flow.save` validates the payload shape.
- Interface language follows DSH (see the Unreleased notes below for details).

## 0.1.0-beta.2 — interface language follows DSH

- Follow the DSH UI locale (`zh` / `en`) instead of hard-coded Simplified Chinese:
  the client injects the host `locale` service, registers a `task-center`
  dictionary in an effect, and puts `locale: 'task-center'` on both `main`
  registrations, so the host's `t` and locale revision drive the page.
- Translate the full controlled surface: navigation, filters, counts, empty and
  loading states, task cards, run list and details, task form, template cards,
  reminder cards/details/history, confirmations, toasts, validation messages,
  titles, placeholders, `aria-label`s and hidden branches.
- Format schedules, reminders, dates, weekdays, durations, numbers and byte sizes
  per locale, replacing the position-dependent `shortTime(...).slice(11)`. Time
  zone, cron, catch-up, timeout and DST arithmetic are unchanged.
- Keep user data verbatim: saved names/prompts, model ids, workspace names, paths,
  raw logs, model output and historical runs are never translated. Built-in
  template prompts stay Chinese; cards now state that boundary explicitly.
- Carry host diagnostics as `code` + optional `key`/`params` (`ApiErr`, reminder
  errors, `legacyIssueDetails`, run errors) with the original message kept as the
  fallback; reminder rows expose a structured `ReminderDescriptor` and a
  `titleMissing` flag instead of a pre-formatted Chinese rule.
- Switch languages without losing interaction state: no `key={locale}`, no
  remount, drafts, tabs, search, filters and dialogs survive; plugin-generated
  names (new draft default name, duplicate suffix) are decided once at creation.
- Extend the automated checks: `tests/i18n.test.ts` (dictionary parity, plurals,
  formatters, schedule/reminder text, error mapping), and a rewritten client
  smoke harness with a locale service, context/`useSyncExternalStore` stand-ins,
  zh/en rendering, switch-keeps-draft, dictionary disposal and the existing
  native-takeover/unload assertions.

## 0.1.0-beta.2 — 2026-10-31

- Enforce each run's captured deadline when asynchronous preparation returns,
  when a session event arrives, and when the scheduler resumes. Late completion
  events cannot bypass a delayed timeout callback.
- Start a fresh persistent session after timeout or cancellation, so a delayed
  end event from the previous run cannot terminate the next queued run.
- Guard late session-helper results and resumed watchdog ticks against writes
  after a timeout, disposal or generation change.
- Save the configured timeout and absolute deadline in run history and show
  them in run details. Existing records remain readable.
- Add deadline-boundary, delayed-callback, nonresponsive-cancellation and
  persistent-session regressions, plus an opt-in real elapsed-time verifier
  using instrumented host seams without a real model provider.
- Correct the beta.1 historical warning: the cited 20-minute runs were
  interrupted or manually cancelled before their deadlines. Those records did
  not establish an overdue 20-minute timeout. See the
  [investigation](docs/TIMEOUT-INVESTIGATION.md).

## 0.1.0-beta.1 — 2026-10-31

First public beta for DeepSeek Harness **0.2.1-rc.5**.

- Run scheduled Agent tasks with per-task models, reasoning effort, workspaces,
  permission presets, independent or persistent sessions, and saved artifacts.
- Support one-off, interval, daily, weekly, and five-field cron schedules with
  IANA time zones, missed-run catch-up, retries, cancellation, and timeouts.
- Combine executable tasks and native conversation reminders in the existing
  Automation page while keeping their storage and behavior separate.
- Provide nine chat tools for task and run management.
- Protect artifact previews with recorded-file authorization, real-path checks,
  internal-file exclusions, and sandbox policies for active content.
- Disable diagnostic operations by default; prevent GET probes from creating
  sessions; handle both synchronous and asynchronous cancellation errors.
- Preserve a backup before repairing partially invalid task stores and write
  task state with owner-only file permissions on Unix.
- Remove an unused Cordis peer declaration; host services are injected without
  importing or installing a second framework instance.
- Add Chinese and English documentation, real installed screenshots, a license,
  contribution and security policies, issue templates, CI, and package checks.

This is a beta, with the boundaries listed in [compatibility and known
limitations](docs/COMPATIBILITY.md). There is no stable 1.0 release yet.
