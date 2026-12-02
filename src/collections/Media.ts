import type { CollectionConfig } from 'payload'

import { anyone, contentTeamOnly, superAdminOnly } from '@/access/roles'

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024 // 8 MB

/**
 * Media library. Binary files live on local disk in development and in
 * S3-compatible object storage (Cloudflare R2) in production — never in Turso.
 * Only raster images are accepted (no SVG: it can carry scripts).
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ảnh', plural: 'Thư viện ảnh' },
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'source', 'aiGenerated', 'approvalStatus'],
    group: 'Nội dung',
  },
  access: {
    read: anyone,
    create: contentTeamOnly,
    update: contentTeamOnly,
    delete: superAdminOnly,
  },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 400,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 78 } },
      },
      {
        name: 'card',
        width: 800,
        height: 1000,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      { name: 'tablet', width: 1280, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'hero', width: 1920, formatOptions: { format: 'webp', options: { quality: 80 } } },
      {
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
        formatOptions: { format: 'jpeg', options: { quality: 85 } },
      },
    ],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    crop: true,
  },
  fields: [
    {
      name: 'alt',
      label: 'Alt text (tiếng Việt)',
      type: 'text',
      required: true,
      maxLength: 250,
      admin: { description: 'Mô tả nội dung ảnh cho người dùng trình đọc màn hình.' },
    },
    { name: 'caption', label: 'Chú thích', type: 'text', maxLength: 300 },
    {
      name: 'source',
      label: 'Nguồn ảnh',
      type: 'select',
      required: true,
      defaultValue: 'ai-generated',
      options: [
        { label: 'AI tạo riêng cho RE:GLASS', value: 'ai-generated' },
        { label: 'Ảnh chụp gốc của RE:GLASS', value: 'original-photo' },
        { label: 'Minh họa / đồ họa gốc', value: 'original-illustration' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Không dùng ảnh stock, ảnh hotlink hoặc ảnh sao chép.',
      },
    },
    {
      name: 'aiGenerated',
      label: 'Ảnh do AI tạo',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'manifestAssetId',
      label: 'Asset ID (IMAGE_MANIFEST.md)',
      type: 'text',
      index: true,
      admin: { position: 'sidebar' },
    },
    { name: 'generationPrompt', label: 'Prompt tạo ảnh', type: 'textarea', maxLength: 4000 },
    { name: 'usage', label: 'Vị trí sử dụng', type: 'text', maxLength: 300 },
    {
      name: 'approvalStatus',
      label: 'Duyệt',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Chờ duyệt', value: 'pending' },
        { label: 'Đã duyệt', value: 'approved' },
        { label: 'Từ chối', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
