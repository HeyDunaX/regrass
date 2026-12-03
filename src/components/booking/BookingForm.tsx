'use client'

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Tag,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Price } from '@/components/layout/primitives'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatSessionDate, formatSessionTimeRange } from '@/lib/date'
import { formatVND } from '@/lib/money'
import { calculateQuote, MAX_PARTICIPANTS_PER_BOOKING } from '@/lib/pricing'
import type { PublicBookingResult } from '@/services/bookings'
import type { SessionAvailability } from '@/services/sessions'

export type BookingWorkshopOption = {
  id: number
  name: string
  slug: string
  tier: string
  price: number
  summary?: string | null
}

type VoucherState =
  | { status: 'empty' }
  | { status: 'checking' }
  | { status: 'valid'; code: string; discountAmount: number; expiresAt: string | null }
  | { status: 'invalid'; message: string; reason: 'not_found' | 'used' | 'expired' | 'void' }
  | { status: 'network_error'; message: string }

type FieldErrors = Partial<
  Record<'sessionId' | 'participants' | 'fullName' | 'phone' | 'email', string>
>

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function isValidVietnamesePhone(raw: string): boolean {
  const digits = raw.replace(/[\s.-]/g, '').replace(/^\+?84/, '0')
  return /^0\d{9,10}$/.test(digits)
}

export const BOOKING_STORAGE_KEY = 'reglass:lastBooking'

type BookingFormProps = {
  workshops: BookingWorkshopOption[]
  initialSessionsMap: Record<number, SessionAvailability[]>
  initialWorkshopSlug?: string
  initialSessionId?: number
  initialParticipants?: number
  declaredBottlesHint?: number
}

