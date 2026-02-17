import { NextResponse } from "next/server"

import { CIUDADES_POR_DEPARTAMENTO, TIPOS_GASTO_LABELS } from "@/lib/constants"
import { getConfig } from "@/lib/data/config"
import { expensesData } from "@/lib/data/expenses"
import { incomesData } from "@/lib/data/incomes"
import { ordersData } from "@/lib/data/orders"
import { productsData } from "@/lib/data/products"
import type { ExpenseType, Order } from "@/lib/types"

type ReportType = "rentabilidad" | "gastos" | "ciudades" | "resumen"

type ResumenResponse = {
  totalIngresos: number
  totalGastos: number
  gananciaNeta: number
  margenPromedio: number
  totalVentas: number
  totalDevoluciones: number
}

type RentabilidadProducto = {
  nombre: string
  cantidadVendida: number
  ingresoTotal: number
  costoTotal: number
  costoEnvio: number
  comisiones: number
  gananciaNeta: number
  margenPorcentaje: number
}

type GastosCategoria = {
  tipo: ExpenseType
  label: string
  total: number
  cantidad: number
  porcentaje: number
}

type ReporteCiudad = {
  ciudad: string
  ventas: number
  ingresoTotal: number
  costoEnvio: number
  gananciaNeta: number
}

const REPORT_TYPES: ReportType[] = ["rentabilidad", "gastos", "ciudades", "resumen"]
const CITY_NAMES = Object.keys(CIUDADES_POR_DEPARTAMENTO)

function isValidDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime())
}

function isReportType(value: string): value is ReportType {
  return REPORT_TYPES.includes(value as ReportType)
}

function roundToTwo(value: number): number {
  return Number(value.toFixed(2))
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
}

function extractCityFromAddress(address: string): string {
  const cleanedAddress = address.trim()
  if (!cleanedAddress) {
    return "Sin ciudad"
  }

  const normalizedAddress = normalizeText(cleanedAddress)

  for (const city of CITY_NAMES) {
    if (normalizedAddress.includes(normalizeText(city))) {
      return city
    }
  }

  const candidates = cleanedAddress
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)

  if (candidates.length === 0) {
    return "Sin ciudad"
  }

  return candidates[candidates.length - 1]
}

function getEffectiveShippingCost(order: Order): number {
  if (order.quienPagaEnvio === "vendedor") {
    return order.costoEnvio
  }

  if (order.quienPagaEnvio === "dividido") {
    return order.costoEnvio / 2
  }

  return 0
}

function getOrderCommission(order: Order, comisionPct: number): number {
  return Math.round(order.subtotal * (comisionPct / 100))
}

function getOrderItemsCost(order: Order, productCostById: Map<string, number>): number {
  return order.items.reduce((acc, item) => {
    const baseCost = item.costoUnitario > 0 ? item.costoUnitario : (productCostById.get(item.productId) ?? 0)
    return acc + baseCost * item.cantidad
  }, 0)
}

function buildSummary(
  orders: Order[],
  orderIncomes: Array<{ orderId: string; monto: number; estado: string }>,
  totalGastos: number,
): ResumenResponse {
  const ventasValidas = orders.filter((order) => order.estado !== "cancelada")
  const devoluciones = orders.filter((order) => order.estado === "devuelta").length

  const incomesValidos = orderIncomes.filter((income) => income.estado !== "anulado")
  const totalIngresos =
    incomesValidos.length > 0
      ? incomesValidos.reduce((acc, income) => acc + income.monto, 0)
      : ventasValidas.reduce((acc, order) => acc + order.subtotal, 0)

  const gananciaNeta = totalIngresos - totalGastos
  const margenPromedio = totalIngresos > 0 ? (gananciaNeta / totalIngresos) * 100 : 0

  return {
    totalIngresos,
    totalGastos,
    gananciaNeta,
    margenPromedio: roundToTwo(margenPromedio),
    totalVentas: ventasValidas.length,
    totalDevoluciones: devoluciones,
  }
}

function buildProfitabilityReport(
  orders: Order[],
  comisionPct: number,
  productNameById: Map<string, string>,
  productCostById: Map<string, number>,
): { productos: RentabilidadProducto[] } {
  const ventasValidas = orders.filter((order) => order.estado !== "cancelada")
  const reportByProduct = new Map<string, RentabilidadProducto>()

  for (const order of ventasValidas) {
    const shippingCost = getEffectiveShippingCost(order)
    const comisionOrder = getOrderCommission(order, comisionPct)

    for (const item of order.items) {
      const key = item.productId
      const ingresoItem = item.subtotal > 0 ? item.subtotal : item.precioUnitario * item.cantidad
      const costoBase = item.costoUnitario > 0 ? item.costoUnitario : (productCostById.get(item.productId) ?? 0)
      const costoItem = costoBase * item.cantidad
      const proportion = order.subtotal > 0 ? ingresoItem / order.subtotal : 0
      const envioItem = shippingCost * proportion
      const comisionItem = comisionOrder * proportion

      const current = reportByProduct.get(key)
      if (!current) {
        reportByProduct.set(key, {
          nombre: item.productoNombre || productNameById.get(item.productId) || "Producto sin nombre",
          cantidadVendida: item.cantidad,
          ingresoTotal: ingresoItem,
          costoTotal: costoItem,
          costoEnvio: envioItem,
          comisiones: comisionItem,
          gananciaNeta: ingresoItem - costoItem - envioItem - comisionItem,
          margenPorcentaje: 0,
        })
        continue
      }

      current.cantidadVendida += item.cantidad
      current.ingresoTotal += ingresoItem
      current.costoTotal += costoItem
      current.costoEnvio += envioItem
      current.comisiones += comisionItem
      current.gananciaNeta += ingresoItem - costoItem - envioItem - comisionItem
    }
  }

  const productos = Array.from(reportByProduct.values())
    .map((producto) => {
      const margenPorcentaje = producto.ingresoTotal > 0 ? (producto.gananciaNeta / producto.ingresoTotal) * 100 : 0

      return {
        ...producto,
        ingresoTotal: Math.round(producto.ingresoTotal),
        costoTotal: Math.round(producto.costoTotal),
        costoEnvio: Math.round(producto.costoEnvio),
        comisiones: Math.round(producto.comisiones),
        gananciaNeta: Math.round(producto.gananciaNeta),
        margenPorcentaje: roundToTwo(margenPorcentaje),
      }
    })
    .sort((a, b) => b.gananciaNeta - a.gananciaNeta)

  return { productos }
}

