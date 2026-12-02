import type { MetadataRoute } from 'next'

import { getActiveProducts, getActiveWorkshops } from '@/lib/cms'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/gioi-thieu`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/workshop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/doi-chai`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/san-pham`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/dang-ky`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/lien-he`, changeFrequency: 'monthly', priority: 0.6 },
  ]

  const [workshops, products] = await Promise.all([getActiveWorkshops(), getActiveProducts()])

  const workshopRoutes: MetadataRoute.Sitemap = workshops.map((w) => ({
    url: `${baseUrl}/workshop/${w.slug}`,
    lastModified: w.updatedAt ? new Date(w.updatedAt) : undefined,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${baseUrl}/san-pham/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  return [...staticRoutes, ...workshopRoutes, ...productRoutes]
}
