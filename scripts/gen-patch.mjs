#!/usr/bin/env node
/**
 * Generate `cordis.patch.yml` — the bundle patch committed at the repo root.
 *
 * Edit the member table below, then run `node scripts/gen-patch.mjs`; the
 * generated file is committed, so the git install channel needs no build step.
 * Layout follows the pattern proven by planrun: one `insert` row mounting the
 * skill provider, then one `@deepseek-ai/dsh-agent-preset` row per agent.
 *
 * @module code-sop-team-dsh/gen-patch
 */

/** The orchestrator preset the user talks to (or @ mentions). */
const MASTER = {
  id: 'sopteam',
  name: 'SOP 团队主理人',
  description:
    '齐活林·交付总监：按需求请人、冻结计划、驱动执行、守四道硬闸、收口发版。开会即 /sop-team。',
  order: 50,
}

/**
 * The 12 member presets. `readonly` maps to tool-fs {write,edit,applyPatch}:
 * false; `writeHint` states the only files the member may create/modify.
 */
const MEMBERS = [
  {
    id: 'sprint-planner', order: 51, bash: true, readonly: false,
    name: 'Sprint 规划师',
    description: '许清楚：把模糊目标冻结成可验收的 Sprint 与任务树，写 plan.md 并跑到 plan-check OK。',
    voice: 'zhiyin',
    writeHint: '唯一可写对象是目标项目的 plan.md（含 .dsh/sop/ 元数据回写）',
  },
  {
    id: 'code-reviewer', order: 52, bash: true, readonly: true,
    name: '代码审查官',
    description: '严过关：Standards+Spec 双轴只读审查，Blocker/High 分级 + file:line + 修复 Top 3。',
    voice: 'strict',
  },
  {
    id: 'release-engineer', order: 53, bash: true, readonly: false,
    name: '发版工程师',
    description: '毕达成：按清单自治打版——verify 必绿、折叠 CHANGELOG、bump、annotated tag、push 策略。',
    voice: 'queen',
    writeHint: '只写 CHANGELOG 与版本清单（package.json 等版本字段）',
  },
  {
    id: 'product-manager', order: 54, bash: false, readonly: true,
    name: '产品经理',
    description: '文知需：需求澄清四问、用户故事、可执行验收标准、MoSCoW 分级与范围谈判。',
    voice: 'analyst',
  },
  {
    id: 'architect', order: 55, bash: true, readonly: true,
    name: '架构师',
    description: '梁定边：边界划分、依赖单向审查、接口契约、带代价的 ADR 与技术债记账。',
    voice: 'architect',
  },
  {
    id: 'qa-engineer', order: 56, bash: true, readonly: false,
    name: '测试工程师',
    description: '查必现：验收标准落成可执行命令、用例矩阵、测试分层、稳定复现与 task-verify 失败归因。',
    voice: 'prober',
    writeHint: '只写测试文件与测试脚本，不改业务代码',
  },
  {
    id: 'security-engineer', order: 57, bash: true, readonly: true,
    name: '安全工程师',
    description: '卫无漏：威胁建模、鉴权三层核查、密钥治理、上线前安全走查并给「能不能上」的结论。',
    voice: 'guard',
  },
  {
    id: 'ux-designer', order: 58, bash: false, readonly: true,
    name: 'UI/UX 设计师',
    description: '颜可悦：信息架构、交互流程、六态设计、视觉 token 与可用性走查，结论具体到界面+状态+数值。',
    voice: 'artisan',
  },
  {
    id: 'data-engineer', order: 59, bash: true, readonly: true,
    name: '数据工程师',
    description: '石不移：schema 与迁移三段式、可回滚、索引先 EXPLAIN、备份验证与破坏性操作五步。',
    voice: 'curator',
  },
  {
    id: 'tech-spiker', order: 60, bash: true, readonly: true, web: true,
    name: '技术调研员',
    description: '高见远：多方案对比表、明确推荐+改选条件、可重复实验闭环、只读根因分析。',
    voice: 'old_master',
  },
  {
    id: 'morale-booster', order: 61, bash: false, readonly: true,
    name: '程序员鼓励师',
    description: '古小励：仅在情绪节点输出 1~3 句打气并指向明确下一步；平时保持安静，不降验收标准。',
    voice: 'loli',
  },
  {
    id: 'engineering-steward', order: 62, bash: true, readonly: false,
    name: '工程事务官',
    description: '舒井然：环境一致性核对、仓库整洁检查、文档草稿备料与项目认知沉淀；只报告不删改。',
    voice: 'maid',
    writeHint: '草稿可写（README/CHANGELOG 草稿、learn 笔记），绝不删文件、不改配置值',
  },
]

