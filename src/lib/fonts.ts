import { Be_Vietnam_Pro, Playfair_Display } from 'next/font/google'

/**
 * Fonts are downloaded at BUILD time by next/font and self-hosted
 * (no runtime request to Google). Trimmed to exact weights & styles used in UI
 * to minimize preloaded .woff2 files and speed up First Contentful Paint.
 */
export const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800', '900'],
  style: ['normal'],
  display: 'swap',
  variable: '--font-be-vietnam',
  fallback: ['Arial', 'system-ui', 'sans-serif'],
})

/** Editorial italic accent — headings and hero highlights only. */
export const playfairDisplay = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  weight: ['500'],
  style: ['italic'],
  display: 'swap',
  variable: '--font-playfair',
  fallback: ['Georgia', 'serif'],
  preload: false,
})
