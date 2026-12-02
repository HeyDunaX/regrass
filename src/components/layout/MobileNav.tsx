'use client'

import { ArrowRight, MenuIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { NavLink } from '@/lib/payload'

function isCurrentPath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function MobileNav({ nav, cta }: { nav: NavLink[]; cta: NavLink }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="border-brand-forest/30 text-brand-forest hover:bg-brand-olive/40 hover:text-brand-forest lg:hidden"
          aria-label="Mở menu"
        >
          <MenuIcon aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[min(22rem,100vw)] flex-col bg-brand-cream p-0">
        <SheetHeader className="border-b border-brand-ink/15 px-6 py-5 text-left">
          <SheetTitle className="text-xl font-black tracking-tight text-brand-forest">
            RE<span className="text-brand-amber">:</span>GLASS
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Tái chế thủy tinh – Kiến tạo giá trị xanh
          </SheetDescription>
        </SheetHeader>

        <nav aria-label="Điều hướng di động" className="flex flex-1 flex-col px-4 py-4">
          <ul className="flex flex-col gap-1">
            {nav.map((item) => {
              const active = isCurrentPath(pathname, item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center justify-between rounded-md px-3.5 text-base font-semibold text-brand-ink no-underline transition-colors hover:bg-brand-olive/50 aria-[current=page]:bg-brand-olive aria-[current=page]:text-brand-forest"
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <span className="size-1.5 rounded-full bg-brand-forest" aria-hidden="true" />
                    ) : null}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="mt-auto border-t border-brand-ink/15 pt-5">
            <Button asChild className="w-full" size="lg">
              <Link href={cta.href} onClick={() => setOpen(false)}>
                {cta.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <p className="mt-4 text-center text-xs font-semibold tracking-wider text-brand-forest/80 uppercase">
              RECYCLE • RECREATE • RECONNECT
            </p>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
