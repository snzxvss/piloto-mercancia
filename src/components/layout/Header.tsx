"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import type { LucideIcon } from "lucide-react"
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  User,
  Wallet,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

type HeaderProps = {
  nombreApp: string
  logoPath: string | null
}

type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Inventario", href: "/inventario", icon: ShoppingBag },
  { label: "Ventas", href: "/ventas", icon: ShoppingCart },
  { label: "Gastos", href: "/gastos", icon: Wallet },
  { label: "Envios", href: "/envios", icon: Package },
  { label: "Reportes", href: "/reportes", icon: BarChart3 },
  { label: "Configuracion", href: "/configuracion", icon: Settings },
]

function isItemActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }

  return pathname.startsWith(href)
}

export function Header({ nombreApp, logoPath }: HeaderProps) {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center border-b border-white/10 bg-zinc-900/80 px-4 backdrop-blur-sm md:px-6 lg:px-8">
      <div className="flex items-center gap-3 lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/5 text-zinc-200 transition-colors duration-150 hover:bg-white/10"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[86%] border-r border-white/10 bg-zinc-900 p-0 sm:max-w-sm">
            <SheetHeader className="border-b border-white/10 px-5 py-4">
              <SheetTitle className="text-left text-zinc-100">Navegacion</SheetTitle>
            </SheetHeader>
            <div className="border-b border-white/10 px-5 py-4">
              <Link href="/" className="flex items-center gap-3">
                {logoPath ? (
                  <img
                    src={logoPath}
                    alt={`${nombreApp} logo`}
                    className="h-10 w-10 rounded-lg border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-sm font-semibold text-white">
                    {nombreApp.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="text-sm text-zinc-400">Panel</p>
                  <h2 className="text-base font-semibold text-white">{nombreApp}</h2>
                </div>
              </Link>
            </div>
            <nav className="space-y-1 px-3 py-4">
              {navItems.map((item) => {
                const active = isItemActive(pathname, item.href)
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-150",
                      active
                        ? "bg-white/10 font-semibold text-white"
                        : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>
          </SheetContent>
        </Sheet>
        <span className="text-sm font-semibold text-zinc-100">{nombreApp}</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            placeholder="Buscar..."
            className="h-9 w-56 border-white/10 bg-white/5 pl-9 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-primary/40"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-200 transition-colors duration-150 hover:bg-white/10"
              aria-label="Abrir menu de usuario"
            >
              <User className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 border-white/10 bg-zinc-900 text-zinc-100">
            <DropdownMenuItem
              onClick={() => signOut()}
              className="cursor-pointer data-[highlighted]:bg-white/10 data-[highlighted]:text-zinc-100"
            >
              <LogOut className="h-4 w-4" />
              Cerrar sesion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
