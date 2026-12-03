'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { NavLink } from '@/lib/payload'
import { cn } from '@/lib/utils'

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function NavLinks({ nav }: { nav: NavLink[] }) {
  const pathname = usePathname()

  return (
    <ul className="flex items-center gap-0.5 xl:gap-1">
      {nav.map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold whitespace-nowrap no-underline transition-colors duration-200 after:absolute after:right-2 after:bottom-1.5 after:left-2 after:h-0.5 after:origin-left after:bg-brand-forest after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] xl:px-3 xl:after:right-3 xl:after:left-3',
                active
                  ? 'text-brand-forest after:scale-x-100'
                  : 'text-brand-ink/85 after:scale-x-0 hover:bg-brand-olive/35 hover:text-brand-forest hover:after:scale-x-100',
              )}
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
