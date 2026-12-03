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
 * hover zoom, and direct immutable AVIF/WebP CDN delivery for pre-optimized
 * local assets (zero `/_next/image` serverless transform latency).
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
  const isPreoptimizedStatic = Boolean(media.avifSrcSet || media.webpSrcSet)

  return (
    <figure className={cn('min-w-0', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-[var(--radius-card)] bg-brand-olive/25',
          ASPECT_MAP[aspect],
        )}
      >
        {isPreoptimizedStatic ? (
          <picture className="block size-full">
            {media.avifSrcSet ? (
              <source type="image/avif" srcSet={media.avifSrcSet} sizes={sizes} />
            ) : null}
            {media.webpSrcSet ? (
              <source type="image/webp" srcSet={media.webpSrcSet} sizes={sizes} />
            ) : null}
            <img
              src={media.src}
              alt={media.alt}
              width={media.width}
              height={media.height}
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              fetchPriority={priority ? 'high' : undefined}
              className={cn(
                'absolute inset-0 size-full object-cover',
                hoverZoom &&
                  'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]',
                imgClassName,
              )}
            />
          </picture>
        ) : (
          <Image
            src={media.src}
            alt={media.alt}
            fill
            sizes={sizes}
            priority={priority}
            fetchPriority={priority ? 'high' : undefined}
            className={cn(
              'object-cover',
              hoverZoom &&
                'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]',
              imgClassName,
            )}
          />
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2.5 text-xs text-muted-foreground">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

/**
 * Art-directed single `<picture>` hero image:
 * - Mobile (< 768px) downloads ONLY the 4:5 portrait asset (cuts LCP image bytes in half).
 * - Tablet/Desktop (≥ 768px) downloads ONLY the 16:10 editorial asset in AVIF/WebP directly from CDN.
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
  const canUseSinglePicture = Boolean(
    (desktop.avifSrcSet || desktop.webpSrcSet) && (mobile.avifSrcSet || mobile.webpSrcSet),
  )

  if (canUseSinglePicture) {
    const desktopSizes = '(min-width: 1280px) 680px, (min-width: 1024px) 50vw, 92vw'
    const mobileSizes = 'calc(100vw - 2rem)'

    return (
      <div className={cn('relative w-full min-w-0', className)}>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card)] bg-brand-olive/20 md:aspect-[16/10]">
          <picture className="block size-full">
            {desktop.avifSrcSet ? (
              <source
                media="(min-width: 768px)"
                type="image/avif"
                srcSet={desktop.avifSrcSet}
                sizes={desktopSizes}
              />
            ) : null}
            {desktop.webpSrcSet ? (
              <source
                media="(min-width: 768px)"
                type="image/webp"
                srcSet={desktop.webpSrcSet}
                sizes={desktopSizes}
              />
            ) : null}
            {mobile.avifSrcSet ? (
              <source type="image/avif" srcSet={mobile.avifSrcSet} sizes={mobileSizes} />
            ) : null}
            {mobile.webpSrcSet ? (
              <source type="image/webp" srcSet={mobile.webpSrcSet} sizes={mobileSizes} />
            ) : null}
            <img
              src={mobile.src}
              alt={desktop.alt}
              width={desktop.width}
              height={desktop.height}
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              fetchPriority={priority ? 'high' : undefined}
              className="absolute inset-0 size-full object-cover"
            />
          </picture>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('relative w-full min-w-0', className)}>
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
      <div className="relative hidden aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-card)] bg-brand-olive/20 md:block">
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
