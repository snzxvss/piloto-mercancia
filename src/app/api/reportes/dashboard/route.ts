import {
  differenceInCalendarDays,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns"
import { NextResponse } from "next/server"

import { expensesData } from "@/lib/data/expenses"
import { incomesData } from "@/lib/data/incomes"
import { ordersData } from "@/lib/data/orders"
import { productsData } from "@/lib/data/products"
import type { Expense, Income, Order } from "@/lib/types"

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

const MONTH_LABELS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]

function isValidDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime())
}

function parseDate(value: string): Date {
  return parseISO(`${value}T00:00:00`)
}

function toDateInput(value: Date): string {
  return format(value, "yyyy-MM-dd")
}

function inRange(value: string, desde: string, hasta: string): boolean {
  return value >= desde && value <= hasta
}

function computePercentChange(current: number, previous: number): number {
  if (previous === 0) {
    return current === 0 ? 0 : 100
  }

  return Number((((current - previous) / Math.abs(previous)) * 100).toFixed(1))
}

function getIncomeDate(income: Income): string | null {
  if (income.estado !== "recibido") {
    return null
  }

  return income.fechaRecibido ?? income.fechaEsperada
}

function getOrderIngresos(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.subtotal, 0)
}

function detectCityFromAddress(address: string, fallbackZone: string): string {
  const cleaned = address.trim()
  if (!cleaned) {
    return fallbackZone
  }

  const parts = cleaned
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)

  if (parts.length === 0) {
    return fallbackZone
  }

  if (parts.length >= 2) {
    return parts[parts.length - 1]
  }

  return parts[0]
}

function buildGananciaMensual(orders: Order[], expenses: Expense[], hasta: string): DashboardResponse["gananciaMensual"] {
  const end = parseDate(hasta)

  return Array.from({ length: 6 }, (_, index) => {
    const monthDate = subMonths(end, 5 - index)
    const monthStart = toDateInput(startOfMonth(monthDate))
    const monthEnd = toDateInput(endOfMonth(monthDate))
    const ingresos = orders
      .filter((order) => inRange(order.fechaPedido, monthStart, monthEnd))
      .reduce((sum, order) => sum + getOrderIngresos(order), 0)
    const gastos = expenses
      .filter((expense) => inRange(expense.fecha, monthStart, monthEnd))
      .reduce((sum, expense) => sum + expense.monto, 0)

    return {
      mes: MONTH_LABELS[monthDate.getMonth()],
      ingresos,
      gastos,
      ganancia: ingresos - gastos,
    }
  })
}

function buildTopProductos(orders: Order[]): DashboardResponse["topProductos"] {
  const grouped = new Map<string, { nombre: string; ganancia: number; ventas: number }>()

  for (const order of orders) {
    if (order.estado !== "entregada") {
      continue
    }

    for (const item of order.items) {
      const existing = grouped.get(item.productoNombre)
      const itemProfit = (item.precioUnitario - item.costoUnitario) * item.cantidad

      if (existing) {
        existing.ganancia += itemProfit
        existing.ventas += item.cantidad
      } else {
        grouped.set(item.productoNombre, {
          nombre: item.productoNombre,
          ganancia: itemProfit,
          ventas: item.cantidad,
        })
      }
    }
  }

  return Array.from(grouped.values())
    .sort((a, b) => b.ganancia - a.ganancia)
    .slice(0, 10)
}

function buildVentasCiudad(orders: Order[]): DashboardResponse["ventasCiudad"] {
  const grouped = new Map<string, { ciudad: string; ventas: number; ingresos: number }>()

  for (const order of orders) {
    if (order.estado === "cancelada" || order.estado === "devuelta") {
      continue
    }

    const fallbackCity = order.ciudadDestino || "Sin ciudad"
    const city = detectCityFromAddress(order.clienteDireccion, fallbackCity)
    const existing = grouped.get(city)

    if (existing) {
      existing.ventas += 1
      existing.ingresos += getOrderIngresos(order)
    } else {
      grouped.set(city, {
        ciudad: city,
        ventas: 1,
        ingresos: getOrderIngresos(order),
      })
    }
  }

  return Array.from(grouped.values())
    .sort((a, b) => b.ingresos - a.ingresos)
    .slice(0, 10)
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const desdeParam = searchParams.get("desde")
    const hastaParam = searchParams.get("hasta")
    const today = new Date()
    const defaultDesde = toDateInput(startOfMonth(today))
    const defaultHasta = toDateInput(endOfMonth(today))
    const desde = desdeParam ?? defaultDesde
    const hasta = hastaParam ?? defaultHasta

    if (!isValidDateInput(desde) || !isValidDateInput(hasta)) {
      return NextResponse.json({ error: "Los parametros 'desde' y 'hasta' deben tener formato YYYY-MM-DD" }, { status: 400 })
    }

    if (desde > hasta) {
      return NextResponse.json({ error: "El rango de fechas es invalido" }, { status: 400 })
    }

    const [orders, expenses, incomes, products] = await Promise.all([
      ordersData.getAll(),
      expensesData.getAll(),
      incomesData.getAll(),
      productsData.getAll(),
    ])

    const ingresosMes = incomes
      .filter((income) => {
        const incomeDate = getIncomeDate(income)
        return incomeDate ? inRange(incomeDate, desde, hasta) : false
      })
      .reduce((sum, income) => sum + income.monto, 0)

    const gastosPeriodo = expenses
      .filter((expense) => inRange(expense.fecha, desde, hasta))
      .reduce((sum, expense) => sum + expense.monto, 0)

    const gananciaNeta = ingresosMes - gastosPeriodo

    const productosInventario = products.filter(
      (product) => product.estado === "disponible" || product.estado === "publicado",
    ).length

    const enviosActivos = orders.filter((order) => order.estado === "en_camino").length

    const daysInPeriod = differenceInCalendarDays(parseDate(hasta), parseDate(desde)) + 1
    const prevHastaDate = subDays(parseDate(desde), 1)
    const prevDesdeDate = subDays(prevHastaDate, daysInPeriod - 1)
    const prevDesde = toDateInput(prevDesdeDate)
    const prevHasta = toDateInput(prevHastaDate)

    const ingresosPrevios = incomes
      .filter((income) => {
        const incomeDate = getIncomeDate(income)
        return incomeDate ? inRange(incomeDate, prevDesde, prevHasta) : false
      })
      .reduce((sum, income) => sum + income.monto, 0)

    const gastosPrevios = expenses
      .filter((expense) => inRange(expense.fecha, prevDesde, prevHasta))
      .reduce((sum, expense) => sum + expense.monto, 0)

    const gananciaPrevia = ingresosPrevios - gastosPrevios

    const response: DashboardResponse = {
      ingresosMes,
      gananciaNeta,
      productosInventario,
      enviosActivos,
      tendenciaIngresos: computePercentChange(ingresosMes, ingresosPrevios),
      tendenciaGanancia: computePercentChange(gananciaNeta, gananciaPrevia),
      gananciaMensual: buildGananciaMensual(orders, expenses, hasta),
      topProductos: buildTopProductos(orders),
      ventasCiudad: buildVentasCiudad(orders),
    }

    return NextResponse.json(response)
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo generar el dashboard"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
