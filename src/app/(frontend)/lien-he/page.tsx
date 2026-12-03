import { ArrowRight, Clock, ExternalLink, Info, Mail, MapPin, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { Container, Eyebrow, Section } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import { IMAGE_ASSETS } from '@/lib/media'
import { getLayoutData } from '@/lib/payload'

export const revalidate = 600

export const metadata: Metadata = {
  title: 'Liên hệ RE:GLASS',
  description:
    'Thông tin liên hệ, địa điểm tổ chức workshop và kênh hỗ trợ chính thức của RE:GLASS.',
  alternates: { canonical: '/lien-he' },
  openGraph: {
    title: 'Liên hệ RE:GLASS',
    description: 'Kết nối với RE:GLASS về lịch workshop, đổi chai ưu đãi và đặt lịch nhóm.',
    images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
  },
}

export default async function ContactPage() {
  const { settings } = await getLayoutData()
  const verifiedContact = settings?.contact?.verified ? settings.contact : null
  const verifiedSocial = (settings?.social ?? []).filter((s) => s.verified)

  return (
    <>
      <Section tone="cream" className="pb-16">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Kết nối cùng RE:GLASS</Eyebrow>
            <h1 className="mt-3">Liên hệ &amp; hỗ trợ</h1>
            <p className="mt-4 text-lead text-brand-ink/85">
              Tra cứu thông tin liên hệ chính thức, giờ hoạt động và các hướng dẫn đăng ký workshop
              cho cá nhân hoặc nhóm.
            </p>
          </div>

          {!verifiedContact ? (
            <div className="mt-8 flex items-start gap-3.5 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-olive/45 p-5 text-sm text-brand-ink">
              <Info className="mt-0.5 size-5 shrink-0 text-brand-forest" aria-hidden="true" />
              <div>
                <p className="font-bold text-brand-forest">
                  Thông tin địa chỉ và hotline chính thức đang được cập nhật
                </p>
                <p className="mt-1 leading-relaxed text-brand-ink/85">
                  RE:GLASS chỉ công bố địa chỉ xưởng, số điện thoại và kênh mạng xã hội sau khi chủ
                  dự án xác minh trong hệ thống quản trị. Khi được xác nhận, thông tin sẽ tự động
                  hiển thị đầy đủ tại đây.
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Contact cards from CMS site-settings */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-6">
                <MapPin className="size-5 text-brand-forest" aria-hidden="true" />
                <h2 className="mt-4 text-base font-bold text-brand-forest">Địa điểm tổ chức</h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink/90">
                  {verifiedContact?.address || 'Đang cập nhật'}
                </p>
                {verifiedContact?.mapUrl && /^https:\/\//.test(verifiedContact.mapUrl) ? (
                  <a
                    href={verifiedContact.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-forest underline"
                  >
                    Mở trên bản đồ
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <div className="rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-6">
                <Phone className="size-5 text-brand-forest" aria-hidden="true" />
                <h2 className="mt-4 text-base font-bold text-brand-forest">Điện thoại / Hotline</h2>
                <p className="mt-2 text-sm text-brand-ink/90">
                  {verifiedContact?.phone ? (
                    <a
                      href={`tel:${verifiedContact.phone.replace(/\s+/g, '')}`}
                      className="font-semibold underline"
                    >
                      {verifiedContact.phone}
                    </a>
                  ) : (
                    'Đang cập nhật'
                  )}
                </p>
              </div>

              <div className="rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-6">
                <Mail className="size-5 text-brand-forest" aria-hidden="true" />
                <h2 className="mt-4 text-base font-bold text-brand-forest">Email</h2>
                <p className="mt-2 text-sm break-all text-brand-ink/90">
                  {verifiedContact?.email ? (
                    <a href={`mailto:${verifiedContact.email}`} className="font-semibold underline">
                      {verifiedContact.email}
                    </a>
                  ) : (
                    'Đang cập nhật'
                  )}
                </p>
              </div>

              <div className="rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-6">
                <Clock className="size-5 text-brand-forest" aria-hidden="true" />
                <h2 className="mt-4 text-base font-bold text-brand-forest">Giờ mở cửa</h2>
                <p className="mt-2 text-sm text-brand-ink/90">
                  {verifiedContact?.openingHours || 'Đang cập nhật'}
                </p>
              </div>
            </div>

            {/* Helpful pathways */}
            <aside className="flex flex-col justify-between rounded-[var(--radius-card)] bg-brand-forest p-7 text-brand-cream lg:col-span-5">
              <div>
                <p className="eyebrow text-brand-olive">Cần hỗ trợ nhanh?</p>
                <h2 className="mt-2 text-h3 text-brand-cream">Đăng ký hoặc tra cứu trực tuyến</h2>
                <p className="mt-3 text-sm leading-relaxed text-brand-cream/85">
                  Bạn có thể xem lịch buổi mở đăng ký mới nhất, kiểm tra tiêu chuẩn chai thủy tinh
                  hợp lệ hoặc ước tính tổng chi phí workshop ngay trên website.
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    href="/dang-ky"
                    className="inline-flex min-h-12 items-center justify-between rounded-md bg-brand-cream px-5 text-sm font-bold text-brand-forest no-underline transition-colors hover:bg-brand-olive"
                  >
                    <span>Đăng ký workshop trực tuyến</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/doi-chai#may-tinh"
                    className="inline-flex min-h-12 items-center justify-between rounded-md border border-brand-cream/35 px-5 text-sm font-semibold text-brand-cream no-underline transition-colors hover:bg-brand-cream/10"
                  >
                    <span>Tính ưu đãi đổi chai</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/doi-chai#faq"
                    className="inline-flex min-h-12 items-center justify-between rounded-md border border-brand-cream/35 px-5 text-sm font-semibold text-brand-cream no-underline transition-colors hover:bg-brand-cream/10"
                  >
                    <span>Xem câu hỏi thường gặp</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="mt-8 border-t border-brand-cream/15 pt-5">
                <p className="text-xs font-bold tracking-wider text-brand-olive uppercase">
                  Mạng xã hội chính thức
                </p>
                {verifiedSocial.length > 0 ? (
                  <ul className="mt-3 flex flex-wrap gap-2.5">
                    {verifiedSocial.map((s) => (
                      <li key={s.url}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-brand-cream/35 px-3.5 text-xs font-semibold text-brand-cream no-underline hover:bg-brand-cream/10"
                        >
                          {s.label}
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-brand-cream/75">
                    Đang cập nhật — các tài khoản mạng xã hội sẽ hiển thị sau khi được xác minh.
                  </p>
                )}
              </div>
            </aside>
          </div>
        </Container>
      </Section>

      <Section tone="olive" aria-labelledby="group-booking-heading">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <Eyebrow>Nhóm bạn &amp; câu lạc bộ</Eyebrow>
              <h2 id="group-booking-heading" className="mt-2">
                Muốn đăng ký workshop theo nhóm?
              </h2>
              <p className="mt-3 text-base text-brand-ink/90">
                Mỗi lượt đăng ký trực tuyến hỗ trợ tối đa 20 người (tùy số chỗ còn lại của buổi).
                Bạn có thể ghi chú yêu cầu riêng của nhóm ngay trong biểu mẫu đăng ký.
              </p>
            </div>
            <Button asChild size="lg">
              <Link href="/dang-ky">
                Mở biểu mẫu đăng ký
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>

      <CtaBanner />
    </>
  )
}
