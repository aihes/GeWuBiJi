// 从 claims.json + sources.json 程序生成特稿附录证据表，写回 essay md 的标记区间。
// 消除手工表格与数据的漂移。用法：node scripts/build-essay-evidence-table.mjs

import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const root = process.cwd()
const dataDir = path.join(root, 'data/claude-code')
const essayPath = path.join(root, 'content/claude-code-essay.md')

const claims = JSON.parse(fs.readFileSync(path.join(dataDir, 'claims.json'), 'utf8'))
const sources = JSON.parse(fs.readFileSync(path.join(dataDir, 'sources.json'), 'utf8'))
const sourceById = new Map(sources.map((s) => [s.id, s]))

const LEVEL_META = {
  A: { heading: 'A 级 · 作者访谈 / 官方直接原话', desc: '引号内为逐字稿原文，可在对应访谈核验。' },
  B: { heading: 'B 级 · 多材料归纳', desc: '非单句原话，由多条材料共同指向。' },
  C: { heading: 'C 级 · 本文分析判断（可争议）', desc: '本文自己的判断，被 A/B 级证据支持，但不伪装成作者原话。' },
}

function fmtSource(s) {
  if (!s) return null
  const people = (s.people || []).join('+') || '官方'
  return `[${s.title}](${s.url}) · ${people} · ${s.date}`
}

function levelSection(level) {
  const meta = LEVEL_META[level]
  const items = claims.filter((c) => c.level === level)
  if (items.length === 0) return ''
  const body = items
    .map((c) => {
      const evs = (c.evidenceIds || []).map((id) => sourceById.get(id)).filter(Boolean).map(fmtSource)
      return `- **${c.title}**\n${evs.length ? evs.map((e) => `  - ${e}`).join('\n') : '  - （无结构化来源，见正文脚注）'}`
    })
    .join('\n')
  return `### ${meta.heading}\n\n${meta.desc}\n\n${body}`
}

const generated = ['A', 'B', 'C'].map(levelSection).filter(Boolean).join('\n\n')

const START = '<!-- EVIDENCE-TABLE:START -->'
const END = '<!-- EVIDENCE-TABLE:END -->'

let md = fs.readFileSync(essayPath, 'utf8')
const startIdx = md.indexOf(START)
const endIdx = md.indexOf(END)

if (startIdx === -1 || endIdx === -1) {
  console.error(`未找到标记 ${START} / ${END}，请先在 essay md 里放好标记区间。`)
  process.exit(1)
}

md = md.slice(0, startIdx + START.length) + '\n<!-- 由 scripts/build-essay-evidence-table.mjs 自动生成，勿手改 -->\n\n' + generated + '\n\n' + md.slice(endIdx)

fs.writeFileSync(essayPath, md)
console.log(`证据表已生成：${claims.length} 条 claim（A/B/C），写入 ${essayPath}`)
