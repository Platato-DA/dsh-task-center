window.__ModuleLoader__.load({
	id: "@dsh-external/dsh-task-center",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		"use strict";
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
		var __export = (target, all) => {
		  for (var name2 in all)
		    __defProp(target, name2, { get: all[name2], enumerable: true });
		};
		var __copyProps = (to, from, except, desc) => {
		  if (from && typeof from === "object" || typeof from === "function") {
		    for (let key of __getOwnPropNames(from))
		      if (!__hasOwnProp.call(to, key) && key !== except)
		        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
		  }
		  return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
		  // If the importer is in node compatibility mode or this is not an ESM
		  // file that has been converted to a CommonJS file using a Babel-
		  // compatible transform (i.e. "__esModule" has not been set), then set
		  // "default" to the CommonJS "module.exports" for node compatibility.
		  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
		  mod
		));
		var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
		var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

		// src/client/index.tsx
		var index_exports = {};
		__export(index_exports, {
		  NS: () => NS,
		  TaskCenterPage: () => TaskCenterPage,
		  apply: () => apply,
		  inject: () => inject,
		  name: () => name,
		  source: () => source
		});
		module.exports = __toCommonJS(index_exports);
		var React4 = __toESM(require("react"), 1);

		// src/shared/i18n.ts
		var zh = {
		  "app.title": "\u81EA\u52A8\u5316\u4EFB\u52A1",
		  "app.subtitle": "\u81EA\u52A8\u6267\u884C\u4EFB\u52A1\u5230\u70B9\u771F\u6B63\u8DD1\u8D77\u6765\u5E76\u843D\u76D8\u4EA7\u7269\uFF1B\u5BF9\u8BDD\u63D0\u9192\u7531\u539F\u751F schedule \u670D\u52A1\u6295\u9012\u56DE\u539F\u4F1A\u8BDD\u3002\u5F53\u524D\u65F6\u533A {zone}",
		  "app.connecting": "\u6B63\u5728\u8FDE\u63A5\u2026",
		  "boot.upgraded": "\u63D2\u4EF6\u5DF2\u66F4\u65B0\u5230 {version}\uFF08\u4E4B\u524D {previous}\uFF09",
		  "boot.safeTitle": "\u5B89\u5168\u6A21\u5F0F\uFF1A\u8C03\u5EA6\u672A\u542F\u52A8",
		  "boot.safeBody": "\u4E0A\u6B21\u542F\u52A8\u6CA1\u6709\u8D70\u5B8C\uFF0C\u4E3A\u907F\u514D\u53CD\u590D\u5D29\u6E83\uFF0C\u672C\u6B21\u53EA\u6302\u8F7D\u4E86\u7BA1\u7406\u754C\u9762\u3002\u539F\u56E0\uFF1A{detail}",
		  "boot.safeUnknown": "\u672A\u8BB0\u5F55\u5230\u5177\u4F53\u9519\u8BEF",
		  "boot.resume": "\u6062\u590D\u5B8C\u6574\u542F\u52A8",
		  "boot.resuming": "\u6B63\u5728\u6062\u590D\u2026",
		  "boot.resumed": "\u8C03\u5EA6\u4E0E\u7F16\u6392\u5DF2\u6062\u590D",
		  "boot.repaired": "\u72B6\u6001\u6587\u4EF6\u5DF2\u4ECE\u65E7\u7248\u672C\u4FEE\u590D\uFF1A{detail}",
		  "boot.future": "\u72B6\u6001\u6587\u4EF6\u6765\u81EA\u66F4\u9AD8\u7248\u672C\u7684\u63D2\u4EF6\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF0C\u672C\u6B21\u4E0D\u5199\u5165\uFF1A{detail}",
		  "boot.dshWarning": "{detail}",
		  "compat.title": "\u754C\u9762\u7F13\u5B58\u4E0E\u5BBF\u4E3B\u4E0D\u662F\u540C\u4E00\u4E2A\u7248\u672C",
		  "compat.body": "\u9875\u9762\u534F\u8BAE {found}\uFF0C\u5BBF\u4E3B\u534F\u8BAE {expected}\u3002\u5237\u65B0\u9875\u9762\u5373\u53EF\u52A0\u8F7D\u65B0\u754C\u9762\uFF1B\u5982\u679C\u5237\u65B0\u540E\u4ECD\u662F\u8FD9\u6837\uFF0C\u8BF7\u91CD\u542F DSH\u3002",
		  "compat.reload": "\u5237\u65B0\u9875\u9762",
		  "compat.copy": "\u590D\u5236\u8BCA\u65AD\u4FE1\u606F",
		  "compat.copied": "\u5DF2\u590D\u5236",
		  "crash.title": "\u8FD9\u4E2A\u9762\u677F\u6E32\u67D3\u5931\u8D25\u4E86",
		  "crash.body": "\u4EFB\u52A1\u4E0E\u8FD0\u884C\u8BB0\u5F55\u4ECD\u4FDD\u5B58\u5728\u5BBF\u4E3B\u78C1\u76D8\u4E0A\uFF0C\u6CA1\u6709\u4E22\u5931\u3002\u9519\u8BEF\u4FE1\u606F\uFF1A{message}",
		  "crash.retry": "\u91CD\u65B0\u6E32\u67D3",
		  "crash.reload": "\u5237\u65B0\u9875\u9762",
		  "crash.copy": "\u590D\u5236\u9519\u8BEF",
		  "crash.copied": "\u5DF2\u590D\u5236",
		  "nav.tasks": "\u4EFB\u52A1",
		  "nav.flows": "\u7F16\u6392",
		  "nav.runs": "\u8FD0\u884C\u8BB0\u5F55",
		  "action.newFromTemplate": "\u4ECE\u6A21\u677F\u65B0\u5EFA",
		  "action.newTask": "\uFF0B \u65B0\u5EFA\u4EFB\u52A1",
		  "action.retry": "\u91CD\u8BD5",
		  "action.cancel": "\u53D6\u6D88",
		  "action.close": "\u5173\u95ED",
		  "action.save": "\u4FDD\u5B58",
		  "action.saveRun": "\u4FDD\u5B58\u5E76\u7ACB\u5373\u8FD0\u884C",
		  "action.saving": "\u4FDD\u5B58\u4E2D\u2026",
		  "action.edit": "\u7F16\u8F91",
		  "action.duplicate": "\u590D\u5236",
		  "action.delete": "\u5220\u9664",
		  "action.confirmDelete": "\u786E\u8BA4\u5220\u9664",
		  "action.runNow": "\u7ACB\u5373\u8FD0\u884C",
		  "action.viewRuns": "\u67E5\u770B\u8BB0\u5F55",
		  "action.details": "\u8BE6\u60C5",
		  "action.stop": "\u505C\u6B62",
		  "action.rerun": "\u91CD\u8DD1",
		  "action.clearFinished": "\u6E05\u7A7A\u5DF2\u7ED3\u675F\u8BB0\u5F55",
		  "action.open": "\u6253\u5F00",
		  "action.openSession": "\u6253\u5F00\u4F1A\u8BDD",
		  "action.pickFolder": "\u9009\u62E9\u5176\u4ED6\u6587\u4EF6\u5939\u2026",
		  "action.clearSelection": "\u53D6\u6D88\u9009\u62E9",
		  "filter.source": "\u6765\u6E90",
		  "filter.sourceAll": "\u5168\u90E8",
		  "filter.sourceAuto": "\u81EA\u52A8\u6267\u884C",
		  "filter.sourceReminder": "\u5BF9\u8BDD\u63D0\u9192",
		  "filter.status": "\u72B6\u6001",
		  "filter.statusAll": "\u5168\u90E8",
		  "filter.statusRunning": "\u8FD0\u884C\u4E2D",
		  "filter.statusPaused": "\u5DF2\u6682\u505C/\u5DF2\u7ED3\u675F",
		  "filter.searchPlaceholder": "\u641C\u7D22\u540D\u79F0\u6216\u63D0\u793A\u8BCD\uFF08\u4E24\u7C7B\u90FD\u641C\uFF09",
		  "filter.allStatuses": "\u5168\u90E8\u72B6\u6001",
		  "filter.allTriggers": "\u5168\u90E8\u89E6\u53D1\u65B9\u5F0F",
		  "filter.allTasks": "\u5168\u90E8\u4EFB\u52A1",
		  "reminder.bannerUnavailable": "{message}\uFF08\u81EA\u52A8\u4EFB\u52A1\u4ECD\u53EF\u6B63\u5E38\u4F7F\u7528\uFF09",
		  "list.emptyNoTasks": "\u8FD8\u6CA1\u6709\u4EFB\u52A1\u3002\u53EF\u4EE5\u65B0\u5EFA\u81EA\u52A8\u4EFB\u52A1\uFF0C\u6216\u8BA9\u5BF9\u8BDD\u91CC\u7684 Agent \u5E2E\u4F60\u521B\u5EFA\u3002",
		  "list.emptyNoMatch": "\u6CA1\u6709\u7B26\u5408\u7B5B\u9009\u6761\u4EF6\u7684\u4EFB\u52A1\u3002",
		  "list.emptyHint": "\u81EA\u52A8\u4EFB\u52A1\u4F1A\u5728\u8BBE\u5B9A\u65F6\u95F4\u7528\u4F60\u6307\u5B9A\u7684\u6A21\u578B\u3001\u5728\u6307\u5B9A\u6587\u4EF6\u5939\u91CC\u771F\u6B63\u6267\u884C\u5E76\u7559\u4E0B\u4EA7\u7269\uFF1B\u5BF9\u8BDD\u63D0\u9192\u53EA\u628A\u6D88\u606F\u6295\u9012\u56DE\u539F\u4F1A\u8BDD\u3002",
		  "list.selected.one": "\u5DF2\u9009 {count} \u9879",
		  "list.selected.other": "\u5DF2\u9009 {count} \u9879",
		  "list.processing": "\u5904\u7406\u4E2D\u2026",
		  "list.joinSeparator": "\uFF1B",
		  "list.detailSeparator": "\uFF1A",
		  "list.bulkEnable": "\u6279\u91CF\u542F\u7528",
		  "list.bulkPause": "\u6279\u91CF\u6682\u505C",
		  "list.bulkDelete": "\u6279\u91CF\u5220\u9664",
		  "list.bulkDeleteConfirm.one": "\u5220\u9664 {count} \u4E2A\u4EFB\u52A1\uFF1F\u5386\u53F2\u8BB0\u5F55\u4F1A\u4FDD\u7559",
		  "list.bulkDeleteConfirm.other": "\u5220\u9664 {count} \u4E2A\u4EFB\u52A1\uFF1F\u5386\u53F2\u8BB0\u5F55\u4F1A\u4FDD\u7559",
		  "list.bulkDeleting": "\u5220\u9664\u4E2D\u2026",
		  "list.bulkConfirmDelete": "\u786E\u8BA4\u6279\u91CF\u5220\u9664",
		  "toast.bulkEnabled.one": "\u5DF2\u6279\u91CF\u542F\u7528 {count} \u4E2A\u4EFB\u52A1",
		  "toast.bulkEnabled.other": "\u5DF2\u6279\u91CF\u542F\u7528 {count} \u4E2A\u4EFB\u52A1",
		  "toast.bulkPaused.one": "\u5DF2\u6279\u91CF\u6682\u505C {count} \u4E2A\u4EFB\u52A1",
		  "toast.bulkPaused.other": "\u5DF2\u6279\u91CF\u6682\u505C {count} \u4E2A\u4EFB\u52A1",
		  "toast.bulkDeleted.one": "\u5DF2\u6279\u91CF\u5220\u9664 {count} \u4E2A\u4EFB\u52A1",
		  "toast.bulkDeleted.other": "\u5DF2\u6279\u91CF\u5220\u9664 {count} \u4E2A\u4EFB\u52A1",
		  "toast.queued": "\u5DF2\u52A0\u5165\u8FD0\u884C\u961F\u5217",
		  "toast.duplicated": "\u5DF2\u590D\u5236\u4EFB\u52A1",
		  "toast.deleted": "\u5DF2\u5220\u9664\u4EFB\u52A1",
		  "toast.reminderDeleted": "\u5DF2\u5220\u9664\u63D0\u9192",
		  "toast.remindersDeleted.one": "\u5DF2\u5220\u9664 {count} \u6761\u63D0\u9192",
		  "toast.remindersDeleted.other": "\u5DF2\u5220\u9664 {count} \u6761\u63D0\u9192",
		  "toast.remindersPartial": "\u5220\u9664 {done} \u6761\uFF0C\u5931\u8D25 {failed} \u6761\uFF1A{detail}",
		  "toast.reminderGone": "{id}\uFF1A\u5DF2\u4E0D\u5728\u5217\u8868\u91CC",
		  "toast.retried": "\u5DF2\u91CD\u65B0\u63D0\u4EA4",
		  "toast.stopRequested": "\u5DF2\u8BF7\u6C42\u505C\u6B62",
		  "toast.runsCleared": "\u5DF2\u6E05\u7A7A\u8FD0\u884C\u8BB0\u5F55",
		  "toast.savedTask": "\u5DF2\u4FDD\u5B58\u300C{name}\u300D",
		  "toast.savedTaskNext": "\u5DF2\u4FDD\u5B58\u300C{name}\u300D\uFF0C\u4E0B\u6B21 {time}\uFF08{zone}\uFF09",
		  "toast.savedAndStarted": "\u5DF2\u4FDD\u5B58\u5E76\u5F00\u59CB\u8FD0\u884C\uFF08\u8FD0\u884C {run}\uFF0C\u72B6\u6001 {status}\uFF09",
		  "reminder.selection.one": "\u5DF2\u9009 {count} \u6761\u5BF9\u8BDD\u63D0\u9192 \xB7 \u539F\u751F\u63D0\u9192\u4E0D\u652F\u6301\u6279\u91CF\u542F\u7528/\u6682\u505C\uFF0C\u5220\u9664\u4F1A\u9010\u6761\u6267\u884C\u5E76\u6C47\u62A5\u7ED3\u679C",
		  "reminder.selection.other": "\u5DF2\u9009 {count} \u6761\u5BF9\u8BDD\u63D0\u9192 \xB7 \u539F\u751F\u63D0\u9192\u4E0D\u652F\u6301\u6279\u91CF\u542F\u7528/\u6682\u505C\uFF0C\u5220\u9664\u4F1A\u9010\u6761\u6267\u884C\u5E76\u6C47\u62A5\u7ED3\u679C",
		  "reminder.bulkDelete": "\u6279\u91CF\u5220\u9664\u63D0\u9192 {count}",
		  "reminder.bulkDeleteConfirm.one": "\u5220\u9664 {count} \u6761\u63D0\u9192\uFF1F",
		  "reminder.bulkDeleteConfirm.other": "\u5220\u9664 {count} \u6761\u63D0\u9192\uFF1F",
		  "card.enabled": "\u5DF2\u542F\u7528",
		  "card.paused": "\u5DF2\u6682\u505C",
		  "card.persistent": "\u6301\u7EED\u4F1A\u8BDD",
		  "card.modelDefault": "\u6A21\u578B\uFF1A\u672A\u56FA\u5316\uFF08\u8DDF\u968F\u5BBF\u4E3B\u9ED8\u8BA4\uFF09",
		  "card.model": "\u6A21\u578B\uFF1A{model}",
		  "card.workspace": "\u5DE5\u4F5C\u533A {id}",
		  "card.workspaceUnregistered": "{path}\uFF08\u672A\u767B\u8BB0\uFF09",
		  "card.taskDir": "\u4EFB\u52A1\u72EC\u7ACB\u76EE\u5F55",
		  "card.rule": "\u89C4\u5219\uFF1A{rule}",
		  "card.next": "\u4E0B\u6B21\uFF1A{value}",
		  "card.folder": "\u6587\u4EF6\u5939\uFF1A{value}",
		  "card.needsConfirm": "\u9700\u8981\u786E\u8BA4\uFF1A{issues}",
		  "card.missedPolicy": "\u6F0F\u8DD1\u7B56\u7565\uFF1A{value}",
		  "card.timeout": "\u8D85\u65F6\uFF1A{minutes} \u5206\u949F",
		  "card.retries": "\u91CD\u8BD5\uFF1A{count} \u6B21",
		  "card.validity": "\u6709\u6548\u671F\uFF1A{value}",
		  "card.validityForever": "\u957F\u671F",
		  "card.validityPaused": "\u5DF2\u6682\u505C",
		  "card.lastError": "\u4E0A\u6B21\u5F02\u5E38\uFF1A{message}",
		  "card.overdue": "\u8BA1\u5212\u65F6\u95F4\u5DF2\u8FC7\uFF0C\u7B49\u5F85\u8C03\u5EA6\u5FAA\u73AF\u5904\u7406",
		  "card.deleteConfirm": "\u5220\u9664\u4EFB\u52A1\uFF08\u4FDD\u7559\u5386\u53F2\u8BB0\u5F55\uFF09\uFF1F",
		  "card.pauseTitle": "\u70B9\u51FB\u6682\u505C",
		  "card.enableTitle": "\u70B9\u51FB\u542F\u7528",
		  "schedule.onceUnset": "\u5355\u6B21\u6267\u884C\uFF08\u65F6\u95F4\u672A\u8BBE\u7F6E\uFF09",
		  "schedule.once": "\u5355\u6B21 {time}\uFF08{zone}\uFF09",
		  "schedule.every": "\u6BCF {interval}\u6267\u884C\u4E00\u6B21",
		  "schedule.intervalDays.one": "{count} \u5929",
		  "schedule.intervalDays.other": "{count} \u5929",
		  "schedule.intervalHours.one": "{count} \u5C0F\u65F6",
		  "schedule.intervalHours.other": "{count} \u5C0F\u65F6",
		  "schedule.intervalMinutes.one": "{count} \u5206\u949F",
		  "schedule.intervalMinutes.other": "{count} \u5206\u949F",
		  "schedule.daily": "\u6BCF\u5929 {time}\uFF08{zone}\uFF09",
		  "schedule.weekly": "\u6BCF\u5468 {weekdays} {time}\uFF08{zone}\uFF09",
		  "schedule.cron": "Cron {expression}\uFF08{zone}\uFF09",
		  "schedule.unset": "\u672A\u8BBE\u7F6E",
		  "status.queued": "\u6392\u961F\u4E2D",
		  "status.running": "\u8FD0\u884C\u4E2D",
		  "status.waiting-approval": "\u7B49\u5F85\u5BA1\u6279",
		  "status.succeeded": "\u6210\u529F",
		  "status.failed": "\u5931\u8D25",
		  "status.cancelled": "\u5DF2\u53D6\u6D88",
		  "status.timeout": "\u8D85\u65F6",
		  "trigger.schedule": "\u5B9A\u65F6",
		  "trigger.catchup": "\u8865\u8DD1",
		  "trigger.manual": "\u624B\u52A8",
		  "trigger.retry": "\u91CD\u8BD5",
		  "trigger.flow": "\u7F16\u6392\u6B65\u9AA4",
		  "session.independent": "\u72EC\u7ACB\u4F1A\u8BDD",
		  "session.persistent": "\u6301\u7EED\u4F1A\u8BDD",
		  "session.independentCreate": "\u72EC\u7ACB\u4F1A\u8BDD\uFF08\u6BCF\u6B21\u65B0\u5EFA\uFF09",
		  "session.persistentReuse": "\u6301\u7EED\u4F1A\u8BDD\uFF08\u590D\u7528\u4E13\u5C5E\u4F1A\u8BDD\uFF09",
		  "preset.read-only": "\u4EC5\u53EF\u67E5\u770B",
		  "preset.workspace-write": "\u5DE5\u4F5C\u533A\u5185\u4FEE\u6539",
		  "preset.danger-full-access": "\u5B8C\u5168\u6743\u9650",
		  "preset.legacy": "\u65E7\u7EC4\u5408\uFF08\u6C99\u7BB1 {sandbox} / \u5BA1\u6279 {approval}\uFF09",
		  "preset.unknown": "\u8FD9\u4E2A\u9884\u8BBE\u5DF2\u7ECF\u4E0D\u5728\u5BBF\u4E3B\u76EE\u5F55\u91CC\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9",
		  "runs.empty": "\u8FD8\u6CA1\u6709\u8FD0\u884C\u8BB0\u5F55\u3002",
		  "runs.attempt": "\u7B2C {attempt} \u6B21",
		  "runs.artifacts": "\u4EA7\u7269 {count}\uFF1A{names}",
		  "runs.artifactsMore": " \u2026",
		  "run.title": "\u8FD0\u884C\u8BE6\u60C5 \xB7 {name}",
		  "run.field.status": "\u72B6\u6001",
		  "run.field.trigger": "\u89E6\u53D1\u65B9\u5F0F",
		  "run.field.scheduled": "\u8BA1\u5212\u65F6\u95F4",
		  "run.field.started": "\u5F00\u59CB\u65F6\u95F4",
		  "run.field.ended": "\u7ED3\u675F\u65F6\u95F4",
		  "run.field.duration": "\u8017\u65F6",
		  "run.field.timeout": "\u8D85\u65F6\u8BBE\u7F6E",
		  "run.field.timeoutPending": "\u2014\uFF08\u5C1A\u672A\u5F00\u59CB\uFF09",
		  "run.field.timeoutLegacy": "\u2014\uFF08\u65E7\u8BB0\u5F55\u672A\u4FDD\u5B58\uFF09",
		  "run.field.timeoutMinutes": "{count} \u5206\u949F",
		  "run.field.deadline": "\u622A\u6B62\u65F6\u95F4",
		  "run.field.sessionMode": "\u4F1A\u8BDD\u6A21\u5F0F",
		  "run.field.model": "\u5B9E\u9645\u6A21\u578B",
		  "run.field.permission": "\u6743\u9650\u9884\u8BBE",
		  "run.legacyPermission": "\u65E7\u7EC4\u5408",
		  "run.field.session": "\u6267\u884C\u4F1A\u8BDD",
		  "run.section.error": "\u9519\u8BEF",
		  "run.section.artifacts": "\u4EA7\u7269\uFF08{count}\uFF09",
		  "run.artifactsEmpty": "\u672C\u6B21\u8FD0\u884C\u6CA1\u6709\u5728\u5DE5\u4F5C\u6587\u4EF6\u5939\u91CC\u5199\u5165\u6587\u4EF6\u3002",
		  "run.section.tools": "\u8C03\u7528\u7684\u5DE5\u5177\uFF08{count}\uFF09",
		  "run.section.output": "\u8F93\u51FA",
		  "run.section.log": "\u6267\u884C\u65E5\u5FD7",
		  "run.errorCode": "\uFF08{code}\uFF09",
		  "form.newTitle": "\u65B0\u5EFA\u5B9A\u65F6\u4EFB\u52A1",
		  "form.editTitle": "\u7F16\u8F91\u5B9A\u65F6\u4EFB\u52A1",
		  "form.name": "\u4EFB\u52A1\u540D\u79F0",
		  "form.namePlaceholder": "\u4F8B\u5982\uFF1AAI \u65B0\u95FB HTML \u65E5\u62A5",
		  "form.prompt": "\u4EFB\u52A1\u63D0\u793A\u8BCD",
		  "form.promptPlaceholder": "\u5230\u70B9\u540E\u8981\u771F\u6B63\u6267\u884C\u7684\u6307\u4EE4\u3002\u5199\u6E05\u695A\u8981\u4EA7\u51FA\u7684\u6587\u4EF6\u4E0E\u683C\u5F0F\u3002",
		  "form.model": "\u6A21\u578B",
		  "form.modelDefault": "\u8DDF\u968F\u9ED8\u8BA4\u6A21\u578B",
		  "form.workspace": "\u5DE5\u4F5C\u6587\u4EF6\u5939",
		  "form.workspaceTaskDir": "\u4EFB\u52A1\u72EC\u7ACB\u76EE\u5F55\uFF08\u63D2\u4EF6\u81EA\u52A8\u521B\u5EFA\uFF09",
		  "form.workspaceCustom": "\u81EA\u5B9A\u4E49\u8DEF\u5F84\uFF08\u672A\u767B\u8BB0\u4E3A\u5BBF\u4E3B\u5DE5\u4F5C\u533A\uFF09",
		  "form.workspacePathPlaceholder": "\u7EDD\u5BF9\u8DEF\u5F84",
		  "form.workspaceHintWorkspace": "\u4F1A\u6309\u5BBF\u4E3B\u767B\u8BB0\u7684\u5DE5\u4F5C\u533A\u89E3\u6790\u771F\u5B9E\u8DEF\u5F84\uFF1B\u5DE5\u4F5C\u533A\u6539\u540D\u6216\u79FB\u52A8\u540E\u6309\u5BBF\u4E3B\u6700\u65B0\u8DEF\u5F84\u6267\u884C\uFF0C\u88AB\u5220\u9664\u65F6\u4F1A\u660E\u786E\u62A5\u9519\uFF0C\u4E0D\u4F1A\u6084\u6084\u6362\u76EE\u5F55\u3002",
		  "form.workspaceHintCustom": "\u8FD9\u662F\u4E00\u6761\u539F\u59CB\u8DEF\u5F84\uFF0C\u6CA1\u6709\u767B\u8BB0\u4E3A\u5BBF\u4E3B\u5DE5\u4F5C\u533A\uFF1A\u76EE\u5F55\u88AB\u79FB\u8D70\u65F6\u4EFB\u52A1\u4F1A\u76F4\u63A5\u5931\u8D25\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u6539\u7528\u5176\u5B83\u76EE\u5F55\u3002",
		  "form.workspaceHintTaskDir": "\u63D2\u4EF6\u4F1A\u5728\u81EA\u5DF1\u7684\u6570\u636E\u76EE\u5F55\u4E0B\u4E3A\u672C\u4EFB\u52A1\u5EFA\u4E00\u4E2A\u72EC\u7ACB\u6587\u4EF6\u5939\uFF0C\u4EA7\u7269\u53EA\u5199\u5728\u8FD9\u91CC\u3002",
		  "form.workspaceCurrent": "\u5F53\u524D\uFF1A{path}",
		  "form.reasoning": "\u601D\u8003\u6863\u4F4D\uFF08{model} \u652F\u6301\uFF09",
		  "form.reasoningDefault": "\u8DDF\u968F\u6A21\u578B\u9ED8\u8BA4",
		  "form.reasoningSuffix": "\uFF08\u9ED8\u8BA4\uFF09",
		  "form.sessionMode": "\u4F1A\u8BDD\u6A21\u5F0F",
		  "form.timeZone": "\u4EFB\u52A1\u65F6\u533A",
		  "form.schedule": "\u8C03\u5EA6\u914D\u7F6E",
		  "form.repeat": "\u91CD\u590D\u65B9\u5F0F",
		  "form.timeOrExpr": "\u65F6\u95F4 / \u8868\u8FBE\u5F0F",
		  "form.intervalPlaceholder": "\u95F4\u9694\u5206\u949F\u6570",
		  "form.weekdays": "\u6BCF\u5468\u54EA\u51E0\u5929",
		  "form.validity": "\u6709\u6548\u671F",
		  "form.forever": "\u957F\u671F\u6709\u6548",
		  "form.window": "\u6307\u5B9A\u671F\u9650",
		  "form.missed": "\u9519\u8FC7\u65F6\u7684\u5904\u7406",
		  "form.catchup": "\u5F00\u673A\u540E\u8865\u8DD1\u6700\u8FD1\u4E00\u6B21",
		  "form.skip": "\u76F4\u63A5\u8DF3\u8FC7",
		  "form.startAt": "\u5F00\u59CB\u4E8E",
		  "form.endAt": "\u7ED3\u675F\u4E8E",
		  "form.retries": "\u5931\u8D25\u91CD\u8BD5",
		  "form.timeout": "\u8FD0\u884C\u8D85\u65F6\uFF08\u5206\u949F\uFF09",
		  "form.status": "\u72B6\u6001",
		  "form.enabled": "\u542F\u7528",
		  "form.paused": "\u6682\u505C",
		  "form.permissions": "\u6743\u9650\uFF08\u5BBF\u4E3B\u539F\u751F\u4E09\u6863\uFF09",
		  "form.permissionPreset": "\u6743\u9650\u9884\u8BBE",
		  "form.permissionNone": "\uFF08\u672A\u9009\u62E9\u9884\u8BBE \xB7 \u5F53\u524D\u6CBF\u7528\u65E7\u7EC4\u5408\uFF09",
		  "form.permissionHint": "\u9884\u8BBE\u53EA\u5E94\u7528\u5230\u672C\u4EFB\u52A1\u7684\u4F1A\u8BDD\uFF0C\u4E0D\u6539\u52A8\u5176\u5B83\u4F1A\u8BDD\u6216\u5BBF\u4E3B\u9ED8\u8BA4\u6743\u9650\u3002\u5F53\u524D\uFF1A{value}",
		  "form.fullAccessTitle": "\u786E\u8BA4\u542F\u7528\u5B8C\u5168\u6743\u9650\uFF1F",
		  "form.fullAccessBody": "\u8BE5\u4EFB\u52A1\u4F1A\u5728\u65E0\u4EBA\u503C\u5B88\u7684\u60C5\u51B5\u4E0B\u62E5\u6709\u5B8C\u5168\u6587\u4EF6\u4E0E\u547D\u4EE4\u6743\u9650\uFF0C\u6CA1\u6709\u4EFB\u4F55\u5BA1\u6279\u62E6\u622A\u3002\u539F\u751F\u754C\u9762\u5BF9\u8FD9\u4E00\u6863\u540C\u6837\u8981\u6C42\u786E\u8BA4\u3002",
		  "form.fullAccessAccept": "\u6211\u5DF2\u4E86\u89E3\u98CE\u9669\uFF0C\u5E76\u613F\u610F\u7EE7\u7EED",
		  "form.attachments": "\u53C2\u8003\u9644\u4EF6\uFF08\u6BCF\u884C\u4E00\u4E2A\u7EDD\u5BF9\u8DEF\u5F84\uFF1B\u8FD9\u662F\u5199\u8FDB\u63D0\u793A\u8BCD\u7684\u6587\u4EF6\u5F15\u7528\uFF0C\u4E0D\u662F\u804A\u5929\u91CC\u7684\u539F\u751F\u9644\u4EF6\uFF09",
		  "form.noPicker": "\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u76EE\u5F55\u9009\u62E9\u5668\uFF0C\u8BF7\u76F4\u63A5\u586B\u5199\u7EDD\u5BF9\u8DEF\u5F84",
		  "form.noPath": "\u5BBF\u4E3B\u6CA1\u6709\u8FD4\u56DE\u76EE\u5F55\u8DEF\u5F84\uFF0C\u8BF7\u76F4\u63A5\u586B\u5199\u7EDD\u5BF9\u8DEF\u5F84",
		  "form.saveFailed": "\u4FDD\u5B58\u5931\u8D25\uFF1A{message}",
		  "form.startedFail": "\u5DF2\u4FDD\u5B58\u300C{name}\u300D\uFF0C\u4F46\u542F\u52A8\u5931\u8D25\uFF1A{message}",
		  "reminder.badge": "\u5BF9\u8BDD\u63D0\u9192",
		  "reminder.statusActive": "\u6295\u9012\u4E2D",
		  "reminder.statusInactive": "\u5DF2\u7ED3\u675F",
		  "reminder.overdue": "\u5DF2\u8FC7\u89E6\u53D1\u65F6\u95F4\uFF0C\u7B49\u5F85\u6295\u9012",
		  "reminder.rule": "\u89C4\u5219\uFF1A{rule}",
		  "reminder.next": "\u4E0B\u6B21\uFF1A{time}{zone}",
		  "reminder.deliverTo": "\u6295\u9012\u5230\u4F1A\u8BDD\uFF1A",
		  "reminder.unknownSession": "\uFF08\u672A\u77E5\u4F1A\u8BDD\uFF09",
		  "reminder.note": "\u539F\u751F\u63D0\u9192\u53EA\u8D1F\u8D23\u628A\u6D88\u606F\u6295\u9012\u56DE\u539F\u4F1A\u8BDD\uFF0C\u4E0D\u4EA7\u751F\u6267\u884C\u8BB0\u5F55\u4E0E\u4EA7\u7269\uFF1B\u300C\u5DF2\u6295\u9012\u300D\u4E0D\u7B49\u4E8E\u300C\u5DF2\u6267\u884C\u300D\u3002",
		  "reminder.openHistory": "\u6295\u9012\u8BB0\u5F55 / \u7F16\u8F91",
		  "reminder.pauseDisabled": "\u6682\u505C\uFF08\u539F\u751F\u4E0D\u652F\u6301\uFF09",
		  "reminder.pauseTitle": "\u539F\u751F\u63D0\u9192\u6CA1\u6709\u542F\u7528/\u6682\u505C\u72B6\u6001\uFF0C\u6682\u505C\u8BF7\u5220\u9664\u63D0\u9192\u6216\u6539\u7528\u81EA\u52A8\u6267\u884C\u4EFB\u52A1",
		  "reminder.deleteConfirm": "\u5220\u9664\u8FD9\u6761\u63D0\u9192\uFF1F\u5DF2\u6392\u961F\u7684\u6D88\u606F\u4E0D\u4F1A\u64A4\u56DE",
		  "reminder.detailTitle": "\u63D0\u9192\uFF1A{title}",
		  "reminder.detailNote": "\u8FD9\u662F DSH \u539F\u751F\u4F1A\u8BDD\u63D0\u9192\uFF0C\u7531\u539F\u751F schedule \u670D\u52A1\u6295\u9012\u3002\u5B83\u6CA1\u6709\u6267\u884C\u8BB0\u5F55\uFF1A\u4E0B\u9762\u7684\u8BB0\u5F55\u53EA\u8BF4\u660E\u6D88\u606F\u5728\u4F55\u65F6\u6295\u9012\u7ED9\u54EA\u4E2A\u4F1A\u8BDD\u3002",
		  "reminder.name": "\u540D\u79F0",
		  "reminder.content": "\u5185\u5BB9",
		  "reminder.triggerRule": "\u89E6\u53D1\u89C4\u5219",
		  "reminder.type": "\u7C7B\u578B",
		  "reminder.typeDaily": "\u6BCF\u5929",
		  "reminder.typeWeekly": "\u6BCF\u5468",
		  "reminder.typeCron": "Cron",
		  "reminder.typeEvery": "\u56FA\u5B9A\u95F4\u9694",
		  "reminder.typeAt": "\u5355\u6B21",
		  "reminder.intervalSeconds": "\u95F4\u9694\uFF08\u79D2\uFF09",
		  "reminder.cronExpr": "Cron \u8868\u8FBE\u5F0F",
		  "reminder.time": "\u65F6\u95F4",
		  "reminder.weekday": "\u661F\u671F",
		  "reminder.timeZone": "\u65F6\u533A",
		  "reminder.saveNameContent": "\u53EA\u4FDD\u5B58\u540D\u79F0\u4E0E\u5185\u5BB9",
		  "reminder.saveWithRule": "\u4FDD\u5B58\u5E76\u4FEE\u6539\u89E6\u53D1\u89C4\u5219",
		  "reminder.history": "\u6295\u9012\u8BB0\u5F55",
		  "reminder.historyLoading": "\u6B63\u5728\u8BFB\u53D6\u6295\u9012\u8BB0\u5F55\u2026",
		  "reminder.historyEmpty": "\u8FD8\u6CA1\u6709\u6295\u9012\u8BB0\u5F55\u3002",
		  "reminder.delivered": "\u5DF2\u6295\u9012 \xB7 {time}",
		  "reminder.historyScheduled": "\u8BA1\u5212\u65F6\u95F4 {scheduled} \xB7 \u6D88\u606F {id}",
		  "reminder.historyPruned": "\u66F4\u65E9\u7684\u8BB0\u5F55\u5DF2\u88AB\u4FDD\u7559\u7B56\u7565\u6E05\u7406",
		  "reminder.historyRetention": "\uFF08\u4FDD\u7559 {days} \u5929 / {records} \u6761\uFF09",
		  "reminder.savedWithRule": "\u5DF2\u4FDD\u5B58\u63D0\u9192\u540D\u79F0\u3001\u5185\u5BB9\u4E0E\u89E6\u53D1\u89C4\u5219",
		  "reminder.savedNameContent": "\u5DF2\u4FDD\u5B58\u63D0\u9192\u540D\u79F0\u4E0E\u5185\u5BB9",
		  "reminder.unnamed": "\uFF08\u672A\u547D\u540D\u63D0\u9192\uFF09",
		  "reminder.ruleOnce": "\u5355\u6B21 {time}",
		  "reminder.ruleAfter.one": "\u4E00\u6B21\u6027 \xB7 \u521B\u5EFA\u540E {count} \u79D2",
		  "reminder.ruleAfter.other": "\u4E00\u6B21\u6027 \xB7 \u521B\u5EFA\u540E {count} \u79D2",
		  "reminder.ruleEvery": "\u6BCF {interval}",
		  "reminder.ruleUnknown": "\u672A\u77E5\u89C4\u5219",
		  "template.pickerTitle": "\u4ECE\u6A21\u677F\u65B0\u5EFA",
		  "template.note": "\u6A21\u677F\u8BF4\u660E\uFF08\u4E0D\u662F\u4EFB\u52A1\u6267\u884C\u6307\u4EE4\uFF1B\u4EFB\u52A1\u6267\u884C\u6307\u4EE4\u7531\u6A21\u677F\u81EA\u5E26\u7684\u63D0\u793A\u8BCD\u51B3\u5B9A\uFF09",
		  "template.command": "\u4EFB\u52A1\u6267\u884C\u6307\u4EE4\uFF08\u539F\u6587\uFF0C\u4E0D\u968F\u754C\u9762\u8BED\u8A00\u6539\u53D8\uFF09",
		  "template.aiNews.name": "AI \u65B0\u95FB HTML \u65E5\u62A5",
		  "template.aiNews.description": "\u6BCF\u5929\u5728\u4EFB\u52A1\u65F6\u533A\u7684\u56FA\u5B9A\u65F6\u95F4\u68C0\u7D22 AI \u65B0\u95FB\uFF0C\u751F\u6210\u5E26\u65E5\u671F\u3001\u6458\u8981\u3001\u6765\u6E90\u94FE\u63A5\u7684 HTML \u65E5\u62A5\u6587\u4EF6\u3002",
		  "template.weekly.name": "\u5DE5\u4F5C\u6587\u4EF6\u5939\u5468\u62A5",
		  "template.weekly.description": "\u6BCF\u5468\u56FA\u5B9A\u65F6\u95F4\u626B\u63CF\u6307\u5B9A\u6587\u4EF6\u5939\u7684\u8FD1\u671F\u6539\u52A8\uFF0C\u751F\u6210\u4E00\u4EFD Markdown \u5468\u62A5\u3002",
		  "template.blank.name": "\u7A7A\u767D\u4EFB\u52A1",
		  "template.blank.description": "\u4ECE\u96F6\u586B\u5199\u63D0\u793A\u8BCD\u4E0E\u8C03\u5EA6\u89C4\u5219\u3002",
		  "template.blank.taskName": "\u65B0\u4EFB\u52A1",
		  "legacy.redirect": "\u81EA\u52A8\u5316\u4EFB\u52A1\u5DF2\u5E76\u5165\u539F\u751F\u300C\u81EA\u52A8\u5316\u4EFB\u52A1\u300D\u5165\u53E3",
		  "legacyIssue.permission_pair_unknown": "\u6743\u9650\u7EC4\u5408\uFF08\u6C99\u7BB1 {sandbox} / \u5BA1\u6279 {approval}\uFF09\u4E0D\u5BF9\u5E94\u4EFB\u4F55\u5BBF\u4E3B\u9884\u8BBE\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9",
		  "legacyIssue.workspace_unregistered": "\u5DE5\u4F5C\u6587\u4EF6\u5939\u662F\u539F\u59CB\u8DEF\u5F84 {path}\uFF0C\u672A\u767B\u8BB0\u4E3A\u5BBF\u4E3B\u5DE5\u4F5C\u533A",
		  "legacyIssue.model_unpinned": "\u6A21\u578B\u672A\u56FA\u5316\uFF08\u8001\u4EFB\u52A1\uFF0C\u8FD0\u884C\u65F6\u8DDF\u968F\u5BBF\u4E3B\u9ED8\u8BA4\u6A21\u578B\uFF09",
		  "unit.hour.one": "1 \u5C0F\u65F6",
		  "unit.hour.other": "{count} \u5C0F\u65F6",
		  "unit.minute.one": "1 \u5206\u949F",
		  "unit.minute.other": "{count} \u5206\u949F",
		  "unit.second.one": "1 \u79D2",
		  "unit.second.other": "{count} \u79D2",
		  "duration.ms": "{count} \u6BEB\u79D2",
		  "duration.seconds": "{count} \u79D2",
		  "duration.minutes": "{count} \u5206",
		  "duration.minutesSeconds": "{minutes} \u5206 {seconds} \u79D2",
		  "error.localeMissing": "\u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B locale \u670D\u52A1\uFF08@deepseek-ai/dsh-client-locale\uFF09\uFF0C\u4EFB\u52A1\u4E2D\u5FC3\u6682\u65F6\u65E0\u6CD5\u663E\u793A\u754C\u9762\u3002",
		  "error.localeMissingHint": "\u8BF7\u786E\u8BA4\u63D2\u4EF6\u6E05\u5355 dsh.client.inject \u91CC\u5305\u542B\u8BE5 provider \u5305\u3002",
		  "error.network": "\u65E0\u6CD5\u8FDE\u63A5\u4EFB\u52A1\u4E2D\u5FC3\uFF1A{message}",
		  "error.stateFailed": "\u8BFB\u53D6\u4EFB\u52A1\u4E2D\u5FC3\u72B6\u6001\u5931\u8D25\u3002",
		  "error.invalidTask": "\u4EFB\u52A1\u6821\u9A8C\u6CA1\u6709\u901A\u8FC7\uFF1A{message}",
		  "error.taskNotFound": "\u4EFB\u52A1\u4E0D\u5B58\u5728",
		  "error.taskDeleted": "\u4EFB\u52A1\u5DF2\u88AB\u5220\u9664\uFF0C\u65E0\u6CD5\u91CD\u8DD1",
		  "error.taskBusy": "\u8BE5\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C",
		  "error.runNotFound": "\u8FD0\u884C\u8BB0\u5F55\u4E0D\u5B58\u5728",
		  "error.runNotActive": "\u8BE5\u8FD0\u884C\u5DF2\u7ED3\u675F",
		  "error.sessionUnavailable": "\u65E0\u6CD5\u521B\u5EFA\u4F1A\u8BDD",
		  "error.diagnosticsDisabled": "\u8BCA\u65AD\u63A5\u53E3\u9ED8\u8BA4\u5173\u95ED\uFF1B\u4EC5\u5728\u660E\u786E\u9700\u8981\u65F6\u542F\u7528 diagnostics \u914D\u7F6E",
		  "error.methodNotAllowed": "{op} \u53EA\u80FD\u901A\u8FC7 POST \u8C03\u7528",
		  "error.unsupportedMediaType": "\u8BF7\u6C42\u4F53\u5FC5\u987B\u662F application/json",
		  "error.badJson": "\u8BF7\u6C42\u4F53\u4E0D\u662F\u5408\u6CD5 JSON",
		  "error.unknownOp": "\u672A\u77E5\u64CD\u4F5C {op}",
		  "error.internal": "\u63A5\u53E3\u5F02\u5E38\uFF1A{message}",
		  "error.timeout": "\u63A5\u53E3\u7B49\u5F85\u8D85\u65F6\uFF1A{message}",
		  "error.protocolMismatch": "\u754C\u9762\u4E0E\u5BBF\u4E3B\u7248\u672C\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u6216\u91CD\u542F DSH\uFF1A{message}",
		  "error.bootUnavailable": "\u672C\u6B21\u6302\u8F7D\u6CA1\u6709\u542F\u52A8\u53F0\u8D26\uFF0C\u65E0\u6CD5\u5207\u6362\u542F\u52A8\u6A21\u5F0F",
		  "error.bootResumeFailed": "\u6062\u590D\u5B8C\u6574\u542F\u52A8\u5931\u8D25\uFF1A{message}",
		  "error.graphUnavailable": "\u8BFB\u53D6\u4F1A\u8BDD\u56FE\u5931\u8D25\uFF1A{message}",
		  "error.toolsUnavailable": "\u8BFB\u53D6\u5DE5\u5177\u5217\u8868\u5931\u8D25\uFF1A{message}",
		  "error.sessionPermissionFailed": "\u8BFB\u53D6\u4F1A\u8BDD\u6743\u9650\u5931\u8D25\uFF1A{message}",
		  "error.reminderHistoryFailed": "\u8BFB\u53D6\u6295\u9012\u8BB0\u5F55\u5931\u8D25\uFF1A{message}",
		  "error.reminderUpdateFailed": "\u4FEE\u6539\u63D0\u9192\u5931\u8D25\uFF1A{message}",
		  "error.reminderDeleteFailed": "\u5220\u9664\u63D0\u9192\u5931\u8D25\uFF1A{message}",
		  "error.reminderDeleteUnavailable": "\u5BBF\u4E3B\u6CA1\u6709 schedule.delete\uFF0C\u65E0\u6CD5\u5220\u9664\u539F\u751F\u63D0\u9192",
		  "error.reminderDeleteUnexpected": "\u5BBF\u4E3B schedule.delete \u8FD4\u56DE\u4E86\u610F\u5916\u7ED3\u679C",
		  "error.invalidFlow": "\u7F16\u6392\u6821\u9A8C\u6CA1\u6709\u901A\u8FC7\uFF1A{message}",
		  "error.flowNotFound": "\u7F16\u6392\u4E0D\u5B58\u5728",
		  "error.flowBusy": "\u8BE5\u7F16\u6392\u6B63\u5728\u8FD0\u884C\uFF0C\u7B49\u5F85\u672C\u6B21\u7ED3\u675F\u540E\u624D\u80FD\u518D\u6B21\u542F\u52A8",
		  "error.flowRunNotFound": "\u7F16\u6392\u8FD0\u884C\u8BB0\u5F55\u4E0D\u5B58\u5728",
		  "error.flowRunNotActive": "\u8FD9\u6B21\u7F16\u6392\u6267\u884C\u5DF2\u7ED3\u675F",
		  "error.stepNotRetryable": "\u8BE5\u6B65\u9AA4\u73B0\u5728\u4E0D\u80FD\u91CD\u8BD5",
		  "error.stepNotFound": "\u627E\u4E0D\u5230\u8FD9\u4E2A\u6B65\u9AA4",
		  "error.flowsUnavailable": "\u6B64\u6784\u5EFA\u672A\u5305\u542B\u7F16\u6392\u5F15\u64CE",
		  "error.workspaceCreateFailed": "\u521B\u5EFA\u5DE5\u4F5C\u76EE\u5F55\u5931\u8D25",
		  "flow.viewDefs": "\u7F16\u6392\u5B9A\u4E49\uFF08{count}\uFF09",
		  "flow.viewHistory": "\u7F16\u6392\u5386\u53F2\uFF08{count}\uFF09",
		  "flow.searchPlaceholder": "\u641C\u7D22\u7F16\u6392\u540D\u79F0\u6216\u63CF\u8FF0\u2026",
		  "flow.filterAllFlows": "\u5168\u90E8\u7F16\u6392",
		  "flow.newFromTemplate": "\u6A21\u677F\u65B0\u5EFA",
		  "flow.newFlow": "\u65B0\u5EFA\u7F16\u6392",
		  "flow.emptyTitle": "\u8FD8\u6CA1\u6709\u7F16\u6392",
		  "flow.emptyNoMatch": "\u6CA1\u6709\u5339\u914D\u7684\u7F16\u6392",
		  "flow.emptyHint": "\u628A\u591A\u6B65\u5DE5\u4F5C\u62C6\u7ED9\u591A\u4E2A Agent\uFF1A\u524D\u4E00\u6B65\u7684\u4EA7\u51FA\u81EA\u52A8\u4F20\u7ED9\u540E\u4E00\u6B65\uFF0C\u8BC4\u5BA1\u4E0D\u8FC7\u5C31\u6253\u56DE\u91CD\u505A\u3002",
		  "flow.runningNow.one": "{count} \u4E2A\u7F16\u6392\u6B63\u5728\u8FD0\u884C",
		  "flow.runningNow.other": "{count} \u4E2A\u7F16\u6392\u6B63\u5728\u8FD0\u884C",
		  "flow.stepCount": "{count} \u4E2A\u6B65\u9AA4",
		  "flow.hasReview": "\u542B\u8BC4\u5BA1",
		  "flow.manualOnly": "\u4EC5\u624B\u52A8\u89E6\u53D1",
		  "flow.manualOnlyHint": "\u4E0D\u8BBE\u8C03\u5EA6\uFF0C\u53EA\u4ECE\u8FD9\u91CC\u6216\u5DE5\u5177\u624B\u52A8\u8FD0\u884C",
		  "flow.actionLatest": "\u6700\u65B0\u8FD0\u884C",
		  "flow.actionHistory": "\u8FD0\u884C\u5386\u53F2",
		  "flow.historyEmpty": "\u8FD8\u6CA1\u6709\u7F16\u6392\u8FD0\u884C\u8BB0\u5F55",
		  "flow.templateTitle": "\u4ECE\u6A21\u677F\u65B0\u5EFA\u7F16\u6392",
		  "flow.templateNote": "\u6A21\u677F\u53EA\u662F\u8D77\u70B9\uFF1A\u590D\u5236\u540E\u53EF\u4EE5\u81EA\u7531\u6539\u6B65\u9AA4\u3001\u4F9D\u8D56\u3001\u6A21\u578B\u4E0E\u8C03\u5EA6\u3002",
		  "flow.templateSteps": "{count} \u6B65\uFF1A{names}",
		  "flow.draftName": "\u65B0\u7F16\u6392",
		  "flow.formNew": "\u65B0\u5EFA\u7F16\u6392",
		  "flow.formEdit": "\u7F16\u8F91\u7F16\u6392",
		  "flow.namePlaceholder": "\u4F8B\u5982\uFF1A\u8C03\u7814\u2192\u64B0\u5199\u2192\u8BC4\u5BA1\u2192\u53D1\u5E03",
		  "flow.description": "\u63CF\u8FF0",
		  "flow.descriptionPlaceholder": "\u4E00\u53E5\u8BDD\u8BF4\u660E\u8FD9\u6761\u6D41\u6C34\u7EBF\u505A\u4EC0\u4E48\uFF08\u53EF\u9009\uFF09",
		  "flow.stepsTitle": "\u6B65\u9AA4\uFF08{count}\uFF09",
		  "flow.stepsHint": "\u6309\u4F9D\u8D56\u81EA\u52A8\u5E76\u884C\uFF1B\u6CA1\u6709\u4F9D\u8D56\u7684\u6B65\u9AA4\u540C\u65F6\u5F00\u8DD1\u3002",
		  "flow.stepAdd": "\u6DFB\u52A0\u6B65\u9AA4",
		  "flow.stepRemove": "\u5220\u9664\u6B65\u9AA4",
		  "flow.stepNamePlaceholder": "\u6B65\u9AA4\u540D\uFF08\u53EF\u9009\uFF09",
		  "flow.stepDeps": "\u4F9D\u8D56\uFF1A",
		  "flow.stepEntry": "\u5165\u53E3\u6B65\u9AA4",
		  "flow.stepPromptPlaceholder": "\u8FD9\u4E00\u6B65\u8BA9 Agent \u505A\u4EC0\u4E48\uFF1F\u53EF\u7528 {{steps.xxx.output}}\u3001{{steps.xxx.files}} \u5F15\u7528\u4E0A\u6E38\u4EA7\u51FA\uFF0C{{feedback}} \u5F15\u7528\u8BC4\u5BA1\u610F\u89C1\u3002",
		  "flow.stepOnFailHint": "\u672C\u6B65\u5931\u8D25\u540E\uFF1Astop \u505C\u6389\u6574\u7F16\u6392\uFF0Ccontinue \u7EE7\u7EED\u53EF\u7EE7\u7EED\u7684\u6B65\u9AA4",
		  "flow.onFailStop": "\u5931\u8D25\u5373\u505C",
		  "flow.onFailContinue": "\u5931\u8D25\u7EE7\u7EED",
		  "flow.stepTimeout": "\u8D85\u65F6\uFF08\u5206\u949F\uFF09",
		  "flow.stepPermission": "\u6743\u9650",
		  "flow.stepPermissionInherit": "\u7EE7\u627F\u7F16\u6392\u9ED8\u8BA4",
		  "flow.reviewEnable": "\u52A0\u8BC4\u5BA1\u6B65\u9AA4\uFF08\u4E0D\u8FC7\u5C31\u6253\u56DE\u91CD\u505A\uFF09",
		  "flow.reviewPromptPlaceholder": "\u8BC4\u5BA1\u6807\u51C6\uFF1A\u544A\u8BC9\u8BC4\u5BA1 Agent \u770B\u4EC0\u4E48\u3001\u4EC0\u4E48\u53EB\u901A\u8FC7\u3002\u8F93\u51FA\u5305\u542B\u6807\u8BB0\u8BCD\u5373\u901A\u8FC7\u3002",
		  "flow.reviewMarker": "\u901A\u8FC7\u6807\u8BB0",
		  "flow.reviewRounds": "\u6700\u591A\u8F6E\u6570",
		  "flow.reviewBadge": "\u8BC4\u5BA1\u6700\u591A {rounds} \u8F6E",
		  "flow.scheduleEnable": "\u8C03\u5EA6\u8FD0\u884C\uFF08\u4E0D\u52FE = \u4EC5\u624B\u52A8\uFF09",
		  "flow.permission": "\u9ED8\u8BA4\u6743\u9650\u9884\u8BBE",
		  "flow.permissionDefault": "\u4F7F\u7528\u5BBF\u4E3B\u9ED8\u8BA4\u6743\u9650",
		  "flow.defaultTimeout": "\u9ED8\u8BA4\u8D85\u65F6\uFF08\u5206\u949F\uFF09",
		  "flow.varsTitle": "\u53D8\u91CF",
		  "flow.varsHint": "\u5728\u6B65\u9AA4\u63D0\u793A\u8BCD\u91CC\u7528 {{vars.\u952E}} \u5F15\u7528\uFF1B\u8FD0\u884C\u65F6\u8FD8\u53EF\u4E34\u65F6\u8986\u76D6\u3002",
		  "flow.varKeyPlaceholder": "\u952E",
		  "flow.varValuePlaceholder": "\u503C",
		  "flow.varRemove": "\u5220\u9664\u53D8\u91CF",
		  "flow.varAdd": "\u6DFB\u52A0\u53D8\u91CF",
		  "flow.runVarsTitle": "\u8FD0\u884C\u300C{name}\u300D",
		  "flow.runVarsHint": "\u8FD9\u6B21\u8FD0\u884C\u4F7F\u7528\u7684\u53D8\u91CF\u503C\uFF1B\u7559\u7A7A\u6B65\u9AA4\u63D0\u793A\u91CC\u7684 {{vars.xxx}} \u539F\u6837\u4FDD\u7559\u3002\u4FEE\u6539\u53EA\u5F71\u54CD\u672C\u6B21\u3002",
		  "flow.runTitle": "\u7F16\u6392\u8FD0\u884C\uFF1A{name}",
		  "flow.runProgress": "\u8FDB\u5EA6",
		  "flow.runProgressValue": "{done}/{total} \u6B65\u5B8C\u6210",
		  "flow.runSteps": "\u6B65\u9AA4\u6267\u884C",
		  "flow.stepExpand": "\u5C55\u5F00",
		  "flow.stepCollapse": "\u6536\u8D77",
		  "flow.modeForm": "\u8868\u5355",
		  "flow.modeJson": "JSON",
		  "flow.modeHint": "\u8868\u5355\u9002\u5408\u5C0F\u767D\uFF1BJSON \u6A21\u5F0F\u53EF\u76F4\u63A5\u7C98\u8D34\u6574\u4E2A\u7F16\u6392\u5B9A\u4E49\u3002",
		  "flow.jsonInvalid": "JSON \u89E3\u6790\u5931\u8D25\uFF1A{message}",
		  "flow.jsonDiscardConfirm": "JSON \u91CC\u6709\u672A\u4FDD\u5B58\u7684\u6539\u52A8\uFF0C\u5207\u56DE\u8868\u5355\u5C06\u4E22\u5F03\u8FD9\u4E9B\u6539\u52A8\u3002\u7EE7\u7EED\uFF1F",
		  "flow.confirmClearRuns": "\u5C06\u6E05\u7A7A\u5168\u90E8\u5DF2\u7ED3\u675F\u7684\u7F16\u6392\u6267\u884C\u8BB0\u5F55\u3002",
		  "flow.stepRetrying": "\u91CD\u8BD5\u4E2D\u2026",
		  "flow.varsMissing": "\u4EE5\u4E0B\u53D8\u91CF\u8FD8\u6CA1\u6709\u503C\uFF1A{names}",
		  "flow.template.report-pipeline.name": "\u5B9A\u65F6\u7814\u7A76\u62A5\u544A\u6D41\u6C34\u7EBF",
		  "flow.template.report-pipeline.description": "\u8C03\u7814 \u2192 \u5206\u6790 \u2192 \u6210\u7A3F\uFF1A\u4E09\u6B65\u4E32\u884C\uFF0C\u6210\u7A3F\u540E\u7531\u8BC4\u5BA1\u628A\u5173\u8D28\u91CF\u3002",
		  "flow.template.report-pipeline.step.research": "\u8C03\u7814",
		  "flow.template.report-pipeline.step.analyze": "\u5206\u6790",
		  "flow.template.report-pipeline.step.draft": "\u6210\u7A3F",
		  "flow.template.parallel-summit.name": "\u591A\u89C6\u89D2\u5E76\u884C\u4F1A\u8BCA",
		  "flow.template.parallel-summit.description": "\u4E09\u4E2A\u4E13\u5BB6\u89C6\u89D2\u5E76\u884C\u72EC\u7ACB\u4F5C\u7B54\uFF0C\u6700\u540E\u7EFC\u5408\u6210\u4E00\u7248\u7ED3\u8BBA\u3002",
		  "flow.template.parallel-summit.step.optimist": "\u673A\u4F1A\u89C6\u89D2",
		  "flow.template.parallel-summit.step.skeptic": "\u98CE\u9669\u89C6\u89D2",
		  "flow.template.parallel-summit.step.pragmatist": "\u843D\u5730\u89C6\u89D2",
		  "flow.template.parallel-summit.step.synthesize": "\u7EFC\u5408",
		  "flow.template.deep-dive-review.name": "\u5199\u4F5C + \u5BF9\u6297\u8BC4\u5BA1",
		  "flow.template.deep-dive-review.description": "\u521D\u7A3F \u2192 \u8BC4\u5BA1 \u2192 \u4FEE\u8BA2\u95ED\u73AF\uFF1A\u8BC4\u5BA1\u4E0D\u901A\u8FC7\u81EA\u52A8\u5E26\u610F\u89C1\u8FD4\u5DE5\uFF0C\u6700\u591A 3 \u8F6E\u3002",
		  "flow.template.deep-dive-review.step.draft": "\u521D\u7A3F",
		  "flow.template.deep-dive-review.step.revise": "\u4FEE\u8BA2",
		  "flow.stepArtifacts": "{count} \u4E2A\u4EA7\u51FA",
		  "flow.stepRuns": "\u5173\u8054\u8FD0\u884C",
		  "flow.round": "\u7B2C {round} \u8F6E",
		  "flow.reviewCount": "\u8BC4\u5BA1 {count} \u6B21",
		  "flow.verdictPass": "\u901A\u8FC7",
		  "flow.verdictFail": "\u672A\u8FC7",
		  "flow.runStatus.running": "\u8FD0\u884C\u4E2D",
		  "flow.runStatus.succeeded": "\u5DF2\u5B8C\u6210",
		  "flow.runStatus.failed": "\u5931\u8D25",
		  "flow.runStatus.cancelled": "\u5DF2\u53D6\u6D88",
		  "flow.runStatus.interrupted": "\u5DF2\u4E2D\u65AD",
		  "flow.stepStatus.pending": "\u7B49\u5F85",
		  "flow.stepStatus.launched": "\u6267\u884C\u4E2D",
		  "flow.stepStatus.reviewing": "\u8BC4\u5BA1\u4E2D",
		  "flow.stepStatus.succeeded": "\u5B8C\u6210",
		  "flow.stepStatus.failed": "\u5931\u8D25",
		  "flow.stepStatus.skipped": "\u8DF3\u8FC7",
		  "flow.stepStatus.cancelled": "\u5DF2\u53D6\u6D88",
		  "toast.savedFlow": "\u5DF2\u4FDD\u5B58\u7F16\u6392\u300C{name}\u300D",
		  "toast.flowQueued": "\u7F16\u6392\u300C{name}\u300D\u5DF2\u542F\u52A8",
		  "run.field.flow": "\u6240\u5C5E\u7F16\u6392",
		  "run.field.flowLine": "\u6B65\u9AA4 {step} \xB7 {role}",
		  "run.field.flowRoleStep": "\u6267\u884C",
		  "run.field.flowRoleReview": "\u8BC4\u5BA1",
		  "run.field.flowOpen": "\u67E5\u770B\u7F16\u6392\u8FD0\u884C",
		  "error.reminderServiceMissing": "\u5BBF\u4E3B\u6CA1\u6709 schedule \u670D\u52A1\uFF0C\u539F\u751F\u63D0\u9192\u4E0D\u53EF\u7528",
		  "error.reminderCatalogMissing": "\u5BBF\u4E3B schedule \u670D\u52A1\u6CA1\u6709 catalog \u65B9\u6CD5\uFF0C\u65E0\u6CD5\u8BFB\u53D6\u539F\u751F\u63D0\u9192",
		  "error.reminderReadFailed": "\u8BFB\u53D6\u539F\u751F\u63D0\u9192\u5931\u8D25\uFF1A{message}",
		  "error.reminderHistoryUnavailable": "\u5BBF\u4E3B\u6CA1\u6709 schedule.history\uFF0C\u65E0\u6CD5\u8BFB\u53D6\u6295\u9012\u8BB0\u5F55",
		  "error.reminderHistoryUnexpected": "\u5BBF\u4E3B schedule.history \u8FD4\u56DE\u4E86\u610F\u5916\u7ED3\u679C",
		  "error.reminderGone": "\u63D0\u9192\u5DF2\u4E0D\u5B58\u5728\uFF08\u53EF\u80FD\u5DF2\u88AB\u5220\u9664\uFF09",
		  "error.reminderCursorMissing": "\u6295\u9012\u6E38\u6807\u4E0D\u5B58\u5728",
		  "error.reminderUpdateUnavailable": "\u5BBF\u4E3B\u6CA1\u6709 schedule.update\uFF0C\u65E0\u6CD5\u4FEE\u6539\u539F\u751F\u63D0\u9192",
		  "error.reminderUpdateUnexpected": "\u5BBF\u4E3B schedule.update \u8FD4\u56DE\u4E86\u610F\u5916\u7ED3\u679C",
		  "error.reminderEnded": "\u63D0\u9192\u5DF2\u7ECF\u7ED3\u675F\uFF0C\u65E0\u6CD5\u4FEE\u6539",
		  "error.reminderConflict": "\u63D0\u9192\u521A\u521A\u88AB\u6539\u52A8\u8FC7\uFF0C\u8BF7\u5237\u65B0\u540E\u518D\u8BD5",
		  "error.reminderTimingAt": "\u5355\u6B21\u63D0\u9192\u9700\u8981 at",
		  "error.reminderTimingEvery": "\u56FA\u5B9A\u95F4\u9694\u9700\u8981 every_seconds",
		  "error.reminderTimingDaily": "\u6BCF\u5929\u63D0\u9192\u9700\u8981 daily",
		  "error.reminderTimingWeekly": "\u6BCF\u5468\u63D0\u9192\u9700\u8981 weekly",
		  "error.reminderTimingCron": "Cron \u63D0\u9192\u9700\u8981 cron \u8868\u8FBE\u5F0F",
		  "error.reminderTimingUnknown": "\u672A\u77E5\u7684\u63D0\u9192\u89C4\u5219\u7C7B\u578B\uFF1A{kind}",
		  "runError.interrupted": "\u5BBF\u4E3B\u5728\u6267\u884C\u8FC7\u7A0B\u4E2D\u9000\u51FA\u6216\u63D2\u4EF6\u88AB\u91CD\u8F7D\uFF0C\u672C\u6B21\u8FD0\u884C\u672A\u5B8C\u6210",
		  "runError.cancelled_in_queue": "\u6392\u961F\u4E2D\u88AB\u53D6\u6D88",
		  "runError.cancelled": "\u5DF2\u624B\u52A8\u505C\u6B62\uFF08\u672A\u6536\u5230\u8F6E\u6B21\u7ED3\u675F\u4E8B\u4EF6\uFF09",
		  "runError.prompt_failed": "\u53D1\u8D77\u4F1A\u8BDD\u5931\u8D25\uFF1A{message}",
		  "runError.workspace_unavailable": "\u5DE5\u4F5C\u6587\u4EF6\u5939\u4E0D\u53EF\u7528\uFF1A{message}",
		  "runError.timeout": "\u8FD0\u884C\u8D85\u8FC7\u65F6\u9650\uFF0C\u5DF2\u53D6\u6D88",
		  "copySuffix": "\uFF08\u526F\u672C\uFF09"
		};
		var en = {
		  "app.title": "Automation tasks",
		  "app.subtitle": "Scheduled tasks really run on time and write artifacts to disk; conversation reminders are delivered back into their own session by the native schedule service. Display time zone: {zone}",
		  "app.connecting": "Connecting\u2026",
		  "boot.upgraded": "Plugin updated to {version} (previously {previous})",
		  "boot.safeTitle": "Safe mode: scheduler stopped",
		  "boot.safeBody": "The previous start did not finish, so this one mounts the interface only to avoid a crash loop. Reason: {detail}",
		  "boot.safeUnknown": "No failure was recorded",
		  "boot.resume": "Resume full start",
		  "boot.resuming": "Resuming\u2026",
		  "boot.resumed": "Scheduler and orchestration resumed",
		  "boot.repaired": "State file repaired from an older version: {detail}",
		  "boot.future": "The state file comes from a newer plugin version and is kept untouched: {detail}",
		  "boot.dshWarning": "{detail}",
		  "compat.title": "The cached interface and the Host are different versions",
		  "compat.body": "Page protocol {found}, Host protocol {expected}. Reload the page to load the new interface; if it stays like this, restart DSH.",
		  "compat.reload": "Reload page",
		  "compat.copy": "Copy diagnostics",
		  "compat.copied": "Copied",
		  "crash.title": "This panel failed to render",
		  "crash.body": "Tasks and run records are still on the Host disk and were not lost. Error: {message}",
		  "crash.retry": "Render again",
		  "crash.reload": "Reload page",
		  "crash.copy": "Copy error",
		  "crash.copied": "Copied",
		  "nav.tasks": "Tasks",
		  "nav.flows": "Flows",
		  "nav.runs": "Runs",
		  "action.newFromTemplate": "New from template",
		  "action.newTask": "+ New task",
		  "action.retry": "Retry",
		  "action.cancel": "Cancel",
		  "action.close": "Close",
		  "action.save": "Save",
		  "action.saveRun": "Save and run now",
		  "action.saving": "Saving\u2026",
		  "action.edit": "Edit",
		  "action.duplicate": "Duplicate",
		  "action.delete": "Delete",
		  "action.confirmDelete": "Confirm delete",
		  "action.runNow": "Run now",
		  "action.viewRuns": "View runs",
		  "action.details": "Details",
		  "action.stop": "Stop",
		  "action.rerun": "Run again",
		  "action.clearFinished": "Clear finished runs",
		  "action.open": "Open",
		  "action.openSession": "Open session",
		  "action.pickFolder": "Choose another folder\u2026",
		  "action.clearSelection": "Clear selection",
		  "filter.source": "Source",
		  "filter.sourceAll": "All",
		  "filter.sourceAuto": "Scheduled",
		  "filter.sourceReminder": "Conversation reminders",
		  "filter.status": "Status",
		  "filter.statusAll": "All",
		  "filter.statusRunning": "Active",
		  "filter.statusPaused": "Paused / ended",
		  "filter.searchPlaceholder": "Search names or prompts (both kinds)",
		  "filter.allStatuses": "All statuses",
		  "filter.allTriggers": "All triggers",
		  "filter.allTasks": "All tasks",
		  "reminder.bannerUnavailable": "{message} (automation tasks keep working)",
		  "list.emptyNoTasks": "No tasks yet. Create one, or ask the Agent in a chat to create it for you.",
		  "list.emptyNoMatch": "No task matches the current filters.",
		  "list.emptyHint": "Scheduled tasks really run at the configured time, with your chosen model, inside the chosen folder, and leave artifacts behind; conversation reminders only deliver a message back into their session.",
		  "list.selected.one": "{count} selected",
		  "list.selected.other": "{count} selected",
		  "list.processing": "Working\u2026",
		  "list.joinSeparator": "; ",
		  "list.detailSeparator": ": ",
		  "list.bulkEnable": "Enable selected",
		  "list.bulkPause": "Pause selected",
		  "list.bulkDelete": "Delete selected",
		  "list.bulkDeleteConfirm.one": "Delete {count} task? Run history is kept",
		  "list.bulkDeleteConfirm.other": "Delete {count} tasks? Run history is kept",
		  "list.bulkDeleting": "Deleting\u2026",
		  "list.bulkConfirmDelete": "Confirm bulk delete",
		  "toast.bulkEnabled.one": "Enabled {count} task",
		  "toast.bulkEnabled.other": "Enabled {count} tasks",
		  "toast.bulkPaused.one": "Paused {count} task",
		  "toast.bulkPaused.other": "Paused {count} tasks",
		  "toast.bulkDeleted.one": "Deleted {count} task",
		  "toast.bulkDeleted.other": "Deleted {count} tasks",
		  "toast.queued": "Run queued",
		  "toast.duplicated": "Task duplicated",
		  "toast.deleted": "Task deleted",
		  "toast.reminderDeleted": "Reminder deleted",
		  "toast.remindersDeleted.one": "Deleted {count} reminder",
		  "toast.remindersDeleted.other": "Deleted {count} reminders",
		  "toast.remindersPartial": "Deleted {done}, {failed} failed: {detail}",
		  "toast.reminderGone": "{id}: no longer in the list",
		  "toast.retried": "Run resubmitted",
		  "toast.stopRequested": "Stop requested",
		  "toast.runsCleared": "Run history cleared",
		  "toast.savedTask": "Saved \u201C{name}\u201D",
		  "toast.savedTaskNext": "Saved \u201C{name}\u201D, next run {time} ({zone})",
		  "toast.savedAndStarted": "Saved and started (run {run}, status {status})",
		  "reminder.selection.one": "{count} conversation reminder selected \xB7 native reminders cannot be enabled or paused in bulk; deletion runs one by one and reports each result",
		  "reminder.selection.other": "{count} conversation reminders selected \xB7 native reminders cannot be enabled or paused in bulk; deletion runs one by one and reports each result",
		  "reminder.bulkDelete": "Delete {count} reminders",
		  "reminder.bulkDeleteConfirm.one": "Delete {count} reminder?",
		  "reminder.bulkDeleteConfirm.other": "Delete {count} reminders?",
		  "card.enabled": "Enabled",
		  "card.paused": "Paused",
		  "card.persistent": "Persistent session",
		  "card.modelDefault": "Model: not pinned (follows the Host default)",
		  "card.model": "Model: {model}",
		  "card.workspace": "Workspace {id}",
		  "card.workspaceUnregistered": "{path} (unregistered)",
		  "card.taskDir": "Task folder",
		  "card.rule": "Rule: {rule}",
		  "card.next": "Next: {value}",
		  "card.folder": "Folder: {value}",
		  "card.needsConfirm": "Needs review: {issues}",
		  "card.missedPolicy": "Missed while off: {value}",
		  "card.timeout": "Timeout: {minutes} min",
		  "card.retries": "Retries: {count}",
		  "card.validity": "Active window: {value}",
		  "card.validityForever": "always",
		  "card.validityPaused": "paused",
		  "card.lastError": "Last error: {message}",
		  "card.overdue": "Scheduled time has passed; waiting for the scheduler loop",
		  "card.deleteConfirm": "Delete this task (run history is kept)?",
		  "card.pauseTitle": "Click to pause",
		  "card.enableTitle": "Click to enable",
		  "schedule.onceUnset": "Once (time not set)",
		  "schedule.once": "Once \xB7 {time} ({zone})",
		  "schedule.every": "Every {interval}",
		  "schedule.intervalDays.one": "{count} day",
		  "schedule.intervalDays.other": "{count} days",
		  "schedule.intervalHours.one": "{count} hour",
		  "schedule.intervalHours.other": "{count} hours",
		  "schedule.intervalMinutes.one": "{count} minute",
		  "schedule.intervalMinutes.other": "{count} minutes",
		  "schedule.daily": "Daily \xB7 {time} ({zone})",
		  "schedule.weekly": "Weekly \xB7 {weekdays} {time} ({zone})",
		  "schedule.cron": "Cron {expression} ({zone})",
		  "schedule.unset": "Not set",
		  "status.queued": "Queued",
		  "status.running": "Running",
		  "status.waiting-approval": "Waiting for approval",
		  "status.succeeded": "Succeeded",
		  "status.failed": "Failed",
		  "status.cancelled": "Cancelled",
		  "status.timeout": "Timed out",
		  "trigger.schedule": "Scheduled",
		  "trigger.catchup": "Catch-up",
		  "trigger.manual": "Manual",
		  "trigger.retry": "Retry",
		  "trigger.flow": "Flow step",
		  "session.independent": "Independent session",
		  "session.persistent": "Persistent session",
		  "session.independentCreate": "Independent session (new each run)",
		  "session.persistentReuse": "Persistent session (reuse one dedicated session)",
		  "preset.read-only": "Read-only",
		  "preset.workspace-write": "Workspace writes",
		  "preset.danger-full-access": "Full access",
		  "preset.legacy": "Legacy pair (sandbox {sandbox} / approval {approval})",
		  "preset.unknown": "This preset is no longer in the Host catalog; choose again",
		  "runs.empty": "No runs yet.",
		  "runs.attempt": "Attempt {attempt}",
		  "runs.artifacts": "Artifacts ({count}): {names}",
		  "runs.artifactsMore": " \u2026",
		  "run.title": "Run details \xB7 {name}",
		  "run.field.status": "Status",
		  "run.field.trigger": "Trigger",
		  "run.field.scheduled": "Scheduled for",
		  "run.field.started": "Started",
		  "run.field.ended": "Ended",
		  "run.field.duration": "Duration",
		  "run.field.timeout": "Timeout",
		  "run.field.timeoutPending": "\u2014 (not started yet)",
		  "run.field.timeoutLegacy": "\u2014 (not recorded in this older run)",
		  "run.field.timeoutMinutes": "{count} min",
		  "run.field.deadline": "Deadline",
		  "run.field.sessionMode": "Session mode",
		  "run.field.model": "Model used",
		  "run.field.permission": "Permission preset",
		  "run.legacyPermission": "Legacy pair",
		  "run.field.session": "Run session",
		  "run.section.error": "Error",
		  "run.section.artifacts": "Artifacts ({count})",
		  "run.artifactsEmpty": "This run wrote no files into the working folder.",
		  "run.section.tools": "Tools called ({count})",
		  "run.section.output": "Output",
		  "run.section.log": "Execution log",
		  "run.errorCode": " ({code})",
		  "form.newTitle": "New scheduled task",
		  "form.editTitle": "Edit scheduled task",
		  "form.name": "Task name",
		  "form.namePlaceholder": "e.g. Daily AI news HTML brief",
		  "form.prompt": "Task prompt",
		  "form.promptPlaceholder": "The instruction that really runs on schedule. State the files and formats it must produce.",
		  "form.model": "Model",
		  "form.modelDefault": "Follow the default model",
		  "form.workspace": "Working folder",
		  "form.workspaceTaskDir": "Task folder (created by the plugin)",
		  "form.workspaceCustom": "Custom path (not a registered Host workspace)",
		  "form.workspacePathPlaceholder": "Absolute path",
		  "form.workspaceHintWorkspace": "Resolved through the workspace registered in the Host. After a rename or move the task follows the Host\u2019s latest path, and a deleted workspace fails loudly instead of silently switching folders.",
		  "form.workspaceHintCustom": "This is a raw path that is not a registered Host workspace: if the folder moves, the run fails instead of falling back elsewhere.",
		  "form.workspaceHintTaskDir": "The plugin creates a dedicated folder for this task inside its own data directory; artifacts are written only there.",
		  "form.workspaceCurrent": "Current: {path}",
		  "form.reasoning": "Thinking level ({model} supports this)",
		  "form.reasoningDefault": "Follow the model default",
		  "form.reasoningSuffix": " (default)",
		  "form.sessionMode": "Session mode",
		  "form.timeZone": "Task time zone",
		  "form.schedule": "Schedule",
		  "form.repeat": "Repeat",
		  "form.timeOrExpr": "Time / expression",
		  "form.intervalPlaceholder": "Interval in minutes",
		  "form.weekdays": "Days of the week",
		  "form.validity": "Active window",
		  "form.forever": "No end date",
		  "form.window": "Custom range",
		  "form.missed": "When a run is missed",
		  "form.catchup": "Catch up the latest one after startup",
		  "form.skip": "Skip it",
		  "form.startAt": "Starts",
		  "form.endAt": "Ends",
		  "form.retries": "Retries on failure",
		  "form.timeout": "Run timeout (minutes)",
		  "form.status": "Status",
		  "form.enabled": "Enabled",
		  "form.paused": "Paused",
		  "form.permissions": "Permissions (the Host\u2019s three native presets)",
		  "form.permissionPreset": "Permission preset",
		  "form.permissionNone": "(no preset \xB7 keeps the legacy pair)",
		  "form.permissionHint": "The preset applies only to this task\u2019s session; it never changes other sessions or the Host default. Current: {value}",
		  "form.fullAccessTitle": "Enable full access?",
		  "form.fullAccessBody": "This task will have full file and command access while running unattended, with no approval interception. The native UI asks for the same confirmation.",
		  "form.fullAccessAccept": "I understand the risk and want to continue",
		  "form.attachments": "Reference attachments (one absolute path per line; these are file references written into the prompt, not native chat attachments)",
		  "form.noPicker": "This Host has no directory picker; type an absolute path instead",
		  "form.noPath": "The Host returned no directory path; type an absolute path instead",
		  "form.saveFailed": "Save failed: {message}",
		  "form.startedFail": "Saved \u201C{name}\u201D, but starting it failed: {message}",
		  "reminder.badge": "Conversation reminder",
		  "reminder.statusActive": "Delivering",
		  "reminder.statusInactive": "Ended",
		  "reminder.overdue": "Past its trigger time; waiting for delivery",
		  "reminder.rule": "Rule: {rule}",
		  "reminder.next": "Next: {time}{zone}",
		  "reminder.deliverTo": "Delivers to session:",
		  "reminder.unknownSession": "(unknown session)",
		  "reminder.note": "A native reminder only delivers its message back into the session; it produces no run record and no artifacts. \u201CDelivered\u201D is not \u201Cexecuted\u201D.",
		  "reminder.openHistory": "Delivery history / Edit",
		  "reminder.pauseDisabled": "Pause (not supported natively)",
		  "reminder.pauseTitle": "Native reminders have no enabled/paused state; to stop one, delete it or use a scheduled task",
		  "reminder.deleteConfirm": "Delete this reminder? Messages already queued are not recalled",
		  "reminder.detailTitle": "Reminder: {title}",
		  "reminder.detailNote": "This is a native DSH conversation reminder delivered by the native schedule service. It has no run records: the entries below only say when a message was delivered and to which session.",
		  "reminder.name": "Name",
		  "reminder.content": "Content",
		  "reminder.triggerRule": "Trigger rule",
		  "reminder.type": "Type",
		  "reminder.typeDaily": "Daily",
		  "reminder.typeWeekly": "Weekly",
		  "reminder.typeCron": "Cron",
		  "reminder.typeEvery": "Fixed interval",
		  "reminder.typeAt": "Once",
		  "reminder.intervalSeconds": "Interval (seconds)",
		  "reminder.cronExpr": "Cron expression",
		  "reminder.time": "Time",
		  "reminder.weekday": "Weekday",
		  "reminder.timeZone": "Time zone",
		  "reminder.saveNameContent": "Save name and content only",
		  "reminder.saveWithRule": "Save and change the trigger rule",
		  "reminder.history": "Delivery history",
		  "reminder.historyLoading": "Reading delivery history\u2026",
		  "reminder.historyEmpty": "No deliveries yet.",
		  "reminder.delivered": "Delivered \xB7 {time}",
		  "reminder.historyScheduled": "Scheduled {scheduled} \xB7 message {id}",
		  "reminder.historyPruned": "Older entries were removed by the retention policy",
		  "reminder.historyRetention": " (kept: {days} days / {records} entries)",
		  "reminder.savedWithRule": "Saved the reminder name, content and trigger rule",
		  "reminder.savedNameContent": "Saved the reminder name and content",
		  "reminder.unnamed": "(untitled reminder)",
		  "reminder.ruleOnce": "Once \xB7 {time}",
		  "reminder.ruleAfter.one": "One-shot \xB7 {count} second after creation",
		  "reminder.ruleAfter.other": "One-shot \xB7 {count} seconds after creation",
		  "reminder.ruleEvery": "Every {interval}",
		  "reminder.ruleUnknown": "Unknown rule",
		  "template.pickerTitle": "New from template",
		  "template.note": "Template description (not the task instruction; the instruction comes from the template\u2019s own prompt)",
		  "template.command": "Task instruction (stored text, not translated)",
		  "template.aiNews.name": "Daily AI news HTML brief",
		  "template.aiNews.description": "Search AI news at a fixed time in the task\u2019s time zone and produce a dated HTML brief with a summary and source links.",
		  "template.weekly.name": "Working-folder weekly report",
		  "template.weekly.description": "Scan a chosen folder for recent changes at a fixed weekly time and produce a Markdown weekly report.",
		  "template.blank.name": "Blank task",
		  "template.blank.description": "Write the prompt and schedule from scratch.",
		  "template.blank.taskName": "New task",
		  "legacy.redirect": "Automation tasks are merged into the native \u201CAutomation tasks\u201D entry",
		  "legacyIssue.permission_pair_unknown": "The permission pair (sandbox {sandbox} / approval {approval}) matches no Host preset; choose one again",
		  "legacyIssue.workspace_unregistered": "The working folder is the raw path {path}, which is not a registered Host workspace",
		  "legacyIssue.model_unpinned": "The model is not pinned (older task; it follows the Host default model at run time)",
		  "unit.hour.one": "1 hour",
		  "unit.hour.other": "{count} hours",
		  "unit.minute.one": "1 minute",
		  "unit.minute.other": "{count} minutes",
		  "unit.second.one": "1 second",
		  "unit.second.other": "{count} seconds",
		  "duration.ms": "{count} ms",
		  "duration.seconds": "{count} s",
		  "duration.minutes": "{count} min",
		  "duration.minutesSeconds": "{minutes} min {seconds} s",
		  "error.localeMissing": "The Host did not provide its locale service (@deepseek-ai/dsh-client-locale), so Task Center cannot render.",
		  "error.localeMissingHint": "Check that the plugin manifest lists that provider in dsh.client.inject.",
		  "error.network": "Cannot reach Task Center: {message}",
		  "error.stateFailed": "Could not read the Task Center state.",
		  "error.invalidTask": "The task did not pass validation: {message}",
		  "error.taskNotFound": "The task does not exist",
		  "error.taskDeleted": "The task was deleted and cannot be re-run",
		  "error.taskBusy": "That task is already running",
		  "error.runNotFound": "The run record does not exist",
		  "error.runNotActive": "That run has already finished",
		  "error.sessionUnavailable": "Could not create a session",
		  "error.diagnosticsDisabled": "Diagnostic endpoints are off by default; enable the diagnostics option only when you really need them",
		  "error.methodNotAllowed": "{op} can only be called with POST",
		  "error.unsupportedMediaType": "The request body must be application/json",
		  "error.badJson": "The request body is not valid JSON",
		  "error.unknownOp": "Unknown operation {op}",
		  "error.internal": "Endpoint failed: {message}",
		  "error.timeout": "The endpoint did not answer in time: {message}",
		  "error.protocolMismatch": "The interface and the Host are different versions \u2014 reload the page or restart DSH: {message}",
		  "error.bootUnavailable": "This mount has no boot ledger, so the start mode cannot be switched",
		  "error.bootResumeFailed": "Resuming the full start failed: {message}",
		  "error.graphUnavailable": "Could not read the session graph: {message}",
		  "error.toolsUnavailable": "Could not read the tool list: {message}",
		  "error.sessionPermissionFailed": "Could not read the session permissions: {message}",
		  "error.reminderHistoryFailed": "Could not read delivery history: {message}",
		  "error.reminderUpdateFailed": "Could not update the reminder: {message}",
		  "error.reminderDeleteFailed": "Could not delete the reminder: {message}",
		  "error.reminderDeleteUnavailable": "The Host has no schedule.delete, so native reminders cannot be deleted",
		  "error.reminderDeleteUnexpected": "schedule.delete returned an unexpected result",
		  "error.invalidFlow": "The flow did not pass validation: {message}",
		  "error.flowNotFound": "The flow does not exist",
		  "error.flowBusy": "This flow is already running; wait for it to finish before starting again",
		  "error.flowRunNotFound": "The flow run record does not exist",
		  "error.flowRunNotActive": "That flow run has already finished",
		  "error.stepNotRetryable": "This step cannot be retried now",
		  "error.stepNotFound": "Step not found",
		  "error.flowsUnavailable": "This build ships without the orchestration engine",
		  "error.workspaceCreateFailed": "Failed to create the working directory",
		  "flow.viewDefs": "Flows ({count})",
		  "flow.viewHistory": "Flow runs ({count})",
		  "flow.searchPlaceholder": "Search flow name or description\u2026",
		  "flow.filterAllFlows": "All flows",
		  "flow.newFromTemplate": "From template",
		  "flow.newFlow": "New flow",
		  "flow.emptyTitle": "No flows yet",
		  "flow.emptyNoMatch": "No matching flows",
		  "flow.emptyHint": "Split work across agents: each step hands its output to the next, and a failed review sends it back for another round.",
		  "flow.runningNow.one": "{count} flow running",
		  "flow.runningNow.other": "{count} flows running",
		  "flow.stepCount": "{count} steps",
		  "flow.hasReview": "with review",
		  "flow.manualOnly": "Manual only",
		  "flow.manualOnlyHint": "No schedule \u2014 run it from here or from tools",
		  "flow.actionLatest": "Latest run",
		  "flow.actionHistory": "Run history",
		  "flow.historyEmpty": "No flow runs yet",
		  "flow.templateTitle": "New flow from template",
		  "flow.templateNote": "A template is only a starting point: edit steps, dependencies, models and schedule freely after copying.",
		  "flow.templateSteps": "{count} steps: {names}",
		  "flow.draftName": "New flow",
		  "flow.formNew": "New flow",
		  "flow.formEdit": "Edit flow",
		  "flow.namePlaceholder": "e.g. Research \u2192 Draft \u2192 Review \u2192 Publish",
		  "flow.description": "Description",
		  "flow.descriptionPlaceholder": "One line on what this pipeline does (optional)",
		  "flow.stepsTitle": "Steps ({count})",
		  "flow.stepsHint": "Independent steps run in parallel; the DAG orders the rest.",
		  "flow.stepAdd": "Add step",
		  "flow.stepRemove": "Remove step",
		  "flow.stepNamePlaceholder": "Step name (optional)",
		  "flow.stepDeps": "Depends on:",
		  "flow.stepEntry": "entry step",
		  "flow.stepPromptPlaceholder": "What should this agent do? Reference upstream output with {{steps.xxx.output}} / {{steps.xxx.files}} and review notes with {{feedback}}.",
		  "flow.stepOnFailHint": "If this step fails: stop halts the flow, continue lets unaffected steps proceed",
		  "flow.onFailStop": "Stop on fail",
		  "flow.onFailContinue": "Continue on fail",
		  "flow.stepTimeout": "Timeout (min)",
		  "flow.stepPermission": "Permission",
		  "flow.stepPermissionInherit": "Inherit flow default",
		  "flow.reviewEnable": "Add a review step (a failed review reruns this step)",
		  "flow.reviewPromptPlaceholder": "Review rubric: what to check and what counts as a pass. Output containing the marker passes.",
		  "flow.reviewMarker": "Pass marker",
		  "flow.reviewRounds": "Max rounds",
		  "flow.reviewBadge": "Review up to {rounds} rounds",
		  "flow.scheduleEnable": "Run on a schedule (unchecked = manual only)",
		  "flow.permission": "Default permission preset",
		  "flow.permissionDefault": "Use Host default permission",
		  "flow.defaultTimeout": "Default timeout (min)",
		  "flow.varsTitle": "Variables",
		  "flow.varsHint": "Reference them as {{vars.key}} inside step prompts; they can be overridden per run.",
		  "flow.varKeyPlaceholder": "key",
		  "flow.varValuePlaceholder": "value",
		  "flow.varRemove": "Remove variable",
		  "flow.varAdd": "Add variable",
		  "flow.runVarsTitle": "Run \u201C{name}\u201D",
		  "flow.runVarsHint": "Variable values for this run; untouched {{vars.xxx}} placeholders stay literal. Changes apply to this run only.",
		  "flow.runTitle": "Flow run: {name}",
		  "flow.runProgress": "Progress",
		  "flow.runProgressValue": "{done}/{total} steps done",
		  "flow.runSteps": "Step execution",
		  "flow.stepExpand": "Expand",
		  "flow.stepCollapse": "Collapse",
		  "flow.modeForm": "Form",
		  "flow.modeJson": "JSON",
		  "flow.modeHint": "Form mode suits newcomers; JSON mode pastes the whole definition.",
		  "flow.jsonInvalid": "JSON parse failed: {message}",
		  "flow.jsonDiscardConfirm": "JSON edits will be lost if you switch back to Form. Continue?",
		  "flow.confirmClearRuns": "This clears all finished flow-run records.",
		  "flow.stepRetrying": "Retrying\u2026",
		  "flow.varsMissing": "These variables still need values: {names}",
		  "flow.template.report-pipeline.name": "Scheduled research pipeline",
		  "flow.template.report-pipeline.description": "Research \u2192 analyze \u2192 draft: three serial steps, with a review gate on the final draft.",
		  "flow.template.report-pipeline.step.research": "Research",
		  "flow.template.report-pipeline.step.analyze": "Analyze",
		  "flow.template.report-pipeline.step.draft": "Draft",
		  "flow.template.parallel-summit.name": "Parallel expert summit",
		  "flow.template.parallel-summit.description": "Three expert lenses answer in parallel, then a synthesis step merges the conclusions.",
		  "flow.template.parallel-summit.step.optimist": "Opportunity lens",
		  "flow.template.parallel-summit.step.skeptic": "Risk lens",
		  "flow.template.parallel-summit.step.pragmatist": "Pragmatic lens",
		  "flow.template.parallel-summit.step.synthesize": "Synthesize",
		  "flow.template.deep-dive-review.name": "Draft + adversarial review",
		  "flow.template.deep-dive-review.description": "Draft \u2192 review \u2192 revise loop: a failed review sends the step back with feedback, up to 3 rounds.",
		  "flow.template.deep-dive-review.step.draft": "Draft",
		  "flow.template.deep-dive-review.step.revise": "Revise",
		  "flow.stepArtifacts": "{count} artifacts",
		  "flow.stepRuns": "Linked runs",
		  "flow.round": "Round {round}",
		  "flow.reviewCount": "{count} reviews",
		  "flow.verdictPass": "passed",
		  "flow.verdictFail": "rejected",
		  "flow.runStatus.running": "Running",
		  "flow.runStatus.succeeded": "Succeeded",
		  "flow.runStatus.failed": "Failed",
		  "flow.runStatus.cancelled": "Cancelled",
		  "flow.runStatus.interrupted": "Interrupted",
		  "flow.stepStatus.pending": "Pending",
		  "flow.stepStatus.launched": "Running",
		  "flow.stepStatus.reviewing": "Reviewing",
		  "flow.stepStatus.succeeded": "Done",
		  "flow.stepStatus.failed": "Failed",
		  "flow.stepStatus.skipped": "Skipped",
		  "flow.stepStatus.cancelled": "Cancelled",
		  "toast.savedFlow": "Flow \u201C{name}\u201D saved",
		  "toast.flowQueued": "Flow \u201C{name}\u201D started",
		  "run.field.flow": "Flow",
		  "run.field.flowLine": "step {step} \xB7 {role}",
		  "run.field.flowRoleStep": "step",
		  "run.field.flowRoleReview": "review",
		  "run.field.flowOpen": "Open flow run",
		  "error.reminderServiceMissing": "The Host has no schedule service; native reminders are unavailable",
		  "error.reminderCatalogMissing": "The Host schedule service has no catalog method, so native reminders cannot be read",
		  "error.reminderReadFailed": "Could not read native reminders: {message}",
		  "error.reminderHistoryUnavailable": "The Host has no schedule.history, so delivery history cannot be read",
		  "error.reminderHistoryUnexpected": "schedule.history returned an unexpected result",
		  "error.reminderGone": "The reminder no longer exists (it may have been deleted)",
		  "error.reminderCursorMissing": "The delivery cursor does not exist",
		  "error.reminderUpdateUnavailable": "The Host has no schedule.update, so native reminders cannot be changed",
		  "error.reminderUpdateUnexpected": "schedule.update returned an unexpected result",
		  "error.reminderEnded": "The reminder has ended and cannot be changed",
		  "error.reminderConflict": "The reminder was just changed elsewhere; reload and try again",
		  "error.reminderTimingAt": "A one-off reminder needs `at`",
		  "error.reminderTimingEvery": "A fixed interval needs `every_seconds`",
		  "error.reminderTimingDaily": "A daily reminder needs `daily`",
		  "error.reminderTimingWeekly": "A weekly reminder needs `weekly`",
		  "error.reminderTimingCron": "A Cron reminder needs a cron expression",
		  "error.reminderTimingUnknown": "Unknown reminder rule type: {kind}",
		  "runError.interrupted": "The Host exited or the plugin reloaded mid-run; this run did not finish",
		  "runError.cancelled_in_queue": "Cancelled while queued",
		  "runError.cancelled": "Stopped manually (no turn-complete event arrived)",
		  "runError.prompt_failed": "Could not start the session: {message}",
		  "runError.workspace_unavailable": "The working folder is unavailable: {message}",
		  "runError.timeout": "The run exceeded its deadline and was cancelled",
		  "copySuffix": " (copy)"
		};
		var MESSAGES = { zh, en };
		function normalizeLocale(id) {
		  const value = typeof id === "string" ? id.trim().toLowerCase() : "";
		  if (value === "") return "en";
		  if (value.startsWith("zh")) return "zh";
		  return "en";
		}
		function translate(locale, key, params) {
		  const dict = MESSAGES[locale];
		  const template = dict[key] ?? MESSAGES.en[key] ?? key;
		  return interpolate(template, params);
		}
		function interpolate(template, params) {
		  if (params === void 0) return template;
		  return template.replace(
		    /\{(\w+)\}/g,
		    (match, name2) => Object.prototype.hasOwnProperty.call(params, name2) ? String(params[name2]) : match
		  );
		}
		function plural(locale, baseKey, count, params) {
		  let category = "other";
		  try {
		    category = new Intl.PluralRules(locale).select(count);
		  } catch {
		    category = "other";
		  }
		  const dict = MESSAGES[locale];
		  const english = MESSAGES.en;
		  const template = dict[`${baseKey}.${category}`] ?? dict[`${baseKey}.other`] ?? english[`${baseKey}.${category}`] ?? english[`${baseKey}.other`] ?? dict[baseKey] ?? english[baseKey] ?? baseKey;
		  return interpolate(template, { count, ...params ?? {} });
		}
		function pluralKey(locale, baseKey, count) {
		  let category = "other";
		  try {
		    category = new Intl.PluralRules(locale).select(count);
		  } catch {
		    category = "other";
		  }
		  const dict = MESSAGES[locale];
		  const english = MESSAGES.en;
		  for (const candidate of [`${baseKey}.${category}`, `${baseKey}.other`]) {
		    if (dict[candidate] !== void 0 || english[candidate] !== void 0) return candidate;
		  }
		  return baseKey;
		}
		var dateTimeFormats = /* @__PURE__ */ new Map();
		function formatter(locale, timeZone, options) {
		  const tag = locale === "zh" ? "zh-CN" : "en-US";
		  const cacheKey = `${tag}|${timeZone}|${JSON.stringify(options)}`;
		  const cached = dateTimeFormats.get(cacheKey);
		  if (cached !== void 0) return cached;
		  const created = new Intl.DateTimeFormat(tag, { timeZone, ...options });
		  dateTimeFormats.set(cacheKey, created);
		  return created;
		}
		function instantOf(value) {
		  if (value === null || value === void 0) return null;
		  const at = typeof value === "number" ? value : Date.parse(value);
		  return Number.isFinite(at) ? at : null;
		}
		function formatDateTime(value, locale, timeZone) {
		  const at = instantOf(value);
		  if (at === null) return "\u2014";
		  const date = formatter(locale, timeZone, { year: "numeric", month: "short", day: "numeric" }).format(at);
		  const time = formatTime(at, locale, timeZone);
		  return locale === "en" ? `${date}, ${time}` : `${date} ${time}`;
		}
		function formatTime(value, locale, timeZone) {
		  const at = instantOf(value);
		  if (at === null) return "\u2014";
		  return formatter(locale, timeZone, {
		    hour: "2-digit",
		    minute: "2-digit",
		    hour12: locale === "en"
		  }).format(at);
		}
		function formatWeekday(isoWeekday, locale) {
		  const day = Number.isFinite(isoWeekday) ? Math.min(7, Math.max(1, Math.trunc(isoWeekday))) : 1;
		  const reference = Date.UTC(2024, 0, day, 12);
		  return formatter(locale, "UTC", { weekday: "short" }).format(reference);
		}
		function formatWeekdayList(days, locale) {
		  const labels = [...new Set(days.map((day) => Math.trunc(Number(day))))].filter((day) => Number.isFinite(day) && day >= 1 && day <= 7).sort((left, right) => left - right).map((day) => formatWeekday(day, locale));
		  return labels.join(locale === "zh" ? "\u3001" : ", ");
		}
		function joinList(parts, locale) {
		  return parts.filter((part) => part !== "").join(locale === "zh" ? "\uFF1B" : "; ");
		}
		function formatNumber(value, locale) {
		  if (!Number.isFinite(value)) return "\u2014";
		  return new Intl.NumberFormat(localeTag(locale)).format(value);
		}
		function localeTag(locale) {
		  return locale === "zh" ? "zh-CN" : "en-US";
		}
		function formatDuration(ms, t) {
		  if (ms === null || ms === void 0 || !Number.isFinite(ms)) return "\u2014";
		  if (ms < 1e3) return t("duration.ms", { count: Math.round(ms) });
		  const seconds = Math.round(ms / 1e3);
		  if (seconds < 60) return t("duration.seconds", { count: seconds });
		  const minutes = Math.floor(seconds / 60);
		  const rest = seconds % 60;
		  return rest === 0 ? t("duration.minutes", { count: minutes }) : t("duration.minutesSeconds", { minutes, seconds: rest });
		}
		function formatBytes(size, locale) {
		  if (!Number.isFinite(size) || size < 0) return "\u2014";
		  if (size < 1024) return `${formatNumber(size, locale)} B`;
		  if (size < 1024 * 1024) return `${decimal(size / 1024, locale)} KB`;
		  return `${decimal(size / (1024 * 1024), locale)} MB`;
		}
		function decimal(value, locale) {
		  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
		    minimumFractionDigits: 1,
		    maximumFractionDigits: 1
		  }).format(value);
		}
		function describeScheduleText(spec, timeZone, options) {
		  const { locale, t } = options;
		  if (spec === null || spec === void 0) return t("schedule.unset");
		  switch (spec.kind) {
		    case "once": {
		      if (spec.at === null || spec.at === void 0 || spec.at === "") return t("schedule.onceUnset");
		      return t("schedule.once", { time: formatDateTime(spec.at, locale, timeZone), zone: timeZone });
		    }
		    case "interval":
		      return t("schedule.every", { interval: intervalText(spec.everyMinutes ?? 60, locale) });
		    case "daily":
		      return t("schedule.daily", { time: spec.time ?? "09:00", zone: timeZone });
		    case "weekly":
		      return t("schedule.weekly", {
		        weekdays: formatWeekdayList(spec.weekdays ?? [], locale),
		        time: spec.time ?? "09:00",
		        zone: timeZone
		      });
		    case "cron":
		      return t("schedule.cron", { expression: spec.cron ?? "", zone: timeZone });
		    default:
		      return t("schedule.unset");
		  }
		}
		function intervalText(minutes, locale) {
		  const value = Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : 60;
		  if (value % (24 * 60) === 0) return plural(locale, "schedule.intervalDays", value / (24 * 60));
		  if (value % 60 === 0) return plural(locale, "schedule.intervalHours", value / 60);
		  return plural(locale, "schedule.intervalMinutes", value);
		}
		function describeReminderText(row, fallbackZone, options) {
		  const { locale, t } = options;
		  const descriptor = row.descriptor ?? null;
		  if (descriptor === null) return row.rule === "" ? t("reminder.ruleUnknown") : row.rule;
		  const zone = descriptor.timeZone ?? row.timeZone ?? fallbackZone;
		  switch (descriptor.kind) {
		    case "at": {
		      const time = descriptor.at ?? (row.scheduledAt === "" ? null : row.scheduledAt);
		      return time === null ? t("schedule.onceUnset") : t("reminder.ruleOnce", { time: formatDateTime(time, locale, zone) });
		    }
		    case "after":
		      return plural(locale, "reminder.ruleAfter", descriptor.afterSeconds ?? 0);
		    case "every": {
		      const seconds = descriptor.everySeconds ?? 0;
		      return t("reminder.ruleEvery", { interval: secondsText(seconds, locale) });
		    }
		    case "daily":
		      return t("schedule.daily", { time: descriptor.time ?? "09:00", zone });
		    case "weekly":
		      return t("schedule.weekly", {
		        weekdays: formatWeekdayList(descriptor.weekdays ?? [], locale),
		        time: descriptor.time ?? "09:00",
		        zone
		      });
		    case "cron":
		      return t("schedule.cron", { expression: descriptor.cron ?? "", zone });
		    default:
		      return row.rule;
		  }
		}
		function secondsText(seconds, locale) {
		  const value = Number.isFinite(seconds) && seconds > 0 ? Math.trunc(seconds) : 60;
		  const hours = Math.trunc(value / 3600);
		  const minutes = Math.trunc(value % 3600 / 60);
		  const rest = value % 60;
		  const parts = [];
		  if (hours > 0) parts.push(plural(locale, "unit.hour", hours));
		  if (minutes > 0) parts.push(plural(locale, "unit.minute", minutes));
		  if (rest > 0) parts.push(plural(locale, "unit.second", rest));
		  return parts.length === 0 ? plural(locale, "unit.second", value) : parts.join(" ");
		}
		var RUN_STATUS_KEYS = {
		  queued: "status.queued",
		  running: "status.running",
		  "waiting-approval": "status.waiting-approval",
		  succeeded: "status.succeeded",
		  failed: "status.failed",
		  cancelled: "status.cancelled",
		  timeout: "status.timeout"
		};
		var RUN_TRIGGER_KEYS = {
		  schedule: "trigger.schedule",
		  catchup: "trigger.catchup",
		  manual: "trigger.manual",
		  retry: "trigger.retry",
		  flow: "trigger.flow"
		};
		var PRESET_KEYS = {
		  "read-only": "preset.read-only",
		  "workspace-write": "preset.workspace-write",
		  "danger-full-access": "preset.danger-full-access"
		};
		function statusLabel(status, t) {
		  const key = RUN_STATUS_KEYS[status];
		  return key === void 0 ? status : t(key);
		}
		function triggerLabel(trigger, t) {
		  const key = RUN_TRIGGER_KEYS[trigger];
		  return key === void 0 ? trigger : t(key);
		}
		function sessionModeLabel(mode, t) {
		  return t(mode === "persistent" ? "session.persistent" : "session.independent");
		}
		function presetLabel(entry, t) {
		  const key = PRESET_KEYS[entry.value];
		  return entry.name === entry.value && key !== void 0 ? t(key) : entry.name;
		}
		function presetName(value, t) {
		  const key = PRESET_KEYS[value];
		  return key === void 0 ? value : t(key);
		}
		var TEMPLATE_KEYS = {
		  "ai-news-html": { name: "template.aiNews.name", description: "template.aiNews.description" },
		  "folder-weekly-report": { name: "template.weekly.name", description: "template.weekly.description" },
		  blank: { name: "template.blank.name", description: "template.blank.description" }
		};
		function templateName(template, t) {
		  const entry = TEMPLATE_KEYS[template.id];
		  return entry === void 0 ? template.name : t(entry.name);
		}
		function templateDescription(template, t) {
		  const entry = TEMPLATE_KEYS[template.id];
		  return entry === void 0 ? template.description : t(entry.description);
		}
		function draftTaskName(template, t) {
		  if (template === null) return t("template.blank.taskName");
		  if (template.id === "blank") return t("template.blank.taskName");
		  return template.task?.name ?? t("template.blank.taskName");
		}
		function copySuffix(locale) {
		  return translate(locale, "copySuffix");
		}
		var ERROR_KEYS = {
		  invalid_task: "error.invalidTask",
		  task_not_found: "error.taskNotFound",
		  task_deleted: "error.taskDeleted",
		  task_busy: "error.taskBusy",
		  run_not_found: "error.runNotFound",
		  run_not_active: "error.runNotActive",
		  session_unavailable: "error.sessionUnavailable",
		  diagnostics_disabled: "error.diagnosticsDisabled",
		  method_not_allowed: "error.methodNotAllowed",
		  unsupported_media_type: "error.unsupportedMediaType",
		  bad_json: "error.badJson",
		  unknown_op: "error.unknownOp",
		  internal: "error.internal",
		  graph_unavailable: "error.graphUnavailable",
		  tools_unavailable: "error.toolsUnavailable",
		  session_permission_failed: "error.sessionPermissionFailed",
		  reminder_history_failed: "error.reminderHistoryFailed",
		  reminder_update_failed: "error.reminderUpdateFailed",
		  reminder_delete_failed: "error.reminderDeleteFailed",
		  reminder_delete_unavailable: "error.reminderDeleteUnavailable",
		  reminder_delete_unexpected: "error.reminderDeleteUnexpected",
		  reminder_service_missing: "error.reminderServiceMissing",
		  reminder_catalog_missing: "error.reminderCatalogMissing",
		  reminder_read_failed: "error.reminderReadFailed",
		  reminder_history_unavailable: "error.reminderHistoryUnavailable",
		  reminder_history_unexpected: "error.reminderHistoryUnexpected",
		  reminder_gone: "error.reminderGone",
		  reminder_cursor_missing: "error.reminderCursorMissing",
		  reminder_update_unavailable: "error.reminderUpdateUnavailable",
		  reminder_update_unexpected: "error.reminderUpdateUnexpected",
		  reminder_ended: "error.reminderEnded",
		  reminder_conflict: "error.reminderConflict",
		  reminder_timing_at: "error.reminderTimingAt",
		  reminder_timing_every: "error.reminderTimingEvery",
		  reminder_timing_daily: "error.reminderTimingDaily",
		  reminder_timing_weekly: "error.reminderTimingWeekly",
		  reminder_timing_cron: "error.reminderTimingCron",
		  reminder_timing_unknown: "error.reminderTimingUnknown"
		};
		function nonEmptyDiff(text, raw) {
		  if (raw === "") return null;
		  if (raw === text) return null;
		  if (text.includes(raw)) return null;
		  return raw;
		}
		function reminderBannerText(error, code, detail, t) {
		  if (error === null) return "";
		  const key = typeof code === "string" ? ERROR_KEYS[code] : void 0;
		  if (key === void 0) return error;
		  return t(key, detail === null || detail === void 0 ? void 0 : { message: detail });
		}
		function describeRunError(error, t) {
		  if (error === null) return { text: "", detail: null };
		  const key = error.code === null ? void 0 : RUN_ERROR_KEYS[error.code];
		  if (key === void 0) return { text: error.message, detail: null };
		  const text = t(key, { message: error.message });
		  return { text, detail: nonEmptyDiff(text, error.message) };
		}
		var RUN_ERROR_KEYS = {
		  interrupted: "runError.interrupted",
		  cancelled_in_queue: "runError.cancelled_in_queue",
		  cancelled: "runError.cancelled",
		  prompt_failed: "runError.prompt_failed",
		  workspace_unavailable: "runError.workspace_unavailable",
		  timeout: "runError.timeout"
		};
		var LEGACY_ISSUE_KEYS = {
		  permission_pair_unknown: "legacyIssue.permission_pair_unknown",
		  workspace_unregistered: "legacyIssue.workspace_unregistered",
		  model_unpinned: "legacyIssue.model_unpinned"
		};
		function describeLegacyIssue(issue, t) {
		  if (typeof issue === "string") return issue;
		  const key = LEGACY_ISSUE_KEYS[issue.code];
		  return key === void 0 ? issue.code : t(key, issue.params);
		}

		// src/client/boundary.tsx
		var React2 = __toESM(require("react"), 1);

		// src/client/ui.tsx
		var React = __toESM(require("react"), 1);
		var import_jsx_runtime = require("react/jsx-runtime");
		var API = "/dsh-task-center/api";
		var POLL_MS = 2500;
		var TOAST_MS = 3200;
		var EMPTY_SNAPSHOT = Object.freeze({ active: "en", revision: 0 });
		var NO_SUBSCRIBE = () => () => {
		};
		var EMPTY_SNAPSHOT_READ = () => EMPTY_SNAPSHOT;
		function adoptLocale(face) {
		  if (face === null || typeof face !== "object") return null;
		  const candidate = face;
		  if (typeof candidate.getSnapshot !== "function" || typeof candidate.subscribe !== "function" || typeof candidate.register !== "function") {
		    return null;
		  }
		  return {
		    getSnapshot: () => candidate.getSnapshot(),
		    subscribe: (listener) => candidate.subscribe(listener),
		    register: (namespace, dictionaries) => candidate.register(namespace, dictionaries),
		    bind: (namespace) => typeof candidate.bind === "function" ? candidate.bind(namespace) : (key, params) => translate("en", key, params)
		  };
		}
		var I18nContext = React.createContext(null);
		function makeI18n(locale, t) {
		  return {
		    locale,
		    t,
		    tp: (baseKey, count, params) => t(pluralKey(locale, baseKey, count), { count, ...params ?? {} }),
		    when: (value, timeZone) => formatDateTime(value, locale, timeZone),
		    time: (value, timeZone) => formatTime(value, locale, timeZone),
		    duration: (ms) => formatDuration(ms, t),
		    bytes: (size) => formatBytes(size, locale),
		    weekday: (isoWeekday) => formatWeekday(isoWeekday, locale),
		    number: (value) => formatNumber(value, locale)
		  };
		}
		function useI18n() {
		  const value = React.useContext(I18nContext);
		  if (value === null) throw new Error("dsh-task-center: component used outside its localization provider");
		  return value;
		}
		function useActiveLocale(service) {
		  const snapshot = React.useSyncExternalStore(
		    service?.subscribe ?? NO_SUBSCRIBE,
		    service?.getSnapshot ?? EMPTY_SNAPSHOT_READ,
		    service?.getSnapshot ?? EMPTY_SNAPSHOT_READ
		  );
		  return normalizeLocale(snapshot?.active);
		}
		function Localized(props) {
		  const locale = useActiveLocale(props.service);
		  const slot = typeof props.slotT === "function" ? props.slotT : null;
		  const t = React.useMemo(() => {
		    const fallback = (key, params) => translate(locale, key, params);
		    if (slot === null) return fallback;
		    return (key, params) => {
		      const value2 = slot(key, params);
		      return value2 === key ? fallback(key, params) : value2;
		    };
		  }, [slot, locale]);
		  const value = React.useMemo(() => makeI18n(locale, t), [locale, t]);
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(I18nContext.Provider, { value, children: props.children });
		}
		function LocaleMissing() {
		  const t = (key) => translate("en", key);
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		    "div",
		    {
		      role: "alert",
		      style: {
		        height: "100%",
		        display: "flex",
		        alignItems: "center",
		        justifyContent: "center",
		        padding: 24,
		        background: "var(--dsw-alias-bg-base)",
		        color: "var(--dsw-alias-label-secondary)",
		        fontSize: 13,
		        lineHeight: 1.6,
		        textAlign: "center"
		      },
		      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { maxWidth: 560 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--dsw-alias-label-error)", marginBottom: 6 }, children: t("error.localeMissing") }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: t("error.localeMissingHint") })
		      ] })
		    }
		  );
		}
		function noticeText(notice, i18n) {
		  if (notice.key === void 0) return notice.raw ?? "";
		  const params = { ...notice.params ?? {} };
		  if (notice.at !== void 0 && notice.at !== null) {
		    params.time = i18n.when(notice.at, notice.atZone ?? "UTC");
		    params.zone = notice.atZone ?? "UTC";
		  }
		  return i18n.t(notice.key, params);
		}
		var ERROR_KEYS2 = {
		  invalid_task: "error.invalidTask",
		  task_not_found: "error.taskNotFound",
		  task_busy: "error.taskBusy",
		  run_not_found: "error.runNotFound",
		  run_not_active: "error.runNotActive",
		  session_unavailable: "error.sessionUnavailable",
		  diagnostics_disabled: "error.diagnosticsDisabled",
		  internal: "error.internal",
		  graph_unavailable: "error.graphUnavailable",
		  tools_unavailable: "error.toolsUnavailable",
		  session_permission_failed: "error.sessionPermissionFailed",
		  reminder_history_failed: "error.reminderHistoryFailed",
		  reminder_update_failed: "error.reminderUpdateFailed",
		  reminder_delete_failed: "error.reminderDeleteFailed",
		  invalid_flow: "error.invalidFlow",
		  flow_not_found: "error.flowNotFound",
		  flow_busy: "error.flowBusy",
		  flowrun_not_found: "error.flowRunNotFound",
		  flows_unavailable: "error.flowsUnavailable",
		  flowrun_not_active: "error.flowRunNotActive",
		  step_not_retryable: "error.stepNotRetryable",
		  step_not_found: "error.stepNotFound",
		  unknown_op: "error.unknownOp",
		  method_not_allowed: "error.methodNotAllowed",
		  unsupported_media_type: "error.unsupportedMediaType",
		  bad_json: "error.badJson",
		  workspace_create_failed: "error.workspaceCreateFailed",
		  network: "error.network",
		  timeout: "error.timeout",
		  protocol_mismatch: "error.protocolMismatch",
		  boot_unavailable: "error.bootUnavailable",
		  boot_resume_failed: "error.bootResumeFailed"
		};
		function apiNotice(error) {
		  if (typeof error.key === "string" && error.key !== "") {
		    return { key: error.key, params: { message: error.message, ...error.params ?? {} }, raw: error.message };
		  }
		  const mapped = ERROR_KEYS2[error.code];
		  if (mapped === void 0) return { raw: error.message };
		  return { key: mapped, params: { message: error.message }, raw: error.message };
		}
		var CALL_TIMEOUT_MS = 2e4;
		async function call(request) {
		  const controller = typeof AbortController === "function" ? new AbortController() : null;
		  const timer = controller === null ? null : setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);
		  try {
		    const response = await fetch(API, {
		      method: "POST",
		      headers: { "content-type": "application/json" },
		      body: JSON.stringify(request),
		      credentials: "same-origin",
		      ...controller === null ? {} : { signal: controller.signal }
		    });
		    const headers = response.headers;
		    const type = typeof headers?.get === "function" ? headers.get("content-type") ?? "" : "";
		    if (type !== "" && !type.includes("json")) {
		      return {
		        ok: false,
		        code: "protocol_mismatch",
		        message: `\u63A5\u53E3\u8FD4\u56DE\u4E86 ${type}\uFF08HTTP ${String(response.status)}\uFF09\uFF0C\u901A\u5E38\u662F\u63D2\u4EF6\u521A\u66F4\u65B0\u800C\u9875\u9762\u8FD8\u662F\u65E7\u7F13\u5B58`
		      };
		    }
		    let body;
		    try {
		      body = await response.json();
		    } catch {
		      return {
		        ok: false,
		        code: "protocol_mismatch",
		        message: `\u63A5\u53E3\u8FD4\u56DE\u7684\u4E0D\u662F JSON\uFF08HTTP ${String(response.status)}\uFF09\uFF0C\u901A\u5E38\u662F\u63D2\u4EF6\u521A\u66F4\u65B0\u800C\u9875\u9762\u8FD8\u662F\u65E7\u7F13\u5B58`
		      };
		    }
		    if (body === null || typeof body !== "object" || typeof body.ok !== "boolean") {
		      return { ok: false, code: "protocol_mismatch", message: "\u63A5\u53E3\u8FD4\u56DE\u7684\u7ED3\u6784\u4E0D\u7B26\u5408\u9884\u671F\uFF0C\u901A\u5E38\u662F\u63D2\u4EF6\u521A\u66F4\u65B0\u800C\u9875\u9762\u8FD8\u662F\u65E7\u7F13\u5B58" };
		    }
		    return body;
		  } catch (error) {
		    const aborted = error.name === "AbortError";
		    return {
		      ok: false,
		      code: aborted ? "timeout" : "network",
		      message: aborted ? `\u63A5\u53E3 ${String(CALL_TIMEOUT_MS / 1e3)} \u79D2\u6CA1\u6709\u54CD\u5E94\uFF0C\u5BBF\u4E3B\u53EF\u80FD\u6B63\u5728\u91CD\u542F` : error.message
		    };
		  } finally {
		    if (timer !== null) clearTimeout(timer);
		  }
		}
		var C = {
		  base: "var(--dsw-alias-bg-base)",
		  layer1: "var(--dsw-alias-bg-layer-1)",
		  layer2: "var(--dsw-alias-bg-layer-2)",
		  layer3: "var(--dsw-alias-bg-layer-3)",
		  border: "var(--dsw-alias-border-l2)",
		  borderSoft: "var(--dsw-alias-border-l1)",
		  label: "var(--dsw-alias-label-primary)",
		  label2: "var(--dsw-alias-label-secondary)",
		  label3: "var(--dsw-alias-label-tertiary)",
		  caption: "var(--dsw-alias-label-caption)",
		  error: "var(--dsw-alias-label-error)",
		  brand: "var(--dsw-alias-brand-primary)",
		  primary: "var(--dsw-alias-button-primary-fill)",
		  primaryHover: "var(--dsw-alias-button-primary-hover)",
		  onPrimary: "var(--dsw-alias-label-primary-foreground)",
		  hover: "var(--dsw-alias-interactive-bg-hover)",
		  hoverDanger: "var(--dsw-alias-interactive-bg-hover-danger)",
		  success: "var(--dsw-alias-state-success-primary)",
		  successSoft: "var(--dsw-alias-state-success-tertiary)",
		  warn: "var(--dsw-alias-state-warn-primary)",
		  warnSoft: "var(--dsw-alias-state-warn-tertiary)",
		  danger: "var(--dsw-alias-state-error-primary)"
		};
		var card = {
		  background: C.layer1,
		  border: `1px solid ${C.borderSoft}`,
		  borderRadius: 10,
		  padding: "14px 16px"
		};
		var inputStyle = {
		  font: "inherit",
		  fontSize: 13,
		  color: C.label,
		  background: C.layer2,
		  border: `1px solid ${C.border}`,
		  borderRadius: 8,
		  padding: "6px 10px",
		  outline: "none",
		  minWidth: 0
		};
		function buttonStyle(kind = "ghost") {
		  const base = {
		    font: "inherit",
		    fontSize: 12,
		    borderRadius: 8,
		    padding: "5px 11px",
		    cursor: "pointer",
		    border: `1px solid ${kind === "primary" ? "transparent" : C.border}`,
		    transition: "background var(--ds-transition-duration, 120ms) var(--ds-ease-in-out, ease)",
		    whiteSpace: "nowrap"
		  };
		  if (kind === "primary") {
		    return { ...base, background: C.primary, color: C.onPrimary, borderColor: "transparent" };
		  }
		  if (kind === "danger") {
		    return { ...base, background: "transparent", color: C.error, borderColor: C.border };
		  }
		  return { ...base, background: C.layer2, color: C.label };
		}
		function statusColor(status) {
		  switch (status) {
		    case "succeeded":
		      return { fg: C.success, bg: C.successSoft };
		    case "failed":
		    case "timeout":
		      return { fg: C.error, bg: C.warnSoft };
		    case "running":
		      return { fg: C.brand, bg: C.layer2 };
		    case "waiting-approval":
		      return { fg: C.warn, bg: C.warnSoft };
		    default:
		      return { fg: C.label2, bg: C.layer2 };
		  }
		}
		function StatusBadge({ status }) {
		  const { t } = useI18n();
		  const color = statusColor(status);
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		    "span",
		    {
		      style: {
		        display: "inline-flex",
		        alignItems: "center",
		        gap: 5,
		        fontSize: 11,
		        lineHeight: "18px",
		        padding: "0 8px",
		        borderRadius: 999,
		        color: color.fg,
		        background: color.bg,
		        border: `1px solid ${color.fg}22`
		      },
		      children: statusLabel(status, t)
		    }
		  );
		}
		function Switch({ on, onToggle }) {
		  const { t } = useI18n();
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		    "button",
		    {
		      onClick: onToggle,
		      title: on ? t("card.pauseTitle") : t("card.enableTitle"),
		      "aria-label": on ? t("card.pauseTitle") : t("card.enableTitle"),
		      "aria-pressed": on,
		      style: {
		        width: 38,
		        height: 22,
		        borderRadius: 999,
		        border: `1px solid ${on ? "transparent" : C.border}`,
		        background: on ? C.success : C.layer3,
		        position: "relative",
		        cursor: "pointer",
		        transition: "background 140ms ease",
		        padding: 0
		      },
		      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		        "span",
		        {
		          style: {
		            position: "absolute",
		            top: 2,
		            left: on ? 18 : 2,
		            width: 16,
		            height: 16,
		            borderRadius: "50%",
		            background: "var(--dsw-alias-switch-thumb, #fff)",
		            transition: "left 140ms ease"
		          }
		        }
		      )
		    }
		  );
		}
		function Field(props) {
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: C.label2 }, children: props.label }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { minWidth: 0 }, children: props.children })
		  ] });
		}
		function SectionTitle(props) {
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11, color: C.label3, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 6 }, children: props.children });
		}
		function Row(props) {
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11, color: C.label2 }, children: props.label }),
		    props.children
		  ] });
		}
		function Modal(props) {
		  const { t } = useI18n();
		  React.useEffect(() => {
		    const onKey = (event) => {
		      if (event.key === "Escape") props.onClose();
		    };
		    window.addEventListener("keydown", onKey);
		    return () => window.removeEventListener("keydown", onKey);
		  }, [props.onClose]);
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		    "div",
		    {
		      onClick: props.onClose,
		      style: {
		        position: "fixed",
		        inset: 0,
		        background: "var(--dsw-alias-bg-mask-1, rgba(0,0,0,.32))",
		        display: "flex",
		        alignItems: "center",
		        justifyContent: "center",
		        padding: 24,
		        zIndex: 50
		      },
		      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
		        "div",
		        {
		          role: "dialog",
		          "aria-modal": "true",
		          "aria-label": props.title,
		          onClick: (event) => event.stopPropagation(),
		          style: {
		            width: props.wide === true ? 720 : 560,
		            maxWidth: "100%",
		            maxHeight: "86vh",
		            overflow: "auto",
		            background: C.layer1,
		            color: C.label,
		            border: `1px solid ${C.border}`,
		            borderRadius: 14,
		            boxShadow: "0 24px 64px rgba(0,0,0,.28)",
		            padding: 20
		          },
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }, children: [
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 15, fontWeight: 600, flex: 1, minWidth: 0 }, children: props.title }),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { style: buttonStyle(), onClick: props.onClose, children: t("action.close") })
		            ] }),
		            props.children
		          ]
		        }
		      )
		    }
		  );
		}
		var LIVE_STATUSES = ["queued", "running", "waiting-approval"];
		function RunDetail(props) {
		  const { t, when, duration, bytes, time } = useI18n();
		  const [run, setRun] = React.useState(props.run);
		  React.useEffect(() => {
		    setRun(props.run);
		  }, [props.run]);
		  React.useEffect(() => {
		    if (!LIVE_STATUSES.includes(run.status)) return;
		    let alive = true;
		    const tick = () => {
		      void call({ op: "run.detail", runId: run.id }).then((result) => {
		        if (alive && result.ok) setRun(result.value);
		      });
		    };
		    const handle = setInterval(tick, 1500);
		    return () => {
		      alive = false;
		      clearInterval(handle);
		    };
		  }, [run.id, run.status]);
		  const artifacts = run.artifacts ?? [];
		  const tools = run.tools ?? [];
		  const log = run.log ?? [];
		  const model = run.modelSnapshot ?? null;
		  const preset = run.permissionPreset ?? null;
		  const sessionId = run.sessionId ?? null;
		  const flowMeta = run.flowMeta ?? null;
		  const error = describeRunError(run.error ?? null, t);
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, { title: t("run.title", { name: run.taskName }), onClose: props.onClose, wide: true, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "minmax(96px, 120px) 1fr", gap: "8px 12px", fontSize: 12 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.status"), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: run.status }) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.trigger"), children: triggerLabel(run.trigger, t) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.scheduled"), children: when(run.scheduledFor, props.zone) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.started"), children: when(run.startedAt, props.zone) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.ended"), children: when(run.endedAt, props.zone) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.duration"), children: duration(run.durationMs) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.timeout"), children: run.timeoutMinutes === void 0 ? run.startedAt === null ? t("run.field.timeoutPending") : t("run.field.timeoutLegacy") : t("run.field.timeoutMinutes", { minutes: run.timeoutMinutes }) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.deadline"), children: when(run.timeoutAt ?? null, props.zone) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.sessionMode"), children: sessionModeLabel(run.sessionMode, t) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.model"), children: model === null ? "\u2014" : `${model.provider}/${model.model}${model.reasoningEffort === null || model.reasoningEffort === void 0 ? "" : ` \xB7 ${model.reasoningEffort}`}` }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.permission"), children: preset === null ? t("run.legacyPermission") : presetName(preset, t) }),
		      flowMeta === null ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.flow"), children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("run.field.flowLine", {
		          step: flowMeta.stepId,
		          role: flowMeta.role === "review" ? t("run.field.flowRoleReview") : t("run.field.flowRoleStep")
		        }) }),
		        props.onOpenFlowRun === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { style: buttonStyle(), onClick: () => props.onOpenFlowRun?.(flowMeta.flowRunId), children: t("run.field.flowOpen") })
		      ] }) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, { label: t("run.field.session"), children: sessionId === null ? "\u2014" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { style: { fontFamily: "var(--ds-font-family-code, monospace)", fontSize: 11 }, children: sessionId }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { style: buttonStyle(), onClick: () => props.onOpenSession(sessionId), children: t("action.openSession") })
		      ] }) })
		    ] }),
		    run.error !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { style: { marginTop: 16 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: t("run.section.error") }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: "8px 10px", whiteSpace: "pre-wrap" }, children: [
		        error.text,
		        error.detail === null ? "" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: C.label2, marginTop: 4 }, children: error.detail })
		      ] })
		    ] }) : null,
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { style: { marginTop: 16 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: t("run.section.artifacts", { count: artifacts.length }) }),
		      artifacts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, color: C.label2 }, children: t("run.artifactsEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: artifacts.map((artifact) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 12, minWidth: 0 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		          "button",
		          {
		            type: "button",
		            title: artifact.path,
		            style: {
		              background: "none",
		              border: "none",
		              padding: 0,
		              cursor: "pointer",
		              color: C.brand,
		              fontSize: 12,
		              fontFamily: "inherit",
		              textAlign: "left",
		              overflow: "hidden",
		              textOverflow: "ellipsis",
		              whiteSpace: "nowrap"
		            },
		            onClick: () => {
		              const url = `/dsh-task-center/artifact?runId=${encodeURIComponent(run.id)}&path=${encodeURIComponent(artifact.path)}`;
		              fetch(url, { credentials: "same-origin" }).then((response) => response.ok ? response.blob() : Promise.reject(new Error(`HTTP ${response.status}`))).then((blob) => {
		                const objectUrl = URL.createObjectURL(blob);
		                const link = document.createElement("a");
		                link.href = objectUrl;
		                link.download = artifact.path.split("/").pop() ?? "artifact";
		                link.style.display = "none";
		                document.body.appendChild(link);
		                link.click();
		                document.body.removeChild(link);
		                setTimeout(() => URL.revokeObjectURL(objectUrl), 5e3);
		              }).catch(() => {
		                window.location.href = url;
		              });
		            },
		            children: artifact.path.split("/").pop()
		          }
		        ),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, color: C.caption, flexShrink: 0 }, children: bytes(artifact.size) }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, color: C.caption, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: artifact.path, children: artifact.path })
		      ] }, artifact.path)) })
		    ] }),
		    tools.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { style: { marginTop: 16 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: t("run.section.tools", { count: tools.length }) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: tools.map((tool) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, background: C.layer2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "2px 7px" }, title: tool.title, children: tool.name }, tool.name)) })
		    ] }) : null,
		    run.output !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { style: { marginTop: 16 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: t("run.section.output") }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		        "pre",
		        {
		          style: {
		            fontFamily: "var(--ds-font-family-code, monospace)",
		            fontSize: 11,
		            lineHeight: 1.6,
		            background: "var(--dsw-alias-markdown-code-block)",
		            borderRadius: 8,
		            padding: "10px 12px",
		            margin: 0,
		            whiteSpace: "pre-wrap",
		            maxHeight: 260,
		            overflow: "auto"
		          },
		          children: run.output
		        }
		      )
		    ] }) : null,
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { style: { marginTop: 16 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { children: t("run.section.log") }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 4, maxHeight: 220, overflow: "auto" }, children: log.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8, fontSize: 11 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: C.caption, flexShrink: 0 }, children: time(entry.at, props.zone) }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: entry.level === "error" ? C.error : entry.level === "warn" ? C.warn : C.label2 }, children: entry.text })
		      ] }, `${entry.at}-${index}`)) })
		    ] })
		  ] });
		}

		// src/client/boundary.tsx
		var import_jsx_runtime2 = require("react/jsx-runtime");
		function safeT(i18n, key, params) {
		  if (i18n !== null) {
		    try {
		      return i18n.t(key, params);
		    } catch {
		    }
		  }
		  return BI([key, params]);
		}
		var RAW = {
		  "compat.title": ["\u754C\u9762\u7F13\u5B58\u4E0E\u5BBF\u4E3B\u4E0D\u662F\u540C\u4E00\u4E2A\u7248\u672C", "The cached interface and the Host are different versions"],
		  "compat.body": [
		    "\u9875\u9762\u534F\u8BAE {found}\uFF0C\u5BBF\u4E3B\u534F\u8BAE {expected}\u3002\u5237\u65B0\u9875\u9762\u5373\u53EF\u52A0\u8F7D\u65B0\u754C\u9762\uFF1B\u5982\u679C\u5237\u65B0\u540E\u4ECD\u662F\u8FD9\u6837\uFF0C\u8BF7\u91CD\u542F DSH\u3002",
		    "Page protocol {found}, Host protocol {expected}. Reload the page to load the new interface; if it stays like this, restart DSH."
		  ],
		  "compat.reload": ["\u5237\u65B0\u9875\u9762", "Reload page"],
		  "compat.copy": ["\u590D\u5236\u8BCA\u65AD\u4FE1\u606F", "Copy diagnostics"],
		  "compat.copied": ["\u5DF2\u590D\u5236", "Copied"],
		  "crash.title": ["\u8FD9\u4E2A\u9762\u677F\u6E32\u67D3\u5931\u8D25\u4E86", "This panel failed to render"],
		  "crash.body": [
		    "\u4EFB\u52A1\u4E0E\u8FD0\u884C\u8BB0\u5F55\u4ECD\u4FDD\u5B58\u5728\u5BBF\u4E3B\u78C1\u76D8\u4E0A\uFF0C\u6CA1\u6709\u4E22\u5931\u3002\u9519\u8BEF\u4FE1\u606F\uFF1A{message}",
		    "Tasks and run records are still on the Host disk and were not lost. Error: {message}"
		  ],
		  "crash.retry": ["\u91CD\u65B0\u6E32\u67D3", "Render again"],
		  "crash.reload": ["\u5237\u65B0\u9875\u9762", "Reload page"],
		  "crash.copy": ["\u590D\u5236\u9519\u8BEF", "Copy error"],
		  "crash.copied": ["\u5DF2\u590D\u5236", "Copied"],
		  "boot.safeTitle": ["\u5B89\u5168\u6A21\u5F0F\uFF1A\u8C03\u5EA6\u672A\u542F\u52A8", "Safe mode: scheduler stopped"],
		  "boot.safeBody": [
		    "\u4E0A\u6B21\u542F\u52A8\u6CA1\u6709\u8D70\u5B8C\uFF0C\u4E3A\u907F\u514D\u53CD\u590D\u5D29\u6E83\uFF0C\u672C\u6B21\u53EA\u6302\u8F7D\u4E86\u7BA1\u7406\u754C\u9762\u3002\u539F\u56E0\uFF1A{detail}",
		    "The previous start did not finish, so this one mounts the interface only to avoid a crash loop. Reason: {detail}"
		  ],
		  "boot.safeUnknown": ["\u672A\u8BB0\u5F55\u5230\u5177\u4F53\u9519\u8BEF", "No failure was recorded"],
		  "boot.resume": ["\u6062\u590D\u5B8C\u6574\u542F\u52A8", "Resume full start"],
		  "boot.resuming": ["\u6B63\u5728\u6062\u590D\u2026", "Resuming\u2026"],
		  "boot.repaired": ["\u72B6\u6001\u6587\u4EF6\u5DF2\u4ECE\u65E7\u7248\u672C\u4FEE\u590D\uFF1A{detail}", "State file repaired from an older version: {detail}"],
		  "boot.future": [
		    "\u72B6\u6001\u6587\u4EF6\u6765\u81EA\u66F4\u9AD8\u7248\u672C\u7684\u63D2\u4EF6\uFF0C\u5DF2\u539F\u6837\u4FDD\u7559\uFF0C\u672C\u6B21\u4E0D\u5199\u5165\uFF1A{detail}",
		    "The state file comes from a newer plugin version and is kept untouched: {detail}"
		  ]
		};
		function BI([key, params]) {
		  const pair = RAW[key];
		  if (pair === void 0) return key;
		  const text = `${pair[0]} / ${pair[1]}`;
		  if (params === void 0) return text;
		  return text.replace(/\{(\w+)\}/g, (whole, name2) => {
		    const value = params[name2];
		    return value === void 0 ? whole : String(value);
		  });
		}
		async function copyText(text) {
		  try {
		    if (navigator.clipboard !== void 0) {
		      await navigator.clipboard.writeText(text);
		      return true;
		    }
		  } catch {
		  }
		  try {
		    const area = document.createElement("textarea");
		    area.value = text;
		    area.style.position = "fixed";
		    area.style.opacity = "0";
		    document.body.appendChild(area);
		    area.select();
		    const ok = document.execCommand("copy");
		    document.body.removeChild(area);
		    return ok;
		  } catch {
		    return false;
		  }
		}
		function CompatPanel(props) {
		  const i18n = React2.useContext(I18nContext);
		  const [copied, setCopied] = React2.useState(false);
		  const found = props.found === null ? "unknown" : String(props.found);
		  const detail = `protocol page=${found} host=${String(props.expected)} plugin=${props.pluginVersion ?? "unknown"}`;
		  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { padding: 28, background: C.base, color: C.label, minHeight: "100%" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { maxWidth: 720, margin: "0 auto", ...cardBox }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 15, fontWeight: 600, marginBottom: 8 }, children: safeT(i18n, "compat.title") }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: C.label2, lineHeight: 1.7, marginBottom: 14 }, children: safeT(i18n, "compat.body", { found, expected: String(props.expected) }) }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.5, color: C.label3, fontFamily: "var(--ds-font-family-mono, monospace)", marginBottom: 16 }, children: detail }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: buttonStyle("primary"), onClick: () => window.location.reload(), children: safeT(i18n, "compat.reload") }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		        "button",
		        {
		          type: "button",
		          style: buttonStyle(),
		          onClick: () => {
		            void copyText(detail).then((ok) => {
		              if (ok) setCopied(true);
		            });
		          },
		          children: copied ? safeT(i18n, "compat.copied") : safeT(i18n, "compat.copy")
		        }
		      )
		    ] })
		  ] }) });
		}
		var CrashBoundary = class extends React2.Component {
		  constructor() {
		    super(...arguments);
		    __publicField(this, "state", { error: null, attempt: 0 });
		    __publicField(this, "retry", () => {
		      this.setState((previous) => ({ error: null, attempt: previous.attempt + 1 }));
		    });
		  }
		  static getDerivedStateFromError(error) {
		    return { error };
		  }
		  componentDidCatch(error, info) {
		    console.error("[task-center] \u754C\u9762\u6E32\u67D3\u5931\u8D25", error, info.componentStack);
		  }
		  render() {
		    const { error } = this.state;
		    if (error === null) {
		      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(React2.Fragment, { children: this.props.children }, this.state.attempt);
		    }
		    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CrashPanel, { error, onRetry: this.retry });
		  }
		};
		function CrashPanel(props) {
		  const i18n = React2.useContext(I18nContext);
		  const [copied, setCopied] = React2.useState(false);
		  const detail = `${props.error.name}: ${props.error.message}
		${props.error.stack ?? ""}`;
		  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { padding: 28, background: C.base, color: C.label }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { maxWidth: 720, margin: "0 auto", ...cardBox }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 15, fontWeight: 600, marginBottom: 8, color: C.danger }, children: safeT(i18n, "crash.title") }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: C.label2, lineHeight: 1.7, marginBottom: 12 }, children: safeT(i18n, "crash.body", { message: props.error.message }) }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		      "pre",
		      {
		        style: {
		          fontFamily: "var(--ds-font-family-mono, monospace)",
		          fontSize: 11,
		          color: C.label3,
		          background: C.layer2,
		          border: `1px solid ${C.borderSoft}`,
		          borderRadius: 8,
		          padding: 10,
		          maxHeight: 220,
		          overflow: "auto",
		          margin: "0 0 14px",
		          whiteSpace: "pre-wrap"
		        },
		        children: detail
		      }
		    ),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: buttonStyle("primary"), onClick: props.onRetry, children: safeT(i18n, "crash.retry") }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: buttonStyle(), onClick: () => window.location.reload(), children: safeT(i18n, "crash.reload") }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		        "button",
		        {
		          type: "button",
		          style: buttonStyle(),
		          onClick: () => {
		            void copyText(detail).then((ok) => {
		              if (ok) setCopied(true);
		            });
		          },
		          children: copied ? safeT(i18n, "crash.copied") : safeT(i18n, "crash.copy")
		        }
		      )
		    ] })
		  ] }) });
		}
		function BootStrip(props) {
		  const i18n = React2.useContext(I18nContext);
		  const boot = props.boot;
		  const [busy, setBusy] = React2.useState(false);
		  const [failed, setFailed] = React2.useState(null);
		  if (boot === void 0) return null;
		  const safe = boot.safeMode || !boot.engineStarted && boot.lastFailure !== null;
		  if (!safe && boot.dshWarning === null) return null;
		  const resume = async () => {
		    setBusy(true);
		    setFailed(null);
		    const result = await call({ op: "boot.reset" });
		    setBusy(false);
		    if (result.ok) {
		      props.onResumed();
		      return;
		    }
		    setFailed(result.message);
		  };
		  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
		    "div",
		    {
		      style: {
		        border: `1px solid ${safe ? C.warn : C.borderSoft}`,
		        background: safe ? C.warnSoft : C.layer2,
		        borderRadius: 10,
		        padding: "10px 12px",
		        margin: "10px 0 14px",
		        display: "flex",
		        gap: 12,
		        alignItems: "flex-start",
		        flexWrap: "wrap"
		      },
		      children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { flex: 1, minWidth: 240, fontSize: 12.5, lineHeight: 1.6 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontWeight: 600, marginBottom: 2 }, children: [
		            safe ? safeT(i18n, "boot.safeTitle") : "",
		            !safe && boot.dshWarning !== null ? boot.dshWarning : ""
		          ] }),
		          safe ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: C.label2 }, children: safeT(i18n, "boot.safeBody", { detail: boot.lastFailure ?? safeT(i18n, "boot.safeUnknown") }) }) : null,
		          failed !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: C.danger, marginTop: 4 }, children: failed }) : null
		        ] }),
		        safe ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: buttonStyle("primary"), disabled: busy, onClick: () => void resume(), children: busy ? safeT(i18n, "boot.resuming") : safeT(i18n, "boot.resume") }) : null
		      ]
		    }
		  );
		}
		var cardBox = {
		  border: `1px solid ${C.border}`,
		  background: C.layer1,
		  borderRadius: 12,
		  padding: "18px 20px"
		};

		// src/client/flows.tsx
		var React3 = __toESM(require("react"), 1);
		var import_jsx_runtime3 = require("react/jsx-runtime");
		function flowRunLabel(status, t) {
		  switch (status) {
		    case "running":
		      return t("flow.runStatus.running");
		    case "succeeded":
		      return t("flow.runStatus.succeeded");
		    case "failed":
		      return t("flow.runStatus.failed");
		    case "cancelled":
		      return t("flow.runStatus.cancelled");
		    default:
		      return t("flow.runStatus.interrupted");
		  }
		}
		function flowStepLabel(status, t) {
		  switch (status) {
		    case "pending":
		      return t("flow.stepStatus.pending");
		    case "launched":
		      return t("flow.stepStatus.launched");
		    case "reviewing":
		      return t("flow.stepStatus.reviewing");
		    case "succeeded":
		      return t("flow.stepStatus.succeeded");
		    case "failed":
		      return t("flow.stepStatus.failed");
		    case "skipped":
		      return t("flow.stepStatus.skipped");
		    default:
		      return t("flow.stepStatus.cancelled");
		  }
		}
		function flowRunColor(status) {
		  switch (status) {
		    case "succeeded":
		      return { fg: C.success, bg: C.successSoft };
		    case "failed":
		      return { fg: C.error, bg: C.warnSoft };
		    case "running":
		      return { fg: C.brand, bg: C.layer2 };
		    case "interrupted":
		      return { fg: C.warn, bg: C.warnSoft };
		    default:
		      return { fg: C.label2, bg: C.layer2 };
		  }
		}
		function stepColor(status) {
		  switch (status) {
		    case "succeeded":
		      return { fg: C.success, bg: C.successSoft };
		    case "failed":
		      return { fg: C.error, bg: C.warnSoft };
		    case "launched":
		    case "reviewing":
		      return { fg: C.brand, bg: C.layer2 };
		    case "skipped":
		      return { fg: C.label2, bg: C.layer2 };
		    case "cancelled":
		      return { fg: C.warn, bg: C.warnSoft };
		    default:
		      return { fg: C.label3, bg: C.layer2 };
		  }
		}
		function FlowRunBadge({ status }) {
		  const { t } = useI18n();
		  const color = flowRunColor(status);
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		    "span",
		    {
		      style: {
		        display: "inline-flex",
		        alignItems: "center",
		        fontSize: 11,
		        lineHeight: "18px",
		        padding: "0 8px",
		        borderRadius: 999,
		        color: color.fg,
		        background: color.bg,
		        border: `1px solid ${color.fg}22`
		      },
		      children: flowRunLabel(status, t)
		    }
		  );
		}
		function StepBadge({ status }) {
		  const { t } = useI18n();
		  const color = stepColor(status);
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		    "span",
		    {
		      style: {
		        display: "inline-flex",
		        alignItems: "center",
		        fontSize: 10,
		        lineHeight: "16px",
		        padding: "0 7px",
		        borderRadius: 999,
		        color: color.fg,
		        background: color.bg,
		        border: `1px solid ${color.fg}22`
		      },
		      children: flowStepLabel(status, t)
		    }
		  );
		}
		function stepLayers(steps) {
		  const byId = new Map(steps.map((step) => [step.id, step]));
		  const indegree = new Map(steps.map((step) => [step.id, 0]));
		  const outs = new Map(steps.map((step) => [step.id, []]));
		  for (const step of steps) {
		    for (const dep of step.dependsOn) {
		      if (!byId.has(dep)) continue;
		      indegree.set(step.id, (indegree.get(step.id) ?? 0) + 1);
		      outs.get(dep)?.push(step.id);
		    }
		  }
		  const layers = [];
		  let frontier = steps.filter((step) => (indegree.get(step.id) ?? 0) === 0).map((step) => step.id);
		  const seen = /* @__PURE__ */ new Set();
		  while (frontier.length > 0) {
		    layers.push(frontier);
		    const next = [];
		    for (const id of frontier) {
		      seen.add(id);
		      for (const out of outs.get(id) ?? []) {
		        const left = (indegree.get(out) ?? 0) - 1;
		        indegree.set(out, left);
		        if (left === 0) next.push(out);
		      }
		    }
		    frontier = next;
		  }
		  const rest = steps.filter((step) => !seen.has(step.id)).map((step) => step.id);
		  if (rest.length > 0) layers.push(rest);
		  return layers;
		}
		function flowWorkspaceLabel(flow, t) {
		  if (flow.workspaceId !== null) return flow.workspace ?? t("card.workspace", { id: flow.workspaceId });
		  if (flow.workspace !== null && flow.workspace.trim() !== "") {
		    return t("card.workspaceUnregistered", { path: flow.workspace });
		  }
		  return t("card.taskDir");
		}
		function flowScheduleLabel(flow, t, locale) {
		  if (flow.schedule === null) return t("flow.manualOnly");
		  return describeScheduleText(flow.schedule, flow.timeZone, { locale, t });
		}
		function nextStepId(steps) {
		  const taken = new Set(steps.map((step) => step.id));
		  for (let index = steps.length + 1; index < 100; index += 1) {
		    const id = `step-${index}`;
		    if (!taken.has(id)) return id;
		  }
		  return `step-${Date.now() % 1e4}`;
		}
		function templateText(templateId, part, fallback, t) {
		  const looked = t(`flow.template.${templateId}.${part}`);
		  return looked === `flow.template.${templateId}.${part}` ? fallback : looked;
		}
		function draftFlow(template, zone, t) {
		  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
		  const base = template === null ? {} : template.flow;
		  const steps = (base.steps ?? []).map((step) => ({ ...step, dependsOn: [...step.dependsOn] }));
		  if (steps.length === 0) {
		    steps.push({ id: "step-1", name: "", prompt: "", dependsOn: [], onFail: "stop" });
		  }
		  return {
		    id: "",
		    name: base.name ?? t("flow.draftName"),
		    description: base.description ?? "",
		    steps,
		    enabled: true,
		    schedule: base.schedule === void 0 ? null : base.schedule,
		    timeZone: base.timeZone ?? zone,
		    missedPolicy: base.missedPolicy ?? "catchup",
		    startAt: null,
		    endAt: null,
		    defaultTimeoutMinutes: base.defaultTimeoutMinutes ?? 20,
		    workspaceId: base.workspaceId ?? null,
		    workspace: base.workspace ?? null,
		    workspaceSource: base.workspaceSource ?? "task-dir",
		    permissionPreset: base.permissionPreset ?? null,
		    permission: base.permission ?? { approval: "never", sandbox: "workspace-write" },
		    vars: { ...base.vars ?? {} },
		    createdAt: nowIso,
		    updatedAt: nowIso,
		    nextRunAt: null,
		    lastRunAt: null,
		    lastRunStatus: null,
		    lastError: null
		  };
		}
		function FlowsPanel(props) {
		  const i18n = useI18n();
		  const { t, when, locale } = i18n;
		  const { snapshot, zone, busy, setBusy, onNotify } = props;
		  const flows = snapshot?.flows ?? [];
		  const flowRuns = snapshot?.flowRuns ?? [];
		  const templates = snapshot?.flowTemplates ?? [];
		  const [view, setView] = React3.useState("defs");
		  const [query, setQuery] = React3.useState("");
		  const [editing, setEditing] = React3.useState(null);
		  const [templatePicker, setTemplatePicker] = React3.useState(false);
		  const [historyFlowId, setHistoryFlowId] = React3.useState("all");
		  const [varsRun, setVarsRun] = React3.useState(null);
		  const [clearing, setClearing] = React3.useState(false);
		  const [cancelling, setCancelling] = React3.useState(null);
		  const act = async (request, success) => {
		    setBusy(true);
		    const result = await call(request);
		    setBusy(false);
		    if (!result.ok) {
		      onNotify(apiNotice(result));
		      return false;
		    }
		    if (success !== void 0) onNotify(success);
		    return true;
		  };
		  const matches = (flow) => {
		    const needle = query.trim().toLowerCase();
		    if (needle.length === 0) return true;
		    return `${flow.name}
		${flow.description}`.toLowerCase().includes(needle);
		  };
		  const runningNow = flowRuns.filter((run) => run.status === "running");
		  const latestOf = (flowId) => {
		    let best = null;
		    for (const run of flowRuns) {
		      if (run.flowId !== flowId) continue;
		      if (best === null || (run.startedAt ?? run.createdAt ?? 0) > (best.startedAt ?? best.createdAt ?? 0)) best = run;
		    }
		    return best;
		  };
		  const historyRows = flowRuns.filter((run) => historyFlowId === "all" || run.flowId === historyFlowId);
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(view === "defs" ? "primary" : "ghost"), "aria-pressed": view === "defs", onClick: () => setView("defs"), children: t("flow.viewDefs", { count: flows.length }) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		        "button",
		        {
		          style: buttonStyle(view === "history" ? "primary" : "ghost"),
		          "aria-pressed": view === "history",
		          onClick: () => setView("history"),
		          children: t("flow.viewHistory", { count: flowRuns.length })
		        }
		      ),
		      view === "defs" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		        "input",
		        {
		          value: query,
		          onChange: (event) => setQuery(event.target.value),
		          placeholder: t("flow.searchPlaceholder"),
		          "aria-label": t("flow.searchPlaceholder"),
		          style: { ...inputStyle, width: 220, maxWidth: "100%" }
		        }
		      ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		        "select",
		        {
		          style: inputStyle,
		          value: historyFlowId,
		          "aria-label": t("flow.filterAllFlows"),
		          onChange: (event) => setHistoryFlowId(event.target.value),
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "all", children: t("flow.filterAllFlows") }),
		            flows.map((flow) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: flow.id, children: flow.name }, flow.id))
		          ]
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { flex: 1 } }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle("ghost"), onClick: () => setTemplatePicker(true), disabled: busy, children: t("flow.newFromTemplate") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle("primary"), onClick: () => setEditing(draftFlow(null, zone, t)), disabled: busy, children: t("flow.newFlow") })
		    ] }),
		    runningNow.length > 0 && view === "defs" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		      "div",
		      {
		        style: {
		          ...card,
		          borderColor: C.brand,
		          background: C.layer2,
		          fontSize: 12,
		          color: C.label2,
		          marginBottom: 12,
		          display: "flex",
		          gap: 10,
		          alignItems: "center",
		          flexWrap: "wrap"
		        },
		        children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: C.brand, fontWeight: 600 }, children: tp("flow.runningNow", runningNow.length) }),
		          runningNow.slice(0, 3).map((run) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: () => props.onFocusRun(run), children: run.flowName }, run.id))
		        ]
		      }
		    ) : null,
		    view === "defs" ? flows.filter(matches).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...card, textAlign: "center", padding: "44px 20px", color: C.label2 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 13, marginBottom: 6 }, children: flows.length === 0 ? t("flow.emptyTitle") : t("flow.emptyNoMatch") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.caption }, children: t("flow.emptyHint") })
		    ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: flows.filter(matches).map((flow) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		      FlowCard,
		      {
		        flow,
		        latest: latestOf(flow.id),
		        busy,
		        onToggle: () => void act({ op: "flow.enabled", id: flow.id, enabled: !flow.enabled }),
		        onRun: () => setVarsRun(flow),
		        onEdit: () => setEditing(flow),
		        onDuplicate: () => void act({ op: "flow.duplicate", id: flow.id, suffix: copySuffix(locale) }, { key: "toast.duplicated" }),
		        onDelete: () => void act({ op: "flow.delete", id: flow.id }, { key: "toast.deleted" }),
		        onOpenLatest: () => {
		          const run = latestOf(flow.id);
		          if (run !== null) props.onFocusRun(run);
		        },
		        onHistory: () => {
		          setHistoryFlowId(flow.id);
		          setView("history");
		        }
		      },
		      flow.id
		    )) }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: historyRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { ...card, textAlign: "center", padding: "40px 20px", color: C.label2, fontSize: 13 }, children: t("flow.historyEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", justifyContent: "flex-end", marginBottom: 2 }, children: clearing ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.error }, children: t("flow.confirmClearRuns") }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		          "button",
		          {
		            style: buttonStyle("danger"),
		            disabled: busy,
		            onClick: () => {
		              setClearing(false);
		              void act(
		                { op: "flowruns.clear", flowId: historyFlowId === "all" ? void 0 : historyFlowId },
		                { key: "toast.runsCleared" }
		              );
		            },
		            children: t("action.confirmDelete")
		          }
		        ),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: () => setClearing(false), children: t("action.cancel") })
		      ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), disabled: busy, onClick: () => setClearing(true), children: t("action.clearFinished") }) }),
		      historyRows.map((run) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...card, padding: "10px 14px" }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(FlowRunBadge, { status: run.status }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 13, fontWeight: 500 }, children: run.flowName }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.caption, border: `1px solid ${C.border}`, borderRadius: 999, padding: "0 7px", lineHeight: "17px" }, children: triggerLabel(run.trigger, t) }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(StepStrip, { steps: run.steps }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { flex: 1 } }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.label2 }, children: when(run.startedAt ?? run.createdAt, zone) }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: () => props.onFocusRun(run), children: t("action.details") }),
		          run.status === "running" ? cancelling === run.id ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "button",
		              {
		                style: buttonStyle("danger"),
		                disabled: busy,
		                onClick: () => {
		                  setCancelling(null);
		                  void act({ op: "flowrun.cancel", flowRunId: run.id }, { key: "toast.stopRequested" });
		                },
		                children: t("action.confirmDelete")
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: () => setCancelling(null), children: t("action.cancel") })
		          ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle("danger"), disabled: busy, onClick: () => setCancelling(run.id), children: t("action.stop") }) : null
		        ] }),
		        run.error == null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.error, marginTop: 6 }, children: run.error })
		      ] }, run.id))
		    ] }) }),
		    templatePicker ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Modal, { title: t("flow.templateTitle"), onClose: () => setTemplatePicker(false), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 11, color: C.caption, lineHeight: 1.5 }, children: t("flow.templateNote") }),
		      templates.map((template) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		        "button",
		        {
		          onClick: () => {
		            setEditing(draftFlow(template, zone, t));
		            setTemplatePicker(false);
		          },
		          style: { ...card, textAlign: "left", cursor: "pointer", background: C.layer2, border: `1px solid ${C.border}` },
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 13, fontWeight: 600, marginBottom: 4 }, children: templateText(template.id, "name", template.name, t) }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.label2, lineHeight: 1.5 }, children: templateText(template.id, "description", template.description, t) }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 11, color: C.caption, marginTop: 6 }, children: t("flow.templateSteps", {
		              count: template.flow.steps.length,
		              names: template.flow.steps.map((step) => templateText(template.id, `step.${step.id}`, step.name || step.id, t)).join(" \u2192 ")
		            }) })
		          ]
		        },
		        template.id
		      ))
		    ] }) }) : null,
		    editing !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		      FlowEditor,
		      {
		        flow: editing,
		        snapshot,
		        onClose: () => setEditing(null),
		        onSaved: (saved) => {
		          setEditing(null);
		          onNotify({ key: "toast.savedFlow", params: { name: saved.name } });
		        }
		      }
		    ) : null,
		    varsRun !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		      RunVarsModal,
		      {
		        flow: varsRun,
		        busy,
		        onClose: () => setVarsRun(null),
		        onRun: (vars) => {
		          setVarsRun(null);
		          void act({ op: "flow.run.now", id: varsRun.id, vars }, { key: "toast.flowQueued", params: { name: varsRun.name } });
		        }
		      }
		    ) : null,
		    props.focusRun !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(CrashBoundary, { title: props.focusRun.flowName, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(FlowRunDetail, { flowRun: props.focusRun, zone, onClose: () => props.onFocusRun(null) }) }) : null
		  ] });
		  function tp(baseKey, count) {
		    return i18n.tp(baseKey, count);
		  }
		}
		function FlowCard(props) {
		  const { t, when, locale } = useI18n();
		  const { flow } = props;
		  const [confirming, setConfirming] = React3.useState(false);
		  const layers = stepLayers(flow.steps);
		  const running = props.latest !== null && props.latest.status === "running";
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...card, opacity: flow.enabled ? 1 : 0.72 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "flex-start", gap: 10 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 14, fontWeight: 600 }, children: flow.name }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		            "span",
		            {
		              style: {
		                fontSize: 11,
		                color: flow.enabled ? C.success : C.label3,
		                background: flow.enabled ? C.successSoft : C.layer2,
		                borderRadius: 999,
		                padding: "0 8px",
		                lineHeight: "18px"
		              },
		              children: flow.enabled ? t("card.enabled") : t("card.paused")
		            }
		          ),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontSize: 11, color: C.caption }, children: [
		            t("flow.stepCount", { count: flow.steps.length }),
		            flow.steps.some((step) => step.review != null) ? ` \xB7 ${t("flow.hasReview")}` : ""
		          ] }),
		          running ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(FlowRunBadge, { status: "running" }) : null
		        ] }),
		        flow.description === "" ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.label2, marginTop: 4 }, children: flow.description }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", gap: 6, alignItems: "center", marginTop: 8, flexWrap: "wrap" }, children: layers.map((layer, depth) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(React3.Fragment, { children: [
		          depth === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: C.caption, fontSize: 11 }, children: "\u2192" }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { display: "inline-flex", gap: 4, flexWrap: "wrap" }, children: layer.map((id) => {
		            const step = flow.steps.find((entry) => entry.id === id);
		            const live = props.latest?.steps.find((entry) => entry.stepId === id);
		            return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		              "span",
		              {
		                title: step?.prompt ?? "",
		                style: {
		                  fontSize: 11,
		                  padding: "2px 8px",
		                  borderRadius: 6,
		                  border: `1px solid ${step?.review != null ? C.brand : C.border}`,
		                  background: C.layer2,
		                  color: C.label,
		                  display: "inline-flex",
		                  alignItems: "center",
		                  gap: 4
		                },
		                children: [
		                  step?.name === "" ? id : step?.name ?? id,
		                  step?.review != null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontSize: 9, color: C.brand }, title: t("flow.reviewBadge", { rounds: step.review.maxRounds }), children: [
		                    "\u25CE",
		                    step.review.maxRounds
		                  ] }) : null,
		                  live !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(StepBadge, { status: live.status }) : null
		                ]
		              },
		              id
		            );
		          }) })
		        ] }, depth)) }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { fontSize: 12, color: C.label2, marginTop: 8, display: "flex", gap: 14, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: flowScheduleLabel(flow, t, locale) }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: flow.schedule === null ? t("flow.manualOnlyHint") : t("card.next", {
		            value: flow.enabled ? `${when(flow.nextRunAt, flow.timeZone)} (${flow.timeZone})` : t("card.validityPaused")
		          }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("card.folder", { value: flowWorkspaceLabel(flow, t) }) }),
		          flow.permissionPreset !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: presetName(flow.permissionPreset, t) }) : null
		        ] }),
		        flow.lastError !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.error, marginTop: 6, background: C.warnSoft, borderRadius: 6, padding: "4px 8px" }, children: t("card.lastError", { message: flow.lastError.message }) }) : null
		      ] }),
		      flow.schedule !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Switch, { on: flow.enabled, onToggle: props.onToggle }) : null
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle("primary"), onClick: props.onRun, disabled: props.busy || running, children: t("action.runNow") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: props.onEdit, disabled: props.busy, children: t("action.edit") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: props.onDuplicate, disabled: props.busy, children: t("action.duplicate") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: props.latest === null ? props.onHistory : props.onOpenLatest, children: props.latest === null ? t("flow.actionHistory") : t("flow.actionLatest") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { flex: 1 } }),
		      confirming ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12, color: C.label2, alignSelf: "center" }, children: t("card.deleteConfirm") }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle("danger"), onClick: props.onDelete, children: t("action.confirmDelete") }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: () => setConfirming(false), children: t("action.cancel") })
		      ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle("danger"), onClick: () => setConfirming(true), disabled: running, children: t("action.delete") })
		    ] })
		  ] });
		}
		function StepStrip({ steps }) {
		  if (steps.length === 0) return null;
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { display: "inline-flex", gap: 3, alignItems: "center" }, children: steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(React3.Fragment, { children: [
		    index === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: C.caption, fontSize: 10 }, children: "\xB7" }),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(StepBadge, { status: step.status })
		  ] }, step.stepId)) });
		}
		function RunVarsModal(props) {
		  const { t } = useI18n();
		  const required = React3.useMemo(() => {
		    const keys = /* @__PURE__ */ new Set();
		    const collect = (text) => {
		      for (const match of text.matchAll(/\{\{vars\.([A-Za-z0-9_]+)\}\}/g)) keys.add(match[1]);
		    };
		    for (const step of props.flow.steps) {
		      collect(step.prompt);
		      if (step.review !== void 0 && step.review !== null) collect(step.review.prompt);
		    }
		    return keys;
		  }, [props.flow]);
		  const [rows, setRows] = React3.useState(() => {
		    const seed = Object.entries(props.flow.vars);
		    for (const key of required) {
		      if (!seed.some(([existing]) => existing === key)) seed.push([key, ""]);
		    }
		    return seed;
		  });
		  const [newKey, setNewKey] = React3.useState("");
		  const [newValue, setNewValue] = React3.useState("");
		  const [missingError, setMissingError] = React3.useState(null);
		  const submit = () => {
		    const vars = {};
		    for (const [key, value] of rows) {
		      if (key.trim() !== "") vars[key.trim()] = value;
		    }
		    if (newKey.trim() !== "") vars[newKey.trim()] = newValue;
		    const missing = [...required].filter((key) => (vars[key] ?? "").trim() === "");
		    if (missing.length > 0) {
		      setMissingError(t("flow.varsMissing", { names: missing.map((key) => `{{vars.${key}}}`).join("\u3001") }));
		      return;
		    }
		    props.onRun(vars);
		  };
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Modal, { title: t("flow.runVarsTitle", { name: props.flow.name }), onClose: props.onClose, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.label2, lineHeight: 1.6 }, children: t("flow.runVarsHint") }),
		    missingError === null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: "8px 10px" }, children: missingError }),
		    rows.map(([key, value], index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "140px 1fr 30px", gap: 8, alignItems: "center" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("code", { style: { fontSize: 11, fontFamily: "var(--ds-font-family-code, monospace)", color: C.label2 }, children: [
		        `{{vars.${key}}}`,
		        required.has(key) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: C.error }, children: " *" }) : null
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { style: inputStyle, value, onChange: (event) => setRows((current) => current.map((row, i) => i === index ? [row[0], event.target.value] : row)) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		        "button",
		        {
		          style: { ...buttonStyle("danger"), padding: "4px 8px" },
		          onClick: () => setRows((current) => current.filter((_, i) => i !== index)),
		          "aria-label": t("flow.varRemove"),
		          children: "\xD7"
		        }
		      )
		    ] }, index)),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "140px 1fr 30px", gap: 8, alignItems: "center" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		        "input",
		        {
		          style: { ...inputStyle, fontFamily: "var(--ds-font-family-code, monospace)", fontSize: 11 },
		          placeholder: t("flow.varKeyPlaceholder"),
		          value: newKey,
		          onChange: (event) => setNewKey(event.target.value)
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { style: inputStyle, placeholder: t("flow.varValuePlaceholder"), value: newValue, onChange: (event) => setNewValue(event.target.value) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", {})
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 6 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: props.onClose, children: t("action.cancel") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle("primary"), onClick: submit, disabled: props.busy, children: t("action.runNow") })
		    ] })
		  ] }) });
		}
		function FlowEditor(props) {
		  const i18n = useI18n();
		  const { t } = i18n;
		  const [draft, setDraft] = React3.useState(() => structuredClone(props.flow));
		  const [error, setError] = React3.useState(null);
		  const [saving, setSaving] = React3.useState(false);
		  const [zones, setZones] = React3.useState([]);
		  const [mode, setMode] = React3.useState("form");
		  const [jsonText, setJsonText] = React3.useState(null);
		  const [jsonError, setJsonError] = React3.useState(null);
		  const workspaces = props.snapshot?.workspaces ?? [];
		  const permissions = props.snapshot?.permissions ?? [];
		  const models = props.snapshot?.models ?? [];
		  const patch = (next) => setDraft((current) => ({ ...current, ...next }));
		  const patchSchedule = (next) => setDraft((current) => ({ ...current, schedule: { ...current.schedule ?? { kind: "daily", time: "09:00" }, ...next } }));
		  const patchStep = (index, next) => setDraft((current) => ({
		    ...current,
		    steps: current.steps.map((step, i) => i === index ? { ...step, ...next } : step)
		  }));
		  const patchReview = (index, next) => patchStep(index, {
		    review: {
		      prompt: "",
		      passMarker: "PASS",
		      maxRounds: 2,
		      ...draft.steps[index]?.review ?? {},
		      ...next
		    }
		  });
		  React3.useEffect(() => {
		    void call({ op: "timezones" }).then((result) => {
		      if (result.ok) setZones(result.value);
		    });
		  }, []);
		  const workspaceKind = draft.workspaceId !== null ? "workspace" : draft.workspace !== null && draft.workspace.trim() !== "" ? "custom" : "task-dir";
		  const save = async () => {
		    setSaving(true);
		    const result = await call({ op: "flow.save", flow: draft });
		    setSaving(false);
		    if (!result.ok) {
		      setError(apiNotice(result));
		      return;
		    }
		    props.onSaved(result.value);
		  };
		  const saveJson = async () => {
		    const text = jsonText ?? "";
		    let parsed;
		    try {
		      parsed = JSON.parse(text);
		    } catch (error2) {
		      setJsonError(t("flow.jsonInvalid", { message: error2.message }));
		      return;
		    }
		    setSaving(true);
		    const result = await call({ op: "flow.save", flow: parsed });
		    setSaving(false);
		    if (!result.ok) {
		      setJsonError(result.message);
		      return;
		    }
		    props.onSaved(result.value);
		  };
		  const toggleMode = (next) => {
		    setError(null);
		    setJsonError(null);
		    if (next === "json") {
		      setJsonText(JSON.stringify(draft, null, 2));
		      setMode("json");
		      return;
		    }
		    if (jsonText !== null && jsonText !== JSON.stringify(draft, null, 2)) {
		      try {
		        const parsed = JSON.parse(jsonText);
		        if (Array.isArray(parsed.steps)) {
		          setDraft((current) => ({ ...current, ...parsed }));
		          setMode("form");
		          return;
		        }
		      } catch {
		      }
		      if (!window.confirm(t("flow.jsonDiscardConfirm"))) return;
		    }
		    setMode("form");
		  };
		  const move = (index, delta) => {
		    setDraft((current) => {
		      const steps = [...current.steps];
		      const target = index + delta;
		      if (target < 0 || target >= steps.length) return current;
		      const [step] = steps.splice(index, 1);
		      steps.splice(target, 0, step);
		      return { ...current, steps };
		    });
		  };
		  const removeStep = (index) => {
		    setDraft((current) => {
		      const gone = current.steps[index]?.id;
		      const steps = current.steps.filter((_, i) => i !== index);
		      return { ...current, steps: steps.map((step) => ({ ...step, dependsOn: step.dependsOn.filter((dep) => dep !== gone) })) };
		    });
		  };
		  const modelSelect = (value) => {
		    if (value === "") return null;
		    const [provider, ...rest] = value.split("/");
		    return { provider: provider ?? "", model: rest.join("/") };
		  };
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Modal, { title: draft.id === "" ? t("flow.formNew") : t("flow.formEdit"), onClose: props.onClose, wide: true, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 14 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.label2 }, children: t("flow.modeHint") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "inline-flex", border: `1px solid ${C.border}`, borderRadius: 999, overflow: "hidden" }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		          "button",
		          {
		            type: "button",
		            onClick: () => toggleMode("form"),
		            style: { ...buttonStyle(), borderRadius: 0, border: "none", padding: "4px 10px", background: mode === "form" ? C.layer3 : "transparent" },
		            children: t("flow.modeForm")
		          }
		        ),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		          "button",
		          {
		            type: "button",
		            onClick: () => toggleMode("json"),
		            style: { ...buttonStyle(), borderRadius: 0, border: "none", borderLeft: `1px solid ${C.border}`, padding: "4px 10px", background: mode === "json" ? C.layer3 : "transparent" },
		            children: t("flow.modeJson")
		          }
		        )
		      ] })
		    ] }),
		    mode === "json" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		        "textarea",
		        {
		          value: jsonText ?? "",
		          onChange: (event) => setJsonText(event.target.value),
		          rows: 22,
		          spellCheck: false,
		          style: {
		            ...inputStyle,
		            width: "100%",
		            fontFamily: "var(--ds-font-family-code, monospace)",
		            fontSize: 11,
		            lineHeight: 1.5,
		            resize: "vertical"
		          }
		        }
		      ),
		      jsonError === null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: "8px 10px", whiteSpace: "pre-wrap" }, children: jsonError })
		    ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("form.name"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { style: { ...inputStyle, width: "100%" }, value: draft.name, onChange: (event) => patch({ name: event.target.value }), placeholder: t("flow.namePlaceholder") }) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("flow.description"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		        "input",
		        {
		          style: { ...inputStyle, width: "100%" },
		          value: draft.description,
		          onChange: (event) => patch({ description: event.target.value }),
		          placeholder: t("flow.descriptionPlaceholder")
		        }
		      ) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, fontWeight: 600 }, children: t("flow.stepsTitle", { count: draft.steps.length }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 11, color: C.caption, flex: 1 }, children: t("flow.stepsHint") }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		            "button",
		            {
		              style: buttonStyle(),
		              onClick: () => setDraft((current) => ({
		                ...current,
		                steps: [
		                  ...current.steps,
		                  { id: nextStepId(current.steps), name: "", prompt: "", dependsOn: [], onFail: "stop" }
		                ]
		              })),
		              children: t("flow.stepAdd")
		            }
		          )
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: draft.steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...card, background: C.layer2, border: `1px solid ${C.borderSoft}`, padding: "12px 14px" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.caption, fontWeight: 600 }, children: index + 1 }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                style: { ...inputStyle, width: 110, fontFamily: "var(--ds-font-family-code, monospace)", fontSize: 11 },
		                value: step.id,
		                placeholder: "id",
		                onChange: (event) => {
		                  const nextId = event.target.value;
		                  const oldId = step.id;
		                  setDraft((current) => ({
		                    ...current,
		                    steps: current.steps.map(
		                      (entry, i) => i === index ? { ...entry, id: nextId } : { ...entry, dependsOn: entry.dependsOn.map((dep) => dep === oldId ? nextId : dep) }
		                    )
		                  }));
		                }
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                style: { ...inputStyle, flex: 1, minWidth: 120 },
		                value: step.name,
		                placeholder: t("flow.stepNamePlaceholder"),
		                onChange: (event) => patchStep(index, { name: event.target.value })
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		              "select",
		              {
		                style: { ...inputStyle, width: 120 },
		                value: step.onFail,
		                title: t("flow.stepOnFailHint"),
		                onChange: (event) => patchStep(index, { onFail: event.target.value === "continue" ? "continue" : "stop" }),
		                children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "stop", children: t("flow.onFailStop") }),
		                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "continue", children: t("flow.onFailContinue") })
		                ]
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: { ...buttonStyle(), padding: "4px 8px" }, onClick: () => move(index, -1), disabled: index === 0, "aria-label": "up", children: "\u2191" }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: { ...buttonStyle(), padding: "4px 8px" }, onClick: () => move(index, 1), disabled: index === draft.steps.length - 1, "aria-label": "down", children: "\u2193" }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: { ...buttonStyle("danger"), padding: "4px 8px" }, onClick: () => removeStep(index), "aria-label": t("flow.stepRemove"), children: "\xD7" })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.label2 }, children: t("flow.stepDeps") }),
		            draft.steps.filter((candidate) => candidate.id !== step.id).map((candidate) => {
		              const active = step.dependsOn.includes(candidate.id);
		              return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		                "button",
		                {
		                  style: { ...buttonStyle(active ? "primary" : "ghost"), padding: "2px 8px", fontSize: 11, borderRadius: 999 },
		                  "aria-pressed": active,
		                  onClick: () => patchStep(index, {
		                    dependsOn: active ? step.dependsOn.filter((dep) => dep !== candidate.id) : [...step.dependsOn, candidate.id]
		                  }),
		                  children: candidate.name === "" ? candidate.id : candidate.name
		                },
		                candidate.id
		              );
		            }),
		            step.dependsOn.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.caption }, children: t("flow.stepEntry") }) : null
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		            "textarea",
		            {
		              style: { ...inputStyle, width: "100%", minHeight: 84, resize: "vertical", lineHeight: 1.6, fontSize: 12 },
		              value: step.prompt,
		              placeholder: t("flow.stepPromptPlaceholder"),
		              onChange: (event) => patchStep(index, { prompt: event.target.value })
		            }
		          ),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8, marginTop: 8 }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("form.model"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		              "select",
		              {
		                style: { ...inputStyle, width: "100%" },
		                value: step.model == null ? "" : `${step.model.provider}/${step.model.model}`,
		                onChange: (event) => patchStep(index, { model: modelSelect(event.target.value) }),
		                children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "", children: t("form.modelDefault") }),
		                  models.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("option", { value: `${entry.provider}/${entry.model}`, children: [
		                    entry.provider,
		                    " \xB7 ",
		                    entry.label
		                  ] }, `${entry.provider}/${entry.model}`))
		                ]
		              }
		            ) }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("flow.stepTimeout"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                type: "number",
		                min: 1,
		                style: { ...inputStyle, width: "100%" },
		                value: step.timeoutMinutes ?? "",
		                placeholder: String(draft.defaultTimeoutMinutes),
		                onChange: (event) => patchStep(index, { timeoutMinutes: event.target.value === "" ? null : Number(event.target.value) })
		              }
		            ) }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("flow.stepPermission"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		              "select",
		              {
		                style: { ...inputStyle, width: "100%" },
		                value: step.permissionPreset ?? "",
		                onChange: (event) => patchStep(index, { permissionPreset: event.target.value === "" ? null : event.target.value }),
		                children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "", children: t("flow.stepPermissionInherit") }),
		                  permissions.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: entry.value, children: presetName(entry.value, t) }, entry.value))
		                ]
		              }
		            ) })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { marginTop: 10, borderTop: `1px dashed ${C.borderSoft}`, paddingTop: 8 }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { style: { display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: C.label2, cursor: "pointer" }, children: [
		              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		                "input",
		                {
		                  type: "checkbox",
		                  checked: step.review != null,
		                  onChange: (event) => patchStep(index, { review: event.target.checked ? { prompt: "", passMarker: "PASS", maxRounds: 2 } : null }),
		                  style: { accentColor: C.brand }
		                }
		              ),
		              t("flow.reviewEnable")
		            ] }),
		            step.review == null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }, children: [
		              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		                "textarea",
		                {
		                  style: { ...inputStyle, width: "100%", minHeight: 64, resize: "vertical", lineHeight: 1.6, fontSize: 12 },
		                  value: step.review.prompt,
		                  placeholder: t("flow.reviewPromptPlaceholder"),
		                  onChange: (event) => patchReview(index, { prompt: event.target.value })
		                }
		              ),
		              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }, children: [
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("flow.reviewMarker"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		                  "input",
		                  {
		                    style: { ...inputStyle, width: "100%", fontFamily: "var(--ds-font-family-code, monospace)" },
		                    value: step.review.passMarker,
		                    onChange: (event) => patchReview(index, { passMarker: event.target.value })
		                  }
		                ) }),
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("flow.reviewRounds"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		                  "input",
		                  {
		                    type: "number",
		                    min: 1,
		                    max: 5,
		                    style: { ...inputStyle, width: "100%" },
		                    value: step.review.maxRounds,
		                    onChange: (event) => patchReview(index, { maxRounds: Number(event.target.value) })
		                  }
		                ) })
		              ] })
		            ] })
		          ] })
		        ] }, index)) })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, fontWeight: 600 }, children: t("form.schedule") }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { style: { display: "flex", gap: 6, alignItems: "center", fontSize: 12, color: C.label2, cursor: "pointer" }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                type: "checkbox",
		                checked: draft.schedule !== null,
		                onChange: (event) => patch({ schedule: event.target.checked ? { kind: "daily", time: "09:00" } : null }),
		                style: { accentColor: C.brand }
		              }
		            ),
		            t("flow.scheduleEnable")
		          ] })
		        ] }),
		        draft.schedule === null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.caption }, children: t("flow.manualOnlyHint") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("form.repeat"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		            "select",
		            {
		              style: { ...inputStyle, width: "100%" },
		              value: draft.schedule.kind,
		              onChange: (event) => patchSchedule({ kind: event.target.value }),
		              children: [
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "once", children: t("reminder.typeAt") }),
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "interval", children: t("reminder.typeEvery") }),
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "daily", children: t("reminder.typeDaily") }),
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "weekly", children: t("reminder.typeWeekly") }),
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "cron", children: t("reminder.cronExpr") })
		              ]
		            }
		          ) }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Row, { label: t("form.timeOrExpr"), children: [
		            draft.schedule.kind === "once" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                type: "datetime-local",
		                style: { ...inputStyle, width: "100%" },
		                value: draft.schedule.at === null || draft.schedule.at === void 0 ? "" : String(draft.schedule.at).slice(0, 16),
		                onChange: (event) => patchSchedule({ at: event.target.value === "" ? null : new Date(event.target.value).toISOString() })
		              }
		            ) : null,
		            draft.schedule.kind === "interval" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                type: "number",
		                min: 1,
		                style: { ...inputStyle, width: "100%" },
		                value: draft.schedule.everyMinutes ?? 60,
		                onChange: (event) => patchSchedule({ everyMinutes: Number(event.target.value) })
		              }
		            ) : null,
		            draft.schedule.kind === "daily" || draft.schedule.kind === "weekly" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                type: "time",
		                style: { ...inputStyle, width: "100%" },
		                value: draft.schedule.time ?? "09:00",
		                onChange: (event) => patchSchedule({ time: event.target.value })
		              }
		            ) : null,
		            draft.schedule.kind === "cron" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                style: { ...inputStyle, width: "100%" },
		                value: draft.schedule.cron ?? "0 9 * * *",
		                onChange: (event) => patchSchedule({ cron: event.target.value }),
		                placeholder: "0 9 * * *"
		              }
		            ) : null
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Row, { label: t("form.timeZone"), children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                style: { ...inputStyle, width: "100%" },
		                list: "dsh-flow-timezones",
		                value: draft.timeZone,
		                onChange: (event) => patch({ timeZone: event.target.value })
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("datalist", { id: "dsh-flow-timezones", children: zones.map((zone) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: zone }, zone)) })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("form.missed"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		            "select",
		            {
		              style: { ...inputStyle, width: "100%" },
		              value: draft.missedPolicy,
		              onChange: (event) => patch({ missedPolicy: event.target.value === "skip" ? "skip" : "catchup" }),
		              children: [
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "catchup", children: t("form.catchup") }),
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "skip", children: t("form.skip") })
		              ]
		            }
		          ) })
		        ] })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Row, { label: t("form.workspace"), children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		            "select",
		            {
		              style: { ...inputStyle, width: "100%" },
		              value: workspaceKind === "workspace" ? `ws:${draft.workspaceId ?? ""}` : workspaceKind === "custom" ? "custom" : "task-dir",
		              onChange: (event) => {
		                const value = event.target.value;
		                if (value === "task-dir") {
		                  patch({ workspaceId: null, workspace: null, workspaceSource: "task-dir" });
		                  return;
		                }
		                if (value === "custom") {
		                  patch({ workspaceId: null, workspace: draft.workspace ?? "", workspaceSource: "custom" });
		                  return;
		                }
		                const id = value.slice(3);
		                const entry = workspaces.find((candidate) => candidate.id === id);
		                patch({ workspaceId: id, workspace: entry?.path ?? draft.workspace, workspaceSource: "workspace" });
		              },
		              children: [
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "task-dir", children: t("form.workspaceTaskDir") }),
		                workspaces.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("option", { value: `ws:${entry.id}`, children: [
		                  entry.title,
		                  " \u2014 ",
		                  entry.path
		                ] }, entry.id)),
		                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "custom", children: t("form.workspaceCustom") })
		              ]
		            }
		          ),
		          workspaceKind === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		            "input",
		            {
		              style: { ...inputStyle, width: "100%", marginTop: 6 },
		              value: draft.workspace ?? "",
		              onChange: (event) => patch({ workspace: event.target.value.trim() === "" ? null : event.target.value, workspaceId: null }),
		              placeholder: t("form.workspacePathPlaceholder")
		            }
		          ) : null
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("flow.permission"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
		          "select",
		          {
		            style: { ...inputStyle, width: "100%" },
		            value: draft.permissionPreset ?? "",
		            onChange: (event) => patch({ permissionPreset: event.target.value === "" ? null : event.target.value }),
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "", children: t("flow.permissionDefault") }),
		              permissions.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: entry.value, children: presetName(entry.value, t) }, entry.value))
		            ]
		          }
		        ) }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Row, { label: t("flow.defaultTimeout"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		          "input",
		          {
		            type: "number",
		            min: 1,
		            style: { ...inputStyle, width: "100%" },
		            value: draft.defaultTimeoutMinutes,
		            onChange: (event) => patch({ defaultTimeoutMinutes: Number(event.target.value) })
		          }
		        ) })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 4 }, children: t("flow.varsTitle") }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 11, color: C.caption, marginBottom: 8 }, children: t("flow.varsHint") }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
		          Object.entries(draft.vars).map(([key, value]) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "140px 1fr 30px", gap: 8, alignItems: "center" }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { style: { fontSize: 11, fontFamily: "var(--ds-font-family-code, monospace)", color: C.label2 }, children: `{{vars.${key}}}` }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "input",
		              {
		                style: inputStyle,
		                value,
		                onChange: (event) => patch({ vars: { ...draft.vars, [key]: event.target.value } })
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "button",
		              {
		                style: { ...buttonStyle("danger"), padding: "4px 8px" },
		                onClick: () => {
		                  const next = { ...draft.vars };
		                  delete next[key];
		                  patch({ vars: next });
		                },
		                "aria-label": t("flow.varRemove"),
		                children: "\xD7"
		              }
		            )
		          ] }, key)),
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		            VarAdder,
		            {
		              onAdd: (key, value) => patch({ vars: { ...draft.vars, [key]: value } })
		            }
		          )
		        ] })
		      ] }),
		      error === null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: "8px 10px" }, children: error.raw ?? t("form.saveFailed", { message: error.raw ?? "" }) })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end", borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: props.onClose, children: t("action.cancel") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		        "button",
		        {
		          style: buttonStyle("primary"),
		          onClick: () => void (mode === "json" ? saveJson() : save()),
		          disabled: saving || mode === "form" && draft.steps.length === 0,
		          children: saving ? t("action.saving") : t("action.save")
		        }
		      )
		    ] })
		  ] }) });
		}
		function VarAdder(props) {
		  const { t } = useI18n();
		  const [key, setKey] = React3.useState("");
		  const [value, setValue] = React3.useState("");
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "140px 1fr 30px", gap: 8, alignItems: "center" }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		      "input",
		      {
		        style: { ...inputStyle, fontFamily: "var(--ds-font-family-code, monospace)", fontSize: 11 },
		        placeholder: t("flow.varKeyPlaceholder"),
		        value: key,
		        onChange: (event) => setKey(event.target.value)
		      }
		    ),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { style: inputStyle, placeholder: t("flow.varValuePlaceholder"), value, onChange: (event) => setValue(event.target.value) }),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		      "button",
		      {
		        style: { ...buttonStyle(), padding: "4px 8px" },
		        onClick: () => {
		          if (key.trim() === "") return;
		          props.onAdd(key.trim(), value);
		          setKey("");
		          setValue("");
		        },
		        "aria-label": t("flow.varAdd"),
		        children: "+"
		      }
		    )
		  ] });
		}
		var LIVE_FLOW_STATUSES = ["running"];
		var RETRYABLE_STEP_STATUSES = ["succeeded", "failed", "skipped", "cancelled"];
		function FlowRunDetail(props) {
		  const { t, when, duration, time } = useI18n();
		  const [flowRun, setFlowRun] = React3.useState(props.flowRun);
		  const [expanded, setExpanded] = React3.useState(null);
		  const [retrying, setRetrying] = React3.useState(null);
		  const [retryError, setRetryError] = React3.useState(null);
		  React3.useEffect(() => {
		    setFlowRun(props.flowRun);
		  }, [props.flowRun]);
		  React3.useEffect(() => {
		    if (!LIVE_FLOW_STATUSES.includes(flowRun.status)) return;
		    let alive = true;
		    const tick = () => {
		      void call({ op: "flowrun.detail", flowRunId: flowRun.id }).then((result) => {
		        if (alive && result.ok) setFlowRun(result.value);
		      });
		    };
		    const handle = setInterval(tick, 1500);
		    return () => {
		      alive = false;
		      clearInterval(handle);
		    };
		  }, [flowRun.id, flowRun.status]);
		  const log = flowRun.log ?? [];
		  const steps = Array.isArray(flowRun.steps) ? flowRun.steps : [];
		  const vars = flowRun.vars !== null && typeof flowRun.vars === "object" ? flowRun.vars : {};
		  const doneCount = steps.filter((step) => step.status === "succeeded").length;
		  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Modal, { title: t("flow.runTitle", { name: flowRun.flowName }), onClose: props.onClose, wide: true, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "minmax(96px, 120px) 1fr", gap: "8px 12px", fontSize: 12 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Field, { label: t("run.field.status"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(FlowRunBadge, { status: flowRun.status }) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Field, { label: t("run.field.trigger"), children: triggerLabel(flowRun.trigger, t) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Field, { label: t("run.field.started"), children: when(flowRun.startedAt, props.zone) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Field, { label: t("run.field.ended"), children: when(flowRun.endedAt, props.zone) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Field, { label: t("run.field.duration"), children: duration(flowRun.durationMs) }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Field, { label: t("flow.runProgress"), children: t("flow.runProgressValue", { done: doneCount, total: steps.length }) }),
		      Object.keys(vars).length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Field, { label: t("flow.varsTitle"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { display: "inline-flex", gap: 6, flexWrap: "wrap" }, children: Object.entries(vars).map(([key, value]) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontSize: 11, background: C.layer2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "1px 7px" }, children: [
		        key,
		        "=",
		        value
		      ] }, key)) }) })
		    ] }),
		    retryError === null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { marginTop: 12, fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: "8px 10px" }, children: retryError }),
		    flowRun.error == null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { style: { marginTop: 14 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SectionTitle, { children: t("run.section.error") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.error, background: C.warnSoft, borderRadius: 8, padding: "8px 10px", whiteSpace: "pre-wrap" }, children: flowRun.error })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { style: { marginTop: 16 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SectionTitle, { children: t("flow.runSteps") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: steps.map((step) => {
		        const open = expanded === step.stepId;
		        return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...card, background: C.layer2, border: `1px solid ${C.borderSoft}`, padding: "10px 12px" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(StepBadge, { status: step.status }),
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 13, fontWeight: 500 }, children: step.stepId }),
		            step.round > 1 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.caption }, children: t("flow.round", { round: step.round }) }) : null,
		            step.reviewRounds > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontSize: 11, color: C.caption }, children: [
		              t("flow.reviewCount", { count: step.reviewRounds }),
		              step.verdict !== null ? ` \xB7 ${step.verdict === "pass" ? t("flow.verdictPass") : t("flow.verdictFail")}` : ""
		            ] }) : null,
		            (step.artifactPaths ?? []).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 11, color: C.caption }, children: t("flow.stepArtifacts", { count: (step.artifactPaths ?? []).length }) }) : null,
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { flex: 1 } }),
		            flowRun.status !== "running" && RETRYABLE_STEP_STATUSES.includes(step.status) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "button",
		              {
		                style: buttonStyle(),
		                disabled: retrying !== null,
		                onClick: () => {
		                  setRetrying(step.stepId);
		                  void call({ op: "flowrun.step.retry", flowRunId: flowRun.id, stepId: step.stepId }).then((result) => {
		                    setRetrying(null);
		                    if (result.ok) {
		                      setRetryError(null);
		                      void call({ op: "flowrun.detail", flowRunId: flowRun.id }).then((fresh) => {
		                        if (fresh.ok) setFlowRun(fresh.value);
		                      });
		                    } else {
		                      setRetryError(result.message);
		                    }
		                  }).catch((error) => {
		                    setRetrying(null);
		                    setRetryError(error instanceof Error ? error.message : String(error));
		                  });
		                },
		                children: retrying === step.stepId ? t("flow.stepRetrying") : t("flow.stepRetry")
		              }
		            ) : null,
		            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: buttonStyle(), onClick: () => setExpanded(open ? null : step.stepId), children: open ? t("flow.stepCollapse") : t("flow.stepExpand") })
		          ] }),
		          step.error == null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12, color: C.error, marginTop: 6 }, children: step.error }),
		          !open ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { marginTop: 8 }, children: [
		            step.output == null ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		              "pre",
		              {
		                style: {
		                  fontFamily: "var(--ds-font-family-code, monospace)",
		                  fontSize: 11,
		                  lineHeight: 1.6,
		                  background: "var(--dsw-alias-markdown-code-block)",
		                  borderRadius: 8,
		                  padding: "10px 12px",
		                  margin: "0 0 8px",
		                  whiteSpace: "pre-wrap",
		                  maxHeight: 200,
		                  overflow: "auto"
		                },
		                children: step.output
		              }
		            ),
		            (step.artifactPaths ?? []).length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: (step.artifactPaths ?? []).map((path) => {
		              const canDownload = step.outputRunId != null;
		              if (!canDownload) {
		                return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 11, color: C.label2, fontFamily: "var(--ds-font-family-code, monospace)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: path, children: path }, path);
		              }
		              return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
		                "button",
		                {
		                  type: "button",
		                  title: path,
		                  style: {
		                    ...buttonStyle(),
		                    fontSize: 11,
		                    color: "var(--dsw-alias-text-link, #4f7cff)",
		                    fontFamily: "var(--ds-font-family-code, monospace)",
		                    border: "none",
		                    background: "none",
		                    padding: 0,
		                    cursor: "pointer",
		                    textAlign: "left",
		                    overflow: "hidden",
		                    textOverflow: "ellipsis",
		                    whiteSpace: "nowrap"
		                  },
		                  onClick: () => {
		                    const url = `/dsh-task-center/artifact?runId=${encodeURIComponent(step.outputRunId ?? "")}&path=${encodeURIComponent(path)}`;
		                    fetch(url, { credentials: "same-origin" }).then((response) => response.ok ? response.blob() : Promise.reject(new Error(`HTTP ${response.status}`))).then((blob) => {
		                      const objectUrl = URL.createObjectURL(blob);
		                      const link = document.createElement("a");
		                      link.href = objectUrl;
		                      link.download = path.split("/").pop() ?? "artifact";
		                      link.style.display = "none";
		                      document.body.appendChild(link);
		                      link.click();
		                      document.body.removeChild(link);
		                      setTimeout(() => URL.revokeObjectURL(objectUrl), 5e3);
		                    }).catch(() => {
		                      window.location.href = url;
		                    });
		                  },
		                  children: path.split("/").pop()
		                },
		                path
		              );
		            }) }),
		            (step.runIds ?? []).length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { fontSize: 11, color: C.caption, marginTop: 6 }, children: [
		              t("flow.stepRuns"),
		              ": ",
		              (step.runIds ?? []).map((id) => id.slice(0, 8)).join(", ")
		            ] })
		          ] })
		        ] }, step.stepId);
		      }) })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { style: { marginTop: 16 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SectionTitle, { children: t("run.section.log") }),
		      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 4, maxHeight: 220, overflow: "auto" }, children: log.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, fontSize: 11 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: C.caption, flexShrink: 0 }, children: time(entry.at, props.zone) }),
		        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: entry.level === "error" ? C.error : entry.level === "warn" ? C.warn : C.label2 }, children: entry.text })
		      ] }, `${entry.at}-${index}`)) })
		    ] })
		  ] });
		}

		// src/shared/protocol.ts
		var PROTOCOL = 3;

		// src/client/index.tsx
		var import_jsx_runtime4 = require("react/jsx-runtime");
		var NATIVE_PANEL_ID = "schedules";
		var LEGACY_PANEL_ID = "task-center";
		var NS = "task-center";
		var localeService = null;
		function useSnapshot() {
		  const [snapshot, setSnapshot] = React4.useState(null);
		  const [error, setError] = React4.useState(null);
		  const [mismatch, setMismatch] = React4.useState(null);
		  const inflight = React4.useRef(false);
		  const alive = React4.useRef(true);
		  const timer = React4.useRef(null);
		  const failures = React4.useRef(0);
		  const apply2 = React4.useCallback((result) => {
		    if (!alive.current) return;
		    if (!result.ok) {
		      failures.current += 1;
		      setError(result);
		      return;
		    }
		    failures.current = 0;
		    setError(null);
		    const value = result.value;
		    const protocol = typeof value.protocol === "number" ? value.protocol : null;
		    if (protocol !== null && protocol !== PROTOCOL) {
		      setMismatch({ found: protocol, pluginVersion: value.pluginVersion ?? null });
		      setSnapshot(null);
		      return;
		    }
		    setMismatch(null);
		    setSnapshot(value);
		  }, []);
		  const tick = React4.useCallback(async () => {
		    if (!alive.current) return;
		    if (inflight.current) return;
		    inflight.current = true;
		    try {
		      apply2(await call({ op: "state" }));
		    } finally {
		      inflight.current = false;
		      if (!alive.current) return;
		      const delay = failures.current === 0 ? POLL_MS : Math.min(POLL_MS * 4, 1e4);
		      timer.current = setTimeout(() => void tick(), delay);
		    }
		  }, [apply2]);
		  React4.useEffect(() => {
		    alive.current = true;
		    void tick();
		    return () => {
		      alive.current = false;
		      if (timer.current !== null) clearTimeout(timer.current);
		    };
		  }, [tick]);
		  const reload = React4.useCallback(() => {
		    if (timer.current !== null) clearTimeout(timer.current);
		    void tick();
		  }, [tick]);
		  return { snapshot, error, mismatch, reload };
		}
		function buttonStyle2(kind = "ghost") {
		  const base = {
		    font: "inherit",
		    fontSize: 12,
		    borderRadius: 8,
		    padding: "5px 11px",
		    cursor: "pointer",
		    border: `1px solid ${kind === "primary" ? "transparent" : C.border}`,
		    transition: "background var(--ds-transition-duration, 120ms) var(--ds-ease-in-out, ease)",
		    whiteSpace: "nowrap"
		  };
		  if (kind === "primary") {
		    return { ...base, background: C.primary, color: C.onPrimary, borderColor: "transparent" };
		  }
		  if (kind === "danger") {
		    return { ...base, background: "transparent", color: C.error, borderColor: C.border };
		  }
		  return { ...base, background: C.layer2, color: C.label };
		}
		function TaskCenterPage(props) {
		  const service = localeService;
		  if (service === null) return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(LocaleMissing, {});
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Localized, { slotT: props.t, service, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(CrashBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(TaskCenterScreen, { uiWorkspace: props.uiWorkspace }) }) });
		}
		function TaskCenterScreen(props) {
		  const i18n = useI18n();
		  const { t, tp, locale } = i18n;
		  void locale;
		  const { snapshot, error, mismatch, reload } = useSnapshot();
		  const [tab, setTab] = React4.useState("tasks");
		  const [statusFilter, setStatusFilter] = React4.useState("all");
		  const [query, setQuery] = React4.useState("");
		  const [selected, setSelected] = React4.useState([]);
		  const [editing, setEditing] = React4.useState(null);
		  const [templatePicker, setTemplatePicker] = React4.useState(false);
		  const [detailRun, setDetailRun] = React4.useState(null);
		  const [notice, setNotice] = React4.useState(null);
		  const [busy, setBusy] = React4.useState(false);
		  const [confirmBulk, setConfirmBulk] = React4.useState(false);
		  const [confirmReminderBulk, setConfirmReminderBulk] = React4.useState(false);
		  const [runTaskId, setRunTaskId] = React4.useState("all");
		  const [sourceFilter, setSourceFilter] = React4.useState("all");
		  const [pickedReminders, setPickedReminders] = React4.useState([]);
		  const [reminderDetail, setReminderDetail] = React4.useState(null);
		  const [focusFlowRun, setFocusFlowRun] = React4.useState(null);
		  const openSession = React4.useCallback(
		    (sessionId) => {
		      if (sessionId === null) return;
		      props.uiWorkspace?.openSession?.(sessionId);
		    },
		    [props.uiWorkspace]
		  );
		  React4.useEffect(() => {
		    if (notice === null) return;
		    const handle = setTimeout(() => setNotice(null), TOAST_MS);
		    return () => clearTimeout(handle);
		  }, [notice]);
		  const tasks = snapshot?.tasks ?? [];
		  const runs = snapshot?.runs ?? [];
		  const reminders = snapshot?.reminders ?? [];
		  const reminderError = snapshot?.reminderError ?? null;
		  const zone = snapshot?.timeZone ?? "UTC";
		  const counts = {
		    all: tasks.length + reminders.length,
		    enabled: tasks.filter((task) => task.enabled).length + reminders.filter((row) => row.status === "active").length,
		    paused: tasks.filter((task) => !task.enabled).length + reminders.filter((row) => row.status === "inactive").length,
		    auto: tasks.length,
		    reminder: reminders.length
		  };
		  const matches = (name2, prompt) => {
		    const needle = query.trim().toLowerCase();
		    if (needle.length === 0) return true;
		    return `${name2}
		${prompt}`.toLowerCase().includes(needle);
		  };
		  const rows = [];
		  if (sourceFilter !== "reminder") {
		    for (const task of tasks) {
		      if (statusFilter === "enabled" && !task.enabled) continue;
		      if (statusFilter === "paused" && task.enabled) continue;
		      if (!matches(task.name, task.prompt)) continue;
		      rows.push({ kind: "auto", key: `auto:${task.id}`, task, nextAt: task.enabled ? task.nextRunAt : null });
		    }
		  }
		  if (sourceFilter !== "auto") {
		    for (const reminder of reminders) {
		      const active = reminder.status === "active";
		      if (statusFilter === "enabled" && !active) continue;
		      if (statusFilter === "paused" && active) continue;
		      if (!matches(reminder.title, reminder.prompt)) continue;
		      rows.push({
		        kind: "reminder",
		        key: reminder.key,
		        reminder,
		        nextAt: active && reminder.scheduledAt !== "" ? reminder.scheduledAt : null
		      });
		    }
		  }
		  rows.sort((left, right) => {
		    if (left.nextAt === null && right.nextAt === null) return left.key.localeCompare(right.key);
		    if (left.nextAt === null) return 1;
		    if (right.nextAt === null) return -1;
		    return left.nextAt.localeCompare(right.nextAt);
		  });
		  const act = async (request, success) => {
		    setBusy(true);
		    const result = await call(request);
		    setBusy(false);
		    if (!result.ok) {
		      setNotice(apiNotice(result));
		      return false;
		    }
		    if (success !== void 0) setNotice(success);
		    return true;
		  };
		  const startNew = (templateId) => {
		    const template = (snapshot?.templates ?? []).find((entry) => entry.id === templateId) ?? null;
		    setEditing(draftTask(template, zone, t));
		    setTemplatePicker(false);
		  };
		  const bulk = async (action) => {
		    const count = selected.length;
		    setBusy(true);
		    const succeeded = await act(
		      { op: "task.bulk", ids: selected, action },
		      { key: pluralKey(locale, `toast.bulk${action === "enable" ? "Enabled" : action === "pause" ? "Paused" : "Deleted"}`, count), params: { count } }
		    );
		    setBusy(false);
		    if (succeeded) setSelected([]);
		    if (succeeded && action === "delete") setConfirmBulk(false);
		  };
		  if (mismatch !== null) {
		    return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(CompatPanel, { found: mismatch.found, expected: PROTOCOL, pluginVersion: mismatch.pluginVersion });
		  }
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { height: "100%", overflow: "auto", background: C.base, color: C.label }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { maxWidth: 1040, margin: "0 auto", padding: "28px 28px 80px" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 6, flexWrap: "wrap" }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { flex: 1, minWidth: 220 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h1", { style: { font: "inherit", fontSize: 20, fontWeight: 600, margin: 0 }, children: t("app.title") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 12, color: C.label2, marginTop: 4 }, children: [
		            t("app.subtitle", { zone }),
		            snapshot === null ? ` \xB7 ${t("app.connecting")}` : ""
		          ] })
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("ghost"), onClick: () => setTemplatePicker(true), disabled: busy, children: t("action.newFromTemplate") }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("primary"), onClick: () => startNew("blank"), disabled: busy, children: t("action.newTask") })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(BootStrip, { boot: snapshot?.boot, onResumed: reload }),
		      error !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { ...card, marginTop: 14, borderColor: C.danger, color: C.error, fontSize: 12 }, role: "alert", children: error.code === "network" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { children: t("error.network", { message: error.message }) }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { children: t("error.stateFailed") }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { color: C.label2, marginTop: 4 }, children: error.message })
		      ] }) }) : null,
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("nav", { style: { display: "flex", gap: 18, borderBottom: `1px solid ${C.borderSoft}`, margin: "16px 0 18px" }, children: ["tasks", "flows", "runs"].map((key) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "button",
		        {
		          onClick: () => setTab(key),
		          "aria-current": tab === key ? "page" : void 0,
		          style: {
		            font: "inherit",
		            fontSize: 13,
		            background: "transparent",
		            border: "none",
		            borderBottom: `2px solid ${tab === key ? C.brand : "transparent"}`,
		            color: tab === key ? C.label : C.label2,
		            padding: "6px 2px 8px",
		            cursor: "pointer",
		            fontWeight: tab === key ? 600 : 400
		          },
		          children: [
		            key === "tasks" ? t("nav.tasks") : key === "flows" ? t("nav.flows") : t("nav.runs"),
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { marginLeft: 6, fontSize: 11, color: C.caption }, children: key === "tasks" ? counts.all : key === "flows" ? (snapshot?.flows ?? []).length : runs.length })
		          ]
		        },
		        key
		      )) }),
		      tab === "tasks" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
		        reminderError !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "div",
		          {
		            style: {
		              ...card,
		              borderColor: C.warn,
		              color: C.warn,
		              fontSize: 12,
		              marginBottom: 12,
		              display: "flex",
		              alignItems: "center",
		              gap: 10,
		              flexWrap: "wrap"
		            },
		            role: "alert",
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { flex: 1, minWidth: 200 }, children: reminderBannerText(
		                reminderError,
		                snapshot?.reminderErrorCode ?? null,
		                snapshot?.reminderErrorDetail ?? null,
		                t
		              ) }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => reload(), children: t("action.retry") })
		            ]
		          }
		        ) : null,
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 12, color: C.caption }, children: t("filter.source") }),
		          [
		            ["all", t("filter.sourceAll"), counts.all],
		            ["auto", t("filter.sourceAuto"), counts.auto],
		            ["reminder", t("filter.sourceReminder"), counts.reminder]
		          ].map(([key, label, count]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		            "button",
		            {
		              onClick: () => setSourceFilter(key),
		              "aria-pressed": sourceFilter === key,
		              style: { ...buttonStyle2(sourceFilter === key ? "primary" : "ghost"), borderRadius: 999 },
		              children: [
		                label,
		                " ",
		                count
		              ]
		            },
		            key
		          )),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { flex: 1 } })
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 12, color: C.caption }, children: t("filter.status") }),
		          [
		            ["all", t("filter.statusAll"), counts.all],
		            ["enabled", t("filter.statusRunning"), counts.enabled],
		            ["paused", t("filter.statusPaused"), counts.paused]
		          ].map(([key, label, count]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		            "button",
		            {
		              onClick: () => setStatusFilter(key),
		              "aria-pressed": statusFilter === key,
		              style: { ...buttonStyle2(statusFilter === key ? "primary" : "ghost"), borderRadius: 999 },
		              children: [
		                label,
		                " ",
		                count
		              ]
		            },
		            key
		          )),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { flex: 1 } }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "input",
		            {
		              value: query,
		              onChange: (event) => setQuery(event.target.value),
		              placeholder: t("filter.searchPlaceholder"),
		              "aria-label": t("filter.searchPlaceholder"),
		              style: { ...inputStyle, width: 240, maxWidth: "100%" }
		            }
		          )
		        ] }),
		        selected.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "div",
		          {
		            style: {
		              ...card,
		              display: "flex",
		              gap: 8,
		              alignItems: "center",
		              marginBottom: 12,
		              padding: "8px 12px",
		              background: C.layer2,
		              flexWrap: "wrap"
		            },
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { style: { fontSize: 12, color: C.label2 }, children: [
		                tp("list.selected", selected.length),
		                busy ? ` \xB7 ${t("list.processing")}` : ""
		              ] }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { flex: 1 } }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), disabled: busy, onClick: () => void bulk("enable"), children: t("list.bulkEnable") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), disabled: busy, onClick: () => void bulk("pause"), children: t("list.bulkPause") }),
		              confirmBulk ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
		                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 12, color: C.error }, children: tp("list.bulkDeleteConfirm", selected.length) }),
		                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), disabled: busy, onClick: () => void bulk("delete"), children: busy ? t("list.bulkDeleting") : t("list.bulkConfirmDelete") }),
		                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), disabled: busy, onClick: () => setConfirmBulk(false), children: t("action.cancel") })
		              ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), disabled: busy, onClick: () => setConfirmBulk(true), children: t("list.bulkDelete") })
		            ]
		          }
		        ) : null,
		        rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { ...card, textAlign: "center", padding: "44px 20px", color: C.label2 }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 13, marginBottom: 6 }, children: counts.all === 0 ? t("list.emptyNoTasks") : t("list.emptyNoMatch") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.caption }, children: t("list.emptyHint") })
		        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: rows.map(
		          (row) => row.kind === "auto" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            TaskCard,
		            {
		              task: row.task,
		              zone,
		              busy,
		              checked: selected.includes(row.task.id),
		              onCheck: (checked) => setSelected(
		                (current) => checked ? [...current, row.task.id] : current.filter((id) => id !== row.task.id)
		              ),
		              onToggle: () => void act({ op: "task.enabled", id: row.task.id, enabled: !row.task.enabled }),
		              onRun: () => void act({ op: "run.now", id: row.task.id }, { key: "toast.queued" }),
		              onEdit: () => setEditing(row.task),
		              onDuplicate: () => void act(
		                { op: "task.duplicate", id: row.task.id, suffix: copySuffix(locale) },
		                { key: "toast.duplicated" }
		              ),
		              onDelete: () => void act({ op: "task.delete", id: row.task.id }, { key: "toast.deleted" }),
		              onOpenRuns: () => {
		                setTab("runs");
		                setQuery("");
		                setRunTaskId(row.task.id);
		              }
		            },
		            row.key
		          ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            ReminderCard,
		            {
		              reminder: row.reminder,
		              zone,
		              busy,
		              checked: pickedReminders.includes(row.reminder.id),
		              onCheck: (checked) => setPickedReminders(
		                (current) => checked ? [...current, row.reminder.id] : current.filter((id) => id !== row.reminder.id)
		              ),
		              onOpen: () => setReminderDetail(row.reminder),
		              onOpenSession: (sessionId) => openSession(sessionId),
		              onDelete: async () => {
		                const result = await call({
		                  op: "reminder.delete",
		                  id: row.reminder.id,
		                  sessionId: row.reminder.sessionId
		                });
		                setNotice(result.ok ? { key: "toast.reminderDeleted" } : apiNotice(result));
		                if (result.ok) {
		                  setPickedReminders((current) => current.filter((id) => id !== row.reminder.id));
		                  reload();
		                }
		              }
		            },
		            row.key
		          )
		        ) }),
		        pickedReminders.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "div",
		          {
		            style: {
		              ...card,
		              marginTop: 12,
		              background: C.layer2,
		              display: "flex",
		              gap: 10,
		              alignItems: "center",
		              flexWrap: "wrap"
		            },
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 12, color: C.label2, flex: 1, minWidth: 220 }, children: tp("reminder.selection", pickedReminders.length) }),
		              confirmReminderBulk ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
		                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 12, color: C.error }, children: tp("reminder.bulkDeleteConfirm", pickedReminders.length) }),
		                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		                  "button",
		                  {
		                    style: buttonStyle2("danger"),
		                    disabled: busy,
		                    onClick: async () => {
		                      setBusy(true);
		                      setConfirmReminderBulk(false);
		                      const done = [];
		                      const failed = [];
		                      const results = await Promise.allSettled(
		                        pickedReminders.map(async (id) => {
		                          const row = reminders.find((entry) => entry.id === id);
		                          if (row === void 0) return { ok: false, label: t("toast.reminderGone", { id }) };
		                          const result = await call({ op: "reminder.delete", id: row.id, sessionId: row.sessionId });
		                          return { ok: result.ok, label: reminderTitle(row, t), code: result.ok ? null : result.code };
		                        })
		                      );
		                      for (const outcome of results) {
		                        if (outcome.status === "fulfilled" && outcome.value.ok) done.push(outcome.value.label);
		                        else {
		                          const label = outcome.status === "fulfilled" ? outcome.value.label : "?";
		                          const code = outcome.status === "fulfilled" ? outcome.value.code ?? "" : "";
		                          failed.push(`${label}${t("list.detailSeparator")}${code || t("error.unknown")}`);
		                        }
		                      }
		                      setBusy(false);
		                      setPickedReminders([]);
		                      reload();
		                      setNotice(
		                        failed.length === 0 ? { key: pluralKey(locale, "toast.remindersDeleted", done.length), params: { count: done.length } } : {
		                          key: "toast.remindersPartial",
		                          params: { done: done.length, failed: failed.length, detail: joinList(failed, locale) }
		                        }
		                      );
		                    },
		                    children: busy ? t("list.bulkDeleting") : t("list.bulkConfirmDelete")
		                  }
		                ),
		                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), disabled: busy, onClick: () => setConfirmReminderBulk(false), children: t("action.cancel") })
		              ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), disabled: busy, onClick: () => setConfirmReminderBulk(true), children: t("reminder.bulkDelete", { count: pickedReminders.length }) }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), disabled: busy, onClick: () => setPickedReminders([]), children: t("action.clearSelection") })
		            ]
		          }
		        ) : null
		      ] }) : tab === "flows" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		        FlowsPanel,
		        {
		          snapshot,
		          zone,
		          busy,
		          setBusy,
		          onNotify: (next) => setNotice(next),
		          focusRun: focusFlowRun,
		          onFocusRun: setFocusFlowRun
		        }
		      ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		        RunsView,
		        {
		          runs,
		          tasks,
		          zone,
		          taskId: runTaskId,
		          onTaskId: setRunTaskId,
		          onDetail: (run) => setDetailRun(run),
		          onRetry: (run) => void act({ op: "run.retry", runId: run.id }, { key: "toast.retried" }),
		          onCancel: (run) => void act({ op: "run.cancel", runId: run.id }, { key: "toast.stopRequested" }),
		          onClear: () => void act({ op: "runs.clear" }, { key: "toast.runsCleared" })
		        }
		      )
		    ] }),
		    templatePicker ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Modal, { title: t("template.pickerTitle"), onClose: () => setTemplatePicker(false), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.caption, lineHeight: 1.5 }, children: t("template.note") }),
		      (snapshot?.templates ?? []).map((template) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "button",
		        {
		          onClick: () => startNew(template.id),
		          style: { ...card, textAlign: "left", cursor: "pointer", background: C.layer2, border: `1px solid ${C.border}` },
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 13, fontWeight: 600, marginBottom: 4 }, children: templateName(template, t) }),
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.label2, lineHeight: 1.5 }, children: templateDescription(template, t) }),
		            template.task.prompt.trim() === "" ? null : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { marginTop: 8 }, children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.caption, marginBottom: 4 }, children: t("template.command") }),
		              (() => {
		                const prompt = template.task.prompt.trim();
		                const shown = prompt.length > 160 ? `${prompt.slice(0, 160)}\u2026` : prompt;
		                return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		                  "pre",
		                  {
		                    style: {
		                      margin: 0,
		                      fontFamily: "var(--ds-font-family-code, monospace)",
		                      fontSize: 11,
		                      lineHeight: 1.5,
		                      color: C.label2,
		                      background: "var(--dsw-alias-markdown-code-block)",
		                      borderRadius: 6,
		                      padding: "6px 8px",
		                      whiteSpace: "pre-wrap",
		                      maxHeight: 96,
		                      overflow: "auto"
		                    },
		                    children: shown
		                  }
		                );
		              })()
		            ] })
		          ]
		        },
		        template.id
		      ))
		    ] }) }) : null,
		    editing !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      TaskForm,
		      {
		        task: editing,
		        snapshot,
		        uiWorkspace: props.uiWorkspace,
		        onReload: reload,
		        onClose: () => setEditing(null),
		        onSaved: (saved, savedNotice) => {
		          setEditing(null);
		          setNotice(
		            savedNotice ?? {
		              key: "toast.savedTaskNext",
		              params: { name: saved.name },
		              at: saved.nextRunAt,
		              atZone: saved.timeZone
		            }
		          );
		        }
		      }
		    ) : null,
		    detailRun !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      RunDetail,
		      {
		        run: detailRun,
		        zone,
		        onClose: () => setDetailRun(null),
		        onOpenSession: openSession,
		        onOpenFlowRun: (flowRunId) => {
		          const open = (found2) => {
		            if (found2 === void 0) return;
		            setDetailRun(null);
		            setTab("flows");
		            setFocusFlowRun(found2);
		          };
		          const found = (snapshot?.flowRuns ?? []).find((row) => row.id === flowRunId);
		          if (found !== void 0) {
		            open(found);
		            return;
		          }
		          void call({ op: "flowrun.detail", flowRunId }).then((result) => {
		            open(result.ok ? result.value : void 0);
		          });
		        }
		      }
		    ) : null,
		    reminderDetail === null ? null : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      ReminderDetail,
		      {
		        reminder: reminderDetail,
		        zone,
		        onClose: () => setReminderDetail(null),
		        onToast: (next) => setNotice(next),
		        onChanged: () => reload()
		      }
		    ),
		    notice !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      "div",
		      {
		        role: "status",
		        "aria-live": "polite",
		        style: {
		          position: "fixed",
		          left: "50%",
		          bottom: 28,
		          transform: "translateX(-50%)",
		          maxWidth: "min(720px, calc(100vw - 48px))",
		          background: "var(--dsw-alias-toast-bg)",
		          color: "var(--dsw-alias-toast-label)",
		          fontSize: 12,
		          padding: "8px 16px",
		          borderRadius: 999,
		          zIndex: 60,
		          boxShadow: "0 6px 24px rgba(0,0,0,.18)"
		        },
		        children: noticeText(notice, i18n)
		      }
		    ) : null
		  ] });
		}
		function reminderTitle(row, t) {
		  return row.titleMissing || row.title === "" ? t("reminder.unnamed") : row.title;
		}
		function modelLabel(task, t) {
		  if (task.model === null) return t("card.modelDefault");
		  const effort = task.reasoningEffort === null ? "" : ` \xB7 ${task.reasoningEffort}`;
		  return t("card.model", { model: `${task.model.provider}/${task.model.model}${effort}` });
		}
		function workspaceLabel(task, t) {
		  if (task.workspaceId !== null) return task.workspace ?? t("card.workspace", { id: task.workspaceId });
		  if (task.workspace !== null && task.workspace.trim() !== "") {
		    return t("card.workspaceUnregistered", { path: task.workspace });
		  }
		  return t("card.taskDir");
		}
		function permissionLabel(task, t) {
		  if (task.permissionPreset !== null) return presetName(task.permissionPreset, t);
		  return t("preset.legacy", { sandbox: task.permission.sandbox, approval: task.permission.approval });
		}
		function TaskCard(props) {
		  const { t, when, locale } = useI18n();
		  const { task } = props;
		  const [confirming, setConfirming] = React4.useState(false);
		  const next = task.nextRunAt === null ? null : Date.parse(task.nextRunAt);
		  const overdue = next !== null && next < Date.now();
		  const issues = task.legacyIssueDetails ?? [];
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { ...card, opacity: task.enabled ? 1 : 0.72 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "flex-start", gap: 10 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		        "input",
		        {
		          type: "checkbox",
		          checked: props.checked,
		          onChange: (event) => props.onCheck(event.target.checked),
		          "aria-label": task.name,
		          style: { marginTop: 4, accentColor: C.brand }
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 14, fontWeight: 600 }, children: task.name }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "span",
		            {
		              style: {
		                fontSize: 11,
		                color: task.enabled ? C.success : C.label3,
		                background: task.enabled ? C.successSoft : C.layer2,
		                borderRadius: 999,
		                padding: "0 8px",
		                lineHeight: "18px"
		              },
		              children: task.enabled ? t("card.enabled") : t("card.paused")
		            }
		          ),
		          task.sessionMode === "persistent" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.label2, border: `1px solid ${C.border}`, borderRadius: 999, padding: "0 8px", lineHeight: "18px" }, children: sessionModeLabel("persistent", t) }) : null,
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.caption }, children: modelLabel(task, t) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.caption }, children: permissionLabel(task, t) })
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 12, color: C.label2, marginTop: 6, display: "flex", gap: 14, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("card.rule", { rule: describeScheduleText(task.schedule, task.timeZone, { locale, t }) }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("card.next", {
		            value: task.enabled ? `${when(task.nextRunAt, task.timeZone)} (${task.timeZone})` : t("card.validityPaused")
		          }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("card.folder", { value: workspaceLabel(task, t) }) })
		        ] }),
		        task.legacyIssues.length === 0 && issues.length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.warn, marginTop: 4, lineHeight: 1.6 }, children: t("card.needsConfirm", {
		          issues: issues.length > 0 ? issues.map((issue) => describeLegacyIssue(issue, t)).join(t("list.joinSeparator")) : task.legacyIssues.join(t("list.joinSeparator"))
		        }) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 12, color: C.caption, marginTop: 4, display: "flex", gap: 14, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("card.missedPolicy", { value: task.missedPolicy === "catchup" ? t("form.catchup") : t("form.skip") }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("card.timeout", { minutes: task.timeoutMinutes }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("card.retries", { count: task.maxRetries }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("card.validity", {
		            value: task.startAt === null && task.endAt === null ? t("card.validityForever") : `${when(task.startAt, task.timeZone)} \u2192 ${when(task.endAt, task.timeZone)}`
		          }) })
		        ] }),
		        task.lastError !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.error, marginTop: 6, background: C.warnSoft, borderRadius: 6, padding: "4px 8px" }, children: t("card.lastError", { message: task.lastError.message }) }) : null,
		        overdue && task.enabled ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.warn, marginTop: 6 }, children: t("card.overdue") }) : null
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Switch, { on: task.enabled, onToggle: props.onToggle }) })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, marginTop: 12, paddingLeft: 26, flexWrap: "wrap" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("primary"), onClick: props.onRun, disabled: props.busy, children: t("action.runNow") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: props.onEdit, disabled: props.busy, children: t("action.edit") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: props.onDuplicate, disabled: props.busy, children: t("action.duplicate") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: props.onOpenRuns, children: t("action.viewRuns") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { flex: 1 } }),
		      confirming ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 12, color: C.label2, alignSelf: "center" }, children: t("card.deleteConfirm") }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), onClick: props.onDelete, children: t("action.confirmDelete") }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => setConfirming(false), children: t("action.cancel") })
		      ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), onClick: () => setConfirming(true), children: t("action.delete") })
		    ] })
		  ] });
		}
		var RUN_STATUSES = ["queued", "running", "waiting-approval", "succeeded", "failed", "cancelled", "timeout"];
		var RUN_TRIGGERS = ["schedule", "catchup", "manual", "retry"];
		function RunsView(props) {
		  const { t, when, duration } = useI18n();
		  const [status, setStatus] = React4.useState("all");
		  const [trigger, setTrigger] = React4.useState("all");
		  const taskId = props.taskId;
		  const filtered = props.runs.filter((run) => {
		    if (status !== "all" && run.status !== status) return false;
		    if (trigger !== "all" && run.trigger !== trigger) return false;
		    if (taskId !== "all" && run.taskId !== taskId) return false;
		    return true;
		  });
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "select",
		        {
		          style: inputStyle,
		          value: status,
		          "aria-label": t("run.field.status"),
		          onChange: (event) => setStatus(event.target.value),
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "all", children: t("filter.allStatuses") }),
		            RUN_STATUSES.map((key) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: key, children: statusLabel(key, t) }, key))
		          ]
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "select",
		        {
		          style: inputStyle,
		          value: trigger,
		          "aria-label": t("run.field.trigger"),
		          onChange: (event) => setTrigger(event.target.value),
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "all", children: t("filter.allTriggers") }),
		            RUN_TRIGGERS.map((key) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: key, children: triggerLabel(key, t) }, key))
		          ]
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "select",
		        {
		          style: inputStyle,
		          value: taskId,
		          "aria-label": t("filter.allTasks"),
		          onChange: (event) => props.onTaskId(event.target.value),
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "all", children: t("filter.allTasks") }),
		            props.tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: task.id, children: task.name }, task.id))
		          ]
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { flex: 1 } }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: props.onClear, children: t("action.clearFinished") })
		    ] }),
		    filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { ...card, textAlign: "center", padding: "40px 20px", color: C.label2, fontSize: 13 }, children: t("runs.empty") }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: filtered.map((run) => {
		      const error = describeRunError(run.error, t);
		      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { ...card, padding: "10px 14px" }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StatusBadge, { status: run.status }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 13, fontWeight: 500 }, children: run.taskName }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.caption, border: `1px solid ${C.border}`, borderRadius: 999, padding: "0 7px", lineHeight: "17px" }, children: triggerLabel(run.trigger, t) }),
		          run.attempt > 1 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.caption }, children: t("runs.attempt", { attempt: run.attempt }) }) : null,
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { flex: 1 } }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.label2 }, children: when(run.startedAt ?? run.createdAt, props.zone) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.caption }, children: duration(run.durationMs) }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => props.onDetail(run), children: t("action.details") }),
		          run.status === "running" || run.status === "queued" || run.status === "waiting-approval" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), onClick: () => props.onCancel(run), children: t("action.stop") }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => props.onRetry(run), children: t("action.rerun") })
		        ] }),
		        error.text === "" ? null : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.error, marginTop: 6 }, children: error.text }),
		        (run.artifacts ?? []).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 11, color: C.label2, marginTop: 6 }, children: [
		          t("runs.artifacts", {
		            count: (run.artifacts ?? []).length,
		            names: (run.artifacts ?? []).slice(0, 2).map((item) => item.path.split("/").pop()).join(", ")
		          }),
		          (run.artifacts ?? []).length > 2 ? t("runs.artifactsMore") : ""
		        ] }) : null
		      ] }, run.id);
		    }) })
		  ] });
		}
		function draftTask(template, zone, t) {
		  const base = template === null ? {} : template.task;
		  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
		  return {
		    id: "",
		    name: base.name ?? draftTaskName(template, t),
		    prompt: base.prompt ?? "",
		    attachments: [],
		    model: base.model ?? null,
		    reasoningEffort: base.reasoningEffort ?? null,
		    workspace: base.workspace ?? null,
		    sessionMode: base.sessionMode ?? "independent",
		    sessionId: null,
		    sessionModelKey: null,
		    permission: base.permission ?? { approval: "never", sandbox: "workspace-write" },
		    permissionPreset: base.permissionPreset ?? null,
		    permissionSource: base.permissionSource ?? "legacy",
		    modelSource: base.modelSource ?? "default",
		    workspaceId: base.workspaceId ?? null,
		    workspaceSource: base.workspaceSource ?? "task-dir",
		    legacyIssues: [],
		    schedule: base.schedule ?? { kind: "daily", time: "09:00" },
		    timeZone: base.timeZone ?? zone,
		    startAt: null,
		    endAt: null,
		    missedPolicy: base.missedPolicy ?? "catchup",
		    enabled: true,
		    maxRetries: base.maxRetries ?? 1,
		    timeoutMinutes: base.timeoutMinutes ?? 20,
		    createdAt: nowIso,
		    updatedAt: nowIso,
		    nextRunAt: null,
		    lastRunAt: null,
		    lastRunStatus: null,
		    lastError: null,
		    templateId: template?.id ?? null
		  };
		}
		function TaskForm(props) {
		  const i18n = useI18n();
		  const { t, weekday } = i18n;
		  const [draft, setDraft] = React4.useState(() => structuredClone(props.task));
		  const [error, setError] = React4.useState(null);
		  const [saving, setSaving] = React4.useState(false);
		  const [zones, setZones] = React4.useState([]);
		  const models = props.snapshot?.models ?? [];
		  const selectedEntry = draft.model === null ? null : models.find((entry) => entry.provider === draft.model?.provider && entry.model === draft.model?.model) ?? null;
		  const reasoningOptions = selectedEntry?.reasoning?.efforts ?? [];
		  const [pendingFull, setPendingFull] = React4.useState(false);
		  const workspaces = props.snapshot?.workspaces ?? [];
		  const permissions = props.snapshot?.permissions ?? [];
		  const workspaceKind = draft.workspaceId !== null ? "workspace" : draft.workspace !== null && draft.workspace.trim() !== "" ? "custom" : "task-dir";
		  const workspacePathHint = draft.workspaceId !== null ? workspaces.find((entry) => entry.id === draft.workspaceId)?.path ?? draft.workspace : draft.workspace;
		  const permissionHint = draft.permissionPreset === null ? null : presetLabelValue(permissions, draft.permissionPreset, t);
		  const permissionError = draft.permissionPreset !== null && permissions.length > 0 && permissionHint === draft.permissionPreset ? t("preset.unknown") : null;
		  const patch = (next) => setDraft((current) => ({ ...current, ...next }));
		  const patchSchedule = (next) => setDraft((current) => ({ ...current, schedule: { ...current.schedule, ...next } }));
		  const pickFolder = async () => {
		    setError(null);
		    try {
		      const ui = props.uiWorkspace;
		      if (ui === void 0 || typeof ui.pickDirectory !== "function") throw new Error(t("form.noPicker"));
		      const picked = await ui.pickDirectory();
		      const path = typeof picked === "string" ? picked : typeof picked?.path === "string" ? String(picked.path) : "";
		      if (path.trim() === "") throw new Error(t("form.noPath"));
		      const created = await call({ op: "workspace.create", path: path.trim() });
		      if (!created.ok) throw new Error(created.message);
		      patch({ workspaceId: created.value.workspaceId, workspace: created.value.path });
		      props.onReload?.();
		    } catch (caught) {
		      setError({ raw: caught.message });
		    }
		  };
		  React4.useEffect(() => {
		    void call({ op: "timezones" }).then((result) => {
		      if (result.ok) setZones(result.value);
		    });
		  }, []);
		  const save = async () => {
		    setSaving(true);
		    const result = await call({ op: "task.save", task: draft });
		    setSaving(false);
		    if (!result.ok) {
		      setError(apiNotice(result));
		      return;
		    }
		    props.onSaved(result.value);
		  };
		  const runLater = async () => {
		    setSaving(true);
		    setError(null);
		    const saved = await call({ op: "task.save", task: draft });
		    if (!saved.ok) {
		      setSaving(false);
		      setError({ key: "form.saveFailed", params: { message: saved.message }, raw: saved.message });
		      return;
		    }
		    const started = await call({ op: "run.now", id: saved.value.id });
		    setSaving(false);
		    if (!started.ok) {
		      setError({
		        key: "form.startedFail",
		        params: { name: saved.value.name, message: started.message },
		        raw: started.message
		      });
		      return;
		    }
		    props.onSaved(saved.value, {
		      key: "toast.savedAndStarted",
		      params: { run: started.value.id, status: statusLabel(started.value.status, t) },
		      raw: started.value.id
		    });
		  };
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Modal, { title: props.task.id === "" ? t("form.newTitle") : t("form.editTitle"), onClose: props.onClose, wide: true, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 14 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.name"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      "input",
		      {
		        style: { ...inputStyle, width: "100%" },
		        value: draft.name,
		        onChange: (event) => patch({ name: event.target.value }),
		        placeholder: t("form.namePlaceholder")
		      }
		    ) }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.prompt"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      "textarea",
		      {
		        style: { ...inputStyle, width: "100%", minHeight: 120, resize: "vertical", lineHeight: 1.6 },
		        value: draft.prompt,
		        onChange: (event) => patch({ prompt: event.target.value }),
		        placeholder: t("form.promptPlaceholder")
		      }
		    ) }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.model"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "select",
		        {
		          style: { ...inputStyle, width: "100%" },
		          value: draft.model === null ? "" : `${draft.model.provider}/${draft.model.model}`,
		          onChange: (event) => {
		            const value = event.target.value;
		            if (value === "") {
		              patch({ model: null });
		              return;
		            }
		            const [provider, ...rest] = value.split("/");
		            patch({ model: { provider: provider ?? "", model: rest.join("/") } });
		          },
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: t("form.modelDefault") }),
		            models.map((entry) => {
		              const value = `${entry.provider}/${entry.model}`;
		              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("option", { value, children: [
		                entry.provider,
		                " \xB7 ",
		                entry.label
		              ] }, value);
		            })
		          ]
		        }
		      ) }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Row, { label: t("form.workspace"), children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "select",
		          {
		            style: { ...inputStyle, width: "100%" },
		            value: workspaceKind === "workspace" ? `ws:${draft.workspaceId ?? ""}` : workspaceKind === "custom" ? "custom" : "task-dir",
		            onChange: (event) => {
		              const value = event.target.value;
		              if (value === "task-dir") {
		                patch({ workspaceId: null, workspace: null });
		                return;
		              }
		              if (value === "custom") {
		                patch({ workspaceId: null, workspace: draft.workspace ?? "" });
		                return;
		              }
		              const id = value.slice(3);
		              const entry = workspaces.find((candidate) => candidate.id === id);
		              patch({ workspaceId: id, workspace: entry?.path ?? draft.workspace });
		            },
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "task-dir", children: t("form.workspaceTaskDir") }),
		              workspaces.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("option", { value: `ws:${entry.id}`, children: [
		                entry.title,
		                " \u2014 ",
		                entry.path
		              ] }, entry.id)),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "custom", children: t("form.workspaceCustom") })
		            ]
		          }
		        ),
		        workspaceKind === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "input",
		            {
		              style: { ...inputStyle, flex: 1, minWidth: 160 },
		              value: draft.workspace ?? "",
		              onChange: (event) => patch({ workspace: event.target.value.trim() === "" ? null : event.target.value, workspaceId: null }),
		              placeholder: t("form.workspacePathPlaceholder")
		            }
		          ),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => void pickFolder(), children: t("action.pickFolder") })
		        ] }) : null,
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 11, color: C.caption, lineHeight: 1.5 }, children: [
		          workspaceKind === "workspace" ? t("form.workspaceHintWorkspace") : workspaceKind === "custom" ? t("form.workspaceHintCustom") : t("form.workspaceHintTaskDir"),
		          workspacePathHint === null ? "" : t("form.workspaceCurrent", { path: workspacePathHint })
		        ] })
		      ] })
		    ] }),
		    reasoningOptions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.reasoning", { model: selectedEntry?.label ?? "" }), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		      "select",
		      {
		        style: { ...inputStyle, width: "100%" },
		        value: draft.reasoningEffort ?? "",
		        onChange: (event) => patch({ reasoningEffort: event.target.value === "" ? null : event.target.value }),
		        children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: t("form.reasoningDefault") }),
		          reasoningOptions.map((effort) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("option", { value: effort.id, title: effort.description ?? "", children: [
		            effort.name,
		            selectedEntry?.reasoning?.defaultEffort === effort.id ? t("form.reasoningSuffix") : ""
		          ] }, effort.id))
		        ]
		      }
		    ) }) : null,
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.sessionMode"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "select",
		        {
		          style: { ...inputStyle, width: "100%" },
		          value: draft.sessionMode,
		          onChange: (event) => patch({ sessionMode: event.target.value }),
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "independent", children: t("session.independentCreate") }),
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "persistent", children: t("session.persistentReuse") })
		          ]
		        }
		      ) }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Row, { label: t("form.timeZone"), children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		          "input",
		          {
		            style: { ...inputStyle, width: "100%" },
		            list: "dsh-task-center-timezones",
		            value: draft.timeZone,
		            onChange: (event) => patch({ timeZone: event.target.value })
		          }
		        ),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("datalist", { id: "dsh-task-center-timezones", children: zones.map((zone) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: zone }, zone)) })
		      ] })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 8 }, children: t("form.schedule") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.repeat"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "select",
		          {
		            style: { ...inputStyle, width: "100%" },
		            value: draft.schedule.kind,
		            onChange: (event) => patchSchedule({ kind: event.target.value }),
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "once", children: t("reminder.typeAt") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "interval", children: t("reminder.typeEvery") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "daily", children: t("reminder.typeDaily") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "weekly", children: t("reminder.typeWeekly") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "cron", children: t("reminder.cronExpr") })
		            ]
		          }
		        ) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Row, { label: t("form.timeOrExpr"), children: [
		          draft.schedule.kind === "once" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "input",
		            {
		              type: "datetime-local",
		              style: { ...inputStyle, width: "100%" },
		              value: toZoneInput(draft.schedule.at ?? null, draft.timeZone),
		              onChange: (event) => patchSchedule({ at: fromZoneInput(event.target.value, draft.timeZone) })
		            }
		          ) : null,
		          draft.schedule.kind === "interval" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "input",
		            {
		              type: "number",
		              min: 1,
		              style: { ...inputStyle, width: "100%" },
		              value: draft.schedule.everyMinutes ?? 60,
		              onChange: (event) => patchSchedule({ everyMinutes: Number(event.target.value) }),
		              placeholder: t("form.intervalPlaceholder")
		            }
		          ) : null,
		          draft.schedule.kind === "daily" || draft.schedule.kind === "weekly" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "input",
		            {
		              type: "time",
		              style: { ...inputStyle, width: "100%" },
		              value: draft.schedule.time ?? "09:00",
		              onChange: (event) => patchSchedule({ time: event.target.value })
		            }
		          ) : null,
		          draft.schedule.kind === "cron" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "input",
		            {
		              style: { ...inputStyle, width: "100%" },
		              value: draft.schedule.cron ?? "0 9 * * *",
		              onChange: (event) => patchSchedule({ cron: event.target.value }),
		              placeholder: "0 9 * * *"
		            }
		          ) : null
		        ] })
		      ] }),
		      draft.schedule.kind === "weekly" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.weekdays"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: [1, 2, 3, 4, 5, 6, 7].map((day) => {
		        const active = (draft.schedule.weekdays ?? []).includes(day);
		        return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		          "button",
		          {
		            style: buttonStyle2(active ? "primary" : "ghost"),
		            "aria-pressed": active,
		            onClick: () => {
		              const current = new Set(draft.schedule.weekdays ?? []);
		              if (current.has(day)) current.delete(day);
		              else current.add(day);
		              patchSchedule({ weekdays: [...current].sort((a, b) => a - b) });
		            },
		            children: weekday(day)
		          },
		          day
		        );
		      }) }) }) : null,
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12, marginTop: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.validity"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "select",
		          {
		            style: { ...inputStyle, width: "100%" },
		            value: draft.startAt === null && draft.endAt === null ? "forever" : "window",
		            onChange: (event) => {
		              if (event.target.value === "forever") {
		                patch({ startAt: null, endAt: null });
		                return;
		              }
		              const start = /* @__PURE__ */ new Date();
		              const end = new Date(Date.now() + 30 * 24 * 3600 * 1e3);
		              patch({ startAt: start.toISOString(), endAt: end.toISOString() });
		            },
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "forever", children: t("form.forever") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "window", children: t("form.window") })
		            ]
		          }
		        ) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.missed"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "select",
		          {
		            style: { ...inputStyle, width: "100%" },
		            value: draft.missedPolicy,
		            onChange: (event) => patch({ missedPolicy: event.target.value }),
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "catchup", children: t("form.catchup") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "skip", children: t("form.skip") })
		            ]
		          }
		        ) })
		      ] }),
		      draft.startAt !== null || draft.endAt !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12, marginTop: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.startAt"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		          "input",
		          {
		            type: "datetime-local",
		            style: { ...inputStyle, width: "100%" },
		            value: toZoneInput(draft.startAt, draft.timeZone),
		            onChange: (event) => patch({ startAt: fromZoneInput(event.target.value, draft.timeZone) })
		          }
		        ) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.endAt"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		          "input",
		          {
		            type: "datetime-local",
		            style: { ...inputStyle, width: "100%" },
		            value: toZoneInput(draft.endAt, draft.timeZone),
		            onChange: (event) => patch({ endAt: fromZoneInput(event.target.value, draft.timeZone) })
		          }
		        ) })
		      ] }) : null,
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginTop: 12 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.retries"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		          "input",
		          {
		            type: "number",
		            min: 0,
		            max: 5,
		            style: { ...inputStyle, width: "100%" },
		            value: draft.maxRetries,
		            onChange: (event) => patch({ maxRetries: Number(event.target.value) })
		          }
		        ) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.timeout"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		          "input",
		          {
		            type: "number",
		            min: 1,
		            style: { ...inputStyle, width: "100%" },
		            value: draft.timeoutMinutes,
		            onChange: (event) => patch({ timeoutMinutes: Number(event.target.value) })
		          }
		        ) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.status"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "select",
		          {
		            style: { ...inputStyle, width: "100%" },
		            value: draft.enabled ? "on" : "off",
		            onChange: (event) => patch({ enabled: event.target.value === "on" }),
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "on", children: t("form.enabled") }),
		              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "off", children: t("form.paused") })
		            ]
		          }
		        ) })
		      ] })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 8 }, children: t("form.permissions") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Row, { label: t("form.permissionPreset"), children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		          "select",
		          {
		            style: { ...inputStyle, width: "100%" },
		            value: draft.permissionPreset ?? "",
		            onChange: (event) => {
		              const value = event.target.value;
		              if (value === "") {
		                patch({ permissionPreset: null, permissionSource: "legacy" });
		                return;
		              }
		              if (value === "danger-full-access") {
		                setPendingFull(true);
		                return;
		              }
		              patch({ permissionPreset: value, permissionSource: "preset" });
		            },
		            children: [
		              draft.permissionPreset === null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: t("form.permissionNone") }) : null,
		              permissions.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("option", { value: entry.value, children: [
		                presetLabel(entry, t),
		                entry.description === void 0 ? "" : ` \u2014 ${entry.description}`
		              ] }, entry.value))
		            ]
		          }
		        ),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.caption, lineHeight: 1.5 }, children: t("form.permissionHint", {
		          value: permissionHint === null ? t("preset.legacy", { sandbox: draft.permission.sandbox, approval: draft.permission.approval }) : permissionHint
		        }) }),
		        permissionError === null ? null : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.warn, marginTop: 4 }, children: permissionError }),
		        pendingFull ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { marginTop: 10, border: `1px solid ${C.warn}`, borderRadius: 8, padding: "10px 12px", background: C.warnSoft }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 4 }, children: t("form.fullAccessTitle") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.label2, lineHeight: 1.6, marginBottom: 8 }, children: t("form.fullAccessBody") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		              "button",
		              {
		                style: buttonStyle2("primary"),
		                onClick: () => {
		                  patch({ permissionPreset: "danger-full-access", permissionSource: "preset" });
		                  setPendingFull(false);
		                },
		                children: t("form.fullAccessAccept")
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => setPendingFull(false), children: t("action.cancel") })
		          ] })
		        ] }) : null
		      ] })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("form.attachments"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      "textarea",
		      {
		        style: { ...inputStyle, width: "100%", minHeight: 54, resize: "vertical", lineHeight: 1.5 },
		        value: draft.attachments.join("\n"),
		        onChange: (event) => patch({ attachments: event.target.value.split("\n").map((line) => line.trim()).filter((line) => line.length > 0) }),
		        placeholder: "/Users/you/notes/brand.md"
		      }
		    ) }),
		    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.error }, role: "alert", children: noticeText(error, i18n) }) : null,
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end", paddingTop: 4, flexWrap: "wrap" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: props.onClose, children: t("action.cancel") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => void runLater(), disabled: saving, children: t("action.saveRun") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("primary"), onClick: () => void save(), disabled: saving, children: saving ? t("action.saving") : t("action.save") })
		    ] })
		  ] }) });
		}
		function presetLabelValue(permissions, value, t) {
		  const entry = permissions.find((candidate) => candidate.value === value);
		  return entry === void 0 ? value : presetLabel(entry, t);
		}
		function toZoneInput(iso, timeZone) {
		  if (iso === null) return "";
		  const at = Date.parse(iso);
		  if (!Number.isFinite(at)) return "";
		  const parts = new Intl.DateTimeFormat("en-CA", {
		    timeZone,
		    year: "numeric",
		    month: "2-digit",
		    day: "2-digit",
		    hour: "2-digit",
		    minute: "2-digit",
		    hour12: false
		  }).formatToParts(new Date(at));
		  const pick = (type) => parts.find((part) => part.type === type)?.value ?? "00";
		  const hour = pick("hour") === "24" ? "00" : pick("hour");
		  return `${pick("year")}-${pick("month")}-${pick("day")}T${hour}:${pick("minute")}`;
		}
		function fromZoneInput(value, timeZone) {
		  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim());
		  if (match === null) return null;
		  const [, year, month, day, hour, minute] = match;
		  const guess = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
		  let instant = guess;
		  for (let attempt = 0; attempt < 3; attempt += 1) {
		    const shifted = guess - offsetAt(instant, timeZone);
		    if (shifted === instant) break;
		    instant = shifted;
		  }
		  return Number.isFinite(instant) ? new Date(instant).toISOString() : null;
		}
		function offsetAt(instant, timeZone) {
		  const parts = new Intl.DateTimeFormat("en-CA", {
		    timeZone,
		    year: "numeric",
		    month: "2-digit",
		    day: "2-digit",
		    hour: "2-digit",
		    minute: "2-digit",
		    second: "2-digit",
		    hour12: false
		  }).formatToParts(new Date(instant));
		  const pick = (type) => Number(parts.find((part) => part.type === type)?.value ?? 0);
		  const hour = pick("hour") === 24 ? 0 : pick("hour");
		  const asUtc = Date.UTC(pick("year"), pick("month") - 1, pick("day"), hour, pick("minute"), pick("second"));
		  return asUtc - instant;
		}
		function sourceBadge(source2) {
		  return {
		    fontSize: 11,
		    padding: "1px 7px",
		    borderRadius: 999,
		    background: source2 === "auto" ? C.successSoft : C.layer3,
		    color: source2 === "auto" ? C.success : C.label2,
		    border: `1px solid ${source2 === "auto" ? "transparent" : C.borderSoft}`,
		    whiteSpace: "nowrap"
		  };
		}
		function ReminderCard(props) {
		  const { t, locale, when } = useI18n();
		  const { reminder } = props;
		  const [confirming, setConfirming] = React4.useState(false);
		  const next = reminder.scheduledAt === "" ? null : Date.parse(reminder.scheduledAt);
		  const overdue = reminder.status === "active" && next !== null && next < Date.now();
		  const color = reminder.status === "active" ? C.warn : C.label2;
		  const title = reminderTitle(reminder, t);
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { ...card, background: C.layer1 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "flex-start", gap: 10 }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		        "input",
		        {
		          type: "checkbox",
		          checked: props.checked,
		          onChange: (event) => props.onCheck(event.target.checked),
		          "aria-label": title,
		          style: { marginTop: 4, accentColor: C.brand }
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 14, fontWeight: 600 }, children: title }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: sourceBadge("reminder"), children: t("reminder.badge") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color }, children: reminder.status === "active" ? t("reminder.statusActive") : t("reminder.statusInactive") }),
		          overdue ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 11, color: C.warn }, children: t("reminder.overdue") }) : null
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.label2, marginTop: 6 }, children: t("reminder.rule", { rule: describeReminderText(reminder, props.zone, { locale, t }) }) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.label2, marginTop: 2 }, children: t("reminder.next", {
		          time: reminder.scheduledAt === "" ? "\u2014" : when(reminder.scheduledAt, reminder.timeZone ?? props.zone),
		          zone: reminder.timeZone === null ? "" : ` (${reminder.timeZone})`
		        }) }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 12, color: C.label2, marginTop: 2 }, children: [
		          t("reminder.deliverTo"),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		            "button",
		            {
		              style: {
		                font: "inherit",
		                fontSize: 12,
		                background: "transparent",
		                border: "none",
		                color: C.brand,
		                cursor: reminder.sessionId === "" ? "default" : "pointer",
		                padding: 0
		              },
		              disabled: reminder.sessionId === "",
		              onClick: () => props.onOpenSession(reminder.sessionId),
		              children: reminder.sessionId === "" ? t("reminder.unknownSession") : reminder.sessionId
		            }
		          )
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 11, color: C.caption, marginTop: 4 }, children: t("reminder.note") })
		      ] })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: props.onOpen, disabled: props.busy, children: t("reminder.openHistory") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		        "span",
		        {
		          style: {
		            ...buttonStyle2(),
		            color: C.caption,
		            cursor: "not-allowed",
		            background: "transparent"
		          },
		          title: t("reminder.pauseTitle"),
		          "aria-disabled": "true",
		          children: t("reminder.pauseDisabled")
		        }
		      ),
		      confirming ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 12, color: C.error }, children: t("reminder.deleteConfirm") }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), disabled: props.busy, onClick: props.onDelete, children: t("action.confirmDelete") }),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), disabled: props.busy, onClick: () => setConfirming(false), children: t("action.cancel") })
		      ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("danger"), disabled: props.busy, onClick: () => setConfirming(true), children: t("action.delete") })
		    ] })
		  ] });
		}
		function ReminderDetail(props) {
		  const i18n = useI18n();
		  const { t, when, weekday } = i18n;
		  const { reminder } = props;
		  const [history, setHistory] = React4.useState(null);
		  const [historyError, setHistoryError] = React4.useState(null);
		  const [loading, setLoading] = React4.useState(true);
		  const [title, setTitle] = React4.useState(reminderTitle(reminder, t));
		  const [prompt, setPrompt] = React4.useState(reminder.prompt);
		  const [kind, setKind] = React4.useState(reminder.kind === "after" ? "every" : reminder.kind);
		  const [time, setTime] = React4.useState("09:00");
		  const [zone, setZone] = React4.useState(reminder.timeZone ?? props.zone);
		  const [expression, setExpression] = React4.useState("*/15 9-17 * * 1-5");
		  const [weekdays, setWeekdays] = React4.useState([5]);
		  const [everySeconds, setEverySeconds] = React4.useState(3600);
		  const [saving, setSaving] = React4.useState(false);
		  const [error, setError] = React4.useState(null);
		  const loadHistory = React4.useCallback(async () => {
		    setLoading(true);
		    const result = await call({
		      op: "reminder.history",
		      id: reminder.id,
		      sessionId: reminder.sessionId,
		      limit: 50
		    });
		    setLoading(false);
		    if (result.ok) {
		      setHistory(result.value);
		      setHistoryError(null);
		    } else {
		      setHistoryError(apiNotice(result));
		    }
		  }, [reminder.id, reminder.sessionId]);
		  React4.useEffect(() => {
		    void loadHistory();
		  }, [loadHistory]);
		  const change = () => {
		    const timeZone = zone.trim();
		    switch (kind) {
		      case "daily":
		        return { kind: "daily", daily: { time, time_zone: timeZone } };
		      case "weekly":
		        return { kind: "weekly", weekly: { time, time_zone: timeZone, weekdays } };
		      case "cron":
		        return { kind: "cron", cron: { expression, time_zone: timeZone } };
		      case "every":
		        return { kind: "every", every_seconds: everySeconds };
		      default:
		        return { kind: "at", at: { date: toZoneInput((/* @__PURE__ */ new Date()).toISOString(), timeZone).slice(0, 10), time, time_zone: timeZone } };
		    }
		  };
		  const save = async (withTiming) => {
		    setSaving(true);
		    setError(null);
		    const result = await call({
		      op: "reminder.update",
		      id: reminder.id,
		      sessionId: reminder.sessionId,
		      title,
		      prompt,
		      ...withTiming ? { change: change() } : {}
		    });
		    setSaving(false);
		    if (!result.ok) {
		      setError(apiNotice(result));
		      return;
		    }
		    props.onToast({ key: withTiming ? "reminder.savedWithRule" : "reminder.savedNameContent" });
		    props.onChanged();
		  };
		  const zoneLabel = reminder.timeZone ?? props.zone;
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Modal, { title: t("reminder.detailTitle", { title }), onClose: props.onClose, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { ...card, background: C.layer2, fontSize: 12, color: C.label2 }, children: t("reminder.detailNote") }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Field, { label: t("reminder.name"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { value: title, onChange: (event) => setTitle(event.target.value), style: { ...inputStyle, width: "100%" } }) }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Field, { label: t("reminder.content"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      "textarea",
		      {
		        value: prompt,
		        onChange: (event) => setPrompt(event.target.value),
		        rows: 3,
		        style: { ...inputStyle, resize: "vertical", width: "100%" }
		      }
		    ) }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SectionTitle, { children: t("reminder.triggerRule") }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("reminder.type"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		      "select",
		      {
		        value: kind,
		        onChange: (event) => setKind(event.target.value),
		        style: { ...inputStyle, width: "100%" },
		        children: [
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "daily", children: t("reminder.typeDaily") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "weekly", children: t("reminder.typeWeekly") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "cron", children: t("reminder.typeCron") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "every", children: t("reminder.typeEvery") }),
		          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "at", children: t("reminder.typeAt") })
		        ]
		      }
		    ) }),
		    kind === "every" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("reminder.intervalSeconds"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		      "input",
		      {
		        type: "number",
		        min: 60,
		        value: everySeconds,
		        onChange: (event) => setEverySeconds(Number(event.target.value)),
		        style: { ...inputStyle, width: "100%" }
		      }
		    ) }) : kind === "cron" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("reminder.cronExpr"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { value: expression, onChange: (event) => setExpression(event.target.value), style: { ...inputStyle, width: "100%" } }) }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("reminder.time"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { value: time, onChange: (event) => setTime(event.target.value), style: { ...inputStyle, width: "100%" } }) }),
		    kind === "weekly" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("reminder.weekday"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: [1, 2, 3, 4, 5, 6, 7].map((day) => {
		      const active = weekdays.includes(day);
		      return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
		        "button",
		        {
		          style: buttonStyle2(active ? "primary" : "ghost"),
		          "aria-pressed": active,
		          onClick: () => setWeekdays(
		            (current) => active ? current.filter((value) => value !== day) : [...current, day].sort((a, b) => a - b)
		          ),
		          children: weekday(day)
		        },
		        day
		      );
		    }) }) }) : null,
		    kind !== "every" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Row, { label: t("reminder.timeZone"), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { value: zone, onChange: (event) => setZone(event.target.value), style: { ...inputStyle, width: "100%" } }) }) : null,
		    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.error }, role: "alert", children: noticeText(error, i18n) }) : null,
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2("primary"), disabled: saving, onClick: () => void save(false), children: t("reminder.saveNameContent") }),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), disabled: saving, onClick: () => void save(true), children: t("reminder.saveWithRule") })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SectionTitle, { children: t("reminder.history") }),
		    loading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.label2 }, children: t("reminder.historyLoading") }) : historyError !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 12, color: C.error }, role: "alert", children: [
		      noticeText(historyError, i18n),
		      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: { ...buttonStyle2(), marginLeft: 8 }, onClick: () => void loadHistory(), children: t("action.retry") })
		    ] }) : history === null || history.records.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 12, color: C.label2 }, children: t("reminder.historyEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
		      history.records.map((record) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		        "div",
		        {
		          style: { ...card, background: C.layer2, padding: "8px 10px", fontSize: 12 },
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { color: C.label }, children: t("reminder.delivered", { time: when(record.deliveredAt, zoneLabel) }) }),
		            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { color: C.label2, marginTop: 2 }, children: t("reminder.historyScheduled", {
		              scheduled: when(record.scheduledAt, zoneLabel),
		              message: record.messageId
		            }) }),
		            record.prompt === null ? null : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { color: C.caption, marginTop: 4, whiteSpace: "pre-wrap" }, children: record.prompt })
		          ]
		        },
		        `${record.messageId}-${record.deliveredAt}`
		      )),
		      history.earlierRecordsPruned ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 11, color: C.caption }, children: [
		        t("reminder.historyPruned"),
		        history.retention === null ? "" : t("reminder.historyRetention", { days: history.retention.days, records: history.retention.records })
		      ] }) : null
		    ] })
		  ] }) });
		}
		function LegacyRedirect(props) {
		  const service = localeService;
		  if (service === null) return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(LocaleMissing, {});
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Localized, { slotT: props.t, service, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(LegacyNotice, { selectPanel: props.selectPanel }) });
		}
		function LegacyNotice(props) {
		  const { t } = useI18n();
		  React4.useEffect(() => {
		    props.selectPanel?.(NATIVE_PANEL_ID);
		  }, [props.selectPanel]);
		  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
		    "div",
		    {
		      style: {
		        height: "100%",
		        display: "flex",
		        alignItems: "center",
		        justifyContent: "center",
		        background: C.base,
		        color: C.label2,
		        fontSize: 13,
		        gap: 10,
		        flexWrap: "wrap",
		        padding: 16,
		        textAlign: "center"
		      },
		      children: [
		        t("legacy.redirect"),
		        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { style: buttonStyle2(), onClick: () => props.selectPanel?.(NATIVE_PANEL_ID), children: t("action.open") })
		      ]
		    }
		  );
		}
		function apply(ctx) {
		  localeService = adoptLocale(ctx.locale);
		  if (localeService === null) {
		    console.error(
		      "[dsh-task-center] missing Host locale service (ctx.locale); declare @deepseek-ai/dsh-client-locale in dsh.client.inject"
		    );
		  } else {
		    const service = localeService;
		    const install = () => service.register(NS, { zh: { ...MESSAGES.zh }, en: { ...MESSAGES.en } });
		    if (typeof ctx.effect === "function") ctx.effect(install, "task-center dictionaries");
		    else install();
		  }
		  const get = typeof ctx.get === "function" ? ctx.get.bind(ctx) : () => void 0;
		  const uiWorkspace = get("uiWorkspace", false);
		  const layout = get("layout", false);
		  const selectPanel = (id) => {
		    try {
		      layout?.selectPanel?.(id);
		    } catch {
		    }
		  };
		  ctx.slots.inject(
		    "main",
		    () => ctx.slots.register(
		      { name: "main", key: NATIVE_PANEL_ID, priority: -10, locale: NS, inject: () => ({ uiWorkspace }) },
		      TaskCenterPage
		    )
		  );
		  ctx.slots.inject(
		    "main",
		    () => ctx.slots.register(
		      { name: "main", key: LEGACY_PANEL_ID, locale: NS, inject: () => ({ selectPanel }) },
		      LegacyRedirect
		    )
		  );
		}
		var source = { nativePanel: NATIVE_PANEL_ID };
		var name = "dsh-client-task-center";
		var inject = ["slots", "locale"];

		return module.exports;
	}
});
