import { ArrowRight, CalendarDays, Clock, MapPin, Users } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage } from '@/components/editorial/EditorialImage'
import {
  Container,
  Eyebrow,
  Grid,
  Price,
  ResponsiveTable,
  Section,
} from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { WorkshopCard } from '@/components/workshop/WorkshopCard'
import { getActiveWorkshops, getAllUpcomingSessionsMap } from '@/lib/cms'
import { formatSessionDate, formatSessionTimeRange } from '@/lib/date'
import { IMAGE_ASSETS, resolveMedia } from '@/lib/media'

export const revalidate = 180

export const metadata: Metadata = {
  title: 'Workshop trang trí chai & cắm hoa',
  description:
    'Khám phá 3 gói workshop RE:GLASS (Basic 79.000đ, Flower 119.000đ, Premium 159.000đ), lịch buổi sắp mở và đăng ký trực tuyến.',
  alternates: { canonical: '/workshop' },
  openGraph: {
    title: 'Workshop RE:GLASS — Trang trí chai thủy tinh & cắm hoa',
    description:
      'Ba gói trải nghiệm sáng tạo từ 79.000đ/người. Có ưu đãi đến 30.000đ khi mang chai thủy tinh cũ.',
    images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
  },
}

export default async function WorkshopListPage() {
  const [workshops, sessionsMap] = await Promise.all([
    getActiveWorkshops(),
    getAllUpcomingSessionsMap(),
  ])
  const workshopById = new Map(workshops.map((w) => [w.id, w]))

  const allUpcomingSessions = Object.values(sessionsMap)
    .flat()
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())

  const tableMedia = resolveMedia(null, 'workshop-scene-table')

  return (
    <>
      {/* Hero */}
      <Section tone="cream" className="pb-12">
        <Container size="wide">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow>Trải nghiệm sáng tạo tại RE:GLASS</Eyebrow>
              <h1 className="mt-3 max-w-[16ch]">
                Workshop trang trí chai &amp;{' '}
                <span className="font-editorial font-medium italic">cắm hoa thủ công</span>
              </h1>
              <p className="mt-5 max-w-prose text-lead text-brand-ink/85">
                Tự tay biến chai thủy tinh đã qua sử dụng thành bình hoa mang phong cách riêng. Toàn
                bộ chai sạch, sơn màu, phụ kiện và hướng dẫn đều được chuẩn bị chu đáo theo từng
                gói.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/dang-ky">
                    Đăng ký ngay
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/doi-chai#may-tinh">Tính ưu đãi đổi chai</Link>
                </Button>
              </div>
            </div>
            <div className="lg:col-span-6">
              <EditorialImage
                media={tableMedia}
                aspect="3/2"
                priority
                sizes="(min-width: 1024px) 48vw, 92vw"
                caption="Hình minh họa ý tưởng bàn workshop với chai thủy tinh tái sử dụng, hoa và dụng cụ trang trí."
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* Active packages from CMS */}
      <Section tone="olive" id="cac-goi" aria-labelledby="workshop-packages-heading">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Bảng gói trải nghiệm</Eyebrow>
            <h2 id="workshop-packages-heading" className="mt-2">
              Chọn gói workshop phù hợp với bạn
            </h2>
            <p className="mt-3 text-base text-brand-ink/90">
              Giá được đồng bộ trực tiếp từ hệ thống quản trị RE:GLASS. Bạn có thể mang thêm chai
              thủy tinh sạch để nhận ưu đãi tối đa 30.000đ trên mỗi lượt đăng ký.
            </p>
          </div>

          {workshops.length === 0 ? (
            <div className="mt-8 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream p-8">
              <p className="text-lg font-bold text-brand-forest">
                Hiện chưa có gói workshop nào được mở bán.
              </p>
              <p className="mt-2 text-sm text-brand-ink/80">
                Vui lòng kiểm tra lại sau hoặc liên hệ RE:GLASS để biết lịch mở lớp sắp tới.
              </p>
            </div>
          ) : (
            <Grid className="mt-10">
              {workshops.map((w) => (
                <WorkshopCard
                  key={w.id}
                  workshop={w}
                  sessions={sessionsMap[w.id] ?? []}
                  tone="on-olive"
                />
              ))}
            </Grid>
          )}
        </Container>
      </Section>

      {/* Comparison table */}
      {workshops.length > 0 ? (
        <Section tone="cream" aria-labelledby="compare-heading">
          <Container>
            <Eyebrow>So sánh nhanh</Eyebrow>
            <h2 id="compare-heading" className="mt-2">
              Quyền lợi theo từng gói
            </h2>
            <p className="mt-3 max-w-prose text-sm text-brand-ink/80">
              Giá tính theo người (giá dự kiến). Ưu đãi đổi chai tính một lần trên tổng đơn đăng ký
              sau khi nhân viên kiểm tra chai thực tế.
            </p>

            <ResponsiveTable
              label="Bảng so sánh các gói workshop RE:GLASS"
              className="mt-6 bg-card"
            >
              <Table>
                <TableHeader>
                  <TableRow className="bg-brand-forest/5">
                    <TableHead scope="col" className="font-bold text-brand-forest">
                      Gói workshop
                    </TableHead>
                    <TableHead scope="col" className="text-right font-bold text-brand-forest">
                      Giá / người
                    </TableHead>
                    <TableHead scope="col" className="font-bold text-brand-forest">
                      Hạng mục bao gồm
                    </TableHead>
                    <TableHead scope="col" className="text-right font-bold text-brand-forest">
                      Thao tác
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workshops.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell className="align-top font-bold text-brand-forest">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{w.name}</span>
                          {w.tier === 'flower' ? (
                            <span className="rounded-sm bg-brand-amber px-2 py-0.5 text-xs font-bold text-brand-ink">
                              Đề xuất
                            </span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="align-top text-right font-extrabold text-brand-forest">
                        <Price amount={w.price} />
                      </TableCell>
                      <TableCell className="align-top text-sm text-brand-ink/90 whitespace-normal">
                        {w.includedMaterials?.map((m) => m.item).join(' · ') || w.summary || '—'}
                      </TableCell>
                      <TableCell className="align-top text-right">
                        <Link
                          href={`/dang-ky?goi=${w.slug}`}
                          className="inline-flex min-h-11 items-center font-bold text-brand-forest underline-offset-4 hover:underline"
                        >
                          Đăng ký
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ResponsiveTable>
          </Container>
        </Section>
      ) : null}

      {/* Upcoming sessions from real CMS data */}
      <Section tone="olive" id="lich-buoi" aria-labelledby="sessions-heading">
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Eyebrow>Lịch tổ chức</Eyebrow>
              <h2 id="sessions-heading" className="mt-2">
                Các buổi workshop sắp mở
              </h2>
              <p className="mt-3 max-w-prose text-base text-brand-ink/90">
                Số chỗ còn lại được cập nhật theo lượt đăng ký thực tế.
              </p>
            </div>
            <Button asChild variant="outline" className="border-brand-forest bg-brand-cream">
              <Link href="/dang-ky">Mở trang đăng ký đầy đủ</Link>
            </Button>
          </div>

          {allUpcomingSessions.length === 0 ? (
            <div className="mt-8 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream p-8">
              <div className="flex items-start gap-4">
                <CalendarDays
                  className="mt-1 size-6 shrink-0 text-brand-forest"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-lg font-bold text-brand-forest">
                    Hiện chưa có lịch buổi workshop mới được mở đăng ký
                  </h3>
                  <p className="mt-2 max-w-prose text-sm leading-relaxed text-brand-ink/85">
                    Lịch tổ chức các buổi tiếp theo đang được RE:GLASS cập nhật trong hệ thống.
                    Trong thời gian chờ mở lịch, bạn có thể ước tính chi phí đổi chai hoặc xem thông
                    tin liên hệ.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Button asChild>
                      <Link href="/doi-chai#may-tinh">Tính ưu đãi đổi chai</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href="/lien-he">Xem thông tin liên hệ</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {allUpcomingSessions.map((session) => {
                const workshop = workshopById.get(session.workshop)
                return (
                  <article
                    key={session.id}
                    className="flex flex-col justify-between gap-5 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="eyebrow text-brand-forest">
                          Gói {workshop?.name ?? 'Workshop'}
                        </span>
                        <span
                          className={[
                            'rounded-sm px-2.5 py-1 text-xs font-bold',
                            session.isBookable
                              ? 'bg-brand-olive text-brand-forest'
                              : 'bg-brand-ink/10 text-brand-ink',
                          ].join(' ')}
                        >
                          {session.isBookable
                            ? `Còn ${session.remainingSeats}/${session.capacity} chỗ`
                            : session.remainingSeats === 0
                              ? 'Đã hết chỗ'
                              : 'Tạm đóng'}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-brand-forest capitalize">
                        {formatSessionDate(session.startsAt)}
                      </h3>

                      <dl className="mt-3 space-y-1.5 text-sm text-brand-ink/85">
                        <div className="flex items-center gap-2">
                          <Clock className="size-4 shrink-0 text-brand-forest" aria-hidden="true" />
                          <dt className="sr-only">Khung giờ</dt>
                          <dd>{formatSessionTimeRange(session.startsAt, session.endsAt)}</dd>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin
                            className="size-4 shrink-0 text-brand-forest"
                            aria-hidden="true"
                          />
                          <dt className="sr-only">Địa điểm</dt>
                          <dd>{session.location || 'Địa điểm đang cập nhật'}</dd>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="size-4 shrink-0 text-brand-forest" aria-hidden="true" />
                          <dt className="sr-only">Sức chứa</dt>
                          <dd>
                            Đã đặt {session.bookedSeats} / {session.capacity} chỗ
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-brand-ink/10 pt-4">
                      {workshop ? (
                        <p className="text-lg font-black text-brand-forest">
                          <Price amount={workshop.price} />
                          <span className="text-xs font-medium text-brand-ink/75"> / người</span>
                        </p>
                      ) : null}
                      {session.isBookable && workshop ? (
                        <Button asChild>
                          <Link href={`/dang-ky?goi=${workshop.slug}&buoi=${session.id}`}>
                            Chọn buổi này
                            <ArrowRight className="size-4" aria-hidden="true" />
                          </Link>
                        </Button>
                      ) : (
                        <Button disabled variant="secondary">
                          Không nhận đăng ký
                        </Button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </Container>
      </Section>

      <CtaBanner
        eyebrow="Tiết kiệm hơn khi sống xanh"
        heading="Có chai thủy tinh sạch ở nhà?"
        accentPhrase="Đổi lấy ưu đãi ngay."
        description="Kiểm tra nhanh mức giảm dự kiến từ 5.000đ đến 30.000đ trước khi hoàn tất đăng ký workshop."
        primaryCta={{ label: 'Tính ưu đãi đổi chai', href: '/doi-chai#may-tinh' }}
        secondaryCta={{ label: 'Đăng ký workshop', href: '/dang-ky' }}
      />
    </>
  )
}
