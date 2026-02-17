import type { LucideIcon } from "lucide-react"
import { Boxes, CircleDollarSign, Package, RefreshCcw, Truck, Wifi } from "lucide-react"

import { cn, formatCOP } from "@/lib/utils"

export type ExpenseCategoryReport = {
  tipo: string
  label: string
  total: number
  cantidad: number
  porcentaje: number
}

type ExpensesReportProps = {
  categorias: ExpenseCategoryReport[]
  totalGastos: number
}

const CATEGORY_COLORS: Record<string, string> = {
  compra_mercancia: "from-indigo-400/85 via-indigo-500/80 to-indigo-700/90",
  envio: "from-sky-300/85 via-cyan-400/80 to-blue-600/90",
  devolucion: "from-rose-400/85 via-rose-500/80 to-red-700/90",
  empaque: "from-amber-300/85 via-orange-400/80 to-amber-600/90",
  transporte: "from-emerald-300/85 via-emerald-500/80 to-emerald-700/90",
  internet: "from-violet-400/85 via-indigo-500/80 to-violet-700/90",
  plataforma: "from-orange-300/85 via-orange-500/80 to-orange-700/90",
  otro: "from-zinc-300/85 via-zinc-400/80 to-zinc-600/90",
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  compra_mercancia: Package,
  envio: Truck,
  devolucion: RefreshCcw,
  empaque: Boxes,
  transporte: Truck,
  internet: Wifi,
  plataforma: CircleDollarSign,
  otro: CircleDollarSign,
}

export function ExpensesReport({ categorias, totalGastos }: ExpensesReportProps) {
  if (categorias.length === 0) {
    return (
      <p className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-8 text-sm text-zinc-400 backdrop-blur-xl">
        Sin gastos registrados en este periodo.
      </p>
    )
  }

  return (
    <section className="animate-fade-in-up space-y-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl">
      <div className="space-y-4">
        {categorias.map((categoria, index) => {
          const Icon = CATEGORY_ICONS[categoria.tipo] ?? CircleDollarSign
          const staggerClass = `animate-stagger-${(index % 4) + 1}`

          return (
          <article
            key={categoria.tipo}
            className={cn(
              "animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
              staggerClass,
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br shadow-lg",
                    CATEGORY_COLORS[categoria.tipo] ?? "from-zinc-300/85 via-zinc-400/80 to-zinc-600/90",
                  )}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>

                <div>
                  <p className="font-medium text-zinc-100">{categoria.label}</p>
                  <p className="text-xs text-zinc-400">{categoria.cantidad} registros</p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-semibold text-zinc-100">{formatCOP(categoria.total)}</p>
                <p className="text-xs text-zinc-400">{categoria.porcentaje.toFixed(2)}%</p>
              </div>
            </div>

            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className={cn(
                  "h-full rounded-full bg-gradient-to-r transition-[width]",
                  CATEGORY_COLORS[categoria.tipo] ?? "from-zinc-300/85 via-zinc-400/80 to-zinc-600/90",
                )}
                style={{ width: `${Math.min(100, categoria.porcentaje)}%` }}
              />
            </div>
          </article>
          )
        })}
      </div>

      <footer className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
        <p className="text-xs uppercase tracking-wider text-zinc-400">Total gastos</p>
        <p className="text-2xl font-semibold text-rose-300">{formatCOP(totalGastos)}</p>
      </footer>
    </section>
  )
}
