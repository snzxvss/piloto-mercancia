import { NextResponse } from "next/server"

import { expensesData } from "@/lib/data/expenses"
import { incomesData } from "@/lib/data/incomes"
import { ordersData } from "@/lib/data/orders"
import { productsData } from "@/lib/data/products"
import type {
  MetodoEntregaLocal,
  Order,
  OrderItem,
  OrderStatus,
  ShippingPayer,
  TipoEnvio,
} from "@/lib/types"

type CreateOrderItemBody = {
  productId?: string
  cantidad?: number
}

type CreateOrderBody = {
  clienteNombre?: string
  clienteTelefono?: string
  clienteDireccion?: string
  ciudadDestino?: string
  tipoEnvio?: TipoEnvio
  metodoEntregaLocal?: MetodoEntregaLocal
  items?: CreateOrderItemBody[]
  costoEnvio?: number
  quienPagaEnvio?: ShippingPayer
  transportadora?: string
  numeroGuia?: string
  fechaPedido?: string
  notas?: string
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
  return value === "rappi" || value === "indriver" || value === "yango" || value === "personal" || value === "otro"
}

function isValidDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime())
}

function toOptionalString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const estado = searchParams.get("estado")
    const desde = searchParams.get("desde")
    const hasta = searchParams.get("hasta")
    const q = searchParams.get("q")?.trim().toLowerCase()

    if (estado && !isOrderStatus(estado)) {
      return NextResponse.json({ error: "Parametro 'estado' invalido" }, { status: 400 })
    }

    if (desde && !isValidDateInput(desde)) {
      return NextResponse.json({ error: "Parametro 'desde' invalido" }, { status: 400 })
    }

    if (hasta && !isValidDateInput(hasta)) {
      return NextResponse.json({ error: "Parametro 'hasta' invalido" }, { status: 400 })
    }

    if (desde && hasta && desde > hasta) {
      return NextResponse.json({ error: "El rango de fechas es invalido" }, { status: 400 })
    }

    let orders = await ordersData.getAll()

    if (estado) {
      orders = orders.filter((order) => order.estado === estado)
    }

    if (desde) {
      orders = orders.filter((order) => order.fechaPedido >= desde)
    }

    if (hasta) {
      orders = orders.filter((order) => order.fechaPedido <= hasta)
    }

    if (q) {
      orders = orders.filter((order) => order.clienteNombre.toLowerCase().includes(q))
    }

    orders.sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
    return NextResponse.json(orders)
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo listar ordenes"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderBody

    if (!body.clienteNombre?.trim()) {
      return NextResponse.json({ error: "'clienteNombre' es obligatorio" }, { status: 400 })
    }

    if (!body.clienteTelefono?.trim()) {
      return NextResponse.json({ error: "'clienteTelefono' es obligatorio" }, { status: 400 })
    }

    if (!body.clienteDireccion?.trim()) {
      return NextResponse.json({ error: "'clienteDireccion' es obligatorio" }, { status: 400 })
    }

    if (!isTipoEnvio(body.tipoEnvio)) {
      return NextResponse.json({ error: "'tipoEnvio' es invalido" }, { status: 400 })
    }

    if (body.tipoEnvio === "local" && !isMetodoEntregaLocal(body.metodoEntregaLocal)) {
      return NextResponse.json({ error: "'metodoEntregaLocal' es obligatorio para envios locales" }, { status: 400 })
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Debe incluir al menos un item" }, { status: 400 })
    }

    if (!isShippingPayer(body.quienPagaEnvio)) {
      return NextResponse.json({ error: "'quienPagaEnvio' es invalido" }, { status: 400 })
    }

    if (typeof body.costoEnvio !== "number" || !Number.isFinite(body.costoEnvio) || body.costoEnvio < 0) {
      return NextResponse.json({ error: "'costoEnvio' debe ser un numero mayor o igual a 0" }, { status: 400 })
    }

    if (!body.fechaPedido || !isValidDateInput(body.fechaPedido)) {
      return NextResponse.json({ error: "'fechaPedido' es obligatoria y debe tener formato YYYY-MM-DD" }, { status: 400 })
    }

    const builtItems: OrderItem[] = []

    for (const item of body.items) {
      if (!item.productId?.trim()) {
        return NextResponse.json({ error: "Cada item requiere 'productId'" }, { status: 400 })
      }

      if (typeof item.cantidad !== "number" || !Number.isInteger(item.cantidad) || item.cantidad <= 0) {
        return NextResponse.json({ error: "Cada item requiere 'cantidad' entera mayor a 0" }, { status: 400 })
      }

      const product = await productsData.getById(item.productId)
      if (!product) {
        return NextResponse.json({ error: `Producto no encontrado: ${item.productId}` }, { status: 404 })
      }

      if (product.stockActual < item.cantidad) {
        return NextResponse.json(
          {
            error: `Stock insuficiente para ${product.nombre}. Disponible: ${product.stockActual}, solicitado: ${item.cantidad}`,
          },
          { status: 400 },
        )
      }

      builtItems.push({
        productId: product.id,
        productoNombre: product.nombre,
        cantidad: item.cantidad,
        precioUnitario: product.precioVenta,
        costoUnitario: product.costoProducto,
        subtotal: product.precioVenta * item.cantidad,
      })
    }

    const subtotal = builtItems.reduce((acc, item) => acc + item.subtotal, 0)
    const total = body.quienPagaEnvio === "comprador" ? subtotal + body.costoEnvio : subtotal

    const notasPartes: string[] = []
    const notas = toOptionalString(body.notas)
    const transportadora = body.tipoEnvio === "nacional" ? toOptionalString(body.transportadora) : undefined
    const numeroGuia = body.tipoEnvio === "nacional" ? toOptionalString(body.numeroGuia) : undefined

    if (notas) {
      notasPartes.push(notas)
    }
    if (transportadora) {
      notasPartes.push(`Transportadora: ${transportadora}`)
    }
    if (numeroGuia) {
      notasPartes.push(`Guia: ${numeroGuia}`)
    }

    const metodoEntregaLocal = body.tipoEnvio === "local" ? body.metodoEntregaLocal : undefined
    const orderToCreate: Omit<Order, "id" | "creadoEn" | "actualizadoEn" | "numero"> = {
      clienteNombre: body.clienteNombre.trim(),
      clienteTelefono: body.clienteTelefono.trim(),
      clienteDireccion: body.clienteDireccion.trim(),
      ciudadDestino: toOptionalString(body.ciudadDestino) ?? "Barranquilla",
      tipoEnvio: body.tipoEnvio,
      metodoEntregaLocal,
      transportadora,
      numeroGuia,
      items: builtItems,
      subtotal,
      costoEnvio: body.costoEnvio,
      total,
      estado: "pendiente",
      quienPagaEnvio: body.quienPagaEnvio,
      fechaPedido: body.fechaPedido,
      notas: notasPartes.length > 0 ? notasPartes.join(" | ") : undefined,
      fechaConfirmacion: undefined,
      fechaEnvio: undefined,
      fechaEntregaEstimada: undefined,
      fechaEntregaReal: undefined,
    }

    const createdOrder = await ordersData.create(orderToCreate)

    for (const item of builtItems) {
      await productsData.decrementStock(item.productId, item.cantidad)
    }

    await incomesData.create({
      orderId: createdOrder.id,
      monto: subtotal,
      estado: "pendiente",
      fechaEsperada: createdOrder.fechaPedido,
      fechaRecibido: undefined,
      metodo: undefined,
      referencia: undefined,
    })

    if (body.quienPagaEnvio === "vendedor" && body.costoEnvio > 0) {
      await expensesData.create({
        tipo: "envio",
        monto: body.costoEnvio,
        fecha: createdOrder.fechaPedido,
        descripcion: `Envio orden ${createdOrder.numero}`,
        orderId: createdOrder.id,
        supplierId: undefined,
      })
    }

    return NextResponse.json(createdOrder, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear la orden"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
