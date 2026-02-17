"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Package, Truck } from "lucide-react"

import { ShipmentCard } from "@/components/envios/ShipmentCard"
import { ShipmentFilters, type ShipmentFiltersValue } from "@/components/envios/ShipmentFilters"
import { ShippingSummary } from "@/components/envios/ShippingSummary"
import { TariffLookup } from "@/components/envios/TariffLookup"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster } from "@/components/ui/sonner"
import type { Order } from "@/lib/types"
import { cn } from "@/lib/utils"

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

export default function EnviosPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<"local" | "nacional">("local")
  const [filters, setFilters] = useState<ShipmentFiltersValue>({
    transportadora: "Todas",
    estado: "todos",
    cliente: "",
  })

  const loadOrders = useCallback(async () => {
    setLoading(true)

    try {
      const response = await fetch("/api/ordenes")
      if (!response.ok) {
        setOrders([])
        return
      }

      const data = (await response.json()) as Order[]
      const shippingOrders = data.filter((order) => order.estado !== "cancelada")
      setOrders(shippingOrders)
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (filters.estado !== "todos" && order.estado !== filters.estado) {
        return false
      }

      if (filters.cliente.trim()) {
        const customer = normalizeText(order.clienteNombre)
        if (!customer.includes(normalizeText(filters.cliente))) {
          return false
        }
      }

      if (filters.transportadora !== "Todas") {
        if (order.tipoEnvio !== "nacional") {
          return false
        }

        const selectedCarrier = normalizeText(filters.transportadora)
        const orderCarrier = normalizeText(extractCarrier(order))
        if (!orderCarrier.includes(selectedCarrier)) {
          return false
        }
      }

      return true
    })
  }, [filters, orders])

  const localOrders = useMemo(
    () => filteredOrders.filter((order) => order.tipoEnvio === "local"),
    [filteredOrders],
  )
  const nationalOrders = useMemo(
    () => filteredOrders.filter((order) => order.tipoEnvio === "nacional"),
    [filteredOrders],
  )

  const activeOrders = tab === "local" ? localOrders : nationalOrders

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="animate-fade-in-up flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="animate-pulse-glow flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-sky-300/85 via-cyan-400/75 to-blue-600/90 shadow-lg">
            <Truck className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Envios</h1>
            <p className="mt-1 text-sm text-zinc-400">Seguimiento manual de despachos, entregas y devoluciones.</p>
          </div>
        </div>

        <p className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs uppercase tracking-wider text-zinc-400 backdrop-blur-xl">
          <Package className="size-3.5" />
          {filteredOrders.length.toLocaleString("es-CO")} envios activos
        </p>
      </header>

      <ShippingSummary orders={filteredOrders} />

      <ShipmentFilters value={filters} onChange={setFilters} />

      <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div>
          <Tabs value={tab} onValueChange={(value) => setTab(value as "local" | "nacional")} className="animate-fade-in-up animate-stagger-2">
            <TabsList className="mb-4 grid h-auto w-full grid-cols-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1 backdrop-blur-xl">
              <TabsTrigger
                value="local"
                className={cn(
                  "rounded-lg text-zinc-300 transition-all",
                  "data-[state=active]:bg-white/[0.12] data-[state=active]:text-zinc-100 data-[state=active]:shadow-none",
                )}
              >
                Locales ({localOrders.length})
              </TabsTrigger>
              <TabsTrigger
                value="nacional"
                className={cn(
                  "rounded-lg text-zinc-300 transition-all",
                  "data-[state=active]:bg-white/[0.12] data-[state=active]:text-zinc-100 data-[state=active]:shadow-none",
                )}
              >
                Nacionales ({nationalOrders.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="local">
              {loading ? (
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
                  Cargando envios...
                </div>
              ) : activeOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
                  No hay envios locales activos
                </div>
              ) : (
                <div className="space-y-3">
                  {activeOrders.map((order) => (
                    <ShipmentCard key={order.id} order={order} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="nacional">
              {loading ? (
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
                  Cargando envios...
                </div>
              ) : activeOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
                  No hay envios nacionales activos
                </div>
              ) : (
                <div className="space-y-3">
                  {activeOrders.map((order) => (
                    <ShipmentCard key={order.id} order={order} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="self-start">
          <TariffLookup />
        </div>
      </section>

      <Toaster richColors position="top-right" />
    </main>
  )
}
