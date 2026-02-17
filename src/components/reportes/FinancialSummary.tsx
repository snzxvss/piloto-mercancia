import type { LucideIcon } from "lucide-react"
import { BarChart3, DollarSign, RotateCcw, ShoppingBag, TrendingDown, TrendingUp } from "lucide-react"

import { cn, formatCOP } from "@/lib/utils"

export type FinancialSummaryData = {
  totalIngresos: number
  totalGastos: number
  gananciaNeta: number
  margenPromedio: number
  totalVentas: number
  totalDevoluciones: number
}

type FinancialSummaryProps = {
  resumen: FinancialSummaryData
}

type Metric = {
  label: string
  value: string | number
  icon: LucideIcon
  color: "emerald" | "rose" | "violet" | "amber" | "sky" | "zinc"
  valueClassName?: string
}

export function FinancialSummary({ resumen }: FinancialSummaryProps) {
  const metrics: Metric[] = [
    {
      label: "Total ingresos",
      value: formatCOP(resumen.totalIngresos),
      icon: DollarSign,
      color: "emerald",
      valueClassName: "text-emerald-300",
    },
    {
      label: "Total gastos",
      value: formatCOP(resumen.totalGastos),
      icon: TrendingDown,
      color: "rose",
      valueClassName: "text-rose-300",
    },
    {
      label: "Ganancia neta",
      value: formatCOP(resumen.gananciaNeta),
      icon: TrendingUp,
      color: "violet",
      valueClassName: resumen.gananciaNeta >= 0 ? "text-emerald-300" : "text-rose-300",
    },
    {
      label: "Margen promedio",
      value: `${resumen.margenPromedio.toFixed(2)}%`,
      icon: BarChart3,
      color: "amber",
      valueClassName: resumen.margenPromedio >= 0 ? "text-amber-200" : "text-rose-300",
    },
    {
      label: "Total ventas",
      value: resumen.totalVentas,
      icon: ShoppingBag,
      color: "sky",
      valueClassName: "text-zinc-100",
    },
    {
      label: "Total devoluciones",
      value: resumen.totalDevoluciones,
      icon: RotateCcw,
      color: "zinc",
      valueClassName: "text-zinc-100",
    },
  ]

  const colorMap: Record<Metric["color"], string> = {
    emerald: "from-emerald-400/80 via-emerald-500/75 to-emerald-700/90",
    rose: "from-rose-400/80 via-rose-500/75 to-red-700/90",
    violet: "from-violet-400/80 via-indigo-500/75 to-violet-700/90",
    amber: "from-amber-300/80 via-orange-400/75 to-amber-600/90",
    sky: "from-sky-300/85 via-cyan-400/75 to-blue-600/90",
    zinc: "from-zinc-300/80 via-zinc-400/75 to-zinc-600/90",
  }

  return (
    <section className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl">
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-12 left-10 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric, index) => {
          const Icon = metric.icon
          const staggerClass = `animate-stagger-${(index % 4) + 1}`

          return (
            <article
              key={metric.label}
              className={cn(
                "animate-fade-in-up animate-pulse-glow rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
                staggerClass,
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-400">{metric.label}</p>
                  <p className={cn("mt-1 text-2xl font-bold tracking-tight text-zinc-100", metric.valueClassName)}>{metric.value}</p>
                </div>

                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br shadow-lg",
                    colorMap[metric.color],
                  )}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
