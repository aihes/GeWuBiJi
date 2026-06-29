'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import KnowledgeMap from '@/components/claude-code/KnowledgeMap'
import type {
  ClaudeClaim,
  ClaudeCodeSiteData,
  ClaudeGraphNode,
  ClaudeSource,
  ClaudeTimelineItem,
  GraphNodeKind,
} from '@/lib/claude-code-site'

interface ClaudeCodeWorkbenchProps {
  data: ClaudeCodeSiteData
}

const viewOptions: { key: 'all' | GraphNodeKind; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'person', label: '人物' },
  { key: 'timeline', label: '时间' },
  { key: 'mechanism', label: '机制' },
  { key: 'workflow', label: '工作流' },
  { key: 'competitor', label: '竞品' },
  { key: 'source', label: '资料' },
]

const kindLabels: Record<string, string> = {
  core: '核心',
  cluster: '分区',
  person: '人物',
  timeline: '时间线',
  mechanism: '核心机制',
  workflow: '工作流',
  competitor: '竞品',
  source: '资料',
}

function dateYear(date: string) {
  const match = date.match(/\d{4}/)
  return match ? Number(match[0]) : 2026
}

function uniqueById<T extends { id: string }>(items: T[]) {
  return Array.from(new Map(items.map((item) => [item.id, item])).values())
}

