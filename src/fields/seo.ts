import type { Field } from 'payload'

export const seoField: Field = {
  name: 'seo',
  label: 'SEO',
  type: 'group',
  admin: { position: 'sidebar' },
  fields: [
    { name: 'metaTitle', label: 'Meta title', type: 'text', maxLength: 70 },
    { name: 'metaDescription', label: 'Meta description', type: 'textarea', maxLength: 170 },
    { name: 'ogImage', label: 'Ảnh chia sẻ (OG)', type: 'upload', relationTo: 'media' },
    { name: 'noIndex', label: 'Không index', type: 'checkbox', defaultValue: false },
  ],
}

export const slugField = (source = 'name'): Field => ({
  name: 'slug',
  label: 'Slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'Chỉ dùng a-z, 0-9 và dấu gạch ngang.' },
  validate: (value: unknown) =>
    typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
      ? true
      : 'Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang',
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.length > 0) return value
        const src = data?.[source]
        return typeof src === 'string' ? slugify(src) : value
      },
    ],
  },
})

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const vndPriceField = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  ({
    name,
    label,
    type: 'number',
    required: true,
    min: 0,
    admin: { description: 'Số nguyên, đơn vị VND (ví dụ 119000).', step: 1000 },
    validate: (value: unknown) =>
      typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
        ? true
        : 'Giá phải là số nguyên VND không âm',
    ...extra,
  }) as Field
