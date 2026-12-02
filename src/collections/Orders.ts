import type { CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import { fieldNever, managersOnly, superAdminOnly } from '@/access/roles'
import { auditHooks } from '@/hooks/audit'
import { newOrderReference } from '@/lib/references'
import { canTransition, PAYMENT_TRANSITIONS, toOptions, vi, type PaymentStatus } from '@/lib/status'

const locked = { create: fieldNever, update: fieldNever }

/**
 * Product orders (MVP: created by managers in the admin; public checkout is
 * out of scope for the foundation). Price snapshots and totals are always
 * computed server-side from the Products collection.
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Đơn hàng', plural: 'Đơn hàng' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'customer', 'total', 'status', 'paymentStatus', 'createdAt'],
    listSearchableFields: ['reference'],
    group: 'Cửa hàng',
  },
  access: {
    read: managersOnly,
    create: managersOnly,
    update: managersOnly,
    delete: superAdminOnly,
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        if (operation === 'create') data.reference = newOrderReference()

        if (operation === 'update' && originalDoc?.status !== 'pending' && data.items) {
          const before = JSON.stringify(
            originalDoc?.items?.map((i: { product: unknown; quantity: number }) => [
              i.product,
              i.quantity,
            ]),
          )
          const after = JSON.stringify(
            data.items.map((i: { product: unknown; quantity: number }) => [
              typeof i.product === 'object' && i.product
                ? (i.product as { id: unknown }).id
                : i.product,
              i.quantity,
            ]),
          )
          if (before !== after) {
            throw new ValidationError({
              errors: [{ path: 'items', message: 'Chỉ sửa sản phẩm khi đơn đang chờ xử lý' }],
            })
          }
        }

        const fromPay = originalDoc?.paymentStatus as PaymentStatus | undefined
        if (
          data.paymentStatus &&
          !canTransition(PAYMENT_TRANSITIONS, fromPay, data.paymentStatus)
        ) {
          throw new ValidationError({
            errors: [
              { path: 'paymentStatus', message: 'Chuyển trạng thái thanh toán không hợp lệ' },
            ],
          })
        }

        const items = (data.items ?? []) as Array<{
          id?: string
          product: number | { id: number }
          quantity: number
          productName?: string
          unitPrice?: number
          lineTotal?: number
        }>
        const previous = new Map(
          (
            (originalDoc?.items ?? []) as Array<{
              id?: string
              unitPrice?: number
              productName?: string
            }>
          ).map((i) => [i.id, i]),
        )
        let total = 0
        for (const item of items) {
          if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) {
            throw new ValidationError({
              errors: [{ path: 'items', message: 'Số lượng phải là số nguyên ≥ 1' }],
            })
          }
          const prev = item.id ? previous.get(item.id) : undefined
          if (prev?.unitPrice != null) {
            // Keep historical price snapshot for existing lines.
            item.unitPrice = prev.unitPrice
            item.productName = prev.productName
          } else {
            const productId = typeof item.product === 'object' ? item.product.id : item.product
            const product = await req.payload.findByID({
              collection: 'products',
              id: productId,
              depth: 0,
              overrideAccess: true,
              req,
            })
            item.unitPrice = product.price
            item.productName = product.name
          }
          item.lineTotal = item.unitPrice! * item.quantity
          total += item.lineTotal
        }
        data.items = items
        data.total = total
        return data
      },
    ],
    ...auditHooks('orders'),
  },
  fields: [
    {
      name: 'reference',
      label: 'Mã đơn',
      type: 'text',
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
      required: true,
      index: true,
    },
    {
      name: 'items',
      label: 'Sản phẩm',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        { name: 'quantity', label: 'SL', type: 'number', required: true, min: 1, defaultValue: 1 },
        {
          name: 'productName',
          label: 'Tên (snapshot)',
          type: 'text',
          access: locked,
          admin: { readOnly: true },
        },
        {
          name: 'unitPrice',
          label: 'Đơn giá (snapshot)',
          type: 'number',
          access: locked,
          admin: { readOnly: true },
        },
        {
          name: 'lineTotal',
          label: 'Thành tiền',
          type: 'number',
          access: locked,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'total',
      label: 'Tổng (VND)',
      type: 'number',
      access: locked,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Chờ xử lý', value: 'pending' },
        { label: 'Đã xác nhận', value: 'confirmed' },
        { label: 'Đã giao', value: 'fulfilled' },
        { label: 'Đã hủy', value: 'cancelled' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'paymentStatus',
      label: 'Thanh toán',
      type: 'select',
      required: true,
      defaultValue: 'unpaid',
      index: true,
      options: toOptions(vi.payment),
      admin: { position: 'sidebar' },
    },
    { name: 'note', label: 'Ghi chú', type: 'textarea', maxLength: 1000 },
  ],
  timestamps: true,
}