export default function ClaudeCodeWorkbench({ data }: ClaudeCodeWorkbenchProps) {
  const [view, setView] = useState<'all' | GraphNodeKind>('all')
  const [query, setQuery] = useState('')
  const [maxYear, setMaxYear] = useState(2026)
  const [activeNodeId, setActiveNodeId] = useState('claude-code')

  const sourcesById = useMemo(() => new Map(data.sources.map((source) => [source.id, source])), [data.sources])
  const claimsById = useMemo(() => new Map(data.claims.map((claim) => [claim.id, claim])), [data.claims])
  const timelineById = useMemo(() => new Map(data.timeline.map((item) => [item.id, item])), [data.timeline])
  const nodesById = useMemo(() => new Map(data.graph.nodes.map((node) => [node.id, node])), [data.graph.nodes])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const node = params.get('node')
    const nextView = params.get('view') as 'all' | GraphNodeKind | null

    if (node && nodesById.has(node)) {
      setActiveNodeId(node)
    }

    if (nextView && viewOptions.some((option) => option.key === nextView)) {
      setView(nextView)
    }
  }, [nodesById])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    params.set('node', activeNodeId)
    params.set('view', view)
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`)
  }, [activeNodeId, view])

  const activeNode = nodesById.get(activeNodeId) || data.graph.nodes[0]

  const filteredNodes = useMemo(() => {
    const needle = query.trim().toLowerCase()

    return data.graph.nodes.filter((node) => {
      if (view !== 'all' && node.kind !== view) return false

      const relatedSources = (node.sourceIds || []).map((id) => sourcesById.get(id)).filter(Boolean) as ClaudeSource[]
      const relatedTimeline = (node.timelineIds || []).map((id) => timelineById.get(id)).filter(Boolean) as ClaudeTimelineItem[]
      const nodeYear = relatedTimeline[0]?.date ? dateYear(relatedTimeline[0].date) : 2026

      if (node.kind === 'timeline' && nodeYear > maxYear) return false

      if (!needle) return true

      const haystack = [
        node.label,
        node.summary,
        node.kind,
        ...relatedSources.flatMap((source) => [source.title, source.source, ...source.people, ...source.themes]),
        ...relatedTimeline.flatMap((item) => [item.title, item.summary, item.group]),
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(needle)
    })
  }, [data.graph.nodes, maxYear, query, sourcesById, timelineById, view])

  const visibleNodeIds = useMemo(() => {
    const visible = new Set(filteredNodes.map((node) => node.id))
    visible.add('claude-code')

    data.graph.edges.forEach((edge) => {
      if (visible.has(edge.from)) visible.add(edge.to)
      if (visible.has(edge.to)) visible.add(edge.from)
    })

    return Array.from(visible)
  }, [data.graph.edges, filteredNodes])

  const related = useMemo(() => {
    const sourceIds = new Set(activeNode.sourceIds || [])
    const claimIds = new Set(activeNode.claimIds || [])
    const timelineIds = new Set(activeNode.timelineIds || [])

    data.graph.edges.forEach((edge) => {
      if (edge.from !== activeNode.id && edge.to !== activeNode.id) return

      const neighbor = nodesById.get(edge.from === activeNode.id ? edge.to : edge.from)
      neighbor?.sourceIds?.forEach((id) => sourceIds.add(id))
      neighbor?.claimIds?.forEach((id) => claimIds.add(id))
      neighbor?.timelineIds?.forEach((id) => timelineIds.add(id))
    })

    return {
      sources: uniqueById(Array.from(sourceIds).map((id) => sourcesById.get(id)).filter(Boolean) as ClaudeSource[]).slice(0, 6),
      claims: uniqueById(Array.from(claimIds).map((id) => claimsById.get(id)).filter(Boolean) as ClaudeClaim[]).slice(0, 4),
      timeline: uniqueById(Array.from(timelineIds).map((id) => timelineById.get(id)).filter(Boolean) as ClaudeTimelineItem[]).slice(0, 4),
    }
  }, [activeNode, claimsById, data.graph.edges, nodesById, sourcesById, timelineById])

  const onSelectNode = useCallback((nodeId: string) => {
    setActiveNodeId(nodeId)
  }, [])

  return (
    <div className="mx-auto grid w-full max-w-[1480px] gap-5 px-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
      <section className="min-w-0">
        <div className="mb-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
          <label className="block">
            <span className="sr-only">搜索知识地图</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 w-full rounded-[6px] border border-white/10 bg-white/[0.055] px-3 font-mono text-sm text-[#f1f8f2] outline-none transition focus:border-[#a78bfa]/70 focus:bg-white/[0.075]"
              placeholder="搜索人物、机制、访谈"
            />
          </label>

          <label className="flex h-11 items-center gap-3 rounded-[6px] border border-white/10 bg-white/[0.055] px-3">
            <span className="whitespace-nowrap font-mono text-xs uppercase text-[#cad8d0]/62">Year</span>
            <input
              type="range"
              min="2024"
              max="2026"
              value={maxYear}
              onChange={(event) => setMaxYear(Number(event.target.value))}
              className="min-w-0 flex-1 accent-[#a78bfa]"
            />
            <span className="w-10 text-right font-mono text-xs text-[#f1f8f2]">{maxYear}</span>
          </label>
        </div>

        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {viewOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setView(option.key)}
              className={`shrink-0 rounded-[5px] border px-3 py-2 font-mono text-xs transition active:translate-y-px ${
                view === option.key
                  ? 'border-[#a78bfa]/80 bg-[#a78bfa] text-[#14201b]'
                  : 'border-white/10 bg-white/[0.045] text-[#d7e4dc]/76 hover:border-[#a78bfa]/45 hover:text-[#f1f8f2]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <KnowledgeMap
          nodes={data.graph.nodes}
          edges={data.graph.edges}
          activeNodeId={activeNode.id}
          visibleNodeIds={visibleNodeIds}
          onSelectNode={onSelectNode}
        />

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredNodes.slice(0, 8).map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveNodeId(node.id)}
              className="group min-h-[88px] rounded-[6px] border border-white/10 bg-white/[0.035] p-3 text-left transition hover:border-[#a78bfa]/45 hover:bg-white/[0.06] active:translate-y-px"
            >
              <span className="font-mono text-[10px] uppercase text-[#a78bfa]/62">{kindLabels[node.kind]}</span>
              <span className="mt-2 block text-sm font-semibold leading-snug text-[#f1f8f2] group-hover:text-[#fff4ce]">
                {node.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <aside className="min-w-0 rounded-[8px] border border-white/10 bg-[#1b1626]/92 p-5 text-[#edf7ef] shadow-[0_30px_90px_-65px_rgba(0,0,0,0.85)] lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-xs uppercase text-[#a78bfa]/70">{kindLabels[activeNode.kind]}</p>
            <h2 className="mt-2 text-2xl font-semibold leading-tight text-[#fbfff9]">{activeNode.label}</h2>
          </div>
          <span className="rounded-[4px] border border-white/10 px-2 py-1 font-mono text-xs text-[#d7e4dc]/68">
            {String(activeNode.weight).padStart(2, '0')}
          </span>
        </div>

        <p className="mt-5 text-sm leading-7 text-[#d7e4dc]/78">{activeNode.summary}</p>

        {related.claims.length > 0 && (
          <section className="mt-7">
            <h3 className="font-mono text-xs uppercase text-[#a78bfa]/70">Claims</h3>
            <div className="mt-3 space-y-3">
              {related.claims.map((claim) => (
                <article key={claim.id} className="border-l border-[#a78bfa]/35 pl-3">
                  <p className="text-sm font-semibold leading-6 text-[#fbfff9]">{claim.title}</p>
                  <p className="mt-1 text-xs leading-6 text-[#d7e4dc]/66">{claim.summary}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {related.timeline.length > 0 && (
          <section className="mt-7">
            <h3 className="font-mono text-xs uppercase text-[#a78bfa]/70">Timeline</h3>
            <div className="mt-3 space-y-3">
              {related.timeline.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-[6px] border border-white/10 bg-white/[0.035] p-3 hover:border-[#a78bfa]/35"
                >
                  <p className="font-mono text-xs text-[#d7e4dc]/58">{item.date}</p>
                  <p className="mt-1 text-sm font-semibold text-[#fbfff9]">{item.title}</p>
                  <p className="mt-1 text-xs leading-5 text-[#d7e4dc]/66">{item.summary}</p>
                </a>
              ))}
            </div>
          </section>
        )}

        {related.sources.length > 0 && (
          <section className="mt-7">
            <h3 className="font-mono text-xs uppercase text-[#a78bfa]/70">Sources</h3>
            <div className="mt-3 space-y-3">
              {related.sources.map((source) => (
                <a
                  key={source.id}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-[6px] border border-white/10 bg-white/[0.035] p-3 hover:border-[#a78bfa]/35"
                >
                  <p className="font-mono text-[11px] uppercase text-[#d7e4dc]/58">
                    {source.date} / {source.source}
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-6 text-[#fbfff9]">{source.title}</p>
                  <p className="mt-2 text-xs leading-5 text-[#d7e4dc]/62">
                    {source.people.join(', ')} / {source.hasAudio ? 'audio archived' : 'text only'} / subtitles {source.subtitles}
                  </p>
                </a>
              ))}
            </div>
          </section>
        )}
      </aside>
    </div>
  )
}
