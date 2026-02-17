"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Plus, Receipt } from "lucide-react"

import { DateRangeFilter, type DateRangeValue } from "@/components/gastos/DateRangeFilter"
import { ExpenseForm } from "@/components/gastos/ExpenseForm"
import { ExpenseList } from "@/components/gastos/ExpenseList"
import { ExpenseSummary, type ExpenseSummaryData } from "@/components/gastos/ExpenseSummary"
import { Toaster } from "@/components/ui/sonner"
import { Button } from "@/components/ui/button"
import type { Expense } from "@/lib/types"

type ExpensesResponse = {
  gastos: Expense[]
  resumen: ExpenseSummaryData
}

const EMPTY_SUMMARY: ExpenseSummaryData = {
  total: 0,
  porTipo: {},
  cantidad: 0,
}

export default function GastosPage() {
  const [filters, setFilters] = useState<DateRangeValue>({ desde: null, hasta: null })
  const [gastos, setGastos] = useState<Expense[]>([])
  const [resumen, setResumen] = useState<ExpenseSummaryData>(EMPTY_SUMMARY)
  const [loading, setLoading] = useState(true)
  const [openCreateDialog, setOpenCreateDialog] = useState(false)

  const queryString = useMemo(() => {
    const params = new URLSearchParams()
    if (filters.desde) {
      params.set("desde", filters.desde)
    }
    if (filters.hasta) {
      params.set("hasta", filters.hasta)
    }

    const query = params.toString()
    return query.length > 0 ? `?${query}` : ""
  }, [filters.desde, filters.hasta])

  const loadExpenses = useCallback(async () => {
    setLoading(true)

    try {
      const response = await fetch(`/api/gastos${queryString}`)
      if (!response.ok) {
        setGastos([])
        setResumen(EMPTY_SUMMARY)
        return
      }

      const data = (await response.json()) as ExpensesResponse
      setGastos(data.gastos)
      setResumen(data.resumen)
    } catch {
      setGastos([])
      setResumen(EMPTY_SUMMARY)
    } finally {
      setLoading(false)
    }
  }, [queryString])

  useEffect(() => {
    void loadExpenses()
  }, [loadExpenses])

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="animate-fade-in-up flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="animate-pulse-glow flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-emerald-400/80 via-emerald-500/75 to-emerald-700/90 shadow-lg">
            <Receipt className="size-6 text-white" />
          </div>

          <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Gastos</h1>
          <p className="mt-1 text-sm text-zinc-400">Control de gastos automaticos y manuales por periodo.</p>
          </div>
        </div>

        <Button onClick={() => setOpenCreateDialog(true)} className="gap-2">
          <Plus className="size-4" />
          Nuevo gasto
        </Button>
      </header>

      <DateRangeFilter value={filters} onChange={setFilters} />

      <ExpenseSummary resumen={resumen} />

      {loading ? (
        <div className="animate-fade-in-up animate-stagger-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
          Cargando gastos...
        </div>
      ) : (
        <ExpenseList gastos={gastos} onUpdated={loadExpenses} />
      )}

      <ExpenseForm
        mode="create"
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
        onSuccess={loadExpenses}
      />
      <Toaster />
    </main>
  )
}
