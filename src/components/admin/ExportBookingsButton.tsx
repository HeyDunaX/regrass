'use client'

import { Button, useAuth } from '@payloadcms/ui'
import React from 'react'

/**
 * Shown above the Bookings list table. Exports the CURRENTLY FILTERED list
 * (the admin list's `where` query string is forwarded to the export endpoint,
 * which re-applies the user's access control). Visible to managers only;
 * the endpoint enforces authorization regardless.
 */
export function ExportBookingsButton() {
  const { user } = useAuth<{ roles?: string[] }>()
  const roles = user?.roles ?? []
  if (!roles.includes('manager') && !roles.includes('super-admin')) return null

  const onClick = () => {
    const params = new URLSearchParams(window.location.search)
    const qs = new URLSearchParams()
    for (const [k, v] of params) if (k.startsWith('where')) qs.append(k, v)
    const query = qs.toString()
    // File download from an API route (not a page navigation).
    window.location.assign(
      new URL(`/api/staff/exports/bookings.csv${query ? `?${query}` : ''}`, window.location.origin)
        .href,
    )
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--base)' }}>
      <Button buttonStyle="secondary" size="small" onClick={onClick}>
        Xuất CSV (theo bộ lọc hiện tại)
      </Button>
    </div>
  )
}
