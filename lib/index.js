/**
 * code-sop-team-dsh — bundled skill provider for DeepSeek Harness.
 *
 * Registers two kinds of markdown documents on the skill registry:
 *   - `skills/<name>/SKILL.md`  user-facing workflow skills (slash-invocable)
 *   - `agents/<id>.md`          member handbooks, loaded by member subagents
 *                               (model-invocable, not user-invocable)
 *
 * Zero dependencies, zero build step: plain ESM committed next to the bundle
 * manifest, so the git install channel needs no `prepare` script.
 *
 * @module code-sop-team-dsh
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PROVIDER_NAME = 'code-sop-team'

/**
 * DSH ranks its bundled skills at 600; lower ranks win duplicate names.
 * 660 sits above the official bundle (official skills win deterministically)
 * while project skills (100/200) and user skills (400/500) still override ours.
 */
const SKILL_RANK = 660

const ROOTS = [
  { dir: 'skills', file: 'SKILL.md', defaultUserInvocable: true },
  { dir: 'agents', file: null, defaultUserInvocable: false },
]

/**
 * Minimal frontmatter reader for our own documents. Supports `key: value`
 * single-line scalars and `key: >-` folded blocks — exactly the two shapes
 * this plugin ships. Unknown shapes are ignored rather than rejected, so a
 * hand-edited file can never take the harness boot down.
 * @param {string} raw
 * @returns {{ data: Record<string, string>, body: string } | undefined}
 */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) return undefined
  const end = normalized.indexOf('\n---\n', 4)
  if (end === -1) return undefined
  const data = {}
  let currentKey
  const folded = []
  for (const line of normalized.slice(4, end).split('\n')) {
    if (currentKey !== undefined && (line.startsWith('  ') || line === '')) {
      folded.push(line.trim())
      continue
    }
    if (currentKey !== undefined && folded.length > 0) {
      data[currentKey] = folded.join(' ')
      currentKey = undefined
      folded.length = 0
    }
    const match = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line)
    if (!match) continue
    const [, key, value] = match
    if (value === '>-' || value === '>' || value === '|-' || value === '|') {
      currentKey = key
    } else {
      data[key] = value.trim()
    }
  }
  if (currentKey !== undefined && folded.length > 0) {
    data[currentKey] = folded.join(' ')
  }
  return { data, body: normalized.slice(end + 5) }
}

function parseBoolean(value, defaultValue) {
  if (value === undefined || value === null) return defaultValue
  if (typeof defaultValue !== 'boolean') return defaultValue
  return !(String(value).trim().toLowerCase() === 'false')
}

/** Load one document directory into candidate records. */
function loadRoot(root) {
  const base = fileURLToPath(new URL(`../${root.dir}/`, import.meta.url))
  let entries
  try {
    entries = readdirSync(base)
  } catch {
    // A packaging mistake that drops the directory must degrade to an empty
    // catalog instead of taking the whole DSH boot down.
    return []
  }
  const records = []
  for (const entry of entries) {
    const docPath = root.file ? join(base, entry, root.file) : join(base, entry)
    let raw
    try {
      if (!statSync(docPath).isFile()) continue
      raw = readFileSync(docPath, 'utf8')
    } catch {
      continue
    }
    const parsed = parseFrontmatter(raw)
    if (parsed === undefined) continue
    const { data, body } = parsed
    const name = typeof data.name === 'string' ? data.name.trim() : ''
    const description = typeof data.description === 'string' ? data.description.trim() : ''
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || description === '') continue
    records.push({
      candidate: {
        name,
        description,
        whenToUse: typeof data.whenToUse === 'string' && data.whenToUse.trim() !== '' ? data.whenToUse.trim() : undefined,
        invocation: {
          modelInvocable: parseBoolean(data['disable-model-invocation'], false) === false,
          userInvocable: parseBoolean(data['user-invocable'], root.defaultUserInvocable),
        },
        provider: PROVIDER_NAME,
        source: 'bundled',
        resourceBase: { kind: 'directory', path: root.file ? join(base, entry) : base },
        rank: SKILL_RANK,
        locator: docPath,
        path: docPath,
      },
      bodyPath: docPath,
    })
  }
  records.sort((a, b) => a.candidate.name.localeCompare(b.candidate.name))
  return records
}

const records = ROOTS.flatMap(loadRoot)
const byName = new Map(records.map(record => [record.candidate.name, record]))

/** Bodies are immutable on disk, so parse each file at most once. */
const bodyCache = new Map()

const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve(records.map(record => record.candidate)),
  async get(candidate) {
    const record = byName.get(candidate.name)
    if (record === undefined || record.candidate.locator !== candidate.locator) return undefined
    let body = bodyCache.get(record.bodyPath)
    if (body === undefined) {
      body = parseFrontmatter(readFileSync(record.bodyPath, 'utf8'))?.body
        ?? readFileSync(record.bodyPath, 'utf8')
      bodyCache.set(record.bodyPath, body)
    }
    return { ...record.candidate, content: body }
  },
}

/** Cordis plugin name. */
export const name = 'code-sop-team-skills'

/** Registers on the skill registry. */
export const inject = ['skills']

/** Register bundled skills on `ctx.skills`. */
export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)
}
