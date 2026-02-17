"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { endOfMonth, format, startOfMonth } from "date-fns"
import { BarChart3, Download } from "lucide-react"

import { CityReport, type CityReportRow } from "@/components/reportes/CityReport"
import { ExpensesReport, type ExpenseCategoryReport } from "@/components/reportes/ExpensesReport"
import { FinancialSummary, type FinancialSummaryData } from "@/components/reportes/FinancialSummary"
import { ProfitabilityTable, type ProfitabilityRow } from "@/components/reportes/ProfitabilityTable"
import { ReportFilters, type DateRangeValue } from "@/components/reportes/ReportFilters"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type ProfitabilityResponse = {
  productos: ProfitabilityRow[]
}

type ExpensesResponse = {
  categorias: ExpenseCategoryReport[]
  totalGastos: number
}

type CityResponse = {
  ciudades: CityReportRow[]
}

const EMPTY_SUMMARY: FinancialSummaryData = {
  totalIngresos: 0,
  totalGastos: 0,
  gananciaNeta: 0,
  margenPromedio: 0,
  totalVentas: 0,
  totalDevoluciones: 0,
}

const EMPTY_EXPENSES: ExpensesResponse = {
  categorias: [],
  totalGastos: 0,
}

function formatDateInput(value: Date): string {
  return format(value, "yyyy-MM-dd")
}

function buildQuery(range: DateRangeValue, tipo?: "resumen" | "rentabilidad" | "gastos" | "ciudades"): string {
  const params = new URLSearchParams()

  if (range.desde) {
    params.set("desde", range.desde)
  }

  if (range.hasta) {
    params.set("hasta", range.hasta)
  }

  if (tipo) {
    params.set("tipo", tipo)
  }

  const query = params.toString()
  return query ? `?${query}` : ""
}

