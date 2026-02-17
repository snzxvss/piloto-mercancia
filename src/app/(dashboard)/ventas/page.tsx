"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { DollarSign, Filter, ShoppingBag, TrendingUp, UserRoundSearch } from "lucide-react"
import { toast } from "sonner"

import { OrderCard } from "@/components/ventas/OrderCard"
import { OrderForm } from "@/components/ventas/OrderForm"
import { Toaster } from "@/components/ui/sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { calcularMargen } from "@/lib/calculations"
import { ORDER_STATUS_LABELS } from "@/lib/constants"
import type { Order, OrderStatus } from "@/lib/types"
import { cn, formatCOP } from "@/lib/utils"

type FiltersState = {
  estado: "all" | OrderStatus
  desde: string
  hasta: string
  q: string
}

type ConfigLite = {
  comisionContraentregaPct: number
  margenMinimoAlerta: number
}

export default function VentasPage() {
  const [filters, setFilters] = useState<FiltersState>({
    estado: "all",
    desde: "",
    hasta: "",
    q: "",
  })
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [openCreateDialog, setOpenCreateDialog] = useState(false)
  const [comisionPct, setComisionPct] = useState(5)

  const queryString = useMemo(() => {
    const params = new URLSearchParams()

    if (filters.estado !== "all") {
      params.set("estado", filters.estado)
    }
    if (filters.desde) {
      params.set("desde", filters.desde)
    }
    if (filters.hasta) {
      params.set("hasta", filters.hasta)
    }
    if (filters.q.trim()) {
      params.set("q", filters.q.trim())
    }

    const query = params.toString()
    return query.length > 0 ? `?${query}` : ""
  }, [filters])

  const loadOrders = useCallback(async () => {
    setLoading(true)

    try {
      const response = await fetch(`/api/ordenes${queryString}`)
      if (!response.ok) {
        setOrders([])
        return
      }

      const data = (await response.json()) as Order[]
      setOrders(data)
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [queryString])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  useEffect(() => {
    let active = true

    async function loadConfig() {
      try {
        const response = await fetch("/api/configuracion")
        if (!response.ok) {
          return
        }

        const config = (await response.json()) as ConfigLite
        if (active) {
          setComisionPct(config.comisionContraentregaPct ?? 5)
        }
      } catch {
        // fallback default
      }
    }

    void loadConfig()

    return () => {
      active = false
    }
  }, [])

  const resumen = useMemo(() => {
    const totalVentas = orders.reduce((acc, order) => acc + order.subtotal, 0)

    const gananciaNeta = orders.reduce((acc, order) => {
      const costoProductos = order.items.reduce((subAcc, item) => subAcc + item.costoUnitario * item.cantidad, 0)
      const calculo = calcularMargen({
        precioVenta: order.subtotal,
        costoProducto: costoProductos,
        costoEnvio: order.costoEnvio,
        comisionContraentregaPct: comisionPct,
        quienPagaEnvio: order.quienPagaEnvio,
      })

      return acc + calculo.gananciaNet
    }, 0)

    return {
      totalVentas,
      gananciaNeta,
      cantidad: orders.length,
    }
  }, [orders, comisionPct])

  const summaryCards = [
    {
      title: "Total ventas periodo",
      value: formatCOP(resumen.totalVentas),
      icon: DollarSign,
      gradient: "from-emerald-400/80 via-emerald-500/75 to-emerald-700/90",
      stagger: "animate-stagger-1",
    },
    {
      title: "Ganancia neta total",
      value: formatCOP(resumen.gananciaNeta),
      icon: TrendingUp,
      gradient: "from-violet-400/80 via-indigo-500/75 to-violet-700/90",
      stagger: "animate-stagger-2",
    },
    {
      title: "Numero de ordenes",
      value: resumen.cantidad.toLocaleString("es-CO"),
      icon: ShoppingBag,
      gradient: "from-amber-300/80 via-orange-400/75 to-amber-600/90",
      stagger: "animate-stagger-3",
    },
  ]

  async function handleStatusChange(orderId: string, estado: OrderStatus) {
    try {
      const response = await fetch(`/api/ordenes/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ estado }),
      })

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string }
        toast.error(payload.error ?? "No se pudo actualizar la orden")
        return
      }

      toast.success("Orden actualizada")
      await loadOrders()
    } catch {
      toast.error("No se pudo actualizar la orden")
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="animate-fade-in-up flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Ventas</h1>
          <p className="mt-1 text-sm text-zinc-400">Control total de pedidos, estados y rentabilidad.</p>
        </div>
        <Button
          onClick={() => setOpenCreateDialog(true)}
          className="bg-gradient-to-r from-violet-500 to-indigo-600 text-white transition-all duration-300 hover:scale-[1.02] hover:from-violet-400 hover:to-indigo-500"
        >
          Nueva Orden
        </Button>
      </header>

      <section className="grid gap-3 md:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <article
              key={card.title}
              className={cn(
                "animate-fade-in-up animate-pulse-glow rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
                card.stagger,
              )}
            >
              <div
                className={cn(
                  "mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br shadow-lg",
                  card.gradient,
                )}
              >
                <Icon className="h-6 w-6 text-white" />
              </div>
              <p className="text-xs uppercase tracking-wider text-zinc-400">{card.title}</p>
              <p className="mt-1 text-2xl font-bold text-zinc-100">{card.value}</p>
            </article>
          )
        })}
      </section>

      <section className="animate-fade-in-up animate-stagger-4 grid gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl md:grid-cols-4">
        <div className="space-y-2">
          <label className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-zinc-400">
            <Filter className="size-3.5 text-zinc-500" /> Estado
          </label>
          <Select
            value={filters.estado}
            onValueChange={(value) => setFilters((current) => ({ ...current, estado: value as FiltersState["estado"] }))}
          >
            <SelectTrigger className="border-white/10 bg-zinc-950/30">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-white/[0.12] bg-zinc-950/95 text-zinc-100 backdrop-blur-xl">
              <SelectItem value="all">Todos</SelectItem>
              {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-zinc-400">Desde</label>
          <Input
            type="date"
            value={filters.desde}
            onChange={(event) => setFilters((current) => ({ ...current, desde: event.target.value }))}
            className="border-white/10 bg-zinc-950/30"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-zinc-400">Hasta</label>
          <Input
            type="date"
            value={filters.hasta}
            onChange={(event) => setFilters((current) => ({ ...current, hasta: event.target.value }))}
            className="border-white/10 bg-zinc-950/30"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-zinc-400">Buscar cliente</label>
          <div className="relative">
            <UserRoundSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <Input
              placeholder="Nombre del cliente"
              value={filters.q}
              onChange={(event) => setFilters((current) => ({ ...current, q: event.target.value }))}
              className="border-white/10 bg-zinc-950/30 pl-9"
            />
          </div>
        </div>
      </section>

      {loading ? (
        <div className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
          Cargando ventas...
        </div>
      ) : orders.length === 0 ? (
        <div className="animate-fade-in-up rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
          No hay ventas registradas. Crea tu primera orden!
        </div>
      ) : (
        <section className="animate-fade-in-up animate-stagger-2 space-y-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} comisionPct={comisionPct} onStatusChange={handleStatusChange} />
          ))}
        </section>
      )}

      <OrderForm
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
        onSuccess={() => {
          void loadOrders()
        }}
      />

      <Toaster richColors position="top-right" />
    </main>
  )
}
