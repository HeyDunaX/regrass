'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState } from 'react'

/**
 * Slim amber/olive top progress bar that gives instant visual feedback
 * whenever a visitor clicks an internal navigation link.
 */
function RouteProgressBarInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<number | null>(null)
  const hideRef = useRef<number | null>(null)

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (hideRef.current !== null) {
      window.clearTimeout(hideRef.current)
      hideRef.current = null
    }
  }

  // Complete progress smoothly whenever the route finishes changing
  useEffect(() => {
    clearTimers()
    const raf = window.requestAnimationFrame(() => {
      setProgress(100)
      hideRef.current = window.setTimeout(() => {
        setVisible(false)
        setProgress(0)
      }, 260)
    })
    return () => {
      window.cancelAnimationFrame(raf)
      clearTimers()
    }
  }, [pathname, searchParams])

  // Start bar immediately on same-origin internal link click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return
      }
      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return

      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return
      }

      try {
        const dest = new URL(anchor.href, window.location.href)
        if (dest.origin !== window.location.origin) return
        if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
          return
        }
      } catch {
        return
      }

      clearTimers()
      setVisible(true)
      setProgress(22)
      timerRef.current = window.setInterval(() => {
        setProgress((prev) => (prev < 86 ? prev + (90 - prev) * 0.14 : prev))
      }, 140)
    }

    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      clearTimers()
    }
  }, [])

  if (!visible && progress === 0) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden"
    >
      <div
        className="h-full bg-gradient-to-r from-brand-amber via-brand-olive to-brand-amber transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: visible ? 1 : 0,
        }}
      />
    </div>
  )
}

export function RouteProgressBar() {
  return (
    <Suspense fallback={null}>
      <RouteProgressBarInner />
    </Suspense>
  )
}
