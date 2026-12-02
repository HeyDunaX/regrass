import * as React from 'react'

import { formatVND } from '@/lib/money'
import { cn } from '@/lib/utils'

/** Max-width content container with fluid gutters (no horizontal overflow). */
export function Container({
  className,
  size = 'content',
  ...props
}: React.ComponentProps<'div'> & { size?: 'content' | 'wide' | 'prose' }) {
  return (
    <div
      className={cn(
        size === 'wide' && 'container-wide',
        size === 'content' && 'container-content',
        size === 'prose' && 'mx-auto w-full max-w-prose px-[var(--space-gutter)]',
        'min-w-0',
        className,
      )}
      {...props}
    />
  )
}

/** Vertical section rhythm. `tone` maps to approved colour pairings only. */
export function Section({
  className,
  tone = 'cream',
  ...props
}: React.ComponentProps<'section'> & { tone?: 'cream' | 'olive' | 'forest' | 'amber' }) {
  return (
    <section
      data-surface={tone === 'forest' ? 'dark' : 'light'}
      className={cn(
        'section-y',
        tone === 'cream' && 'bg-brand-cream text-brand-ink',
        tone === 'olive' && 'bg-brand-olive text-brand-ink',
        tone === 'forest' && 'bg-brand-forest text-brand-cream',
        tone === 'amber' && 'bg-brand-amber text-brand-ink',
        className,
      )}
      {...props}
    />
  )
}

/** Responsive grid: 1 col mobile → 2 tablet → 3 desktop (override via className). */
export function Grid({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0',
        className,
      )}
      {...props}
    />
  )
}

export function Eyebrow({ className, ...props }: React.ComponentProps<'p'>) {
  return <p className={cn('eyebrow text-brand-forest', className)} {...props} />
}

/** Price in house style (`119.000đ`) with tabular numerals. */
export function Price({ amount, className }: { amount: number; className?: string }) {
  return (
    <span data-price className={cn('tabular-nums', className)}>
      {formatVND(amount)}
    </span>
  )
}

/** Horizontal scroll ONLY inside the table region, with an accessible label. */
export function ResponsiveTable({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn('w-full overflow-x-auto rounded-lg border border-border', className)}
    >
      {children}
    </div>
  )
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-[100] rounded-md bg-brand-forest px-4 py-3 font-semibold text-brand-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      Bỏ qua điều hướng
    </a>
  )
}
