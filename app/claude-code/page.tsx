import type { Metadata } from 'next'
import Link from 'next/link'
import ClaudeCodeWorkbench from '@/components/claude-code/ClaudeCodeWorkbench'
import { claudeCodeSiteData, claudeCodeStats } from '@/lib/claude-code-site'
import { getSeriesGroups, getSeriesPosts } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Claude Code 的一切',
  description: '一个面向中文读者的 Claude Code 互动专题站：知识地图、完整历史、作者访谈、核心机制、竞品坐标与实战目录。',
  keywords: ['Claude Code', 'Anthropic', 'Boris Cherny', 'Cat Wu', 'Cursor', 'Codex', 'AI 编程', 'Agent'],
  openGraph: {
    title: 'Claude Code 的一切',
    description: '从终端里的 coding agent，到 AI-native engineering 的操作系统。',
    url: 'https://www.aihe.space/claude-code',
    siteName: '学习Java技术',
    locale: 'zh_CN',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Claude Code 的一切',
    description: '知识地图、完整历史、作者访谈、核心机制、竞品坐标与实战目录。',
  },
}

const storyPaths = [
  {
    label: '起源',
    title: '为什么是终端里的 agent',
    summary: '从内部工具、早期 Slack demo、Aider 对比和 Unix utility 哲学，理解 Claude Code 为什么不是先做 IDE。',
    node: 'mechanism-terminal',
  },
  {
    label: '产品哲学',
    title: 'Antfooding 与短反馈循环',
    summary: 'Cat Wu 的产品方法论很关键：demo、eval、launch room，以及让团队自己用 Claude Code 构建 Claude Code。',
    node: 'workflow-ai-native-team',
  },
  {
    label: '竞品格局',
    title: 'Claude Code、Cursor、Codex 谁在定义工作场',
    summary: '真正的竞争不是补全，而是 agent 能在哪个环境里长期、可控、可验证地完成任务。',
    node: 'cluster-competitors',
  },
]

const competitorRows = [
  {
    name: 'Claude Code',
    interface: 'Terminal + Desktop + SDK',
    thesis: '给 agent 一台 computer，把本地工程系统变成可执行环境。',
    strength: 'harness、subagents、skills、sandbox、human-agent team',
  },
  {
    name: 'Cursor',
    interface: 'AI-native IDE / workspace',
    thesis: '把编辑器重塑成 agent workspace，让开发从 IDE 内部发生。',
    strength: '代码编辑体验、rules、cloud agents、团队工作流',
  },
  {
    name: 'Codex',
    interface: 'ChatGPT + CLI + cloud + app',
    thesis: '用统一账号和云沙箱把 coding agent 带到更多知识工作场景。',
    strength: '并行 cloud tasks、PR review、ChatGPT 分发、automations',
  },
]

function statLabel(value: number, label: string) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase text-[#d6e4dc]/52">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold text-[#fbfff9] md:text-3xl">{value}</dd>
    </div>
  )
}

