import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: '关于',
  description: '关于 AI贺贺和学习Java技术：写什么，为什么写，以及如何联系。',
}

const principles = [
  {
    title: '先写问题',
    body: '一篇笔记通常从一个卡住我的问题开始，而不是从一个漂亮结论开始。',
  },
  {
    title: '保留证据',
    body: '能贴源码、日志、实验结果，就少写空泛判断。以后复盘时，证据比态度更有用。',
  },
  {
    title: '允许修正',
    body: '旧结论可以被新信息推翻。这个站更重视思考轨迹，而不是一次性完美。',
  },
]

const topics = ['AI 工具链', '工程实践', '产品观察', '学习方法', '前端体验', '个人系统']

export default function AboutPage() {
  return (
    <div className="container-prose pb-20 pt-10 md:pt-14">
      <nav className="mb-10">
        <Link href="/" className="arrow-link">
          <span aria-hidden="true">←</span>
          返回首页
        </Link>
      </nav>

      <header className="grid gap-10 border-b border-ink/10 pb-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(300px,0.75fr)] lg:items-end">
        <div>
          <p className="eyebrow">About</p>
          <h1 className="mt-4 max-w-3xl break-words font-serif text-5xl font-semibold leading-tight text-ink md:text-6xl">
            我是 AI贺贺。
            <br />
            这里是学习Java技术。
          </h1>
        </div>

        <p className="text-lg leading-8 text-ink/66">
          “成长”不是每天都变厉害，而是把小问题、小证据、小复盘持续留下来。聚沙成塔，滴水穿石。
        </p>
      </header>

      <section className="mt-14 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div>
          <p className="eyebrow">Scope</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold">这个站写什么</h2>
        </div>

        <div>
          <p className="max-w-3xl text-base leading-8 text-ink/70">
            我会把一些长期反复遇到的问题写下来：AI 产品如何落到工作流里，工程实践怎样减少不确定性，一个学习系统怎样持续变好，以及前端体验里那些容易被忽略的小判断。
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {topics.map((topic) => (
              <span key={topic} className="tag">
                {topic}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div>
          <p className="eyebrow">Method</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold">我怎么写</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {principles.map((principle) => (
            <article key={principle.title} className="border-t border-ink/10 pt-5">
              <h3 className="font-serif text-2xl font-semibold">{principle.title}</h3>
              <p className="mt-3 text-sm leading-7 text-ink/62">{principle.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 grid gap-10 border-y border-ink/10 py-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold">联系</h2>
        </div>

        <div>
          <p className="max-w-2xl text-base leading-8 text-ink/66">
            如果你对某篇文章有补充证据、反例或更好的解释，可以直接从下面几个入口找到我。公众号 aihehe0002 也会经常分享 AI 相关内容。
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <a href="mailto:aihehe123@gmail.com" className="btn-primary break-all text-xs sm:text-sm">
              aihehe123@gmail.com
            </a>
            <a href="https://github.com/aihes" target="_blank" rel="noopener noreferrer" className="btn-secondary">
              GitHub
            </a>
            <span className="btn-secondary cursor-default select-text">
              公众号 aihehe0002
            </span>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <blockquote className="max-w-3xl font-serif text-2xl leading-10 text-ink/76">
          “聚沙成塔，滴水穿石。”
        </blockquote>
        <p className="mt-4 font-mono text-xs text-ink/45">把长期的事，拆成今天能做的一小段</p>
      </section>
    </div>
  )
}
