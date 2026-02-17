"use client"

import { endOfMonth, endOfQuarter, endOfYear, format, startOfMonth, startOfQuarter, startOfYear, subMonths } from "date-fns"
import { CalendarRange, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export type DateRangeValue = {
  desde: string | null
  hasta: string | null
}

type PeriodPreset = "este_mes" | "mes_anterior" | "trimestre_actual" | "este_ano" | "todo"

type ReportFiltersProps = {
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
}

function formatDateInput(value: Date): string {
  return format(value, "yyyy-MM-dd")
}

export function ReportFilters({ value, onChange }: ReportFiltersProps) {
  const presets: Array<{ id: PeriodPreset; label: string; isSecondary?: boolean }> = [
    { id: "este_mes", label: "Este mes" },
    { id: "mes_anterior", label: "Mes anterior" },
    { id: "trimestre_actual", label: "Trimestre actual" },
    { id: "este_ano", label: "Este año" },
    { id: "todo", label: "Todo", isSecondary: true },
  ]

  const applyPreset = (preset: PeriodPreset) => {
    const today = new Date()

    if (preset === "este_mes") {
      onChange({
        desde: formatDateInput(startOfMonth(today)),
        hasta: formatDateInput(endOfMonth(today)),
      })
      return
    }

    if (preset === "mes_anterior") {
      const previousMonth = subMonths(today, 1)
      onChange({
        desde: formatDateInput(startOfMonth(previousMonth)),
        hasta: formatDateInput(endOfMonth(previousMonth)),
      })
      return
    }

    if (preset === "trimestre_actual") {
      onChange({
        desde: formatDateInput(startOfQuarter(today)),
        hasta: formatDateInput(endOfQuarter(today)),
      })
      return
    }

    if (preset === "este_ano") {
      onChange({
        desde: formatDateInput(startOfYear(today)),
        hasta: formatDateInput(endOfYear(today)),
      })
      return
    }

    onChange({ desde: null, hasta: null })
  }

  return (
    <section className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl">
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-cyan-300/85 via-sky-400/75 to-blue-600/90 shadow-lg">
            <CalendarRange className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400">Filtros</p>
            <p className="text-sm font-medium text-zinc-100">Rango de fechas</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-400">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Presets rapidos
        </div>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-xs uppercase tracking-wider text-zinc-400">Desde</span>
          <Input
            type="date"
            value={value.desde ?? ""}
            onChange={(event) => onChange({ ...value, desde: event.target.value || null })}
            className="border-white/10 bg-white/[0.03]"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs uppercase tracking-wider text-zinc-400">Hasta</span>
          <Input
            type="date"
            value={value.hasta ?? ""}
            onChange={(event) => onChange({ ...value, hasta: event.target.value || null })}
            className="border-white/10 bg-white/[0.03]"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            variant={preset.isSecondary ? "secondary" : "outline"}
            size="sm"
            className={cn(
              "border-white/15 bg-white/[0.03] text-zinc-100 hover:bg-white/[0.08]",
              preset.isSecondary && "border-white/10 bg-white/[0.06]",
            )}
            onClick={() => applyPreset(preset.id)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </section>
  )
}
