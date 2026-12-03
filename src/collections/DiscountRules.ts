import type { CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import { managersOnly, operationsOnly, superAdminOnly } from '@/access/roles'
import { auditHooks } from '@/hooks/audit'
import { CMS_CACHE_TAGS, safeRevalidateTag } from '@/lib/cache'
import { MAX_BOTTLE_DISCOUNT_PER_BOOKING } from '@/lib/pricing'

const discountAudit = auditHooks('discount-rules')

/**
 * Versioned discount table. The active rules (isActive && effectiveFrom <= now)
 * of the highest version are used by the voucher service. Changing the table
 * = create a new version; existing vouchers keep their snapshot amount.
 */
export const DiscountRules: CollectionConfig = {
  slug: 'discount-rules',
  labels: { singular: 'Mức ưu đãi đổi chai', plural: 'Bảng ưu đãi đổi chai' },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'minBottles', 'maxBottles', 'discountAmount', 'version', 'isActive'],
    group: 'Ưu đãi',
    description: `Giảm tối đa ${MAX_BOTTLE_DISCOUNT_PER_BOOKING.toLocaleString('vi-VN')}đ / lượt đăng ký (giới hạn cứng trong mã nguồn).`,
  },
  access: {
    read: operationsOnly,
    create: managersOnly,
    update: managersOnly,
    delete: superAdminOnly,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const min = data.minBottles ?? originalDoc?.minBottles
        const max = data.maxBottles ?? originalDoc?.maxBottles
        if (max != null && max < min) {
          throw new ValidationError({
            errors: [{ path: 'maxBottles', message: 'Tối đa phải ≥ tối thiểu' }],
          })
        }
        data.label = `${min}${max == null ? '+' : max === min ? '' : `–${max}`} chai (v${data.version ?? originalDoc?.version ?? 1})`
        return data
      },
    ],
    afterChange: [
      ...discountAudit.afterChange,
      ({ doc }) => {
        safeRevalidateTag(CMS_CACHE_TAGS.discountRules)
        return doc
      },
    ],
    afterDelete: [
      ...discountAudit.afterDelete,
      () => {
        safeRevalidateTag(CMS_CACHE_TAGS.discountRules)
      },
    ],
  },
  fields: [
    { name: 'label', type: 'text', admin: { hidden: true } },
    {
      type: 'row',
      fields: [
        { name: 'minBottles', label: 'Số chai tối thiểu', type: 'number', required: true, min: 0 },
        {
          name: 'maxBottles',
          label: 'Số chai tối đa',
          type: 'number',
          min: 0,
          admin: { description: 'Để trống = “trở lên”.' },
        },
        {
          name: 'discountAmount',
          label: 'Mức giảm (VND)',
          type: 'number',
          required: true,
          min: 0,
          max: MAX_BOTTLE_DISCOUNT_PER_BOOKING,
        },
      ],
    },
    {
      name: 'version',
      label: 'Phiên bản bảng',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 1,
      index: true,
    },
    { name: 'effectiveFrom', label: 'Hiệu lực từ', type: 'date', required: true },
    { name: 'isActive', label: 'Đang áp dụng', type: 'checkbox', defaultValue: true, index: true },
    { name: 'note', label: 'Ghi chú', type: 'textarea' },
  ],
  timestamps: true,
}
