import type { Metadata, Viewport } from 'next'
import React from 'react'

import { BackToTop } from '@/components/layout/BackToTop'
import { SkipLink } from '@/components/layout/primitives'
import { RouteProgressBar } from '@/components/layout/RouteProgressBar'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { beVietnamPro, playfairDisplay } from '@/lib/fonts'
import { getLayoutData } from '@/lib/payload'

import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'RE:GLASS — Tái chế thủy tinh, kiến tạo giá trị xanh',
    template: '%s — RE:GLASS',
  },
  description:
    'RE:GLASS — workshop trang trí chai thủy tinh tái sử dụng và cắm hoa. Đổi chai cũ nhận ưu đãi, tự tay tạo bình hoa mang dấu ấn riêng.',
  openGraph: {
    locale: 'vi_VN',
    siteName: 'RE:GLASS',
    type: 'website',
    images: [
      {
        url: '/images/og-default/og-default-1200.jpg',
        width: 1200,
        height: 630,
        alt: 'RE:GLASS — bình hoa từ chai thủy tinh tái sử dụng.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/og-default/og-default-1200.jpg'],
  },
}

/** Never lock zoom (WCAG 1.4.4). */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#203D2B',
}

export const revalidate = 300

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const { nav, cta, settings } = await getLayoutData()
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`${beVietnamPro.variable} ${playfairDisplay.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <RouteProgressBar />
        <SkipLink />
        <SiteHeader nav={nav} cta={cta} />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter nav={nav} settings={settings as never} />
        <BackToTop />
      </body>
    </html>
  )
}
