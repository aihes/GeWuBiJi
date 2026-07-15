import Link from 'next/link'
import { getSortedPostsData, formatDate } from '@/lib/posts'

export default function HomePage() {
  const allPostsData = getSortedPostsData()
  const featuredPost = allPostsData[0]
  const tags = Array.from(new Set(allPostsData.flatMap((post) => post.tags))).slice(0, 8)

  return (
    <div className="container-prose pb-20 pt-10 md:pt-16">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(320px,0.88fr)] lg:items-start">
        <div className="fade-in-up">
          <p className="eyebrow">AI Hehe / Java Notes</p>
          <h1 className="mt-5 max-w-3xl break-words text-5xl font-semibold leading-[1.04] text-ink md:text-7xl">
            学习Java技术
          </h1>
          <p className="mt-7 max-w-2xl break-words text-lg leading-8 text-ink/68 md:text-xl md:leading-9">
            聚沙成塔，滴水穿石。这里记录 AI 工具链、工程实践、产品观察和学习方法。
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/claude-code" className="btn-primary">
              Claude Code 专题
            </Link>
            <Link href="/series/claude" className="btn-secondary">
              Claude 系列
            </Link>
            <Link href="/archive" className="btn-secondary">
              浏览归档
            </Link>
          </div>

          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-3 border-y border-ink/10 py-5 sm:gap-4">
            <div>
              <dt className="font-mono text-[10px] text-ink/48 sm:text-xs">NOTES</dt>
              <dd className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{allPostsData.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-ink/48 sm:text-xs">TAGS</dt>
              <dd className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{tags.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-ink/48 sm:text-xs">SINCE</dt>
              <dd className="mt-1 text-xl font-semibold text-ink sm:text-2xl">
                {featuredPost ? new Date(featuredPost.date).getFullYear() : '2026'}
              </dd>
            </div>
          </dl>
        </div>

        <aside className="surface-panel relative min-w-0 overflow-hidden p-5 md:p-6">
          <div className="absolute right-5 top-5 h-20 w-20 rotate-3 rounded-[6px] border border-primary-200/80 bg-primary-50/50" />
          <div className="absolute right-12 top-12 h-10 w-16 -rotate-6 rounded-[4px] border border-ink/10 bg-linen/70" />

          <div className="relative">
            <div className="flex items-center justify-between border-b border-ink/10 pb-4">
              <p className="eyebrow">Workbench</p>
              <span className="font-mono text-xs text-ink/42">www.aihe.space</span>
            </div>

            <div className="mt-6 grid min-w-0 gap-4 sm:grid-cols-[0.95fr_1.05fr] lg:grid-cols-1 xl:grid-cols-[0.95fr_1.05fr]">
              <div className="field-note slow-drift">
                <p className="font-mono text-xs text-primary-700">LATEST</p>
                {featuredPost ? (
                  <Link href={`/blog/${featuredPost.slug}`} className="mt-3 block text-ink hover:text-primary-700">
                    <h2 className="break-words font-serif text-xl font-semibold leading-snug sm:text-2xl">{featuredPost.title}</h2>
                    <p className="mt-3 text-sm leading-6 text-ink/62">{featuredPost.summary}</p>
                  </Link>
                ) : (
                  <div className="mt-3">
                    <h2 className="font-serif text-2xl font-semibold">还没有笔记</h2>
                    <p className="mt-3 text-sm leading-6 text-ink/62">写下第一篇之后，这里会自动浮出来。</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="field-note rotate-[-1deg]">
                  <p className="font-mono text-xs text-ink/45">METHOD</p>
              <p className="mt-2 text-sm leading-6 text-ink/70">每天一点积累，最后让方法自己长出来。</p>
                </div>
                <div className="field-note rotate-[1deg]">
                  <p className="font-mono text-xs text-ink/45">SCOPE</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tags.length > 0 ? (
                      tags.slice(0, 5).map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="tag">待整理</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 h-px w-full ink-rule" />
            <p className="mt-5 max-w-md text-sm leading-7 text-ink/58">
              不追求一夜改变，只把每一次小进步写成可复用的台阶。
            </p>
          </div>
        </aside>
      </section>

      <section className="mt-20 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Index</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-ink">最新笔记</h2>
          <p className="mt-4 text-sm leading-7 text-ink/58">
            按时间排序，保留成长还没有发生之前的纹理。
          </p>
        </div>

        {allPostsData.length === 0 ? (
          <div className="surface-panel p-8">
            <p className="eyebrow">Empty</p>
            <h3 className="mt-3 font-serif text-2xl font-semibold">暂无文章</h3>
            <p className="mt-3 max-w-xl text-sm leading-7 text-ink/62">
              内容正在重新整理，新的笔记准备好后会出现在这里。
            </p>
          </div>
        ) : (
          <div className="divide-y divide-ink/10 border-b border-ink/10">
            {allPostsData.map((post, index) => (
              <article key={post.slug} className="grid gap-4 py-7 md:grid-cols-[72px_minmax(0,1fr)_96px]">
                <div className="font-mono text-sm text-ink/42">
                  {String(index + 1).padStart(2, '0')}
                </div>

                <div>
                  <Link href={`/blog/${post.slug}`} className="group block text-ink hover:text-primary-700">
                    <h3 className="font-serif text-2xl font-semibold leading-snug">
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
                  {post.tags && post.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <time dateTime={post.date} className="font-mono text-xs text-ink/45 md:text-right">
                  {formatDate(post.date)}
                </time>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-20 border-t border-ink/10 pt-10">
        <blockquote className="max-w-3xl font-serif text-2xl leading-10 text-ink/76">
          “聚沙成塔，滴水穿石。”
        </blockquote>
        <p className="mt-4 font-mono text-xs text-ink/45">长期主义的笨办法</p>
      </section>
    </div>
  )
}
