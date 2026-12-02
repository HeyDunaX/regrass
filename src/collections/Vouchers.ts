import type { CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import {
  denyAll,
  fieldManagersOnly,
  fieldNever,
  managersOnly,
  operationsOnly,
} from '@/access/roles'
import { auditHooks } from '@/hooks/audit'
import { toOptions, vi } from '@/lib/status'

const locked = { create: fieldNever, update: fieldNever }

/**
 * Vouchers are created ONLY by src/services/vouchers.ts after staff verification.
 * Redemption counters are changed ONLY by atomic SQL in the same service.
 * Managers may void a voucher or change its expiry; nothing else is editable.
 */
export const Vouchers: CollectionConfig = {
  slug: 'vouchers',
  labels: { singular: 'Voucher', plural: 'Voucher' },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'customer', 'discountAmount', 'status', 'issuedAt', 'expiresAt'],
    listSearchableFields: ['code'],
    group: 'Ưu đãi',
  },
  access: {
    read: operationsOnly,
    create: denyAll,
    update: managersOnly,
    delete: denyAll, // keep financial history; void instead
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation, context }) => {
        if (operation !== 'update' || context?.fromService) return data
        if (data.status && data.status !== originalDoc?.status && data.status !== 'void') {
          throw new ValidationError({
            errors: [{ path: 'status', message: 'Chỉ có thể chuyển voucher sang “Đã vô hiệu”.' }],
          })
        }
        if (originalDoc?.status === 'void' && data.status && data.status !== 'void') {
          throw new ValidationError({
            errors: [{ path: 'status', message: 'Voucher đã vô hiệu.' }],
          })
        }
        return data
      },
    ],
    ...auditHooks('vouchers'),
  },
  fields: [
    {
      name: 'code',
      label: 'Mã voucher',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: locked,
      admin: { readOnly: true },
    },
    {
      name: 'customer',
      label: 'Khách hàng',
      type: 'relationship',
      relationTo: 'customers',
      index: true,
      access: locked,
      admin: { readOnly: true },
    },
    {
      name: 'bottleExchange',
      label: 'Phiếu đổi chai',
      type: 'relationship',
      relationTo: 'bottle-exchanges',
      unique: true, // one voucher per exchange
      access: locked,
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'discountAmount',
          label: 'Mức giảm (snapshot)',
          type: 'number',
          required: true,
          min: 0,
          access: locked,
          admin: { readOnly: true },
        },
        {
          name: 'acceptedBottles',
          label: 'Số chai hợp lệ',
          type: 'number',
          access: locked,
          admin: { readOnly: true },
        },
        {
          name: 'ruleVersion',
          label: 'Phiên bản bảng ưu đãi',
          type: 'number',
          access: locked,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      required: true,
      defaultValue: 'active',
      index: true,
      options: toOptions(vi.voucher),
      access: { update: fieldManagersOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'issuedAt',
      label: 'Cấp lúc',
      type: 'date',
      access: locked,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'issuedBy',
      label: 'Người cấp',
      type: 'relationship',
      relationTo: 'users',
      access: locked,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'expiresAt',
      label: 'Hết hạn',
      type: 'date',
      index: true,
      access: { update: fieldManagersOnly },
      admin: {
        position: 'sidebar',
        description: 'Chính sách thời hạn chưa được chốt. Để trống = không hết hạn.',
      },
    },
    {
      name: 'usageLimit',
      label: 'Số lần dùng tối đa',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 1,
      access: locked,
      admin: { readOnly: true },
    },
    {
      name: 'redemptionCount',
      label: 'Đã dùng',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      access: locked,
      admin: { readOnly: true },
    },
    {
      name: 'redemptions',
      label: 'Lịch sử sử dụng',
      type: 'join',
      collection: 'voucher-redemptions',
      on: 'voucher',
    },
  ],
  timestamps: true,
}
