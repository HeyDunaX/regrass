import { ArrowRight, CheckCircle2, Recycle, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage, ResponsiveHeroMedia } from '@/components/editorial/EditorialImage'
import { FaqSection, type FaqItem } from '@/components/editorial/FaqSection'
import { Container, Eyebrow, Grid, Price, Section } from '@/components/layout/primitives'
import { Reveal } from '@/components/motion/Reveal'
import { WorkshopCard } from '@/components/workshop/WorkshopCard'
import {
  getActiveProducts,
  getActiveWorkshops,
  getAllUpcomingSessionsMap,
  getHomepageGlobal,
  getPublicDiscountRules,
} from '@/lib/cms'
import { IMAGE_ASSETS, PRODUCT_CATEGORY_FALLBACK_ASSETS, resolveMedia } from '@/lib/media'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'RE:GLASS — Chai cũ nở hoa, sáng tạo điều mới',
  description:
    'RE:GLASS là không gian workshop trang trí chai thủy tinh tái sử dụng và cắm hoa thủ công. Mang chai cũ đến đổi ưu đãi đến 25.000đ và tự tay tạo bình hoa của riêng bạn.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'RE:GLASS — Chai cũ nở hoa, sáng tạo điều mới',
    description:
      'Workshop trang trí chai thủy tinh tái sử dụng, cắm hoa theo mùa và chương trình đổi chai nhận ưu đãi đến 25.000đ.',
    images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
  },
}

const LIFECYCLE_FALLBACK = [
  {
    step: '01',
    heading: 'Thu gom & làm sạch',
    body: 'Những chiếc chai thủy tinh nguyên vẹn được tiếp nhận, kiểm tra kỹ độ an toàn, làm sạch và phân loại theo phom dáng trước khi bước vào bàn sáng tạo.',
    assetId: 'home-story-collect' as const,
    tag: 'Chỉ tiếp nhận chai nguyên vẹn',
  },
  {
    step: '02',
    heading: 'Trang trí thủ công',
    body: 'Bạn tự tay phối bảng màu sơn lì trầm ấm, thêm dây đay hoặc phụ kiện mộc mạc theo hướng dẫn — không cần kinh nghiệm vẽ trước đó.',
    assetId: 'home-story-decorate' as const,
    tag: 'Mỗi chiếc bình là độc bản',
  },
  {
    step: '03',
    heading: 'Cắm hoa & mang về',
    body: 'Hoàn thiện bình hoa với hoa tươi theo mùa hoặc hoa khô (tùy gói), bọc giấy kraft tinh tế để mang về trang trí góc sống hoặc làm quà tặng ý nghĩa.',
    assetId: 'home-story-arrange' as const,
    tag: 'Vòng đời mới trên bàn làm việc',
  },
]

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Chọn gói & giữ chỗ',
    desc: 'Chọn một trong 3 gói Basic, Flower hoặc Premium phù hợp thời gian và sở thích sáng tạo của bạn.',
  },
  {
    num: '02',
    title: 'Mang chai đổi ưu đãi (nếu có)',
    desc: 'Rửa sạch, để ráo chai thủy tinh nguyên vẹn mang đến workshop để nhân viên kiểm tra và cấp mã giảm giá.',
  },
  {
    num: '03',
    title: 'Trang trí & cắm hoa tại xưởng',
    desc: 'Dành khoảng thời gian chậm rãi sơn vẽ, phối phụ kiện và cắm hoa dưới sự đồng hành của đội ngũ hướng dẫn.',
  },
  {
    num: '04',
    title: 'Gói gọn & mang thành phẩm về',
    desc: 'Chiếc chai cũ nay trở thành bình hoa thủ công hoàn chỉnh, sẵn sàng đồng hành trong không gian sống của bạn.',
  },
]

