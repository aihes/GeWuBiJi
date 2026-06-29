import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'

const root = process.cwd()
const dataDir = path.join(root, 'data', 'claude-code')
const essayPath = path.join(root, 'content', 'claude-code-essay.md')
const outputDir = path.join(root, 'public', 'downloads')
const outputZip = path.join(outputDir, 'claude-code-essay-pack.zip')
const outputManifest = path.join(outputDir, 'claude-code-essay-pack-manifest.json')

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'))
}
function writeFile(baseDir, relativePath, content) {
  const target = path.join(baseDir, relativePath)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
}

const sources = readJson('sources.json')
const timeline = readJson('timeline.json')
const claims = readJson('claims.json')
const graph = readJson('graph.json')
const essay = fs.existsSync(essayPath) ? fs.readFileSync(essayPath, 'utf8') : ''

const sourceById = new Map(sources.map((s) => [s.id, s]))
const claimById = new Map(claims.map((c) => [c.id, c]))

// 特稿章节 → 引用的来源 / claim（与正文附录证据表一致）
const chapters = [
  {
    n: '序',
    title: '一个问题（coding is solved 之后工程师还剩什么）',
    sourceIds: ['15-sequoia-why-coding-is-solved', '08-pragmatic-engineer-building-claude-code', '07-lenny-boris-after-coding-solved', '13-platformer-boris-end-software-engineer'],
    claimIds: [],
  },
  {
    n: '一',
    title: '为什么是终端，而不是 IDE',
    sourceIds: ['01-latent-space-claude-code-terminal', '06-yc-inside-claude-code', '03-behind-the-craft-ai-native-team'],
    claimIds: ['claim-terminal-first'],
  },
  {
    n: '二',
    title: 'Harness：模型是大脑，工作台才是身体',
    sourceIds: ['08-pragmatic-engineer-building-claude-code', '02-ai-engineer-evolution-agentic-coding', '21-thariq-agent-sdk-workshop'],
    claimIds: ['claim-context-is-operating-system'],
  },
  {
    n: '三',
    title: 'Plan Mode：把意图变成可审查的对象',
    sourceIds: ['02-ai-engineer-evolution-agentic-coding', '03-behind-the-craft-ai-native-team', '08-pragmatic-engineer-building-claude-code'],
    claimIds: ['claim-plan-mode'],
  },
  {
    n: '四',
    title: 'antfooding：用 Claude Code 造 Claude Code',
    sourceIds: ['04-every-ai-i-use-like-builders', '03-behind-the-craft-ai-native-team', '09-lenny-cat-product-team', '11-techcrunch-cat-anticipate-needs'],
    claimIds: ['claim-antfooding', 'claim-product-speed'],
  },
  {
    n: '五',
    title: '自治的代价：验证层就是产品能力',
    sourceIds: ['02-ai-engineer-evolution-agentic-coding', '18-claude-reflecting-one-year', '20-jackie-bow-cybersecurity-clue'],
    claimIds: ['claim-safety'],
  },
  {
    n: '六',
    title: '终局：从 single-player agent 到 human-agent team',
    sourceIds: ['19-lenny-fiona-ai-pilled-engineering', '15-sequoia-why-coding-is-solved', '07-lenny-boris-after-coding-solved'],
    claimIds: ['claim-coding-solved', 'claim-subagents'],
  },
  {
    n: '尾声',
    title: 'Claude Code 真正在定义的东西',
    sourceIds: ['06-yc-inside-claude-code'],
    claimIds: [],
  },
]

const usedSourceIds = new Set(chapters.flatMap((c) => c.sourceIds))

function fmtSource(s) {
  return `- **${s.title}**
  - 人物：${(s.people || []).join(', ')} · 来源：${s.source} · 日期：${s.date}
  - 类型：${s.kind} · 主题：${(s.themes || []).join(' / ')}
  - 链接：${s.url}`
}

const evidenceIndex = `# 证据索引 · Claude Code 解剖特稿

生成时间：${new Date().toISOString()}

这份索引把特稿每个章节用到的来源和观点（claim）列清楚，每条都带人物、日期、公开链接，方便你复核与引用。

## 证据等级

- **A** = 作者访谈 / 官方材料直接原话（引号内为逐字稿原文）
- **B** = 多条材料共同指向的归纳（非单句原话）
- **C** = 本文自己的分析判断（可争议）

## 按章节追溯

${chapters
  .map((ch) => {
    const srcs = ch.sourceIds.map((id) => sourceById.get(id)).filter(Boolean)
    const cls = ch.claimIds.map((id) => claimById.get(id)).filter(Boolean)
    return `### 第${ch.n}章 · ${ch.title}

**引用来源：**
${srcs.length ? srcs.map(fmtSource).join('\n') : '—'}

