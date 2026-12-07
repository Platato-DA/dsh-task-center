# Compatibility and known limitations / 兼容性与已知限制

## Supported scope

| Item | Public beta |
| --- | --- |
| Plugin | `0.1.0-beta.4` |
| DeepSeek Harness | Tested on `0.2.2-rc.5`; `engines.dsh` is `>=0.2.1 <0.4.0` |
| Actual installed screenshots | macOS Desktop, supplied by maintainer on 2026-10-31 |
| Development | Node.js 22+, pnpm 9.15.9 |
| Automated CI | Linux Node 22/24, macOS Node 22; workflow results are visible in Actions |
| UI language | Follows the DSH UI locale (`zh` / `en`); no plugin-level preference. Built-in template `task.prompt` text stays Chinese in this release |
| Distribution | GitHub source/tag and prebuilt Release `.tgz`; not npm |

`engines.dsh` is now a range wide enough to survive a normal DSH patch release,
not a per-version lock. DSH's session, permission and native slot APIs are still
evolving, and a narrow range once turned one Host update into a plugin that the
startup pre-check silently disabled (`disabling profile plugin <id>` on stderr,
the rest of the profile unaffected — users saw "the plugin disappeared"). The
lower bound is therefore the oldest API generation this build still supports,
and the upper bound stops before the next breaking minor.

At runtime the plugin **only warns, it does not block**. The Host does not expose
its own version to plugins (there is no `app` service and no `DSH_VERSION`), so
the plugin probes capabilities and treats a missing version as `unknown`. A
version at or above `0.3.0` is reported as `untested-newer` in a strip on the
page; `unknown` runs silently. Neither verdict prevents loading. The compatibility
record in this table plus CI remains the real evidence, not the range itself.
Passing unit tests elsewhere does not establish host compatibility. Windows,
Linux Desktop and web-profile UI acceptance have not been completed for this
release.

### Language surface

The plugin renders its own dictionaries for the DSH `zh` and `en` locales and
formats dates, weekdays, durations and byte sizes per locale. Schedule and
reminder records stay structured, so the displayed summary changes with the
language while the stored rule does not. User data — task names and prompts,
model ids, workspace names, paths, logs, model output and history — is never
translated. Adding a language means adding one dictionary to `src/shared/i18n.ts`;
which locales the host offers is still the host's decision. Automated evidence is
recorded in [UI-I18N-VERIFICATION.md](UI-I18N-VERIFICATION.md); a live-install
language-switch matrix there is still pending maintainer confirmation.

## Known limitations

1. **Process-bound scheduler.** DSH must be running. App shutdown, OS sleep,
   suspended event loops and machine downtime can delay execution. There is no
   external daemon or hard real-time guarantee.
2. **Timeout verification scope.** The beta.1 warning was corrected after the
   source records showed interruption/cancellation before the configured
   20-minute deadline. Beta.2 enforces captured deadlines across preparation,
   session events and scheduler recovery, and isolates cancelled persistent
   sessions. See the [investigation and elapsed-time evidence](TIMEOUT-INVESTIGATION.md).
   Timers cannot run while the process/event loop is suspended. No prolonged
   live-model acceptance or hard real-time guarantee is claimed.
3. **Best-effort stopping.** A timeout/cancelled record does not prove a provider
   or detached command has stopped. Retries and queued runs can produce repeated
   side effects; task authors must design for idempotency.
4. **Artifact heuristics.** Discovery uses file modification times (with a one
   second tolerance), depth 3 and at most 500 files. Hidden entries, symlinks and
   common build directories are skipped. It may miss deeper outputs or include
   unrelated concurrent edits. A successful model turn does not validate outputs.
5. **Local state.** Task prompts, paths and output summaries are unencrypted JSON.
   Writes go through a temporary file, `fsync` and an atomic rename; a refused
   write returns `false` instead of throwing, so a full disk loses that change
   rather than failing the mount. A state file larger than 64 MB is set aside,
   and one written by a newer plugin version is left byte-for-byte in place and
   mounted read-only. Keep private backups. History is bounded (default 300),
   and clearing history removes the associated preview links, not the files.
6. **Native reminders.** Their host service has no pause switch. The UI disables
   that action explicitly. Updates use compare-and-set; conflicting edits require
   refresh. Deletion does not recall a message already queued for delivery.
7. **Permissions.** Presets apply to task sessions. Legacy unmatched permission
   pairs remain visible for review; they are not silently upgraded. Workspace
   folders do not replace the host's permission controls. Human approval can wait
   until timeout when no person is present.
8. **Preview restrictions.** Active HTML/SVG/XML previews have no script capability
   or same-origin access. External images, scripts and fonts may be blocked;
   self-contained artifacts work best.
9. **Cron subset.** Five fields, at least one minute; no seconds, `L/W/#`, or month
   names. DST gaps skip missing wall times; repeated wall times choose the earlier
   instant. Unusual non-hour DST changes have not received real-host acceptance.
10. **Host-dependent execution.** Missing models, removed workspaces or absent
    per-agent/permission services fail visibly. The plugin has no model fallback,
    provider credential setup or automatic environment repair.
11. **UI and accessibility.** Existing installed UI screenshots and component
    smoke checks are available. No independent accessibility audit, broad device
    matrix or extended reliability soak test is claimed.

## Verification levels

- Source review, type checking, deterministic regressions, build, client smoke,
  dependency audit and package verification are repeatable repository checks.
- The supplied screenshots establish that the plugin has been installed and its
  page/form displayed on the maintainer's Mac.
- Earlier development notes record live execution exercises. They contain
  private local details and are not published as a fresh acceptance result.
- This release preparation does not make a new paid model request or modify the
  maintainer's real task store.

The project is suitable for an explicitly labeled public beta. Stable 1.0 should
wait for independent installation feedback and a wider real-host compatibility
and reliability assessment, including prolonged live-provider acceptance.
