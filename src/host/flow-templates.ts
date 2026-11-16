/**
 * Built-in flow templates. Each one demonstrates a different orchestration
 * pattern — sequential hand-off, parallel fan-in, and the evaluator–optimizer
 * review loop — with real prompt text the user can edit in place.
 *
 * They are recipes, not live definitions: `createFromTemplate` in the UI turns
 * one into a draft Flow; nothing here is persisted or scheduled.
 */

import type { FlowTemplate } from '../shared/types.ts'

export const FLOW_TEMPLATES: FlowTemplate[] = [
  {
    id: 'report-pipeline',
    name: '两步报告流水线',
    description: '读取材料 → 生成网页报告：最小可用的顺序交接，第二步引用第一步的产物。',
    flow: {
      name: '报告流水线',
      description: '从 {{vars.source}} 读取材料，产出 index.html 报告。',
      steps: [
        {
          id: 'gather',
          name: '整理材料',
          prompt: [
            '你是一场编排执行里的第 1 步「整理材料」。',
            '读取 {{vars.source}} 下的材料，提炼要点与数据，写入 notes.md。',
            '结尾列出产出的文件路径清单，供后续步骤引用。',
          ].join('\n'),
          dependsOn: [],
          onFail: 'stop',
        },
        {
          id: 'report',
          name: '生成网页报告',
          prompt: [
            '你是一场编排执行里的第 2 步「生成网页报告」。',
            '上一步「整理材料」的产出摘要：',
            '{{steps.gather.output}}',
            '',
            '它产出的文件：',
            '{{steps.gather.files}}',
            '',
            '基于这些内容在当前目录生成 index.html 网页报告（自包含单文件，标题用「{{flow.name}}」）。',
          ].join('\n'),
          dependsOn: ['gather'],
          onFail: 'stop',
          review: {
            prompt: [
              '你是「生成网页报告」这一步的评审 agent。',
              '本步骤产出的回答：',
              '{{produced.output}}',
              '本步骤产出的文件：',
              '{{produced.files}}',
              '',
              '验收：index.html 必须存在、是自包含单文件、内容确实来自材料而非空话。',
              '检查文件本身而不是只看描述。通过则第一行输出 PASS；不通过第一行输出 FAIL，并给出具体修改意见。',
            ].join('\n'),
            passMarker: 'PASS',
            maxRounds: 2,
          },
        },
      ],
      vars: { source: './materials' },
    },
  },
  {
    id: 'parallel-summit',
    name: '三视角并行汇总',
    description: '同一份材料派给三个 agent 并行分析，最后由汇总步合并成一份页面。',
    flow: {
      name: '三视角并行汇总',
      description: '技术、市场、观点三条线并行分析 {{vars.topic}}，合并成 page.html。',
      steps: [
        {
          id: 'tech',
          name: '技术视角',
          prompt: '从技术角度分析「{{vars.topic}}」，写入 tech.md：现状、架构、优劣、风险。结尾列文件路径。',
          dependsOn: [],
          onFail: 'continue',
        },
        {
          id: 'market',
          name: '市场视角',
          prompt: '从市场角度分析「{{vars.topic}}」，写入 market.md：规模、竞品、商业化、趋势。结尾列文件路径。',
          dependsOn: [],
          onFail: 'continue',
        },
        {
          id: 'opinion',
          name: '观点视角',
          prompt: '提出你对「{{vars.topic}}」的独立观点与预测，写入 opinion.md：支撑论据、反方观点、置信度。结尾列文件路径。',
          dependsOn: [],
          onFail: 'continue',
        },
        {
          id: 'merge',
          name: '汇总成页',
          prompt: [
            '把三个视角的分析合并成一份自包含网页 page.html。',
            '技术视角：{{steps.tech.output}}（文件：{{steps.tech.files}}）',
            '市场视角：{{steps.market.output}}（文件：{{steps.market.files}}）',
            '观点视角：{{steps.opinion.output}}（文件：{{steps.opinion.files}}）',
            '哪一路缺失就在页面里注明，不要编造。',
          ].join('\n'),
          dependsOn: ['tech', 'market', 'opinion'],
          onFail: 'stop',
        },
      ],
      vars: { topic: 'AI Agent 协作框架' },
    },
  },
  {
    id: 'deep-dive-review',
    name: '深度调研写作（带评审环）',
    description: '调研 → 写作（评审不通过自动返工，最多 3 轮）→ 发布检查，演示评审循环。',
    flow: {
      name: '深度调研写作',
      description: '围绕 {{vars.subject}} 调研、写作并经独立评审把关后输出 article.html。',
      steps: [
        {
          id: 'research',
          name: '调研',
          prompt: '围绕「{{vars.subject}}」做一轮调研：检索资料、交叉验证事实，写入 research.md（附来源链接）。结尾列文件路径。',
          dependsOn: [],
          onFail: 'stop',
        },
        {
          id: 'write',
          name: '写作',
          prompt: [
            '基于调研内容把「{{vars.subject}}」写成一篇结构完整的文章，输出 article.html（自包含单文件）。',
            '调研摘要：{{steps.research.output}}',
            '调研文件：{{steps.research.files}}',
            '这是第 {{step.round}} 轮写作。',
            '评审意见（如有，必须逐条回应）：{{feedback}}',
          ].join('\n'),
          dependsOn: ['research'],
          onFail: 'stop',
          review: {
            prompt: [
              '你是文章写作步骤的评审 agent，立场要挑剔。',
              '作者本轮回答：{{produced.output}}',
              '产出文件：{{produced.files}}',
              '',
              '验收：文章与调研事实一致、结构完整、可读性好、article.html 存在且自包含。',
              '打开文件核实。通过输出 PASS；不通过输出 FAIL 并列出必须修改的问题清单。',
            ].join('\n'),
            passMarker: 'PASS',
            maxRounds: 3,
          },
        },
        {
          id: 'publish',
          name: '发布检查',
          prompt: [
            '最后一步：检查 article.html 是否完整可发布（链接、标题、无占位符）。',
            '写作步骤的产出：{{steps.write.output}}（文件：{{steps.write.files}}）',
            '如发现问题直接修复文件；完成后输出最终文件清单。',
          ].join('\n'),
          dependsOn: ['write'],
          onFail: 'stop',
        },
      ],
      vars: { subject: '多 Agent 编排系统的工程实践' },
    },
  },
]
