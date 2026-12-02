import { ArrowRight, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { CtaBanner } from '@/components/editorial/CtaBanner'
import { EditorialImage } from '@/components/editorial/EditorialImage'
import { Container, Eyebrow, Section } from '@/components/layout/primitives'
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
    title: 'Bình hoa dáng nhỏ sơn lì',
    category: 'Bình hoa từ chai tái chế',
    description:
      'Chai thủy tinh trong tái sử dụng sơn nhúng đáy màu kem và xanh rêu dịu, phù hợp cắm một cành cúc trắng trên bàn học.',
    assetId: 'products-vase-s' as const,
  },
  {
    title: 'Bình thủy tinh hổ phách tối giản',
    category: 'Bình hoa từ chai tái chế',
    description:
      'Giữ nguyên sắc kính hổ phách nguyên bản của chai tái chế, nhấn viền sơn kem và dây đay tự nhiên, đẹp nhất khi cắm cỏ lau khô.',
    assetId: 'products-vase-amber' as const,
  },
  {
    title: 'Bình sơn khoáng họa tiết lá',
    category: 'Bình kèm hoa',
    description:
      'Bề mặt sơn khoáng xanh olive lì vẽ tay từng nét lá rừng sâu, kết hợp cùng hoa cúc họa mi và lá khuynh diệp theo mùa.',
    assetId: 'products-vase-olive' as const,
  },
  {
    title: 'Set quà tặng giấy kraft thủ công',
    category: 'Set quà tặng',
    description:
      'Cặp bình nhỏ xanh rừng và thủy tinh hổ phách đặt trong hộp giấy kraft có nơ linen cùng bó hoa khô nhỏ.',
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
                Lưu ý: Hiện website chưa tích hợp thanh toán trực tuyến tự động. Vui lòng xem chi
                tiết từng sản phẩm và liên hệ trực tiếp với RE:GLASS để xác nhận đặt mua.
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

              <div className="grid grid-cols-1 gap-8 xs:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0">
                {CONCEPT_SHOWCASE.map((item) => (
                  <article key={item.assetId} className="flex flex-col">
                    <EditorialImage
                      media={resolveMedia(null, item.assetId)}
                      aspect="4/5"
                      sizes="(min-width: 1024px) 24vw, (min-width: 480px) 46vw, 92vw"
                    />
                    <p className="mt-3 text-xs font-semibold text-muted-foreground">
                      {item.category} · Minh họa ý tưởng
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-brand-forest">{item.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-brand-ink/80">
                      {item.description}
                    </p>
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
