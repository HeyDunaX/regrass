/**
 * Central registry of RE:GLASS customer-facing visual assets, synchronized with
 * docs/IMAGE_MANIFEST.md. Resolves CMS Media uploads first and falls back to
 * local optimized manifest assets under public/images/<asset-id>/.
 *
 * No external URLs, no stock photos, no hotlinks.
 */

export type AssetId =
  | 'home-hero-bottles-bouquet'
  | 'home-hero-bottles-bouquet-m'
  | 'home-story-collect'
  | 'home-story-decorate'
  | 'home-story-arrange'
  | 'workshop-card-basic'
  | 'workshop-card-flower'
  | 'workshop-card-premium'
  | 'workshop-scene-table'
  | 'doi-chai-hero'
  | 'doi-chai-hero-m'
  | 'doi-chai-step-1-prepare'
  | 'doi-chai-step-3-inspection'
  | 'doi-chai-step-5-take-home'
  | 'products-vase-s'
  | 'products-vase-amber'
  | 'products-vase-olive'
  | 'products-gift-set'
  | 'about-hero-material'
  | 'about-craft-studio'
  | 'og-default'

export type ImageAssetMeta = {
  id: AssetId
  src: string
  width: number
  height: number
  alt: string
  isIllustrative: boolean
}

export const IMAGE_ASSETS: Record<AssetId, ImageAssetMeta> = {
  'home-hero-bottles-bouquet': {
    id: 'home-hero-bottles-bouquet',
    src: '/images/home-hero-bottles-bouquet/home-hero-bottles-bouquet.webp',
    width: 1376,
    height: 768,
    alt: 'Ba bình hoa làm từ chai thủy tinh tái sử dụng, sơn tay tông xanh và kem, cắm hoa theo mùa.',
    isIllustrative: true,
  },
  'home-hero-bottles-bouquet-m': {
    id: 'home-hero-bottles-bouquet-m',
    src: '/images/home-hero-bottles-bouquet-m/home-hero-bottles-bouquet-m.webp',
    width: 896,
    height: 1120,
    alt: 'Ba bình hoa làm từ chai thủy tinh tái sử dụng, sơn tay tông xanh và kem, cắm hoa theo mùa.',
    isIllustrative: true,
  },
  'home-story-collect': {
    id: 'home-story-collect',
    src: '/images/home-story-collect/home-story-collect.webp',
    width: 1024,
    height: 1024,
    alt: 'Thùng gỗ chứa chai thủy tinh rỗng đã rửa sạch, nhiều màu nguyên vẹn.',
    isIllustrative: true,
  },
  'home-story-decorate': {
    id: 'home-story-decorate',
    src: '/images/home-story-decorate/home-story-decorate.webp',
    width: 1024,
    height: 1024,
    alt: 'Đôi tay đang sơn trang trí một chai thủy tinh bằng cọ nhỏ trên bàn gỗ sáng.',
    isIllustrative: true,
  },
  'home-story-arrange': {
    id: 'home-story-arrange',
    src: '/images/home-story-arrange/home-story-arrange.webp',
    width: 1024,
    height: 1024,
    alt: 'Cắm hoa tươi theo mùa vào bình làm từ chai thủy tinh đã trang trí.',
    isIllustrative: true,
  },
  'workshop-card-basic': {
    id: 'workshop-card-basic',
    src: '/images/workshop-card-basic/workshop-card-basic.webp',
    width: 896,
    height: 1120,
    alt: 'Chai thủy tinh sơn màu cùng cọ vẽ và hũ sơn — minh họa gói Basic.',
    isIllustrative: true,
  },
  'workshop-card-flower': {
    id: 'workshop-card-flower',
    src: '/images/workshop-card-flower/workshop-card-flower.webp',
    width: 896,
    height: 1120,
    alt: 'Bình chai thủy tinh đã trang trí cắm hoa tươi theo mùa — minh họa gói Flower.',
    isIllustrative: true,
  },
  'workshop-card-premium': {
    id: 'workshop-card-premium',
    src: '/images/workshop-card-premium/workshop-card-premium.webp',
    width: 896,
    height: 1120,
    alt: 'Bình hoa khô từ chai tái sử dụng đặt cạnh hộp quà giấy kraft — minh họa gói Premium.',
    isIllustrative: true,
  },
  'workshop-scene-table': {
    id: 'workshop-scene-table',
    src: '/images/workshop-scene-table/workshop-scene-table.webp',
    width: 1200,
    height: 800,
    alt: 'Minh họa bàn workshop sáng tạo với chai thủy tinh, hoa tươi và dụng cụ trang trí thủ công.',
    isIllustrative: true,
  },
  'doi-chai-hero': {
    id: 'doi-chai-hero',
    src: '/images/doi-chai-hero/doi-chai-hero.webp',
    width: 1376,
    height: 768,
    alt: 'Chai thủy tinh nguyên vẹn đã rửa sạch bên cạnh bình hoa làm từ chai tái sử dụng.',
    isIllustrative: true,
  },
  'doi-chai-hero-m': {
    id: 'doi-chai-hero-m',
    src: '/images/doi-chai-hero-m/doi-chai-hero-m.webp',
    width: 896,
    height: 1120,
    alt: 'Chai thủy tinh nguyên vẹn đã rửa sạch bên cạnh bình hoa làm từ chai tái sử dụng.',
    isIllustrative: true,
  },
  'doi-chai-step-1-prepare': {
    id: 'doi-chai-step-1-prepare',
    src: '/images/doi-chai-step-1-prepare/doi-chai-step-1-prepare.webp',
    width: 1024,
    height: 1024,
    alt: 'Chai thủy tinh đã rửa sạch úp ngược trên giá gỗ để ráo nước.',
    isIllustrative: true,
  },
  'doi-chai-step-3-inspection': {
    id: 'doi-chai-step-3-inspection',
    src: '/images/doi-chai-step-3-inspection/doi-chai-step-3-inspection.webp',
    width: 1024,
    height: 1024,
    alt: 'Nhân viên soi chai thủy tinh dưới ánh sáng tự nhiên để kiểm tra độ nguyên vẹn.',
    isIllustrative: true,
  },
  'doi-chai-step-5-take-home': {
    id: 'doi-chai-step-5-take-home',
    src: '/images/doi-chai-step-5-take-home/doi-chai-step-5-take-home.webp',
    width: 1024,
    height: 1024,
    alt: 'Bình hoa thành phẩm từ chai tái sử dụng được gói giấy kraft buộc dây đay để mang về.',
    isIllustrative: true,
  },
  'products-vase-s': {
    id: 'products-vase-s',
    src: '/images/products-vase-s/products-vase-s.webp',
    width: 896,
    height: 1120,
    alt: 'Bình hoa nhỏ từ chai thủy tinh tái sử dụng cắm một cành cúc trắng.',
    isIllustrative: true,
  },
  'products-vase-amber': {
    id: 'products-vase-amber',
    src: '/images/products-vase-amber/products-vase-amber.webp',
    width: 896,
    height: 1120,
    alt: 'Bình hoa thủy tinh hổ phách tái sử dụng viền kem cắm cỏ lau khô.',
    isIllustrative: true,
  },
  'products-vase-olive': {
    id: 'products-vase-olive',
    src: '/images/products-vase-olive/products-vase-olive.webp',
    width: 896,
    height: 1120,
    alt: 'Bình hoa sơn xanh rêu mờ từ chai tái sử dụng cắm hoa cúc và lá khuynh diệp.',
    isIllustrative: true,
  },
  'products-gift-set': {
    id: 'products-gift-set',
    src: '/images/products-gift-set/products-gift-set.webp',
    width: 896,
    height: 1120,
    alt: 'Set quà tặng hai bình hoa nhỏ từ chai tái sử dụng đặt trong hộp giấy kraft.',
    isIllustrative: true,
  },
  'about-hero-material': {
    id: 'about-hero-material',
    src: '/images/about-hero-material/about-hero-material.webp',
    width: 1376,
    height: 768,
    alt: 'Ánh sáng tự nhiên xuyên qua các chai thủy tinh màu xanh rêu, hổ phách và trong suốt.',
    isIllustrative: true,
  },
  'about-craft-studio': {
    id: 'about-craft-studio',
    src: '/images/about-craft-studio/about-craft-studio.webp',
    width: 896,
    height: 1120,
    alt: 'Minh họa góc xưởng sáng tạo với kệ chai thủy tinh sạch, cọ vẽ và hoa khô.',
    isIllustrative: true,
  },
  'og-default': {
    id: 'og-default',
    src: '/images/og-default/og-default-1200.jpg',
    width: 1200,
    height: 630,
    alt: 'RE:GLASS — bình hoa từ chai thủy tinh tái sử dụng.',
    isIllustrative: true,
  },
}

