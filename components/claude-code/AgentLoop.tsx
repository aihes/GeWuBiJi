'use client'

import { useEffect, useRef, useState } from 'react'

// Explore → Plan → Execute → Verify 循环的可视化（PixiJS，client-only，卸载 destroy）。
// 注意：pixi.js 只在 useEffect 内 dynamic import，保证 SSR 安全。
interface Step {
  key: string
  label: string
  desc: string
  color: number
}

const STEPS: Step[] = [
  { key: 'explore', label: 'Explore', desc: '读代码库、找关键文件，不直接改。', color: 0xa78bfa },
  { key: 'plan', label: 'Plan', desc: '形成计划，交给人类审查、可否决。', color: 0x8bd0c4 },
  { key: 'execute', label: 'Execute', desc: '按批准的计划改代码、跑命令。', color: 0xf2c078 },
  { key: 'verify', label: 'Verify', desc: '跑测试 / lint / typecheck，失败就回头迭代。', color: 0xe0715f },
]

export default function AgentLoop() {
  const hostRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let destroyed = false
    let app: any
    let mountedHost: HTMLDivElement | null = null
    let raf = 0

    async function mount() {
      const host = hostRef.current
      if (!host) return
      mountedHost = host
      try {
        setStatus('loading')
        const PIXI = await import('pixi.js')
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

        const W = host.clientWidth || 720
        const H = host.clientHeight || 180
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        const g = new PIXI.Graphics()
        // 节点坐标（4 个均匀分布）
        const pad = 90
        const gap = (W - pad * 2) / (STEPS.length - 1)
        const cy = H / 2
        const pts = STEPS.map((_, i) => ({ x: pad + gap * i, y: cy }))

        // 连接箭头（直线 + 箭头头）
        const drawArrow = (from: number, to: number, alpha: number) => {
          const a = pts[from]
          const b = pts[to]
          g.moveTo(a.x + 26, a.y)
          g.lineTo(b.x - 26, b.y)
          g.stroke({ width: 2, color: 0x6f6a8a, alpha })
          // 箭头头
          g.moveTo(b.x - 26, b.y)
          g.lineTo(b.x - 34, b.y - 5)
          g.moveTo(b.x - 26, b.y)
          g.lineTo(b.x - 34, b.y + 5)
          g.stroke({ width: 2, color: 0x6f6a8a, alpha })
        }
        for (let i = 0; i < STEPS.length - 1; i++) drawArrow(i, i + 1, 0.5)
        // 回环箭头 verify -> explore（下方弧线）
        g.moveTo(pts[3].x, pts[3].y + 26)
        g.bezierCurveTo(pts[3].x, H - 18, pts[0].x, H - 18, pts[0].x, pts[0].y + 26)
        g.stroke({ width: 1.5, color: 0x6f6a8a, alpha: 0.32 })
        g.moveTo(pts[0].x, pts[0].y + 26)
        g.lineTo(pts[0].x - 5, pts[0].y + 18)
        g.moveTo(pts[0].x, pts[0].y + 26)
        g.lineTo(pts[0].x + 5, pts[0].y + 18)
        g.stroke({ width: 1.5, color: 0x6f6a8a, alpha: 0.32 })

        app.stage.addChild(g)

        // 节点 + 标签
        const containers: any[] = []
        STEPS.forEach((step, i) => {
          const c = new PIXI.Container()
          c.x = pts[i].x
          c.y = pts[i].y
          c.eventMode = 'static'
          c.cursor = 'pointer'
          const halo = new PIXI.Graphics()
          halo.circle(0, 0, 30)
          halo.fill({ color: step.color, alpha: 0.08 })
          c.addChild(halo)
          const dot = new PIXI.Graphics()
          dot.circle(0, 0, 22)
          dot.fill({ color: step.color, alpha: 0.92 })
          dot.stroke({ width: 2, color: 0x1b1626, alpha: 1 })
          c.addChild(dot)
          const label = new PIXI.Text({
            text: step.label,
            style: { fontFamily: 'JetBrains Mono, monospace', fontSize: 13, fontWeight: '600', fill: '#fbfff9', align: 'center' },
          })
          label.anchor.set(0.5, 0.5)
          c.addChild(label)
          c.on('pointerdown', () => setActive(i))
          app.stage.addChild(c)
          containers.push({ c, halo, dot, color: step.color, baseScale: 1, phase: i })
        })

        // 沿路径运动的高亮点
        const pulse = new PIXI.Graphics()
        pulse.circle(0, 0, 5)
        pulse.fill({ color: 0xa78bfa, alpha: 0.9 })
        app.stage.addChild(pulse)

        // 路径点序列（含回环到起点的近似直线段）
        const path = [...pts, { x: pts[0].x, y: pts[0].y }]
        const segLen = 1 / (path.length - 1)

        if (!reduced) {
          app.ticker.add((ticker: any) => {
            const t = (ticker.lastTime / 1000 / 6) % 1 // 6s 一圈
            const seg = Math.min(path.length - 2, Math.floor(t / segLen))
            const local = (t - seg * segLen) / segLen
            const a = path[seg]
            const b = path[seg + 1]
            pulse.x = a.x + (b.x - a.x) * local
            pulse.y = a.y + (b.y - a.y) * local
            // 节点呼吸
            const el = ticker.lastTime / 1000
            containers.forEach(({ c, baseScale, phase }) => {
              const p = Math.sin(el * 1.4 + phase * 1.3) * 0.03
              c.scale.set(baseScale + p)
            })
          })
        } else {
          // reduced motion：静态放置 pulse 在 explore
          pulse.x = pts[0].x
          pulse.y = pts[0].y
        }

        setStatus('ready')
      } catch (e) {
        console.error(e)
        setStatus('error')
      }
    }

    mount()

    return () => {
      destroyed = true
      cancelAnimationFrame(raf)
      if (app) app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true })
      if (mountedHost) mountedHost.replaceChildren()
    }
  }, [])

  return (
    <figure className="cc-fig" style={{ marginTop: '1.8em' }}>
      <div className="cc-mech" style={{ padding: '0.6em' }}>
        <div ref={hostRef} className="relative min-h-[180px] w-full" />
        {status !== 'ready' && (
          <div className="grid min-h-[180px] place-items-center">
            <p className="font-mono text-xs uppercase text-[var(--cc-primary)]/80">
              {status === 'error' ? '循环图降级为静态' : 'Loading agent loop…'}
            </p>
          </div>
        )}
      </div>
      <figcaption>
        图 7 · Claude Code 的核心循环：Explore → Plan → Execute → Verify（点击节点看说明）。{STEPS[active].label}：{STEPS[active].desc}
      </figcaption>
    </figure>
  )
}
