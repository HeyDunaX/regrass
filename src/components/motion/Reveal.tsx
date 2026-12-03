'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Lightweight scroll reveal with zero external animation runtime (~40KB saved vs motion/react).
 *
 * - Server HTML renders fully visible (`opacity-100`) so content never hides before JS loads.
 * - Uses native IntersectionObserver + GPU-composited opacity/transform transition.
 * - Respects `prefers-reduced-motion: reduce`.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = el.getBoundingClientRect()
    if (rect.top <= window.innerHeight * 0.95) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 },
    )

    // Schedule initial hidden state via rAF (not synchronous in effect) to start smooth reveal
    const rafId = window.requestAnimationFrame(() => setVisible(false))
    observer.observe(el)

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${Math.round(delay * 1000)}ms` } : undefined}
      className={[
        'transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-90',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}
