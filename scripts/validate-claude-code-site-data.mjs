import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const root = process.cwd()
const dataDir = path.join(root, 'data', 'claude-code')

function readJson(name) {
  const filePath = path.join(dataDir, name)
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

const sources = readJson('sources.json')
const timeline = readJson('timeline.json')
const claims = readJson('claims.json')
const graph = readJson('graph.json')

const errors = []

// kind 白名单：interview/talk 为作者类（需 people）；其余为官方/第三方/数据类（people 可空）
const SOURCE_KINDS = new Set([
  'interview',
  'talk',
  'blog',
  'doc',
  'paper',
  'benchmark',
  'competitor',
  'critique',
  'changelog',
])
const KINDS_NEED_PEOPLE = new Set(['interview', 'talk', 'blog'])
const CLAIM_LEVELS = new Set(['A', 'B', 'C'])

function requireField(item, field, label) {
  if (item[field] === undefined || item[field] === null || item[field] === '') {
    errors.push(`${label} missing ${field}`)
  }
}

const sourceIds = new Set()
sources.forEach((source) => {
  requireField(source, 'id', `source ${source.id || '(unknown)'}`)
  requireField(source, 'title', `source ${source.id || '(unknown)'}`)
  requireField(source, 'url', `source ${source.id || '(unknown)'}`)
  requireField(source, 'date', `source ${source.id || '(unknown)'}`)

  requireField(source, 'kind', `source ${source.id || '(unknown)'}`)
  if (source.kind && !SOURCE_KINDS.has(source.kind)) {
    errors.push(`source ${source.id} has invalid kind "${source.kind}" (allowed: ${[...SOURCE_KINDS].join('|')})`)
  }

  // people 仅对作者类来源（interview/talk/blog）必填；doc/benchmark/changelog/paper 等可空
  if (KINDS_NEED_PEOPLE.has(source.kind)) {
    if (!Array.isArray(source.people) || source.people.length === 0) {
      errors.push(`source ${source.id} (kind=${source.kind}) missing people`)
    }
  }
  if (!Array.isArray(source.themes) || source.themes.length === 0) {
    errors.push(`source ${source.id} missing themes`)
  }
  if (sourceIds.has(source.id)) {
    errors.push(`duplicate source id ${source.id}`)
  }
  sourceIds.add(source.id)
})

const timelineIds = new Set()
timeline.forEach((item) => {
  requireField(item, 'id', `timeline ${item.id || '(unknown)'}`)
  requireField(item, 'date', `timeline ${item.id || '(unknown)'}`)
  requireField(item, 'title', `timeline ${item.id || '(unknown)'}`)
  requireField(item, 'url', `timeline ${item.id || '(unknown)'}`)
  if (timelineIds.has(item.id)) {
    errors.push(`duplicate timeline id ${item.id}`)
  }
  timelineIds.add(item.id)
})

const claimIds = new Set()
claims.forEach((claim) => {
  requireField(claim, 'id', `claim ${claim.id || '(unknown)'}`)
  requireField(claim, 'title', `claim ${claim.id || '(unknown)'}`)
  requireField(claim, 'summary', `claim ${claim.id || '(unknown)'}`)
  requireField(claim, 'level', `claim ${claim.id || '(unknown)'}`)
  if (claim.level && !CLAIM_LEVELS.has(claim.level)) {
    errors.push(`claim ${claim.id} has invalid level "${claim.level}" (allowed: A|B|C)`)
  }
  if (!Array.isArray(claim.evidenceIds) || claim.evidenceIds.length === 0) {
    errors.push(`claim ${claim.id} missing evidenceIds`)
  }
  claim.evidenceIds?.forEach((id) => {
    if (!sourceIds.has(id)) {
      errors.push(`claim ${claim.id} references missing source ${id}`)
    }
  })
  if (claimIds.has(claim.id)) {
    errors.push(`duplicate claim id ${claim.id}`)
  }
  claimIds.add(claim.id)
})

const nodeIds = new Set()
graph.nodes.forEach((node) => {
  requireField(node, 'id', `node ${node.id || '(unknown)'}`)
  requireField(node, 'label', `node ${node.id || '(unknown)'}`)
  requireField(node, 'kind', `node ${node.id || '(unknown)'}`)
  requireField(node, 'summary', `node ${node.id || '(unknown)'}`)
  ;['x', 'y', 'weight'].forEach((field) => requireField(node, field, `node ${node.id || '(unknown)'}`))

  node.sourceIds?.forEach((id) => {
    if (!sourceIds.has(id)) errors.push(`node ${node.id} references missing source ${id}`)
  })
  node.claimIds?.forEach((id) => {
    if (!claimIds.has(id)) errors.push(`node ${node.id} references missing claim ${id}`)
  })
  node.timelineIds?.forEach((id) => {
    if (!timelineIds.has(id)) errors.push(`node ${node.id} references missing timeline ${id}`)
  })
  if (nodeIds.has(node.id)) {
    errors.push(`duplicate node id ${node.id}`)
  }
  nodeIds.add(node.id)
})

if (graph.nodes.length < 60 || graph.nodes.length > 100) {
  errors.push(`graph node count expected 60-100, got ${graph.nodes.length}`)
}

graph.edges.forEach((edge, index) => {
  if (!nodeIds.has(edge.from)) {
    errors.push(`edge ${index} references missing from node ${edge.from}`)
  }
  if (!nodeIds.has(edge.to)) {
    errors.push(`edge ${index} references missing to node ${edge.to}`)
  }
})

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}

console.log(
  `Claude Code data ok: ${sources.length} sources, ${timeline.length} timeline items, ${claims.length} claims, ${graph.nodes.length} graph nodes, ${graph.edges.length} edges.`,
)
