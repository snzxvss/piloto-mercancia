import { NextResponse } from "next/server"

import { expensesData } from "@/lib/data/expenses"
import { incomesData } from "@/lib/data/incomes"
import { ordersData } from "@/lib/data/orders"
import { productsData } from "@/lib/data/products"
import type { MetodoEntregaLocal, Order, OrderStatus, ShippingPayer, TipoEnvio } from "@/lib/types"

type RouteParams = {
  params: Promise<{ id: string }>
}

type UpdateOrderBody = {
  clienteNombre?: string
  clienteTelefono?: string
  clienteDireccion?: string
  ciudadDestino?: string
  tipoEnvio?: TipoEnvio
  metodoEntregaLocal?: MetodoEntregaLocal
  transportadora?: string
  numeroGuia?: string
  costoEnvio?: number
  quienPagaEnvio?: ShippingPayer
  fechaPedido?: string
  fechaEntregaEstimada?: string
  fechaEntregaReal?: string
  fechaEnvio?: string
  notas?: string
  estado?: OrderStatus
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === "pendiente" ||
    value === "confirmada" ||
    value === "en_camino" ||
    value === "entregada" ||
    value === "cancelada" ||
    value === "devuelta"
  )
}

function isShippingPayer(value: unknown): value is ShippingPayer {
  return value === "comprador" || value === "vendedor" || value === "dividido"
}

function isTipoEnvio(value: unknown): value is TipoEnvio {
  return value === "local" || value === "nacional"
}

function isMetodoEntregaLocal(value: unknown): value is MetodoEntregaLocal {
  return value === "rappi" || value === "indriver" || value === "personal" || value === "otro"
}

function isValidDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime())
}

