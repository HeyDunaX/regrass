import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import type { NavLink } from '@/lib/payload'

type Settings = {
  tagline?: string | null
  slogan?: string | null
  contact?: {
    email?: string | null
    phone?: string | null
    address?: string | null
    openingHours?: string | null
    verified?: boolean | null
  } | null
  social?: { label: string; url: string; verified?: boolean | null }[] | null
} | null

/**
 * Editorial dark-forest footer inspired by bold sustainable editorial craft brands.
 * Strictly respects honesty policy: unverified contact fields render as “Đang cập nhật”.
 */
export function SiteFooter({ nav, settings }: { nav: NavLink[]; settings: Settings }) {
  const contact = settings?.contact?.verified ? settings.contact : null
  const social = (settings?.social ?? []).filter((s) => s.verified)

  return (
    <footer data-surface="dark" className="on-dark bg-brand-forest text-brand-cream">
      <div className="container-wide py-16 lg:py-20">
        {/* Top brand statement band */}
        <div className="flex flex-col justify-between gap-8 border-b border-brand-cream/15 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-3xl font-black tracking-tight text-brand-cream sm:text-4xl">
              RE<span className="text-brand-amber">:</span>GLASS
            </p>
            <p className="mt-3 text-lg font-medium text-brand-cream/95">
              {settings?.tagline ?? 'Tái chế thủy tinh – Kiến tạo giá trị xanh'}
            </p>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-brand-cream/80">
              Không gian workshop sáng tạo thủ công biến những chiếc chai thủy tinh đã qua sử dụng
              thành bình hoa nghệ thuật — nơi mỗi chiếc chai cũ bắt đầu một vòng đời mới.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Link
              href="/dang-ky"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-cream px-6 text-sm font-bold text-brand-forest no-underline transition-colors hover:bg-brand-olive"
            >
              Đăng ký workshop
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/doi-chai"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-brand-cream/40 px-6 text-sm font-semibold text-brand-cream no-underline transition-colors hover:border-brand-cream hover:bg-brand-cream/10"
            >
              Đổi chai nhận ưu đãi
            </Link>
          </div>
        </div>

        {/* Navigation & contact columns */}
        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-2 lg:grid-cols-12 [&>*]:min-w-0">
          <nav aria-label="Liên kết cuối trang" className="lg:col-span-4">
            <p className="eyebrow text-brand-olive">Khám phá</p>
            <ul className="mt-4 grid grid-cols-1 gap-1 xs:grid-cols-2 md:grid-cols-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className="inline-flex min-h-11 items-center text-sm font-medium text-brand-cream/90 no-underline transition-colors hover:text-brand-olive hover:underline"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Trải nghiệm và hỗ trợ" className="lg:col-span-4">
            <p className="eyebrow text-brand-olive">Trải nghiệm</p>
            <ul className="mt-4 flex flex-col gap-1">
              <li>
                <Link
                  href="/dang-ky"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-brand-cream/90 no-underline transition-colors hover:text-brand-olive hover:underline"
                >
                  Đặt lịch workshop
                </Link>
              </li>
              <li>
                <Link
                  href="/doi-chai#may-tinh"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-brand-cream/90 no-underline transition-colors hover:text-brand-olive hover:underline"
                >
                  Máy tính ưu đãi đổi chai
                </Link>
              </li>
              <li>
                <Link
                  href="/doi-chai#tieu-chuan"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-brand-cream/90 no-underline transition-colors hover:text-brand-olive hover:underline"
                >
                  Tiêu chuẩn chai tiếp nhận
                </Link>
              </li>
              <li>
                <Link
                  href="/doi-chai#faq"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-brand-cream/90 no-underline transition-colors hover:text-brand-olive hover:underline"
                >
                  Câu hỏi thường gặp
                </Link>
              </li>
            </ul>
          </nav>

          <address className="not-italic [overflow-wrap:anywhere] lg:col-span-4">
            <p className="eyebrow text-brand-olive">Liên hệ</p>
            <dl className="mt-4 space-y-2.5 text-sm text-brand-cream/90">
              <div>
                <dt className="inline font-semibold text-brand-cream">Địa chỉ: </dt>
                <dd className="inline">{contact?.address || 'Đang cập nhật'}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-brand-cream">Điện thoại: </dt>
                <dd className="inline">
                  {contact?.phone ? (
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                      className="text-brand-cream hover:underline"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    'Đang cập nhật'
                  )}
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-brand-cream">Email: </dt>
                <dd className="inline">
                  {contact?.email ? (
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-brand-cream hover:underline"
                    >
                      {contact.email}
                    </a>
                  ) : (
                    'Đang cập nhật'
                  )}
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-brand-cream">Giờ mở cửa: </dt>
                <dd className="inline">{contact?.openingHours || 'Đang cập nhật'}</dd>
              </div>
            </dl>
            {social.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-3">
                {social.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="inline-flex min-h-11 items-center rounded-md border border-brand-cream/30 px-3.5 text-xs font-semibold text-brand-cream no-underline transition-colors hover:border-brand-olive hover:text-brand-olive"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-brand-cream/70">
                Kênh mạng xã hội chính thức đang được cập nhật.
              </p>
            )}
          </address>
        </div>

        {/* Bottom baseline */}
        <div className="flex flex-col gap-3 border-t border-brand-cream/15 pt-8 text-xs text-brand-cream/75 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold tracking-wider uppercase">
            {settings?.slogan ?? 'RECYCLE • RECREATE • RECONNECT'}
          </p>
          <p>
            © {new Date().getFullYear()} RE:GLASS. Hình ảnh minh họa ý tưởng được tạo riêng cho
            RE:GLASS.
          </p>
        </div>
      </div>
    </footer>
  )
}
