// 核验特稿里所有块引文（> "..." 英文原话）能在仓库外逐字稿里 grep 到。
// 用法：node scripts/verify-essay-quotes.mjs
// 退出码 1 = 有引文无法在逐字稿定位（可能编造或转录漂移）。

import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const root = process.cwd()
const essayPath = path.join(root, 'content/claude-code-essay.md')
const transcriptRoot = process.env.CLAUDE_CODE_TRANSCRIPTS || '/Users/bytedance/Documents/Obsidian Vault/2-Areas/技术/claude-code/素材库/claude-code-interview-materials/items'

if (!fs.existsSync(essayPath)) {
  console.error(`essay not found: ${essayPath}`)
  process.exit(1)
}

// 收集所有逐字稿文本（一次性读入内存做子串匹配）
const transcriptBlobs = []
if (fs.existsSync(transcriptRoot)) {
  for (const dir of fs.readdirSync(transcriptRoot)) {
    const textsDir = path.join(transcriptRoot, dir, 'texts')
    if (!fs.existsSync(textsDir)) continue
    for (const file of fs.readdirSync(textsDir)) {
      if (!file.endsWith('.txt')) continue
      const full = path.join(textsDir, file)
      transcriptBlobs.push({ name: `${dir}/${file}`, text: fs.readFileSync(full, 'utf8') })
    }
  }
}

if (transcriptBlobs.length === 0) {
  console.warn(`⚠ 未找到逐字稿（${transcriptRoot}）。跳过核验（CI 环境无逐字稿时放行）。`)
  process.exit(0)
}

const essay = fs.readFileSync(essayPath, 'utf8')

// 提取块引文里的英文双引号原话："..."（排除含中文的，那些是中文表述非逐字稿引文）
const quotePattern = /"([A-Za-z][^"\n]{8,400})"/g
const quotes = new Set()
let m
while ((m = quotePattern.exec(essay)) !== null) {
  const q = m[1].trim()
  // 排除含 CJK 的（中文表述）、过短、或不含空格的
  if (/[一-鿿]/.test(q)) continue
  if (q.includes(' ') && q.length >= 20) quotes.add(q)
}

// 归一化：去标点/多余空白/常见口语填充词，小写
function normalize(s) {
  return s
    .replace(/[""'']/g, '')
    .replace(/\b(um|uh|uhh|mm-hmm|mmm|hmm|ah|like,? you know,?|you know,?|kind of|sort of|i mean|right\?)\b[,.]?\s*/gi, ' ')
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

const normalizedTranscripts = transcriptBlobs.map((t) => ({ ...t, norm: normalize(t.text) }))

// 5-词滑窗：引文里任意连续 5 个词的序列能在某篇逐字稿找到，即视为可定位
// （容忍逐字稿里的填充词、以及引文用 ... 节选造成的非邻接）
function quoteIsLocated(quote) {
  const words = normalize(quote).split(' ').filter(Boolean)
  if (words.length < 5) return true // 短引文跳过严格核验
  const WINDOW = 5
  for (let i = 0; i + WINDOW <= words.length; i++) {
    const gram = words.slice(i, i + WINDOW).join(' ')
    if (normalizedTranscripts.some((t) => t.norm.includes(gram))) return true
  }
  return false
}

// 外部 URL 核验的引文（非访谈逐字稿来源，如官方博客/推文/基准）——这些不在 21 篇逐字稿里，
// 用脚注 + URL 单独核验，此处跳过 transcript grep。
const EXTERNAL_VERIFIED_PROBES = [
  'fully give in to the vibes, embrace exponentials', // Karpathy vibe coding 推文
]

function isExternalQuote(quote) {
  const nq = normalize(quote)
  return EXTERNAL_VERIFIED_PROBES.some((p) => nq.includes(normalize(p)))
}

let checked = 0
let external = 0
let unmatched = []

for (const q of quotes) {
  if (isExternalQuote(q)) {
    external += 1
    continue
  }
  checked += 1
  if (!quoteIsLocated(q)) unmatched.push(q)
}

console.log(`核验 ${checked} 条英文引文，命中逐字稿 ${checked - unmatched.length} 条；另 ${external} 条为外部 URL 核验引文（跳过 transcript grep）。`)

if (unmatched.length > 0) {
  console.error(`\n❌ ${unmatched.length} 条引文无法在逐字稿定位（可能编造/转录漂移/来源为外部文档非访谈）：`)
  unmatched.slice(0, 20).forEach((q, i) => {
    console.error(`  ${i + 1}. "${q.slice(0, 120)}${q.length > 120 ? '…' : ''}"`)
  })
  if (unmatched.length > 20) console.error(`  …还有 ${unmatched.length - 20} 条`)
  console.error('\n注：外部文档/官方博客引文（非访谈）不在此核验范围，需人工核对 URL。')
  process.exit(1)
}

console.log('✓ 所有可核验引文均能在逐字稿定位。')
