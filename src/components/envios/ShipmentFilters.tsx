"use client"

import { Search, SlidersHorizontal, Truck } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type ShipmentStatusFilter = "todos" | "confirmada" | "en_camino"

export type ShipmentFiltersValue = {
  transportadora: string
  estado: ShipmentStatusFilter
  cliente: string
}

type ShipmentFiltersProps = {
  value: ShipmentFiltersValue
  onChange: (next: ShipmentFiltersValue) => void
}

const TRANSPORTADORAS = ["Todas", "Servientrega", "TCC", "Inter Rapidisimo", "Coordinadora"]

export function ShipmentFilters({ value, onChange }: ShipmentFiltersProps) {
  return (
    <section className="animate-fade-in-up animate-stagger-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-400">
          <SlidersHorizontal className="size-3.5" />
          Filtros de envios
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-2">
          <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
            <Truck className="size-3.5" />
            Transportadora
          </label>
          <Select value={value.transportadora} onValueChange={(transportadora) => onChange({ ...value, transportadora })}>
            <SelectTrigger className="border-white/10 bg-white/[0.02]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TRANSPORTADORAS.map((transportadora) => (
                <SelectItem key={transportadora} value={transportadora}>
                  {transportadora}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-zinc-400">Estado</label>
          <Select value={value.estado} onValueChange={(estado) => onChange({ ...value, estado: estado as ShipmentStatusFilter })}>
            <SelectTrigger className="border-white/10 bg-white/[0.02]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="confirmada">Confirmada</SelectItem>
              <SelectItem value="en_camino">En camino</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
            <Search className="size-3.5" />
            Buscar cliente
          </label>
          <Input
            className="border-white/10 bg-white/[0.02]"
            value={value.cliente}
            onChange={(event) => onChange({ ...value, cliente: event.target.value })}
            placeholder="Nombre del cliente"
          />
        </div>
      </div>
    </section>
  )
}
