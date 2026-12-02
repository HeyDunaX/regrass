'use client'

import { ArrowRight, Check, CheckCircle2, Copy, Recycle } from 'lucide-react'
import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'

import { BOOKING_STORAGE_KEY } from '@/components/booking/BookingForm'
import { Price } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import { formatSessionDate, formatSessionTimeRange } from '@/lib/date'
import { vi, type BookingStatus, type PaymentStatus } from '@/lib/status'
import type { PublicBookingResult } from '@/services/bookings'

const subscribeStorage = () => () => {}

function readStoredBookingRaw(): string | null {
  try {
    return window.sessionStorage.getItem(BOOKING_STORAGE_KEY)
  } catch {
    return null
  }
}

export function BookingConfirmationView({ referenceFromUrl }: { referenceFromUrl?: string }) {
  const rawStored = useSyncExternalStore(subscribeStorage, readStoredBookingRaw, () => null)
  const [copied, setCopied] = useState(false)

  let booking: PublicBookingResult | null = null
  if (rawStored) {
    try {
      const parsed = JSON.parse(rawStored) as PublicBookingResult
      if (!referenceFromUrl || parsed.reference === referenceFromUrl) {
        booking = parsed
      }
    } catch {
      // Ignore malformed storage payload
    }
  }

  const reference = booking?.reference ?? referenceFromUrl

  const copyReference = async () => {
    if (!reference) return
    try {
      await navigator.clipboard.writeText(reference)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      // Clipboard API unavailable
    }
  }

  if (!reference) {
    return (
      <div className="mx-auto max-w-xl rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-8 text-center">
        <h1 className="text-h2 text-brand-forest">Chưa có thông tin đơn đăng ký</h1>
        <p className="mt-4 text-base text-brand-ink/85">
          Nếu bạn chưa hoàn tất đặt lịch workshop, hãy chọn gói và buổi phù hợp tại trang đăng ký.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/dang-ky">
              Đi tới trang đăng ký
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Về trang chủ</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="rounded-[var(--radius-card)] border border-brand-forest/25 bg-card p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="mt-1 size-7 shrink-0 text-success" aria-hidden="true" />
          <div>
            <p className="eyebrow text-success">Đã ghi nhận đăng ký</p>
            <h1 className="mt-1 text-h2 text-brand-forest">Cảm ơn bạn đã đăng ký workshop!</h1>
            <p className="mt-2 text-base text-brand-ink/85">
              Hệ thống RE:GLASS đã giữ chỗ thành công. Vui lòng lưu lại mã đăng ký bên dưới để đối
              chiếu khi đến buổi workshop.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md bg-brand-forest px-5 py-4 text-brand-cream">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-olive uppercase">
              Mã đăng ký của bạn
            </p>
            <p
              className="mt-1 font-mono text-2xl font-black tracking-wide"
              data-testid="booking-reference"
            >
              {reference}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void copyReference()}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-brand-cream/40 px-4 text-xs font-bold text-brand-cream transition-colors hover:bg-brand-cream/15"
          >
            {copied ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="size-4" aria-hidden="true" />
                Sao chép mã
              </>
            )}
          </button>
        </div>

        {booking ? (
          <dl className="mt-6 divide-y divide-brand-ink/12 border-t border-brand-ink/15 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Gói workshop</dt>
              <dd className="font-bold text-brand-forest">{booking.workshopName}</dd>
            </div>
            {booking.sessionStartsAt ? (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Thời gian buổi học</dt>
                <dd className="text-right font-semibold text-brand-ink capitalize">
                  {formatSessionDate(booking.sessionStartsAt)} ·{' '}
                  {formatSessionTimeRange(booking.sessionStartsAt)}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Số người tham gia</dt>
              <dd className="font-semibold text-brand-ink tabular-nums">
                {booking.participants} người
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Đơn giá</dt>
              <dd className="font-semibold text-brand-ink">
                <Price amount={booking.unitPrice} /> / người
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Tạm tính</dt>
              <dd className="font-semibold text-brand-ink">
                <Price amount={booking.subtotal} />
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Giảm giá ưu đãi</dt>
              <dd className="font-semibold text-brand-forest">
                {booking.discountAmount > 0 ? (
                  <>
                    −<Price amount={booking.discountAmount} />
                  </>
                ) : (
                  '0đ'
                )}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt className="text-base font-bold text-brand-forest">
                Thành tiền (máy chủ xác nhận)
              </dt>
              <dd className="text-2xl font-black text-brand-forest" data-testid="booking-total">
                <Price amount={booking.total} />
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Trạng thái đơn</dt>
              <dd className="font-semibold text-brand-forest">
                {vi.booking[booking.status as BookingStatus] ?? booking.status}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Thanh toán</dt>
              <dd className="font-semibold text-brand-ink">
                {vi.payment[booking.paymentStatus as PaymentStatus] ?? booking.paymentStatus}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-5 text-sm leading-relaxed text-brand-ink/85">
            Vì lý do bảo mật dữ liệu khách hàng, chi tiết đơn không được truy xuất công khai qua
            đường dẫn. Hãy giữ mã đăng ký <strong className="font-mono">{reference}</strong> để nhân
            viên RE:GLASS hỗ trợ tra cứu khi cần.
          </p>
        )}
      </div>

      <div className="flex items-start gap-3.5 rounded-[var(--radius-card)] bg-brand-olive/50 p-5 text-sm text-brand-ink">
        <Recycle className="mt-0.5 size-5 shrink-0 text-brand-forest" aria-hidden="true" />
        <div>
          <p className="font-bold text-brand-forest">Lưu ý chuẩn bị trước buổi workshop</p>
          <p className="mt-1 leading-relaxed text-brand-ink/85">
            Nếu bạn dự định mang chai thủy tinh cũ đến đổi ưu đãi hoặc dùng trực tiếp, hãy chọn chai
            nguyên vẹn không nứt mẻ, đổ hết chất lỏng, rửa sạch và để ráo trước khi đến.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/workshop">Xem thêm các gói workshop</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/doi-chai">Xem hướng dẫn chuẩn bị chai</Link>
        </Button>
      </div>
    </div>
  )
}
