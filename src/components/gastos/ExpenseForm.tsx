"use client"

import { type FormEvent, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TIPOS_GASTO_LABELS } from "@/lib/constants"
import type { Expense, ExpenseType, Supplier } from "@/lib/types"
import { formatCOP } from "@/lib/utils"

type ExpenseFormProps = {
  mode: "create" | "edit"
  open: boolean
  expense?: Expense | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

type FormValues = {
  tipo: ExpenseType
  monto: string
  fecha: string
  descripcion: string
  orderId: string
  supplierId: string
}

const MANUAL_TYPES: ExpenseType[] = ["envio", "devolucion", "empaque", "transporte", "internet", "plataforma", "otro"]

function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10)
}

function buildInitialValues(mode: "create" | "edit", expense?: Expense | null): FormValues {
  if (mode === "edit" && expense) {
    return {
      tipo: expense.tipo,
      monto: String(expense.monto),
      fecha: expense.fecha.slice(0, 10),
      descripcion: expense.descripcion,
      orderId: expense.orderId ?? "",
      supplierId: expense.supplierId ?? "",
    }
  }

  return {
    tipo: "envio",
    monto: "",
    fecha: todayInputValue(),
    descripcion: "",
    orderId: "",
    supplierId: "",
  }
}

export function ExpenseForm({ mode, open, expense, onOpenChange, onSuccess }: ExpenseFormProps) {
  const [values, setValues] = useState<FormValues>(() => buildInitialValues(mode, expense))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [canSelectSupplier, setCanSelectSupplier] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }

    setValues(buildInitialValues(mode, expense))
  }, [open, mode, expense])

  useEffect(() => {
    let isMounted = true

    async function loadSuppliers() {
      try {
        const response = await fetch("/api/proveedores")
        if (!response.ok) {
          if (isMounted) {
            setCanSelectSupplier(false)
            setSuppliers([])
          }
          return
        }

        const data = (await response.json()) as { proveedores?: Supplier[] } | Supplier[]
        const supplierList = Array.isArray(data) ? data : Array.isArray(data.proveedores) ? data.proveedores : []

        if (isMounted) {
          setCanSelectSupplier(supplierList.length > 0)
          setSuppliers(supplierList)
        }
      } catch {
        if (isMounted) {
          setCanSelectSupplier(false)
          setSuppliers([])
        }
      }
    }

    if (open) {
      void loadSuppliers()
    }

    return () => {
      isMounted = false
    }
  }, [open])

  const amountPreview = useMemo(() => {
    const amount = Number(values.monto)
    if (!values.monto || Number.isNaN(amount) || amount <= 0) {
      return "$0"
    }
    return formatCOP(amount)
  }, [values.monto])

  const isAutoExpense = mode === "edit" && expense?.tipo === "compra_mercancia"
  const availableTypes = isAutoExpense ? (["compra_mercancia"] as ExpenseType[]) : MANUAL_TYPES

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const monto = Number(values.monto)
    if (Number.isNaN(monto) || monto <= 0) {
      toast.error("El monto debe ser mayor a 0")
      return
    }

    if (!values.descripcion.trim()) {
      toast.error("La descripcion es obligatoria")
      return
    }

    if (!values.fecha) {
      toast.error("La fecha es obligatoria")
      return
    }

    setIsSubmitting(true)

    try {
      const endpoint = mode === "create" ? "/api/gastos" : `/api/gastos/${expense?.id}`
      const method = mode === "create" ? "POST" : "PATCH"

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: values.tipo,
          monto,
          fecha: values.fecha,
          descripcion: values.descripcion.trim(),
          orderId: values.orderId || undefined,
          supplierId: values.supplierId || undefined,
        }),
      })

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string }
        toast.error(payload.error ?? "No se pudo guardar el gasto")
        return
      }

      toast.success(mode === "create" ? "Gasto creado" : "Gasto actualizado")
      onOpenChange(false)
      onSuccess()
    } catch {
      toast.error("No se pudo guardar el gasto")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-zinc-800 bg-zinc-950 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Nuevo gasto" : "Editar gasto"}</DialogTitle>
          <DialogDescription>
            Registra gastos manuales y asigna fecha para afectar un periodo especifico.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo</Label>
            <Select
              value={values.tipo}
              onValueChange={(value) => setValues((current) => ({ ...current, tipo: value as ExpenseType }))}
              disabled={isAutoExpense}
            >
              <SelectTrigger id="tipo" className="w-full">
                <SelectValue placeholder="Selecciona un tipo" />
              </SelectTrigger>
              <SelectContent>
                {availableTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {TIPOS_GASTO_LABELS[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="monto">Monto</Label>
              <Input
                id="monto"
                type="number"
                min={1}
                step={100}
                placeholder="50000"
                value={values.monto}
                onChange={(event) => setValues((current) => ({ ...current, monto: event.target.value }))}
                required
              />
              <p className="text-xs text-zinc-500">{amountPreview}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fecha">Fecha</Label>
              <Input
                id="fecha"
                type="date"
                value={values.fecha}
                onChange={(event) => setValues((current) => ({ ...current, fecha: event.target.value }))}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripcion</Label>
            <Input
              id="descripcion"
              value={values.descripcion}
              onChange={(event) => setValues((current) => ({ ...current, descripcion: event.target.value }))}
              placeholder="Ej: Insumos para empaque"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="orderId">Pedido (opcional)</Label>
            <Select
              value={values.orderId || "none"}
              onValueChange={(value) => setValues((current) => ({ ...current, orderId: value === "none" ? "" : value }))}
              disabled
            >
              <SelectTrigger id="orderId" className="w-full">
                <SelectValue placeholder="Sin pedidos disponibles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin pedidos disponibles</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {canSelectSupplier ? (
            <div className="space-y-2">
              <Label htmlFor="supplierId">Proveedor (opcional)</Label>
              <Select
                value={values.supplierId || "none"}
                onValueChange={(value) => setValues((current) => ({ ...current, supplierId: value === "none" ? "" : value }))}
              >
                <SelectTrigger id="supplierId" className="w-full">
                  <SelectValue placeholder="Selecciona un proveedor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin proveedor</SelectItem>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : mode === "create" ? "Crear gasto" : "Guardar cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
