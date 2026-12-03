'use client'

import { useEffect, useState } from 'react'

import { getSeasonalLogoMode, parseSeasonalLogoPreview, type SeasonalLogoMode } from '@/lib/season'
import { cn } from '@/lib/utils'

function SantaHatOrnament({ surface }: { surface: 'light' | 'dark' }) {
  const trimStroke = surface === 'dark' ? '#172E20' : '#CBBFA8'
  return (
    <svg
      viewBox="0 0 42 36"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -top-[0.44em] -right-[0.38em] h-[1.1em] w-[1.28em] origin-[28%_86%] rotate-[11deg] overflow-visible drop-shadow-[0_1.5px_2px_rgba(32,32,30,0.22)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:animate-[festive-hat-sway_4.6s_ease-in-out_infinite] group-hover:scale-110"
    >
      {/* Velvet Santa hat crown curving cleanly over the right corner of 'S' */}
      <path
        d="M5.5 24.5C7 11.5 16 4.2 25.5 5.6C31 6.4 35.2 11.5 35.4 18.2C31.8 15 27.1 14.3 23.2 16C20.5 17.2 19.6 20.5 21.6 23.4L5.5 24.5Z"
        fill="#D42A22"
        stroke="#921914"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Warm fabric highlight */}
      <path
        d="M9.6 20.1C11.6 12.2 18.2 7.5 25 8.1C28.4 8.4 31.1 10.3 32.7 13.1C29 11 24.1 10.7 19.9 13C15.8 15.2 12.9 17.8 9.6 20.1Z"
        fill="#EE594E"
        opacity="0.72"
      />
      {/* Soft shadow crease along the fur cuff */}
      <path
        d="M6.8 23.5C12.1 21.3 17.4 21.1 21.8 23.1L6.8 24.4V23.5Z"
        fill="#951914"
        opacity="0.65"
      />
      {/* Fluffy white cuff hugging the top-right curve of 'S' */}
      <path
        d="M3.5 25.4C2.9 22.7 5.3 20.9 8.1 21.6C9.9 20.1 13 20.1 14.9 21.5C17 20.2 20.1 20.4 21.9 22C24.2 21.6 26 23.6 25.3 26C24.6 28.3 22 29.2 19.6 28.4C17.4 29.6 13.9 29.6 11.6 28.4C9.1 29.5 5.1 28.8 3.9 26.8C3.6 26.3 3.5 25.9 3.5 25.4Z"
        fill="#FFFFFF"
        stroke={trimStroke}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      {/* Pom-pom ball at the drooping right tip */}
      <circle cx="35.6" cy="20" r="4.4" fill="#FFFFFF" stroke={trimStroke} strokeWidth="1.05" />
      <circle cx="34.2" cy="18.6" r="1.3" fill="#FFFDF8" />
    </svg>
  )
}

