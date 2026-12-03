import type { Block, CollectionConfig } from 'payload'

import { contentTeamOnly, publishedOrStaff, superAdminOnly } from '@/access/roles'
import { seoField, slugField } from '@/fields/seo'
import { auditHooks } from '@/hooks/audit'
import { CMS_CACHE_TAGS, safeRevalidateTag } from '@/lib/cache'

const pageAudit = auditHooks('pages')

const linkFields = [
  { name: 'label', label: 'Nhãn', type: 'text' as const, required: true, maxLength: 60 },
  {
    name: 'href',
    label: 'Đường dẫn',
    type: 'text' as const,
    required: true,
    validate: (v: unknown) =>
      typeof v === 'string' &&
      (/^\/(?!\/)/.test(v) ||
        /^https:\/\//.test(v) ||
        /^#/.test(v) ||
        /^mailto:/.test(v) ||
        /^tel:/.test(v))
        ? true
        : 'Dùng đường dẫn nội bộ (/...), #anchor, https://, mailto: hoặc tel:',
  },
]

const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Văn bản', plural: 'Văn bản' },
  fields: [
    { name: 'eyebrow', type: 'text', maxLength: 60 },
    { name: 'heading', type: 'text', maxLength: 160 },
    { name: 'content', type: 'richText' },
  ],
}

const MediaBlock: Block = {
  slug: 'mediaBlock',
  labels: { singular: 'Ảnh', plural: 'Ảnh' },
  fields: [
    { name: 'media', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'contained',
      options: ['contained', 'full-bleed', 'split-left', 'split-right'],
    },
    { name: 'text', type: 'textarea' },
  ],
}

const CallToActionBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Kêu gọi hành động', plural: 'Kêu gọi hành động' },
  fields: [
    { name: 'heading', type: 'text', required: true, maxLength: 160 },
    { name: 'body', type: 'textarea', maxLength: 500 },
    { name: 'links', type: 'array', maxRows: 2, fields: linkFields },
  ],
}

const FaqBlock: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQ' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 160 },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Trang', plural: 'Trang' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Nội dung',
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: publishedOrStaff,
    create: contentTeamOnly,
    update: contentTeamOnly,
    delete: superAdminOnly,
  },
  hooks: {
    afterChange: [
      ...pageAudit.afterChange,
      ({ doc }) => {
        safeRevalidateTag(CMS_CACHE_TAGS.pages)
        return doc
      },
    ],
    afterDelete: [
      ...pageAudit.afterDelete,
      () => {
        safeRevalidateTag(CMS_CACHE_TAGS.pages)
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Tiêu đề', type: 'text', required: true, maxLength: 160 },
    slugField('title'),
    {
      name: 'hero',
      label: 'Hero',
      type: 'group',
      fields: [
        { name: 'eyebrow', type: 'text', maxLength: 60 },
        { name: 'heading', type: 'text', maxLength: 160 },
        { name: 'lead', type: 'textarea', maxLength: 400 },
        { name: 'media', type: 'upload', relationTo: 'media' },
        { name: 'mobileMedia', label: 'Ảnh crop mobile', type: 'upload', relationTo: 'media' },
        { name: 'links', type: 'array', maxRows: 2, fields: linkFields },
      ],
    },
    {
      name: 'layout',
      label: 'Nội dung',
      type: 'blocks',
      blocks: [RichTextBlock, MediaBlock, CallToActionBlock, FaqBlock],
    },
    seoField,
  ],
  timestamps: true,
}

export { linkFields }
