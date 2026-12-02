import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

/**
 * Role-based access control (least privilege).
 *
 * IMPORTANT: Payload Local API calls default to `overrideAccess: true`.
 * Any Local API call made on behalf of a user or a public visitor MUST pass
 * `overrideAccess: false` and `user`, otherwise these functions are skipped.
 * Services in src/services/ document which calls are trusted system writes.
 */

export const ROLES = ['super-admin', 'manager', 'staff', 'content-editor'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  'super-admin': 'Super Admin',
  manager: 'Quản lý',
  staff: 'Nhân viên',
  'content-editor': 'Biên tập nội dung',
}

type MaybeUser = PayloadRequest['user'] | null | undefined

type StaffUser = { collection?: string; roles?: Role[] | null; status?: string | null }

export function getRoles(user: MaybeUser): Role[] {
  if (!user || (user as { collection?: string }).collection !== 'users') return []
  const u = user as StaffUser
  if (u.status && u.status !== 'active') return []
  return (u.roles ?? []).filter((r): r is Role => (ROLES as readonly string[]).includes(r))
}

export function hasRole(user: MaybeUser, ...roles: Role[]): boolean {
  const mine = getRoles(user)
  return mine.includes('super-admin') || roles.some((r) => mine.includes(r))
}

export const isSuperAdmin = (user: MaybeUser) => getRoles(user).includes('super-admin')
export const isManager = (user: MaybeUser) => hasRole(user, 'manager')
/** Operations team: managers and staff (super-admin implied). */
export const isOperations = (user: MaybeUser) => hasRole(user, 'manager', 'staff')
export const isContentTeam = (user: MaybeUser) => hasRole(user, 'manager', 'content-editor')
export const isAnyStaffUser = (user: MaybeUser) => getRoles(user).length > 0

// ---- Collection-level access helpers -------------------------------------

export const denyAll: Access = () => false
export const anyone: Access = () => true

export const superAdminOnly: Access = ({ req }) => isSuperAdmin(req.user)
export const managersOnly: Access = ({ req }) => isManager(req.user)
export const operationsOnly: Access = ({ req }) => isOperations(req.user)
export const contentTeamOnly: Access = ({ req }) => isContentTeam(req.user)
export const anyStaffUser: Access = ({ req }) => isAnyStaffUser(req.user)

/** Public sees only documents matching `where`; any signed-in staff user sees everything. */
export const publicWhere =
  (where: Where): Access =>
  ({ req }) =>
    isAnyStaffUser(req.user) ? true : where

/** Pages with drafts: public sees only published. */
export const publishedOrStaff: Access = ({ req }) =>
  isAnyStaffUser(req.user) ? true : { _status: { equals: 'published' } }

// ---- Field-level access helpers ------------------------------------------

export const fieldSuperAdminOnly: FieldAccess = ({ req }) => isSuperAdmin(req.user)
export const fieldManagersOnly: FieldAccess = ({ req }) => isManager(req.user)
export const fieldOperationsOnly: FieldAccess = ({ req }) => isOperations(req.user)
export const fieldNever: FieldAccess = () => false
