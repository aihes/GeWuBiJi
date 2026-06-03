import { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAllPostSlugs, getPostData, formatDate, getRelatedPosts } from '@/lib/posts'
import BackToTop from '@/components/BackToTop'
import ReadingProgress from '@/components/ReadingProgress'

export const dynamicParams = false

export async function generateStaticParams() {
  const posts = getAllPostSlugs()
  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  try {
    const postData = await getPostData(params.slug)

    return {
      title: postData.title,
      description: postData.summary || `阅读 AI贺贺 的文章：${postData.title}`,
      keywords: postData.tags,
      openGraph: {
        title: postData.title,
        description: postData.summary || `阅读 AI贺贺 的文章：${postData.title}`,
        type: 'article',
        publishedTime: postData.date,
        authors: ['AI贺贺'],
        tags: postData.tags,
      },
      twitter: {
        card: 'summary_large_image',
        title: postData.title,
        description: postData.summary || `阅读 AI贺贺 的文章：${postData.title}`,
      },
    }
  } catch (error) {
    return {
      title: '文章未找到',
      description: '您访问的文章不存在',
    }
  }
}

export default async function PostPage({
  params,
}: {
  params: { slug: string }
}) {
  let postData

  try {
    postData = await getPostData(params.slug)
  } catch (error) {
    notFound()
  }

  const relatedPosts = getRelatedPosts(postData.slug, postData.tags, 3)

  return (
    <>
      <ReadingProgress />
      <div className="reading-container pb-20 pt-8 md:pt-12">
        <nav className="mb-10">
          <Link href="/" className="arrow-link">
            <span aria-hidden="true">←</span>
            返回首页
          </Link>
        </nav>

        <header className="border-b border-ink/10 pb-10">
          <p className="eyebrow">Article</p>
          <h1 className="mt-4 break-words font-serif text-4xl font-semibold leading-tight text-ink md:text-6xl">
            {postData.title}
          </h1>

          <div className="mt-6 flex flex-col gap-3 text-sm text-ink/56 sm:flex-row sm:items-center sm:gap-5">
            <time dateTime={postData.date} className="font-mono">
              {formatDate(postData.date)}
            </time>
            <span className="hidden h-px w-8 bg-ink/20 sm:block" aria-hidden="true" />
            <span>AI贺贺</span>
          </div>

          {postData.summary && (
            <p className="mt-7 max-w-2xl text-lg leading-8 text-ink/68">
              {postData.summary}
            </p>
          )}

          {postData.tags && postData.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {postData.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {postData.series && postData.seriesSlug && (
            <Link href={`/series/${postData.seriesSlug}`} className="mt-7 inline-flex items-center gap-2 rounded-[5px] border border-primary-200 bg-primary-50/70 px-3 py-2 text-sm font-semibold text-primary-800 hover:border-primary-300 hover:bg-primary-100">
              <span className="font-mono text-xs text-primary-600">
                {String(postData.seriesOrder ?? '').padStart(2, '0')}
              </span>
              {postData.series} 系列
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </header>

        <article className="prose-enhanced mt-10">
          <div dangerouslySetInnerHTML={{ __html: postData.contentHtml }} />
        </article>

        {relatedPosts.length > 0 && (
          <section className="mt-16 border-t border-ink/10 pt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Related</p>
                <h2 className="mt-2 font-serif text-3xl font-semibold">继续读</h2>
              </div>
              <Link href="/archive" className="arrow-link">
                全部归档
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="divide-y divide-ink/10 border-y border-ink/10">
              {relatedPosts.map((post) => (
                <article key={post.slug} className="py-5">
                  <Link href={`/blog/${post.slug}`} className="group block text-ink hover:text-primary-700">
                    <h3 className="font-serif text-2xl font-semibold leading-snug">
                      {post.title}
                      <span className="ml-2 inline-block text-primary-600 transition-transform duration-200 group-hover:translate-x-1">
                        →
                      </span>
                    </h3>
                  </Link>
                  <div className="mt-3 flex flex-col gap-2 text-sm text-ink/56 sm:flex-row sm:items-center sm:justify-between">
                    {post.summary && <p className="max-w-xl leading-6">{post.summary}</p>}
                    <time dateTime={post.date} className="shrink-0 font-mono text-xs">
                      {formatDate(post.date)}
                    </time>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <BackToTop />
    </>
  )
}
