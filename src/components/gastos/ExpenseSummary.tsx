import { Hash, PieChart, Receipt } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TIPOS_GASTO_LABELS } from "@/lib/constants"
import type { ExpenseType } from "@/lib/types"
import { cn, formatCOP } from "@/lib/utils"

export type ExpenseSummaryData = {
  total: number
  porTipo: Partial<Record<ExpenseType, number>>
  cantidad: number
}

type ExpenseSummaryProps = {
  resumen: ExpenseSummaryData
}

const TYPE_COLORS: Record<ExpenseType, string> = {
  compra_mercancia: "bg-indigo-500",
  envio: "bg-sky-500",
  devolucion: "bg-rose-500",
  empaque: "bg-amber-500",
  transporte: "bg-emerald-500",
  internet: "bg-violet-500",
  plataforma: "bg-orange-500",
  otro: "bg-zinc-500",
}

const TYPE_ORDER: ExpenseType[] = [
  "compra_mercancia",
  "envio",
  "devolucion",
  "empaque",
  "transporte",
  "internet",
  "plataforma",
  "otro",
]

export function ExpenseSummary({ resumen }: ExpenseSummaryProps) {
  const rows = TYPE_ORDER
    .map((tipo) => ({
      tipo,
      monto: resumen.porTipo[tipo] ?? 0,
    }))
    .filter((item) => item.monto > 0)

  const summaryCards = [
    {
      id: "total",
      title: "Total",
      value: formatCOP(resumen.total),
      icon: Receipt,
      gradient: "from-emerald-400/80 via-emerald-500/75 to-emerald-700/90",
      stagger: "animate-stagger-1",
    },
    {
      id: "categorias",
      title: "Categorias activas",
      value: rows.length.toLocaleString("es-CO"),
      icon: PieChart,
      gradient: "from-sky-300/85 via-cyan-400/75 to-blue-600/90",
      stagger: "animate-stagger-2",
    },
    {
      id: "cantidad",
      title: "Cantidad",
      value: resumen.cantidad.toLocaleString("es-CO"),
      icon: Hash,
      gradient: "from-amber-300/80 via-orange-400/75 to-amber-600/90",
      stagger: "animate-stagger-3",
    },
  ]

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map((item) => {
          const Icon = item.icon

          return (
            <Card
              key={item.id}
              className={cn(
                "animate-fade-in-up animate-pulse-glow rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
                item.stagger,
              )}
            >
              <CardContent className="flex items-center justify-between gap-4 p-5">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-zinc-400">{item.title}</p>
                  <p className="text-2xl font-bold text-zinc-100">{item.value}</p>
                </div>

                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br shadow-lg",
                    item.gradient,
                  )}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="animate-fade-in-up animate-stagger-4 rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
        <CardHeader className="gap-1 pb-2">
          <CardTitle className="text-base font-semibold text-zinc-100">Desglose por tipo</CardTitle>
          <p className="text-xs uppercase tracking-wider text-zinc-400">Participacion por categoria</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/10 bg-white/[0.02] px-3 py-5 text-center text-sm text-zinc-500">
              Aun no hay gastos para mostrar.
            </p>
          ) : (
            rows.map(({ tipo, monto }) => {
              const percentage = resumen.total > 0 ? (monto / resumen.total) * 100 : 0

              return (
                <div key={tipo} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-300">{TIPOS_GASTO_LABELS[tipo]}</span>
                    <span className="font-medium text-zinc-100">{formatCOP(monto)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-800/70">
                    <div
                      className={cn("h-full rounded-full transition-[width]", TYPE_COLORS[tipo])}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>
    </section>
  )
}