export const WORKSHOP_FALLBACK_ASSETS: Record<string, AssetId> = {
  basic: 'workshop-card-basic',
  flower: 'workshop-card-flower',
  premium: 'workshop-card-premium',
}

export const PRODUCT_CATEGORY_FALLBACK_ASSETS: Record<string, AssetId> = {
  vase: 'products-vase-s',
  'vase-with-flowers': 'products-vase-olive',
  'gift-set': 'products-gift-set',
  accessory: 'products-vase-amber',
}

type CmsMediaLike =
  | {
      url?: string | null
      alt?: string | null
      width?: number | null
      height?: number | null
      aiGenerated?: boolean | null
      sizes?: {
        card?: { url?: string | null; width?: number | null; height?: number | null } | null
        tablet?: { url?: string | null; width?: number | null; height?: number | null } | null
        hero?: { url?: string | null; width?: number | null; height?: number | null } | null
      } | null
    }
  | number
  | null
  | undefined

export type ResolvedMedia = {
  src: string
  alt: string
  width: number
  height: number
  isIllustrative: boolean
}

/**
 * Prefers a CMS-managed Media record (when populated) and falls back cleanly
 * to the local optimized manifest asset.
 */
export function resolveMedia(
  cmsMedia: CmsMediaLike,
  fallbackId: AssetId,
  preferredSize?: 'card' | 'tablet' | 'hero',
): ResolvedMedia {
  const fallback = IMAGE_ASSETS[fallbackId]
  if (cmsMedia && typeof cmsMedia === 'object') {
    const sized = preferredSize ? cmsMedia.sizes?.[preferredSize] : null
    const url = sized?.url ?? cmsMedia.url
    if (url && (url.startsWith('/api/media/file/') || url.startsWith('/images/'))) {
      return {
        src: url,
        alt: cmsMedia.alt || fallback.alt,
        width: sized?.width ?? cmsMedia.width ?? fallback.width,
        height: sized?.height ?? cmsMedia.height ?? fallback.height,
        isIllustrative: cmsMedia.aiGenerated ?? true,
      }
    }
  }
  return {
    src: fallback.src,
    alt: fallback.alt,
    width: fallback.width,
    height: fallback.height,
    isIllustrative: fallback.isIllustrative,
  }
}
