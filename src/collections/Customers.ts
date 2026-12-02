import type { CollectionConfig } from 'payload'

import { operationsOnly, superAdminOnly } from '@/access/roles'
import { auditHooks } from '@/hooks/audit'
import { newCustomerCode, normalizeVietnamesePhone } from '@/lib/references'

/**
 * Customers (data minimization: name + phone required, email optional).
 * Never publicly readable. Content editors have no access.
 */
export const Customers: CollectionConfig = {
  slug: 'customers',
  labels: { singular: 'Khách hàng', plural: 'Khách hàng' },
  admin: {
    useAsTitle: 'fullName',
    defaultColumns: ['customerCode', 'fullName', 'phone', 'createdAt'],
    listSearchableFields: ['fullName', 'phone', 'customerCode', 'email'],
    group: 'Vận hành',
  },
  access: {
    read: operationsOnly,
    create: operationsOnly,
    update: operationsOnly,
    delete: superAdminOnly,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.phone) {
          const normalized = normalizeVietnamesePhone(String(data.phone))
          if (normalized) data.phone = normalized
        }
        return data
      },
    ],
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create' && !data.customerCode) data.customerCode = newCustomerCode()
        return data
      },
    ],
    ...auditHooks('customers'),
  },
  fields: [
    {
      name: 'customerCode',
      label: 'Mã khách hàng',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'fullName', label: 'Họ tên', type: 'text', required: true, maxLength: 120 },
    {
      name: 'phone',
      label: 'Số điện thoại',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (value: unknown) =>
        typeof value === 'string' && normalizeVietnamesePhone(value)
          ? true
          : 'Số điện thoại Việt Nam không hợp lệ (10 số, bắt đầu bằng 0)',
    },
    { name: 'email', label: 'Email (không bắt buộc)', type: 'email' },
    {
      name: 'notes',
      label: 'Ghi chú nội bộ',
      type: 'textarea',
      maxLength: 2000,
      access: { read: ({ req }) => Boolean(req.user) },
    },
    {
      name: 'bookings',
      label: 'Đăng ký workshop',
      type: 'join',
      collection: 'bookings',
      on: 'customer',
      admin: { defaultColumns: ['reference', 'status', 'total'] },
    },
    {
      name: 'bottleExchanges',
      label: 'Đổi chai',
      type: 'join',
      collection: 'bottle-exchanges',
      on: 'customer',
    },
  ],
  timestamps: true,
}