function VietnameseTetOrnament({ surface }: { surface: 'light' | 'dark' }) {
  const petalStroke = surface === 'dark' ? '#7D4E05' : '#B47008'
  const stemColor = surface === 'dark' ? '#CBD5A5' : '#2A6B3E'
  return (
    <svg
      viewBox="0 0 46 42"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -top-[0.34em] -right-[0.82em] h-[1.34em] w-[1.48em] origin-[24%_48%] overflow-visible drop-shadow-[0_1.5px_2.5px_rgba(32,32,30,0.24)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:animate-[festive-tet-sway_5s_ease-in-out_infinite] group-hover:scale-110"
    >
      {/* Spring branch arching gracefully from top-right of 'S' */}
      <path
        d="M4.5 24.5C8.5 19.5 14 15.2 20.5 13.2C25 11.8 29.8 12.2 33.8 14"
        stroke={stemColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Fresh green spring leaf */}
      <path
        d="M12.8 16C9.4 11.4 11.2 6.6 16 6.2C16.8 10.6 15.7 13.8 12.8 16Z"
        fill="#399155"
        stroke="#1F5130"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Traditional Vietnamese red silk lantern with gold ribs & tassel */}
      <g>
        <line x1="33.8" y1="14" x2="33.8" y2="17.8" stroke="#E5A817" strokeWidth="1.4" />
        <rect x="30.6" y="17.4" width="6.4" height="2" rx="0.9" fill="#F2B824" />
        <ellipse
          cx="33.8"
          cy="24.8"
          rx="6.2"
          ry="5.8"
          fill="#D62820"
          stroke="#8E1611"
          strokeWidth="0.95"
        />
        <ellipse cx="33.8" cy="24.8" rx="2.8" ry="5.5" stroke="#FFE066" strokeWidth="1" />
        <line x1="33.8" y1="19.2" x2="33.8" y2="30.4" stroke="#FFE066" strokeWidth="0.85" />
        <rect x="31" y="30.1" width="5.6" height="1.8" rx="0.8" fill="#F2B824" />
        <path
          d="M33.8 31.9V38.2M32.3 32.1L31.6 37.3M35.3 32.1L36 37.3"
          stroke="#D62820"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </g>

      {/* Iconic 5-petal Vietnamese Golden Apricot Blossom (Hoa Mai Vàng) */}
      <g transform="translate(18.5 13.5)">
        <circle cx="0" cy="-6" r="4.5" fill="#FCD02C" stroke={petalStroke} strokeWidth="0.95" />
        <circle cx="5.7" cy="-1.9" r="4.5" fill="#F9C622" stroke={petalStroke} strokeWidth="0.95" />
        <circle cx="3.5" cy="4.8" r="4.5" fill="#F5BC18" stroke={petalStroke} strokeWidth="0.95" />
        <circle cx="-3.5" cy="4.8" r="4.5" fill="#F7C21E" stroke={petalStroke} strokeWidth="0.95" />
        <circle
          cx="-5.7"
          cy="-1.9"
          r="4.5"
          fill="#FCD02C"
          stroke={petalStroke}
          strokeWidth="0.95"
        />
        <circle cx="0" cy="0" r="2.6" fill="#D62820" />
        <circle cx="0" cy="0" r="1.15" fill="#FFF099" />
      </g>
    </svg>
  )
}

/**
 * RE:GLASS wordmark with automatic Vietnam-timezone seasonal ornament on the top-right:
 * - Dec 1–25:   Santa hat (Noel) worn right on top-right of the 'S'
 * - After Dec 25 (Dec 26 – end of Feb): Vietnamese traditional Tet (Hoa Mai Vàng & Red Lantern)
 * - Preview override supported client-side via `?logo=tet` / `?logo=noel` / `?logo=default`.
 */
export function BrandLogo({
  surface = 'light',
  className,
}: {
  surface?: 'light' | 'dark'
  className?: string
}) {
  const [mode, setMode] = useState<SeasonalLogoMode>(() => getSeasonalLogoMode())

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const preview = parseSeasonalLogoPreview(
        new URLSearchParams(window.location.search).get('logo'),
      )
      setMode(preview ?? getSeasonalLogoMode(new Date()))
    })
    return () => window.cancelAnimationFrame(raf)
  }, [])

  const isFestive = mode !== 'default'

  return (
    <span
      data-logo-season={mode}
      className={cn(
        'group relative inline-flex items-baseline leading-none font-black tracking-tight select-none',
        surface === 'dark' ? 'text-brand-cream' : 'text-brand-forest',
        isFestive && (mode === 'tet' ? 'pr-[0.72em]' : 'pr-[0.34em]'),
        className,
      )}
    >
      <span>RE</span>
      <span className="text-brand-amber" aria-hidden="true">
        :
      </span>
      <span>GLAS</span>
      <span className="relative inline-block leading-none">
        S{mode === 'christmas' ? <SantaHatOrnament surface={surface} /> : null}
        {mode === 'tet' ? <VietnameseTetOrnament surface={surface} /> : null}
      </span>
    </span>
  )
}