const PRODUCT_PREVIEW_CONCEPTS = [
  {
    title: 'Bình hoa vẽ tay thủ công (không kèm hoa)',
    slug: 'binh-hoa-ve-tay-thu-cong',
    category: 'Bình hoa tái chế',
    price: 69_000,
    note: 'Bình hoa từ chai thủy tinh tái sử dụng được vẽ tay thủ công với tông màu lì dịu mắt.',
    assetId: 'products-vase-s' as const,
  },
  {
    title: 'Bình hoa tái chế kèm hoa khô nghệ thuật',
    slug: 'binh-hoa-tai-che-kem-hoa-kho',
    category: 'Bình kèm hoa',
    price: 109_000,
    note: 'Bình hoa tái chế phối sẵn hoa khô nghệ thuật bền màu, sẵn sàng trưng bày ngay.',
    assetId: 'products-vase-olive' as const,
  },
  {
    title: 'Set quà bình hoa tái chế & đèn LED (hộp mica)',
    slug: 'set-qua-binh-hoa-tai-che-den-led',
    category: 'Set quà tặng',
    price: 149_000,
    note: 'Bình hoa tái chế thủ công kết hợp đèn LED ấm áp, đóng gói sang trọng trong hộp mica.',
    assetId: 'products-gift-set' as const,
  },
]

const HOME_FAQS: readonly FaqItem[] = [
  {
    question: 'Không mang chai thủy tinh cũ thì có tham gia workshop được không?',
    answer:
      'Hoàn toàn được. Bạn chỉ cần đăng ký và thanh toán theo giá niêm yết của gói; RE:GLASS chuẩn bị đầy đủ chai thủy tinh tái sử dụng, dụng cụ và vật liệu trong gói bạn chọn.',
  },
  {
    question: 'Chương trình đổi chai được giảm tối đa bao nhiêu?',
    answer:
      'Mức giảm dự kiến từ 5.000đ (1 chai) đến tối đa 25.000đ cho từ 5 chai hợp lệ trở lên, áp dụng một lần trên tổng đơn đăng ký. Số chai hợp lệ và mã ưu đãi chính thức luôn do nhân viên kiểm tra và cấp trực tiếp.',
  },
  {
    question: 'Tôi chưa từng vẽ hay cắm hoa bao giờ có làm được không?',
    answer:
      'Được. Các gói workshop của RE:GLASS đều có hướng dẫn từng bước từ khâu xử lý bề mặt, phối màu đơn giản đến cách cắt tỉa và cắm hoa cân đối.',
  },
  {
    question: 'Gói Basic, Flower và Premium khác nhau ở điểm nào?',
    answer:
      'Gói Basic (79.000đ) tập trung trang trí chai với sơn màu và phụ kiện cơ bản (chưa bao gồm hoa). Gói Flower (119.000đ — gói đề xuất) bổ sung hoa tươi/hoa theo mùa và hướng dẫn cắm hoa. Gói Premium (159.000đ) có vật liệu cao cấp, hoa tươi hoặc hoa khô và hộp quà thành phẩm.',
  },
  {
    question: 'Tôi có thể dùng chính chiếc chai mình mang đến để làm bình hoa không?',
    answer:
      'Có. Nếu chai nguyên vẹn, sạch sẽ và có kích thước, hình dáng phù hợp sau khi nhân viên kiểm tra, bạn có thể giữ lại chính chiếc chai mang kỷ niệm của mình để trang trí và cắm hoa.',
  },
]

const CATEGORY_LABELS: Record<string, string> = {
  vase: 'Bình hoa tái chế',
  'vase-with-flowers': 'Bình kèm hoa',
  'gift-set': 'Set quà tặng',
  accessory: 'Phụ kiện',
}

