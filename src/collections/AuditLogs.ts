import type { CollectionConfig } from 'payload'

import { denyAll, managersOnly } from '@/access/roles'

/** Append-only audit trail. Written only by src/hooks/audit.ts (system writes). */
export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: { singular: 'Nhật ký hệ thống', plural: 'Nhật ký hệ thống' },
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['createdAt', 'actor', 'action', 'targetCollection', 'targetId'],
    group: 'Hệ thống',
  },
  access: {
    read: managersOnly,
    create: denyAll,
    update: denyAll,
    delete: denyAll,
  },
  fields: [
    {
      name: 'actor',
      label: 'Người thực hiện',
      type: 'relationship',
      relationTo: 'users',
      index: true,
    },
    { name: 'action', label: 'Hành động', type: 'text', required: true, index: true },
    { name: 'targetCollection', label: 'Collection', type: 'text', required: true, index: true },
    { name: 'targetId', label: 'ID bản ghi', type: 'text', index: true },
    { name: 'changes', label: 'Thay đổi (đã lọc dữ liệu nhạy cảm)', type: 'json' },
  ],
  timestamps: true,
}
