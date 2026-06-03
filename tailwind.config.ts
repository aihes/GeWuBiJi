import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      opacity: {
        8: '0.08',
        15: '0.15',
        42: '0.42',
        45: '0.45',
        48: '0.48',
        52: '0.52',
        56: '0.56',
        58: '0.58',
        62: '0.62',
        64: '0.64',
        66: '0.66',
        68: '0.68',
        76: '0.76',
        78: '0.78',
        82: '0.82',
        88: '0.88',
      },
      colors: {
        ink: '#182420',
        paper: '#f3f7f5',
        linen: '#fbfdfb',
        moss: '#496b61',
        clay: '#a8643a',
        primary: {
          50: '#eaf7f4',
          100: '#d1eee8',
          200: '#a8ddd2',
          300: '#76c4b5',
          400: '#45a696',
          500: '#2d8a7e',
          600: '#216f67',
          700: '#1f5953',
          800: '#1d4844',
          900: '#1a3c39',
          950: '#0c2422',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        }
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'Noto Sans SC', 'system-ui', 'sans-serif'],
        serif: ['Noto Serif SC', 'Songti SC', 'serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: '#25332f',
            lineHeight: '1.75',
            fontSize: '1.125rem',
            h1: {
              fontSize: '2.25rem',
              fontWeight: '700',
              lineHeight: '1.2',
              marginTop: '2rem',
              marginBottom: '1rem',
              color: '#182420',
            },
            h2: {
              fontSize: '1.875rem',
              fontWeight: '600',
              lineHeight: '1.3',
              marginTop: '1.75rem',
              marginBottom: '0.875rem',
              color: '#182420',
            },
            h3: {
              fontSize: '1.5rem',
              fontWeight: '600',
              lineHeight: '1.4',
              marginTop: '1.5rem',
              marginBottom: '0.75rem',
              color: '#182420',
            },
            p: {
              marginTop: '1.25rem',
              marginBottom: '1.25rem',
              color: '#25332f',
            },
            strong: {
              color: '#182420',
              fontWeight: '600',
            },
            blockquote: {
              fontStyle: 'italic',
              borderLeftColor: '#216f67',
              borderLeftWidth: '4px',
              paddingLeft: '1rem',
              marginLeft: '0',
              marginRight: '0',
              backgroundColor: '#eaf7f4',
              padding: '1rem',
              borderRadius: '0.375rem',
              color: '#25332f',
            },
            code: {
              backgroundColor: '#13211e',
              color: '#fbfdfb',
              padding: '0.25rem 0.375rem',
              borderRadius: '0.25rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              border: '1px solid rgba(32, 35, 31, 0.16)',
            },
            'code::before': {
              content: '""',
            },
            'code::after': {
              content: '""',
            },
            pre: {
              backgroundColor: '#13211e',
              color: '#fbfdfb',
              padding: '1.5rem',
              borderRadius: '0.75rem',
              overflow: 'auto',
              border: '1px solid rgba(32, 35, 31, 0.16)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            },
            'pre code': {
              backgroundColor: 'transparent !important',
              color: 'inherit !important',
              padding: '0 !important',
              border: 'none !important',
              borderRadius: '0 !important',
            },
            ul: {
              listStyleType: 'disc',
              paddingLeft: '1.5rem',
            },
            ol: {
              listStyleType: 'decimal',
              paddingLeft: '1.5rem',
            },
            li: {
              marginTop: '0.5rem',
              marginBottom: '0.5rem',
            },
          },
        },
        lg: {
          css: {
            fontSize: '1.25rem',
            lineHeight: '1.8',
          },
        },
        xl: {
          css: {
            fontSize: '1.375rem',
            lineHeight: '1.8',
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

export default config
