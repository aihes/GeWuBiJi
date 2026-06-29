import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'

const root = process.cwd()
const dataDir = path.join(root, 'data', 'claude-code')
const outputDir = path.join(root, 'public', 'downloads')
const outputZip = path.join(outputDir, 'claude-code-research-pack.zip')
const outputManifest = path.join(outputDir, 'claude-code-research-pack-manifest.json')

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'))
}

function writeFile(baseDir, relativePath, content) {
  const target = path.join(baseDir, relativePath)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
}

function csvCell(value) {
  const text = Array.isArray(value) ? value.join('; ') : String(value ?? '')
  return `"${text.replaceAll('"', '""')}"`
}

function toCsv(rows, columns) {
  return [
    columns.map((column) => csvCell(column.label)).join(','),
    ...rows.map((row) => columns.map((column) => csvCell(row[column.key])).join(',')),
  ].join('\n')
}

const sources = readJson('sources.json')
const timeline = readJson('timeline.json')
const claims = readJson('claims.json')
const graph = readJson('graph.json')

const publicSources = sources.map(({ localText, ...source }) => ({
  ...source,
  archiveNote: source.hasAudio
    ? 'Audio/text were used locally for verification, but raw media and full transcripts are not redistributed in this public pack.'
    : 'Text metadata is listed for citation and discovery; full copyrighted text is not redistributed in this public pack.',
}))

const sourceColumns = [
  { key: 'id', label: 'id' },
  { key: 'date', label: 'date' },
  { key: 'people', label: 'people' },
  { key: 'source', label: 'source' },
  { key: 'title', label: 'title' },
  { key: 'kind', label: 'kind' },
  { key: 'priority', label: 'priority' },
  { key: 'url', label: 'url' },
  { key: 'hasAudio', label: 'local_audio_verified' },
  { key: 'subtitles', label: 'local_subtitle_count' },
  { key: 'themes', label: 'themes' },
  { key: 'archiveNote', label: 'archive_note' },
]

const readme = `# Claude Code 公开研究资料包

生成时间：${new Date().toISOString()}

这个压缩包来自「Claude Code 的一切」专题站，用于帮助读者快速复用公开资料索引、时间线、观点结构和知识图谱。

## 包含

- source-index.csv / source-index.json：21 个访谈、播客、视频、文章的来源索引和公开链接。
- timeline.json：Claude Code 相关官方时间线。
- claims.json：专题站使用的核心观点和证据映射。
- graph.json：互动知识地图使用的节点和边。
- source-links.md：按优先级整理的公开链接清单。
- reading-paths.md：三条推荐阅读路径。
- LICENSE-NOTES.md：版权和引用说明。

## 不包含

- 不包含完整访谈音频。
- 不包含完整字幕文件。
- 不包含完整播客全文或付费/登录受限内容。
- 不包含任何绕过平台限制获得的材料。

完整原文、音频和视频请从 source-index 中的原始链接访问。
`

const sourceLinks = `# Claude Code 来源链接清单

${publicSources
  .map(
    (source, index) => `## ${String(index + 1).padStart(2, '0')}. ${source.title}

- 日期：${source.date}
- 人物：${source.people.join(', ')}
- 来源：${source.source}
- 类型：${source.kind}
- 优先级：${source.priority}
- 主题：${source.themes.join(' / ')}
- 链接：${source.url}
- 说明：${source.archiveNote}
`,
  )
  .join('\n')}
`

const readingPaths = `# Claude Code 三条推荐阅读路径

## 1. 起源：为什么是终端里的 agent

先读 Latent Space、AI Engineer、YC/Lightcone，理解 Claude Code 为什么从 terminal 和 existing toolchain 出发。

## 2. 产品哲学：antfooding 与短反馈循环

先读 Cat Wu 相关访谈，重点关注 demo、eval、launch room、AI-native product team 和 Anthropic 内部使用。

## 3. 竞品格局：Claude Code / Cursor / Codex

把 Claude Code 放到 Cursor 和 Codex 的坐标系里看：竞争焦点不是补全，而是 agent 的工作场、权限、安全、验证和组织采用。
`

const licenseNotes = `# 版权和引用说明

这个资料包只重新分发整理性数据、来源链接、时间线、观点摘要和知识图谱结构。

采访音频、视频、字幕、播客全文、媒体文章全文等原始内容通常属于对应作者、媒体平台或发布方。本站点没有将这些原始材料打包进公开下载文件。

使用建议：

- 引用事实时优先打开原始链接复核。
- 引用原话时只摘取必要短句，并附上原始来源链接。
- 不要把这个资料包视为原始版权材料的替代品。
- 如果你拥有某份原始内容的授权，请按照授权条款单独保存和使用。
`

const manifest = {
  generatedAt: new Date().toISOString(),
  pack: 'claude-code-research-pack.zip',
  contents: [
    'README.md',
    'source-index.csv',
    'source-index.json',
    'timeline.json',
    'claims.json',
    'graph.json',
    'source-links.md',
    'reading-paths.md',
    'LICENSE-NOTES.md',
  ],
  counts: {
    sources: sources.length,
    timeline: timeline.length,
    claims: claims.length,
    graphNodes: graph.nodes.length,
    graphEdges: graph.edges.length,
  },
  excludes: ['full interview audio', 'full transcripts', 'full copyrighted articles', 'paid or login-restricted materials'],
}

const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-code-research-pack-'))

writeFile(stagingDir, 'README.md', readme)
writeFile(stagingDir, 'source-index.csv', `${toCsv(publicSources, sourceColumns)}\n`)
writeFile(stagingDir, 'source-index.json', `${JSON.stringify(publicSources, null, 2)}\n`)
writeFile(stagingDir, 'timeline.json', `${JSON.stringify(timeline, null, 2)}\n`)
writeFile(stagingDir, 'claims.json', `${JSON.stringify(claims, null, 2)}\n`)
writeFile(stagingDir, 'graph.json', `${JSON.stringify(graph, null, 2)}\n`)
writeFile(stagingDir, 'source-links.md', sourceLinks)
writeFile(stagingDir, 'reading-paths.md', readingPaths)
writeFile(stagingDir, 'LICENSE-NOTES.md', licenseNotes)

fs.mkdirSync(outputDir, { recursive: true })
fs.rmSync(outputZip, { force: true })
execFileSync('zip', ['-X', '-qr', outputZip, '.'], { cwd: stagingDir })

const { size } = fs.statSync(outputZip)
const finalManifest = {
  ...manifest,
  sizeBytes: size,
  sizeKb: Math.round(size / 1024),
}
fs.writeFileSync(outputManifest, `${JSON.stringify(finalManifest, null, 2)}\n`)
fs.rmSync(stagingDir, { recursive: true, force: true })

console.log(`Created ${outputZip} (${finalManifest.sizeKb} KB)`)
