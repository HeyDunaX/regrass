import { ArrowRight, CheckCircle2, Leaf, Recycle, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage } from '@/components/editorial/EditorialImage'
import { FaqSection } from '@/components/editorial/FaqSection'
import { RichText } from '@/components/editorial/RichText'
import { Container, Eyebrow, Section } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import { getPublishedPageBySlug } from '@/lib/cms'
import { IMAGE_ASSETS, resolveMedia } from '@/lib/media'

export const revalidate = 600

export const metadata: Metadata = {
  title: 'Giới thiệu RE:GLASS',
  description:
    'Câu chuyện thương hiệu RE:GLASS — tái chế thủy tinh, kiến tạo giá trị xanh thông qua workshop trang trí chai thủy tinh và cắm hoa thủ công.',
  alternates: { canonical: '/gioi-thieu' },
  openGraph: {
    title: 'Về RE:GLASS — Tái chế thủy tinh, kiến tạo giá trị xanh',
    description:
      'RECYCLE • RECREATE • RECONNECT — trao cho những chiếc chai thủy tinh cũ một vòng đời mới.',
    images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
  },
}

const PILLARS = [
  {
    num: '01',
    keyword: 'RECYCLE',
    title: 'Giữ lại giá trị của thủy tinh',
    body: 'Thủy tinh là vật liệu bền vững, trong trẻo và có thể đồng hành rất lâu nếu không bị bỏ đi sau một lần dùng. RE:GLASS tiếp nhận những chiếc chai nguyên vẹn, sạch sẽ để kéo dài vòng đời của chúng theo cách thiết thực và an toàn.',
    icon: Recycle,
  },
  {
    num: '02',
    keyword: 'RECREATE',
    title: 'Sáng tạo bằng đôi tay',
    body: 'Thay vì chỉ thu gom thụ động, mỗi buổi workshop mời bạn chạm vào màu sơn, sợi dây đay và những nhành hoa theo mùa. Một chiếc chai quen thuộc trở thành bình hoa độc bản mang dấu ấn cá nhân của chính người làm.',
    icon: Sparkles,
  },
  {
    num: '03',
    keyword: 'RECONNECT',
    title: 'Kết nối chậm rãi cùng thiên nhiên và bạn bè',
    body: 'Workshop RE:GLASS dành cho học sinh, sinh viên, người trẻ và các nhóm bạn muốn tìm một khoảng thời gian rời màn hình, trò chuyện nhẹ nhàng và cùng mang về một góc xanh nhỏ cho không gian sống.',
    icon: Leaf,
  },
]

const PRINCIPLES = [
  'Không phóng đại con số tác động môi trường khi chưa có dữ liệu đo lường thực tế.',
  'Đặt an toàn lên hàng đầu: chỉ tiếp nhận chai thủy tinh nguyên vẹn, không nứt vỡ, được nhân viên kiểm tra trực tiếp.',
  'Minh bạch về giá dự kiến, mức ưu đãi tối đa 25.000đ/đơn và phân biệt rõ ảnh minh họa ý tưởng với ảnh hoạt động thực tế.',
]

