/**
 * Vietnamese date & time formatters locked to Asia/Ho_Chi_Minh (GMT+7).
 * Safe to import from both Server and Client Components.
 */

const TZ = 'Asia/Ho_Chi_Minh'

const dateFullFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TZ,
  weekday: 'long',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const dateShortFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TZ,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TZ,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatSessionDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Đang cập nhật'
  return dateFullFormatter.format(date)
}

export function formatSessionShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Đang cập nhật'
  return dateShortFormatter.format(date)
}

export function formatSessionTimeRange(startsAt: string, endsAt?: string | null): string {
  const start = new Date(startsAt)
  if (Number.isNaN(start.getTime())) return 'Đang cập nhật'
  if (!endsAt) return timeFormatter.format(start)
  const end = new Date(endsAt)
  if (Number.isNaN(end.getTime())) return timeFormatter.format(start)
  return `${timeFormatter.format(start)} – ${timeFormatter.format(end)}`
}

export function formatSessionLabel(startsAt: string, endsAt?: string | null): string {
  return `${formatSessionDate(startsAt)} · ${formatSessionTimeRange(startsAt, endsAt)}`
}
