'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { claudeCodeSiteData, claudeCodeStats } from '@/lib/claude-code-site'

// 只在用户打开研究模式后才加载 PixiJS 图谱工作台（client-only, ssr:false）
const ClaudeCodeWorkbench = dynamic(() => import('@/components/claude-code/ClaudeCodeWorkbench'), {
  ssr: false,
  loading: () => (
    <div className="grid min-h-[520px] place-items-center rounded-[8px] border border-white/10 bg-[var(--cc-surface)] md:min-h-[680px]">
      <div className="w-full max-w-sm px-6">
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 animate-[claude-map-load_1.4s_ease-in-out_infinite] rounded-full bg-[var(--cc-primary)]" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase text-[var(--cc-primary)]/80">Loading research map…</p>
      </div>
    </div>
  ),
})

export default function ResearchMode() {
  const [open, setOpen] = useState(false)

  if (open) {
    return (
      <section className="border-t border-white/10 bg-[var(--cc-bg)]">
        <div className="mx-auto max-w-[1280px] px-6 py-12">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cc-primary)]/80">Research Mode</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[var(--cc-text)]">研究地图</h2>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-[8px] border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs font-semibold uppercase text-[var(--cc-text)] transition hover:border-[var(--cc-primary)]/50 hover:bg-white/[0.07]"
            >
              收起地图 ✕
            </button>
          </div>
          <p className="mb-6 max-w-2xl text-sm leading-7 text-[var(--cc-muted)]/66">
            source · claim · person · timeline 的关系网络。拖拽、缩放、点击节点打开右侧证据。这是研究模式的工具，不是主阅读路径。
          </p>
          <ClaudeCodeWorkbench data={claudeCodeSiteData} />
        </div>
      </section>
    )
  }

  return (
    <section className="border-t border-white/10 bg-[var(--cc-surface)]">
      <div className="mx-auto max-w-[1280px] px-6 py-14">
        <div className="grid gap-6 rounded-[12px] border border-white/10 bg-[var(--cc-bg)] p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cc-secondary)]">Research Mode · 后置入口</p>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-[var(--cc-text)]">想钻到底？打开研究地图</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--cc-muted)]/66">
              知识图谱只在研究模式加载（client-only lazy load），首屏不等待 canvas。适合想找所有 Boris 访谈、看 Plan Mode 与 subagents 关系、从 source 反查 claims 的人。
            </p>
            <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px] uppercase text-[var(--cc-faint)]">
              <span className="rounded-[4px] border border-white/10 px-2 py-1">{claudeCodeStats.graphNodeCount} nodes</span>
              <span className="rounded-[4px] border border-white/10 px-2 py-1">{claudeCodeStats.sourceCount} sources</span>
              <span className="rounded-[4px] border border-white/10 px-2 py-1">{claudeCodeStats.claimCount} claims</span>
            </div>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="justify-self-start rounded-[8px] bg-[var(--cc-primary)] px-6 py-3 font-mono text-sm font-semibold text-[var(--cc-bg)] transition hover:bg-[var(--cc-primary-hover)] active:translate-y-px md:justify-self-end"
          >
            打开研究地图 →
          </button>
        </div>
      </div>
    </section>
  )
}
