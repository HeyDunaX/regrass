import type { CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import { fieldNever, managersOnly, publicWhere, superAdminOnly } from '@/access/roles'
import { auditHooks } from '@/hooks/audit'
import { toOptions, vi } from '@/lib/status'

/**
 * A scheduled occurrence of a workshop.
 *
 * `bookedSeats` is maintained ONLY by src/services/sessions.ts using atomic
 * conditional SQL updates (capacity guard). It is read-only everywhere else.
 */
export const WorkshopSessions: CollectionConfig = {
  slug: 'workshop-sessions',
  labels: { singular: 'Buổi workshop', plural: 'Buổi workshop' },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'startsAt', 'capacity', 'bookedSeats', 'status'],
    group: 'Workshop',
  },
  access: {
    read: publicWhere({ status: { in: ['open', 'closed'] } }),
    create: managersOnly,
    update: managersOnly,
    delete: superAdminOnly,
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const startsAt = data.startsAt ?? originalDoc?.startsAt
        const endsAt = data.endsAt ?? originalDoc?.endsAt
        if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
          throw new ValidationError({
            errors: [{ path: 'endsAt', message: 'Giờ kết thúc phải sau giờ bắt đầu' }],
          })
        }
        const capacity = data.capacity ?? originalDoc?.capacity
        const booked = originalDoc?.bookedSeats ?? 0
        if (typeof capacity === 'number' && capacity < booked) {
          throw new ValidationError({
            errors: [
              {
                path: 'capacity',
                message: `Sức chứa không thể nhỏ hơn số chỗ đã đặt (${booked})`,
              },
            ],
          })
        }
        // Human-readable label for admin lists, in Vietnam time.
        const workshopId = data.workshop ?? originalDoc?.workshop
        if (startsAt && workshopId) {
          const id = typeof workshopId === 'object' ? workshopId.id : workshopId
          const workshop = await req.payload
            .findByID({ collection: 'workshops', id, depth: 0, overrideAccess: true, req })
            .catch(() => null)
          const when = new Intl.DateTimeFormat('vi-VN', {
            timeZone: 'Asia/Ho_Chi_Minh',
            dateStyle: 'short',
            timeStyle: 'short',
          }).format(new Date(startsAt))
          data.label = `${workshop?.name ?? 'Workshop'} — ${when}`
        }
        return data
      },
    ],
    ...auditHooks('workshop-sessions'),
  },
  fields: [
    { name: 'label', type: 'text', admin: { hidden: true } },
    {
      name: 'workshop',
      label: 'Gói workshop',
      type: 'relationship',
      relationTo: 'workshops',
      required: true,
      index: true,
    },
    {
      name: 'startsAt',
      label: 'Bắt đầu',
      type: 'date',
      required: true,
      index: true,
      admin: { date: { pickerAppearance: 'dayAndTime', timeFormat: 'HH:mm' } },
    },
    {
      name: 'endsAt',
      label: 'Kết thúc',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime', timeFormat: 'HH:mm' } },
    },
    {
      name: 'capacity',
      label: 'Sức chứa (người)',
      type: 'number',
      required: true,
      min: 1,
      max: 500,
    },
    {
      name: 'bookedSeats',
      label: 'Đã đặt',
      type: 'number',
      defaultValue: 0,
      min: 0,
      access: { create: fieldNever, update: fieldNever },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: toOptions(vi.session),
      admin: { position: 'sidebar' },
    },
    {
      name: 'location',
      label: 'Địa điểm',
      type: 'text',
      maxLength: 300,
      defaultValue: '80 Đường Nguyễn Gia Trí, phường Thạnh Mỹ Tây, TP. Hồ Chí Minh',
      admin: {
        description:
          'Địa điểm tổ chức buổi workshop (mặc định là xưởng RE:GLASS). Để trống nếu chưa cố định.',
      },
    },
    { name: 'note', label: 'Ghi chú công khai', type: 'textarea', maxLength: 500 },
  ],
  timestamps: true,
}
