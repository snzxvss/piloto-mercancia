"use client"

import { useMemo, useState } from "react"
import { ArrowUpDown, MapPin } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn, formatCOP } from "@/lib/utils"

export type CityReportRow = {
  ciudad: string
  ventas: number
  ingresoTotal: number
  costoEnvio: number
  gananciaNeta: number
}

type SortKey = keyof CityReportRow
type SortDirection = "asc" | "desc"

type CityReportProps = {
  ciudades: CityReportRow[]
}

function nextSort(currentKey: SortKey, nextKey: SortKey, currentDirection: SortDirection): SortDirection {
  if (currentKey === nextKey) {
    return currentDirection === "asc" ? "desc" : "asc"
  }

  if (nextKey === "ventas" || nextKey === "ingresoTotal" || nextKey === "gananciaNeta") {
    return "desc"
  }

  return "asc"
}

export function CityReport({ ciudades }: CityReportProps) {
  const [sortKey, setSortKey] = useState<SortKey>("ventas")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")

  const sortedCities = useMemo(() => {
    const cloned = [...ciudades]
    const direction = sortDirection === "asc" ? 1 : -1

    cloned.sort((a, b) => {
      if (sortKey === "ciudad") {
        return a.ciudad.localeCompare(b.ciudad) * direction
      }

      return (a[sortKey] - b[sortKey]) * direction
    })

    return cloned
  }, [ciudades, sortDirection, sortKey])

  const topCities = useMemo(() => new Set(sortedCities.slice(0, 3).map((city) => city.ciudad)), [sortedCities])

  const handleSort = (key: SortKey) => {
    setSortDirection((currentDirection) => nextSort(sortKey, key, currentDirection))
    setSortKey(key)
  }

  if (ciudades.length === 0) {
    return (
      <p className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-8 text-sm text-zinc-400 backdrop-blur-xl">
        Sin ventas por ciudad en este periodo.
      </p>
    )
  }

  return (
    <section className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <header className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-sky-300/85 via-cyan-400/75 to-blue-600/90 shadow-lg">
          <MapPin className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-400">Ciudades</p>
          <p className="text-sm font-medium text-zinc-100">Ventas y ganancias por ubicacion</p>
        </div>
      </header>

      <div className="overflow-hidden">
      <Table>
        <TableHeader className="bg-white/[0.04]">
          <TableRow className="border-white/[0.08] hover:bg-white/[0.03]">
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("ciudad")}>
                Ciudad
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("ventas")}>
                Ventas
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
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("costoEnvio")}>
                Costo envio
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
            <TableHead>
              <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => handleSort("gananciaNeta")}>
                Ganancia
                <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {sortedCities.map((city) => (
            <TableRow
              key={city.ciudad}
              className={cn(
                "border-white/[0.08] hover:bg-white/[0.03]",
                topCities.has(city.ciudad) && "bg-emerald-500/6 hover:bg-emerald-500/12",
              )}
            >
              <TableCell className={cn("font-medium", topCities.has(city.ciudad) ? "text-emerald-200" : "text-zinc-100")}>
                {city.ciudad}
              </TableCell>
              <TableCell>{city.ventas}</TableCell>
              <TableCell>{formatCOP(city.ingresoTotal)}</TableCell>
              <TableCell>{formatCOP(city.costoEnvio)}</TableCell>
              <TableCell className={cn("font-semibold", city.gananciaNeta >= 0 ? "text-emerald-300" : "text-rose-300")}>
                {formatCOP(city.gananciaNeta)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </section>
  )
}