**关联观点：**
${cls.length ? cls.map((c) => `- ${c.title}`).join('\n') : '—'}
`
  })
  .join('\n')}

## 全部可引用来源（${usedSourceIds.size} / ${sources.length}）

特稿直接引用的来源如下；完整 21 条来源索引见 \`sources.json\` 与研究资料包。

${[...usedSourceIds].map((id) => sourceById.get(id)).filter(Boolean).map(fmtSource).join('\n')}

## 版权说明

本包只重新分发整理性数据、来源链接、观点摘要与特稿正文。访谈音频、视频、字幕、播客/文章**全文**等原始内容归对应作者与平台所有，未打包进来。引用原话时请打开上面链接复核，只摘取必要短句并附来源。
`

const readme = `# Claude Code 解剖特稿 · 证据素材包

生成时间：${new Date().toISOString()}

这个压缩包配合特稿《Claude Code 解剖：一个 coding agent 是如何走进工程现场的》使用，帮你理清文中每一条引用的来源。

## 包含

- **claude-code-essay.md** — 特稿全文（可引用/再加工）。
- **evidence-index.md** — 证据索引：每章用到的来源（人物/日期/公开链接）+ 关联观点 + A/B/C 等级说明。这是「理清楚」的主文件。
- **sources.json** — 21 条来源的完整结构化索引（含公开链接、人物、主题）。
- **claims.json** — 专题站的核心观点与证据映射。
- **timeline.json** — Claude Code 官方时间线。
- **graph.json** — 知识地图的节点与边。
- **LICENSE-NOTES.md** — 版权与引用说明。

## 不包含（版权原因）

- 不含完整访谈音频 / 字幕 / 播客全文 / 付费内容。
- 完整原文请按 sources.json / evidence-index.md 中的原始链接访问。

## 怎么用

1. 读特稿时看到 \`A\`/\`B\`/\`C\` 标记 → 打开 evidence-index.md 找对应章节。
2. 想引用某句原话 → 点该来源的链接，到原文复核后再引用。
3. 想看整体关系 → 用 graph.json 在专题站研究地图里加载。
`

const licenseNotes = `# 版权与引用说明

本包重新分发的内容：整理性数据（来源索引、时间线、观点摘要、图谱结构）与特稿正文。

未重新分发：采访音频、视频、字幕、播客全文、媒体文章全文等原始版权材料。

引用建议：
- 引用事实时优先打开原始链接复核。
- 引用原话时只摘取必要短句，并附原始来源链接。
- 不要把本包视为原始版权材料的替代品。
`

const manifest = {
  generatedAt: new Date().toISOString(),
  pack: 'claude-code-essay-pack.zip',
  for: '/claude-code/essay',
  contents: [
    'README.md',
    'claude-code-essay.md',
    'evidence-index.md',
    'sources.json',
    'claims.json',
    'timeline.json',
    'graph.json',
    'LICENSE-NOTES.md',
  ],
  counts: {
    sourcesCited: usedSourceIds.size,
    sourcesTotal: sources.length,
    claims: claims.length,
    chapters: chapters.length,
  },
  excludes: ['full interview audio', 'full transcripts', 'full copyrighted articles', 'paid or login-restricted materials'],
}

const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-code-essay-pack-'))

writeFile(stagingDir, 'README.md', readme)
writeFile(stagingDir, 'claude-code-essay.md', essay)
writeFile(stagingDir, 'evidence-index.md', evidenceIndex)
writeFile(stagingDir, 'sources.json', `${JSON.stringify(sources.map(({ localText, ...s }) => s), null, 2)}\n`)
writeFile(stagingDir, 'claims.json', `${JSON.stringify(claims, null, 2)}\n`)
writeFile(stagingDir, 'timeline.json', `${JSON.stringify(timeline, null, 2)}\n`)
writeFile(stagingDir, 'graph.json', `${JSON.stringify(graph, null, 2)}\n`)
writeFile(stagingDir, 'LICENSE-NOTES.md', licenseNotes)

fs.mkdirSync(outputDir, { recursive: true })
fs.rmSync(outputZip, { force: true })
execFileSync('zip', ['-X', '-qr', outputZip, '.'], { cwd: stagingDir })

const { size } = fs.statSync(outputZip)
const finalManifest = { ...manifest, sizeBytes: size, sizeKb: Math.round(size / 1024) }
fs.writeFileSync(outputManifest, `${JSON.stringify(finalManifest, null, 2)}\n`)
fs.rmSync(stagingDir, { recursive: true, force: true })

console.log(`Created ${outputZip} (${finalManifest.sizeKb} KB, ${usedSourceIds.size}/${sources.length} sources cited)`)
