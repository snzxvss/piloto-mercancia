"use client"

import { type FormEvent, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { MarginCalculator } from "@/components/ventas/MarginCalculator"
import { ProductSelector, type SelectedOrderProduct } from "@/components/ventas/ProductSelector"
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
import { calcularCostoEnvio } from "@/lib/calculations"
import { CIUDADES_POR_DEPARTAMENTO, METODOS_ENTREGA_LOCAL, TIPO_ENVIO_LABELS, TRANSPORTADORAS } from "@/lib/constants"
import type { MetodoEntregaLocal, ShippingPayer, ShippingRate, TipoEnvio } from "@/lib/types"
import { formatCOP } from "@/lib/utils"

type OrderFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

type ConfigLite = {
  comisionContraentregaPct: number
  margenMinimoAlerta: number
  quienPagaEnvioPorDefecto: ShippingPayer
  tarifasEnvio: ShippingRate[]
  transportadorasActivas: string[]
}

type FormValues = {
  clienteNombre: string
  clienteTelefono: string
  clienteDireccion: string
  ciudadDestino: string
  tipoEnvio: TipoEnvio
  metodoEntregaLocal: MetodoEntregaLocal
  costoEnvio: string
  quienPagaEnvio: ShippingPayer
  transportadora: string
  numeroGuia: string
  fechaPedido: string
  notas: string
}

const DEFAULT_COMISION = 5

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function initialValues(): FormValues {
  return {
    clienteNombre: "",
    clienteTelefono: "",
    clienteDireccion: "",
    ciudadDestino: "Barranquilla",
    tipoEnvio: "local",
    metodoEntregaLocal: "rappi",
    costoEnvio: "0",
    quienPagaEnvio: "comprador",
    transportadora: TRANSPORTADORAS[0],
    numeroGuia: "",
    fechaPedido: today(),
    notas: "",
  }
}

export function OrderForm({ open, onOpenChange, onSuccess }: OrderFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues)
  const [productos, setProductos] = useState<SelectedOrderProduct[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [comisionPct, setComisionPct] = useState(DEFAULT_COMISION)
  const [tarifasEnvio, setTarifasEnvio] = useState<ShippingRate[]>([])
  const [transportadoras, setTransportadoras] = useState<string[]>([...TRANSPORTADORAS])
  const [costoEnvioEditado, setCostoEnvioEditado] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }

    let active = true

    async function loadConfig() {
      try {
        const response = await fetch("/api/configuracion")
        if (!response.ok) {
          return
        }

        const config = (await response.json()) as ConfigLite
        if (!active) {
          return
        }

        setComisionPct(config.comisionContraentregaPct ?? DEFAULT_COMISION)
        setTarifasEnvio(config.tarifasEnvio ?? [])
        setTransportadoras(
          config.transportadorasActivas && config.transportadorasActivas.length > 0
            ? config.transportadorasActivas
            : [...TRANSPORTADORAS],
        )
        setValues((current) => ({
          ...current,
          quienPagaEnvio: config.quienPagaEnvioPorDefecto ?? current.quienPagaEnvio,
          transportadora: config.transportadorasActivas?.[0] ?? current.transportadora,
        }))
      } catch {
        // usar defaults locales
      }
    }

    void loadConfig()

    return () => {
      active = false
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      setValues(initialValues())
      setProductos([])
      setCostoEnvioEditado(false)
    }
  }, [open])

  const pesoTotal = useMemo(
    () => productos.reduce((acc, item) => acc + item.pesoKg * item.cantidad, 0),
    [productos],
  )

  const subtotal = useMemo(
    () => productos.reduce((acc, item) => acc + item.precioVenta * item.cantidad, 0),
    [productos],
  )

  const costoEnvioNumero = Number(values.costoEnvio) || 0

  useEffect(() => {
    if (
      costoEnvioEditado ||
      values.tipoEnvio !== "nacional" ||
      tarifasEnvio.length === 0 ||
      pesoTotal <= 0
    ) {
      return
    }

    const sugerido = calcularCostoEnvio(pesoTotal, tarifasEnvio, values.transportadora)
    if (sugerido !== null) {
      setValues((current) => ({ ...current, costoEnvio: String(sugerido) }))
    }
  }, [costoEnvioEditado, tarifasEnvio, pesoTotal, values.tipoEnvio, values.transportadora])

  function updateField<K extends keyof FormValues>(field: K, next: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: next }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (productos.length === 0) {
      toast.error("Debes agregar al menos un producto")
      return
    }

    if (!values.clienteNombre.trim() || !values.clienteTelefono.trim() || !values.clienteDireccion.trim()) {
      toast.error("Completa los datos del comprador")
      return
    }

    if (!values.fechaPedido) {
      toast.error("Selecciona la fecha del pedido")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/ordenes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          clienteNombre: values.clienteNombre.trim(),
          clienteTelefono: values.clienteTelefono.trim(),
          clienteDireccion: values.clienteDireccion.trim(),
          ciudadDestino: values.ciudadDestino.trim() || "Barranquilla",
          tipoEnvio: values.tipoEnvio,
          metodoEntregaLocal: values.tipoEnvio === "local" ? values.metodoEntregaLocal : undefined,
          items: productos.map((item) => ({ productId: item.productId, cantidad: item.cantidad })),
          costoEnvio: costoEnvioNumero,
          quienPagaEnvio: values.quienPagaEnvio,
          transportadora: values.tipoEnvio === "nacional" ? values.transportadora : undefined,
          numeroGuia: values.tipoEnvio === "nacional" ? values.numeroGuia.trim() : undefined,
          fechaPedido: values.fechaPedido,
          notas: values.notas.trim(),
        }),
      })

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string }
        toast.error(payload.error ?? "No se pudo crear la orden")
        return
      }

      toast.success("Orden creada")
      onOpenChange(false)
      onSuccess()
    } catch {
      toast.error("No se pudo crear la orden")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto border-zinc-800 bg-zinc-950 sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>Nueva orden</DialogTitle>
          <DialogDescription>Crea una venta y valida margen antes de confirmar.</DialogDescription>
        </DialogHeader>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5">
              <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">Datos del comprador</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="clienteNombre">Nombre</Label>
                    <Input
                      id="clienteNombre"
                      value={values.clienteNombre}
                      onChange={(event) => updateField("clienteNombre", event.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clienteTelefono">Telefono</Label>
                    <Input
                      id="clienteTelefono"
                      value={values.clienteTelefono}
                      onChange={(event) => updateField("clienteTelefono", event.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clienteDireccion">Direccion</Label>
                    <Input
                      id="clienteDireccion"
                      value={values.clienteDireccion}
                      onChange={(event) => updateField("clienteDireccion", event.target.value)}
                      required
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">Productos</h3>
                <ProductSelector value={productos} onChange={setProductos} />
              </section>

              <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">Envio</h3>

                <div className="grid gap-3 sm:grid-cols-2">
                   <div className="space-y-2">
                     <Label>Tipo de envio</Label>
                     <Select
                       value={values.tipoEnvio}
                       onValueChange={(value) => {
                         const tipoEnvio = value as TipoEnvio
                         setCostoEnvioEditado(false)
                         const ciudadesSorted = Object.keys(CIUDADES_POR_DEPARTAMENTO).sort()
                         const ciudadesNacional = ciudadesSorted.filter((c) => c !== "Barranquilla")
                         const nuevaCiudad = tipoEnvio === "local" ? "Barranquilla" : ciudadesNacional[0] || "Bogotá"
                         setValues((current) => ({
                           ...current,
                           tipoEnvio,
                           ciudadDestino: nuevaCiudad,
                         }))
                       }}
                     >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(TIPO_ENVIO_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                   <div className="space-y-2">
                     <Label htmlFor="ciudadDestino">Ciudad destino</Label>
                     {values.tipoEnvio === "local" ? (
                       <Input
                         id="ciudadDestino"
                         value={values.ciudadDestino}
                         disabled
                       />
                     ) : (
                       <Select
                         value={values.ciudadDestino}
                         onValueChange={(value) => updateField("ciudadDestino", value)}
                       >
                         <SelectTrigger id="ciudadDestino">
                           <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                           {Object.keys(CIUDADES_POR_DEPARTAMENTO)
                             .filter((c) => c !== "Barranquilla")
                             .sort()
                             .map((ciudad) => (
                               <SelectItem key={ciudad} value={ciudad}>
                                 {ciudad}
                               </SelectItem>
                             ))}
                         </SelectContent>
                       </Select>
                     )}
                   </div>

                  <div className="space-y-2">
                    <Label htmlFor="costoEnvio">Costo envio</Label>
                    <Input
                      id="costoEnvio"
                      type="number"
                      min={0}
                      step={100}
                      value={values.costoEnvio}
                      onChange={(event) => {
                        setCostoEnvioEditado(true)
                        updateField("costoEnvio", event.target.value)
                      }}
                    />
                    <p className="text-xs text-zinc-500">{formatCOP(costoEnvioNumero)}</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Quien paga envio</Label>
                    <Select
                      value={values.quienPagaEnvio}
                      onValueChange={(value) => updateField("quienPagaEnvio", value as ShippingPayer)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="comprador">Comprador</SelectItem>
                        <SelectItem value="vendedor">Vendedor</SelectItem>
                        <SelectItem value="dividido">Dividido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {values.tipoEnvio === "local" ? (
                  <div className="space-y-2">
                    <Label>Metodo de entrega local</Label>
                    <Select
                      value={values.metodoEntregaLocal}
                      onValueChange={(value) => updateField("metodoEntregaLocal", value as MetodoEntregaLocal)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(METODOS_ENTREGA_LOCAL).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Transportadora</Label>
                        <Select value={values.transportadora} onValueChange={(value) => updateField("transportadora", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {transportadoras.map((transportadora) => (
                              <SelectItem key={transportadora} value={transportadora}>
                                {transportadora}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="numeroGuia">Numero de guia</Label>
                        <Input
                          id="numeroGuia"
                          value={values.numeroGuia}
                          onChange={(event) => updateField("numeroGuia", event.target.value)}
                          placeholder="Opcional"
                        />
                      </div>
                    </div>
                  </>
                )}
              </section>

              <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">Fecha y notas</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="fechaPedido">Fecha pedido</Label>
                    <Input
                      id="fechaPedido"
                      type="date"
                      value={values.fechaPedido}
                      onChange={(event) => updateField("fechaPedido", event.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notas">Notas</Label>
                    <textarea
                      id="notas"
                      value={values.notas}
                      onChange={(event) => updateField("notas", event.target.value)}
                      className="min-h-[94px] w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none transition focus:border-zinc-600"
                      placeholder="Detalles de entrega, referencias, observaciones"
                    />
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-4">
              <MarginCalculator
                items={productos.map((item) => ({
                  precioVenta: item.precioVenta,
                  costoProducto: item.costoProducto,
                  cantidad: item.cantidad,
                }))}
                costoEnvio={costoEnvioNumero}
                quienPagaEnvio={values.quienPagaEnvio}
                comisionPct={comisionPct}
                subtotalActual={subtotal}
                pesoTotal={pesoTotal}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || productos.length === 0}>
              {isSubmitting ? "Guardando..." : "Crear orden"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
