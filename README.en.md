# DSH Task Center

[![CI](https://github.com/Platato-DA/dsh-task-center/actions/workflows/ci.yml/badge.svg)](https://github.com/Platato-DA/dsh-task-center/actions/workflows/ci.yml)
[![License: BSD-3-Clause](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)](LICENSE)

**Scheduled Agent execution, run history, and file artifacts inside DeepSeek Harness.**

[中文](README.md) · [Releases](https://github.com/Platato-DA/dsh-task-center/releases) · [Usage](docs/USAGE.md) · [Compatibility](docs/COMPATIBILITY.md) · [Upgrade safety](docs/UPGRADE-SAFETY.md)

An independent community plugin for **DeepSeek Harness 0.2.2-rc.5**
(`engines.dsh` constraint `>=0.2.1 <0.4.0`). Version **0.1.0-beta.4** is
the current public beta. The interface follows your DSH UI language: English
when DSH is English, Chinese when DSH is Chinese.

![Task Center installed in DSH](docs/screenshots/task-list.png)

These are screenshots of the maintainer's real macOS installation, supplied on
2026-10-31. The empty task list and “14 run records” reflect that installation;
they are not bundled sample data or a test-coverage claim.

## Interface language

The plugin does not keep a language preference of its own. It consumes the
locale DSH has already resolved, so switching the language in DSH settings
switches this page too. Switching is a re-render, not a reload: the draft you are
editing, the active tab, the search text, filters and open dialogs survive, and
the form is never reset to defaults.

- Supported: the `zh` and `en` locales DSH currently ships. Dictionaries are flat
  semantic keys (for example `task.create`); adding a language means adding one
  dictionary, not touching the UI code.
- Fallback belongs to the host: missing entries and unsupported languages follow
  DSH's fallback chain, and neither Chinese nor English rendering shows a raw key
  or `undefined`.
- Template cards localize their title and description and show the Chinese
  original prompt next to them, so "what the template is for" and "what actually
  runs" stay visibly separate. Built-in `task.prompt` text remains Chinese in this
  release and is not rewritten by a UI language switch.
- Your own data is never translated: saved task names and prompts, model ids,
  workspace names, file paths, raw logs, model output and historical runs render
  exactly as stored. A saved Chinese task stays Chinese under an English UI.
- Dates, times, weekdays, durations and byte sizes follow the active language.
  Time zones, cron, catch-up, timeouts and DST arithmetic are language-independent,
  and switching languages changes no scheduling result.

## Features

- One-off, interval, daily, weekly, and five-field cron schedules with per-task
  IANA time zones and latest-occurrence catch-up.
- Per-task model/reasoning selection, host workspace binding, permission presets,
  and independent or persistent sessions.
- Durable run history with outcome, timing, errors, tool activity, session links,
  and discovered file artifacts.
- Nine chat tools for task/run management, sharing the same engine as the UI.
- One native Automation entry containing both executable tasks and DSH's native
  conversation reminders. A delivered reminder records message delivery; an
  executable task records the Agent turn's outcome. Their stores stay separate.
- **Upgrade safety**: a mount that throws now degrades to "management UI only"
  with a retry affordance instead of a failed start; two consecutive failed
  starts switch to a safe mode that starts no scheduling, corrupt state files
  are set aside in place, and a state file from a newer version is mounted
  read-only rather than overwritten. Root causes and recovery steps are in
  [Upgrade safety](docs/UPGRADE-SAFETY.md).
- **Multi-agent orchestration** (0.1.0-beta.3): chain Agent steps into a DAG —
  `dependsOn` for ordering, per-step model/permission/timeout, optional review
  loop (the step output goes to a reviewer Agent; `PASS` mark passes, otherwise
  it re-runs with feedback up to N rounds), placeholders
  `{{steps.<id>.output}}`/`{{vars.<X>}}`/`{{feedback}}` to pass data between
  steps, per-step retry, manual or scheduled trigger, and three built-in
  templates. `flow_create`/`flow_update`/`flow_delete`/`flow_list`/`flow_run`/
  `flow_status`/`flow_cancel`/`flow_retry` in chat, and a "Flows" tab in the UI
  (definitions / run history / detail / JSON mode). See
  [docs/FLOWS-DESIGN.md](docs/FLOWS-DESIGN.md).

## Install

Use an initialized DSH Desktop installation **0.2.1 or newer, before 0.4.0**
(tested on 0.2.2-rc.5) and its matching `dsh` command. Launch Desktop once to
initialize it, then **fully quit the app** before installing. See the
[official Desktop command guide](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/README.md#terminal-command)
if `dsh` is unavailable in your terminal.

Download `dsh-external-dsh-task-center-0.1.0-beta.4.tgz` from
[Releases](https://github.com/Platato-DA/dsh-task-center/releases), then run from its
download directory:

```sh
dsh --version
# Expected: 0.2.1 ~ before 0.4.0
dsh plugin --profile <profile> add ./dsh-external-dsh-task-center-0.1.0-beta.4.tgz
```

Replace `<profile>` with your profile name, for example `desktop`. Reopen Desktop
and select the existing Automation page. `SHA256SUMS.txt` is provided with the
release. A pinned GitHub install is also available; `lib/` is committed, so
installation does not need a build script:

```sh
dsh plugin --profile <profile> add 'github:Platato-DA/dsh-task-center#v0.1.0-beta.4'
```

DSH's startup pre-check reads `engines.dsh`: a version outside the range is
disabled without an error dialog — the plugin simply disappears while the rest
of the profile keeps working. At runtime the plugin only warns about an unknown
DSH version; it does not block. To upgrade, `remove` first and then `add` — an
installed copy cannot be overwritten in place — then close and reopen the page
and run `npm run doctor -- --profile <profile>`. See
[Upgrade safety](docs/UPGRADE-SAFETY.md) and [Usage](docs/USAGE.md) for the full
sequence. Distribution is through GitHub; the package is not published to npm.

## Create a task

Use “新建任务” (New task) or “从模板新建” (From template). Select a model,
workspace, permission preset, time zone and schedule. Specify a concrete output,
such as `summary.md`. Save paused first, review the settings, then enable or run
once. Running a task uses your own configured model provider and can incur costs.

<details>
<summary>Installed task editor</summary>

![Task creation form](docs/screenshots/create-task.png)

</details>

The Agent can also use `task_create`, `task_list`, `task_get`, `task_update`,
`task_enabled`, `task_run`, `task_delete`, `run_list`, and `run_cancel`.
DSH's native `schedule_create` creates a conversation reminder.

## Beta boundaries

- DSH must remain running. Shutdown/sleep interrupts scheduling; recovery follows
  the task's missed-occurrence policy.
- A working directory is organizational; enforcement belongs to DSH permissions.
- Cancellation is best effort. Providers and detached commands may continue
  after the run record is finalized.
- The deadline is checked after preparation, on session events and on scheduler
  recovery. The beta.1 warning cited runs that were actually interrupted or
  manually cancelled before their deadlines. See the corrected
  [timeout investigation](docs/TIMEOUT-INVESTIGATION.md) and its verification scope.
- Artifact discovery is bounded and based on file modification time. A successful
  turn does not guarantee a correct or complete output.
- Actual installation screenshots are from macOS. See
  [compatibility and known limitations](docs/COMPATIBILITY.md).

## Develop

Use Node.js **22+** and pnpm **9.15.9**:

```sh
git clone https://github.com/Platato-DA/dsh-task-center.git
cd dsh-task-center
corepack enable
pnpm install --frozen-lockfile
pnpm gate
pnpm check:package
```

Run `pnpm verify:timeout --minutes=20` for an opt-in real 20-minute check of the
actual engine with instrumented, nonresponsive host seams and no real provider
calls. It covers hanging preparation, prompt and cancellation; it does not
replace prolonged live-provider acceptance.

`gate` runs type checking, engine/API regressions, the production build and a
client loader/component smoke test. It uses mocked host services and no model
calls. Package checks inspect and load the extracted installable artifact. CI
runs on Linux (Node 22/24) and macOS (Node 22), checks generated files against
source, and audits dependencies. These checks do not replace actual DSH UI or
provider acceptance.

Read [CONTRIBUTING.md](CONTRIBUTING.md), [architecture](docs/ARCHITECTURE.md),
and [SECURITY.md](SECURITY.md). Report ordinary problems in
[Issues](https://github.com/Platato-DA/dsh-task-center/issues), with private data
removed. Report vulnerabilities privately.

Licensed under [BSD-3-Clause](LICENSE), matching the existing package declaration.
See [third-party notices](THIRD_PARTY_NOTICES.md). This is not an official
DeepSeek product.
