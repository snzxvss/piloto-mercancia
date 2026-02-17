import { NextResponse } from "next/server"

import { TIPOS_GASTO_LABELS } from "@/lib/constants"
import { expensesData } from "@/lib/data/expenses"
import type { ExpenseType } from "@/lib/types"

const EXPENSE_TYPES = Object.keys(TIPOS_GASTO_LABELS) as ExpenseType[]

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

type RouteParams = {
  params: Promise<{ id: string }>
}

export async function GET(_: Request, { params }: RouteParams) {
  const { id } = await params
  const expense = await expensesData.getById(id)

  if (!expense) {
    return NextResponse.json({ error: "Gasto no encontrado" }, { status: 404 })
  }

  return NextResponse.json(expense)
}

type UpdateExpenseBody = {
  tipo?: ExpenseType
  monto?: number
  fecha?: string
  descripcion?: string
  orderId?: string
  supplierId?: string
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params
  const existing = await expensesData.getById(id)

  if (!existing) {
    return NextResponse.json({ error: "Gasto no encontrado" }, { status: 404 })
  }

  const body = (await request.json()) as UpdateExpenseBody

  if (body.tipo && !isExpenseType(body.tipo)) {
    return NextResponse.json({ error: "'tipo' invalido" }, { status: 400 })
  }

  if (typeof body.monto === "number" && body.monto <= 0) {
    return NextResponse.json({ error: "'monto' debe ser mayor a 0" }, { status: 400 })
  }

  if (body.fecha && !isValidDateInput(body.fecha)) {
    return NextResponse.json({ error: "'fecha' debe tener formato YYYY-MM-DD" }, { status: 400 })
  }

  if (existing.tipo === "compra_mercancia" && body.tipo && body.tipo !== existing.tipo) {
    return NextResponse.json(
      { error: "No se puede cambiar el tipo de un gasto auto-generado" },
      { status: 400 },
    )
  }

  if (body.descripcion !== undefined && body.descripcion.trim().length === 0) {
    return NextResponse.json({ error: "'descripcion' no puede estar vacia" }, { status: 400 })
  }

  const updates = {
    ...body,
    descripcion: body.descripcion?.trim(),
    orderId: body.orderId === "" ? undefined : body.orderId,
    supplierId: body.supplierId === "" ? undefined : body.supplierId,
  }

  const updated = await expensesData.update(id, updates)
  return NextResponse.json(updated)
}

export async function DELETE(_: Request, { params }: RouteParams) {
  const { id } = await params
  const deleted = await expensesData.delete(id)

  if (!deleted) {
    return NextResponse.json({ error: "Gasto no encontrado" }, { status: 404 })
  }

  return NextResponse.json({ deleted: true })
}