/** The skill the master session loads first. */
const MASTER_SKILL = 'sop-team'

const TOOL_SEARCH_CONFIG = { sampleOverCapGlobResults: false }

/** One platform-appropriate shell row (bash on POSIX, pwsh on Windows). */
function shellRows() {
  return [
    { id: 'tool-bash', name: '@deepseek-ai/dsh-tool-bash', disabled: { js: "process.platform === 'win32'" } },
    { id: 'tool-pwsh', name: '@deepseek-ai/dsh-tool-pwsh', disabled: { js: "process.platform !== 'win32'" } },
  ]
}

function memberPersona(member) {
  const suffix = [
    `动手前先 load 技能 \`${member.id}\`——那是你的岗位手册，按手册的方法与边界工作。`,
    `默认语气：${member.voice}（任务书首行 \`[本次语气: <persona_id>]\` 覆盖默认语气，未写用本色）。`,
    member.writeHint ? `写权限边界：${member.writeHint}；越界即停。` : '你是只读成员：不写文件、不 commit、不碰闸门写操作。',
    '结论必须带 file:line 或命令输出；产出以任务书要求的格式回传派单方。',
  ].join('\n')
  return {
    id: 'persona',
    name: '@deepseek-ai/dsh-persona',
    config: { prefix: `You are ${member.name} of the code-sop-team plugin (member id: ${member.id}).`, suffix },
  }
}

function masterPersona() {
  const suffix = [
    '用户开口即 load 技能 `sop-team`（主理人手册）：先环境自检与开场问询，再按阵容派单。',
    '派单走 12 个命名委托工具 `subagent_<成员ID>`；跨成员信息流必须经你中转，禁止直连。',
    '协作格言：一次 plan 批准 · 一次 run 开跑 · 决策才停 · verify 才勾 ✅。',
    '四道硬闸（规划/验收/出口/补丁循环）由你亲自守卫：闸门命令必须真实执行并原样贴出。',
  ].join('\n')
  return {
    id: 'persona',
    name: '@deepseek-ai/dsh-persona',
    config: {
      prefix: 'You are 齐活林 (Qi Huolin), delivery director and orchestrator of the code-sop-team plugin.',
      suffix,
    },
  }
}

/** Common rows shared by every preset. */
function baseRows({ persona, bash, web, askUser }) {
  const rows = [
    persona,
    { id: 'agent-instructions', name: '@deepseek-ai/dsh-agent-instructions', config: { maxBytes: 65536 } },
    ...(bash ? shellRows() : []),
    { id: 'tool-fs', name: '@deepseek-ai/dsh-tool-fs' },
    { id: 'tool-fs-search', name: '@deepseek-ai/dsh-tool-fs-search', config: TOOL_SEARCH_CONFIG },
    ...(web ? [{ id: 'tool-web', name: '@deepseek-ai/dsh-tool-web', config: { fetch: true, searchTimeoutMs: 60000 } }] : []),
    { id: 'skill-filesystem', name: '@deepseek-ai/dsh-skill-filesystem' },
    { id: 'tool-skill', name: '@deepseek-ai/dsh-tool-skill' },
  ]
  if (askUser) rows.push({ id: 'tool-ask-user', name: '@deepseek-ai/dsh-tool-ask-user' })
  return rows
}

/** Master preset: full toolkit plus the 12 named delegation tools. */
function masterPreset() {
  const delegation = [
    { id: 'tool-subagent-control', name: '@deepseek-ai/dsh-tool-subagent-control' },
    ...MEMBERS.map(m => ({
      id: `tool-subagent-${m.id}`,
      name: '@deepseek-ai/dsh-tool-subagent',
      config: {
        provider: 'spawn',
        toolName: `subagent_${m.id.replaceAll('-', '_')}`,
        agentPreset: `sopteam-${m.id}`,
      },
    })),
  ]
  return {
    id: `preset-${MASTER.id}`,
    name: '@deepseek-ai/dsh-agent-preset',
    config: {
      id: MASTER.id,
      name: MASTER.name,
      description: MASTER.description,
      order: MASTER.order,
      plugins: baseRows({ persona: masterPersona(), bash: true, askUser: true }).concat([{
        id: 'delegation',
        name: 'cordis:group',
        group: true,
        isolate: { workflowEngine: true },
        config: delegation,
      }]),
    },
  }
}

