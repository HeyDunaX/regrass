'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useSyncExternalStore, type ReactNode } from 'react'

const subscribe = () => () => {}
/** false during SSR + hydration, true afterwards — without setState-in-effect. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )

/**
 * Subtle fade/translate on scroll, for BELOW-THE-FOLD content only.
 *
 * - Server HTML renders the content fully visible (no `opacity: 0` in SSR),
 *   so nothing disappears if JavaScript fails or is slow.
 * - Animation is attached only after hydration.
 * - prefers-reduced-motion users get no motion at all.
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
  const reduce = useReducedMotion()
  const hydrated = useHydrated()

  if (!hydrated || reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.92, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}
