"use client"

import { useMemo, useState } from "react"
import { CalendarDays, CircleDollarSign, Pencil, Tag, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { ExpenseForm } from "@/components/gastos/ExpenseForm"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TIPOS_GASTO_LABELS } from "@/lib/constants"
import type { Expense, ExpenseType } from "@/lib/types"
import { cn, formatCOP, formatDate } from "@/lib/utils"

type ExpenseListProps = {
  gastos: Expense[]
  onUpdated: () => void
}

type SortKey = "fecha" | "tipo" | "monto"
type SortDirection = "asc" | "desc"

const TYPE_BADGE_COLORS: Record<ExpenseType, string> = {
  compra_mercancia: "bg-indigo-500/20 text-indigo-200 border-indigo-500/30",
  envio: "bg-sky-500/20 text-sky-200 border-sky-500/30",
  devolucion: "bg-rose-500/20 text-rose-200 border-rose-500/30",
  empaque: "bg-amber-500/20 text-amber-200 border-amber-500/30",
  transporte: "bg-emerald-500/20 text-emerald-200 border-emerald-500/30",
  internet: "bg-violet-500/20 text-violet-200 border-violet-500/30",
  plataforma: "bg-orange-500/20 text-orange-200 border-orange-500/30",
  otro: "bg-zinc-500/20 text-zinc-200 border-zinc-500/30",
}

export function ExpenseList({ gastos, onUpdated }: ExpenseListProps) {
  const [sortKey, setSortKey] = useState<SortKey>("fecha")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)

  const sortedExpenses = useMemo(() => {
    const sorted = [...gastos]

    sorted.sort((a, b) => {
      const direction = sortDirection === "asc" ? 1 : -1

      if (sortKey === "monto") {
        return (a.monto - b.monto) * direction
      }

      if (sortKey === "tipo") {
        return a.tipo.localeCompare(b.tipo) * direction
      }

      return a.fecha.localeCompare(b.fecha) * direction
    })

    return sorted
  }, [gastos, sortDirection, sortKey])

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"))
      return
    }

    setSortKey(key)
    setSortDirection(key === "fecha" ? "desc" : "asc")
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Esta accion eliminara el gasto. Deseas continuar?")
    if (!confirmed) {
      return
    }

    try {
      const response = await fetch(`/api/gastos/${id}`, { method: "DELETE" })
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string }
        toast.error(payload.error ?? "No se pudo eliminar el gasto")
        return
      }

      toast.success("Gasto eliminado")
      onUpdated()
    } catch {
      toast.error("No se pudo eliminar el gasto")
    }
  }

  if (gastos.length === 0) {
    return (
      <Card className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
        <CardContent className="py-14 text-center text-sm text-zinc-400">No hay gastos en este periodo</CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {sortedExpenses.map((expense, index) => (
          <Card
            key={expense.id}
            className={cn(
              "animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
              index % 4 === 0 && "animate-stagger-1",
              index % 4 === 1 && "animate-stagger-2",
              index % 4 === 2 && "animate-stagger-3",
              index % 4 === 3 && "animate-stagger-4",
            )}
          >
            <CardContent className="space-y-3 pt-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm text-zinc-300">
                    <CalendarDays className="size-3.5 text-zinc-500" />
                    {formatDate(expense.fecha)}
                  </p>
                  <p className="mt-1 text-lg font-semibold text-zinc-100">{formatCOP(expense.monto)}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]"
                    onClick={() => setEditingExpense(expense)}
                  >
                    <Pencil className="size-4" />
                    <span className="sr-only">Editar gasto</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]"
                    onClick={() => handleDelete(expense.id)}
                  >
                    <Trash2 className="size-4" />
                    <span className="sr-only">Eliminar gasto</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Tag className="size-3.5 text-zinc-500" />
                <Badge className={TYPE_BADGE_COLORS[expense.tipo]}>{TIPOS_GASTO_LABELS[expense.tipo]}</Badge>
                {expense.tipo === "compra_mercancia" ? <Badge variant="secondary">Auto</Badge> : null}
              </div>

              <p className="text-sm text-zinc-200">{expense.descripcion}</p>

              {(expense.orderId || expense.supplierId) && (
                <div className="text-xs text-zinc-400">
                  {expense.orderId ? <p>Pedido: {expense.orderId}</p> : null}
                  {expense.supplierId ? <p>Proveedor: {expense.supplierId}</p> : null}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="animate-fade-in-up animate-stagger-2 hidden overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl md:block">
        <Table>
          <TableHeader className="bg-white/[0.02]">
            <TableRow className="border-white/[0.08] hover:bg-white/[0.02]">
              <TableHead>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 text-zinc-200 transition-colors hover:text-zinc-50"
                  onClick={() => toggleSort("fecha")}
                >
                  <CalendarDays className="size-3.5" />
                  Fecha
                </button>
              </TableHead>
              <TableHead>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 text-zinc-200 transition-colors hover:text-zinc-50"
                  onClick={() => toggleSort("tipo")}
                >
                  <Tag className="size-3.5" />
                  Tipo
                </button>
              </TableHead>
              <TableHead>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 text-zinc-200 transition-colors hover:text-zinc-50"
                  onClick={() => toggleSort("monto")}
                >
                  <CircleDollarSign className="size-3.5" />
                  Monto
                </button>
              </TableHead>
              <TableHead>Descripcion</TableHead>
              <TableHead>Relacionado</TableHead>
              <TableHead className="w-24 text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedExpenses.map((expense) => (
              <TableRow key={expense.id} className="border-white/[0.08] transition-colors hover:bg-white/[0.02]">
                <TableCell className="text-zinc-300">{formatDate(expense.fecha)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge className={TYPE_BADGE_COLORS[expense.tipo]}>{TIPOS_GASTO_LABELS[expense.tipo]}</Badge>
                    {expense.tipo === "compra_mercancia" ? <Badge variant="secondary">Auto</Badge> : null}
                  </div>
                </TableCell>
                <TableCell className="font-medium text-zinc-100">{formatCOP(expense.monto)}</TableCell>
                <TableCell className="max-w-xs truncate">{expense.descripcion}</TableCell>
                <TableCell className="text-xs text-zinc-400">
                  {expense.orderId ? <p>Pedido: {expense.orderId}</p> : null}
                  {expense.supplierId ? <p>Proveedor: {expense.supplierId}</p> : null}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]"
                      onClick={() => setEditingExpense(expense)}
                    >
                      <Pencil className="size-4" />
                      <span className="sr-only">Editar gasto</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.08]"
                      onClick={() => handleDelete(expense.id)}
                    >
                      <Trash2 className="size-4" />
                      <span className="sr-only">Eliminar gasto</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ExpenseForm
        mode="edit"
        open={Boolean(editingExpense)}
        expense={editingExpense}
        onOpenChange={(open) => {
          if (!open) {
            setEditingExpense(null)
          }
        }}
        onSuccess={() => {
          onUpdated()
          setEditingExpense(null)
        }}
      />
    </>
  )
}