function toOptionalTrimmed(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

async function updateIncomeForOrder(orderId: string, updates: { estado: "pendiente" | "recibido" | "anulado"; fechaRecibido?: string }) {
  const incomes = await incomesData.query({ orderId })
  if (incomes.length === 0) {
    return
  }

  await Promise.all(
    incomes.map((income) =>
      incomesData.update(income.id, {
        estado: updates.estado,
        fechaRecibido: updates.fechaRecibido,
      }),
    ),
  )
}

async function restoreOrderStock(order: Order) {
  await Promise.all(order.items.map((item) => productsData.incrementStock(item.productId, item.cantidad)))
}

export async function GET(_: Request, { params }: RouteParams) {
  const { id } = await params
  const order = await ordersData.getById(id)

  if (!order) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 })
  }

  return NextResponse.json(order)
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params
    const order = await ordersData.getById(id)

    if (!order) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 })
    }

    const body = (await request.json()) as UpdateOrderBody

    if (body.estado && !isOrderStatus(body.estado)) {
      return NextResponse.json({ error: "'estado' invalido" }, { status: 400 })
    }

    if (body.tipoEnvio && !isTipoEnvio(body.tipoEnvio)) {
      return NextResponse.json({ error: "'tipoEnvio' invalido" }, { status: 400 })
    }

    if (body.metodoEntregaLocal && !isMetodoEntregaLocal(body.metodoEntregaLocal)) {
      return NextResponse.json({ error: "'metodoEntregaLocal' invalido" }, { status: 400 })
    }

    if (body.quienPagaEnvio && !isShippingPayer(body.quienPagaEnvio)) {
      return NextResponse.json({ error: "'quienPagaEnvio' invalido" }, { status: 400 })
    }

    if (typeof body.costoEnvio === "number" && (Number.isNaN(body.costoEnvio) || body.costoEnvio < 0)) {
      return NextResponse.json({ error: "'costoEnvio' debe ser mayor o igual a 0" }, { status: 400 })
    }

    if (body.fechaPedido && !isValidDateInput(body.fechaPedido)) {
      return NextResponse.json({ error: "'fechaPedido' invalida" }, { status: 400 })
    }

    if (body.fechaEntregaEstimada && !isValidDateInput(body.fechaEntregaEstimada)) {
      return NextResponse.json({ error: "'fechaEntregaEstimada' invalida" }, { status: 400 })
    }

    if (body.fechaEntregaReal && !isValidDateInput(body.fechaEntregaReal)) {
      return NextResponse.json({ error: "'fechaEntregaReal' invalida" }, { status: 400 })
    }

    if (body.fechaEnvio && !isValidDateInput(body.fechaEnvio)) {
      return NextResponse.json({ error: "'fechaEnvio' invalida" }, { status: 400 })
    }

    const nextTipoEnvio = body.tipoEnvio ?? order.tipoEnvio
    const nextMetodoEntregaLocal = body.metodoEntregaLocal ?? order.metodoEntregaLocal
    if (nextTipoEnvio === "local" && !nextMetodoEntregaLocal) {
      return NextResponse.json({ error: "'metodoEntregaLocal' es obligatorio para envios locales" }, { status: 400 })
    }

    let updatedOrder = order

    if (body.estado && body.estado !== order.estado) {
      if (!ordersData.validateTransition(order.estado, body.estado)) {
        return NextResponse.json(
          { error: `Transicion invalida: ${order.estado} -> ${body.estado}` },
          { status: 400 },
        )
      }

      if (body.estado === "entregada") {
        await updateIncomeForOrder(order.id, {
          estado: "recibido",
          fechaRecibido: new Date().toISOString(),
        })
      }

      if (body.estado === "devuelta") {
        await restoreOrderStock(order)
        await updateIncomeForOrder(order.id, { estado: "anulado" })

        if (order.costoEnvio > 0) {
          await expensesData.create({
            tipo: "devolucion",
            monto: order.costoEnvio,
            fecha: new Date().toISOString().slice(0, 10),
            descripcion: `Devolucion orden ${order.numero}`,
            orderId: order.id,
            supplierId: undefined,
          })
        }
      }

      if (body.estado === "cancelada") {
        await restoreOrderStock(order)
        await updateIncomeForOrder(order.id, { estado: "anulado" })
      }

      updatedOrder = await ordersData.updateStatus(id, body.estado)
    }

    const updates: Partial<Order> = {
      clienteNombre: toOptionalTrimmed(body.clienteNombre),
      clienteTelefono: toOptionalTrimmed(body.clienteTelefono),
      clienteDireccion: toOptionalTrimmed(body.clienteDireccion),
      ciudadDestino: toOptionalTrimmed(body.ciudadDestino),
      tipoEnvio: body.tipoEnvio,
      metodoEntregaLocal:
        nextTipoEnvio === "local" ? body.metodoEntregaLocal ?? updatedOrder.metodoEntregaLocal : undefined,
      transportadora: nextTipoEnvio === "nacional" ? toOptionalTrimmed(body.transportadora) : undefined,
      numeroGuia: nextTipoEnvio === "nacional" ? toOptionalTrimmed(body.numeroGuia) : undefined,
      costoEnvio: body.costoEnvio,
      quienPagaEnvio: body.quienPagaEnvio,
      fechaPedido: body.fechaPedido,
      fechaEntregaEstimada: body.fechaEntregaEstimada,
      fechaEntregaReal: body.fechaEntregaReal,
      fechaEnvio: body.fechaEnvio,
      notas: toOptionalTrimmed(body.notas),
    }

    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined),
    ) as Partial<Order>

    if (Object.keys(cleanUpdates).length > 0) {
      updatedOrder = await ordersData.update(id, cleanUpdates)
    }

    return NextResponse.json(updatedOrder)
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar la orden"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: RouteParams) {
  try {
    const { id } = await params
    const order = await ordersData.getById(id)

    if (!order) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 })
    }

    if (order.estado === "pendiente" || order.estado === "confirmada" || order.estado === "en_camino") {
      await restoreOrderStock(order)
    }

    const deleted = await ordersData.delete(id)
    if (!deleted) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 })
    }

    return NextResponse.json({ deleted: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo eliminar la orden"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