export default async function HomePage() {
  const [workshops, products, homepage, discountRules, sessionsMap] = await Promise.all([
    getActiveWorkshops(),
    getActiveProducts(),
    getHomepageGlobal(),
    getPublicDiscountRules(),
    getAllUpcomingSessionsMap(),
  ])

  const heroDesktop = resolveMedia(homepage?.hero?.media, 'home-hero-bottles-bouquet', 'hero')
  const heroMobile = resolveMedia(
    homepage?.hero?.mobileMedia,
    'home-hero-bottles-bouquet-m',
    'card',
  )
  const doiChaiVisual = resolveMedia(null, 'doi-chai-hero')
  const studioTableVisual = resolveMedia(null, 'workshop-scene-table')

  const storyItems =
    homepage?.story && homepage.story.length >= 3
      ? homepage.story.slice(0, 3).map((item, idx) => ({
          step: String(idx + 1).padStart(2, '0'),
          heading: item.heading,
          body: item.body ?? LIFECYCLE_FALLBACK[idx]?.body ?? '',
          media: resolveMedia(
            item.media,
            LIFECYCLE_FALLBACK[idx]?.assetId ?? 'home-story-collect',
            'card',
          ),
          tag: LIFECYCLE_FALLBACK[idx]?.tag ?? '',
        }))
      : LIFECYCLE_FALLBACK.map((item) => ({
          step: item.step,
          heading: item.heading,
          body: item.body,
          media: resolveMedia(null, item.assetId),
          tag: item.tag,
        }))

  return (
    <>
      {/* 1. EDITORIAL HERO — Bold Forest color block, asymmetrical split on desktop */}
      <Section
        tone="forest"
        className="relative overflow-hidden py-12 sm:py-16 lg:py-20"
        aria-labelledby="hero-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -left-6 text-[clamp(5.5rem,20vw,16rem)] leading-none font-black tracking-tighter text-brand-cream/[0.04] select-none"
        >
          RE:GLASS
        </div>

        <Container size="wide" className="relative z-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-6">
              <p className="eyebrow text-brand-olive">
                {homepage?.hero?.eyebrow || 'RECYCLE • RECREATE • RECONNECT'}
              </p>
              <h1
                id="hero-heading"
                className="mt-4 max-w-[14ch] text-display font-black tracking-tight text-brand-cream"
              >
                {homepage?.hero?.heading ? (
                  homepage.hero.heading
                ) : (
                  <>
                    Chai cũ{' '}
                    <span className="font-editorial font-medium italic text-brand-olive">
                      nở hoa.
                    </span>
                    <br />
                    Sáng tạo điều mới.
                  </>
                )}
              </h1>
              <p className="mt-6 max-w-prose text-lead text-brand-cream/90">
                {homepage?.hero?.lead ||
                  'RE:GLASS là workshop thủ công biến chai thủy tinh đã qua sử dụng thành bình hoa nghệ thuật. Mang chai cũ đến đổi ưu đãi đến 25.000đ và tự tay tạo tác phẩm mang dấu ấn của riêng bạn.'}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/dang-ky"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-cream px-7 text-base font-bold text-brand-forest no-underline transition-colors hover:bg-brand-olive"
                >
                  Đăng ký workshop
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/doi-chai"
                  className="inline-flex min-h-12 items-center justify-center rounded-md border border-brand-cream/45 px-7 text-base font-semibold text-brand-cream no-underline transition-colors hover:border-brand-cream hover:bg-brand-cream/10"
                >
                  Đổi chai nhận ưu đãi
                </Link>
              </div>

              <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-brand-cream/15 pt-6 text-sm xs:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-brand-olive uppercase">
                    Gói trải nghiệm
                  </dt>
                  <dd className="mt-1 font-semibold text-brand-cream">Từ 79.000đ / người</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-brand-olive uppercase">
                    Đổi chai cũ
                  </dt>
                  <dd className="mt-1 font-semibold text-brand-cream">Giảm đến 25.000đ / đơn</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-brand-olive uppercase">
                    Thực hành tại xưởng
                  </dt>
                  <dd className="mt-1 font-semibold text-brand-cream">Đủ vật liệu & hướng dẫn</dd>
                </div>
              </dl>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <ResponsiveHeroMedia desktop={heroDesktop} mobile={heroMobile} priority />
              <p className="mt-2.5 text-right text-xs text-brand-cream/65">
                Hình minh họa ý tưởng sản phẩm bình hoa từ chai thủy tinh tái sử dụng RE:GLASS.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. BRAND INTRO & GLASS LIFECYCLE STORYTELLING (Cream) */}
      <Section tone="cream" aria-labelledby="story-heading">
        <Container>
          <div className="grid grid-cols-1 items-end gap-6 border-b border-brand-ink/15 pb-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Eyebrow>Vòng đời mới của thủy tinh</Eyebrow>
              <h2 id="story-heading" className="mt-3 max-w-[18ch]">
                Một chiếc chai không kết thúc khi vừa uống cạn.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-prose text-base text-brand-ink/85">
                Thay vì nằm lại trong thùng rác, chai thủy tinh nguyên vẹn tại RE:GLASS được làm
                sạch, khoác lên lớp màu thủ công và tiếp tục giữ những nhành hoa tươi trên bàn học
                hay góc làm việc của bạn.
              </p>
              <Link
                href="/gioi-thieu"
                className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-forest no-underline hover:underline"
              >
                Tìm hiểu câu chuyện RE:GLASS
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            {storyItems.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.08}>
                <article className="flex h-full flex-col">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="inline-flex size-10 items-center justify-center rounded-sm bg-brand-forest text-sm font-extrabold text-brand-cream tabular-nums">
                      {item.step}
                    </span>
                    <span className="h-px flex-1 bg-brand-ink/15" aria-hidden="true" />
                  </div>
                  <EditorialImage
                    media={item.media}
                    aspect="1/1"
                    sizes="(min-width: 768px) 30vw, 92vw"
                  />
                  <h3 className="mt-5 text-h3 text-brand-forest">{item.heading}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-brand-ink/85">
                    {item.body}
                  </p>
                  {item.tag ? (
                    <p className="mt-4 inline-flex w-fit items-center gap-1.5 border-t border-brand-ink/15 pt-3 text-xs font-semibold text-brand-forest">
                      <Sparkles className="size-3.5 text-brand-amber" aria-hidden="true" />
                      {item.tag}
                    </p>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* 3. WORKSHOP PACKAGES FROM CMS (Olive) */}
      <Section tone="olive" id="goi-workshop" aria-labelledby="packages-heading">
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Eyebrow>Trải nghiệm thủ công</Eyebrow>
              <h2 id="packages-heading" className="mt-2">
                Gói workshop
              </h2>
              <p className="mt-3 max-w-prose text-base text-brand-ink/90">
                Ba lựa chọn linh hoạt cho cá nhân, cặp đôi hoặc nhóm bạn muốn tự tay trang trí chai
                thủy tinh và cắm hoa.
              </p>
            </div>
            <Link
              href="/workshop"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-forest no-underline hover:underline"
            >
              Xem lịch buổi & so sánh chi tiết
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {workshops.length === 0 ? (
            <div className="mt-8 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream p-8">
              <p className="font-semibold text-brand-forest">
                Hiện chưa có gói workshop nào đang mở bán.
              </p>
              <p className="mt-2 text-sm text-brand-ink/80">
                Vui lòng quay lại sau hoặc xem mục Liên hệ để cập nhật lịch mở lớp mới nhất.
              </p>
            </div>
          ) : (
            <Grid className="mt-10">
              {workshops.map((w) => (
                <WorkshopCard
                  key={w.id}
                  workshop={w}
                  sessions={sessionsMap[w.id] ?? []}
                  tone="on-olive"
                />
              ))}
            </Grid>
          )}

          <p className="mt-6 text-sm text-brand-ink/85">
            Giá dự kiến / người. Ưu đãi đổi chai được áp dụng một lần trên mỗi đơn đăng ký và xác
            nhận sau khi nhân viên kiểm tra chai thực tế.
          </p>
        </Container>
      </Section>

      {/* 4. BOTTLE EXCHANGE PROGRAM FEATURE BAND (Forest) */}
      <Section tone="forest" aria-labelledby="exchange-heading">
        <Container size="wide">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-6">
              <p className="eyebrow text-brand-olive">Chương trình sống xanh</p>
              <h2 id="exchange-heading" className="mt-3 text-brand-cream">
                Đổi chai cũ –{' '}
                <span className="font-editorial font-medium italic text-brand-olive">
                  Nhận ưu đãi mới.
                </span>
              </h2>
              <p className="mt-4 max-w-prose text-base leading-relaxed text-brand-cream/90">
                Mang những chiếc chai thủy tinh sạch, nguyên vẹn đến RE:GLASS. Bạn có thể đổi chai
                để nhận ưu đãi và dùng chai tại xưởng, hoặc giữ lại chính chiếc chai mang kỷ niệm
                của mình để sáng tạo.
              </p>

              {/* Compact transparent discount ladder */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {discountRules
                  .filter((r) => r.minBottles > 0)
                  .map((rule) => {
                    const isMax = rule.maxBottles == null
                    return (
                      <div
                        key={rule.minBottles}
                        className={[
                          'rounded-md border px-3.5 py-3',
                          isMax
                            ? 'border-brand-amber bg-brand-amber text-brand-ink'
                            : 'border-brand-cream/20 bg-brand-cream/5 text-brand-cream',
                        ].join(' ')}
                      >
                        <p
                          className={[
                            'text-xs font-semibold',
                            isMax ? 'text-brand-ink' : 'text-brand-olive',
                          ].join(' ')}
                        >
                          {isMax ? `Từ ${rule.minBottles} chai` : `${rule.minBottles} chai hợp lệ`}
                        </p>
                        <p className="mt-1 text-lg font-black tabular-nums">
                          −<Price amount={rule.discountAmount} />
                        </p>
                      </div>
                    )
                  })}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-brand-cream/75">
                Từ 5 chai trở lên đều giảm tối đa 25.000đ trên một lượt đăng ký (không nhân theo số
                chai và không đổi lấy tiền mặt). Ưu đãi chỉ được xác nhận sau khi nhân viên kiểm tra
                chai thực tế.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/doi-chai#may-tinh"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-cream px-6 text-sm font-bold text-brand-forest no-underline transition-colors hover:bg-brand-olive"
                >
                  Tính ưu đãi của bạn
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/doi-chai"
                  className="inline-flex min-h-12 items-center justify-center rounded-md border border-brand-cream/40 px-6 text-sm font-semibold text-brand-cream no-underline transition-colors hover:border-brand-cream hover:bg-brand-cream/10"
                >
                  Xem quy trình & tiêu chuẩn chai
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <EditorialImage
                media={doiChaiVisual}
                aspect="16/9"
                sizes="(min-width: 1024px) 50vw, 92vw"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* 5. FEATURED HANDMADE PRODUCTS (Cream — live CMS products or honest concept preview) */}
      <Section tone="cream" aria-labelledby="products-heading">
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Eyebrow>Thủ công từ chai tái sử dụng</Eyebrow>
              <h2 id="products-heading" className="mt-2">
                Sản phẩm làm sẵn
              </h2>
              <p className="mt-3 max-w-prose text-base text-brand-ink/85">
                Bán lẻ tại Studio &amp; Online — những mẫu bình hoa vẽ tay, bình kèm hoa khô nghệ
                thuật và set quà tặng từ chai thủy tinh tái sử dụng.
              </p>
            </div>
            <Link
              href="/san-pham"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-forest no-underline hover:underline"
            >
              Xem bộ sưu tập sản phẩm
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
              {products.slice(0, 6).map((product) => {
                const fallbackId =
                  PRODUCT_CATEGORY_FALLBACK_ASSETS[product.category] ?? 'products-vase-s'
                const media = resolveMedia(product.featuredImage, fallbackId, 'card')
                return (
                  <article
                    key={product.id}
                    className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-brand-ink/15 bg-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-forest/35 hover:shadow-[0_18px_36px_-20px_rgba(32,61,43,0.28)]"
                  >
                    <Link href={`/san-pham/${product.slug}`} className="block">
                      <EditorialImage
                        media={media}
                        aspect="4/5"
                        hoverZoom
                        sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 92vw"
                        className="rounded-none [&>div]:rounded-none"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-semibold text-muted-foreground">
                        {CATEGORY_LABELS[product.category] ?? product.category}
                      </p>
                      <h3 className="mt-1.5 text-lg font-bold text-brand-forest">
                        <Link
                          href={`/san-pham/${product.slug}`}
                          className="text-brand-forest no-underline hover:underline"
                        >
                          {product.name}
                        </Link>
                      </h3>
                      {product.summary ? (
                        <p className="mt-2 text-sm leading-relaxed text-brand-ink/80">
                          {product.summary}
                        </p>
                      ) : null}
                      <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-brand-ink/12 pt-4">
                        <span className="text-xl font-black text-brand-forest">
                          <Price amount={product.price} />
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {product.inventory > 0 ? 'Studio & Online' : 'Liên hệ đặt làm'}
                        </span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
              {PRODUCT_PREVIEW_CONCEPTS.map((concept) => (
                <article
                  key={concept.assetId}
                  className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-brand-ink/15 bg-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-forest/35 hover:shadow-[0_18px_36px_-20px_rgba(32,61,43,0.28)]"
                >
                  <EditorialImage
                    media={resolveMedia(null, concept.assetId)}
                    aspect="4/5"
                    hoverZoom
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 92vw"
                    className="rounded-none [&>div]:rounded-none"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold text-muted-foreground">
                      {concept.category}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-brand-forest">{concept.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-brand-ink/80">{concept.note}</p>
                    <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-brand-ink/12 pt-4">
                      <span className="text-xl font-black text-brand-forest">
                        <Price amount={concept.price} />
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        Studio &amp; Online
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* 6. WORKSHOP PROCESS & SUSTAINABILITY MESSAGE */}
      <Section tone="olive" aria-labelledby="process-heading">
        <Container>
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Eyebrow>Trải nghiệm tại xưởng</Eyebrow>
              <h2 id="process-heading" className="mt-3">
                Bốn bước từ chiếc chai cũ đến góc hoa của bạn
              </h2>
              <p className="mt-4 max-w-prose text-base text-brand-ink/90">
                Không cần khẩu hiệu xa vời — sống xanh bắt đầu từ việc giữ lại một vật dụng bền đẹp
                như thủy tinh và dành thời gian tự tay trao cho nó một công năng mới.
              </p>
              <div className="mt-7">
                <EditorialImage
                  media={studioTableVisual}
                  aspect="3/2"
                  sizes="(min-width: 1024px) 40vw, 92vw"
                  caption="Minh họa ý tưởng không gian bàn workshop sáng tạo thủ công."
                />
              </div>
            </div>

            <ol className="space-y-4 lg:col-span-7">
              {PROCESS_STEPS.map((s) => (
                <li
                  key={s.num}
                  className="flex gap-5 rounded-[var(--radius-card)] border border-brand-forest/15 bg-brand-cream p-6"
                >
                  <span className="text-2xl font-black text-brand-forest/40 tabular-nums">
                    {s.num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-brand-forest">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-brand-ink/85">{s.desc}</p>
                  </div>
                </li>
              ))}
              <li className="flex items-start gap-3 rounded-[var(--radius-card)] bg-brand-forest px-6 py-5 text-sm text-brand-cream">
                <Recycle className="mt-0.5 size-5 shrink-0 text-brand-olive" aria-hidden="true" />
                <div>
                  <p className="font-bold text-brand-cream">Cam kết minh bạch từ RE:GLASS</p>
                  <p className="mt-1 leading-relaxed text-brand-cream/85">
                    Chúng tôi chỉ tiếp nhận chai thủy tinh nguyên vẹn, không nứt vỡ để đảm bảo an
                    toàn cho người tham gia và nhân viên kiểm tra.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-cream/70 px-6 py-4 text-sm text-brand-ink">
                <CheckCircle2
                  className="mt-0.5 size-5 shrink-0 text-brand-forest"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  Phù hợp cho học sinh, sinh viên, nhóm bạn cuối tuần hoặc những ai muốn tìm một
                  hoạt động thủ công thư giãn và ý nghĩa.
                </p>
              </li>
            </ol>
          </div>
        </Container>
      </Section>

      {/* 7. FAQ */}
      <FaqSection
        id="faq"
        eyebrow="Hỏi đáp nhanh"
        heading="Những câu hỏi phổ biến"
        description="Thông tin ngắn gọn giúp bạn chuẩn bị trước khi đăng ký workshop hoặc mang chai đến đổi ưu đãi."
        items={HOME_FAQS}
        tone="cream"
      />

      {/* 8. CLOSING EDITORIAL CTA */}
      <CtaBanner />
    </>
  )
}
