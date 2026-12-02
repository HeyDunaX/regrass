import {
  ArrowRight,
  CheckCircle2,
  Gift,
  HeartHandshake,
  ShieldAlert,
  Ticket,
  XCircle,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage, ResponsiveHeroMedia } from '@/components/editorial/EditorialImage'
import { FaqSection, type FaqItem } from '@/components/editorial/FaqSection'
import { DiscountCalculator } from '@/components/exchange/DiscountCalculator'
import { Container, Eyebrow, Price, ResponsiveTable, Section } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getActiveWorkshops, getPublicDiscountRules } from '@/lib/cms'
import { IMAGE_ASSETS, resolveMedia } from '@/lib/media'
import { DEFAULT_WORKSHOP_PRICES } from '@/lib/pricing'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Đổi chai nhận ưu đãi',
  description:
    'Mang chai thủy tinh sạch, nguyên vẹn đến RE:GLASS để nhận ưu đãi workshop đến 30.000đ. Xem tiêu chuẩn chai, quy trình 5 bước, bảng giảm giá và máy tính ước tính.',
  alternates: { canonical: '/doi-chai' },
  openGraph: {
    title: 'Đổi chai cũ – Nhận ưu đãi mới đến 30.000đ | RE:GLASS',
    description:
      'Đừng vội bỏ đi chai thủy tinh cũ. Kiểm tra tiêu chuẩn chai, tính mức ưu đãi tạm tính và đăng ký workshop tại RE:GLASS.',
    images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
  },
}

const EXCHANGE_STEPS = [
  {
    num: '01',
    title: 'Chuẩn bị chai',
    body: 'Chọn chai thủy tinh nguyên vẹn, đổ hết chất lỏng, rửa sạch và để khô tự nhiên. Vận chuyển cẩn thận; không tự cắt hoặc xử lý chai đã nứt, vỡ.',
    assetId: 'doi-chai-step-1-prepare' as const,
  },
  {
    num: '02',
    title: 'Mang chai đến RE:GLASS',
    body: 'Đăng ký trước hoặc trao đổi với điểm tổ chức về lịch tiếp nhận; cho biết số chai dự kiến và hình thức bạn muốn tham gia.',
    assetId: null,
  },
  {
    num: '03',
    title: 'Kiểm tra và phân loại',
    body: 'Nhân viên soi kiểm tra độ nguyên vẹn và vệ sinh để xác nhận số chai hợp lệ. Những chai nứt mẻ hoặc không đạt an toàn sẽ không được tính ưu đãi.',
    assetId: 'doi-chai-step-3-inspection' as const,
  },
  {
    num: '04',
    title: 'Nhận và áp dụng mã ưu đãi',
    body: 'Nhân viên cấp mã ưu đãi theo số chai hợp lệ. Bạn nhập mã tại trang đăng ký trực tuyến hoặc đưa trực tiếp cho nhân viên tại quầy để áp dụng.',
    assetId: null,
  },
  {
    num: '05',
    title: 'Trải nghiệm và mang thành phẩm về',
    body: 'Chọn chai (hoặc dùng chính chai đạt chuẩn của bạn), trang trí, cắm hoa theo gói và gói giấy kraft mang tác phẩm về nhà.',
    assetId: 'doi-chai-step-5-take-home' as const,
  },
]

const ACCEPTED_STANDARDS = [
  'Chai thủy tinh nguyên vẹn, không nứt, không sứt mẻ.',
  'Chai nước giải khát hoặc chai thực phẩm bằng thủy tinh đã làm sạch.',
  'Chai đã đổ hết chất lỏng bên trong, sạch và không có mùi bất thường.',
  'Chai có hình dáng, kích thước phù hợp để trang trí hoặc cắm hoa.',
]

const REJECTED_STANDARDS = [
  'Chai nứt, vỡ, sứt mẻ hoặc có cạnh sắc gây mất an toàn.',
  'Chai từng chứa hóa chất độc hại, dung môi hoặc chất không rõ nguồn gốc.',
  'Chai còn chất lỏng, bẩn hoặc có dấu hiệu nhiễm bẩn không thể làm sạch an toàn.',
  'Vật liệu không phải thủy tinh hoặc không phù hợp với khả năng tiếp nhận của xưởng.',
]

