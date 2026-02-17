import { NextResponse } from "next/server"

import { calcularMargen } from "@/lib/calculations"
import type { ShippingPayer } from "@/lib/types"

type MarginItemInput = {
  costoProducto?: number
  precioVenta?: number
  cantidad?: number
}

type MarginRequestBody = {
  items?: MarginItemInput[]
  costoEnvio?: number
  comisionContraentregaPct?: number
  quienPagaEnvio?: ShippingPayer
}

function isShippingPayer(value: unknown): value is ShippingPayer {
  return value === "comprador" || value === "vendedor" || value === "dividido"
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MarginRequestBody

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "'items' es obligatorio y debe tener al menos un producto" }, { status: 400 })
    }

    if (typeof body.costoEnvio !== "number" || !Number.isFinite(body.costoEnvio) || body.costoEnvio < 0) {
      return NextResponse.json({ error: "'costoEnvio' debe ser un numero mayor o igual a 0" }, { status: 400 })
    }

    if (
      typeof body.comisionContraentregaPct !== "number" ||
      !Number.isFinite(body.comisionContraentregaPct) ||
      body.comisionContraentregaPct < 0 ||
      body.comisionContraentregaPct > 100
    ) {
      return NextResponse.json(
        { error: "'comisionContraentregaPct' debe estar entre 0 y 100" },
        { status: 400 },
      )
    }

    if (!isShippingPayer(body.quienPagaEnvio)) {
      return NextResponse.json({ error: "'quienPagaEnvio' es invalido" }, { status: 400 })
    }

    const invalidItem = body.items.find(
      (item) =>
        !isPositiveNumber(item.precioVenta) || !isPositiveNumber(item.costoProducto) || !isPositiveNumber(item.cantidad),
    )

    if (invalidItem) {
      return NextResponse.json(
        { error: "Cada item requiere 'precioVenta', 'costoProducto' y 'cantidad' mayores a 0" },
        { status: 400 },
      )
    }

    const subtotal = body.items.reduce((acc, item) => acc + item.precioVenta! * item.cantidad!, 0)
    const costoTotal = body.items.reduce((acc, item) => acc + item.costoProducto! * item.cantidad!, 0)

    const resultado = calcularMargen({
      precioVenta: subtotal,
      costoProducto: costoTotal,
      costoEnvio: body.costoEnvio,
      comisionContraentregaPct: body.comisionContraentregaPct,
      quienPagaEnvio: body.quienPagaEnvio,
    })

    return NextResponse.json({
      subtotal,
      costoTotal,
      costoEnvio: body.costoEnvio,
      comisionContraentrega: resultado.comisionContraentrega,
      gananciaNet: resultado.gananciaNet,
      margenPorcentaje: resultado.margenPorcentaje,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo calcular el margen"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
