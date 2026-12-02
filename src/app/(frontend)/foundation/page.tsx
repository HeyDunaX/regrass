import type { Metadata } from 'next'

import { Container, Eyebrow, Price, ResponsiveTable, Section } from '@/components/layout/primitives'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { DEFAULT_DISCOUNT_RULES } from '@/lib/pricing'

export const metadata: Metadata = {
  title: 'Design foundation',
  robots: { index: false, follow: false },
}

const swatches = [
  {
    name: 'Forest',
    token: '--brand-forest',
    hex: '#203D2B',
    fg: 'text-brand-cream',
    bg: 'bg-brand-forest',
  },
  {
    name: 'Olive',
    token: '--brand-olive',
    hex: '#CBD5A5',
    fg: 'text-brand-forest',
    bg: 'bg-brand-olive',
  },
  {
    name: 'Cream',
    token: '--brand-cream',
    hex: '#F5F1E8',
    fg: 'text-brand-ink',
    bg: 'bg-brand-cream border',
  },
  {
    name: 'Amber',
    token: '--brand-amber',
    hex: '#C18B4D',
    fg: 'text-brand-ink',
    bg: 'bg-brand-amber',
  },
  { name: 'Ink', token: '--brand-ink', hex: '#20201E', fg: 'text-brand-cream', bg: 'bg-brand-ink' },
]

/** Internal style guide for developers & Antigravity (noindex). Exercised by Playwright smoke tests. */
export default function FoundationPage() {
  return (
    <>
      <Section>
        <Container>
          <Eyebrow>Nội bộ · Design foundation</Eyebrow>
          <h1 className="mt-2">Hệ thống thiết kế RE:GLASS</h1>
          <p className="mt-4 max-w-prose">
            Trang tham chiếu token màu, chữ và component nền tảng. Không phải giao diện cuối cùng.
          </p>
        </Container>
      </Section>

      <Section tone="olive" aria-labelledby="colors">
        <Container>
          <h2 id="colors">Màu thương hiệu (cố định)</h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {swatches.map((s) => (
              <li
                key={s.name}
                className={`rounded-lg p-4 ${s.bg} ${s.fg}`}
                data-testid={`swatch-${s.name.toLowerCase()}`}
              >
                <p className="font-bold">{s.name}</p>
                <p className="font-mono text-sm">{s.hex}</p>
                <p className="font-mono text-xs">{s.token}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section aria-labelledby="type">
        <Container>
          <h2 id="type">Typography — Be Vietnam Pro</h2>
          <p className="mt-6 text-display font-black text-brand-forest">
            Đổi chai cũ – Nhận ưu đãi mới
          </p>
          <p className="mt-4 text-h1 font-extrabold text-brand-forest">H1 · Tái chế thủy tinh</p>
          <p className="mt-2 text-h2 font-extrabold text-brand-forest">
            H2 · Kiến tạo giá trị xanh
          </p>
          <p className="mt-2 text-h3 font-bold text-brand-forest">H3 · Quy trình 5 bước</p>
          <p className="mt-2 max-w-prose text-lead">
            Lead · Đừng vội bỏ đi những chiếc chai thủy tinh cũ. Ắ Ằ Ẳ Ẵ Ặ Ấ Ầ Ẩ Ẫ Ậ Ế Ề Ể Ễ Ệ Ố Ồ Ổ
            Ỗ Ộ Ớ Ờ Ở Ỡ Ợ Ứ Ừ Ử Ữ Ự Đ.
          </p>
          <p className="mt-2 font-editorial text-2xl italic">
            Editorial accent · “Một vòng đời mới.”
          </p>
        </Container>
      </Section>

      <Section tone="cream" aria-labelledby="controls">
        <Container>
          <h2 id="controls">Điều khiển</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button>CTA chính</Button>
            <Button variant="outline">CTA phụ</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="link">Liên kết</Button>
            <Button disabled>Vô hiệu</Button>
            <Badge>Badge</Badge>
          </div>
          <form className="mt-8 grid max-w-xl gap-5" aria-describedby="form-note">
            <p id="form-note" className="text-sm">
              Biểu mẫu minh họa — không gửi dữ liệu.
            </p>
            <div className="grid gap-2">
              <Label htmlFor="name">Họ tên</Label>
              <Input id="name" name="name" autoComplete="name" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                aria-invalid="true"
                aria-describedby="phone-error"
              />
              <p id="phone-error" className="text-sm font-medium text-destructive">
                ⚠ Số điện thoại không hợp lệ
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="note">Ghi chú</Label>
              <Textarea id="note" name="note" />
            </div>
          </form>
          <Alert className="mt-8 max-w-xl">
            <AlertTitle>Giá tạm tính</AlertTitle>
            <AlertDescription>
              Ưu đãi chính thức được xác nhận sau khi nhân viên kiểm tra chai.
            </AlertDescription>
          </Alert>
        </Container>
      </Section>

      <Section tone="forest" aria-labelledby="table">
        <Container>
          <h2 id="table">Bảng ưu đãi (dữ liệu từ mã nguồn)</h2>
          <ResponsiveTable
            label="Bảng ưu đãi đổi chai"
            className="mt-6 border-brand-olive bg-brand-cream text-brand-ink"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Chai hợp lệ</TableHead>
                  <TableHead scope="col" className="text-right">
                    Giảm
                  </TableHead>
                  <TableHead scope="col" className="text-right">
                    Flower (1 người)
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEFAULT_DISCOUNT_RULES.map((r) => (
                  <TableRow key={r.minBottles}>
                    <TableCell>
                      {r.maxBottles == null ? `Từ ${r.minBottles}` : r.minBottles}
                    </TableCell>
                    <TableCell className="text-right">
                      <Price amount={r.discountAmount} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Price amount={119000 - r.discountAmount} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ResponsiveTable>
        </Container>
      </Section>
    </>
  )
}
