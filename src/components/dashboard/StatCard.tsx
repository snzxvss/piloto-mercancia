"use client"

import type { LucideIcon } from "lucide-react"
import { TrendingDown, TrendingUp } from "lucide-react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type StatCardProps = {
  title: string
  value: string
  icon: LucideIcon
  color?: "emerald" | "violet" | "amber" | "sky"
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
}

export function StatCard({
  title,
  value,
  icon,
  color = "violet",
  trend,
  className,
}: StatCardProps) {
  const Icon = icon

  const colorMap = {
    emerald: "from-emerald-400/80 via-emerald-500/75 to-emerald-700/90",
    violet: "from-violet-400/80 via-indigo-500/75 to-violet-700/90",
    amber: "from-amber-300/80 via-orange-400/75 to-amber-600/90",
    sky: "from-sky-300/85 via-cyan-400/75 to-blue-600/90",
  }

  return (
    <Card
      className={cn(
        "animate-pulse-glow gap-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
        className
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br shadow-lg",
          colorMap[color],
        )}
      >
        <Icon className="h-7 w-7 text-white" />
      </div>

      <div className="space-y-1">
        <p className="text-2xl font-bold text-zinc-100">{value}</p>
        <p className="text-sm text-zinc-400">{title}</p>
      </div>

      {trend ? (
        <div
          className={cn(
            "inline-flex items-center gap-1 text-sm font-medium",
            trend.isPositive ? "text-emerald-400" : "text-red-400"
          )}
        >
          {trend.isPositive ? (
            <TrendingUp className="h-4 w-4" />
          ) : (
            <TrendingDown className="h-4 w-4" />
          )}
          <span>{trend.value}%</span>
        </div>
      ) : null}
    </Card>
  )
}
