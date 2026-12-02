import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import type { NavLink } from '@/lib/payload'

import { MobileNav } from './MobileNav'
import { NavLinks } from './NavLinks'

/**
 * RE:GLASS editorial header:
 * - Slim Forest announcement bar pointing to the signature bottle-exchange program.
 * - Sticky Cream navigation bar with wordmark, active-aware desktop links, primary CTA,
 *   and accessible mobile drawer below `lg` (1024px).
 */
export function SiteHeader({ nav, cta }: { nav: NavLink[]; cta: NavLink }) {
  return (
    <>
      <div
        data-surface="dark"
        className="on-dark bg-brand-forest text-brand-cream"
        role="region"
        aria-label="Thông báo chương trình ưu đãi"
      >
        <div className="container-wide flex min-h-11 items-center justify-center py-1.5 text-center text-xs font-medium sm:text-sm">
          <Link
            href="/doi-chai"
            className="inline-flex min-h-11 flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-1 text-brand-cream no-underline transition-opacity hover:opacity-90"
          >
            <span
              className="hidden size-1.5 rounded-full bg-brand-amber sm:inline-block"
              aria-hidden="true"
            />
            <span>Đổi chai thủy tinh cũ — nhận ưu đãi đến 30.000đ cho workshop</span>
            <span className="inline-flex items-center gap-1 font-bold underline underline-offset-4">
              Xem chi tiết
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-brand-ink/15 bg-brand-cream/95 backdrop-blur-sm supports-[backdrop-filter]:bg-brand-cream/90">
        <div className="container-wide flex h-[var(--header-height)] items-center justify-between gap-2 xl:gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-0.5 text-xl font-black tracking-tight text-brand-forest no-underline xl:text-2xl"
            aria-label="RE:GLASS — Trang chủ"
          >
            <span>RE</span>
            <span className="text-brand-amber" aria-hidden="true">
              :
            </span>
            <span>GLASS</span>
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden min-w-0 lg:block">
            <NavLinks nav={nav} />
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button asChild className="hidden px-4 sm:inline-flex xl:px-5">
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
            <MobileNav nav={nav} cta={cta} />
          </div>
        </div>
      </header>
    </>
  )
}
