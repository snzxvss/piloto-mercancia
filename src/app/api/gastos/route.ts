import { NextResponse } from "next/server"

import { TIPOS_GASTO_LABELS } from "@/lib/constants"
import { expensesData } from "@/lib/data/expenses"
import type { Expense, ExpenseType } from "@/lib/types"

type ResumenGastos = {
  total: number
  porTipo: Partial<Record<ExpenseType, number>>
  cantidad: number
}

const EXPENSE_TYPES = Object.keys(TIPOS_GASTO_LABELS) as ExpenseType[]
const MANUAL_EXPENSE_TYPES: ExpenseType[] = ["envio", "devolucion", "empaque", "transporte", "internet", "plataforma", "otro"]

function isExpenseType(value: string): value is ExpenseType {
  return EXPENSE_TYPES.includes(value as ExpenseType)
}

function isValidDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime())
}

function buildResumen(gastos: Expense[]): ResumenGastos {
  const porTipo = gastos.reduce<Partial<Record<ExpenseType, number>>>((acc, gasto) => {
    acc[gasto.tipo] = (acc[gasto.tipo] ?? 0) + gasto.monto
    return acc
  }, {})

  const total = gastos.reduce((acc, gasto) => acc + gasto.monto, 0)

  return {
    total,
    porTipo,
    cantidad: gastos.length,
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const desde = searchParams.get("desde")
  const hasta = searchParams.get("hasta")
  const tipo = searchParams.get("tipo")
  const orderId = searchParams.get("orderId")
  const supplierId = searchParams.get("supplierId")

  if (desde && !isValidDateInput(desde)) {
    return NextResponse.json({ error: "Parametro 'desde' invalido" }, { status: 400 })
  }

  if (hasta && !isValidDateInput(hasta)) {
    return NextResponse.json({ error: "Parametro 'hasta' invalido" }, { status: 400 })
  }

  if (tipo && !isExpenseType(tipo)) {
    return NextResponse.json({ error: "Parametro 'tipo' invalido" }, { status: 400 })
  }

  if (desde && hasta && desde > hasta) {
    return NextResponse.json({ error: "El rango de fechas es invalido" }, { status: 400 })
  }

  let gastos = await expensesData.getAll()

  if (desde) {
    gastos = gastos.filter((gasto) => gasto.fecha >= desde)
  }

  if (hasta) {
    gastos = gastos.filter((gasto) => gasto.fecha <= hasta)
  }

  if (tipo) {
    gastos = gastos.filter((gasto) => gasto.tipo === tipo)
  }

  if (orderId) {
    gastos = gastos.filter((gasto) => gasto.orderId === orderId)
  }

  if (supplierId) {
    gastos = gastos.filter((gasto) => gasto.supplierId === supplierId)
  }

  gastos.sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creadoEn.localeCompare(a.creadoEn))

  return NextResponse.json({
    gastos,
    resumen: buildResumen(gastos),
  })
}

type CreateExpenseBody = {
  tipo?: ExpenseType
  monto?: number
  fecha?: string
  descripcion?: string
  orderId?: string
  supplierId?: string
}

export async function POST(request: Request) {
  const body = (await request.json()) as CreateExpenseBody

  if (!body.tipo || !isExpenseType(body.tipo)) {
    return NextResponse.json({ error: "'tipo' es obligatorio y debe ser valido" }, { status: 400 })
  }

  if (!MANUAL_EXPENSE_TYPES.includes(body.tipo)) {
    return NextResponse.json({ error: "No se puede crear manualmente este tipo de gasto" }, { status: 400 })
  }

  if (typeof body.monto !== "number" || body.monto <= 0) {
    return NextResponse.json({ error: "'monto' es obligatorio y debe ser mayor a 0" }, { status: 400 })
  }

  if (!body.fecha || !isValidDateInput(body.fecha)) {
    return NextResponse.json({ error: "'fecha' es obligatoria y debe tener formato YYYY-MM-DD" }, { status: 400 })
  }

  if (!body.descripcion || body.descripcion.trim().length === 0) {
    return NextResponse.json({ error: "'descripcion' es obligatoria" }, { status: 400 })
  }

  const createdExpense = await expensesData.create({
    tipo: body.tipo,
    monto: body.monto,
    fecha: body.fecha,
    descripcion: body.descripcion.trim(),
    orderId: body.orderId?.trim() || undefined,
    supplierId: body.supplierId?.trim() || undefined,
  })

  return NextResponse.json(createdExpense, { status: 201 })
}
