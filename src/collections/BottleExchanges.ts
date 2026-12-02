import type { CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import { fieldNever, fieldOperationsOnly, operationsOnly, superAdminOnly } from '@/access/roles'
import { auditHooks } from '@/hooks/audit'
import { newExchangeReference } from '@/lib/references'
import {
  canTransition,
  EXCHANGE_TRANSITIONS,
  toOptions,
  vi,
  type ExchangeStatus,
} from '@/lib/status'

const nonNegInt = (value: unknown) =>
  value === null ||
  value === undefined ||
  (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 1000)
    ? true
    : 'Phải là số nguyên từ 0 đến 1000'

/**
 * Bottle exchange tickets. Customer-declared quantity (`requestedQuantity`) is
 * informational only. Only staff can record accepted/rejected quantities and
 * verify. Vouchers are issued ONLY by src/services/vouchers.ts from the
 * VERIFIED `acceptedQuantity` (status `voucher-issued` cannot be set manually).
 */
export const BottleExchanges: CollectionConfig = {
  slug: 'bottle-exchanges',
  labels: { singular: 'Phiếu đổi chai', plural: 'Phiếu đổi chai' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: [
      'reference',
      'customer',
      'method',
      'requestedQuantity',
      'acceptedQuantity',
      'status',
    ],
    listSearchableFields: ['reference'],
    group: 'Vận hành',
  },
  access: {
    read: operationsOnly,
    create: operationsOnly,
    update: operationsOnly,
    delete: superAdminOnly,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation, req, context }) => {
        if (operation === 'create') {
          data.reference = newExchangeReference()
          data.status = 'requested'
          data.verifiedBy = undefined
          data.verifiedAt = undefined
          data.voucher = undefined
          return data
        }
        if (context?.fromService) return data

        const from = originalDoc?.status as ExchangeStatus
        const to = (data.status ?? from) as ExchangeStatus

        if (to === 'voucher-issued' && from !== 'voucher-issued') {
          throw new ValidationError({
            errors: [
              {
                path: 'status',
                message: 'Dùng nút “Cấp voucher” để cấp mã. Không đặt trạng thái thủ công.',
              },
            ],
          })
        }
        if (!canTransition(EXCHANGE_TRANSITIONS, from, to)) {
          throw new ValidationError({
            errors: [{ path: 'status', message: `Không thể chuyển từ “${from}” sang “${to}”` }],
          })
        }
        // Quantities are frozen after verification.
        if (from !== 'requested') {
          for (const k of ['acceptedQuantity', 'rejectedQuantity', 'method'] as const) {
            if (k in data && data[k] !== originalDoc?.[k]) {
              throw new ValidationError({
                errors: [{ path: k, message: 'Không thể sửa sau khi đã xác minh' }],
              })
            }
          }
        }
        if ((to === 'verified' || to === 'rejected') && from === 'requested') {
          const accepted = data.acceptedQuantity ?? originalDoc?.acceptedQuantity
          if (typeof accepted !== 'number') {
            throw new ValidationError({
              errors: [
                {
                  path: 'acceptedQuantity',
                  message: 'Nhập số chai hợp lệ đã kiểm tra trước khi xác minh',
                },
              ],
            })
          }
          if (to === 'verified' && accepted < 1) {
            throw new ValidationError({
              errors: [
                {
                  path: 'status',
                  message: 'Không có chai hợp lệ — chọn “Từ chối” thay vì “Đã xác minh”',
                },
              ],
            })
          }
          data.verifiedBy = req.user?.id
          data.verifiedAt = new Date().toISOString()
        }
        return data
      },
    ],
    ...auditHooks('bottle-exchanges'),
  },
  fields: [
    {
      name: 'reference',
      label: 'Mã phiếu',
      type: 'text',
      unique: true,
      index: true,
      access: { create: fieldNever, update: fieldNever },
      admin: { readOnly: true },
    },
    {
      name: 'customer',
      label: 'Khách hàng',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
      index: true,
    },
    {
      name: 'booking',
      label: 'Đăng ký liên quan (nếu có)',
      type: 'relationship',
      relationTo: 'bookings',
    },
    {
      name: 'method',
      label: 'Hình thức',
      type: 'radio',
      required: true,
      defaultValue: 'exchange-for-discount',
      options: toOptions(vi.exchangeMethod),
    },
    {
      type: 'row',
      fields: [
        {
          name: 'requestedQuantity',
          label: 'Số chai khách khai báo',
          type: 'number',
          min: 0,
          validate: nonNegInt,
          admin: { description: 'Chỉ để tham khảo. Không dùng để cấp voucher.' },
        },
        {
          name: 'acceptedQuantity',
          label: 'Số chai hợp lệ (nhân viên xác nhận)',
          type: 'number',
          min: 0,
          validate: nonNegInt,
          access: { create: fieldOperationsOnly, update: fieldOperationsOnly },
        },
        {
          name: 'rejectedQuantity',
          label: 'Số chai không đạt',
          type: 'number',
          min: 0,
          validate: nonNegInt,
          access: { create: fieldOperationsOnly, update: fieldOperationsOnly },
        },
      ],
    },
    {
      name: 'rejectionReason',
      label: 'Lý do không tiếp nhận',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Nứt / vỡ / sứt mẻ / cạnh sắc', value: 'damaged' },
        { label: 'Còn chất lỏng / bẩn', value: 'dirty' },
        { label: 'Từng chứa hóa chất / không rõ nguồn gốc', value: 'hazardous' },
        { label: 'Không phải thủy tinh', value: 'not-glass' },
        { label: 'Hình dáng / kích thước không phù hợp', value: 'unsuitable' },
        { label: 'Khác', value: 'other' },
      ],
    },
    { name: 'inspectionNote', label: 'Ghi chú kiểm tra', type: 'textarea', maxLength: 1000 },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      required: true,
      defaultValue: 'requested',
      index: true,
      options: toOptions(vi.exchange),
      admin: { position: 'sidebar' },
    },
    {
      name: 'verifiedBy',
      label: 'Nhân viên xác minh',
      type: 'relationship',
      relationTo: 'users',
      access: { create: fieldNever, update: fieldNever },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'verifiedAt',
      label: 'Thời điểm xác minh',
      type: 'date',
      access: { create: fieldNever, update: fieldNever },
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'voucher',
      label: 'Voucher đã cấp',
      type: 'relationship',
      relationTo: 'vouchers',
      access: { create: fieldNever, update: fieldNever },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'issueVoucherAction',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '@/components/admin/IssueVoucherButton#IssueVoucherButton' },
      },
    },
  ],
  timestamps: true,
}
