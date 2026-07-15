import { Metadata } from 'next'
import Link from 'next/link'
import { formatDate, getSeriesGroups, getSeriesPosts } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Claude 系列',
  description: '学习Java技术里的 Claude 系列目录：Claude Code、Memory、MCP、Skills、Agent Teams 与自动化工作流。',
  keywords: ['Claude', 'Claude Code', 'AI 工具', 'MCP', 'Skills', 'Agent'],
}

const sectionNotes: Record<string, string> = {
  '入门与基础': '先建立 Claude Code 的完整心智模型，把日常开发里的基本动作跑顺。',
  '记忆与会话': '处理长期上下文、经验沉淀和会话恢复，让工具越用越顺手。',
  'MCP、Skills 与 Agent 能力': '进入扩展层，理解工具协议、可复用技能、多 Agent 和任务拆分。',
  '配置、安全与工作流': '把配置、沙箱、并行开发和浏览器自动化变成可靠的工程流程。',
  'Loop 自动化': '让 Claude Code 从一次性执行走向持续运行、观察和验证。',
  'Anthropic 与 Agent 研究': '补充 Anthropic 的产品与研究视角，理解 Agent 系统为什么这样演进。',
}

export default function ClaudeSeriesPage() {
  const posts = getSeriesPosts('claude')
  const groups = getSeriesGroups('claude')
  const firstPost = posts[0]

  return (
    <div className="container-prose pb-20 pt-10 md:pt-14">
      <nav className="mb-8">
        <Link href="/" className="arrow-link">
          <span aria-hidden="true">←</span>
          返回首页
        </Link>
      </nav>

      <header className="border-b border-ink/10 pb-10">
        <p className="eyebrow">Series / Claude</p>
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
          <div>
            <h1 className="max-w-3xl break-words font-serif text-5xl font-semibold leading-tight text-ink md:text-7xl">
              Claude 系列
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-ink/68 md:text-xl md:leading-9">
              从 Claude Code 入门、Memory、MCP、Skills，到多 Agent 协作和 Loop 自动化，把 AI 编程助手变成可复用的工作系统。
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-3 border-y border-ink/10 py-5 lg:grid-cols-1 lg:border-l lg:border-y-0 lg:py-0 lg:pl-6">
            <div>
              <dt className="font-mono text-[10px] text-ink/48 sm:text-xs">ARTICLES</dt>
              <dd className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{posts.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-ink/48 sm:text-xs">SECTIONS</dt>
              <dd className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{groups.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-ink/48 sm:text-xs">UPDATED</dt>
              <dd className="mt-1 whitespace-nowrap text-lg font-semibold text-ink sm:text-2xl">
                {firstPost ? formatDate(firstPost.date) : '整理中'}
              </dd>
            </div>
          </dl>
        </div>

        {firstPost && (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`/blog/${firstPost.slug}`} className="btn-primary">
              从第一篇开始
            </Link>
            <Link href="/archive" className="btn-secondary">
              查看全部笔记
            </Link>
          </div>
        )}
      </header>

      {posts.length === 0 ? (
        <section className="mt-12 surface-panel p-8">
          <p className="eyebrow">Empty</p>
          <h2 className="mt-3 font-serif text-2xl font-semibold">Claude 系列正在整理</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-ink/62">
            文章准备好后，会按照主题出现在这里。
          </p>
        </section>
      ) : (
        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">Directory</p>
            <div className="mt-4 space-y-2 border-l border-ink/10 pl-4">
              {groups.map((group, index) => (
                <a
                  key={group.section}
                  href={`#section-${index + 1}`}
                  className="block rounded-[4px] py-1 text-sm font-medium text-ink/62 hover:text-primary-700"
                >
                  {String(index + 1).padStart(2, '0')} {group.section}
                </a>
              ))}
            </div>
          </aside>

          <div className="space-y-14">
            {groups.map((group, groupIndex) => (
              <section key={group.section} id={`section-${groupIndex + 1}`} className="scroll-mt-28">
                <div className="mb-5 border-b border-ink/10 pb-5">
                  <p className="eyebrow">Chapter {String(groupIndex + 1).padStart(2, '0')}</p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
                    {group.section}
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/62">
                    {sectionNotes[group.section] || '按主题继续深入。'}
                  </p>
                </div>

                <div className="divide-y divide-ink/10 border-b border-ink/10">
                  {group.posts.map((post) => (
                    <article key={post.slug} className="grid gap-4 py-6 md:grid-cols-[64px_minmax(0,1fr)_104px]">
                      <div className="font-mono text-sm text-ink/42">
                        {String(post.seriesOrder ?? 0).padStart(2, '0')}
                      </div>

                      <div>
                        <Link href={`/blog/${post.slug}`} className="group block text-ink hover:text-primary-700">
                          <h3 className="break-words font-serif text-2xl font-semibold leading-snug">
                            {post.title}
                            <span className="ml-2 inline-block text-primary-600 transition-transform duration-200 group-hover:translate-x-1">
                              →
                            </span>
                          </h3>
                        </Link>
                        {post.summary && (
                          <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/64">
                            {post.summary}
                          </p>
                        )}
                      </div>

                      <time dateTime={post.date} className="font-mono text-xs text-ink/45 md:text-right">
                        {formatDate(post.date)}
                      </time>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
