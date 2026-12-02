import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { Container, Section } from '@/components/layout/primitives'

export function CtaBanner({
  eyebrow = 'Bắt đầu cùng RE:GLASS',
  heading = 'Một chiếc chai cũ –',
  accentPhrase = 'Một vòng đời mới.',
  description = 'Mang chai thủy tinh đã rửa sạch đến RE:GLASS để nhận ưu đãi workshop, hoặc chọn ngay một buổi sáng tạo cuối tuần cùng bạn bè.',
  primaryCta = { label: 'Đăng ký workshop', href: '/dang-ky' },
  secondaryCta = { label: 'Tính ưu đãi đổi chai', href: '/doi-chai#may-tinh' },
}: {
  eyebrow?: string
  heading?: string
  accentPhrase?: string
  description?: string
  primaryCta?: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
}) {
  return (
    <Section tone="forest" className="relative overflow-hidden">
      {/* Subtle architectural typographic backdrop (decorative only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(5rem,18vw,14rem)] font-black tracking-tighter text-brand-cream/[0.04] select-none"
      >
        RE:GLASS
      </div>
      <Container className="relative z-10 text-center">
        <p className="eyebrow text-brand-olive">{eyebrow}</p>
        <h2 className="mx-auto mt-4 max-w-[20ch] text-h1 font-extrabold text-brand-cream">
          {heading}{' '}
          {accentPhrase ? (
            <span className="font-editorial font-medium italic text-brand-olive">
              {accentPhrase}
            </span>
          ) : null}
        </h2>
        <p className="mx-auto mt-5 max-w-prose text-lead text-brand-cream/85">{description}</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={primaryCta.href}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-cream px-7 text-base font-bold text-brand-forest no-underline transition-colors hover:bg-brand-olive"
          >
            {primaryCta.label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href={secondaryCta.href}
            className="inline-flex min-h-12 items-center justify-center rounded-md border border-brand-cream/45 px-7 text-base font-semibold text-brand-cream no-underline transition-colors hover:border-brand-cream hover:bg-brand-cream/10"
          >
            {secondaryCta.label}
          </Link>
        </div>
      </Container>
    </Section>
  )
}