export default async function AboutPage() {
  const cmsPage = await getPublishedPageBySlug('gioi-thieu')
  const heroMedia = resolveMedia(cmsPage?.hero?.media, 'about-hero-material', 'hero')
  const studioMedia = resolveMedia(null, 'about-craft-studio')

  return (
    <>
      {/* Hero */}
      <Section tone="forest" className="py-14 sm:py-20" aria-labelledby="about-h1">
        <Container size="wide">
          <div className="max-w-3xl">
            <p className="eyebrow text-brand-olive">{cmsPage?.hero?.eyebrow || 'Về RE:GLASS'}</p>
            <h1 id="about-h1" className="mt-3 text-display font-black text-brand-cream">
              {cmsPage?.hero?.heading || (
                <>
                  Tái chế thủy tinh –{' '}
                  <span className="font-editorial font-medium italic text-brand-olive">
                    Kiến tạo giá trị xanh.
                  </span>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-prose text-lead text-brand-cream/90">
              {cmsPage?.hero?.lead ||
                'RE:GLASS ra đời từ một câu hỏi giản dị: điều gì xảy ra nếu mỗi chiếc chai thủy tinh cũ không bị bỏ quên mà trở thành một bình hoa nhỏ ngay trên bàn học, bàn làm việc của bạn?'}
            </p>
          </div>

          <div className="mt-10">
            <EditorialImage
              media={heroMedia}
              aspect="16/9"
              priority
              sizes="(min-width: 1440px) 1312px, 94vw"
              caption="Ánh sáng tự nhiên xuyên qua các chai thủy tinh màu xanh rêu, hổ phách và trong suốt — hình minh họa ý tưởng chất liệu RE:GLASS."
            />
          </div>
        </Container>
      </Section>

      {/* Three Pillars */}
      <Section tone="cream" aria-labelledby="pillars-heading">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>RECYCLE • RECREATE • RECONNECT</Eyebrow>
            <h2 id="pillars-heading" className="mt-3">
              Ba giá trị định hình RE:GLASS
            </h2>
          </div>

          <div className="mt-10 space-y-6">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <article
                  key={pillar.num}
                  className="grid grid-cols-1 gap-6 border-t border-brand-ink/15 pt-8 md:grid-cols-12"
                >
                  <div className="flex items-center gap-3 md:col-span-3 md:items-start">
                    <span className="text-3xl font-black text-brand-forest/35 tabular-nums">
                      {pillar.num}
                    </span>
                    <div>
                      <p className="eyebrow text-brand-forest">{pillar.keyword}</p>
                      <Icon className="mt-2 size-5 text-brand-amber" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="md:col-span-9">
                    <h3 className="text-h2 text-brand-forest">{pillar.title}</h3>
                    <p className="mt-3 max-w-prose text-base leading-relaxed text-brand-ink/85">
                      {pillar.body}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </Container>
      </Section>

      {/* Craft studio & Honesty commitment */}
      <Section tone="olive" aria-labelledby="craft-heading">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <EditorialImage
                media={studioMedia}
                aspect="4/5"
                sizes="(min-width: 1024px) 440px, 92vw"
                caption="Hình minh họa ý tưởng góc xưởng sáng tạo thủ công RE:GLASS."
              />
            </div>

            <div className="lg:col-span-7">
              <Eyebrow>Triết lý làm nghề</Eyebrow>
              <h2 id="craft-heading" className="mt-3">
                Bền vững bắt đầu từ sự trung thực và tỉ mỉ
              </h2>
              <p className="mt-4 max-w-prose text-base leading-relaxed text-brand-ink/90">
                Chúng tôi tin rằng một dự án xanh bền lâu không cần những khẩu hiệu ồn ào. Thay vào
                đó, RE:GLASS chú trọng trải nghiệm thực tế trên từng chiếc chai: làm sạch cẩn thận,
                chọn chất liệu sơn hài hòa, hướng dẫn gần gũi và khuyến khích thói quen tái sử dụng
                qua chương trình Đổi chai nhận ưu đãi.
              </p>

              <ul className="mt-6 space-y-3 rounded-[var(--radius-card)] border border-brand-forest/15 bg-brand-cream p-6 text-sm text-brand-ink">
                {PRINCIPLES.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-brand-forest"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col flex-wrap gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/workshop">
                    Khám phá các gói workshop
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-brand-forest bg-brand-cream"
                >
                  <Link href="/doi-chai">Tìm hiểu chương trình đổi chai</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Optional CMS-managed blocks if editor adds content to the 'gioi-thieu' Page document */}
      {cmsPage?.layout?.length
        ? cmsPage.layout.map((block, idx) => {
            if (block.blockType === 'richText') {
              return (
                <Section key={block.id ?? idx} tone="cream">
                  <Container size="prose">
                    {block.eyebrow ? <Eyebrow>{block.eyebrow}</Eyebrow> : null}
                    {block.heading ? <h2 className="mt-2">{block.heading}</h2> : null}
                    <RichText content={block.content} className="mt-5" />
                  </Container>
                </Section>
              )
            }
            if (block.blockType === 'faq' && block.items?.length) {
              return (
                <FaqSection
                  key={block.id ?? idx}
                  id={`about-faq-${idx}`}
                  heading={block.heading || 'Câu hỏi thường gặp'}
                  items={block.items}
                />
              )
            }
            return null
          })
        : null}

      <CtaBanner />
    </>
  )
}
