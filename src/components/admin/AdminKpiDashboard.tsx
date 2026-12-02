import Link from 'next/link'
import type { ServerComponentProps } from 'payload'
import React from 'react'

import { isContentTeam, isManager, isOperations } from '@/access/roles'

type KpiCard = {
  label: string
  value: number
  hint: string
  href: string
  accent?: boolean
}

/**
 * Real-data KPI overview rendered at the top of the Payload Admin dashboard.
 * Computes live counts from libSQL/Turso via Local API with `overrideAccess: false`
 * and strictly respects RBAC (content-editors never see private booking/customer counts).
 */
export async function AdminKpiDashboard(props: ServerComponentProps) {
  const { payload, user } = props
  if (!user) return null

  const canOperate = isOperations(user)
  const canManage = isManager(user)
  const canEditContent = isContentTeam(user)
  const nowIso = new Date().toISOString()

  const cards: KpiCard[] = []

  if (canOperate) {
    const [pendingBookings, confirmedBookings, openSessions, pendingExchanges, activeVouchers] =
      await Promise.all([
        payload
          .count({
            collection: 'bookings',
            where: { status: { equals: 'pending' } },
            user,
            overrideAccess: false,
          })
          .catch(() => ({ totalDocs: 0 })),
        payload
          .count({
            collection: 'bookings',
            where: { status: { equals: 'confirmed' } },
            user,
            overrideAccess: false,
          })
          .catch(() => ({ totalDocs: 0 })),
        payload
          .count({
            collection: 'workshop-sessions',
            where: {
              and: [{ status: { equals: 'open' } }, { startsAt: { greater_than: nowIso } }],
            },
            user,
            overrideAccess: false,
          })
          .catch(() => ({ totalDocs: 0 })),
        payload
          .count({
            collection: 'bottle-exchanges',
            where: { status: { equals: 'requested' } },
            user,
            overrideAccess: false,
          })
          .catch(() => ({ totalDocs: 0 })),
        payload
          .count({
            collection: 'vouchers',
            where: { status: { equals: 'active' } },
            user,
            overrideAccess: false,
          })
          .catch(() => ({ totalDocs: 0 })),
      ])

    cards.push(
      {
        label: 'Đăng ký chờ xác nhận',
        value: pendingBookings.totalDocs,
        hint: 'Cần nhân viên kiểm tra và xác nhận',
        href: '/admin/collections/bookings?where[status][equals]=pending',
        accent: pendingBookings.totalDocs > 0,
      },
      {
        label: 'Đăng ký đã xác nhận',
        value: confirmedBookings.totalDocs,
        hint: 'Đơn đang chờ tham gia workshop',
        href: '/admin/collections/bookings?where[status][equals]=confirmed',
      },
      {
        label: 'Buổi sắp mở đăng ký',
        value: openSessions.totalDocs,
        hint: 'Buổi trạng thái Mở đăng ký trong tương lai',
        href: '/admin/collections/workshop-sessions',
      },
      {
        label: 'Phiếu đổi chai chờ kiểm tra',
        value: pendingExchanges.totalDocs,
        hint: 'Xác minh chai hợp lệ trước khi cấp voucher',
        href: '/admin/collections/bottle-exchanges?where[status][equals]=requested',
        accent: pendingExchanges.totalDocs > 0,
      },
      {
        label: 'Voucher đang hiệu lực',
        value: activeVouchers.totalDocs,
        hint: 'Mã hợp lệ chưa sử dụng',
        href: '/admin/collections/vouchers?where[status][equals]=active',
      },
    )
  } else if (canEditContent) {
    const [activeWorkshops, activeProducts, mediaFiles, publishedPages] = await Promise.all([
      payload
        .count({
          collection: 'workshops',
          where: { isActive: { equals: true } },
          user,
          overrideAccess: false,
        })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .count({
          collection: 'products',
          where: { isActive: { equals: true } },
          user,
          overrideAccess: false,
        })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .count({ collection: 'media', user, overrideAccess: false })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .count({
          collection: 'pages',
          where: { _status: { equals: 'published' } },
          user,
          overrideAccess: false,
        })
        .catch(() => ({ totalDocs: 0 })),
    ])

    cards.push(
      {
        label: 'Gói workshop đang mở',
        value: activeWorkshops.totalDocs,
        hint: 'Hiển thị trên trang công khai',
        href: '/admin/collections/workshops',
      },
      {
        label: 'Sản phẩm đang bán',
        value: activeProducts.totalDocs,
        hint: 'Hiển thị trong bộ sưu tập cửa hàng',
        href: '/admin/collections/products',
      },
      {
        label: 'Tệp trong Thư viện ảnh',
        value: mediaFiles.totalDocs,
        hint: 'Đã quản lý nguồn gốc & alt text',
        href: '/admin/collections/media',
      },
      {
        label: 'Trang nội dung đã xuất bản',
        value: publishedPages.totalDocs,
        hint: 'Hỗ trợ bản nháp và lịch sử phiên bản',
        href: '/admin/collections/pages',
      },
    )
  }

  if (cards.length === 0) return null

  return (
    <section className="rg-kpi-section" aria-label="Tổng quan vận hành RE:GLASS">
      <div className="rg-kpi-header">
        <div>
          <p className="rg-kpi-eyebrow">Tổng quan trực tiếp từ cơ sở dữ liệu</p>
          <h2 className="rg-kpi-title">Bảng điều khiển RE:GLASS</h2>
        </div>
        <div className="rg-kpi-actions">
          <Link href="/" className="rg-kpi-link" target="_blank" rel="noopener noreferrer">
            Xem website công khai ↗
          </Link>
          {canManage ? (
            <Link href="/admin/collections/bookings" className="rg-kpi-link rg-kpi-link--primary">
              Quản lý &amp; xuất CSV đăng ký
            </Link>
          ) : null}
        </div>
      </div>

      <div className="rg-kpi-grid">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`rg-kpi-card${card.accent ? ' rg-kpi-card--accent' : ''}`}
          >
            <span className="rg-kpi-card__label">{card.label}</span>
            <strong className="rg-kpi-card__value">{card.value}</strong>
            <span className="rg-kpi-card__hint">{card.hint}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
