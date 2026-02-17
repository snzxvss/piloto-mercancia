"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wallet,
} from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const primaryItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Inventario", href: "/inventario", icon: Package },
  { label: "Ventas", href: "/ventas", icon: ShoppingCart },
  { label: "Gastos", href: "/gastos", icon: Wallet },
]

const moreItems = [
  { label: "Envios", href: "/envios" },
  { label: "Reportes", href: "/reportes" },
  { label: "Configuracion", href: "/configuracion" },
]

function isItemActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }

  return pathname.startsWith(href)
}

export function MobileNav() {
  const pathname = usePathname()
  const moreActive = moreItems.some((item) => pathname.startsWith(item.href))

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-zinc-900/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-lg md:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {primaryItems.map((item) => {
          const active = isItemActive(pathname, item.href)
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-14 flex-col items-center justify-center gap-1 rounded-md px-2 py-1.5 transition-colors duration-150",
                active ? "text-indigo-400" : "text-zinc-500"
              )}
            >
              <Icon size={20} />
              <span className="text-xs">{item.label}</span>
            </Link>
          )
        })}

        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex min-w-14 flex-col items-center justify-center gap-1 rounded-md px-2 py-1.5 transition-colors duration-150",
                moreActive ? "text-indigo-400" : "text-zinc-500"
              )}
            >
              <BarChart3 size={20} />
              <span className="text-xs">Mas</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="border-t border-white/10 bg-zinc-900 text-zinc-100">
            <SheetHeader className="px-1">
              <SheetTitle className="text-left">Mas opciones</SheetTitle>
            </SheetHeader>
            <div className="mt-2 space-y-1">
              {moreItems.map((item) => {
                const active = pathname.startsWith(item.href)

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "block rounded-md px-3 py-2 text-sm transition-colors duration-150",
                      active
                        ? "bg-white/10 font-semibold text-indigo-400"
                        : "text-zinc-300 hover:bg-white/5"
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  )
}
