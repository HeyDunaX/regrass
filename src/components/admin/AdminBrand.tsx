import React from 'react'

export function AdminLogo() {
  return (
    <div className="rg-admin-logo" aria-label="RE:GLASS Admin">
      <span className="rg-admin-logo__mark">
        RE<span className="rg-admin-logo__colon">:</span>GLASS
      </span>
      <span className="rg-admin-logo__sub">Quản trị vận hành &amp; nội dung</span>
    </div>
  )
}

export function AdminIcon() {
  return (
    <span className="rg-admin-icon" aria-label="RE:GLASS">
      R<span className="rg-admin-logo__colon">:</span>G
    </span>
  )
}