const VOUCHER_GUIDE_STEPS = [
  'Sau khi mang chai đến và được kiểm tra, nhân viên thông báo số chai hợp lệ và cấp mã ưu đãi riêng.',
  'Mở trang Đăng ký workshop, chọn gói trải nghiệm, buổi học và số người tham gia.',
  'Nhập mã tại ô “Mã ưu đãi” và bấm “Áp dụng mã” (hoặc đưa trực tiếp cho nhân viên nếu đăng ký tại quầy).',
  'Kiểm tra dòng giảm giá và tổng tiền được máy chủ xác nhận trước khi hoàn tất đơn.',
]

const DOI_CHAI_FAQS: readonly FaqItem[] = [
  {
    question: 'Không có chai thì tham gia workshop được không?',
    answer:
      'Có. Bạn chỉ cần thanh toán theo giá gốc của gói và sử dụng chai thủy tinh do RE:GLASS chuẩn bị sẵn.',
  },
  {
    question: 'Có thể dùng chính chai của mình để trang trí không?',
    answer:
      'Có, nếu nhân viên kiểm tra và xác nhận chai của bạn nguyên vẹn, sạch sẽ và phù hợp để trang trí/cắm hoa (tùy gói).',
  },
  {
    question: 'Mang 6 chai hoặc nhiều hơn được giảm bao nhiêu?',
    answer:
      'Mức giảm tối đa là 30.000đ cho một lượt đăng ký (áp dụng từ 5 chai hợp lệ trở lên, không phải 30.000đ mỗi chai).',
  },
  {
    question: 'Chai bị nứt hoặc mẻ nhẹ có được nhận không?',
    answer:
      'Không. Vì an toàn cho khách hàng và đội ngũ kiểm tra, RE:GLASS không tiếp nhận chai nứt, vỡ, sứt mẻ hoặc có cạnh sắc.',
  },
  {
    question: 'Có được đổi chai lấy tiền mặt không?',
    answer:
      'Không. Mô hình đề xuất của RE:GLASS chỉ áp dụng đổi chai lấy ưu đãi tham gia workshop, không mua bán chai lấy tiền mặt.',
  },
  {
    question: 'Có thể cộng dồn nhiều mã ưu đãi trong một lần đăng ký không?',
    answer:
      'Không cộng dồn nhiều mã trong cùng một lượt đăng ký. Việc kết hợp với các chương trình khuyến mãi khác (nếu có) sẽ cần thông báo xác nhận riêng.',
  },
  {
    question: 'Mức ưu đãi hiển thị trên máy tính đã chắc chắn chưa?',
    answer:
      'Chưa. Máy tính chỉ hiển thị giá tạm tính để bạn tham khảo; số chai hợp lệ và mã giảm giá chính thức chỉ được cấp sau khi nhân viên kiểm tra chai thực tế.',
  },
  {
    question: 'Có thể gửi chai trước ngày tham gia workshop không?',
    answer:
      'Vui lòng liên hệ đơn vị tổ chức để cập nhật lịch và địa điểm tiếp nhận cụ thể khi thông tin địa điểm chính thức được mở.',
  },
]

