import { DEFAULT_DISCOUNT_RULES, DEFAULT_WORKSHOP_PRICES } from '@/lib/pricing'

/**
 * Seed data — only values that exist in the approved project documents.
 * NO workshop dates, addresses, phone numbers or customer records are seeded.
 */

export const seedWorkshops = [
  {
    name: 'Basic',
    slug: 'basic',
    tier: 'basic' as const,
    price: DEFAULT_WORKSHOP_PRICES.basic,
    sortOrder: 1,
    summary: 'Trang trí chai thủy tinh với sơn màu và phụ kiện cơ bản, có hướng dẫn.',
    includedMaterials: [
      'Chai thủy tinh',
      'Sơn màu và phụ kiện trang trí cơ bản',
      'Hướng dẫn trang trí',
    ],
  },
  {
    name: 'Flower',
    slug: 'flower',
    tier: 'flower' as const,
    price: DEFAULT_WORKSHOP_PRICES.flower,
    sortOrder: 2,
    summary: 'Trang trí chai và cắm hoa tươi / hoa theo mùa — gói chủ lực.',
    includedMaterials: [
      'Chai thủy tinh và dụng cụ',
      'Phụ kiện trang trí',
      'Hoa tươi hoặc hoa theo mùa',
      'Hướng dẫn cắm hoa',
    ],
  },
  {
    name: 'Premium',
    slug: 'premium',
    tier: 'premium' as const,
    price: DEFAULT_WORKSHOP_PRICES.premium,
    sortOrder: 3,
    summary: 'Vật liệu trang trí cao cấp, hoa tươi hoặc khô, hộp quà thành phẩm.',
    includedMaterials: [
      'Chai thiết kế riêng / vật liệu trang trí cao cấp',
      'Hoa tươi hoặc hoa khô',
      'Phụ kiện cao cấp và tùy chọn sáng tạo bổ sung',
      'Hộp đóng gói quà tặng',
      'Hướng dẫn',
    ],
  },
]

export const seedDiscountRules = DEFAULT_DISCOUNT_RULES.map((r) => ({
  minBottles: r.minBottles,
  maxBottles: r.maxBottles ?? undefined,
  discountAmount: r.discountAmount,
  version: 1,
  effectiveFrom: '2026-01-01T00:00:00.000Z',
  isActive: true,
  note: 'Bảng ưu đãi đề xuất (REGLASS_Doi_Chai_Uu_Dai.md §3). Chờ chủ dự án xác nhận trước khi mở bán.',
}))

export const seedHeaderNav = [
  { label: 'Trang chủ', href: '/' },
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Workshop', href: '/workshop' },
  { label: 'Đổi chai nhận ưu đãi', href: '/doi-chai' },
  { label: 'Sản phẩm', href: '/san-pham' },
  { label: 'Liên hệ', href: '/lien-he' },
]
