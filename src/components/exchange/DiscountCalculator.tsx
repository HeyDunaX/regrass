'use client'

import { AlertCircle, ArrowRight, Calculator, Info } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useMemo, useState } from 'react'

import { Price } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  DEFAULT_DISCOUNT_RULES,
  estimateQuote,
  MAX_PARTICIPANTS_PER_BOOKING,
  MAX_QUANTITY_INPUT,
  type DiscountRule,
} from '@/lib/pricing'

export type CalculatorWorkshop = {
  slug: string
  tier: string
  name: string
  price: number
}

type DiscountCalculatorProps = {
  workshops: CalculatorWorkshop[]
  rules?: readonly DiscountRule[]
  initialWorkshopSlug?: string
}

function DiscountCalculatorInner({
  workshops,
  rules = DEFAULT_DISCOUNT_RULES,
  initialWorkshopSlug,
}: DiscountCalculatorProps) {
  const defaultPkg =
    workshops.find((w) => w.slug === initialWorkshopSlug) ??
    workshops.find((w) => w.tier === 'flower') ??
    workshops[0]

  const [selectedSlug, setSelectedSlug] = useState<string>(defaultPkg?.slug ?? 'flower')
  const [peopleRaw, setPeopleRaw] = useState<string>('1')
  const [bringsBottles, setBringsBottles] = useState<boolean>(true)
  const [bottlesRaw, setBottlesRaw] = useState<string>('0')
  const [method, setMethod] = useState<'exchange-for-discount' | 'bring-own-bottle'>(
    'exchange-for-discount',
  )

  const selectedWorkshop = workshops.find((w) => w.slug === selectedSlug) ?? workshops[0]

  const validation = useMemo(() => {
    const errors: { people?: string; bottles?: string } = {}

    const trimmedPeople = peopleRaw.trim()
    const parsedPeople = Number(trimmedPeople)
    if (
      !trimmedPeople ||
      !Number.isFinite(parsedPeople) ||
      !Number.isInteger(parsedPeople) ||
      parsedPeople < 1 ||
      parsedPeople > MAX_PARTICIPANTS_PER_BOOKING
    ) {
      errors.people = `Số người phải là số nguyên từ 1 đến ${MAX_PARTICIPANTS_PER_BOOKING}.`
    }

    let effectiveBottles = 0
    if (bringsBottles) {
      const trimmedBottles = bottlesRaw.trim()
      const parsedBottles = Number(trimmedBottles)
      if (
        trimmedBottles === '' ||
        !Number.isFinite(parsedBottles) ||
        !Number.isInteger(parsedBottles) ||
        parsedBottles < 0 ||
        parsedBottles > MAX_QUANTITY_INPUT
      ) {
        errors.bottles = `Số chai dự kiến phải là số nguyên không âm (0 – ${MAX_QUANTITY_INPUT}).`
      } else {
        effectiveBottles = parsedBottles
      }
    }

    if (errors.people || errors.bottles || !selectedWorkshop) {
      return { errors, quote: null, people: null, effectiveBottles: 0 }
    }

    const quote = estimateQuote({
      unitPrice: selectedWorkshop.price,
      participants: parsedPeople,
      declaredBottles: effectiveBottles,
      bringsBottles,
      rules,
    })

    return { errors, quote, people: parsedPeople, effectiveBottles }
  }, [peopleRaw, bottlesRaw, bringsBottles, selectedWorkshop, rules])

  const bookingHref = useMemo(() => {
    const params = new URLSearchParams()
    if (selectedWorkshop) params.set('goi', selectedWorkshop.slug)
    if (validation.people) params.set('soNguoi', String(validation.people))
    if (bringsBottles && validation.effectiveBottles > 0) {
      params.set('soChai', String(validation.effectiveBottles))
    }
    return `/dang-ky?${params.toString()}`
  }, [selectedWorkshop, validation.people, validation.effectiveBottles, bringsBottles])

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      {/* Left: Inputs */}
      <div className="space-y-6 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream p-6 sm:p-8 lg:col-span-7">
        <div className="flex items-center gap-2.5">
          <Calculator className="size-5 text-brand-forest" aria-hidden="true" />
          <h3 className="text-h3 text-brand-forest">Nhập thông tin dự kiến</h3>
        </div>

        {/* Workshop package selector */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold text-brand-forest">1. Chọn gói workshop</legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {workshops.map((w) => {
              const active = w.slug === selectedSlug
              return (
                <label
                  key={w.slug}
                  data-testid={`calc-pkg-${w.tier}`}
                  className={[
                    'flex cursor-pointer flex-col rounded-md border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-brand-forest focus-within:ring-offset-2',
                    active
                      ? 'border-brand-forest bg-brand-olive/50 ring-1 ring-brand-forest'
                      : 'border-brand-ink/20 bg-card hover:border-brand-forest/60',
                  ].join(' ')}
                >
                  <input
                    type="radio"
                    name="calc-package"
                    value={w.slug}
                    checked={active}
                    onChange={() => setSelectedSlug(w.slug)}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between gap-2 text-sm font-bold text-brand-forest">
                    {w.name}
                    {w.tier === 'flower' ? (
                      <span className="rounded-sm bg-brand-amber px-1.5 py-0.5 text-[10px] font-bold text-brand-ink">
                        Đề xuất
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1.5 text-lg font-black text-brand-forest">
                    <Price amount={w.price} />
                  </span>
                  <span className="text-xs text-muted-foreground">/ người</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        {/* People count */}
        <div className="space-y-2">
          <Label htmlFor="calc-people">2. Số người tham gia</Label>
          <Input
            id="calc-people"
            type="text"
            inputMode="numeric"
            value={peopleRaw}
            onChange={(e) => setPeopleRaw(e.target.value)}
            aria-invalid={Boolean(validation.errors.people)}
            aria-describedby={validation.errors.people ? 'calc-people-error' : 'calc-people-help'}
          />
          <p id="calc-people-help" className="text-xs text-muted-foreground">
            Ưu đãi đổi chai áp dụng một lần trên tổng đơn, không nhân theo số người.
          </p>
          {validation.errors.people ? (
            <p
              id="calc-people-error"
              role="alert"
              className="flex items-center gap-1.5 text-sm font-medium text-destructive"
            >
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {validation.errors.people}
            </p>
          ) : null}
        </div>

        {/* Bring bottles toggle */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold text-brand-forest">
            3. Bạn có dự định mang chai thủy tinh cũ không?
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label
              className={[
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors',
                bringsBottles
                  ? 'border-brand-forest bg-brand-olive/45 text-brand-forest'
                  : 'border-brand-ink/20 bg-card text-brand-ink',
              ].join(' ')}
            >
              <input
                type="radio"
                name="calc-brings"
                checked={bringsBottles}
                onChange={() => setBringsBottles(true)}
                className="size-4 accent-[var(--brand-forest)]"
              />
              Có mang chai đến đổi
            </label>
            <label
              className={[
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors',
                !bringsBottles
                  ? 'border-brand-forest bg-brand-olive/45 text-brand-forest'
                  : 'border-brand-ink/20 bg-card text-brand-ink',
              ].join(' ')}
            >
              <input
                type="radio"
                name="calc-brings"
                checked={!bringsBottles}
                onChange={() => setBringsBottles(false)}
                className="size-4 accent-[var(--brand-forest)]"
              />
              Không mang chai
            </label>
          </div>
        </fieldset>

        {bringsBottles ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="calc-bottles">4. Số chai dự kiến mang đến</Label>
              <Input
                id="calc-bottles"
                type="text"
                inputMode="numeric"
                value={bottlesRaw}
                onChange={(e) => setBottlesRaw(e.target.value)}
                aria-invalid={Boolean(validation.errors.bottles)}
                aria-describedby={
                  validation.errors.bottles ? 'calc-bottles-error' : 'calc-bottles-help'
                }
              />
              <p id="calc-bottles-help" className="text-xs text-muted-foreground">
                Từ 5 chai hợp lệ trở lên đều giảm tối đa 30.000đ / đơn.
              </p>
              {validation.errors.bottles ? (
                <p
                  id="calc-bottles-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-sm font-medium text-destructive"
                >
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  {validation.errors.bottles}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="calc-method">Hình thức tham gia (tùy chọn)</Label>
              <select
                id="calc-method"
                value={method}
                onChange={(e) =>
                  setMethod(e.target.value as 'exchange-for-discount' | 'bring-own-bottle')
                }
                className="h-11 w-full rounded-md border border-input bg-card px-3 text-base text-brand-ink focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="exchange-for-discount">
                  Đổi chai lấy ưu đãi, dùng chai tại xưởng
                </option>
                <option value="bring-own-bottle">Dùng chính chai của bạn để sáng tạo</option>
              </select>
            </div>
          </div>
        ) : (
          <p className="rounded-md bg-brand-olive/30 px-4 py-3 text-sm text-brand-forest">
            Bạn chọn <strong>không mang chai</strong> — mức giảm dự kiến được đặt về{' '}
            <strong>0đ</strong>. RE:GLASS vẫn chuẩn bị đầy đủ chai thủy tinh tái sử dụng trong gói
            workshop.
          </p>
        )}
      </div>

      {/* Right: Live Estimate Result */}
      <div
        aria-live="polite"
        aria-atomic="true"
        data-testid="calculator-result"
        className="rounded-[var(--radius-card)] bg-brand-forest p-6 text-brand-cream sm:p-8 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow text-brand-olive">Kết quả ước tính</p>
          <span className="rounded-sm bg-brand-amber px-2.5 py-0.5 text-xs font-bold text-brand-ink">
            Giá tạm tính
          </span>
        </div>

        {validation.quote ? (
          <>
            <dl className="mt-6 space-y-3.5 border-y border-brand-cream/15 py-5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-brand-cream/80">Gói lựa chọn</dt>
                <dd className="font-bold text-brand-cream">
                  {selectedWorkshop?.name} (<Price amount={validation.quote.unitPrice} />
                  /người)
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-brand-cream/80">Số người</dt>
                <dd className="font-semibold tabular-nums">
                  {validation.quote.participants} người
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-brand-cream/80">Giá gốc</dt>
                <dd className="font-semibold" data-testid="calc-subtotal">
                  <Price amount={validation.quote.subtotal} />
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-brand-cream/80">
                  Mức giảm dự kiến ({validation.effectiveBottles} chai)
                </dt>
                <dd className="font-bold text-brand-olive" data-testid="calc-discount">
                  {validation.quote.discountAmount > 0 ? (
                    <>
                      −<Price amount={validation.quote.discountAmount} />
                    </>
                  ) : (
                    '0đ'
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between gap-3">
              <span className="text-sm font-bold text-brand-olive">Tổng tiền tạm tính</span>
              <span
                className="text-3xl font-black text-brand-cream sm:text-4xl"
                data-testid="calc-total"
              >
                <Price amount={validation.quote.total} />
              </span>
            </div>

            <div className="mt-6">
              <Button
                asChild
                size="lg"
                className="w-full bg-brand-cream text-brand-forest hover:bg-brand-olive"
              >
                <Link href={bookingHref}>
                  Đăng ký với lựa chọn này
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </>
        ) : (
          <div className="mt-6 rounded-md border border-brand-cream/25 bg-brand-cream/10 p-4 text-sm text-brand-cream">
            Vui lòng nhập số người và số chai hợp lệ (số nguyên không âm) để xem giá tạm tính.
          </div>
        )}

        <div className="mt-6 flex items-start gap-2.5 border-t border-brand-cream/15 pt-4 text-xs leading-relaxed text-brand-cream/80">
          <Info className="mt-0.5 size-4 shrink-0 text-brand-olive" aria-hidden="true" />
          <p>
            Đây là <strong>giá tạm tính</strong> để bạn tham khảo, không phải thao tác cấp mã ưu
            đãi. Số chai hợp lệ và mức giảm chính thức chỉ được xác nhận sau khi nhân viên kiểm tra
            chai thực tế tại workshop.
          </p>
        </div>
      </div>
    </div>
  )
}

function DiscountCalculatorWithParams(props: DiscountCalculatorProps) {
  const searchParams = useSearchParams()
  const goi = searchParams.get('goi') ?? props.initialWorkshopSlug
  return <DiscountCalculatorInner {...props} key={goi ?? 'default'} initialWorkshopSlug={goi} />
}

export function DiscountCalculator(props: DiscountCalculatorProps) {
  return (
    <Suspense fallback={<DiscountCalculatorInner {...props} />}>
      <DiscountCalculatorWithParams {...props} />
    </Suspense>
  )
}
