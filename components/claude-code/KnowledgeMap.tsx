'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { ClaudeGraphEdge, ClaudeGraphNode } from '@/lib/claude-code-site'

interface KnowledgeMapProps {
  nodes: ClaudeGraphNode[]
  edges: ClaudeGraphEdge[]
  activeNodeId?: string
  visibleNodeIds: string[]
  onSelectNode: (nodeId: string) => void
}

const KIND_COLORS: Record<string, { fill: number; stroke: number; text: string }> = {
  core: { fill: 0xa78bfa, stroke: 0xd5c7ff, text: '#f3edff' },
  cluster: { fill: 0x8bd0c4, stroke: 0xd6fff3, text: '#e8fff8' },
  person: { fill: 0xe9b872, stroke: 0xffedc2, text: '#fff3dc' },
  timeline: { fill: 0x8f86c7, stroke: 0xd9d4ff, text: '#e8e4ff' },
  mechanism: { fill: 0x8aa6ff, stroke: 0xe0e7ff, text: '#e6ebff' },
  workflow: { fill: 0xffb079, stroke: 0xffe0c4, text: '#ffe7d5' },
  competitor: { fill: 0xe0715f, stroke: 0xffcbc2, text: '#ffe0db' },
  source: { fill: 0xb8aecb, stroke: 0xece6ff, text: '#f1edff' },
}

function nodeRadius(node: ClaudeGraphNode) {
  return Math.max(18, Math.min(56, 14 + node.weight * 5))
}

function trimLabel(label: string) {
  if (label.length <= 18) return label
  return `${label.slice(0, 17)}...`
}

