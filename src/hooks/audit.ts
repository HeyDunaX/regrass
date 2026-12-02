import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

/** Keys whose values are never written to audit logs. */
const SENSITIVE_KEYS = new Set([
  'password',
  'hash',
  'salt',
  'resetPasswordToken',
  'resetPasswordExpiration',
  'apiKey',
  'apiKeyIndex',
  'enableAPIKey',
  'loginAttempts',
  'lockUntil',
  'sessions',
  'phone',
  'email',
  'fullName',
  'customerName',
  'customerPhone',
  'customerNote',
  'notes',
  'code', // voucher codes are bearer secrets
  'idempotencyKey',
])

const IGNORED_KEYS = new Set(['updatedAt', 'createdAt'])

function summarize(value: unknown): unknown {
  if (value === null || value === undefined) return value ?? null
  if (typeof value === 'object') {
    if (Array.isArray(value)) return `[${value.length} items]`
    const id = (value as { id?: unknown }).id
    return id !== undefined ? { id } : '[object]'
  }
  if (typeof value === 'string' && value.length > 200) return value.slice(0, 200) + '…'
  return value
}

/** Produces `{ field: { from, to } }` for changed top-level fields, redacting sensitive keys. */
export function diffForAudit(
  previous: Record<string, unknown> | undefined,
  next: Record<string, unknown>,
): Record<string, { from: unknown; to: unknown } | '[redacted]'> {
  const out: Record<string, { from: unknown; to: unknown } | '[redacted]'> = {}
  const keys = new Set([...Object.keys(previous ?? {}), ...Object.keys(next)])
  for (const key of keys) {
    if (IGNORED_KEYS.has(key)) continue
    const a = previous?.[key]
    const b = next[key]
    if (JSON.stringify(summarize(a)) === JSON.stringify(summarize(b))) continue
    out[key] = SENSITIVE_KEYS.has(key) ? '[redacted]' : { from: summarize(a), to: summarize(b) }
  }
  return out
}

export async function writeAuditLog(
  req: PayloadRequest,
  entry: {
    action: string
    targetCollection: string
    targetId?: string | number | null
    changes?: unknown
  },
): Promise<void> {
  try {
    const user = req.user as { id?: number | string; collection?: string } | null | undefined
    await req.payload.create({
      collection: 'audit-logs',
      data: {
        actor: user?.collection === 'users' && user.id ? Number(user.id) : undefined,
        action: entry.action,
        targetCollection: entry.targetCollection,
        targetId: entry.targetId != null ? String(entry.targetId) : undefined,
        changes: (entry.changes ?? null) as Record<string, unknown> | null,
      },
      overrideAccess: true, // trusted system write; collection denies all external writes
      req,
      context: { skipAudit: true },
    })
  } catch (err) {
    // Auditing must never break the primary operation, but must be visible.
    req.payload.logger.error({ err, msg: '[audit] failed to write audit log' })
  }
}

export const auditAfterChange =
  (collection: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, operation, req, context }) => {
    if (context?.skipAudit) return doc
    await writeAuditLog(req, {
      action: operation === 'create' ? 'create' : 'update',
      targetCollection: collection,
      targetId: doc.id,
      changes: diffForAudit(operation === 'create' ? undefined : previousDoc, doc),
    })
    return doc
  }

export const auditAfterDelete =
  (collection: string): CollectionAfterDeleteHook =>
  async ({ id, req, context }) => {
    if (context?.skipAudit) return
    await writeAuditLog(req, { action: 'delete', targetCollection: collection, targetId: id })
  }

export const auditHooks = (collection: string) => ({
  afterChange: [auditAfterChange(collection)],
  afterDelete: [auditAfterDelete(collection)],
})
