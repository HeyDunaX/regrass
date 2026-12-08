import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage } from '@/components/editorial/EditorialImage'
import { RichText } from '@/components/editorial/RichText'
import { Container, Eyebrow, Price, Section } from '@/components/layout/primitives'
import { PRODUCT_CATEGORY_LABEL } from '@/components/products/ProductCatalogClient'
import { Button } from '@/components/ui/button'
import { getActiveProducts, getProductBySlug } from '@/lib/cms'
import { IMAGE_ASSETS, PRODUCT_CATEGORY_FALLBACK_ASSETS, resolveMedia } from '@/lib/media'

export const revalidate = 180

export async function generateStaticParams() {
  const products = await getActiveProducts()
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Không tìm thấy sản phẩm' }

  const title = product.seo?.metaTitle || product.name
  const description =
    product.seo?.metaDescription ||
    product.summary ||
    `${product.name} — sản phẩm thủ công từ chai thủy tinh tái sử dụng của RE:GLASS.`

  return {
    title,
    description,
    alternates: { canonical: `/san-pham/${product.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
    },
  }
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const fallbackId = PRODUCT_CATEGORY_FALLBACK_ASSETS[product.category] ?? 'products-vase-s'
  const mainMedia = resolveMedia(product.featuredImage, fallbackId, 'card')

  return (
    <>
      <Section tone="cream" className="pt-8 pb-16">
        <Container>
          <nav aria-label="Đường dẫn" className="mb-8">
            <Link
              href="/san-pham"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-forest no-underline hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Quay lại bộ sưu tập sản phẩm
            </Link>
          </nav>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <EditorialImage
                media={mainMedia}
                aspect="4/5"
                priority
                sizes="(min-width: 1024px) 440px, 92vw"
              />
            </div>

            <div className="min-w-0 lg:col-span-7">
              <Eyebrow>{PRODUCT_CATEGORY_LABEL[product.category]}</Eyebrow>
              <h1 className="mt-3">{product.name}</h1>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-brand-ink/15 py-4">
                <p className="text-3xl font-black text-brand-forest sm:text-4xl">
                  <Price amount={product.price} />
                </p>
                <span
                  className={[
                    'rounded-sm px-3 py-1 text-xs font-bold',
                    product.inventory > 0
                      ? 'bg-brand-olive text-brand-forest'
                      : 'bg-brand-ink/10 text-brand-ink',
                  ].join(' ')}
                >
                  {product.inventory > 0
                    ? 'Có sẵn — Bán trực tiếp tại Studio'
                    : 'Tạm hết — nhận liên hệ đặt làm'}
                </span>
              </div>

              {product.summary ? (
                <p className="mt-5 max-w-prose text-lead text-brand-ink/90">{product.summary}</p>
              ) : null}

              <RichText
                content={product.description}
                className="mt-5 max-w-prose text-brand-ink/85"
              />

              <div className="mt-7 space-y-2.5 rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-5 text-sm text-brand-ink/90">
                <p className="font-bold text-brand-forest">Đặc điểm &amp; hướng dẫn bảo quản</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-brand-forest"
                      aria-hidden="true"
                    />
                    <span>Làm thủ công từ chai thủy tinh nguyên vẹn đã qua làm sạch.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-brand-forest"
                      aria-hidden="true"
                    />
                    <span>
                      Lau nhẹ mặt ngoài bằng khăn ẩm mềm; tránh chà nhám trực tiếp lên lớp sơn tay.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-md bg-brand-olive/45 p-4 text-sm text-brand-ink">
                <Info className="mt-0.5 size-5 shrink-0 text-brand-forest" aria-hidden="true" />
                <p className="leading-relaxed">
                  <strong>Lưu ý mua hàng:</strong> Sản phẩm làm sẵn hiện chỉ bán lẻ trực tiếp tại
                  Studio RE:GLASS (không bán online). Bạn có thể ghé xưởng tại 80 Đường Nguyễn Gia
                  Trí để chọn mẫu trực tiếp, hoặc đăng ký workshop để tự tay sáng tạo bình hoa
                  riêng.
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/lien-he">
                    Liên hệ đặt sản phẩm
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/workshop">Đăng ký workshop tự làm</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <CtaBanner />
    </>
  )
}
