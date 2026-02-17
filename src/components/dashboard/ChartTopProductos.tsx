"use client"

import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCOP } from "@/lib/utils"

type TopProductoItem = {
  nombre: string
  ganancia: number
  ventas: number
}

type ChartTopProductosProps = {
  data: TopProductoItem[]
}

export function ChartTopProductos({ data }: ChartTopProductosProps) {
  const chartData = useMemo(
    () =>
      data.map((item) => ({
        ...item,
        nombreCorto: item.nombre.length > 20 ? `${item.nombre.slice(0, 20)}...` : item.nombre,
      })),
    [data],
  )

  return (
    <Card className="animate-fade-in-up border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-zinc-100">Top productos por ganancia</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed border-zinc-800 text-sm text-zinc-500">
            Sin productos entregados para mostrar.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 8 }}>
              <defs>
                <linearGradient id="topProductosGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#27272a" strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fill: "#a1a1aa", fontSize: 12 }} tickFormatter={(value: number) => formatCOP(value)} />
              <YAxis
                type="category"
                dataKey="nombreCorto"
                width={130}
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(value, _name, payload) => [formatCOP(Number(value ?? 0)), `Ganancia (${payload?.payload?.ventas ?? 0} ventas)`]}
                contentStyle={{ backgroundColor: "#27272a", border: "1px solid rgba(255,255,255,0.1)" }}
                labelStyle={{ color: "#f4f4f5" }}
              />
              <Bar dataKey="ganancia" name="Ganancia" fill="url(#topProductosGradient)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