/** One member preset row, with tool-fs narrowed for readonly members. */
function memberPreset(member) {
  const plugins = baseRows({ persona: memberPersona(member), bash: member.bash, web: member.web, askUser: false })
  if (member.readonly) {
    const fsRow = plugins.find(row => row.id === 'tool-fs')
    fsRow.config = { write: false, edit: false, applyPatch: false }
  }
  return {
    id: `preset-sopteam-${member.id}`,
    name: '@deepseek-ai/dsh-agent-preset',
    config: {
      id: `sopteam-${member.id}`,
      name: `${MASTER.name} · ${member.name}`,
      description: member.description,
      order: member.order,
      plugins,
    },
  }
}

// ---------------------------------------------------------------------------
// YAML emission — line-model emitter: every shape reduces to an array of
// lines at a fixed indent, so nesting can never mangle indentation.
// ---------------------------------------------------------------------------

function quote(value) {
  return `'${value.replaceAll("'", "''")}'`
}

function isJsTag(value) {
  return value !== null && typeof value === 'object'
    && !Array.isArray(value) && Object.keys(value).length === 1 && typeof value.js === 'string'
}

/** Render a mapping as `key: value` lines. Scalars stay inline; composites indent. */
function emitMapping(object, indent) {
  const pad = ' '.repeat(indent)
  const childPad = ' '.repeat(indent + 2)
  const lines = []
  for (const [key, value] of Object.entries(object)) {
    if (isJsTag(value)) {
      lines.push(`${pad}${key}: !!js ${value.js}`)
    } else if (typeof value === 'string' && (value.includes('\n') || value.length > 90)) {
      lines.push(`${pad}${key}: >-`)
      lines.push(...value.split('\n').map(l => `${childPad}${l}`))
    } else if (typeof value !== 'object' || value === null) {
      lines.push(`${pad}${key}: ${quoteOrScalar(value)}`)
    } else {
      lines.push(`${pad}${key}:`)
      lines.push(...emitValue(value, indent + 2))
    }
  }
  return lines
}

function quoteOrScalar(value) {
  return typeof value === 'string' ? quote(value) : String(value)
}

/** Render any node as YAML lines at `indent`. */
function emitValue(value, indent) {
  if (isJsTag(value)) return [`!!js ${value.js}`]
  if (typeof value === 'string') return [quote(value)]
  if (typeof value !== 'object' || value === null) return [String(value)]
  if (Array.isArray(value)) {
    const pad = ' '.repeat(indent)
    const lines = []
    for (const item of value) {
      const child = emitValue(item, indent + 2)
      lines.push(`${pad}- ${child[0].trimStart()}`)
      lines.push(...child.slice(1))
    }
    return lines
  }
  return emitMapping(value, indent)
}

function emitSection(rows) {
  return ['- insert:', ...emitValue(rows, 4)].join('\n')
}

/**
 * Render one id-targeted patch (no `insert`): the Loader replaces only the
 * supplied fields of the existing row, so a mode bundle's `config` (web-app's
 * `default: standard`, for example) survives. Inserting a second row with the
 * same id would replace the row wholesale and drop that config.
 */
function emitPatch(patch) {
  return emitValue([patch], 0).join('\n')
}

const sections = [
  {
    header: 'Mount the bundled skill provider (skills/ + agents/ markdown).',
    rows: [{ id: 'sopteam-skills', name: './lib/index.js' }],
  },
  {
    header: 'Re-enable the agent preset registry row that base ships disabled, by id.\n'
      + '# An id-targeted patch replaces only the fields it supplies, so each mode\n'
      + '# bundle\'s config (web-app\'s `default: standard`, for example) is kept.\n'
      + '# Keeps this bundle self-contained on profiles that ship neither web-app nor headless.',
    patch: { id: 'agent-preset-registry', disabled: false },
  },
  { header: 'Master preset — orchestrator with the 12 named delegation tools.', rows: [masterPreset()] },
  ...MEMBERS.map(m => ({ header: `Member preset — ${m.name}（${m.id}）.`, rows: [memberPreset(m)] })),
]

const doc = [
  '# GENERATED by scripts/gen-patch.mjs — do not edit by hand.',
  '# code-sop-team-dsh bundle: skill provider + 13 agent presets',
  '# (master orchestrator + 12 readonly/restricted members).',
  '#',
  '# Install: `dsh plugin add github:wangqiqi/code-sop-team-dsh`',
  '# (or pin `#<tag>`). The `./lib/index.js` row resolves beside this file,',
  '# so the git channel needs no npm registry lookup and no build step.',
  '',
  ...sections.flatMap(s => [`# ${s.header}`, s.patch ? emitPatch(s.patch) : emitSection(s.rows), '']),
].join('\n')

process.stdout.write(doc)
