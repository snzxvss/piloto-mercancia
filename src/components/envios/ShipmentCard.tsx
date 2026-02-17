"use client"

import { useMemo, useState } from "react"
import { differenceInDays } from "date-fns"
import { Clock3, ExternalLink, Hash, MapPin, Truck, Wallet } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  METODOS_ENTREGA_LOCAL,
  ORDER_STATUS_BADGE_COLORS,
  ORDER_STATUS_LABELS,
  TIPO_ENVIO_LABELS,
} from "@/lib/constants"
import type { Order, OrderStatus } from "@/lib/types"
import { cn, formatCOP } from "@/lib/utils"

function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
}

function getTrackingLink(transportadora: string, guia: string | null): string {
  const carrier = normalizeText(transportadora)

  if (carrier.includes("servientrega")) {
    return guia
      ? `https://www.servientrega.com/wps/portal/rastreo?guia=${encodeURIComponent(guia)}`
      : "https://www.servientrega.com/"
  }

  if (carrier === "tcc") {
    return "https://tcc.com.co/courier/mensajeria/rastrear-envio/"
  }

  if (carrier.includes("inter rapidisimo")) {
    return "https://interrapidisimo.com/"
  }

  if (carrier.includes("coordinadora")) {
    return "https://www.coordinadora.com/"
  }

  return "https://www.google.com/search?q=rastreo+envio"
}

type ShipmentCardProps = {
  order: Order
}

export function ShipmentCard({ order }: ShipmentCardProps) {
  const [estadoActual, setEstadoActual] = useState<OrderStatus>(order.estado)
  const [openConfirm, setOpenConfirm] = useState(false)
  const [estadoPendiente, setEstadoPendiente] = useState<OrderStatus | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  const guia = order.numeroGuia?.trim() || null
  const transportadora = order.transportadora?.trim() || "Sin asignar"

  const trackingLink = useMemo(() => getTrackingLink(transportadora, guia), [transportadora, guia])

  const fechaInicioTransito = order.fechaEnvio ?? order.fechaConfirmacion ?? order.fechaPedido
  const diasTransito = useMemo(() => {
    const diff = differenceInDays(new Date(), new Date(fechaInicioTransito))
    return diff < 0 ? 0 : diff
  }, [fechaInicioTransito])

  function handleAskStatusChange(nextEstado: OrderStatus) {
    setEstadoPendiente(nextEstado)
    setOpenConfirm(true)
  }

  async function handleConfirmStatusChange() {
    if (!estadoPendiente) {
      return
    }

    setIsUpdating(true)

    try {
      const response = await fetch(`/api/ordenes/${order.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ estado: estadoPendiente }),
      })

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string }
        toast.error(payload.error ?? "No se pudo actualizar el envio")
        return
      }

      setEstadoActual(estadoPendiente)
      toast.success(`Estado actualizado a ${ORDER_STATUS_LABELS[estadoPendiente]}`)
      setOpenConfirm(false)
      setEstadoPendiente(null)
    } catch {
      toast.error("No se pudo actualizar el envio")
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <>
      <Card className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition-all duration-300 hover:scale-[1.01] hover:border-white/15 hover:bg-white/[0.05]">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg text-zinc-100">{order.numero}</CardTitle>
              <p className="mt-1 text-sm text-zinc-300">{order.clienteNombre}</p>
              <p className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                <MapPin className="size-3.5" />
                {order.clienteDireccion}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Badge className={cn("border-0", ORDER_STATUS_BADGE_COLORS[estadoActual])}>{ORDER_STATUS_LABELS[estadoActual]}</Badge>
              <Badge variant="outline" className="border-white/20 bg-white/[0.02] text-zinc-200">
                {TIPO_ENVIO_LABELS[order.tipoEnvio]}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
              <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
                <MapPin className="size-3.5" />
                Ciudad destino
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">{order.ciudadDestino}</p>
            </div>

            {order.tipoEnvio === "local" ? (
              <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
                <p className="text-xs uppercase tracking-wider text-zinc-400">Metodo local</p>
                <p className="mt-1 text-sm font-medium text-zinc-200">
                  {order.metodoEntregaLocal ? METODOS_ENTREGA_LOCAL[order.metodoEntregaLocal] : "Sin definir"}
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
                    <Truck className="size-3.5" />
                    Transportadora
                  </p>
                  <p className="mt-1 text-sm font-medium text-zinc-200">{transportadora}</p>
                </div>
                <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
                    <Hash className="size-3.5" />
                    Numero de guia
                  </p>
                  <p className="mt-1 text-sm font-medium text-zinc-200">{guia ?? "Sin guia"}</p>
                </div>
              </>
            )}

            <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
              <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
                <Wallet className="size-3.5" />
                Costo envio
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">{formatCOP(order.costoEnvio)}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-zinc-300">
              <Clock3 className="size-3.5 text-zinc-400" />
              {diasTransito} dias en proceso
            </span>
            {order.tipoEnvio === "nacional" ? (
              <a
                href={trackingLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.04] px-3 py-1.5 text-zinc-200 transition-all hover:border-white/25 hover:bg-white/[0.1]"
              >
                Ver tracking <ExternalLink className="size-3.5" />
              </a>
            ) : null}
          </div>
        </CardContent>

        {estadoActual === "pendiente" ? (
          <CardFooter className="flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
            <Button size="sm" className="shadow-lg shadow-emerald-900/30" onClick={() => handleAskStatusChange("confirmada")}>Confirmar</Button>
            <Button size="sm" variant="outline" className="border-white/15 bg-white/[0.02] hover:bg-white/[0.08]" onClick={() => handleAskStatusChange("cancelada")}>Cancelar orden</Button>
          </CardFooter>
        ) : null}

        {estadoActual === "confirmada" ? (
          <CardFooter className="flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
            <Button size="sm" className="shadow-lg shadow-sky-900/30" onClick={() => handleAskStatusChange("en_camino")}>Enviar</Button>
            <Button size="sm" variant="outline" className="border-white/15 bg-white/[0.02] hover:bg-white/[0.08]" onClick={() => handleAskStatusChange("cancelada")}>Cancelar orden</Button>
          </CardFooter>
        ) : null}

        {estadoActual === "en_camino" ? (
          <CardFooter className="flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
            <Button size="sm" className="shadow-lg shadow-emerald-900/30" onClick={() => handleAskStatusChange("entregada")}>Marcar entregada</Button>
            <Button size="sm" variant="outline" className="border-white/15 bg-white/[0.02] hover:bg-white/[0.08]" onClick={() => handleAskStatusChange("devuelta")}>Marcar devuelta</Button>
          </CardFooter>
        ) : null}
      </Card>

      <Dialog open={openConfirm} onOpenChange={setOpenConfirm}>
        <DialogContent className="rounded-xl border border-white/[0.08] bg-zinc-950/90 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle>Confirmar cambio de estado</DialogTitle>
            <DialogDescription>
              {estadoPendiente
                ? `Esta accion cambiara la orden a estado ${ORDER_STATUS_LABELS[estadoPendiente]}.`
                : "Esta accion cambiara el estado del envio."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenConfirm(false)} disabled={isUpdating}>Cancelar</Button>
            <Button onClick={() => void handleConfirmStatusChange()} disabled={isUpdating}>
              {isUpdating ? "Actualizando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
