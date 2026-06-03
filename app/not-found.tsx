'use client'

import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container-prose py-20">
      <section className="surface-panel mx-auto max-w-2xl p-8 md:p-10">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-ink md:text-5xl">
          这页没有被写下来。
        </h1>
        <p className="mt-5 max-w-xl text-base leading-8 text-ink/64">
          可能是旧链接，也可能是这条笔记还没有整理成文。可以回到首页，或者查看全部归档。
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn-primary">
            返回首页
          </Link>
          <Link href="/archive" className="btn-secondary">
            查看归档
          </Link>
          <button
            onClick={() => window.history.back()}
            className="btn-secondary"
          >
            返回上页
          </button>
        </div>
      </section>
    </div>
  )
}
