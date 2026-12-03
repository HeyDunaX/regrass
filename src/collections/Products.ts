import type { CollectionConfig } from 'payload'

import { contentTeamOnly, publicWhere, superAdminOnly } from '@/access/roles'
import { seoField, slugField, vndPriceField } from '@/fields/seo'
import { auditHooks } from '@/hooks/audit'
import { CMS_CACHE_TAGS, safeRevalidateTag } from '@/lib/cache'

const productAudit = auditHooks('products')

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Sản phẩm', plural: 'Sản phẩm' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'price', 'inventory', 'isActive'],
    group: 'Cửa hàng',
  },
  access: {
    read: publicWhere({ isActive: { equals: true } }),
    create: contentTeamOnly,
    update: contentTeamOnly,
    delete: superAdminOnly,
  },
  hooks: {
    afterChange: [
      ...productAudit.afterChange,
      ({ doc }) => {
        safeRevalidateTag(CMS_CACHE_TAGS.products)
        return doc
      },
    ],
    afterDelete: [
      ...productAudit.afterDelete,
      () => {
        safeRevalidateTag(CMS_CACHE_TAGS.products)
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Tên sản phẩm', type: 'text', required: true, maxLength: 160 },
    slugField('name'),
    { name: 'summary', label: 'Mô tả ngắn', type: 'textarea', maxLength: 300 },
    { name: 'description', label: 'Mô tả chi tiết', type: 'richText' },
    vndPriceField('price', 'Giá bán (VND)'),
    {
      name: 'category',
      label: 'Danh mục',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Bình hoa từ chai tái chế', value: 'vase' },
        { label: 'Bình kèm hoa', value: 'vase-with-flowers' },
        { label: 'Set quà tặng', value: 'gift-set' },
        { label: 'Phụ kiện', value: 'accessory' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'inventory',
      label: 'Tồn kho',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      admin: { position: 'sidebar' },
    },
    { name: 'featuredImage', label: 'Ảnh đại diện', type: 'upload', relationTo: 'media' },
    { name: 'gallery', label: 'Thư viện ảnh', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'isActive',
      label: 'Đang bán',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
    seoField,
  ],
  timestamps: true,
}
