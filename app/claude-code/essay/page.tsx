import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import gfm from 'remark-gfm'
import html from 'remark-html'
import type { Metadata } from 'next'
import Link from 'next/link'
import AgentLoopSection from '@/components/claude-code/AgentLoopSection'

export const dynamic = 'force-static'

interface EssaySection {
  id: string
  title: string
}

async function loadEssay() {
  const fullPath = path.join(process.cwd(), 'content/claude-code-essay.md')
  const raw = fs.readFileSync(fullPath, 'utf8')
  const { data, content } = matter(raw)

  const processed = await remark().use(gfm).use(html, { sanitize: false }).process(content)
  let htmlString = processed.toString()

  // 证据等级：[A]/[B]/[C] code span → 彩色徽章（可点击跳到附录证据表）
  htmlString = htmlString
    .replace(/<code>\[A\]<\/code>/g, '<a href="#evidence-table" class="ev ev-a" title="A · 直接证据 · 点击看证据表">A</a>')
    .replace(/<code>\[B\]<\/code>/g, '<a href="#evidence-table" class="ev ev-b" title="B · 多材料归纳 · 点击看证据表">B</a>')
    .replace(/<code>\[C\]<\/code>/g, '<a href="#evidence-table" class="ev ev-c" title="C · 本文分析判断 · 点击看证据表">C</a>')

  // 给 h2 注入锚点 id（按出现顺序），用于左侧目录
  const sections: EssaySection[] = []
  let idx = 0
  htmlString = htmlString.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, title) => {
    const id = `sec-${idx}`
    const cleanTitle = String(title).replace(/<[^>]+>/g, '').trim()
    sections.push({ id, title: cleanTitle })
    idx += 1
    return `<h2 id="${id}">${title}</h2>`
  })

  // 在 <!-- AGENT-LOOP --> 标记处切分，注入 PixiJS 互动循环组件
  const loopMarker = '<!-- AGENT-LOOP -->'
  const loopIdx = htmlString.indexOf(loopMarker)
  const htmlBefore = loopIdx >= 0 ? htmlString.slice(0, loopIdx) : htmlString
  const htmlAfter = loopIdx >= 0 ? htmlString.slice(loopIdx + loopMarker.length) : ''
  const hasLoop = loopIdx >= 0

  return { data: data as any, htmlBefore, htmlAfter, hasLoop, sections }
}

function loadEssayPackManifest() {
  try {
    const manifestPath = path.join(process.cwd(), 'public/downloads/claude-code-essay-pack-manifest.json')
    if (fs.existsSync(manifestPath)) {
      return JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    }
  } catch {
    /* ignore */
  }
  return null
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await loadEssay()
  return {
    title: data.title,
    description: data.summary,
    openGraph: {
      title: data.title,
      description: data.summary,
      type: 'article',
      publishedTime: data.date,
      authors: data.authors,
    },
    twitter: { card: 'summary_large_image', title: data.title, description: data.summary },
  }
}

