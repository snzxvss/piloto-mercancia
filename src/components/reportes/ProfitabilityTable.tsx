"use client"

import { useMemo, useState } from "react"
import { ArrowUpDown, ChartNoAxesColumn } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn, formatCOP } from "@/lib/utils"

export type ProfitabilityRow = {
  nombre: string
  cantidadVendida: number
  ingresoTotal: number
  costoTotal: number
  costoEnvio: number
  comisiones: number
  gananciaNeta: number
  margenPorcentaje: number
}

type SortKey = keyof ProfitabilityRow
type SortDirection = "asc" | "desc"

type ProfitabilityTableProps = {
  productos: ProfitabilityRow[]
}

function getMarginColor(margen: number): string {
  if (margen > 15) {
    return "text-emerald-300"
  }

  if (margen >= 0) {
    return "text-amber-300"
  }

  return "text-rose-300"
}

function nextSort(currentKey: SortKey, nextKey: SortKey, currentDirection: SortDirection): SortDirection {
  if (currentKey === nextKey) {
    return currentDirection === "asc" ? "desc" : "asc"
  }

  if (nextKey === "gananciaNeta" || nextKey === "margenPorcentaje" || nextKey === "ingresoTotal") {
    return "desc"
  }

  return "asc"
}

export function ProfitabilityTable({ productos }: ProfitabilityTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("gananciaNeta")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")

  const sortedProducts = useMemo(() => {
    const cloned = [...productos]
    const direction = sortDirection === "asc" ? 1 : -1

    cloned.sort((a, b) => {
      if (sortKey === "nombre") {
        return a.nombre.localeCompare(b.nombre) * direction
      }

      return (a[sortKey] - b[sortKey]) * direction
    })

    return cloned
  }, [productos, sortDirection, sortKey])

  const totals = useMemo(
    () =>
      sortedProducts.reduce(
        (acc, row) => {
          acc.cantidadVendida += row.cantidadVendida
          acc.ingresoTotal += row.ingresoTotal
          acc.costoTotal += row.costoTotal
          acc.costoEnvio += row.costoEnvio
          acc.comisiones += row.comisiones
          acc.gananciaNeta += row.gananciaNeta
          return acc
        },
        {
          cantidadVendida: 0,
          ingresoTotal: 0,
          costoTotal: 0,
          costoEnvio: 0,
          comisiones: 0,
          gananciaNeta: 0,
        },
      ),
    [sortedProducts],
  )

  const totalMargin = totals.ingresoTotal > 0 ? (totals.gananciaNeta / totals.ingresoTotal) * 100 : 0

  const handleSort = (key: SortKey) => {
    setSortDirection((currentDirection) => nextSort(sortKey, key, currentDirection))
    setSortKey(key)
  }

  if (productos.length === 0) {
    return (
      <p className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-8 text-sm text-zinc-400 backdrop-blur-xl">
        Sin ventas en el periodo.
      </p>
    )
  }

  return (
    <section className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <header className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-emerald-400/80 via-emerald-500/75 to-emerald-700/90 shadow-lg">
          <ChartNoAxesColumn className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-400">Rentabilidad</p>
          <p className="text-sm font-medium text-zinc-100">Desempeno por producto</p>
        </div>
      </header>

      <div className="overflow-hidden">
      <Table>
        <TableHeader className="bg-white/[0.04]">
          <TableRow className="border-white/[0.08] hover:bg-white/[0.03]">
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("nombre")}>
                Producto
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("cantidadVendida")}>
                Vendidos
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("ingresoTotal")}>
                Ingresos
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("costoTotal")}>
                Costos
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("costoEnvio")}>
                Envio
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("comisiones")}>
                Comisiones
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("gananciaNeta")}>
                Ganancia
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("margenPorcentaje")}>
                Margen
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {sortedProducts.map((producto) => (
            <TableRow key={`${producto.nombre}-${producto.ingresoTotal}`} className="border-white/[0.08] hover:bg-white/[0.03]">
              <TableCell className="font-medium text-zinc-100">{producto.nombre}</TableCell>
              <TableCell>{producto.cantidadVendida}</TableCell>
              <TableCell>{formatCOP(producto.ingresoTotal)}</TableCell>
              <TableCell>{formatCOP(producto.costoTotal)}</TableCell>
              <TableCell>{formatCOP(producto.costoEnvio)}</TableCell>
              <TableCell>{formatCOP(producto.comisiones)}</TableCell>
              <TableCell className={cn("font-semibold", producto.gananciaNeta >= 0 ? "text-emerald-300" : "text-rose-300")}>
                {formatCOP(producto.gananciaNeta)}
              </TableCell>
              <TableCell className={cn("font-semibold", getMarginColor(producto.margenPorcentaje))}>
                {producto.margenPorcentaje.toFixed(2)}%
              </TableCell>
            </TableRow>
          ))}
        </TableBody>

        <TableFooter className="border-white/[0.12] bg-white/[0.05] text-zinc-100">
          <TableRow className="border-white/[0.12] hover:bg-white/[0.05]">
            <TableCell className="font-semibold">Totales</TableCell>
            <TableCell>{totals.cantidadVendida}</TableCell>
            <TableCell>{formatCOP(totals.ingresoTotal)}</TableCell>
            <TableCell>{formatCOP(totals.costoTotal)}</TableCell>
            <TableCell>{formatCOP(totals.costoEnvio)}</TableCell>
            <TableCell>{formatCOP(totals.comisiones)}</TableCell>
            <TableCell className={cn("font-semibold", totals.gananciaNeta >= 0 ? "text-emerald-300" : "text-rose-300")}>
              {formatCOP(totals.gananciaNeta)}
            </TableCell>
            <TableCell className={cn("font-semibold", getMarginColor(totalMargin))}>{totalMargin.toFixed(2)}%</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      </div>
    </section>
  )
}