function buildExpensesReport(expenses: Array<{ tipo: ExpenseType; monto: number }>): {
  categorias: GastosCategoria[]
  totalGastos: number
} {
  const totalGastos = expenses.reduce((acc, expense) => acc + expense.monto, 0)
  const groups = new Map<ExpenseType, { total: number; cantidad: number }>()

  for (const expense of expenses) {
    const current = groups.get(expense.tipo)
    if (!current) {
      groups.set(expense.tipo, { total: expense.monto, cantidad: 1 })
      continue
    }

    current.total += expense.monto
    current.cantidad += 1
  }

  const categorias = Array.from(groups.entries())
    .map(([tipo, data]) => ({
      tipo,
      label: TIPOS_GASTO_LABELS[tipo],
      total: Math.round(data.total),
      cantidad: data.cantidad,
      porcentaje: totalGastos > 0 ? roundToTwo((data.total / totalGastos) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total)

  return {
    categorias,
    totalGastos: Math.round(totalGastos),
  }
}

function buildCityReport(orders: Order[], comisionPct: number, productCostById: Map<string, number>): { ciudades: ReporteCiudad[] } {
  const ventasValidas = orders.filter((order) => order.estado !== "cancelada")
  const cityMap = new Map<string, ReporteCiudad>()

  for (const order of ventasValidas) {
    const ciudad = extractCityFromAddress(order.clienteDireccion)
    const shippingCost = getEffectiveShippingCost(order)
    const comision = getOrderCommission(order, comisionPct)
    const costos = getOrderItemsCost(order, productCostById)
    const ganancia = order.subtotal - costos - shippingCost - comision

    const current = cityMap.get(ciudad)
    if (!current) {
      cityMap.set(ciudad, {
        ciudad,
        ventas: 1,
        ingresoTotal: order.subtotal,
        costoEnvio: shippingCost,
        gananciaNeta: ganancia,
      })
      continue
    }

    current.ventas += 1
    current.ingresoTotal += order.subtotal
    current.costoEnvio += shippingCost
    current.gananciaNeta += ganancia
  }

  const ciudades = Array.from(cityMap.values())
    .map((city) => ({
      ...city,
      ingresoTotal: Math.round(city.ingresoTotal),
      costoEnvio: Math.round(city.costoEnvio),
      gananciaNeta: Math.round(city.gananciaNeta),
    }))
    .sort((a, b) => b.ventas - a.ventas || b.ingresoTotal - a.ingresoTotal)

  return { ciudades }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const desde = searchParams.get("desde")
    const hasta = searchParams.get("hasta")
    const tipo = searchParams.get("tipo")

    if (desde && !isValidDateInput(desde)) {
      return NextResponse.json({ error: "Parametro 'desde' invalido" }, { status: 400 })
    }

    if (hasta && !isValidDateInput(hasta)) {
      return NextResponse.json({ error: "Parametro 'hasta' invalido" }, { status: 400 })
    }

    if (tipo && !isReportType(tipo)) {
      return NextResponse.json({ error: "Parametro 'tipo' invalido" }, { status: 400 })
    }

    if (desde && hasta && desde > hasta) {
      return NextResponse.json({ error: "El rango de fechas es invalido" }, { status: 400 })
    }

    const [orders, expenses, incomes, products, config] = await Promise.all([
      ordersData.getAll(),
      expensesData.getAll(),
      incomesData.getAll(),
      productsData.getAll(),
      getConfig(),
    ])

    const ordersInRange = orders.filter((order) => {
      if (desde && order.fechaPedido < desde) {
        return false
      }

      if (hasta && order.fechaPedido > hasta) {
        return false
      }

      return true
    })

    const expensesInRange = expenses.filter((expense) => {
      if (desde && expense.fecha < desde) {
        return false
      }

      if (hasta && expense.fecha > hasta) {
        return false
      }

      return true
    })

    const orderIds = new Set(ordersInRange.map((order) => order.id))
    const incomesInRange = incomes.filter((income) => orderIds.has(income.orderId))

    const productNameById = new Map(products.map((product) => [product.id, product.nombre]))
    const productCostById = new Map(products.map((product) => [product.id, product.costoProducto]))
    const comisionPct = config.comisionContraentregaPct ?? 5

    if (!tipo || tipo === "resumen") {
      const totalGastos = expensesInRange.reduce((acc, expense) => acc + expense.monto, 0)
      return NextResponse.json(buildSummary(ordersInRange, incomesInRange, totalGastos))
    }

    if (tipo === "rentabilidad") {
      return NextResponse.json(buildProfitabilityReport(ordersInRange, comisionPct, productNameById, productCostById))
    }

    if (tipo === "gastos") {
      return NextResponse.json(buildExpensesReport(expensesInRange))
    }

    return NextResponse.json(buildCityReport(ordersInRange, comisionPct, productCostById))
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo generar el reporte"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