export default function KnowledgeMap({
  nodes,
  edges,
  activeNodeId,
  visibleNodeIds,
  onSelectNode,
}: KnowledgeMapProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  const visibleSet = useMemo(() => new Set(visibleNodeIds), [visibleNodeIds])

  useEffect(() => {
    let destroyed = false
    let app: any
    let mountedHost: HTMLDivElement | null = null

    async function mountPixi() {
      const host = hostRef.current
      if (!host) return
      mountedHost = host

      try {
        setStatus('loading')
        const PIXI = await import('pixi.js')
        const { Viewport } = await import('pixi-viewport')

        if (destroyed || !hostRef.current) return

        app = new PIXI.Application()
        await app.init({
          resizeTo: host,
          backgroundAlpha: 0,
          antialias: true,
          autoDensity: true,
          resolution: Math.min(window.devicePixelRatio || 1, 2),
        })

        if (destroyed) {
          app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true })
          return
        }

        app.canvas.className = 'claude-map-canvas'
        host.appendChild(app.canvas)

        const viewport: any = new Viewport({
          screenWidth: host.clientWidth,
          screenHeight: host.clientHeight,
          worldWidth: 2500,
          worldHeight: 1850,
          events: app.renderer.events,
        })

        app.stage.addChild(viewport)
        viewport.drag().pinch().wheel().decelerate()

        if (typeof viewport.clampZoom === 'function') {
          viewport.clampZoom({ minScale: 0.28, maxScale: 1.85 })
        }

        const initialZoom = Math.min(host.clientWidth / 2500, host.clientHeight / 1850) * (host.clientWidth < 768 ? 1.05 : 1.22)
        if (typeof viewport.setZoom === 'function') {
          viewport.setZoom(Math.max(0.36, Math.min(0.82, initialZoom)))
        }
        if (typeof viewport.moveCenter === 'function') {
          viewport.moveCenter(1200, 900)
        }

        const nodeById = new Map(nodes.map((node) => [node.id, node]))
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        const field = new PIXI.Graphics()
        field.rect(0, 0, 2500, 1850)
        field.fill({ color: 0x131019, alpha: 0.98 })

        for (let x = 120; x < 2500; x += 120) {
          field.moveTo(x, 80)
          field.lineTo(x, 1770)
        }
        for (let y = 120; y < 1850; y += 120) {
          field.moveTo(80, y)
          field.lineTo(2420, y)
        }
        field.stroke({ width: 1, color: 0x89a69b, alpha: 0.06 })
        viewport.addChild(field)

        const edgeLayer = new PIXI.Container()
        const nodeLayer = new PIXI.Container()
        viewport.addChild(edgeLayer)
        viewport.addChild(nodeLayer)

        edges.forEach((edge) => {
          const from = nodeById.get(edge.from)
          const to = nodeById.get(edge.to)
          if (!from || !to) return

          const visible = visibleSet.has(from.id) && visibleSet.has(to.id)
          const active = activeNodeId && (edge.from === activeNodeId || edge.to === activeNodeId)
          const line = new PIXI.Graphics()

          line.moveTo(from.x, from.y)
          line.lineTo(to.x, to.y)
          line.stroke({
            width: active ? 3 : 1.2,
            color: active ? 0xf2c078 : 0x7b6fa3,
            alpha: visible ? (active ? 0.72 : 0.22) : 0.04,
          })
          edgeLayer.addChild(line)
        })

        const animatedNodes: any[] = []

        nodes.forEach((node) => {
          const visible = visibleSet.has(node.id)
          const active = activeNodeId === node.id
          const colors = KIND_COLORS[node.kind] || KIND_COLORS.source
          const radius = nodeRadius(node)

          const container = new PIXI.Container()
          container.x = node.x
          container.y = node.y
          container.alpha = visible ? 1 : 0.15
          container.eventMode = 'static'
          container.cursor = 'pointer'

          const halo = new PIXI.Graphics()
          halo.circle(0, 0, radius + (active ? 14 : 8))
          halo.fill({ color: colors.fill, alpha: active ? 0.16 : 0.055 })
          container.addChild(halo)

          const dot = new PIXI.Graphics()
          dot.circle(0, 0, radius)
          dot.fill({ color: colors.fill, alpha: node.kind === 'core' ? 0.92 : 0.76 })
          dot.stroke({
            width: active ? 4 : node.kind === 'cluster' ? 2.5 : 1.5,
            color: active ? 0xffe1a3 : colors.stroke,
            alpha: active ? 0.95 : 0.64,
          })
          container.addChild(dot)

          const label = new PIXI.Text({
            text: trimLabel(node.label),
            style: {
              fontFamily: 'JetBrains Mono, IBM Plex Sans, sans-serif',
              fontSize: node.kind === 'core' ? 26 : node.kind === 'cluster' ? 18 : 13,
              fontWeight: node.kind === 'core' || node.kind === 'cluster' ? '700' : '600',
              fill: active ? '#fff5d2' : colors.text,
              align: 'center',
            },
          })
          label.anchor.set(0.5, 0)
          label.y = radius + 9
          label.alpha = visible ? 0.96 : 0.32
          container.addChild(label)

          container.on('pointerdown', () => {
            onSelectNode(node.id)
          })

          if (active && typeof viewport.moveCenter === 'function') {
            viewport.moveCenter(node.x, node.y)
          }

          nodeLayer.addChild(container)
          animatedNodes.push({ container, baseScale: active ? 1.08 : 1, phase: (node.x + node.y) / 170 })
        })

        if (!reducedMotion) {
          app.ticker.add((ticker: any) => {
            const elapsed = ticker.lastTime / 1000
            animatedNodes.forEach(({ container, baseScale, phase }) => {
              const pulse = Math.sin(elapsed * 0.8 + phase) * 0.018
              container.scale.set(baseScale + pulse)
            })
          })
        }

        setStatus('ready')
      } catch (error) {
        console.error(error)
        setStatus('error')
      }
    }

    mountPixi()

    return () => {
      destroyed = true
      if (app) {
        app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true })
      }
      if (mountedHost) {
        mountedHost.replaceChildren()
      }
    }
  }, [activeNodeId, edges, nodes, onSelectNode, visibleSet])

  return (
    <div className="relative min-h-[520px] overflow-hidden rounded-[8px] border border-white/10 bg-[#131019] shadow-[0_30px_90px_-65px_rgba(0,0,0,0.9)] md:min-h-[680px]">
      <div ref={hostRef} className="absolute inset-0" />
      {status !== 'ready' && (
        <div className="absolute inset-0 grid place-items-center bg-[#131019]">
          <div className="w-full max-w-sm px-6">
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-2/3 animate-[claude-map-load_1.4s_ease-in-out_infinite] rounded-full bg-[#a78bfa]" />
            </div>
            <p className="mt-4 font-mono text-xs uppercase text-[#a78bfa]/80">
              {status === 'error' ? 'Map fallback ready' : 'Loading knowledge map'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
