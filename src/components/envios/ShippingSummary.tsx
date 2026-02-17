import { Clock, MapPin, Truck } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Order } from "@/lib/types"
import { cn, formatCOP } from "@/lib/utils"

type ShippingSummaryProps = {
  orders: Order[]
}

function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
}

function extractCarrier(order: Order): string {
  if (order.transportadora?.trim()) {
    return order.transportadora.trim()
  }

  if (!order.notas) {
    return "Sin asignar"
  }

  const parts = order.notas.split("|").map((part) => part.trim())
  const carrierPart = parts.find((part) => normalizeText(part).startsWith("transportadora:"))
  if (!carrierPart) {
    return "Sin asignar"
  }

  const [, rawValue] = carrierPart.split(":")
  return rawValue?.trim() || "Sin asignar"
}

export function ShippingSummary({ orders }: ShippingSummaryProps) {
  const totalEnvios = orders.length
  const totalLocales = orders.filter((order) => order.tipoEnvio === "local").length
  const totalNacionales = orders.filter((order) => order.tipoEnvio === "nacional").length
  const destinosUnicos = new Set(orders.map((order) => order.ciudadDestino.trim()).filter(Boolean)).size
  const enTransito = orders.filter((order) => order.estado === "en_camino").length
  const totalGastado = orders.reduce((acc, order) => {
    if (order.quienPagaEnvio === "vendedor" || order.quienPagaEnvio === "dividido") {
      return acc + order.costoEnvio
    }

    return acc
  }, 0)

  const promedio = totalEnvios > 0 ? totalGastado / totalEnvios : 0

  const breakdown = orders.reduce<Record<string, number>>((acc, order) => {
    const carrier = extractCarrier(order)
    acc[carrier] = (acc[carrier] ?? 0) + 1
    return acc
  }, {})

  const entries = Object.entries(breakdown).sort((a, b) => b[1] - a[1])

  const statCards = [
    {
      id: "total",
      label: "Total envios",
      value: totalEnvios.toLocaleString("es-CO"),
      hint: `Locales: ${totalLocales} · Nacionales: ${totalNacionales}`,
      icon: Truck,
      gradient: "from-emerald-400/80 via-emerald-500/75 to-emerald-700/90",
      stagger: "animate-stagger-1",
    },
    {
      id: "destinos",
      label: "Destinos",
      value: destinosUnicos.toLocaleString("es-CO"),
      hint: `Promedio por envio: ${formatCOP(promedio)}`,
      icon: MapPin,
      gradient: "from-sky-300/85 via-cyan-400/75 to-blue-600/90",
      stagger: "animate-stagger-2",
    },
    {
      id: "transito",
      label: "En transito",
      value: enTransito.toLocaleString("es-CO"),
      hint: `Costo asumido: ${formatCOP(totalGastado)}`,
      icon: Clock,
      gradient: "from-amber-300/80 via-orange-400/75 to-amber-600/90",
      stagger: "animate-stagger-3",
    },
  ]

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon

          return (
            <Card
              key={card.id}
              className={cn(
                "animate-fade-in-up animate-pulse-glow rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
                card.stagger,
              )}
            >
              <CardContent className="flex items-center justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <p className="text-xs uppercase tracking-wider text-zinc-400">{card.label}</p>
                  <p className="text-2xl font-bold text-zinc-100">{card.value}</p>
                  <p className="text-xs text-zinc-500">{card.hint}</p>
                </div>

                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br shadow-lg",
                    card.gradient,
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
        <CardHeader className="pb-2">
          <CardTitle className="text-base text-zinc-100">Desglose por transportadora</CardTitle>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/15 bg-white/[0.02] p-4 text-sm text-zinc-500">
              Sin datos para mostrar.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {entries.map(([carrier, count]) => (
                <div
                  key={carrier}
                  className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2 transition-colors hover:border-white/15 hover:bg-white/[0.05]"
                >
                  <span className="text-sm text-zinc-300">{carrier}</span>
                  <span className="text-sm font-semibold text-zinc-100">{count}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
