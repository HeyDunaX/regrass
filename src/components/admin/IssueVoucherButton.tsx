'use client'

import { Button, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React, { useState } from 'react'

/**
 * Sidebar action on a Bottle Exchange: issues a voucher from the VERIFIED
 * accepted quantity. All checks happen on the server.
 */
export function IssueVoucherButton() {
  const { id } = useDocumentInfo()
  const status = useFormFields(([fields]) => fields.status?.value as string | undefined)
  const [state, setState] = useState<{ busy: boolean; message?: string; ok?: boolean }>({
    busy: false,
  })

  if (!id) return null
  if (status !== 'verified' && !state.ok) {
    return (
      <p style={{ fontSize: 13, opacity: 0.8 }}>
        Cấp voucher sau khi lưu phiếu ở trạng thái <strong>Đã xác minh</strong>.
      </p>
    )
  }

  const issue = async () => {
    setState({ busy: true })
    try {
      const res = await fetch(`/api/staff/bottle-exchanges/${id}/issue-voucher`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      const body = await res.json()
      if (!res.ok) {
        setState({
          busy: false,
          ok: false,
          message: body?.error?.message ?? 'Không thể cấp voucher',
        })
        return
      }
      setState({
        busy: false,
        ok: true,
        message: `Đã cấp mã ${body.data.code} — giảm ${Number(body.data.discountAmount).toLocaleString('vi-VN')}đ. Tải lại trang để xem liên kết.`,
      })
    } catch {
      setState({ busy: false, ok: false, message: 'Lỗi kết nối. Vui lòng thử lại.' })
    }
  }

  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      {!state.ok && (
        <Button buttonStyle="primary" size="small" disabled={state.busy} onClick={issue}>
          {state.busy ? 'Đang cấp…' : 'Cấp voucher'}
        </Button>
      )}
      {state.message && (
        <p role="status" style={{ fontSize: 13, marginTop: 8 }}>
          {state.message}
        </p>
      )}
    </div>
  )
}
