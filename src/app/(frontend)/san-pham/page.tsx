import { ArrowRight, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage } from '@/components/editorial/EditorialImage'
import { Container, Eyebrow, Price, Section } from '@/components/layout/primitives'
import {
  ProductCatalogClient,
  type CatalogProductItem,
} from '@/components/products/ProductCatalogClient'
import { Button } from '@/components/ui/button'
import { getActiveProducts } from '@/lib/cms'
import { IMAGE_ASSETS, PRODUCT_CATEGORY_FALLBACK_ASSETS, resolveMedia } from '@/lib/media'

export const revalidate = 120

export const metadata: Metadata = {
  title: 'Sản phẩm thủ công từ chai thủy tinh tái chế',
  description:
    'Bộ sưu tập bình hoa thủ công, bình kèm hoa và set quà tặng từ chai thủy tinh tái sử dụng của RE:GLASS.',
  alternates: { canonical: '/san-pham' },
  openGraph: {
    title: 'Sản phẩm thủ công RE:GLASS',
    description: 'Bình hoa từ chai thủy tinh tái sử dụng — tinh giản, bền vững và độc bản.',
    images: [{ url: IMAGE_ASSETS['og-default'].src, width: 1200, height: 630 }],
  },
}

const CONCEPT_SHOWCASE = [
  {
    title: 'Bình hoa vẽ tay thủ công (không kèm hoa)',
    category: 'Bình hoa từ chai tái chế',
    price: 69_000,
    description:
      'Bình hoa từ chai thủy tinh tái sử dụng được vẽ tay thủ công với tông màu lì dịu mắt (không kèm hoa).',
    assetId: 'products-vase-s' as const,
  },
  {
    title: 'Bình hoa tái chế kèm hoa khô nghệ thuật',
    category: 'Bình kèm hoa',
    price: 109_000,
    description:
      'Bình hoa làm từ chai thủy tinh tái chế phối sẵn hoa khô nghệ thuật bền màu, sẵn sàng trưng bày tại bàn học hoặc góc làm việc.',
    assetId: 'products-vase-olive' as const,
  },
  {
    title: 'Set quà bình hoa tái chế & đèn LED (hộp mica)',
    category: 'Set quà tặng',
    price: 149_000,
    description:
      'Set quà tặng hoàn chỉnh gồm bình hoa tái chế thủ công kết hợp đèn LED ấm áp, đóng gói tinh tế trong hộp mica.',
    assetId: 'products-gift-set' as const,
  },
]

export default async function ProductsPage() {
  const cmsProducts = await getActiveProducts()

  const items: CatalogProductItem[] = cmsProducts.map((p) => {
    const fallbackId = PRODUCT_CATEGORY_FALLBACK_ASSETS[p.category] ?? 'products-vase-s'
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      summary: p.summary,
      price: p.price,
      category: p.category,
      inventory: p.inventory,
      media: resolveMedia(p.featuredImage, fallbackId, 'card'),
    }
  })

  return (
    <>
      <Section tone="cream" className="pb-12">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Cửa hàng thủ công RE:GLASS</Eyebrow>
            <h1 className="mt-3">
              Bình hoa thủ công từ{' '}
              <span className="font-editorial font-medium italic">chai tái sử dụng</span>
            </h1>
            <p className="mt-4 text-lead text-brand-ink/85">
              Mỗi chiếc bình được hoàn thiện từ một chiếc chai thủy tinh đã qua sử dụng, mang đường
              nét và sắc độ riêng biệt — không sản xuất hàng loạt.
            </p>
          </div>

          {items.length > 0 ? (
            <div className="mt-10">
              <ProductCatalogClient products={items} />
              <p className="mt-8 rounded-md border border-brand-ink/15 bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                Lưu ý: Sản phẩm làm sẵn hiện chỉ bán lẻ trực tiếp tại Studio RE:GLASS (không bán
                online). Bạn có thể ghé xưởng xem mẫu trực tiếp hoặc liên hệ trước để được tư vấn.
              </p>
            </div>
          ) : (
            <div className="mt-10 space-y-10">
              <div className="flex items-start gap-3.5 rounded-[var(--radius-card)] border border-brand-forest/20 bg-brand-olive/45 p-5 text-sm text-brand-ink">
                <Sparkles className="mt-0.5 size-5 shrink-0 text-brand-forest" aria-hidden="true" />
                <div>
                  <p className="font-bold text-brand-forest">
                    Danh mục sản phẩm làm sẵn đang được hoàn thiện giá và quy cách mở bán
                  </p>
                  <p className="mt-1 leading-relaxed text-brand-ink/85">
                    Hiện chưa có sản phẩm bán lẻ nào được bật trạng thái “Đang bán” trong hệ thống
                    CMS (giá và tồn kho chính thức chờ chủ dự án xác nhận). Phía dưới là 4 mẫu thiết
                    kế minh họa ý tưởng; khi quản trị viên mở bán trong CMS, sản phẩm sẽ tự động
                    hiển thị với bộ lọc đầy đủ tại đây.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
                {CONCEPT_SHOWCASE.map((item) => (
                  <article
                    key={item.assetId}
                    className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-brand-ink/15 bg-card"
                  >
                    <EditorialImage
                      media={resolveMedia(null, item.assetId)}
                      aspect="4/5"
                      sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 92vw"
                      className="rounded-none [&>div]:rounded-none"
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-semibold text-muted-foreground">{item.category}</p>
                      <h2 className="mt-1.5 text-lg font-bold text-brand-forest">{item.title}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-brand-ink/80">
                        {item.description}
                      </p>
                      <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-brand-ink/12 pt-4">
                        <span className="text-xl font-black text-brand-forest">
                          <Price amount={item.price} />
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          Bán tại Studio
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-brand-ink/15 pt-8">
                <Button asChild size="lg">
                  <Link href="/workshop">
                    Tự tay làm bình tại workshop
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/lien-he">Liên hệ đặt làm theo yêu cầu</Link>
                </Button>
              </div>
            </div>
          )}
        </Container>
      </Section>

      <CtaBanner
        eyebrow="Muốn tự tay tạo nên chiếc bình của riêng mình?"
        heading="Thử một buổi workshop"
        accentPhrase="cuối tuần này."
        description="Từ 79.000đ/người với đầy đủ chai sạch, sơn màu, hoa theo mùa và hướng dẫn trực tiếp."
        primaryCta={{ label: 'Xem các gói workshop', href: '/workshop' }}
        secondaryCta={{ label: 'Đổi chai nhận ưu đãi', href: '/doi-chai' }}
      />
    </>
  )
}