export default async function DoiChaiPage({
  searchParams,
}: {
  searchParams: Promise<{ goi?: string }>
}) {
  const { goi } = await searchParams
  const [workshops, discountRules] = await Promise.all([
    getActiveWorkshops(),
    getPublicDiscountRules(),
  ])

  const calcWorkshops =
    workshops.length > 0
      ? workshops.map((w) => ({ slug: w.slug, tier: w.tier, name: w.name, price: w.price }))
      : [
          { slug: 'basic', tier: 'basic', name: 'Basic', price: DEFAULT_WORKSHOP_PRICES.basic },
          { slug: 'flower', tier: 'flower', name: 'Flower', price: DEFAULT_WORKSHOP_PRICES.flower },
          {
            slug: 'premium',
            tier: 'premium',
            name: 'Premium',
            price: DEFAULT_WORKSHOP_PRICES.premium,
          },
        ]

  const basicPrice =
    calcWorkshops.find((w) => w.tier === 'basic')?.price ?? DEFAULT_WORKSHOP_PRICES.basic
  const flowerPrice =
    calcWorkshops.find((w) => w.tier === 'flower')?.price ?? DEFAULT_WORKSHOP_PRICES.flower
  const premiumPrice =
    calcWorkshops.find((w) => w.tier === 'premium')?.price ?? DEFAULT_WORKSHOP_PRICES.premium

  const heroDesktop = resolveMedia(null, 'doi-chai-hero')
  const heroMobile = resolveMedia(null, 'doi-chai-hero-m')

  return (
    <>
      {/* 1. CAMPAIGN HERO */}
      <Section tone="forest" className="py-12 sm:py-16 lg:py-20" aria-labelledby="doi-chai-h1">
        <Container size="wide">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="eyebrow text-brand-olive">Chương trình sống xanh</p>
              <h1
                id="doi-chai-h1"
                className="mt-3 max-w-[16ch] text-display font-black text-brand-cream"
              >
                Đổi chai cũ –{' '}
                <span className="font-editorial font-medium italic text-brand-olive">
                  Nhận ưu đãi mới
                </span>
              </h1>
              <p className="mt-5 max-w-prose text-lead text-brand-cream/90">
                Đừng vội bỏ đi những chiếc chai thủy tinh cũ. Mang chai đến RE:GLASS, nhận ưu đãi
                đến 30.000đ và tự tay biến chúng thành bình hoa mang dấu ấn của bạn.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#may-tinh"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-cream px-7 text-base font-bold text-brand-forest no-underline transition-colors hover:bg-brand-olive"
                >
                  Tính ưu đãi của bạn
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
                <a
                  href="#quy-trinh"
                  className="inline-flex min-h-12 items-center justify-center rounded-md border border-brand-cream/45 px-7 text-base font-semibold text-brand-cream no-underline transition-colors hover:border-brand-cream hover:bg-brand-cream/10"
                >
                  Xem cách đổi chai
                </a>
              </div>

              <p className="mt-5 text-xs font-medium text-brand-olive/95">
                Ưu đãi được xác nhận sau khi kiểm tra chai thực tế. Không áp dụng đổi chai lấy tiền
                mặt.
              </p>
            </div>

            <div className="lg:col-span-6">
              <ResponsiveHeroMedia desktop={heroDesktop} mobile={heroMobile} priority />
              <p className="mt-2.5 text-right text-xs text-brand-cream/65">
                Hình minh họa ý tưởng chai thủy tinh nguyên vẹn và bình hoa thành phẩm RE:GLASS.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. HAI HÌNH THỨC THAM GIA */}
      <Section tone="cream" id="hinh-thuc" aria-labelledby="methods-heading">
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Eyebrow>Linh hoạt theo cách của bạn</Eyebrow>
              <h2 id="methods-heading" className="mt-2">
                Hai hình thức tham gia
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/workshop">
                Chọn gói trải nghiệm
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="flex flex-col justify-between rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-md bg-brand-forest text-brand-cream">
                    <Gift className="size-5" aria-hidden="true" />
                  </span>
                  <span className="eyebrow text-muted-foreground">Hình thức 01</span>
                </div>
                <h3 className="mt-5 text-h3 text-brand-forest">Đổi chai lấy ưu đãi</h3>
                <p className="mt-3 text-base leading-relaxed text-brand-ink/85">
                  Mang chai cũ đến RE:GLASS. Sau khi kiểm tra, bạn nhận ưu đãi workshop và chọn chai
                  phù hợp từ bộ sưu tập chai đã được làm sạch sẵn của chúng tôi.
                </p>
              </div>
              <p className="mt-6 border-t border-brand-ink/12 pt-4 text-xs font-semibold text-brand-forest">
                Phù hợp khi bạn mang nhiều chai hoặc muốn thử dáng chai khác tại xưởng.
              </p>
            </article>

            <article className="flex flex-col justify-between rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-md bg-brand-olive text-brand-forest">
                    <HeartHandshake className="size-5" aria-hidden="true" />
                  </span>
                  <span className="eyebrow text-muted-foreground">Hình thức 02</span>
                </div>
                <h3 className="mt-5 text-h3 text-brand-forest">Mang chai của bạn đến sáng tạo</h3>
                <p className="mt-3 text-base leading-relaxed text-brand-ink/85">
                  Giữ lại câu chuyện của chiếc chai yêu thích. Nếu chai đạt yêu cầu an toàn sau khi
                  kiểm tra, bạn có thể dùng chính chai đó để trang trí và cắm hoa (tùy gói).
                </p>
              </div>
              <p className="mt-6 border-t border-brand-ink/12 pt-4 text-xs font-semibold text-brand-forest">
                Phù hợp khi bạn có chiếc chai mang kỷ niệm riêng muốn tự tay làm mới.
              </p>
            </article>
          </div>
        </Container>
      </Section>

      {/* 3. QUY TRÌNH 5 BƯỚC */}
      <Section tone="olive" id="quy-trinh" aria-labelledby="steps-heading">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Từng bước rõ ràng</Eyebrow>
            <h2 id="steps-heading" className="mt-2">
              Quy trình đổi chai 5 bước
            </h2>
            <p className="mt-3 text-base text-brand-ink/90">
              Toàn bộ quá trình kiểm tra và xác nhận chai diễn ra minh bạch ngay tại điểm tổ chức
              trước khi áp dụng mức giảm.
            </p>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
            {EXCHANGE_STEPS.map((step) => (
              <li
                key={step.num}
                className="flex flex-col rounded-[var(--radius-card)] border border-brand-forest/15 bg-brand-cream p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm bg-brand-forest text-sm font-black text-brand-cream tabular-nums">
                    {step.num}
                  </span>
                  <span className="h-px flex-1 bg-brand-forest/20" aria-hidden="true" />
                </div>
                {step.assetId ? (
                  <div className="mt-4">
                    <EditorialImage
                      media={resolveMedia(null, step.assetId)}
                      aspect="1/1"
                      sizes="(min-width: 1024px) 220px, (min-width: 768px) 42vw, 90vw"
                    />
                  </div>
                ) : null}
                <h3 className="mt-4 text-base font-extrabold text-brand-forest">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink/85">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* 4. TIÊU CHUẨN CHAI THỦY TINH */}
      <Section tone="cream" id="tieu-chuan" aria-labelledby="standards-heading">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>An toàn là ưu tiên hàng đầu</Eyebrow>
            <h2 id="standards-heading" className="mt-2">
              Tiêu chuẩn chai thủy tinh
            </h2>
            <p className="mt-3 text-base text-brand-ink/85">
              Để đảm bảo an toàn trong suốt buổi workshop, RE:GLASS áp dụng tiêu chuẩn phân loại rõ
              ràng dưới đây.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Accepted */}
            <div className="rounded-[var(--radius-card)] border-2 border-brand-forest bg-card p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-6 shrink-0 text-brand-forest" aria-hidden="true" />
                <h3 className="text-h3 text-brand-forest">Chai được tiếp nhận</h3>
              </div>
              <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-brand-ink sm:text-base">
                {ACCEPTED_STANDARDS.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-1 size-4 shrink-0 text-brand-forest"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rejected */}
            <div className="rounded-[var(--radius-card)] border-2 border-destructive/70 bg-card p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <XCircle className="size-6 shrink-0 text-destructive" aria-hidden="true" />
                <h3 className="text-h3 text-destructive">Chai không tiếp nhận</h3>
              </div>
              <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-brand-ink sm:text-base">
                {REJECTED_STANDARDS.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <XCircle className="mt-1 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-md border border-brand-ink/20 bg-brand-olive/35 p-4 text-sm text-brand-ink">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-brand-forest" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Lưu ý an toàn:</strong> Nhân viên xác nhận khả năng tiếp nhận tại workshop.
              Tuyệt đối không tự cắt, mài hoặc cố sửa chai đã bị nứt, mẻ trước khi mang đến.
            </p>
          </div>
        </Container>
      </Section>

      {/* 5. BẢNG ƯU ĐÃI (Semantic table on sm+, labelled mobile list on < sm) */}
      <Section tone="forest" id="bang-uu-dai" aria-labelledby="discount-table-heading">
        <Container>
          <div className="max-w-2xl">
            <p className="eyebrow text-brand-olive">Minh bạch theo số chai hợp lệ</p>
            <h2 id="discount-table-heading" className="mt-2 text-brand-cream">
              Bảng mức ưu đãi đổi chai
            </h2>
            <p className="mt-3 text-base text-brand-cream/85">
              Từ 5 chai hợp lệ trở lên đều giảm tối đa{' '}
              <strong className="text-brand-olive">30.000đ trên một lượt đăng ký</strong> (không
              phải 30.000đ/chai). Bảng bên dưới minh họa giá dự kiến cho 1 người.
            </p>
          </div>

          {/* Desktop / Tablet semantic table */}
          <div className="mt-8 hidden sm:block">
            <ResponsiveTable
              label="Bảng ưu đãi đổi chai RE:GLASS theo số chai hợp lệ"
              className="border-brand-olive/40 bg-brand-cream text-brand-ink"
            >
              <Table>
                <TableHeader>
                  <TableRow className="bg-brand-forest/8">
                    <TableHead scope="col" className="font-bold text-brand-forest">
                      Chai hợp lệ
                    </TableHead>
                    <TableHead scope="col" className="text-right font-bold text-brand-forest">
                      Mức giảm / đơn
                    </TableHead>
                    <TableHead scope="col" className="text-right font-bold text-brand-forest">
                      Basic (1 người)
                    </TableHead>
                    <TableHead scope="col" className="text-right font-bold text-brand-forest">
                      Flower (1 người)
                    </TableHead>
                    <TableHead scope="col" className="text-right font-bold text-brand-forest">
                      Premium (1 người)
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {discountRules.map((rule) => {
                    const isMax = rule.maxBottles == null
                    return (
                      <TableRow
                        key={rule.minBottles}
                        className={isMax ? 'bg-brand-olive/45 font-bold' : undefined}
                      >
                        <TableCell className="font-bold text-brand-forest">
                          <span className="inline-flex items-center gap-2">
                            {isMax ? `Từ ${rule.minBottles} chai` : `${rule.minBottles} chai`}
                            {isMax ? (
                              <span className="rounded-sm bg-brand-amber px-2 py-0.5 text-xs font-bold text-brand-ink">
                                Tối đa
                              </span>
                            ) : null}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-extrabold text-brand-forest">
                          <Price amount={rule.discountAmount} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Price amount={Math.max(0, basicPrice - rule.discountAmount)} />
                        </TableCell>
                        <TableCell className="text-right font-bold text-brand-forest">
                          <Price amount={Math.max(0, flowerPrice - rule.discountAmount)} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Price amount={Math.max(0, premiumPrice - rule.discountAmount)} />
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </ResponsiveTable>
          </div>

          {/* Mobile stacked labelled list (< 640px — zero cramped columns at 320px!) */}
          <ul className="mt-7 space-y-3 sm:hidden" aria-label="Danh sách mức ưu đãi theo số chai">
            {discountRules.map((rule) => {
              const isMax = rule.maxBottles == null
              return (
                <li
                  key={rule.minBottles}
                  className={[
                    'rounded-[var(--radius-card)] border p-4',
                    isMax
                      ? 'border-brand-amber bg-brand-olive text-brand-ink'
                      : 'border-brand-cream/20 bg-brand-cream text-brand-ink',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-brand-ink/12 pb-2.5">
                    <span className="font-extrabold text-brand-forest">
                      {isMax
                        ? `Từ ${rule.minBottles} chai hợp lệ`
                        : `${rule.minBottles} chai hợp lệ`}
                    </span>
                    <span
                      className={[
                        'rounded-sm px-2.5 py-0.5 text-sm font-black',
                        isMax
                          ? 'bg-brand-amber text-brand-ink'
                          : 'bg-brand-forest text-brand-cream',
                      ].join(' ')}
                    >
                      Giảm <Price amount={rule.discountAmount} />
                    </span>
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <dt className="text-brand-ink/75">Basic</dt>
                      <dd className="mt-0.5 font-bold text-brand-forest">
                        <Price amount={Math.max(0, basicPrice - rule.discountAmount)} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-brand-ink/75">Flower</dt>
                      <dd className="mt-0.5 font-bold text-brand-forest">
                        <Price amount={Math.max(0, flowerPrice - rule.discountAmount)} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-brand-ink/75">Premium</dt>
                      <dd className="mt-0.5 font-bold text-brand-forest">
                        <Price amount={Math.max(0, premiumPrice - rule.discountAmount)} />
                      </dd>
                    </div>
                  </dl>
                </li>
              )
            })}
          </ul>

          <p className="mt-5 text-xs leading-relaxed text-brand-cream/80">
            Mỗi lượt đăng ký chỉ áp dụng một mức ưu đãi duy nhất (không cộng dồn, không nhân theo số
            người). Bảng giá hiện là chính sách đề xuất và sẽ được cập nhật nếu có thay đổi chính
            thức từ RE:GLASS.
          </p>
        </Container>
      </Section>

      {/* 6. MÁY TÍNH ƯU ĐÃI TƯƠNG TÁC */}
      <Section tone="olive" id="may-tinh" aria-labelledby="calculator-heading">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Ước tính chi phí nhanh</Eyebrow>
            <h2 id="calculator-heading" className="mt-2">
              Máy tính ưu đãi đổi chai
            </h2>
            <p className="mt-3 text-base text-brand-ink/90">
              Chọn gói workshop, số người và số chai dự kiến để xem tổng tiền tạm tính ngay lập tức.
              Công cụ không thu thập thông tin cá nhân và không tự phát hành mã giảm giá.
            </p>
          </div>

          <div className="mt-8">
            <DiscountCalculator
              workshops={calcWorkshops}
              rules={discountRules}
              initialWorkshopSlug={goi}
            />
          </div>
        </Container>
      </Section>

      {/* 7. HƯỚNG DẪN SỬ DỤNG MÃ GIẢM GIÁ */}
      <Section tone="cream" id="huong-dan-ma" aria-labelledby="voucher-guide-heading">
        <Container>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Eyebrow>Hướng dẫn áp dụng</Eyebrow>
              <h2 id="voucher-guide-heading" className="mt-2">
                Dùng mã ưu đãi như thế nào?
              </h2>
              <p className="mt-4 max-w-prose text-base text-brand-ink/85">
                Mã ưu đãi chỉ được nhân viên RE:GLASS tạo trên hệ thống sau khi kiểm tra chai hợp
                lệ. Mỗi mã gắn với khách hàng được cấp và sử dụng một lần duy nhất trên một đơn đăng
                ký.
              </p>

              {/* Illustrative example card */}
              <div className="mt-6 rounded-[var(--radius-card)] border border-brand-forest/25 bg-card p-5">
                <div className="flex items-center gap-2 text-brand-forest">
                  <Ticket className="size-5" aria-hidden="true" />
                  <p className="font-bold">Ví dụ minh họa cách tính</p>
                </div>
                <p className="mt-3 text-sm text-brand-ink/90">
                  3 chai hợp lệ, 1 người đăng ký gói Flower:{' '}
                  <strong className="text-brand-forest tabular-nums">
                    119.000đ − 15.000đ = 104.000đ
                  </strong>
                  .
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md bg-brand-olive/40 px-3.5 py-2.5 text-xs text-brand-ink">
                  <span className="font-mono font-bold text-brand-forest">RG-DEMO-3</span>
                  <span>— Mã minh họa trình bày giao diện, không phải mã ưu đãi thật.</span>
                </div>
              </div>
            </div>

            <ol className="space-y-4 lg:col-span-7">
              {VOUCHER_GUIDE_STEPS.map((text, idx) => (
                <li
                  key={text}
                  className="flex items-start gap-4 rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-5"
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-brand-forest text-sm font-black text-brand-cream tabular-nums">
                    0{idx + 1}
                  </span>
                  <p className="pt-0.5 text-base leading-relaxed text-brand-ink/90">{text}</p>
                </li>
              ))}
              <li className="rounded-md bg-brand-olive/35 px-5 py-4 text-sm text-brand-ink/90">
                Nếu bạn chưa có mã lúc đặt lịch trực tuyến, bạn vẫn có thể gửi đăng ký trước với giá
                gốc. Khi mang chai đến điểm tổ chức, nhân viên sẽ kiểm tra thực tế và hướng dẫn áp
                dụng cho đơn chưa thanh toán theo chính sách hiện hành.
              </li>
            </ol>
          </div>
        </Container>
      </Section>

      {/* 8. FAQ ACCORDION */}
      <FaqSection
        id="faq"
        eyebrow="Giải đáp chi tiết"
        heading="Câu hỏi thường gặp về đổi chai"
        description="Mọi điều cần biết về tiêu chuẩn chai, giới hạn ưu đãi và cách sử dụng mã giảm giá."
        items={DOI_CHAI_FAQS}
        tone="olive"
      />

      {/* 9. CTA CUỐI */}
      <CtaBanner
        eyebrow="RECYCLE • RECREATE • RECONNECT"
        heading="Một chiếc chai cũ –"
        accentPhrase="Một vòng đời mới."
        description="Mang chai của bạn đến RE:GLASS và bắt đầu hành trình sáng tạo."
        primaryCta={{ label: 'Đăng ký workshop', href: '/dang-ky' }}
        secondaryCta={{ label: 'Liên hệ RE:GLASS', href: '/lien-he' }}
      />
    </>
  )
}
