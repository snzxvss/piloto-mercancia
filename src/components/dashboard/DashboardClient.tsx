"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { endOfMonth, format, startOfMonth, startOfYear, subMonths } from "date-fns"
import { DollarSign, Package, ShoppingBag, TrendingUp } from "lucide-react"

import { ChartGananciaMensual } from "@/components/dashboard/ChartGananciaMensual"
import { ChartTopProductos } from "@/components/dashboard/ChartTopProductos"
import { ChartVentasCiudad } from "@/components/dashboard/ChartVentasCiudad"
import { StatCard } from "@/components/dashboard/StatCard"
import { Button } from "@/components/ui/button"
import { cn, formatCOP } from "@/lib/utils"

type DashboardResponse = {
  ingresosMes: number
  gananciaNeta: number
  productosInventario: number
  enviosActivos: number
  tendenciaIngresos: number
  tendenciaGanancia: number
  gananciaMensual: Array<{ mes: string; ganancia: number; ingresos: number; gastos: number }>
  topProductos: Array<{ nombre: string; ganancia: number; ventas: number }>
  ventasCiudad: Array<{ ciudad: string; ventas: number; ingresos: number }>
}

type DashboardPeriod = "este_mes" | "mes_anterior" | "ultimos_3_meses" | "este_ano"

type DateRange = {
  desde: string
  hasta: string
}

const EMPTY_DASHBOARD: DashboardResponse = {
  ingresosMes: 0,
  gananciaNeta: 0,
  productosInventario: 0,
  enviosActivos: 0,
  tendenciaIngresos: 0,
  tendenciaGanancia: 0,
  gananciaMensual: [],
  topProductos: [],
  ventasCiudad: [],
}

function toDateInput(value: Date): string {
  return format(value, "yyyy-MM-dd")
}

function getRangeByPeriod(period: DashboardPeriod): DateRange {
  const today = new Date()

  if (period === "este_mes") {
    return {
      desde: toDateInput(startOfMonth(today)),
      hasta: toDateInput(endOfMonth(today)),
    }
  }

  if (period === "mes_anterior") {
    const previousMonth = subMonths(today, 1)
    return {
      desde: toDateInput(startOfMonth(previousMonth)),
      hasta: toDateInput(endOfMonth(previousMonth)),
    }
  }

  if (period === "ultimos_3_meses") {
    return {
      desde: toDateInput(startOfMonth(subMonths(today, 2))),
      hasta: toDateInput(endOfMonth(today)),
    }
  }

  return {
    desde: toDateInput(startOfYear(today)),
    hasta: toDateInput(endOfMonth(today)),
  }
}

const PERIOD_OPTIONS: Array<{ id: DashboardPeriod; label: string }> = [
  { id: "este_mes", label: "Este mes" },
  { id: "mes_anterior", label: "Mes anterior" },
  { id: "ultimos_3_meses", label: "Ultimos 3 meses" },
  { id: "este_ano", label: "Este año" },
]

export function DashboardClient() {
  const [period, setPeriod] = useState<DashboardPeriod>("este_mes")
  const [data, setData] = useState<DashboardResponse>(EMPTY_DASHBOARD)
  const [loading, setLoading] = useState(true)

  const range = useMemo(() => getRangeByPeriod(period), [period])

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams(range)
      const response = await fetch(`/api/reportes/dashboard?${params.toString()}`)

      if (!response.ok) {
        setData(EMPTY_DASHBOARD)
        return
      }

      const payload = (await response.json()) as DashboardResponse
      setData(payload)
    } catch {
      setData(EMPTY_DASHBOARD)
    } finally {
      setLoading(false)
    }
  }, [range])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-400">Vista general de ventas, rentabilidad e inventario.</p>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {PERIOD_OPTIONS.map((option) => (
            <Button
              key={option.id}
              type="button"
              variant={period === option.id ? "default" : "outline"}
              size="sm"
              className={cn(period === option.id && "bg-zinc-100 text-zinc-900 hover:bg-zinc-200")}
              onClick={() => setPeriod(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          title="Ingresos del mes"
          value={loading ? "..." : formatCOP(data.ingresosMes)}
          icon={DollarSign}
          color="emerald"
          trend={{ value: data.tendenciaIngresos, isPositive: data.tendenciaIngresos >= 0 }}
          className="animate-fade-in-up animate-stagger-1"
        />
        <StatCard
          title="Ganancia neta"
          value={loading ? "..." : formatCOP(data.gananciaNeta)}
          icon={TrendingUp}
          color="violet"
          trend={{ value: data.tendenciaGanancia, isPositive: data.tendenciaGanancia >= 0 }}
          className="animate-fade-in-up animate-stagger-2"
        />
        <StatCard
          title="Productos inventario"
          value={loading ? "..." : data.productosInventario.toLocaleString("es-CO")}
          icon={ShoppingBag}
          color="amber"
          className="animate-fade-in-up animate-stagger-3"
        />
        <StatCard
          title="Envios activos"
          value={loading ? "..." : data.enviosActivos.toLocaleString("es-CO")}
          icon={Package}
          color="sky"
          className="animate-fade-in-up animate-stagger-4"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <ChartGananciaMensual data={data.gananciaMensual} />
        </div>
        <ChartTopProductos data={data.topProductos} />
        <ChartVentasCiudad data={data.ventasCiudad} />
      </div>
    </section>
  )
}
