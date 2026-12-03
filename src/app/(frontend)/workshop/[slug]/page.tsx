import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock, MapPin, Recycle } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage } from '@/components/editorial/EditorialImage'
import { RichText } from '@/components/editorial/RichText'
import { Container, Eyebrow, Grid, Price, Section } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import { WorkshopCard } from '@/components/workshop/WorkshopCard'
import { getActiveWorkshops, getAllUpcomingSessionsMap, getWorkshopBySlug } from '@/lib/cms'
import { formatSessionDate, formatSessionTimeRange } from '@/lib/date'
import { IMAGE_ASSETS, resolveMedia, WORKSHOP_FALLBACK_ASSETS } from '@/lib/media'
import { MAX_BOTTLE_DISCOUNT_PER_BOOKING } from '@/lib/pricing'

export const revalidate = 180

export async function generateStaticParams() {
  const workshops = await getActiveWorkshops()
  return workshops.map((w) => ({ slug: w.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const workshop = await getWorkshopBySlug(slug)
  if (!workshop) return { title: 'Không tìm thấy gói workshop' }

  const title = workshop.seo?.metaTitle || `Gói workshop ${workshop.name}`
  const description =
    workshop.seo?.metaDescription ||
    workshop.summary ||
    `Chi tiết gói workshop ${workshop.name} tại RE:GLASS — trang trí chai thủy tinh tái sử dụng và cắm hoa.`

  return {
    title,
    description,
    alternates: { canonical: `/workshop/${workshop.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
    },
  }
}

export default async function WorkshopDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const [{ slug }, allWorkshops, allSessionsMap] = await Promise.all([
    params,
    getActiveWorkshops(),
    getAllUpcomingSessionsMap(),
  ])
  const workshop = allWorkshops.find((w) => w.slug === slug) ?? null
  if (!workshop) notFound()

  const sessions = allSessionsMap[workshop.id] ?? []
  const otherWorkshops = allWorkshops.filter((w) => w.id !== workshop.id)
  const otherSessionsMap = allSessionsMap

  const fallbackId = WORKSHOP_FALLBACK_ASSETS[workshop.tier] ?? 'workshop-card-flower'
  const mainMedia = resolveMedia(workshop.featuredImage, fallbackId, 'card')
  const minAfterMaxDiscount = Math.max(0, workshop.price - MAX_BOTTLE_DISCOUNT_PER_BOOKING)

  return (
    <>
      <Section tone="cream" className="pt-8 pb-16">
        <Container>
          <nav aria-label="Đường dẫn" className="mb-8">
            <Link
              href="/workshop"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-forest no-underline hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Quay lại danh sách workshop
            </Link>
          </nav>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <EditorialImage
                media={mainMedia}
                aspect="4/5"
                priority
                sizes="(min-width: 1024px) 440px, 92vw"
                caption={`Hình minh họa ý tưởng cho gói workshop ${workshop.name}.`}
              />
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <Eyebrow>Gói trải nghiệm RE:GLASS</Eyebrow>
                {workshop.tier === 'flower' ? (
                  <span className="rounded-sm bg-brand-amber px-2.5 py-1 text-xs font-bold text-brand-ink uppercase">
                    Đề xuất
                  </span>
                ) : null}
              </div>

              <h1 className="mt-3">Workshop gói {workshop.name}</h1>

              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-brand-ink/15 py-4">
                <p className="text-3xl font-black text-brand-forest sm:text-4xl">
                  <Price amount={workshop.price} />
                </p>
                <span className="text-base font-medium text-brand-ink/80">
                  / người (giá dự kiến)
                </span>
                {workshop.durationMinutes ? (
                  <span className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-brand-forest">
                    <Clock className="size-4" aria-hidden="true" />~{workshop.durationMinutes} phút
                  </span>
                ) : null}
              </div>

              {workshop.summary ? (
                <p className="mt-5 max-w-prose text-lead text-brand-ink/90">{workshop.summary}</p>
              ) : null}

              <RichText
                content={workshop.description}
                className="mt-5 max-w-prose text-brand-ink/85"
              />

              {workshop.includedMaterials?.length ? (
                <div className="mt-7 rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-6">
                  <h2 className="text-h3 text-brand-forest">Trong gói đã bao gồm</h2>
                  <ul className="mt-4 space-y-2.5 text-base text-brand-ink/90">
                    {workshop.includedMaterials.map((m) => (
                      <li key={m.id ?? m.item} className="flex items-start gap-3">
                        <Check
                          className="mt-1 size-4 shrink-0 text-brand-forest"
                          aria-hidden="true"
                        />
                        <span>{m.item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Bottle exchange estimate note */}
              <div className="mt-6 flex items-start gap-3.5 rounded-[var(--radius-card)] bg-brand-olive/60 p-5 text-sm text-brand-ink">
                <Recycle className="mt-0.5 size-5 shrink-0 text-brand-forest" aria-hidden="true" />
                <div>
                  <p className="font-bold text-brand-forest">
                    Ưu đãi đổi chai: tạm tính chỉ từ <Price amount={minAfterMaxDiscount} /> (1
                    người, từ 5 chai hợp lệ)
                  </p>
                  <p className="mt-1 leading-relaxed text-brand-ink/85">
                    Giảm tối đa 30.000đ trên một lượt đăng ký sau khi nhân viên kiểm tra chai thực
                    tế.{' '}
                    <Link
                      href={`/doi-chai?goi=${workshop.slug}#may-tinh`}
                      className="font-bold text-brand-forest underline"
                    >
                      Tính thử mức giảm của bạn
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href={`/dang-ky?goi=${workshop.slug}`}>
                    Đăng ký gói {workshop.name}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="#lich-goi">Xem lịch buổi sắp mở</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Upcoming sessions for this workshop */}
      <Section tone="olive" id="lich-goi" aria-labelledby="pkg-sessions-heading">
        <Container>
          <Eyebrow>Đặt chỗ theo buổi</Eyebrow>
          <h2 id="pkg-sessions-heading" className="mt-2">
            Lịch buổi sắp mở cho gói {workshop.name}
          </h2>

          {sessions.length === 0 ? (
            <div className="mt-6 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream p-7">
              <div className="flex items-start gap-3.5">
                <CalendarDays
                  className="mt-0.5 size-5 shrink-0 text-brand-forest"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-brand-forest">
                    Gói {workshop.name} hiện chưa có buổi nào mở lịch trên hệ thống.
                  </p>
                  <p className="mt-1.5 text-sm text-brand-ink/85">
                    Lịch buổi mới sẽ hiển thị ngay tại đây khi RE:GLASS mở đợt đăng ký tiếp theo.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {sessions.map((s) => (
                <article
                  key={s.id}
                  className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-brand-forest capitalize">
                        {formatSessionDate(s.startsAt)}
                      </p>
                      <span className="rounded-sm bg-brand-olive px-2.5 py-1 text-xs font-bold text-brand-forest">
                        {s.isBookable
                          ? `Còn ${s.remainingSeats}/${s.capacity} chỗ`
                          : s.remainingSeats === 0
                            ? 'Hết chỗ'
                            : 'Đóng đăng ký'}
                      </span>
                    </div>
                    <p className="mt-2 flex items-center gap-2 text-sm text-brand-ink/85">
                      <Clock className="size-4 text-brand-forest" aria-hidden="true" />
                      {formatSessionTimeRange(s.startsAt, s.endsAt)}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-sm text-brand-ink/85">
                      <MapPin className="size-4 text-brand-forest" aria-hidden="true" />
                      {s.location || 'Địa điểm đang cập nhật'}
                    </p>
                  </div>
                  <div className="pt-2">
                    {s.isBookable ? (
                      <Button asChild className="w-full">
                        <Link href={`/dang-ky?goi=${workshop.slug}&buoi=${s.id}`}>
                          Đăng ký buổi này
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    ) : (
                      <Button disabled variant="secondary" className="w-full">
                        Buổi này không nhận thêm đăng ký
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </Section>

      {otherWorkshops.length > 0 ? (
        <Section tone="cream" aria-labelledby="other-packages-heading">
          <Container>
            <Eyebrow>Khám phá thêm</Eyebrow>
            <h2 id="other-packages-heading" className="mt-2">
              Các gói workshop khác
            </h2>
            <Grid className="mt-8 md:grid-cols-2 lg:grid-cols-2">
              {otherWorkshops.map((w) => (
                <WorkshopCard
                  key={w.id}
                  workshop={w}
                  sessions={otherSessionsMap[w.id] ?? []}
                  tone="on-cream"
                />
              ))}
            </Grid>
          </Container>
        </Section>
      ) : null}

      <CtaBanner />
    </>
  )
}