function downloadReportJSON(data: unknown, tipo: "rentabilidad" | "gastos" | "ciudades", range: DateRangeValue) {
  const desde = range.desde ?? "todo"
  const hasta = range.hasta ?? "todo"
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = `reporte-${tipo}-${desde}-${hasta}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export default function ReportesPage() {
  const today = useMemo(() => new Date(), [])
  const [filters, setFilters] = useState<DateRangeValue>({
    desde: formatDateInput(startOfMonth(today)),
    hasta: formatDateInput(endOfMonth(today)),
  })

  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<FinancialSummaryData>(EMPTY_SUMMARY)
  const [profitability, setProfitability] = useState<ProfitabilityRow[]>([])
  const [expenses, setExpenses] = useState<ExpensesResponse>(EMPTY_EXPENSES)
  const [cities, setCities] = useState<CityReportRow[]>([])

  const queryMap = useMemo(
    () => ({
      resumen: buildQuery(filters, "resumen"),
      rentabilidad: buildQuery(filters, "rentabilidad"),
      gastos: buildQuery(filters, "gastos"),
      ciudades: buildQuery(filters, "ciudades"),
    }),
    [filters],
  )

  const loadReports = useCallback(async () => {
    setLoading(true)

    try {
      const [summaryResponse, profitabilityResponse, expensesResponse, citiesResponse] = await Promise.all([
        fetch(`/api/reportes${queryMap.resumen}`),
        fetch(`/api/reportes${queryMap.rentabilidad}`),
        fetch(`/api/reportes${queryMap.gastos}`),
        fetch(`/api/reportes${queryMap.ciudades}`),
      ])

      if (!summaryResponse.ok || !profitabilityResponse.ok || !expensesResponse.ok || !citiesResponse.ok) {
        setSummary(EMPTY_SUMMARY)
        setProfitability([])
        setExpenses(EMPTY_EXPENSES)
        setCities([])
        return
      }

      const [summaryData, profitabilityData, expensesData, citiesData] = await Promise.all([
        summaryResponse.json() as Promise<FinancialSummaryData>,
        profitabilityResponse.json() as Promise<ProfitabilityResponse>,
        expensesResponse.json() as Promise<ExpensesResponse>,
        citiesResponse.json() as Promise<CityResponse>,
      ])

      setSummary(summaryData)
      setProfitability(profitabilityData.productos ?? [])
      setExpenses({
        categorias: expensesData.categorias ?? [],
        totalGastos: expensesData.totalGastos ?? 0,
      })
      setCities(citiesData.ciudades ?? [])
    } catch {
      setSummary(EMPTY_SUMMARY)
      setProfitability([])
      setExpenses(EMPTY_EXPENSES)
      setCities([])
    } finally {
      setLoading(false)
    }
  }, [queryMap.ciudades, queryMap.gastos, queryMap.rentabilidad, queryMap.resumen])

  useEffect(() => {
    void loadReports()
  }, [loadReports])

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="animate-fade-in-up flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="animate-pulse-glow flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-violet-400/80 via-indigo-500/75 to-violet-700/90 shadow-lg">
            <BarChart3 className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Reportes</h1>
            <p className="mt-1 text-sm text-zinc-400">Analisis financiero por periodo: rentabilidad, gastos y desempeno por ciudad.</p>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs uppercase tracking-wider text-zinc-400">
          Panel analitico
        </span>
      </header>

      <div className="animate-fade-in-up animate-stagger-1">
        <ReportFilters value={filters} onChange={setFilters} />
      </div>

      <div className="animate-fade-in-up animate-stagger-2">
        <FinancialSummary resumen={summary} />
      </div>

      {loading ? (
        <div className="animate-fade-in-up animate-stagger-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-10 text-center text-sm text-zinc-400 backdrop-blur-xl">
          Cargando reportes...
        </div>
      ) : (
        <Tabs defaultValue="rentabilidad" className="animate-fade-in-up animate-stagger-3 space-y-4">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 backdrop-blur-xl">
            <TabsTrigger value="rentabilidad" className="data-[state=active]:bg-white/10 data-[state=active]:text-zinc-100">
              Rentabilidad
            </TabsTrigger>
            <TabsTrigger value="gastos" className="data-[state=active]:bg-white/10 data-[state=active]:text-zinc-100">
              Gastos
            </TabsTrigger>
            <TabsTrigger value="ciudades" className="data-[state=active]:bg-white/10 data-[state=active]:text-zinc-100">
              Ciudades
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rentabilidad" className="space-y-3">
            <div className="flex justify-end">
              <Button
                variant="outline"
                className="border-white/15 bg-white/[0.03] text-zinc-100 hover:bg-white/[0.08]"
                onClick={() => downloadReportJSON({ productos: profitability }, "rentabilidad", filters)}
              >
                <Download className="mr-2 h-4 w-4" />
                Exportar JSON
              </Button>
            </div>
            <ProfitabilityTable productos={profitability} />
          </TabsContent>

          <TabsContent value="gastos" className="space-y-3">
            <div className="flex justify-end">
              <Button
                variant="outline"
                className="border-white/15 bg-white/[0.03] text-zinc-100 hover:bg-white/[0.08]"
                onClick={() => downloadReportJSON({ categorias: expenses.categorias, totalGastos: expenses.totalGastos }, "gastos", filters)}
              >
                <Download className="mr-2 h-4 w-4" />
                Exportar JSON
              </Button>
            </div>
            <ExpensesReport categorias={expenses.categorias} totalGastos={expenses.totalGastos} />
          </TabsContent>

          <TabsContent value="ciudades" className="space-y-3">
            <div className="flex justify-end">
              <Button
                variant="outline"
                className="border-white/15 bg-white/[0.03] text-zinc-100 hover:bg-white/[0.08]"
                onClick={() => downloadReportJSON({ ciudades: cities }, "ciudades", filters)}
              >
                <Download className="mr-2 h-4 w-4" />
                Exportar JSON
              </Button>
            </div>
            <CityReport ciudades={cities} />
          </TabsContent>
        </Tabs>
      )}
    </main>
  )
}