function BookingFormInner({
  workshops,
  initialSessionsMap,
  initialWorkshopSlug,
  initialSessionId,
  initialParticipants,
  declaredBottlesHint,
}: BookingFormProps) {
  const router = useRouter()

  const defaultWorkshop =
    workshops.find((w) => w.slug === initialWorkshopSlug) ??
    workshops.find((w) => w.tier === 'flower') ??
    workshops[0]

  const [selectedWorkshopId, setSelectedWorkshopId] = useState<number>(defaultWorkshop?.id ?? 0)
  const [sessions, setSessions] = useState<SessionAvailability[]>(
    defaultWorkshop ? (initialSessionsMap[defaultWorkshop.id] ?? []) : [],
  )
  const [sessionsState, setSessionsState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(() => {
    const initialList = defaultWorkshop ? (initialSessionsMap[defaultWorkshop.id] ?? []) : []
    if (initialSessionId && initialList.some((s) => s.id === initialSessionId && s.isBookable)) {
      return initialSessionId
    }
    return initialList.find((s) => s.isBookable)?.id ?? null
  })

  const [participants, setParticipants] = useState<number>(() => {
    if (
      initialParticipants &&
      Number.isInteger(initialParticipants) &&
      initialParticipants >= 1 &&
      initialParticipants <= MAX_PARTICIPANTS_PER_BOOKING
    ) {
      return initialParticipants
    }
    return 1
  })
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [customerNote, setCustomerNote] = useState(() =>
    declaredBottlesHint && declaredBottlesHint > 0
      ? `Dự kiến mang ${declaredBottlesHint} chai thủy tinh sạch đến kiểm tra tại xưởng.`
      : '',
  )
  const [voucherInput, setVoucherInput] = useState('')
  const [voucherState, setVoucherState] = useState<VoucherState>({ status: 'empty' })
  const [honeypot, setHoneypot] = useState('')

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmedFallback, setConfirmedFallback] = useState<PublicBookingResult | null>(null)

  // One idempotencyKey per logical submission attempt; reused across network retries.
  const idempotencyKeyRef = useRef<string>(createUuid())
  const errorBannerRef = useRef<HTMLDivElement>(null)

  const selectedWorkshop = useMemo(
    () => workshops.find((w) => w.id === selectedWorkshopId) ?? workshops[0],
    [workshops, selectedWorkshopId],
  )

  const selectedSession = useMemo(
    () => sessions.find((s) => s.id === selectedSessionId) ?? null,
    [sessions, selectedSessionId],
  )

  const loadSessions = useCallback(
    async (workshopId: number, preserveSessionId?: number | null) => {
      setSessionsState('loading')
      try {
        const res = await fetch(`/api/public/workshops/${workshopId}/sessions`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        })
        if (!res.ok) throw new Error('Không thể tải lịch buổi workshop')
        const json = (await res.json()) as { data?: SessionAvailability[] }
        const list = json.data ?? []
        setSessions(list)
        setSessionsState('idle')
        setSelectedSessionId((prev) => {
          const target = preserveSessionId ?? prev
          if (target && list.some((s) => s.id === target && s.isBookable)) return target
          return list.find((s) => s.isBookable)?.id ?? null
        })
      } catch {
        setSessionsState('error')
      }
    },
    [],
  )

  // Silent background refresh on mount so Edge-cached ISR page always displays live seat availability.
  useEffect(() => {
    if (!defaultWorkshop?.id) return
    const controller = new AbortController()
    fetch(`/api/public/workshops/${defaultWorkshop.id}/sessions`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<{ data?: SessionAvailability[] }>) : null))
      .then((json) => {
        if (!json?.data) return
        const list = json.data
        setSessions(list)
        setSelectedSessionId((prev) => {
          const target = initialSessionId ?? prev
          if (target && list.some((s) => s.id === target && s.isBookable)) return target
          return list.find((s) => s.isBookable)?.id ?? null
        })
      })
      .catch(() => {
        // Ignore abort or transient offline errors; initial ISR snapshot stays usable.
      })
    return () => controller.abort()
  }, [defaultWorkshop?.id, initialSessionId])

  const handleWorkshopChange = (newId: number) => {
    setSelectedWorkshopId(newId)
    setSubmitError(null)
    setFieldErrors((prev) => ({ ...prev, sessionId: undefined }))
    idempotencyKeyRef.current = createUuid()
    const cached = initialSessionsMap[newId]
    if (cached) {
      setSessions(cached)
      setSelectedSessionId(cached.find((s) => s.isBookable)?.id ?? null)
    }
    void loadSessions(newId, null)
  }

  const applyVoucher = async () => {
    const code = voucherInput.trim().toUpperCase()
    if (!code) {
      setVoucherState({ status: 'empty' })
      return
    }
    setVoucherState({ status: 'checking' })
    try {
      const payload: { code: string; phone?: string } = { code }
      if (phone.trim()) payload.phone = phone.trim()
      const res = await fetch('/api/public/vouchers/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await res.json().catch(() => ({}))) as {
        data?: {
          valid: boolean
          discountAmount?: number
          expiresAt?: string | null
          reason?: string
        }
        error?: { message?: string }
      }
      if (!res.ok) {
        setVoucherState({
          status: 'network_error',
          message: json.error?.message || 'Không thể kiểm tra mã lúc này. Vui lòng thử lại.',
        })
        return
      }
      if (json.data?.valid) {
        setVoucherState({
          status: 'valid',
          code,
          discountAmount: json.data.discountAmount ?? 0,
          expiresAt: json.data.expiresAt ?? null,
        })
        return
      }
      const reason = (json.data?.reason ?? 'not_found') as 'not_found' | 'used' | 'expired' | 'void'
      const messages: Record<typeof reason, string> = {
        not_found:
          'Mã ưu đãi không hợp lệ hoặc không khớp với số điện thoại đăng ký. (Mã RG-DEMO-3 chỉ mang tính minh họa.)',
        used: 'Mã ưu đãi này đã được sử dụng cho một đăng ký trước đó.',
        expired: 'Mã ưu đãi này đã hết hạn sử dụng.',
        void: 'Mã ưu đãi này đã bị vô hiệu hóa.',
      }
      setVoucherState({ status: 'invalid', reason, message: messages[reason] })
    } catch {
      setVoucherState({
        status: 'network_error',
        message: 'Lỗi kết nối khi kiểm tra mã ưu đãi. Vui lòng thử lại.',
      })
    }
  }

  const validateSingleField = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      const next = { ...prev }
      if (field === 'fullName' && fullName.trim() !== '') {
        next.fullName =
          fullName.trim().length < 2
            ? 'Vui lòng nhập họ tên đầy đủ (tối thiểu 2 ký tự).'
            : undefined
      }
      if (field === 'phone' && phone.trim() !== '') {
        next.phone = !isValidVietnamesePhone(phone)
          ? 'Số điện thoại Việt Nam không hợp lệ (ví dụ: 0912345678).'
          : undefined
      }
      if (field === 'email' && email.trim() !== '') {
        next.email = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
          ? 'Địa chỉ email không đúng định dạng.'
          : undefined
      }
      return next
    })
  }

  const validateAll = (): boolean => {
    const errors: FieldErrors = {}
    if (!selectedSession || !selectedSession.isBookable) {
      errors.sessionId = 'Vui lòng chọn một buổi workshop đang mở đăng ký.'
    } else if (participants > selectedSession.remainingSeats) {
      errors.participants = `Buổi này chỉ còn ${selectedSession.remainingSeats} chỗ trống.`
    }
    if (
      !Number.isInteger(participants) ||
      participants < 1 ||
      participants > MAX_PARTICIPANTS_PER_BOOKING
    ) {
      errors.participants = `Số người phải từ 1 đến ${MAX_PARTICIPANTS_PER_BOOKING}.`
    }
    if (fullName.trim().length < 2) {
      errors.fullName = 'Vui lòng nhập họ tên của bạn (tối thiểu 2 ký tự).'
    }
    if (!isValidVietnamesePhone(phone)) {
      errors.phone = 'Vui lòng nhập số điện thoại hợp lệ (10–11 chữ số bắt đầu bằng 0 hoặc +84).'
    }
    if (email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Địa chỉ email không đúng định dạng.'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    setSubmitError(null)

    if (!validateAll() || !selectedSession) {
      setSubmitError('Vui lòng kiểm tra lại các thông tin được đánh dấu bên dưới.')
      errorBannerRef.current?.focus()
      return
    }

    setSubmitting(true)
    try {
      const voucherCodeToSend =
        voucherState.status === 'valid'
          ? voucherState.code
          : voucherInput.trim()
            ? voucherInput.trim().toUpperCase()
            : ''

      const body = {
        sessionId: selectedSession.id,
        participants,
        customer: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
        },
        voucherCode: voucherCodeToSend,
        customerNote: customerNote.trim() || undefined,
        idempotencyKey: idempotencyKeyRef.current,
        website: honeypot,
      }

      const res = await fetch('/api/public/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const json = (await res.json().catch(() => ({}))) as {
        data?: PublicBookingResult
        error?: { code?: string; message?: string; details?: unknown }
      }

      if (!res.ok || !json.data) {
        const errCode = json.error?.code
        // Keep the SAME idempotencyKey on 500/rate-limit so retries stay safe;
        // rotate only when the server rejected business inputs (user will fix & resubmit).
        if (errCode && !['INTERNAL', 'RATE_LIMITED'].includes(errCode)) {
          idempotencyKeyRef.current = createUuid()
        }
        if (errCode === 'SESSION_FULL' || errCode === 'SESSION_UNAVAILABLE') {
          void loadSessions(selectedWorkshopId, selectedSession.id)
        }
        setSubmitError(
          json.error?.message || 'Không thể hoàn tất đăng ký lúc này. Vui lòng thử lại.',
        )
        errorBannerRef.current?.focus()
        return
      }

      // Authoritative booking saved! Persist non-sensitive booking receipt in sessionStorage.
      try {
        window.sessionStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(json.data))
      } catch {
        // Ignore storage errors (private mode); fallback state handles display.
      }
      setConfirmedFallback(json.data)
      router.push(`/dang-ky/xac-nhan?ma=${encodeURIComponent(json.data.reference)}`)
    } catch {
      // Network error: KEEP the exact same idempotencyKey for safe retry!
      setSubmitError(
        'Mất kết nối tới máy chủ. Thông tin bạn nhập vẫn được giữ nguyên — hãy bấm gửi lại để tránh trùng đơn.',
      )
      errorBannerRef.current?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  const appliedDiscount = voucherState.status === 'valid' ? voucherState.discountAmount : 0
  const previewQuote = useMemo(() => {
    if (!selectedWorkshop) return null
    try {
      return calculateQuote({
        unitPrice: selectedWorkshop.price,
        participants: Math.min(Math.max(1, participants), MAX_PARTICIPANTS_PER_BOOKING),
        discountAmount: appliedDiscount,
      })
    } catch {
      return null
    }
  }, [selectedWorkshop, participants, appliedDiscount])

  if (workshops.length === 0) {
    return (
      <Alert>
        <AlertCircle className="size-4" aria-hidden="true" />
        <AlertTitle>Chưa mở đăng ký workshop</AlertTitle>
        <AlertDescription>
          Hiện chưa có gói workshop nào đang hoạt động trong hệ thống. Vui lòng quay lại sau.
        </AlertDescription>
      </Alert>
    )
  }

  if (confirmedFallback) {
    return (
      <div className="rounded-[var(--radius-card)] border border-brand-forest/25 bg-card p-8">
        <div className="flex items-center gap-3 text-success">
          <CheckCircle2 className="size-6" aria-hidden="true" />
          <h2 className="text-h3 text-brand-forest">Đăng ký thành công! Đang chuyển trang…</h2>
        </div>
        <p className="mt-3 text-base">
          Mã đăng ký của bạn là{' '}
          <strong className="font-mono text-brand-forest">{confirmedFallback.reference}</strong>.
        </p>
        <Button asChild className="mt-6">
          <Link href={`/dang-ky/xac-nhan?ma=${encodeURIComponent(confirmedFallback.reference)}`}>
            Xem chi tiết xác nhận
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
      <form onSubmit={handleSubmit} noValidate className="space-y-8 lg:col-span-7">
        {submitError ? (
          <div
            ref={errorBannerRef}
            tabIndex={-1}
            role="alert"
            className="rounded-[var(--radius-card)] border border-destructive bg-destructive/10 p-4 text-sm text-destructive outline-none"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Chưa thể hoàn tất đăng ký</p>
                <p className="mt-1">{submitError}</p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Step 1: Package */}
        <fieldset className="space-y-4">
          <legend className="text-lg font-extrabold text-brand-forest">1. Chọn gói workshop</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {workshops.map((w) => {
              const selected = w.id === selectedWorkshopId
              return (
                <label
                  key={w.id}
                  className={[
                    'relative flex cursor-pointer flex-col rounded-[var(--radius-card)] border p-4 transition-colors focus-within:ring-2 focus-within:ring-brand-forest focus-within:ring-offset-2',
                    selected
                      ? 'border-brand-forest bg-brand-olive/45 ring-1 ring-brand-forest'
                      : 'border-brand-ink/20 bg-card hover:border-brand-forest/60',
                  ].join(' ')}
                >
                  <input
                    type="radio"
                    name="workshopId"
                    value={w.id}
                    checked={selected}
                    onChange={() => handleWorkshopChange(w.id)}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-brand-forest">{w.name}</span>
                    {w.tier === 'flower' ? (
                      <span className="rounded-sm bg-brand-amber px-1.5 py-0.5 text-[11px] font-bold text-brand-ink">
                        Đề xuất
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-2 text-lg font-black text-brand-forest">
                    <Price amount={w.price} />
                  </span>
                  <span className="text-xs text-muted-foreground">/ người</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        {/* Step 2: Session picker */}
        <fieldset className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <legend className="text-lg font-extrabold text-brand-forest">
              2. Chọn buổi workshop
            </legend>
            <button
              type="button"
              onClick={() => void loadSessions(selectedWorkshopId, selectedSessionId)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-brand-forest hover:bg-brand-olive/40"
            >
              <RefreshCw
                className={`size-3.5 ${sessionsState === 'loading' ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Cập nhật chỗ trống
            </button>
          </div>

          {sessionsState === 'loading' && sessions.length === 0 ? (
            <div className="flex items-center gap-2 rounded-md border border-brand-ink/15 bg-card p-5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Đang tải lịch buổi khả dụng…
            </div>
          ) : sessionsState === 'error' ? (
            <Alert variant="destructive">
              <AlertCircle className="size-4" aria-hidden="true" />
              <AlertTitle>Không thể tải lịch buổi</AlertTitle>
              <AlertDescription className="mt-2 flex flex-wrap items-center gap-3">
                <span>Kiểm tra kết nối mạng và thử tải lại.</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void loadSessions(selectedWorkshopId, selectedSessionId)}
                >
                  Thử lại
                </Button>
              </AlertDescription>
            </Alert>
          ) : sessions.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-5 text-sm">
              <div className="flex items-start gap-3">
                <CalendarDays
                  className="mt-0.5 size-5 shrink-0 text-brand-forest"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-brand-forest">
                    Gói {selectedWorkshop?.name} hiện chưa có buổi mở lịch.
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Bạn có thể thử chọn gói workshop khác ở bước 1 hoặc liên hệ RE:GLASS để nhận
                    thông báo khi có lịch mới.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 gap-3"
              role="radiogroup"
              aria-label="Danh sách buổi workshop"
              aria-describedby={fieldErrors.sessionId ? 'session-error' : undefined}
            >
              {sessions.map((s) => {
                const selected = s.id === selectedSessionId
                const disabled = !s.isBookable
                return (
                  <label
                    key={s.id}
                    className={[
                      'flex flex-col justify-between gap-2 rounded-[var(--radius-card)] border p-4 sm:flex-row sm:items-center',
                      disabled
                        ? 'cursor-not-allowed border-brand-ink/10 bg-muted/50 opacity-65'
                        : selected
                          ? 'cursor-pointer border-brand-forest bg-brand-olive/40 ring-1 ring-brand-forest'
                          : 'cursor-pointer border-brand-ink/20 bg-card hover:border-brand-forest/60',
                    ].join(' ')}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="sessionId"
                        value={s.id}
                        disabled={disabled}
                        checked={selected}
                        onChange={() => {
                          setSelectedSessionId(s.id)
                          setFieldErrors((prev) => ({ ...prev, sessionId: undefined }))
                          idempotencyKeyRef.current = createUuid()
                        }}
                        className="mt-1 size-4 accent-[var(--brand-forest)]"
                      />
                      <div>
                        <p className="font-bold text-brand-forest capitalize">
                          {formatSessionDate(s.startsAt)}
                        </p>
                        <p className="text-sm text-brand-ink/85">
                          {formatSessionTimeRange(s.startsAt, s.endsAt)} ·{' '}
                          {s.location || 'Địa điểm đang cập nhật'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={[
                        'w-fit rounded-sm px-2.5 py-1 text-xs font-bold',
                        s.isBookable
                          ? 'bg-brand-forest text-brand-cream'
                          : 'bg-brand-ink/15 text-brand-ink',
                      ].join(' ')}
                    >
                      {s.isBookable
                        ? `Còn ${s.remainingSeats} chỗ`
                        : s.remainingSeats === 0
                          ? 'Hết chỗ'
                          : 'Đã đóng'}
                    </span>
                  </label>
                )
              })}
            </div>
          )}

          {fieldErrors.sessionId ? (
            <p id="session-error" className="text-sm font-medium text-destructive">
              {fieldErrors.sessionId}
            </p>
          ) : null}
        </fieldset>

        {/* Step 3: Participants & customer info */}
        <fieldset className="space-y-5">
          <legend className="text-lg font-extrabold text-brand-forest">
            3. Thông tin người tham gia
          </legend>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="booking-participants">Số người tham gia *</Label>
              <Input
                id="booking-participants"
                name="participants"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_PARTICIPANTS_PER_BOOKING}
                step={1}
                value={participants}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setParticipants(Number.isFinite(v) ? Math.max(1, Math.trunc(v)) : 1)
                  setFieldErrors((prev) => ({ ...prev, participants: undefined }))
                  idempotencyKeyRef.current = createUuid()
                }}
                aria-invalid={Boolean(fieldErrors.participants)}
                aria-describedby={
                  fieldErrors.participants ? 'participants-error' : 'participants-hint'
                }
              />
              <p id="participants-hint" className="text-xs text-muted-foreground">
                Tối đa {MAX_PARTICIPANTS_PER_BOOKING} người / lượt đăng ký.
              </p>
              {fieldErrors.participants ? (
                <p id="participants-error" className="text-sm font-medium text-destructive">
                  {fieldErrors.participants}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="booking-fullname">Họ và tên *</Label>
              <Input
                id="booking-fullname"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }))
                }}
                onBlur={() => validateSingleField('fullName')}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? 'fullname-error' : undefined}
              />
              {fieldErrors.fullName ? (
                <p id="fullname-error" className="text-sm font-medium text-destructive">
                  {fieldErrors.fullName}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="booking-phone">Số điện thoại *</Label>
              <Input
                id="booking-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                placeholder="0912345678"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }))
                }}
                onBlur={() => validateSingleField('phone')}
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? 'phone-error' : 'phone-hint'}
              />
              <p id="phone-hint" className="text-xs text-muted-foreground">
                Dùng để xác nhận lịch và đối chiếu mã ưu đãi (nếu có).
              </p>
              {fieldErrors.phone ? (
                <p id="phone-error" className="text-sm font-medium text-destructive">
                  {fieldErrors.phone}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="booking-email">Email (không bắt buộc)</Label>
              <Input
                id="booking-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }))
                }}
                onBlur={() => validateSingleField('email')}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
              />
              {fieldErrors.email ? (
                <p id="email-error" className="text-sm font-medium text-destructive">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="booking-note">Ghi chú thêm (không bắt buộc)</Label>
            <Textarea
              id="booking-note"
              name="customerNote"
              rows={3}
              maxLength={1000}
              placeholder="Ví dụ: dự định mang chai thủy tinh đến kiểm tra tại xưởng, yêu cầu hỗ trợ nhóm…"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
            />
          </div>
        </fieldset>

        {/* Step 4: Voucher verification */}
        <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-5">
          <legend className="flex items-center gap-2 text-base font-extrabold text-brand-forest">
            <Tag className="size-4" aria-hidden="true" />
            4. Mã ưu đãi đổi chai (nếu đã được nhân viên cấp)
          </legend>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Mã ưu đãi thật có dạng <span className="font-mono font-semibold">RG-XXXXX-XXXXX</span>{' '}
            do nhân viên RE:GLASS cấp sau khi kiểm tra chai. Nếu bạn chưa có mã, hãy để trống ô này.
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="flex-1">
              <Label htmlFor="booking-voucher" className="sr-only">
                Mã ưu đãi
              </Label>
              <Input
                id="booking-voucher"
                name="voucherCode"
                type="text"
                autoCapitalize="characters"
                placeholder="Nhập mã ưu đãi (ví dụ: RG-XXXXX-XXXXX)"
                value={voucherInput}
                onChange={(e) => {
                  setVoucherInput(e.target.value)
                  if (voucherState.status !== 'empty') setVoucherState({ status: 'empty' })
                }}
                aria-describedby="voucher-status"
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              disabled={voucherState.status === 'checking' || !voucherInput.trim()}
              onClick={() => void applyVoucher()}
              className="sm:w-auto"
            >
              {voucherState.status === 'checking' ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Đang kiểm tra…
                </>
              ) : (
                'Áp dụng mã'
              )}
            </Button>
          </div>

          <div id="voucher-status" aria-live="polite" className="text-sm">
            {voucherState.status === 'valid' ? (
              <div className="flex items-start gap-2 rounded-md bg-brand-olive/50 p-3 text-brand-forest">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    Mã {voucherState.code} hợp lệ — giảm {formatVND(voucherState.discountAmount)}
                  </p>
                  <p className="mt-0.5 text-xs text-brand-ink/80">
                    Mức giảm cuối cùng sẽ được máy chủ xác nhận lại khi bạn bấm gửi đăng ký.
                  </p>
                </div>
              </div>
            ) : null}

            {voucherState.status === 'invalid' ? (
              <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p>{voucherState.message}</p>
              </div>
            ) : null}

            {voucherState.status === 'network_error' ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-destructive">
                <span>{voucherState.message}</span>
                <button
                  type="button"
                  onClick={() => void applyVoucher()}
                  className="font-bold underline"
                >
                  Thử lại
                </button>
              </div>
            ) : null}
          </div>
        </fieldset>

        {/* Hidden honeypot for spam protection (never visible to humans) */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="booking-website">Website</label>
          <input
            id="booking-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {/* Privacy notice & Submit */}
        <div className="space-y-4 border-t border-brand-ink/15 pt-6">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-forest" aria-hidden="true" />
            <p>
              <strong>Quyền riêng tư:</strong> Thông tin họ tên, số điện thoại và email của bạn chỉ
              được RE:GLASS lưu trữ để xác nhận chỗ, áp dụng mã ưu đãi (nếu có) và liên hệ liên quan
              đến buổi workshop đã đăng ký. Không chia sẻ công khai.
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting || !selectedSession?.isBookable}
            aria-busy={submitting}
            className="w-full"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Đang gửi đăng ký…
              </>
            ) : (
              <>
                Xác nhận đăng ký workshop
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Desktop sticky summary / Mobile inline summary */}
      <aside
        aria-label="Tóm tắt đăng ký"
        className="rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-olive/35 p-6 lg:sticky lg:top-24 lg:col-span-5"
      >
        <p className="eyebrow text-brand-forest">Tóm tắt đơn đăng ký</p>
        <h2 className="mt-2 text-h3 text-brand-forest">Gói {selectedWorkshop?.name}</h2>
        {selectedWorkshop?.summary ? (
          <p className="mt-1.5 text-sm text-brand-ink/85">{selectedWorkshop.summary}</p>
        ) : null}

        <dl className="mt-5 space-y-3 border-y border-brand-forest/15 py-4 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-brand-ink/80">Buổi đã chọn</dt>
            <dd className="text-right font-semibold text-brand-forest">
              {selectedSession
                ? `${formatSessionDate(selectedSession.startsAt)} (${formatSessionTimeRange(
                    selectedSession.startsAt,
                    selectedSession.endsAt,
                  )})`
                : 'Chưa có buổi khả dụng'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-brand-ink/80">Đơn giá</dt>
            <dd className="font-semibold text-brand-ink">
              {selectedWorkshop ? <Price amount={selectedWorkshop.price} /> : '—'} / người
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-brand-ink/80">Số người</dt>
            <dd className="font-semibold text-brand-ink tabular-nums">{participants} người</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-brand-ink/80">Tạm tính</dt>
            <dd className="font-semibold text-brand-ink">
              {previewQuote ? <Price amount={previewQuote.subtotal} /> : '—'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-brand-ink/80">Ưu đãi voucher</dt>
            <dd className="font-semibold text-brand-forest">
              {appliedDiscount > 0 ? (
                <>
                  −<Price amount={appliedDiscount} />
                </>
              ) : (
                '0đ'
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <span className="text-sm font-bold text-brand-forest">Tổng tạm tính</span>
          <span className="text-2xl font-black text-brand-forest">
            {previewQuote ? <Price amount={previewQuote.total} /> : '—'}
          </span>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-brand-ink/80">
          Đây là số tiền tạm tính. Hệ thống máy chủ RE:GLASS sẽ tự động tính lại và xác nhận tổng
          tiền chính thức khi đơn được lưu. Hiện chưa thu thanh toán trực tuyến trên website.
        </p>

        <div className="mt-5 border-t border-brand-forest/15 pt-4 text-xs text-brand-ink/85">
          Chưa tính mức giảm đổi chai?{' '}
          <Link href="/doi-chai#may-tinh" className="font-bold text-brand-forest underline">
            Mở máy tính ưu đãi đổi chai
          </Link>
        </div>
      </aside>
    </div>
  )
}

function parsePositiveInt(raw: string | null): number | undefined {
  if (!raw) return undefined
  const n = Number(raw)
  return Number.isSafeInteger(n) && n > 0 ? n : undefined
}

function BookingFormWithParams(props: BookingFormProps) {
  const searchParams = useSearchParams()
  const goi = searchParams.get('goi') ?? props.initialWorkshopSlug
  const buoi = parsePositiveInt(searchParams.get('buoi')) ?? props.initialSessionId
  const soNguoi = parsePositiveInt(searchParams.get('soNguoi')) ?? props.initialParticipants
  const soChai = parsePositiveInt(searchParams.get('soChai')) ?? props.declaredBottlesHint
  const paramKey = `${goi ?? ''}|${buoi ?? ''}|${soNguoi ?? ''}|${soChai ?? ''}`

  return (
    <BookingFormInner
      {...props}
      key={paramKey}
      initialWorkshopSlug={goi}
      initialSessionId={buoi}
      initialParticipants={soNguoi}
      declaredBottlesHint={soChai}
    />
  )
}

export function BookingForm(props: BookingFormProps) {
  return (
    <Suspense fallback={<BookingFormInner {...props} />}>
      <BookingFormWithParams {...props} />
    </Suspense>
  )
}
