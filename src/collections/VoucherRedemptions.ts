import type { CollectionConfig } from 'payload'

import { denyAll, operationsOnly } from '@/access/roles'

/** Immutable ledger of voucher usage. Written only by the booking service. */
export const VoucherRedemptions: CollectionConfig = {
  slug: 'voucher-redemptions',
  labels: { singular: 'Lượt dùng voucher', plural: 'Lượt dùng voucher' },
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['voucher', 'booking', 'discountAmount', 'status', 'redeemedAt'],
    group: 'Ưu đãi',
  },
  access: {
    read: operationsOnly,
    create: denyAll,
    update: denyAll,
    delete: denyAll,
  },
  fields: [
    { name: 'voucher', type: 'relationship', relationTo: 'vouchers', required: true, index: true },
    // A booking can use at most one voucher (non-stacking rule).
    { name: 'booking', type: 'relationship', relationTo: 'bookings', required: true, unique: true },
    {
      name: 'discountAmount',
      label: 'Mức giảm (snapshot)',
      type: 'number',
      required: true,
      min: 0,
    },
    { name: 'redeemedAt', label: 'Thời điểm', type: 'date', required: true },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      required: true,
      defaultValue: 'applied',
      options: [
        { label: 'Đã áp dụng', value: 'applied' },
        { label: 'Đơn đã hủy (chờ quyết định hoàn mã)', value: 'booking-cancelled' },
      ],
    },
  ],
  timestamps: true,
}
