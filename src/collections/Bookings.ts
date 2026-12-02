import type { CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import {
  denyAll,
  fieldManagersOnly,
  fieldNever,
  fieldOperationsOnly,
  operationsOnly,
  superAdminOnly,
} from '@/access/roles'
import { auditHooks } from '@/hooks/audit'
import {
  BOOKING_TRANSITIONS,
  canTransition,
  PAYMENT_TRANSITIONS,
  toOptions,
  vi,
  type BookingStatus,
  type PaymentStatus,
} from '@/lib/status'
import { onBookingCancelled } from '@/services/bookings'

const readOnlySnapshot = { create: fieldNever, update: fieldNever }

/**
 * Bookings are CREATED only by src/services/bookings.ts (server-side pricing,
 * atomic seat reservation and voucher claim). REST/admin `create` is denied.
 * Staff may update status (validated transitions); managers may update payment status.
 */
export const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: { singular: 'Đăng ký workshop', plural: 'Đăng ký workshop' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: [
      'reference',
      'customer',
      'workshopTier',
      'sessionStartsAt',
      'participants',
      'total',
      'status',
      'paymentStatus',
    ],
    listSearchableFields: ['reference', 'customerName', 'customerPhone'],
    group: 'Vận hành',
    components: {
      beforeListTable: ['@/components/admin/ExportBookingsButton#ExportBookingsButton'],
    },
  },
  access: {
    read: operationsOnly,
    create: denyAll,
    update: operationsOnly,
    delete: superAdminOnly,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation, context }) => {
        if (operation !== 'update' || context?.fromService) return data
        const fromStatus = originalDoc?.status as BookingStatus | undefined
        if (data.status && !canTransition(BOOKING_TRANSITIONS, fromStatus, data.status)) {
          throw new ValidationError({
            errors: [
              {
                path: 'status',
                message: `Không thể chuyển trạng thái từ “${fromStatus}” sang “${data.status}”`,
              },
            ],
          })
        }
        const fromPay = originalDoc?.paymentStatus as PaymentStatus | undefined
        if (
          data.paymentStatus &&
          !canTransition(PAYMENT_TRANSITIONS, fromPay, data.paymentStatus)
        ) {
          throw new ValidationError({
            errors: [
              {
                path: 'paymentStatus',
                message: `Không thể chuyển thanh toán từ “${fromPay}” sang “${data.paymentStatus}”`,
              },
            ],
          })
        }
        const now = new Date().toISOString()
        if (data.status === 'confirmed' && fromStatus !== 'confirmed') data.confirmedAt = now
        if (data.status === 'cancelled' && fromStatus !== 'cancelled') data.cancelledAt = now
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (
          operation === 'update' &&
          doc.status === 'cancelled' &&
          previousDoc?.status !== 'cancelled'
        ) {
          await onBookingCancelled(req.payload, doc.id, req)
        }
        return doc
      },
      ...auditHooks('bookings').afterChange,
    ],
    afterDelete: auditHooks('bookings').afterDelete,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'reference',
          label: 'Mã đăng ký',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          access: readOnlySnapshot,
          admin: { readOnly: true },
        },
        {
          name: 'status',
          label: 'Trạng thái',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          index: true,
          options: toOptions(vi.booking),
          access: { update: fieldOperationsOnly },
        },
        {
          name: 'paymentStatus',
          label: 'Thanh toán',
          type: 'select',
          required: true,
          defaultValue: 'unpaid',
          index: true,
          options: toOptions(vi.payment),
          access: { update: fieldManagersOnly },
        },
      ],
    },
    {
      name: 'customer',
      label: 'Khách hàng',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
      index: true,
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    // Denormalized for search/export (searchable without joins).
    {
      name: 'customerName',
      label: 'Tên khách (snapshot)',
      type: 'text',
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    {
      name: 'customerPhone',
      label: 'SĐT (snapshot)',
      type: 'text',
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    {
      name: 'session',
      label: 'Buổi workshop',
      type: 'relationship',
      relationTo: 'workshop-sessions',
      required: true,
      index: true,
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    {
      name: 'workshop',
      label: 'Gói workshop',
      type: 'relationship',
      relationTo: 'workshops',
      required: true,
      index: true,
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'workshopTier',
          label: 'Gói',
          type: 'select',
          index: true,
          options: [
            { label: 'Basic', value: 'basic' },
            { label: 'Flower', value: 'flower' },
            { label: 'Premium', value: 'premium' },
          ],
          access: readOnlySnapshot,
          admin: { readOnly: true },
        },
        {
          name: 'sessionStartsAt',
          label: 'Ngày workshop',
          type: 'date',
          index: true,
          access: readOnlySnapshot,
          admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'participants',
          label: 'Số người',
          type: 'number',
          required: true,
          min: 1,
          access: readOnlySnapshot,
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Giá (snapshot do máy chủ tính)',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'unitPrice',
              label: 'Đơn giá',
              type: 'number',
              required: true,
              access: readOnlySnapshot,
              admin: { readOnly: true },
            },
            {
              name: 'subtotal',
              label: 'Tạm tính',
              type: 'number',
              required: true,
              access: readOnlySnapshot,
              admin: { readOnly: true },
            },
            {
              name: 'discountAmount',
              label: 'Giảm giá',
              type: 'number',
              required: true,
              defaultValue: 0,
              access: readOnlySnapshot,
              admin: { readOnly: true },
            },
            {
              name: 'total',
              label: 'Thành tiền',
              type: 'number',
              required: true,
              access: readOnlySnapshot,
              admin: { readOnly: true },
            },
          ],
        },
        {
          name: 'currency',
          type: 'text',
          defaultValue: 'VND',
          access: readOnlySnapshot,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'voucher',
      label: 'Voucher',
      type: 'relationship',
      relationTo: 'vouchers',
      index: true,
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    {
      name: 'bottleExchange',
      label: 'Phiếu đổi chai',
      type: 'relationship',
      relationTo: 'bottle-exchanges',
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    {
      name: 'acceptedBottles',
      label: 'Số chai hợp lệ (snapshot)',
      type: 'number',
      defaultValue: 0,
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    {
      name: 'customerNote',
      label: 'Ghi chú của khách',
      type: 'textarea',
      maxLength: 1000,
      access: readOnlySnapshot,
      admin: { readOnly: true },
    },
    { name: 'internalNote', label: 'Ghi chú nội bộ', type: 'textarea', maxLength: 2000 },
    { name: 'cancellationReason', label: 'Lý do hủy', type: 'text', maxLength: 300 },
    {
      type: 'row',
      fields: [
        {
          name: 'confirmedAt',
          label: 'Xác nhận lúc',
          type: 'date',
          access: readOnlySnapshot,
          admin: { readOnly: true },
        },
        {
          name: 'cancelledAt',
          label: 'Hủy lúc',
          type: 'date',
          access: readOnlySnapshot,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'source',
      label: 'Nguồn',
      type: 'select',
      defaultValue: 'web',
      options: [
        { label: 'Website', value: 'web' },
        { label: 'Tại quầy / admin', value: 'admin' },
      ],
      access: readOnlySnapshot,
      admin: { readOnly: true, position: 'sidebar' },
    },
    // Internal integrity fields — hidden from admin UI.
    {
      name: 'idempotencyKey',
      type: 'text',
      unique: true,
      index: true,
      access: { read: fieldNever, create: fieldNever, update: fieldNever },
      admin: { hidden: true },
    },
    {
      name: 'seatsReleased',
      type: 'checkbox',
      defaultValue: false,
      access: { create: fieldNever, update: fieldNever },
      admin: { hidden: true },
    },
  ],
  timestamps: true,
}
