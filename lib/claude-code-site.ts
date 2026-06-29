import sourcesJson from '@/data/claude-code/sources.json'
import timelineJson from '@/data/claude-code/timeline.json'
import claimsJson from '@/data/claude-code/claims.json'
import graphJson from '@/data/claude-code/graph.json'

export type SourcePriority = 'high' | 'medium' | 'low'

export interface ClaudeSource {
  id: string
  date: string
  people: string[]
  source: string
  title: string
  kind: string
  priority: SourcePriority
  url: string
  localText: string
  hasAudio: boolean
  audioNote: string
  subtitles: number
  themes: string[]
}

export interface ClaudeTimelineItem {
  id: string
  date: string
  group: string
  title: string
  summary: string
  url: string
}

export interface ClaudeClaim {
  id: string
  title: string
  summary: string
  evidenceIds: string[]
  themes: string[]
}

export type GraphNodeKind =
  | 'core'
  | 'cluster'
  | 'person'
  | 'timeline'
  | 'mechanism'
  | 'workflow'
  | 'competitor'
  | 'source'

export interface ClaudeGraphNode {
  id: string
  label: string
  kind: GraphNodeKind
  group: string
  x: number
  y: number
  weight: number
  summary: string
  sourceIds?: string[]
  claimIds?: string[]
  timelineIds?: string[]
}

export interface ClaudeGraphEdge {
  from: string
  to: string
  type: string
}

export interface ClaudeGraph {
  nodes: ClaudeGraphNode[]
  edges: ClaudeGraphEdge[]
}

export interface ClaudeCodeSiteData {
  sources: ClaudeSource[]
  timeline: ClaudeTimelineItem[]
  claims: ClaudeClaim[]
  graph: ClaudeGraph
}

export const claudeCodeSiteData: ClaudeCodeSiteData = {
  sources: sourcesJson as ClaudeSource[],
  timeline: timelineJson as ClaudeTimelineItem[],
  claims: claimsJson as ClaudeClaim[],
  graph: graphJson as ClaudeGraph,
}

export const claudeCodeStats = {
  sourceCount: claudeCodeSiteData.sources.length,
  audioCount: claudeCodeSiteData.sources.filter((source) => source.hasAudio).length,
  subtitleCount: claudeCodeSiteData.sources.reduce((sum, source) => sum + source.subtitles, 0),
  graphNodeCount: claudeCodeSiteData.graph.nodes.length,
  claimCount: claudeCodeSiteData.claims.length,
}

export function getSourceById(id: string) {
  return claudeCodeSiteData.sources.find((source) => source.id === id)
}

export function getClaimById(id: string) {
  return claudeCodeSiteData.claims.find((claim) => claim.id === id)
}

export function getTimelineById(id: string) {
  return claudeCodeSiteData.timeline.find((item) => item.id === id)
}

export function getNodeById(id: string) {
  return claudeCodeSiteData.graph.nodes.find((node) => node.id === id)
}
