import { Be_Vietnam_Pro, Playfair_Display } from 'next/font/google'

/**
 * Fonts are downloaded at BUILD time by next/font and self-hosted
 * (no runtime request to Google). Vietnamese subset included.
 */
export const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-be-vietnam',
  fallback: ['Arial', 'system-ui', 'sans-serif'],
})

/** Optional editorial accent — short quotes/taglines only. */
export const playfairDisplay = Playfair_Display({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-playfair',
  fallback: ['Georgia', 'serif'],
  preload: false,
})
