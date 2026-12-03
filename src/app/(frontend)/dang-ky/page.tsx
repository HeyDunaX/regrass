import type { Metadata } from 'next'

import { BookingForm } from '@/components/booking/BookingForm'
import { Container, Eyebrow, Section } from '@/components/layout/primitives'
import { getActiveWorkshops, getAllUpcomingSessionsMap } from '@/lib/cms'
import { IMAGE_ASSETS } from '@/lib/media'

/**
 * Edge-cached shell (ISR 60s) so `/dang-ky` opens in ~75ms with zero serverless cold start.
 * BookingForm silently refreshes live seat availability from `/api/public/workshops/:id/sessions`
 * on mount, and POST `/api/public/bookings` enforces atomic capacity on the server.
 */
export const revalidate = 60

export const metadata: Metadata = {
  title: 'Đăng ký workshop',
  description:
    'Đặt chỗ tham gia workshop trang trí chai thủy tinh và cắm hoa tại RE:GLASS. Chọn gói, chọn buổi trống chỗ và áp dụng mã ưu đãi (nếu có).',
  alternates: { canonical: '/dang-ky' },
  openGraph: {
    title: 'Đăng ký workshop RE:GLASS',
    description: 'Chọn gói Basic, Flower hoặc Premium và giữ chỗ trực tuyến.',
    images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
  },
}

export default async function BookingPage() {
  const [workshops, sessionsMap] = await Promise.all([
    getActiveWorkshops(),
    getAllUpcomingSessionsMap(),
  ])

  return (
    <Section tone="cream" className="pt-10 pb-20">
      <Container>
        <div className="max-w-2xl">
          <Eyebrow>Đặt chỗ trực tuyến</Eyebrow>
          <h1 className="mt-3">Đăng ký workshop RE:GLASS</h1>
          <p className="mt-4 text-lead text-brand-ink/85">
            Chọn gói trải nghiệm và khung giờ còn trống. Giá cuối cùng và tình trạng chỗ được hệ
            thống RE:GLASS xác nhận trực tiếp khi bạn gửi đơn.
          </p>
        </div>

        <div className="mt-10">
          <BookingForm
            workshops={workshops.map((w) => ({
              id: w.id,
              name: w.name,
              slug: w.slug,
              tier: w.tier,
              price: w.price,
              summary: w.summary,
            }))}
            initialSessionsMap={sessionsMap}
          />
        </div>
      </Container>
    </Section>
  )
}
