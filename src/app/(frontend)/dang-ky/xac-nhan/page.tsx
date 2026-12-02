import type { Metadata } from 'next'

import { BookingConfirmationView } from '@/components/booking/BookingConfirmationView'
import { Container, Section } from '@/components/layout/primitives'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Xác nhận đăng ký workshop',
  description: 'Thông tin xác nhận mã đăng ký workshop RE:GLASS của bạn.',
  robots: { index: false, follow: false },
}

export default async function BookingConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ma?: string }>
}) {
  const { ma } = await searchParams
  return (
    <Section tone="cream" className="py-14 sm:py-20">
      <Container>
        <BookingConfirmationView referenceFromUrl={ma} />
      </Container>
    </Section>
  )
}
