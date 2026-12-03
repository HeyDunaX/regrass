'use client'

import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * Subtle editorial Back-to-Top button that glides in after scrolling down
 * long story/campaign pages, keeping mobile navigation effortless.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(() => {
        setShown(window.scrollY > 560)
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Lên đầu trang"
      tabIndex={shown ? 0 : -1}
      className={[
        'fixed right-5 bottom-6 z-30 inline-flex size-11 items-center justify-center rounded-full border border-brand-cream/25 bg-brand-forest/92 text-brand-cream shadow-[0_10px_28px_-8px_rgba(32,61,43,0.5)] backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-brand-forest active:scale-95',
        shown
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0',
      ].join(' ')}
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </button>
  )
}
