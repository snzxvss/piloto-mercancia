"use client"

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCOP } from "@/lib/utils"

type VentasCiudadItem = {
  ciudad: string
  ventas: number
  ingresos: number
}

type ChartVentasCiudadProps = {
  data: VentasCiudadItem[]
}

const PIE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
]

export function ChartVentasCiudad({ data }: ChartVentasCiudadProps) {
  return (
    <Card className="animate-fade-in-up border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-zinc-100">Ventas por ciudad</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed border-zinc-800 text-sm text-zinc-500">
            Sin ventas disponibles.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                dataKey="ventas"
                nameKey="ciudad"
                cx="50%"
                cy="45%"
                outerRadius={90}
                label={({ payload }) => `${payload?.ciudad ?? ""} (${payload?.ventas ?? 0})`}
              >
                {data.map((item, index) => (
                  <Cell key={item.ciudad} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, payload) => {
                  const ingresos = Number(payload?.payload?.ingresos ?? 0)
                  return [`${Number(value ?? 0)} ventas | ${formatCOP(ingresos)}`, "Total"]
                }}
                contentStyle={{ backgroundColor: "#27272a", border: "1px solid rgba(255,255,255,0.1)" }}
                labelStyle={{ color: "#f4f4f5" }}
              />
              <Legend verticalAlign="bottom" wrapperStyle={{ color: "#d4d4d8" }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
