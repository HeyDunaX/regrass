/**
 * CSV helpers with spreadsheet formula-injection protection (CWE-1236).
 *
 * Cells starting with = + - @ TAB or CR are prefixed with a single quote so
 * Excel / Google Sheets / LibreOffice treat them as text. Output is UTF-8 with
 * BOM so Vietnamese diacritics open correctly in Excel.
 */

const FORMULA_TRIGGER = /^[=+\-@\t\r]/

export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  let s: string
  if (value instanceof Date) s = value.toISOString()
  else if (typeof value === 'number') {
    // Numbers are safe as-is (negative numbers are legitimate values, not formulas).
    return Number.isFinite(value) ? String(value) : ''
  } else s = String(value)

  if (FORMULA_TRIGGER.test(s)) s = `'${s}`
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`
  return s
}

export const CSV_BOM = '﻿'

export function toCsv(headers: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const lines = [headers.map(sanitizeCsvCell).join(',')]
  for (const row of rows) lines.push(row.map(sanitizeCsvCell).join(','))
  return CSV_BOM + lines.join('\r\n') + '\r\n'
}
