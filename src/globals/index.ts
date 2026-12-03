import type { GlobalConfig } from 'payload'

import { anyone, isContentTeam, isSuperAdmin } from '@/access/roles'
import { linkFields } from '@/collections/Pages'
import { CMS_CACHE_TAGS, safeRevalidateTag } from '@/lib/cache'

const contentUpdate = ({ req }: { req: { user?: unknown } }) => isContentTeam(req.user as never)

const revalidateGlobalTag = (tag: string) => ({
  afterChange: [
    ({ doc }: { doc: unknown }) => {
      safeRevalidateTag(tag)
      return doc
    },
  ],
})

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Cài đặt website',
  admin: { group: 'Cấu hình' },
  access: {
    read: anyone,
    update: ({ req }) => isSuperAdmin(req.user) || isContentTeam(req.user),
  },
  hooks: revalidateGlobalTag(CMS_CACHE_TAGS.layout),
  fields: [
    {
      name: 'siteName',
      label: 'Tên website',
      type: 'text',
      required: true,
      defaultValue: 'RE:GLASS',
    },
    {
      name: 'tagline',
      label: 'Thông điệp',
      type: 'text',
      defaultValue: 'Tái chế thủy tinh – Kiến tạo giá trị xanh',
    },
    {
      name: 'slogan',
      label: 'Slogan',
      type: 'text',
      defaultValue: 'RECYCLE • RECREATE • RECONNECT',
    },
    {
      name: 'branding',
      label: 'Nhận diện',
      type: 'group',
      fields: [
        { name: 'logo', type: 'upload', relationTo: 'media' },
        { name: 'logoInverse', label: 'Logo trên nền tối', type: 'upload', relationTo: 'media' },
        {
          name: 'defaultOgImage',
          label: 'Ảnh chia sẻ mặc định',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'contact',
      label: 'Thông tin liên hệ',
      type: 'group',
      admin: {
        description:
          'Thông tin liên hệ chính thức hiển thị ở Footer và trang Liên hệ khi bật “Đã xác minh với chủ dự án”. Trường để trống hiển thị “Đang cập nhật”.',
      },
      fields: [
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
        { name: 'address', type: 'textarea' },
        { name: 'openingHours', label: 'Giờ mở cửa', type: 'text' },
        { name: 'mapUrl', label: 'Link bản đồ', type: 'text' },
        {
          name: 'verified',
          label: 'Đã xác minh với chủ dự án',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'social',
      label: 'Mạng xã hội',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: ['facebook', 'instagram', 'tiktok', 'youtube', 'zalo', 'other'],
        },
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'verified', label: 'Tài khoản đã xác minh', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
}

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header / Điều hướng',
  admin: { group: 'Cấu hình' },
  access: { read: anyone, update: contentUpdate },
  hooks: revalidateGlobalTag(CMS_CACHE_TAGS.layout),
  fields: [
    { name: 'navItems', label: 'Menu', type: 'array', maxRows: 8, fields: linkFields },
    {
      name: 'cta',
      label: 'Nút CTA',
      type: 'group',
      fields: linkFields.map((f) => ({ ...f, required: false })),
    },
  ],
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  admin: { group: 'Cấu hình' },
  access: { read: anyone, update: contentUpdate },
  fields: [
    {
      name: 'columns',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'links', type: 'array', fields: linkFields },
      ],
    },
    { name: 'note', label: 'Ghi chú cuối trang', type: 'textarea' },
  ],
}

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Trang chủ',
  admin: { group: 'Cấu hình' },
  access: { read: anyone, update: contentUpdate },
  hooks: revalidateGlobalTag(CMS_CACHE_TAGS.homepage),
  fields: [
    {
      name: 'hero',
      type: 'group',
      fields: [
        { name: 'eyebrow', type: 'text' },
        { name: 'heading', type: 'text' },
        { name: 'lead', type: 'textarea' },
        { name: 'media', type: 'upload', relationTo: 'media' },
        { name: 'mobileMedia', type: 'upload', relationTo: 'media' },
        { name: 'links', type: 'array', maxRows: 2, fields: linkFields },
      ],
    },
    { name: 'featuredWorkshops', type: 'relationship', relationTo: 'workshops', hasMany: true },
    { name: 'featuredProducts', type: 'relationship', relationTo: 'products', hasMany: true },
    {
      name: 'story',
      label: 'Câu chuyện vòng đời chai',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'body', type: 'textarea' },
        { name: 'media', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}

export const globals = [SiteSettings, Header, Footer, Homepage]
