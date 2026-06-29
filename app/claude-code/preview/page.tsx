import type { Metadata } from 'next'
import { claudeCodeSiteData, claudeCodeStats } from '@/lib/claude-code-site'
import ResearchMode from '@/components/claude-code/ResearchMode'

export const metadata: Metadata = {
  title: 'Claude Code 的一切 · 新首屏预览',
  description: '问题路由器 + 三条主线 + A/B/C 证据等级 + 研究地图。新交互骨架预览。',
}

// ── 证据等级（P2 会落到 Claim 数据模型；预览阶段先本地映射示意） ──────────────
type EvidenceLevel = 'A' | 'B' | 'C'

const claimLevel: Record<string, EvidenceLevel> = {
  'claim-terminal-first': 'A',
  'claim-plan-mode': 'A',
  'claim-antfooding': 'A',
  'claim-safety': 'A',
  'claim-context-is-operating-system': 'B',
  'claim-product-speed': 'B',
  'claim-subagents': 'B',
  'claim-coding-solved': 'B',
  'claim-side-project': 'B',
}

// A=primary 紫（直接证据）· B=tertiary 琥珀（归纳）· C=danger 朱红（本文判断）；均深色字过 WCAG AA
const levelMeta: Record<EvidenceLevel, { label: string; note: string; badge: string; ring: string }> = {
  A: {
    label: 'A',
    note: '直接证据 · 作者访谈 / 官方文档 / 官方博客原话支撑',
    badge: 'bg-[var(--cc-primary)] text-[var(--cc-bg)]',
    ring: 'ring-[var(--cc-primary)]/40',
  },
  B: {
    label: 'B',
    note: '多材料归纳 · 非某一句原话，但多条材料共同指向',
    badge: 'bg-[var(--cc-tertiary)] text-[var(--cc-bg)]',
    ring: 'ring-[var(--cc-tertiary)]/40',
  },
  C: {
    label: 'C',
    note: '本文分析判断 · 可被证据支持，但不伪装成作者原话',
    badge: 'bg-[var(--cc-danger)] text-[var(--cc-bg)]',
    ring: 'ring-[var(--cc-danger)]/40',
  },
}

function getClaim(id: string) {
  return claudeCodeSiteData.claims.find((c) => c.id === id)
}

// ── 首屏问题卡 ──────────────────────────────────────────────────────────────
const questions = [
  {
    no: '01',
    question: '它为什么突然这么火？',
    promise: '5 分钟看清 Claude Code 从内部 side project 到终端 agent 标准件的来路。',
    minutes: '5 min',
    depth: '入门',
    people: ['Boris Cherny', 'Cat Wu'],
    route: '起源',
  },
  {
    no: '02',
    question: '它到底怎么工作？',
    promise: '理解 terminal、harness、context、Plan Mode、verification 如何连成一套系统。',
    minutes: '12 min',
    depth: '中高',
    people: ['Boris Cherny', 'Thariq Shihipar'],
    route: '工作流',
  },
  {
    no: '03',
    question: '它和 Cursor / Codex 差在哪？',
    promise: '竞争不是补全，而是谁在定义 agent 的长期工作场。给出可比较的坐标系。',
    minutes: '6 min',
    depth: '中',
    people: ['行业坐标'],
    route: '竞品',
  },
  {
    no: '04',
    question: '我该怎么用到自己的项目？',
    promise: '从 30 分钟上手到团队工程规范，把理解落到可执行的使用路径。',
    minutes: '按需',
    depth: '入门',
    people: ['实战目录'],
    route: '实践',
  },
]

// ── 三条主线（每条挂真实 claim 作为关键判断） ────────────────────────────────
const storyLines = [
  {
    no: '01',
    label: '起源',
    title: '为什么是终端里的 agent',
    thesis: 'Claude Code 的核心不是 IDE，而是 harness——把 agent 放进真实工程环境。',
    claimIds: ['claim-terminal-first', 'claim-side-project'],
  },
  {
    no: '02',
    label: '工作流',
    title: '从写代码到管 agent',
    thesis: 'Plan Mode、context engineering、subagents 把开发动作改造成「探索→计划→执行→验证」。',
    claimIds: ['claim-plan-mode', 'claim-context-is-operating-system', 'claim-subagents'],
  },
  {
    no: '03',
    label: '未来',
    title: 'coding is solved 之后，工程师还剩什么',
    thesis: '瓶颈从写代码转向验证、拆任务、定义标准、审查和系统设计。',
    claimIds: ['claim-coding-solved', 'claim-safety'],
  },
]

