"use client"

import { endOfMonth, format, startOfMonth, subDays, subMonths } from "date-fns"
import { CalendarRange, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export type DateRangeValue = {
  desde: string | null
  hasta: string | null
}

type DateRangeFilterProps = {
  value: DateRangeValue
  onChange: (range: DateRangeValue) => void
}

function formatDateInput(value: Date): string {
  return format(value, "yyyy-MM-dd")
}

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  const today = new Date()

  const presetRanges = {
    este_mes: {
      desde: formatDateInput(startOfMonth(today)),
      hasta: formatDateInput(endOfMonth(today)),
    },
    mes_anterior: {
      desde: formatDateInput(startOfMonth(subMonths(today, 1))),
      hasta: formatDateInput(endOfMonth(subMonths(today, 1))),
    },
    ultimos_7: {
      desde: formatDateInput(subDays(today, 7)),
      hasta: formatDateInput(today),
    },
    ultimos_30: {
      desde: formatDateInput(subDays(today, 30)),
      hasta: formatDateInput(today),
    },
  }

  const isPresetActive = (preset: "este_mes" | "mes_anterior" | "ultimos_7" | "ultimos_30" | "todo") => {
    if (preset === "todo") {
      return value.desde === null && value.hasta === null
    }

    const range = presetRanges[preset]
    return value.desde === range.desde && value.hasta === range.hasta
  }

  const applyPreset = (preset: "este_mes" | "mes_anterior" | "ultimos_7" | "ultimos_30" | "todo") => {
    if (preset === "este_mes") {
      onChange({
        desde: presetRanges.este_mes.desde,
        hasta: presetRanges.este_mes.hasta,
      })
      return
    }

    if (preset === "mes_anterior") {
      onChange({
        desde: presetRanges.mes_anterior.desde,
        hasta: presetRanges.mes_anterior.hasta,
      })
      return
    }

    if (preset === "ultimos_7") {
      onChange({
        desde: presetRanges.ultimos_7.desde,
        hasta: presetRanges.ultimos_7.hasta,
      })
      return
    }

    if (preset === "ultimos_30") {
      onChange({
        desde: presetRanges.ultimos_30.desde,
        hasta: presetRanges.ultimos_30.hasta,
      })
      return
    }

    onChange({ desde: null, hasta: null })
  }

  return (
    <div className="animate-fade-in-up animate-stagger-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-400">
          <CalendarRange className="size-3.5" />
          Rango de fechas
        </p>
        <SlidersHorizontal className="size-4 text-zinc-500" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-xs uppercase tracking-wider text-zinc-400">Desde</span>
          <Input
            type="date"
            className="border-white/10 bg-white/[0.02]"
            value={value.desde ?? ""}
            onChange={(event) => onChange({ ...value, desde: event.target.value || null })}
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs uppercase tracking-wider text-zinc-400">Hasta</span>
          <Input
            type="date"
            className="border-white/10 bg-white/[0.02]"
            value={value.hasta ?? ""}
            onChange={(event) => onChange({ ...value, hasta: event.target.value || null })}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]",
            isPresetActive("este_mes") && "border-white/25 bg-white/[0.12] text-zinc-100",
          )}
          onClick={() => applyPreset("este_mes")}
        >
          Este mes
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]",
            isPresetActive("mes_anterior") && "border-white/25 bg-white/[0.12] text-zinc-100",
          )}
          onClick={() => applyPreset("mes_anterior")}
        >
          Mes anterior
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]",
            isPresetActive("ultimos_7") && "border-white/25 bg-white/[0.12] text-zinc-100",
          )}
          onClick={() => applyPreset("ultimos_7")}
        >
          Ultimos 7 dias
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]",
            isPresetActive("ultimos_30") && "border-white/25 bg-white/[0.12] text-zinc-100",
          )}
          onClick={() => applyPreset("ultimos_30")}
        >
          Ultimos 30 dias
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className={cn(
            "border border-white/10 bg-white/[0.02] text-zinc-200 hover:bg-white/[0.08]",
            isPresetActive("todo") && "border-white/25 bg-white/[0.12] text-zinc-100",
          )}
          onClick={() => applyPreset("todo")}
        >
          Todo
        </Button>
      </div>
    </div>
  )
}