export default async function EssayPage() {
  const { data, htmlBefore, htmlAfter, hasLoop, sections } = await loadEssay()
  const pack = loadEssayPackManifest()

  return (
    <div id="top" className="cc-site min-h-screen bg-[var(--cc-bg)] text-[var(--cc-muted)] selection:bg-[var(--cc-primary)]/30">
      {/* Hero */}
      <header className="cc-glow relative overflow-hidden border-b border-white/10">
        <div className="mx-auto max-w-[760px] px-6 pb-14 pt-16">
          <Link href="/claude-code/preview" className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--cc-faint)] transition hover:text-[var(--cc-primary)]">
            ← Claude Code 专题站
          </Link>
          <p className="mt-8 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cc-primary)]">Deep Essay · 特稿</p>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.15] text-[var(--cc-text)] md:text-5xl">
            {data.title}
          </h1>
          {data.subtitle && (
            <p className="mt-5 text-lg leading-8 text-[var(--cc-muted)]">{data.subtitle}</p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-wide text-[var(--cc-faint)]">
            <span>{data.date}</span>
            <span>· {data.estimatedMinutes} min read</span>
            <span className="flex items-center gap-1.5">
              证据等级
              <span className="ev ev-a">A</span>
              <span className="ev ev-b">B</span>
              <span className="ev ev-c">C</span>
            </span>
          </div>
          {data.evidenceNote && (
            <p className="mt-6 rounded-[6px] border border-[var(--cc-primary)]/20 bg-[var(--cc-primary)]/[0.06] px-4 py-3 text-xs leading-6 text-[var(--cc-muted)]">
              {data.evidenceNote}
            </p>
          )}
        </div>
      </header>

      {/* 主体：左侧目录 + 正文 */}
      <div className="mx-auto grid max-w-[1100px] gap-10 px-6 py-14 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav className="sticky top-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--cc-faint)]">目录</p>
            <ol className="mt-4 space-y-2.5">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="group flex gap-2 text-sm leading-6 text-[var(--cc-muted)] transition hover:text-[var(--cc-primary-hover)]"
                  >
                    <span className="font-mono text-[11px] text-[var(--cc-faint)]">{String(i + 1).padStart(2, '0')}</span>
                    <span className="border-b border-transparent group-hover:border-[var(--cc-primary)]/40">{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
            <a
              href="#top"
              className="mt-8 inline-block font-mono text-[11px] uppercase tracking-wide text-[var(--cc-faint)] transition hover:text-[var(--cc-primary)]"
            >
              ↑ 回到顶部
            </a>
          </nav>
        </aside>

        <article className="cc-essay min-w-0 max-w-[760px]">
          <div dangerouslySetInnerHTML={{ __html: htmlBefore }} />
          {hasLoop && <AgentLoopSection />}
          {htmlAfter && <div dangerouslySetInnerHTML={{ __html: htmlAfter }} />}
        </article>
      </div>

      {/* 证据素材包下载 */}
      <section className="border-t border-white/10 bg-[var(--cc-surface)]/60">
        <div className="mx-auto max-w-[1100px] px-6 py-16">
          <div className="mx-auto max-w-[760px]">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cc-primary)]">Evidence Pack · 证据素材包</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[var(--cc-text)]">把所有可引用的素材打包带走</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--cc-muted)]">
              读完想复核或引用？这个压缩包把特稿用到的全部来源、观点和时间线整理成结构化文件——核心是 <code className="font-mono text-[var(--cc-primary)]">evidence-index.md</code>，按章节列出每条引用的人物、日期和公开链接，帮你理清每句话从哪来。
            </p>

            <ul className="mt-6 grid gap-2 text-sm leading-6 text-[var(--cc-muted)] sm:grid-cols-2">
              <li className="flex gap-2"><span className="text-[var(--cc-primary)]">▸</span> evidence-index.md — 按章节追溯每条引用 + A/B/C 等级说明</li>
              <li className="flex gap-2"><span className="text-[var(--cc-primary)]">▸</span> claude-code-essay.md — 特稿全文</li>
              <li className="flex gap-2"><span className="text-[var(--cc-primary)]">▸</span> sources / claims / timeline / graph.json — 结构化数据</li>
              <li className="flex gap-2"><span className="text-[var(--cc-primary)]">▸</span> README + LICENSE-NOTES — 用法与版权说明</li>
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="/downloads/claude-code-essay-pack.zip"
                download
                className="rounded-[8px] bg-[var(--cc-primary)] px-6 py-3 font-mono text-sm font-semibold text-[var(--cc-bg)] transition hover:bg-[var(--cc-primary-hover)] active:translate-y-px"
              >
                下载证据素材包 ↓
              </a>
              <span className="font-mono text-xs uppercase tracking-wide text-[var(--cc-faint)]">
                {pack ? `${pack.sizeKb} KB · zip` : 'zip'}
                {pack?.counts ? ` · 含 ${pack.counts.sourcesCited}/${pack.counts.sourcesTotal} 条引用来源 · ${pack.counts.claims} 条观点` : ''}
              </span>
            </div>

            <p className="mt-5 text-xs leading-6 text-[var(--cc-faint)]">
              出于版权，包内不含访谈音频/字幕/全文原文——只给链接和元数据。引用原话请打开 evidence-index 里的原始链接复核，摘取短句并附来源。
            </p>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-4 px-6 py-10">
          <Link href="/claude-code/preview" className="font-mono text-xs uppercase tracking-wide text-[var(--cc-primary)] transition hover:text-[var(--cc-primary-hover)]">
            ← 回到专题站首屏
          </Link>
          <Link href="/claude-code/preview#research" className="font-mono text-xs uppercase tracking-wide text-[var(--cc-faint)] transition hover:text-[var(--cc-primary)]">
            打开研究地图，追溯每条证据 →
          </Link>
        </div>
      </footer>
    </div>
  )
}
