import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

import { Container, Eyebrow, Section } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'

export default function FrontendNotFound() {
  return (
    <Section tone="cream" className="py-20">
      <Container className="text-center">
        <Eyebrow>Lỗi 404</Eyebrow>
        <h1 className="mx-auto mt-3 max-w-[18ch]">Không tìm thấy trang bạn yêu cầu</h1>
        <p className="mx-auto mt-4 max-w-prose text-lead text-brand-ink/85">
          Đường dẫn có thể đã thay đổi hoặc nội dung hiện không còn mở công khai. Bạn có thể quay về
          trang chủ hoặc khám phá các gói workshop của RE:GLASS.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Về trang chủ
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/workshop">Xem các gói workshop</Link>
          </Button>
        </div>
      </Container>
    </Section>
  )
}
