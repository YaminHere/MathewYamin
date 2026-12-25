import type { Metadata, Viewport } from 'next'
import './globals.css'
import { LayoutShell } from './layout-shell'
import { ThemeProvider } from 'next-themes'
import { LoadingScreen } from './loading-screen'
import { CustomCursor } from '@/components/ui/custom-cursor'

import { Geist, Geist_Mono, Bricolage_Grotesque, Inter } from 'next/font/google'

const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
})

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
}

export const metadata: Metadata = {
  title: 'Yamin Mathew',
  description:
    'Nim is a free and open-source personal website template built with Next.js 15, React 19 and Motion-Primitives.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
  <head>
    <script
      dangerouslySetInnerHTML={{
        __html: `
          if (
            window.location.pathname === "/" &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            document.documentElement.setAttribute(
              "data-homepage-swarm",
              "building"
            );
          }
        `,
      }}
    />
  </head>
      <body
        suppressHydrationWarning
        className={`${geist.variable} ${geistMono.variable} ${bricolage.variable} ${inter.variable} bg-white tracking-tight antialiased dark:bg-zinc-950`}
      >
        <LoadingScreen />

        <ThemeProvider
          enableSystem={true}
          attribute="class"
          storageKey="theme"
          defaultTheme="system"
        >
          <CustomCursor />

          <div className="flex min-h-screen w-full flex-col font-[family-name:var(--font-bricolage)]">
            <LayoutShell>{children}</LayoutShell>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}