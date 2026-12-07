'use client'

import { ArrowRight, Filter, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import { EditorialImage } from '@/components/editorial/EditorialImage'
import { Price } from '@/components/layout/primitives'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { ResolvedMedia } from '@/lib/media'

export type CatalogProductItem = {
  id: number
  name: string
  slug: string
  summary?: string | null
  price: number
  category: 'vase' | 'vase-with-flowers' | 'gift-set' | 'accessory'
  inventory: number
  media: ResolvedMedia
}

const CATEGORIES: { value: 'all' | CatalogProductItem['category']; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'vase', label: 'Bình hoa tái chế' },
  { value: 'vase-with-flowers', label: 'Bình kèm hoa' },
  { value: 'gift-set', label: 'Set quà tặng' },
  { value: 'accessory', label: 'Phụ kiện' },
]

export const PRODUCT_CATEGORY_LABEL: Record<CatalogProductItem['category'], string> = {
  vase: 'Bình hoa từ chai tái chế',
  'vase-with-flowers': 'Bình kèm hoa',
  'gift-set': 'Set quà tặng',
  accessory: 'Phụ kiện',
}

export function ProductCatalogClient({ products }: { products: CatalogProductItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | CatalogProductItem['category']>(
    'all',
  )
  const [drawerOpen, setDrawerOpen] = useState(false)

  const filtered = useMemo(
    () =>
      selectedCategory === 'all'
        ? products
        : products.filter((p) => p.category === selectedCategory),
    [products, selectedCategory],
  )

  const activeCategoryLabel =
    CATEGORIES.find((c) => c.value === selectedCategory)?.label ?? 'Tất cả'

  return (
    <div>
      {/* Filter bar — toolbar on md+, drawer trigger on mobile */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-brand-ink/15 py-4">
        {/* Desktop category filters */}
        <div
          role="group"
          aria-label="Lọc sản phẩm theo danh mục"
          className="hidden flex-wrap items-center gap-2 md:flex"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.value
            return (
              <button
                key={cat.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.value)}
                className={[
                  'inline-flex min-h-11 items-center rounded-md px-4 text-sm font-semibold transition-colors',
                  active
                    ? 'bg-brand-forest text-brand-cream'
                    : 'border border-brand-ink/20 bg-card text-brand-ink hover:border-brand-forest hover:text-brand-forest',
                ].join(' ')}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Mobile filter drawer */}
        <div className="flex items-center gap-2 md:hidden">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="border-brand-forest/30">
                <Filter className="size-4" aria-hidden="true" />
                Bộ lọc{selectedCategory !== 'all' ? `: ${activeCategoryLabel}` : ''}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-xl bg-brand-cream px-6 pb-8">
              <SheetHeader className="px-0 text-left">
                <SheetTitle className="text-brand-forest">Lọc theo danh mục</SheetTitle>
                <SheetDescription>Chọn dòng sản phẩm bạn muốn xem</SheetDescription>
              </SheetHeader>
              <div className="mt-4 flex flex-col gap-2">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.value
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedCategory(cat.value)
                        setDrawerOpen(false)
                      }}
                      className={[
                        'flex min-h-12 items-center justify-between rounded-md px-4 text-left text-base font-semibold transition-colors',
                        active
                          ? 'bg-brand-forest text-brand-cream'
                          : 'border border-brand-ink/15 bg-card text-brand-ink',
                      ].join(' ')}
                    >
                      <span>{cat.label}</span>
                    </button>
                  )
                })}
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span aria-live="polite">
            Hiển thị <strong className="text-brand-forest">{filtered.length}</strong> sản phẩm
          </span>
          {selectedCategory !== 'all' ? (
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-forest underline underline-offset-4"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Xóa bộ lọc
            </button>
          ) : null}
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-[var(--radius-card)] border border-brand-ink/15 bg-card p-8 text-center">
          <p className="text-lg font-bold text-brand-forest">
            Chưa có sản phẩm nào trong danh mục “{activeCategoryLabel}”.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Bạn có thể xem toàn bộ sản phẩm khác hoặc xóa bộ lọc đang chọn.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-5"
            onClick={() => setSelectedCategory('all')}
          >
            Xem tất cả sản phẩm
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
          {filtered.map((product) => (
            <article
              key={product.id}
              className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-brand-ink/15 bg-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-forest/35 hover:shadow-[0_18px_36px_-20px_rgba(32,61,43,0.28)]"
            >
              <Link href={`/san-pham/${product.slug}`} className="block">
                <EditorialImage
                  media={product.media}
                  aspect="4/5"
                  hoverZoom
                  sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 92vw"
                  className="rounded-none [&>div]:rounded-none"
                />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold text-muted-foreground">
                  {PRODUCT_CATEGORY_LABEL[product.category]}
                </p>
                <h2 className="mt-1.5 text-lg font-bold text-brand-forest">
                  <Link
                    href={`/san-pham/${product.slug}`}
                    className="text-brand-forest no-underline hover:underline"
                  >
                    {product.name}
                  </Link>
                </h2>
                {product.summary ? (
                  <p className="mt-2 text-sm leading-relaxed text-brand-ink/80">
                    {product.summary}
                  </p>
                ) : null}
                <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-brand-ink/10 pt-4">
                  <span className="text-xl font-black text-brand-forest">
                    <Price amount={product.price} />
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {product.inventory > 0 ? 'Studio & Online' : 'Liên hệ đặt làm'}
                  </span>
                </div>
                <Link
                  href={`/san-pham/${product.slug}`}
                  className="mt-4 inline-flex min-h-11 items-center justify-between rounded-md border border-brand-forest/25 px-3.5 text-xs font-bold text-brand-forest no-underline transition-colors hover:bg-brand-forest hover:text-brand-cream"
                >
                  <span>Xem chi tiết</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
