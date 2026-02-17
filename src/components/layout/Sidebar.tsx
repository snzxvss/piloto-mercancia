"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { BarChart3, LayoutDashboard, Package, Settings, ShoppingBag, ShoppingCart, Wallet } from "lucide-react"

import { cn } from "@/lib/utils"

type SidebarProps = {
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

export function Sidebar({ nombreApp, logoPath }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="relative hidden border-r border-white/10 bg-zinc-900/80 backdrop-blur-sm transition-all duration-300 lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 18% 12%, rgba(var(--app-primary-rgb, 99, 102, 241), 0.2), transparent 38%), radial-gradient(circle at 88% 82%, rgba(var(--app-primary-rgb, 99, 102, 241), 0.08), transparent 36%)",
        }}
      />
      <div className="relative z-10 border-b border-white/10 px-5 py-5">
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

      <nav className="relative z-10 flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const active = isItemActive(pathname, item.href)
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-all duration-300",
                active
                  ? "font-semibold text-white"
                  : "text-zinc-400 hover:border-white/10 hover:bg-white/5 hover:text-zinc-100"
              )}
              style={
                active
                  ? {
                      background:
                        "linear-gradient(to right, rgba(var(--app-primary-rgb, 99, 102, 241), 0.25), rgba(var(--app-primary-rgb, 99, 102, 241), 0.1), transparent)",
                      boxShadow: "inset 3px 0 0 0 rgba(var(--app-primary-rgb, 99, 102, 241), 0.95)",
                    }
                  : undefined
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="relative z-10 border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
            A
          </div>
          <div>
            <p className="text-xs text-zinc-500">Cuenta</p>
            <p className="text-sm font-medium text-zinc-200">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
