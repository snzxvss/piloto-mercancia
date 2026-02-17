"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Product } from "@/lib/types"
import { formatCOP } from "@/lib/utils"

export type SelectedOrderProduct = {
  productId: string
  nombre: string
  precioVenta: number
  costoProducto: number
  pesoKg: number
  cantidad: number
  stockActual: number
}

type ProductSelectorProps = {
  value: SelectedOrderProduct[]
  onChange: (items: SelectedOrderProduct[]) => void
}

export function ProductSelector({ value, onChange }: ProductSelectorProps) {
  const [query, setQuery] = useState("")
  const [productos, setProductos] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadProducts() {
      setIsLoading(true)
      try {
        const response = await fetch("/api/productos?estado=publicado")
        if (!response.ok) {
          if (active) {
            setProductos([])
          }
          return
        }

        const data = (await response.json()) as Product[]
        if (active) {
          setProductos(data.filter((product) => product.estado === "publicado" && product.stockActual > 0))
        }
      } catch {
        if (active) {
          setProductos([])
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadProducts()

    return () => {
      active = false
    }
  }, [])

  const selectedIds = useMemo(() => new Set(value.map((item) => item.productId)), [value])

  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) {
      return productos.slice(0, 8)
    }

    return productos
      .filter((product) => product.nombre.toLowerCase().includes(normalized))
      .slice(0, 8)
  }, [productos, query])

  function handleAdd(product: Product) {
    if (selectedIds.has(product.id)) {
      return
    }

    onChange([
      ...value,
      {
        productId: product.id,
        nombre: product.nombre,
        precioVenta: product.precioVenta,
        costoProducto: product.costoProducto,
        pesoKg: product.pesoKg,
        cantidad: 1,
        stockActual: product.stockActual,
      },
    ])
  }

  function handleQuantityChange(productId: string, cantidad: number) {
    onChange(
      value.map((item) =>
        item.productId === productId
          ? {
              ...item,
              cantidad:
                Number.isFinite(cantidad) && cantidad > 0
                  ? Math.min(item.stockActual, Math.max(1, Math.floor(cantidad)))
                  : 1,
            }
          : item,
      ),
    )
  }

  function handleRemove(productId: string) {
    onChange(value.filter((item) => item.productId !== productId))
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-zinc-200">Buscar producto</label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-zinc-500" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ej: Bolso marfil"
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60">
        {isLoading ? (
          <p className="p-4 text-sm text-zinc-400">Cargando productos disponibles...</p>
        ) : matches.length === 0 ? (
          <p className="p-4 text-sm text-zinc-500">Sin coincidencias para la busqueda actual.</p>
        ) : (
          <ul className="max-h-56 overflow-y-auto">
            {matches.map((product) => {
              const isSelected = selectedIds.has(product.id)

              return (
                <li key={product.id} className="flex items-center justify-between border-b border-zinc-800/70 p-3 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-zinc-100">{product.nombre}</p>
                    <p className="text-xs text-zinc-400">
                      {formatCOP(product.precioVenta)} · Stock {product.stockActual}
                    </p>
                  </div>
                  <Button size="sm" variant={isSelected ? "secondary" : "default"} onClick={() => handleAdd(product)} disabled={isSelected}>
                    {isSelected ? "Agregado" : "Agregar"}
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-200">Productos agregados</p>
        {value.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 p-4 text-sm text-zinc-500">
            Agrega al menos un producto para crear la orden.
          </div>
        ) : (
          <div className="space-y-2">
            {value.map((item) => (
              <div
                key={item.productId}
                className="grid grid-cols-1 gap-3 rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 md:grid-cols-[1fr_110px_120px_auto] md:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-100">{item.nombre}</p>
                  <p className="text-xs text-zinc-400">
                    {formatCOP(item.precioVenta)} c/u · Costo {formatCOP(item.costoProducto)}
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Cantidad</label>
                  <Input
                    type="number"
                    min={1}
                    max={item.stockActual}
                    value={item.cantidad}
                    onChange={(event) => handleQuantityChange(item.productId, Number(event.target.value))}
                  />
                </div>

                <div>
                  <p className="text-xs text-zinc-400">Subtotal</p>
                  <p className="text-sm font-semibold text-zinc-100">{formatCOP(item.precioVenta * item.cantidad)}</p>
                </div>

                <div className="flex items-end justify-end">
                  <Button type="button" variant="ghost" size="icon" onClick={() => handleRemove(item.productId)}>
                    <X className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
