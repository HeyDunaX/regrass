import { DEFAULT_DISCOUNT_RULES, DEFAULT_WORKSHOP_PRICES } from '@/lib/pricing'

/**
 * Seed data — only values verified by the project owner or approved project documents.
 * NO workshop dates or customer records are seeded.
 */

export const seedVerifiedContact = {
  email: 'reglass.workshop@gmail.com',
  phone: '0938 967 709',
  address: '80 Đường Nguyễn Gia Trí, phường Thạnh Mỹ Tây, TP. Hồ Chí Minh',
  openingHours: '08:00 – 21:00 (theo giờ hành chính đến 21h00)',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=80+%C4%90%C6%B0%E1%BB%9Dng+Nguy%E1%BB%85n+Gia+Tr%C3%AD%2C+Ph%C6%B0%E1%BB%9Dng+Th%E1%BA%A1nh+M%E1%BB%B9+T%C3%A2y%2C+TP.+H%E1%BB%93+Ch%C3%AD+Minh',
  verified: true,
}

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
    summary: 'Trang trí chai và cắm hoa tươi / hoa theo mùa — gói đề xuất.',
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
      'Chai thủy tinh / vật liệu trang trí cao cấp',
      'Hoa tươi hoặc hoa khô',
      'Phụ kiện cao cấp và tùy chọn sáng tạo bổ sung',
      'Hộp đóng gói quà tặng',
      'Hướng dẫn',
    ],
  },
]

export const seedProducts = [
  {
    name: 'Bình hoa vẽ tay thủ công (không kèm hoa)',
    slug: 'binh-hoa-ve-tay-thu-cong',
    category: 'vase' as const,
    price: 69_000,
    inventory: 10,
    isActive: true,
    summary:
      'Bình hoa từ chai thủy tinh tái sử dụng được vẽ tay thủ công với tông màu lì dịu mắt (không kèm hoa).',
  },
  {
    name: 'Bình hoa tái chế kèm hoa khô nghệ thuật',
    slug: 'binh-hoa-tai-che-kem-hoa-kho',
    category: 'vase-with-flowers' as const,
    price: 109_000,
    inventory: 10,
    isActive: true,
    summary:
      'Bình hoa làm từ chai thủy tinh tái chế phối sẵn hoa khô nghệ thuật bền màu, sẵn sàng trưng bày tại bàn học hoặc góc làm việc.',
  },
  {
    name: 'Set quà bình hoa tái chế & đèn LED (hộp mica)',
    slug: 'set-qua-binh-hoa-tai-che-den-led',
    category: 'gift-set' as const,
    price: 149_000,
    inventory: 10,
    isActive: true,
    summary:
      'Set quà tặng hoàn chỉnh gồm bình hoa tái chế thủ công kết hợp đèn LED ấm áp, đóng gói tinh tế trong hộp mica.',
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
