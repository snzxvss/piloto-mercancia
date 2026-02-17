"use client"

import { useEffect, useMemo, useState } from "react"

import { Separator } from "@/components/ui/separator"
import { calcularMargen } from "@/lib/calculations"
import type { ShippingPayer } from "@/lib/types"
import { cn, formatCOP } from "@/lib/utils"

type MarginCalculatorProps = {
  items: Array<{ precioVenta: number; costoProducto: number; cantidad: number }>
  costoEnvio: number
  quienPagaEnvio: ShippingPayer
  comisionPct: number
  subtotalActual: number
  pesoTotal: number
}

type ConfigLite = {
  comisionContraentregaPct: number
  margenMinimoAlerta: number
}

export function MarginCalculator({ items, costoEnvio, quienPagaEnvio, comisionPct, subtotalActual, pesoTotal }: MarginCalculatorProps) {
  const [config, setConfig] = useState<ConfigLite | null>(null)

  useEffect(() => {
    let active = true

    async function loadConfig() {
      try {
        const response = await fetch("/api/configuracion")
        if (!response.ok) {
          return
        }

        const payload = (await response.json()) as ConfigLite
        if (active) {
          setConfig(payload)
        }
      } catch {
        // fallback a props
      }
    }

    void loadConfig()

    return () => {
      active = false
    }
  }, [])

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.precioVenta * Math.max(1, item.cantidad), 0),
    [items],
  )
  const costoProductos = useMemo(
    () => items.reduce((acc, item) => acc + item.costoProducto * Math.max(1, item.cantidad), 0),
    [items],
  )

  const comisionActual = config?.comisionContraentregaPct ?? comisionPct
  const umbralAlerta = config?.margenMinimoAlerta ?? 15
  const costoEnvioAplicado = quienPagaEnvio === "vendedor" ? costoEnvio : quienPagaEnvio === "dividido" ? costoEnvio / 2 : 0

  const resultado = useMemo(() => {
    if (subtotal <= 0) {
      return {
        gananciaNet: 0,
        margenPorcentaje: 0,
        comisionContraentrega: 0,
      }
    }

    return calcularMargen({
      precioVenta: subtotal,
      costoProducto: costoProductos,
      costoEnvio,
      comisionContraentregaPct: comisionActual,
      quienPagaEnvio,
    })
  }, [subtotal, costoProductos, costoEnvio, comisionActual, quienPagaEnvio])

  const margenReal = subtotal > 0 ? resultado.margenPorcentaje : 0

  const toneClass = margenReal > umbralAlerta ? "text-emerald-400" : margenReal >= 0 ? "text-amber-400" : "text-red-400"

  return (
    <aside className="relative overflow-hidden rounded-2xl border border-white/15 bg-zinc-900/70 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl md:sticky md:top-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.18),transparent_45%),radial-gradient(circle_at_80%_10%,rgba(245,158,11,0.14),transparent_40%),radial-gradient(circle_at_80%_80%,rgba(239,68,68,0.14),transparent_35%)]" />

      <div className="relative space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Calculador en tiempo real</p>
          <h3 className="mt-1 text-xl font-semibold text-zinc-50">Margen de la venta</h3>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-zinc-300">
            <span>Subtotal</span>
            <span className="font-semibold text-zinc-100">{formatCOP(subtotal)}</span>
          </div>

          <div className="flex items-center justify-between text-zinc-300">
            <span>Costo productos</span>
            <span className="font-semibold text-zinc-100">{formatCOP(costoProductos)}</span>
          </div>

          {costoEnvioAplicado > 0 ? (
            <div className="flex items-center justify-between text-zinc-300">
              <span>Costo envio aplicado</span>
              <span className="font-semibold text-zinc-100">{formatCOP(costoEnvioAplicado)}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-between text-zinc-300">
            <span>Comision contraentrega ({comisionActual}%)</span>
            <span className="font-semibold text-zinc-100">{formatCOP(resultado.comisionContraentrega)}</span>
          </div>
        </div>

        <Separator className="bg-white/15" />

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Ganancia neta</p>
            <p className={cn("mt-1 text-lg font-bold leading-none", toneClass)}>{formatCOP(resultado.gananciaNet)}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Margen %</p>
            <p className={cn("mt-1 text-lg font-bold leading-none", toneClass)}>{margenReal.toFixed(2)}%</p>
          </div>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-2 text-xs text-zinc-500">
          <div className="flex items-center justify-between">
            <span>Subtotal: {formatCOP(subtotalActual)}</span>
            <span>Peso: {pesoTotal.toFixed(2)} kg</span>
          </div>
        </div>

        {margenReal < 0 ? (
          <div className="rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            ALERTA: Esta venta genera PERDIDA
          </div>
        ) : null}

        {margenReal >= 0 && margenReal <= umbralAlerta ? (
          <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            Margen bajo. Considera ajustar precio o envio.
          </div>
        ) : null}
      </div>
    </aside>
  )
}
