import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

import {
  fieldSuperAdminOnly,
  isAnyStaffUser,
  isSuperAdmin,
  ROLE_LABELS,
  ROLES,
  superAdminOnly,
} from '@/access/roles'
import { auditHooks } from '@/hooks/audit'

/**
 * Staff accounts for the Admin CMS. Customers are NOT users (they never log in
 * in the MVP) — see the `customers` collection.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Tài khoản nhân sự', plural: 'Tài khoản nhân sự' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'roles', 'status'],
    group: 'Hệ thống',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 hours
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    useSessions: true,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  access: {
    // Only active staff with a role can open the Admin Panel.
    admin: ({ req }) => isAnyStaffUser(req.user),
    create: superAdminOnly,
    delete: superAdminOnly,
    read: ({ req }) => {
      if (isSuperAdmin(req.user)) return true
      if (req.user?.collection === 'users') return { id: { equals: req.user.id } }
      return false
    },
    update: ({ req }) => {
      if (isSuperAdmin(req.user)) return true
      if (req.user?.collection === 'users') return { id: { equals: req.user.id } }
      return false
    },
    unlock: superAdminOnly,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // The very first account (created via /admin "create first user") becomes Super Admin.
        if (operation === 'create') {
          const existing = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (existing.totalDocs === 0) {
            data.roles = ['super-admin']
            data.status = 'active'
          }
        }
        return data
      },
    ],
    beforeLogin: [
      ({ user }) => {
        if (user.status !== 'active') {
          // Generic message: do not reveal account state details.
          throw new APIError(
            'Tài khoản không thể đăng nhập. Liên hệ quản trị viên.',
            403,
            undefined,
            true,
          )
        }
        return user
      },
    ],
    ...auditHooks('users'),
  },
  fields: [
    { name: 'name', label: 'Họ tên', type: 'text', required: true, maxLength: 120 },
    {
      name: 'roles',
      label: 'Vai trò',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['staff'],
      options: ROLES.map((value) => ({ value, label: ROLE_LABELS[value] })),
      saveToJWT: true,
      access: { create: fieldSuperAdminOnly, update: fieldSuperAdminOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'status',
      label: 'Trạng thái tài khoản',
      type: 'select',
      required: true,
      defaultValue: 'active',
      options: [
        { label: 'Đang hoạt động', value: 'active' },
        { label: 'Tạm khóa', value: 'disabled' },
      ],
      saveToJWT: true,
      access: { create: fieldSuperAdminOnly, update: fieldSuperAdminOnly },
      admin: { position: 'sidebar' },
    },
  ],
  timestamps: true,
}