export default function ClaudeCodePage() {
  const seriesGroups = getSeriesGroups('claude')
  const seriesPosts = getSeriesPosts('claude')
  const highPrioritySources = claudeCodeSiteData.sources.filter((source) => source.priority === 'high')

  return (
    <div className="claude-code-page min-h-screen bg-[#101814] text-[#edf7ef]">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_14%_18%,rgba(217,249,157,0.12),transparent_28%),radial-gradient(circle_at_76%_22%,rgba(159,214,196,0.13),transparent_30%),linear-gradient(180deg,rgba(255,255,255,0.04),transparent_36%)]" />
        <div className="relative mx-auto max-w-[1480px] px-4 pb-8 pt-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,0.9fr)] lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase text-[#d9f99d]/78">Interactive Claude Code Archive</p>
              <h1 className="mt-5 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-normal text-[#fbfff9] md:text-7xl">
                Claude Code 的一切
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-[#d6e4dc]/76 md:text-xl md:leading-9">
                从终端里的 coding agent，到 AI-native engineering 的操作系统。把作者访谈、官方时间线、核心机制、竞品格局和实战文章组织成一张可探索的知识地图。
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-5 border-y border-white/10 py-5 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {statLabel(claudeCodeStats.sourceCount, 'sources')}
              {statLabel(claudeCodeStats.audioCount, 'audio')}
              {statLabel(claudeCodeStats.subtitleCount, 'subtitles')}
              {statLabel(claudeCodeStats.graphNodeCount, 'nodes')}
            </dl>
          </div>
        </div>

        <ClaudeCodeWorkbench data={claudeCodeSiteData} />
      </section>

      <section className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-xs font-semibold uppercase text-[#d9f99d]/74">Reading Paths</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#fbfff9]">三条主线</h2>
            <p className="mt-4 text-sm leading-7 text-[#d6e4dc]/66">
              先建立整体图，再进入访谈和实战。每条主线都能回到地图里的证据节点。
            </p>
          </aside>

          <div className="grid gap-4 md:grid-cols-3">
            {storyPaths.map((path, index) => (
              <a
                key={path.node}
                href={`?view=all&node=${path.node}`}
                className="group min-h-[260px] rounded-[8px] border border-white/10 bg-white/[0.04] p-5 transition hover:border-[#d9f99d]/45 hover:bg-white/[0.065] active:translate-y-px"
              >
                <p className="font-mono text-xs uppercase text-[#d9f99d]/70">
                  {String(index + 1).padStart(2, '0')} / {path.label}
                </p>
                <h3 className="mt-8 text-2xl font-semibold leading-tight text-[#fbfff9] group-hover:text-[#fff4ce]">
                  {path.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#d6e4dc]/66">{path.summary}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#121d18]">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
          <aside>
            <p className="font-mono text-xs font-semibold uppercase text-[#d9f99d]/74">Timeline</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#fbfff9]">从模型基础到团队工作场</h2>
          </aside>

          <div className="divide-y divide-white/10 border-b border-white/10">
            {claudeCodeSiteData.timeline.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="grid gap-4 py-5 transition hover:bg-white/[0.025] md:grid-cols-[120px_minmax(0,1fr)_120px]"
              >
                <time className="font-mono text-sm text-[#d9f99d]/72">{item.date}</time>
                <div>
                  <h3 className="text-xl font-semibold leading-snug text-[#fbfff9]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#d6e4dc]/66">{item.summary}</p>
                </div>
                <span className="font-mono text-xs uppercase text-[#d6e4dc]/42 md:text-right">{item.group}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <aside>
          <p className="font-mono text-xs font-semibold uppercase text-[#d9f99d]/74">Interview Library</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#fbfff9]">访谈素材库</h2>
          <p className="mt-4 text-sm leading-7 text-[#d6e4dc]/66">
            首版只展示元信息和公开来源。音频用于本地复核语气和上下文，后续确认授权再公开托管。
          </p>
          <a
            href="/downloads/claude-code-research-pack.zip"
            download
            className="mt-6 inline-flex rounded-[6px] bg-[#d9f99d] px-4 py-2 text-sm font-semibold text-[#14201b] transition hover:bg-[#edfbc3] active:translate-y-px"
          >
            下载研究资料包
          </a>
          <p className="mt-3 text-xs leading-6 text-[#d6e4dc]/52">
            包含来源索引、时间线、claims 和图谱数据；不包含完整音频、完整字幕或访谈全文。
          </p>
        </aside>

        <div className="grid gap-3">
          {highPrioritySources.map((source, index) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="grid gap-4 rounded-[8px] border border-white/10 bg-white/[0.035] p-4 transition hover:border-[#d9f99d]/35 hover:bg-white/[0.055] md:grid-cols-[52px_minmax(0,1fr)_180px]"
            >
              <span className="font-mono text-sm text-[#d6e4dc]/44">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <p className="font-mono text-xs uppercase text-[#d9f99d]/64">{source.source}</p>
                <h3 className="mt-2 text-lg font-semibold leading-snug text-[#fbfff9]">{source.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#d6e4dc]/64">{source.people.join(', ')}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {source.themes.slice(0, 4).map((theme) => (
                    <span key={theme} className="rounded-[4px] border border-white/10 px-2 py-1 font-mono text-[11px] text-[#d6e4dc]/62">
                      {theme}
                    </span>
                  ))}
                </div>
              </div>
              <div className="font-mono text-xs leading-6 text-[#d6e4dc]/52 md:text-right">
                <p>{source.date}</p>
                <p>{source.hasAudio ? 'audio archived' : 'text only'}</p>
                <p>{source.subtitles} subtitles</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#121d18]">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
          <aside>
            <p className="font-mono text-xs font-semibold uppercase text-[#d9f99d]/74">Competition</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#fbfff9]">Cursor 与 Codex 放进坐标系</h2>
          </aside>

          <div className="overflow-hidden rounded-[8px] border border-white/10">
            <div className="grid grid-cols-[0.7fr_1fr_1.2fr_1.1fr] border-b border-white/10 bg-white/[0.055] px-4 py-3 font-mono text-xs uppercase text-[#d9f99d]/72">
              <span>Product</span>
              <span>Interface</span>
              <span>Thesis</span>
              <span>Strength</span>
            </div>
            {competitorRows.map((row) => (
              <div key={row.name} className="grid gap-3 border-b border-white/10 px-4 py-4 text-sm last:border-b-0 md:grid-cols-[0.7fr_1fr_1.2fr_1.1fr]">
                <strong className="text-[#fbfff9]">{row.name}</strong>
                <span className="text-[#d6e4dc]/72">{row.interface}</span>
                <span className="text-[#d6e4dc]/68">{row.thesis}</span>
                <span className="text-[#d6e4dc]/68">{row.strength}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <aside>
          <p className="font-mono text-xs font-semibold uppercase text-[#d9f99d]/74">Practice</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#fbfff9]">实战目录</h2>
          <p className="mt-4 text-sm leading-7 text-[#d6e4dc]/66">
            从现有 Claude 系列文章进入安装、MCP、Memory、Skills、Loop 和团队协作。
          </p>
          <Link href="/series/claude" className="mt-6 inline-flex rounded-[6px] bg-[#d9f99d] px-4 py-2 text-sm font-semibold text-[#14201b] transition hover:bg-[#edfbc3] active:translate-y-px">
            查看 Claude 系列
          </Link>
        </aside>

        <div className="grid gap-4 md:grid-cols-2">
          {seriesGroups.map((group, index) => (
            <div key={group.section} className="rounded-[8px] border border-white/10 bg-white/[0.035] p-5">
              <p className="font-mono text-xs uppercase text-[#d9f99d]/66">
                Chapter {String(index + 1).padStart(2, '0')} / {group.posts.length} posts
              </p>
              <h3 className="mt-3 text-xl font-semibold leading-snug text-[#fbfff9]">{group.section}</h3>
              <div className="mt-4 space-y-2">
                {group.posts.slice(0, 3).map((post) => (
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="block text-sm leading-6 text-[#d6e4dc]/70 hover:text-[#fff4ce]">
                    {post.title}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-start-2">
          <p className="font-mono text-xs uppercase text-[#d6e4dc]/44">
            {seriesPosts.length} existing Claude notes are connected as the practical layer of this topic.
          </p>
        </div>
      </section>
    </div>
  )
}
