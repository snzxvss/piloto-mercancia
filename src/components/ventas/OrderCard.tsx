"use client"

import { useMemo, useState } from "react"
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  MapPin,
  Package,
  ReceiptText,
  Truck,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { calcularMargen } from "@/lib/calculations"
import {
  METODOS_ENTREGA_LOCAL,
  ORDER_STATUS_LABELS,
  ORDER_VALID_TRANSITIONS,
  TIPO_ENVIO_LABELS,
} from "@/lib/constants"
import type { Order, OrderStatus } from "@/lib/types"
import { cn, formatCOP } from "@/lib/utils"

const ACTION_LABELS: Record<OrderStatus, string> = {
  pendiente: "Marcar pendiente",
  confirmada: "Confirmar",
  en_camino: "Enviar",
  entregada: "Marcar entregada",
  devuelta: "Marcar devuelta",
  cancelada: "Cancelar",
}

const ORDER_STATUS_GRADIENTS: Record<OrderStatus, string> = {
  pendiente: "from-amber-300/85 via-orange-400/75 to-amber-600/90",
  confirmada: "from-sky-300/85 via-cyan-400/75 to-blue-600/90",
  en_camino: "from-violet-400/85 via-indigo-500/75 to-violet-700/90",
  entregada: "from-emerald-400/85 via-emerald-500/75 to-emerald-700/90",
  devuelta: "from-red-300/85 via-rose-400/75 to-red-600/90",
  cancelada: "from-zinc-400/80 via-zinc-500/75 to-zinc-700/90",
}

type OrderCardProps = {
  order: Order
  comisionPct: number
  onStatusChange: (orderId: string, estado: OrderStatus) => Promise<void>
}

export function OrderCard({ order, comisionPct, onStatusChange }: OrderCardProps) {
  const [expanded, setExpanded] = useState(false)

  const costoProductos = useMemo(
    () => order.items.reduce((acc, item) => acc + item.costoUnitario * item.cantidad, 0),
    [order.items],
  )

  const margen = useMemo(
    () =>
      calcularMargen({
        precioVenta: order.subtotal,
        costoProducto: costoProductos,
        costoEnvio: order.costoEnvio,
        comisionContraentregaPct: comisionPct,
        quienPagaEnvio: order.quienPagaEnvio,
      }),
    [order.subtotal, costoProductos, order.costoEnvio, comisionPct, order.quienPagaEnvio],
  )

  const marginClass = margen.margenPorcentaje > 15 ? "text-emerald-400" : margen.margenPorcentaje >= 0 ? "text-amber-400" : "text-red-400"
  const availableTransitions = ORDER_VALID_TRANSITIONS[order.estado] ?? []
  const metodoEntregaLocalLabel = order.metodoEntregaLocal ? METODOS_ENTREGA_LOCAL[order.metodoEntregaLocal] : null

  return (
    <article className="animate-fade-in-up overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]">
      <button
        type="button"
        className="w-full cursor-pointer p-4 text-left transition-colors hover:bg-white/[0.02]"
        onClick={() => setExpanded((current) => !current)}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-zinc-100">{order.numero}</h3>
              <Badge className="relative isolate overflow-hidden border-white/20 bg-transparent text-white">
                <span
                  className={cn(
                    "absolute inset-0 -z-10 bg-gradient-to-r opacity-90",
                    ORDER_STATUS_GRADIENTS[order.estado],
                  )}
                />
                {ORDER_STATUS_LABELS[order.estado]}
              </Badge>
              <Badge variant="outline" className="border-white/15 bg-zinc-950/40 text-zinc-200">
                {TIPO_ENVIO_LABELS[order.tipoEnvio]}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-zinc-300">{order.clienteNombre}</p>
            <p className="inline-flex items-center gap-1 text-xs text-zinc-500">
              <CalendarDays className="size-3.5" />
              {order.fechaPedido}
            </p>
          </div>

          <div className="text-right">
            <p className="text-lg font-semibold text-zinc-100">{formatCOP(order.total)}</p>
            <p className="inline-flex items-center gap-1 text-xs text-zinc-500">
              <Package className="size-3.5" />
              {order.items.length} item(s)
            </p>
            <p className={cn("text-sm font-semibold", marginClass)}>{margen.margenPorcentaje.toFixed(2)}%</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 text-sm text-zinc-300 md:grid-cols-3">
          <p className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-zinc-500" />
            Ciudad destino: <span className="font-semibold text-zinc-100">{order.ciudadDestino}</span>
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Truck className="size-4 text-zinc-500" />
            Costo envio: <span className="font-semibold text-zinc-100">{formatCOP(order.costoEnvio)}</span>
          </p>
          <p className="inline-flex items-center gap-1.5">
            <CircleDollarSign className="size-4 text-zinc-500" />
            Ganancia neta: <span className={cn("font-semibold", marginClass)}>{formatCOP(margen.gananciaNet)}</span>
          </p>
          <p className="inline-flex items-center gap-1.5">
            <ReceiptText className="size-4 text-zinc-500" />
            Comision: <span className="font-semibold text-zinc-100">{formatCOP(margen.comisionContraentrega)}</span>
          </p>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 text-sm text-zinc-300 md:grid-cols-2">
          {order.tipoEnvio === "local" ? (
            <p>
              Metodo local: <span className="font-semibold text-zinc-100">{metodoEntregaLocalLabel ?? "Sin definir"}</span>
            </p>
          ) : (
            <>
              <p>
                Transportadora: <span className="font-semibold text-zinc-100">{order.transportadora ?? "Sin definir"}</span>
              </p>
              <p>
                Guia: <span className="font-semibold text-zinc-100">{order.numeroGuia ?? "Sin guia"}</span>
              </p>
            </>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
            {availableTransitions.map((nextStatus) => (
              <Button
                key={nextStatus}
                size="sm"
                variant={nextStatus === "cancelada" || nextStatus === "devuelta" ? "outline" : "default"}
                className="border-white/15 bg-white/[0.04] text-zinc-100 hover:bg-white/[0.1]"
                onClick={() => void onStatusChange(order.id, nextStatus)}
              >
                {ACTION_LABELS[nextStatus]}
              </Button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            {expanded ? "Ocultar" : "Ver detalle"}
          </span>
        </div>
      </button>

      {expanded ? (
        <div className="space-y-3 border-t border-white/[0.08] bg-zinc-950/30 p-4">
          {order.items.map((item) => (
            <div key={item.productId} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="font-medium text-zinc-200">
                {item.productoNombre} x {item.cantidad}
              </p>
              <p className="text-zinc-400">{formatCOP(item.subtotal)}</p>
            </div>
          ))}

          {order.notas ? <p className="text-sm text-zinc-400">Notas: {order.notas}</p> : null}
        </div>
      ) : null}
    </article>
  )
}
