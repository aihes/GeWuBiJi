'use client'

import dynamic from 'next/dynamic'

// client 边界：dynamic ssr:false 加载 PixiJS 循环图（服务端不渲染 canvas）
const AgentLoop = dynamic(() => import('@/components/claude-code/AgentLoop'), {
  ssr: false,
  loading: () => (
    <figure className="cc-fig" style={{ marginTop: '1.8em' }}>
      <div className="cc-mech" style={{ padding: '0.6em' }}>
        <div className="grid min-h-[180px] place-items-center">
          <p className="font-mono text-xs uppercase text-[var(--cc-primary)]/80">Loading agent loop…</p>
        </div>
      </div>
    </figure>
  ),
})

export default function AgentLoopSection() {
  return <AgentLoop />
}
