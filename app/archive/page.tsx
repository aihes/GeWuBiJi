import { Metadata } from 'next'
import Link from 'next/link'
import { getSortedPostsData, formatDate } from '@/lib/posts'

export const metadata: Metadata = {
  title: '文章归档',
  description: '按时间顺序浏览成长笔记的全部文章。',
}

export default function ArchivePage() {
  const allPostsData = getSortedPostsData()

  const postsByYear = allPostsData.reduce((acc, post) => {
    const year = new Date(post.date).getFullYear().toString()
    if (!acc[year]) {
      acc[year] = []
    }
    acc[year].push(post)
    return acc
  }, {} as Record<string, typeof allPostsData>)

  const years = Object.keys(postsByYear).sort((a, b) => parseInt(b) - parseInt(a))
  const tagCount = Array.from(new Set(allPostsData.flatMap((post) => post.tags))).length

  return (
    <div className="container-prose pb-20 pt-10 md:pt-14">
      <nav className="mb-10">
        <Link href="/" className="arrow-link">
          <span aria-hidden="true">←</span>
          返回首页
        </Link>
      </nav>

      <header className="grid gap-8 border-b border-ink/10 pb-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
        <div>
          <p className="eyebrow">Archive</p>
          <h1 className="mt-4 break-words font-serif text-5xl font-semibold leading-tight text-ink md:text-6xl">
            文章归档
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/64">
            所有笔记按时间摊开，方便回看一个想法从哪里开始，又在哪一次修改里变清楚。
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-4 lg:grid-cols-1">
          <div className="border-t border-ink/10 pt-3">
            <dt className="font-mono text-xs text-ink/45">文章</dt>
            <dd className="mt-1 text-2xl font-semibold">{allPostsData.length}</dd>
          </div>
          <div className="border-t border-ink/10 pt-3">
            <dt className="font-mono text-xs text-ink/45">年份</dt>
            <dd className="mt-1 text-2xl font-semibold">{years.length}</dd>
          </div>
          <div className="border-t border-ink/10 pt-3">
            <dt className="font-mono text-xs text-ink/45">标签</dt>
            <dd className="mt-1 text-2xl font-semibold">{tagCount}</dd>
          </div>
        </dl>
      </header>

      {allPostsData.length === 0 ? (
        <section className="surface-panel mt-12 p-8">
          <p className="eyebrow">Empty</p>
          <h2 className="mt-3 font-serif text-2xl font-semibold">暂无文章</h2>
          <p className="mt-3 text-sm leading-7 text-ink/62">
            在 `posts` 目录加入 Markdown 文件后，这里会自动生成归档。
          </p>
        </section>
      ) : (
        <div className="mt-14 space-y-16">
          {years.map((year) => (
            <section key={year} className="grid gap-6 lg:grid-cols-[180px_minmax(0,1fr)]">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <p className="eyebrow">{postsByYear[year].length} notes</p>
                <h2 className="mt-2 font-serif text-4xl font-semibold">{year}</h2>
              </div>

              <div className="divide-y divide-ink/10 border-y border-ink/10">
                {postsByYear[year].map((post) => (
                  <article key={post.slug} className="grid gap-4 py-6 md:grid-cols-[140px_minmax(0,1fr)]">
                    <time dateTime={post.date} className="font-mono text-xs text-ink/45">
                      {formatDate(post.date)}
                    </time>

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
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/62">
                          {post.summary}
                        </p>
                      )}
                      {post.tags && post.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {post.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
