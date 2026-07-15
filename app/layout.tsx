import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'
import GoogleAnalytics from '@/components/GoogleAnalytics'

export const metadata: Metadata = {
  title: {
    default: '学习Java技术',
    template: '%s | 学习Java技术',
  },
  description: '聚沙成塔，滴水穿石。学习Java技术记录 AI 工具链、工程实践、产品观察和学习方法。',
  keywords: ['AI贺贺', '学习Java技术', 'Java', 'AI', '工程实践', '产品观察', '学习方法'],
  authors: [{ name: 'AI贺贺' }],
  creator: 'AI贺贺',
  publisher: 'AI贺贺',
  metadataBase: new URL('https://www.aihe.space'),
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: 'https://www.aihe.space',
    title: '学习Java技术',
    description: '聚沙成塔，滴水穿石。学习Java技术记录 AI 工具链、工程实践、产品观察和学习方法。',
    siteName: '学习Java技术',
  },
  twitter: {
    card: 'summary_large_image',
    title: '学习Java技术',
    description: '聚沙成塔，滴水穿石。学习Java技术记录 AI 工具链、工程实践、产品观察和学习方法。',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

const navItems = [
  { href: '/', label: '首页' },
  { href: '/claude-code', label: '专题' },
  { href: '/series/claude', label: 'Claude' },
  { href: '/archive', label: '归档' },
  { href: '/about', label: '关于' },
]

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className="scroll-smooth">
      <body className="min-h-screen bg-paper text-ink antialiased">
        <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/88 backdrop-blur-xl">
          <nav className="container-prose flex min-h-16 items-center justify-between gap-3 py-3">
            <Link href="/" className="flex min-w-0 items-center gap-3 text-ink hover:text-primary-700">
              <span className="brand-mark h-8 w-8 shrink-0 text-xs sm:h-9 sm:w-9 sm:text-sm">学</span>
              <span className="min-w-0">
                <span className="block truncate font-serif text-base font-semibold leading-none sm:text-lg">学习Java技术</span>
                <span className="mt-1 hidden truncate font-mono text-[11px] text-ink/52 sm:block">AI Hehe Java Notes</span>
              </span>
            </Link>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="nav-link">
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>

        <main className="flex-1">
          {children}
        </main>

        <footer className="mt-20 border-t border-ink/10 bg-linen/50">
          <div className="container-prose py-10">
            <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="brand-mark h-8 w-8 text-xs">学</span>
                  <h2 className="font-serif text-xl font-semibold">学习Java技术</h2>
                </div>
                <p className="mt-4 max-w-xl text-sm leading-7 text-ink/62">
                  聚沙成塔，滴水穿石。把问题、证据、误判和下一步写在同一个地方。
                </p>
              </div>

              <div className="flex flex-wrap gap-3 md:justify-end">
                <a className="nav-link" href="https://github.com/aihes" target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a className="nav-link" href="mailto:aihehe123@gmail.com">
                  aihehe123@gmail.com
                </a>
                <span className="nav-link cursor-default select-text">
                  公众号 aihehe0002
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-2 border-t border-ink/10 pt-6 font-mono text-xs text-ink/48 sm:flex-row sm:items-center sm:justify-between">
              <span>© 2026 AI贺贺</span>
              <div className="flex flex-wrap gap-x-4 gap-y-2 sm:justify-end">
                <span>aihe.space</span>
                <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" className="hover:text-primary-700">
                  浙ICP备2022015559号-1
                </a>
              </div>
            </div>
          </div>
        </footer>

        <GoogleAnalytics />
      </body>
    </html>
  )
}
