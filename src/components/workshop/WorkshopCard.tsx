import { ArrowRight, CalendarDays, Check } from 'lucide-react'
import Link from 'next/link'

import { EditorialImage } from '@/components/editorial/EditorialImage'
import { Price } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import { resolveMedia, WORKSHOP_FALLBACK_ASSETS } from '@/lib/media'
import type { Workshop } from '@/payload-types'
import type { SessionAvailability } from '@/services/sessions'

export function WorkshopCard({
  workshop,
  sessions = [],
  tone = 'on-olive',
}: {
  workshop: Workshop
  sessions?: SessionAvailability[]
  tone?: 'on-olive' | 'on-cream'
}) {
  const isFeatured = workshop.tier === 'flower'
  const fallbackAsset = WORKSHOP_FALLBACK_ASSETS[workshop.tier] ?? 'workshop-card-flower'
  const media = resolveMedia(workshop.featuredImage, fallbackAsset, 'card')
  const bookableSessions = sessions.filter((s) => s.isBookable)
  const totalSeats = bookableSessions.reduce((acc, s) => acc + s.remainingSeats, 0)

  return (
    <article
      className={[
        'group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_18px_36px_-20px_rgba(32,61,43,0.28)]',
        tone === 'on-olive'
          ? 'border-brand-forest/20 bg-brand-cream hover:border-brand-forest/40'
          : 'border-brand-ink/15 bg-card hover:border-brand-forest/35',
        isFeatured ? 'ring-1 ring-brand-forest/40' : '',
      ].join(' ')}
    >
      <div className="relative">
        <Link
          href={`/workshop/${workshop.slug}`}
          className="block focus-visible:outline-offset-[-3px]"
        >
          <EditorialImage
            media={media}
            aspect="4/5"
            hoverZoom
            sizes="(min-width: 1024px) 360px, (min-width: 768px) 45vw, 92vw"
            className="rounded-none [&>div]:rounded-none"
          />
        </Link>
        {isFeatured ? (
          <span className="absolute top-3.5 left-3.5 rounded-sm bg-brand-amber px-2.5 py-1 text-xs font-bold tracking-wide text-brand-ink uppercase">
            Đề xuất
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-h3 font-extrabold text-brand-forest">
            <Link
              href={`/workshop/${workshop.slug}`}
              className="text-brand-forest no-underline hover:underline"
            >
              Gói {workshop.name}
            </Link>
          </h3>
          {workshop.durationMinutes ? (
            <span className="text-xs font-medium text-muted-foreground">
              ~{workshop.durationMinutes} phút
            </span>
          ) : null}
        </div>

        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-brand-forest">
            <Price amount={workshop.price} />
          </span>
          <span className="text-sm font-medium text-brand-ink/75">/ người</span>
        </p>

        {workshop.summary ? (
          <p className="mt-3 text-sm leading-relaxed text-brand-ink/85">{workshop.summary}</p>
        ) : null}

        {workshop.includedMaterials?.length ? (
          <ul className="mt-5 space-y-2 border-t border-brand-ink/12 pt-4 text-sm text-brand-ink/90">
            {workshop.includedMaterials.map((m) => (
              <li key={m.id ?? m.item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-forest" aria-hidden="true" />
                <span>{m.item}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="flex items-center gap-2 rounded-md bg-brand-olive/35 px-3 py-2 text-xs font-medium text-brand-forest">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            {bookableSessions.length > 0 ? (
              <span>
                {bookableSessions.length} buổi mở đăng ký · còn {totalSeats} chỗ
              </span>
            ) : (
              <span>Lịch buổi mới đang được cập nhật</span>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <Button asChild className="w-full">
              <Link href={`/dang-ky?goi=${workshop.slug}`}>
                Đăng ký gói {workshop.name}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Link
              href={`/workshop/${workshop.slug}`}
              className="inline-flex min-h-11 items-center justify-center rounded-md text-sm font-semibold text-brand-forest no-underline transition-colors hover:bg-brand-olive/40"
            >
              Xem chi tiết gói
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
