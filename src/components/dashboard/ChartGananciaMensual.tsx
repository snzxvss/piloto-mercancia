"use client"

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCOP } from "@/lib/utils"

type GananciaMensualItem = {
  mes: string
  ganancia: number
  ingresos: number
  gastos: number
}

type ChartGananciaMensualProps = {
  data: GananciaMensualItem[]
}

export function ChartGananciaMensual({ data }: ChartGananciaMensualProps) {
  return (
    <Card className="animate-fade-in-up border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-zinc-100">Ganancia mensual</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed border-zinc-800 text-sm text-zinc-500">
            Sin datos para este periodo.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ left: 8, right: 8 }}>
              <CartesianGrid stroke="#27272a" strokeDasharray="3 3" />
              <XAxis dataKey="mes" tick={{ fill: "#a1a1aa", fontSize: 12 }} tickLine={false} axisLine={{ stroke: "#3f3f46" }} />
              <YAxis
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: "#3f3f46" }}
                tickFormatter={(value: number) => formatCOP(value)}
              />
              <Tooltip
                formatter={(value) => formatCOP(Number(value ?? 0))}
                contentStyle={{ backgroundColor: "#27272a", border: "1px solid rgba(255,255,255,0.1)" }}
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
                labelStyle={{ color: "#f4f4f5" }}
              />
              <Legend wrapperStyle={{ color: "#d4d4d8" }} />
              <Bar dataKey="ingresos" name="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="gastos" name="Gastos" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ganancia" name="Ganancia" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