// ── 本文 C 级判断（站点的核心观点） ──────────────────────────────────────────
const cLevelClaims = [
  {
    title: 'Claude Code 是 AI-native engineering 的操作系统原型。',
    detail: '它不是一个更聪明的补全工具，而是 agent 长期、可控、可验证地住在工程现场的工作台。',
    disputed: '「操作系统」是比喻，不是 Anthropic 的官方定位；可争议。',
  },
  {
    title: 'Claude Code、Cursor、Codex 的竞争不是补全，而是谁定义 agent 工作场。',
    detail: '比较的轴应是「agent 能在哪个环境里长期、可控、可验证地完成任务」。',
    disputed: '市场也可能被「补全体验」短期驱动，本文判断偏长期。',
  },
]

const stat = (value: number | string, label: string) => (
  <div className="border-l border-white/10 pl-4">
    <dd className="font-mono text-2xl font-semibold text-[var(--cc-text)]">{value}</dd>
    <dt className="mt-1 font-mono text-[10px] uppercase tracking-wide text-[var(--cc-faint)]">{label}</dt>
  </div>
)

export default function ClaudeCodePreviewPage() {
  return (
    <div className="cc-site min-h-screen bg-[var(--cc-bg)] text-[var(--cc-muted)] selection:bg-[var(--cc-primary)]/30">
      {/* ── 预览横幅（仅预览路由用，正式上线移除） ── */}
      <div className="border-b border-[var(--cc-tertiary)]/25 bg-[var(--cc-tertiary)]/[0.06]">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-6 py-2 font-mono text-[11px] uppercase tracking-wide text-[var(--cc-tertiary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--cc-tertiary)]" />
          预览 v2 · 紫色版 · 问题路由器 + 主线 + A/B/C 证据 + 可加载研究地图 · 按 DESIGN.md 实现
        </div>
      </div>

      {/* ── Hero：强判断 ── */}
      <header className="cc-glow relative overflow-hidden border-b border-white/10">
        <div className="relative mx-auto max-w-[1280px] px-6 pb-16 pt-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cc-primary)]">
            Claude Code 的一切 · Interactive Deep Research
          </p>
          <h1 className="mt-7 max-w-4xl font-serif text-5xl font-semibold leading-[1.08] tracking-tight text-[var(--cc-text)] md:text-6xl">
            不是更聪明的补全工具，
            <br />
            <span className="text-[var(--cc-primary)]">而是 AI-native engineering 的工作台原型。</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--cc-muted)]">
            操作手册 + 思想地图 + 证据库。先选一个你最想解决的问题，再顺着判断、证据、实战一路下潜。
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="/claude-code/essay"
              className="rounded-[8px] bg-[var(--cc-primary)] px-5 py-2.5 font-mono text-sm font-semibold text-[var(--cc-bg)] transition hover:bg-[var(--cc-primary-hover)] active:translate-y-px"
            >
              读深度长文 →
            </a>
            <a
              href="#questions"
              className="rounded-[8px] border border-white/15 bg-white/[0.04] px-5 py-2.5 font-mono text-sm font-semibold text-[var(--cc-text)] transition hover:border-[var(--cc-primary)]/50 hover:bg-white/[0.07] active:translate-y-px"
            >
              选择入口
            </a>
            <a
              href="#research"
              className="rounded-[8px] border border-white/15 bg-white/[0.04] px-5 py-2.5 font-mono text-sm font-semibold text-[var(--cc-text)] transition hover:border-[var(--cc-primary)]/50 hover:bg-white/[0.07] active:translate-y-px"
            >
              打开研究地图
            </a>
            <span className="ml-1 font-mono text-xs text-[var(--cc-faint)]">图谱点击后才加载（lazy）</span>
          </div>

          <dl className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {stat(claudeCodeStats.sourceCount, 'sources')}
            {stat(claudeCodeStats.claimCount, 'claims')}
            {stat(claudeCodeStats.graphNodeCount, 'graph nodes')}
            {stat('A · B · C', '证据等级')}
          </dl>
        </div>
      </header>

      {/* ── 问题路由器 ── */}
      <section id="questions" className="mx-auto max-w-[1280px] px-6 py-16">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cc-primary)]">Question Router</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[var(--cc-text)]">你想先解决哪个问题？</h2>
          </div>
          <p className="hidden max-w-xs text-right text-sm leading-6 text-[var(--cc-faint)] md:block">
            目录是作者视角，问题是用户视角。先选问题，再进入主线。
          </p>
        </div>

        <div className="mt-9 grid gap-4 md:grid-cols-2">
          {questions.map((q) => (
            <a
              key={q.no}
              href={`#route-${q.route}`}
              className="group rounded-[10px] border border-white/10 bg-[var(--cc-surface)] p-6 transition hover:border-[var(--cc-primary)]/45 hover:bg-[var(--cc-surface-raised)] active:translate-y-px"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--cc-primary)]/80">{q.no} / 问题入口</span>
                <span className="font-mono text-[11px] uppercase text-[var(--cc-faint)]">{q.minutes} · {q.depth}</span>
              </div>
              <h3 className="mt-5 text-2xl font-semibold leading-snug text-[var(--cc-text)] transition group-hover:text-[var(--cc-primary-hover)]">
                {q.question}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[var(--cc-muted)]">{q.promise}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="rounded-[4px] border border-[var(--cc-primary)]/30 bg-[var(--cc-primary)]/10 px-2 py-1 font-mono text-[11px] uppercase tracking-wide text-[var(--cc-primary)]">
                  → {q.route}
                </span>
                {q.people.map((p) => (
                  <span key={p} className="rounded-[4px] bg-white/[0.05] px-2 py-1 font-mono text-[11px] text-[var(--cc-muted)]">{p}</span>
                ))}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── 证据等级图例 ── */}
      <section className="border-y border-white/10 bg-[var(--cc-surface)]/60">
        <div className="mx-auto max-w-[1280px] px-6 py-12">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cc-primary)]">Evidence Levels</p>
          <h2 className="mt-3 font-serif text-2xl font-semibold text-[var(--cc-text)]">每个判断都标明它是硬证据，还是分析</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {(['A', 'B', 'C'] as EvidenceLevel[]).map((lvl) => (
              <div key={lvl} className="rounded-[8px] border border-white/10 bg-[var(--cc-bg)] p-5">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex h-7 w-7 items-center justify-center rounded-[4px] font-mono text-sm font-bold ${levelMeta[lvl].badge}`}>
                    {lvl}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wide text-[var(--cc-faint)]">level {lvl}</span>
                </div>
                <p className="mt-4 text-sm leading-6 text-[var(--cc-muted)]">{levelMeta[lvl].note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 三条主线 ── */}
      <section className="mx-auto max-w-[1280px] px-6 py-16">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cc-primary)]">Story Lines</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold text-[var(--cc-text)]">三条主线</h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--cc-muted)]">
          每条主线是一段可读的叙事：一句结论 → 几个关键判断 → 证据 → 实践。先得到可理解的判断，再按需追证据。
        </p>

        <div className="mt-9 grid gap-4 lg:grid-cols-3">
          {storyLines.map((line) => (
            <article key={line.no} id={`route-${line.label}`} className="flex flex-col rounded-[10px] border border-white/10 bg-[var(--cc-surface)] p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--cc-primary)]/80">{line.no} / {line.label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--cc-primary)]/60" />
              </div>
              <h3 className="mt-4 text-xl font-semibold leading-snug text-[var(--cc-text)]">{line.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[var(--cc-muted)]">{line.thesis}</p>

              <ul className="mt-5 space-y-3 border-t border-white/10 pt-5">
                {line.claimIds.map((id) => {
                  const claim = getClaim(id)
                  if (!claim) return null
                  const lvl = claimLevel[id] ?? 'B'
                  return (
                    <li key={id} className="group/claim">
                      <button className="flex w-full items-start gap-3 text-left">
                        <span className={`mt-0.5 inline-flex h-5 shrink-0 items-center justify-center rounded-[4px] px-1.5 font-mono text-[10px] font-bold ${levelMeta[lvl].badge}`}>
                          {lvl}
                        </span>
                        <span className="text-sm leading-6 text-[var(--cc-muted)] transition group-hover/claim:text-[var(--cc-primary-hover)]">
                          {claim.title}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              <div className="mt-6 flex items-center gap-4 border-t border-white/10 pt-5">
                <span className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--cc-primary)] transition hover:text-[var(--cc-primary-hover)]">查看证据</span>
                <span className="font-mono text-xs uppercase tracking-wide text-[var(--cc-faint)]">进入实践</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── 本文 C 级判断 + 证据抽屉示意 ── */}
      <section className="border-t border-white/10 bg-[var(--cc-surface)]/60">
        <div className="mx-auto max-w-[1280px] px-6 py-16">
          <div className="flex items-baseline gap-3">
            <span className="inline-flex h-7 items-center justify-center rounded-[4px] bg-[var(--cc-danger)] px-2 font-mono text-xs font-bold text-[var(--cc-bg)]">C</span>
            <h2 className="font-serif text-2xl font-semibold text-[var(--cc-text)]">本文分析判断（可争议）</h2>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--cc-muted)]">
            这一层是站点自己的观点。它能被证据支持，但不会伪装成作者原话。点开每个判断，看证据抽屉里的直接证据、归纳与可争议点。
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {cLevelClaims.map((c) => (
              <article key={c.title} className="rounded-[8px] border border-white/10 bg-[var(--cc-bg)] p-6">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 items-center justify-center rounded-[4px] bg-[var(--cc-danger)] px-1.5 font-mono text-[10px] font-bold text-[var(--cc-bg)]">C</span>
                  <span className="font-mono text-[11px] uppercase tracking-wide text-[var(--cc-faint)]">本文判断 · 可争议</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold leading-snug text-[var(--cc-text)]">{c.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--cc-muted)]">{c.detail}</p>
                <div className="mt-4 rounded-[6px] border border-[var(--cc-danger)]/25 bg-[var(--cc-danger)]/[0.07] px-3 py-2">
                  <p className="font-mono text-[11px] leading-5 text-[var(--cc-danger)]">⚠ 可争议 · {c.disputed}</p>
                </div>
                <button className="mt-4 font-mono text-xs font-semibold uppercase tracking-wide text-[var(--cc-primary)] transition hover:text-[var(--cc-primary-hover)]">
                  查看证据抽屉 →
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── 深度长文入口 ── */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-[1280px] px-6 py-16">
          <div className="cc-glow grid gap-8 rounded-[14px] border border-[var(--cc-primary)]/25 bg-[var(--cc-surface)] p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-12">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cc-primary)]">Deep Essay · 特稿</p>
              <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-[var(--cc-text)] md:text-4xl">
                Claude Code 解剖：一个 coding agent 是如何走进工程现场的
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--cc-muted)]">
                不想零散看？这是一篇基于 21 篇作者访谈逐字稿的深度特稿——用 Boris、Cat、Fiona、Thariq 的原话，从终端、harness、Plan Mode、antfooding、验证层一路解剖到 human-agent team。每个判断都标 A/B/C 证据等级。
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-wide text-[var(--cc-faint)]">
                <span>约 32 min</span>
                <span>· 7 章</span>
                <span className="flex items-center gap-1.5">
                  证据
                  <span className="ev ev-a">A</span>
                  <span className="ev ev-b">B</span>
                  <span className="ev ev-c">C</span>
                </span>
              </div>
            </div>
            <a
              href="/claude-code/essay"
              className="justify-self-start rounded-[8px] bg-[var(--cc-primary)] px-6 py-3 font-mono text-sm font-semibold text-[var(--cc-bg)] transition hover:bg-[var(--cc-primary-hover)] active:translate-y-px md:justify-self-end"
            >
              读全文 →
            </a>
          </div>
        </div>
      </section>

      {/* ── 研究模式（点击才 lazy load PixiJS 图谱） ── */}
      <div id="research" className="scroll-mt-4">
        <ResearchMode />
      </div>

      {/* ── 页脚 ── */}
      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-[1280px] px-6 py-10">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--cc-faint)]">
            预览 v2 · P0 问题路由器骨架 · {claudeCodeStats.sourceCount} sources / {claudeCodeStats.claimCount} claims / {claudeCodeStats.graphNodeCount} nodes
          </p>
        </div>
      </footer>

      {/* 移动端底部固定操作栏（仅小屏可见） */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-4 border-t border-white/10 bg-[var(--cc-bg)]/95 backdrop-blur md:hidden">
        {['路线', '证据', '模拟', '下一步'].map((t, i) => (
          <button
            key={t}
            className={`flex flex-col items-center gap-1 py-3 font-mono text-[11px] uppercase ${i === 0 ? 'bg-[var(--cc-primary)] text-[var(--cc-bg)]' : 'text-[var(--cc-muted)]'}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
            {t}
          </button>
        ))}
      </nav>
    </div>
  )
}
