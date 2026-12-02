import Image from 'next/image'
import React from 'react'

import type { ResolvedMedia } from '@/lib/media'
import { cn } from '@/lib/utils'

const ASPECT_MAP = {
  '16/9': 'aspect-[16/9]',
  '4/5': 'aspect-[4/5]',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
  '4/3': 'aspect-[4/3]',
} as const

export type EditorialAspect = keyof typeof ASPECT_MAP

/**
 * Editorial image frame with explicit aspect ratio (zero CLS), subtle optional
 * hover zoom, and honest caption badge support.
 */
export function EditorialImage({
  media,
  aspect = '4/5',
  sizes,
  priority = false,
  hoverZoom = false,
  caption,
  className,
  imgClassName,
}: {
  media: ResolvedMedia
  aspect?: EditorialAspect
  sizes: string
  priority?: boolean
  hoverZoom?: boolean
  caption?: string
  className?: string
  imgClassName?: string
}) {
  return (
    <figure className={cn('min-w-0', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-[var(--radius-card)] bg-brand-olive/25',
          ASPECT_MAP[aspect],
        )}
      >
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? 'high' : undefined}
          className={cn(
            'object-cover',
            hoverZoom && 'transition-transform duration-500 ease-out group-hover:scale-[1.03]',
            imgClassName,
          )}
        />
      </div>
      {caption ? (
        <figcaption className="mt-2.5 text-xs text-muted-foreground">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

/**
 * Dual art-directed hero image: 16:9 desktop composition paired with a dedicated
 * 4:5 vertical mobile composition (per docs/IMAGE_STYLE_GUIDE.md §6).
 */
export function ResponsiveHeroMedia({
  desktop,
  mobile,
  priority = true,
  className,
}: {
  desktop: ResolvedMedia
  mobile: ResolvedMedia
  priority?: boolean
  className?: string
}) {
  return (
    <div className={cn('relative w-full min-w-0', className)}>
      {/* Mobile / portrait framing (4:5) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card)] bg-brand-olive/20 md:hidden">
        <Image
          src={mobile.src}
          alt={mobile.alt}
          fill
          sizes="(max-width: 767px) calc(100vw - 2rem), 1px"
          priority={priority}
          fetchPriority={priority ? 'high' : undefined}
          className="object-cover"
        />
      </div>
      {/* Tablet / desktop framing (16:9 or split editorial) */}
      <div className="relative hidden aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-card)] bg-brand-olive/20 md:block lg:aspect-[16/10]">
        <Image
          src={desktop.src}
          alt={desktop.alt}
          fill
          sizes="(min-width: 1280px) 680px, (min-width: 1024px) 50vw, (min-width: 768px) 92vw, 1px"
          priority={priority}
          fetchPriority={priority ? 'high' : undefined}
          className="object-cover"
        />
      </div>
    </div>
  )
}
