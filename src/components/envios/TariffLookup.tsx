"use client"

import { useEffect, useState } from "react"
import { Calculator, Search, Truck, Weight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { ShippingRate } from "@/lib/types"
import { cn, formatCOP } from "@/lib/utils"

type ConfigLite = {
  tarifasEnvio?: ShippingRate[]
}

type TariffResult = {
  transportadora: string
  tarifa: number
}

export function TariffLookup() {
  const [transportadora, setTransportadora] = useState("todas")
  const [transportadoras, setTransportadoras] = useState<string[]>([])
  const [tarifasEnvio, setTarifasEnvio] = useState<ShippingRate[]>([])
  const [peso, setPeso] = useState("1")
  const [resultados, setResultados] = useState<TariffResult[]>([])
  const [consultado, setConsultado] = useState(false)
  const [consultando, setConsultando] = useState(false)

  useEffect(() => {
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

        const tarifas = config.tarifasEnvio ?? []
        setTarifasEnvio(tarifas)
        setTransportadoras(Array.from(new Set(tarifas.map((item) => item.transportadora))).sort())
      } catch {
        setTarifasEnvio([])
        setTransportadoras([])
      }
    }

    void loadConfig()

    return () => {
      active = false
    }
  }, [])

  async function handleConsultar() {
    const pesoNumero = Number(peso)
    if (!Number.isFinite(pesoNumero) || pesoNumero <= 0) {
      setResultados([])
      setConsultado(true)
      return
    }

    setConsultando(true)

    try {
      const candidatas = tarifasEnvio
        .filter((tarifa) => (transportadora === "todas" ? true : tarifa.transportadora === transportadora))
        .filter((tarifa) => pesoNumero <= tarifa.pesoMaxKg)
        .sort((a, b) => a.pesoMaxKg - b.pesoMaxKg)

      const porTransportadora = new Map<string, TariffResult>()

      for (const tarifa of candidatas) {
        if (!porTransportadora.has(tarifa.transportadora)) {
          porTransportadora.set(tarifa.transportadora, {
            transportadora: tarifa.transportadora,
            tarifa: tarifa.tarifa,
          })
        }
      }

      setResultados(Array.from(porTransportadora.values()))
    } catch {
      setResultados([])
    } finally {
      setConsultado(true)
      setConsultando(false)
    }
  }

  return (
    <Card className="animate-fade-in-up animate-stagger-3 rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <CardHeader className="pb-3">
        <CardTitle className="inline-flex items-center gap-2 text-base text-zinc-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-br from-violet-400/80 via-indigo-500/75 to-violet-700/90 shadow-lg">
            <Calculator className="size-4 text-white" />
          </span>
          Consulta rapida de tarifas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
            <Truck className="size-3.5" />
            Transportadora
          </label>
          <Select value={transportadora} onValueChange={setTransportadora}>
            <SelectTrigger className="border-white/10 bg-white/[0.02]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem>
              {transportadoras.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400">
            <Weight className="size-3.5" />
            Peso (kg)
          </label>
          <Input
            className="border-white/10 bg-white/[0.02]"
            type="number"
            min={0.1}
            step={0.1}
            value={peso}
            onChange={(event) => setPeso(event.target.value)}
          />
        </div>

        <Button onClick={() => void handleConsultar()} disabled={consultando} className="w-full gap-2 shadow-lg shadow-indigo-900/30">
          <Search className="size-4" />
          {consultando ? "Consultando..." : "Consultar tarifa"}
        </Button>

        {consultado ? (
          resultados.length > 0 ? (
            <div className="space-y-2 rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
              {resultados.map((resultado) => (
                <p
                  key={resultado.transportadora}
                  className={cn(
                    "rounded-md border border-white/5 bg-white/[0.02] px-2.5 py-2 text-sm text-zinc-200",
                    "transition-colors hover:border-white/15 hover:bg-white/[0.05]",
                  )}
                >
                  <span className="font-medium">{resultado.transportadora}:</span> {formatCOP(resultado.tarifa)}
                </p>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-white/15 bg-white/[0.02] p-3 text-sm text-zinc-400">
              No hay tarifa configurada para estos parametros
            </p>
          )
        ) : null}
      </CardContent>
    </Card>
  )
}
