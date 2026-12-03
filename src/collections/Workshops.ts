import type { CollectionConfig } from 'payload'

import { managersOnly, publicWhere, superAdminOnly } from '@/access/roles'
import { seoField, slugField, vndPriceField } from '@/fields/seo'
import { auditHooks } from '@/hooks/audit'
import { CMS_CACHE_TAGS, safeRevalidateTag } from '@/lib/cache'

const workshopAudit = auditHooks('workshops')

export const Workshops: CollectionConfig = {
  slug: 'workshops',
  labels: { singular: 'Gói workshop', plural: 'Gói workshop' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'tier', 'price', 'isActive'],
    group: 'Workshop',
  },
  access: {
    read: publicWhere({ isActive: { equals: true } }),
    create: managersOnly,
    update: managersOnly,
    delete: superAdminOnly,
  },
  hooks: {
    afterChange: [
      ...workshopAudit.afterChange,
      ({ doc }) => {
        safeRevalidateTag(CMS_CACHE_TAGS.workshops)
        return doc
      },
    ],
    afterDelete: [
      ...workshopAudit.afterDelete,
      () => {
        safeRevalidateTag(CMS_CACHE_TAGS.workshops)
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Tên gói', type: 'text', required: true, maxLength: 120 },
    slugField('name'),
    {
      name: 'tier',
      label: 'Hạng gói',
      type: 'select',
      required: true,
      unique: true,
      index: true,
      options: [
        { label: 'Basic', value: 'basic' },
        { label: 'Flower', value: 'flower' },
        { label: 'Premium', value: 'premium' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'summary', label: 'Mô tả ngắn', type: 'textarea', maxLength: 300 },
    { name: 'description', label: 'Mô tả chi tiết', type: 'richText' },
    vndPriceField('price', 'Giá / người (VND)'),
    {
      name: 'durationMinutes',
      label: 'Thời lượng (phút)',
      type: 'number',
      min: 15,
      max: 600,
      admin: { description: 'Chưa có số liệu xác nhận — để trống nếu chưa chốt.' },
    },
    {
      name: 'defaultCapacity',
      label: 'Sức chứa mặc định / buổi',
      type: 'number',
      min: 1,
      max: 200,
      admin: { description: 'Gợi ý khi tạo buổi mới. Sức chứa thật nằm ở từng buổi.' },
    },
    {
      name: 'includedMaterials',
      label: 'Bao gồm',
      type: 'array',
      fields: [{ name: 'item', label: 'Hạng mục', type: 'text', required: true, maxLength: 160 }],
    },
    { name: 'featuredImage', label: 'Ảnh đại diện', type: 'upload', relationTo: 'media' },
    { name: 'gallery', label: 'Thư viện ảnh', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'isActive',
      label: 'Đang mở bán',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'sortOrder',
      label: 'Thứ tự hiển thị',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'sessions',
      label: 'Các buổi',
      type: 'join',
      collection: 'workshop-sessions',
      on: 'workshop',
    },
    seoField,
  ],
  timestamps: true,
}
