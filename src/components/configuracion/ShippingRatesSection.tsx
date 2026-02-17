"use client";

import { useEffect, useMemo, useState } from "react";
import { Truck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TRANSPORTADORAS } from "@/lib/constants";
import type { AppConfig, ShippingRate } from "@/lib/types";

type ShippingRatesSectionProps = {
  config: AppConfig;
  onGuardar: (updates: Partial<AppConfig>) => Promise<void>;
};

const TRANSPORTADORAS_BASE = TRANSPORTADORAS.filter((transportadora) => transportadora !== "Otra");

function createNewRate(transportadora: string): ShippingRate {
  return {
    pesoMaxKg: 1,
    tarifa: 0,
    transportadora,
  };
}

export function ShippingRatesSection({ config, onGuardar }: ShippingRatesSectionProps) {
  const [tarifasEnvio, setTarifasEnvio] = useState<ShippingRate[]>(config.tarifasEnvio);
  const [transportadorasActivas, setTransportadorasActivas] = useState<string[]>(config.transportadorasActivas);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    setTarifasEnvio(config.tarifasEnvio);
    setTransportadorasActivas(config.transportadorasActivas);
  }, [config.tarifasEnvio, config.transportadorasActivas]);

  const opcionesTransportadoras = useMemo(() => {
    const unique = new Set([...TRANSPORTADORAS_BASE, ...transportadorasActivas]);
    return Array.from(unique);
  }, [transportadorasActivas]);

  const actualizarTarifa = (index: number, cambios: Partial<ShippingRate>) => {
    setTarifasEnvio((prev) => prev.map((tarifa, idx) => (idx === index ? { ...tarifa, ...cambios } : tarifa)));
  };

  const agregarFila = () => {
    const transportadora = transportadorasActivas[0] ?? TRANSPORTADORAS_BASE[0];
    setTarifasEnvio((prev) => [...prev, createNewRate(transportadora)]);
  };

  const eliminarFila = (index: number) => {
    setTarifasEnvio((prev) => prev.filter((_, idx) => idx !== index));
  };

  const toggleTransportadora = (transportadora: string, checked: boolean) => {
    setTransportadorasActivas((prev) => {
      if (checked) {
        return prev.includes(transportadora) ? prev : [...prev, transportadora];
      }

      return prev.filter((item) => item !== transportadora);
    });
  };

  const handleSave = async () => {
    if (transportadorasActivas.length === 0) {
      toast.error("Activa al menos una transportadora.");
      return;
    }

    if (tarifasEnvio.some((item) => !transportadorasActivas.includes(item.transportadora))) {
      toast.error("Cada tarifa debe usar una transportadora activa.");
      return;
    }

    try {
      setGuardando(true);
      await onGuardar({ tarifasEnvio, transportadorasActivas });
      toast.success("Configuracion de envios guardada");
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo guardar la configuracion de envios.";
      toast.error(message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Card className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-zinc-100">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-sky-300/85 via-cyan-400/75 to-blue-600/90 shadow-lg">
            <Truck className="h-5 w-5 text-white" />
          </span>
          Envios
        </CardTitle>
        <CardDescription>Edita transportadoras activas y tarifas por zona y peso.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Transportadoras activas</Label>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRANSPORTADORAS_BASE.map((transportadora) => {
              const checked = transportadorasActivas.includes(transportadora);

              return (
                <label
                  key={transportadora}
                  className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(value) => toggleTransportadora(transportadora, value === true)}
                  />
                  <span>{transportadora}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-white/[0.02]">
          <table className="min-w-full text-sm">
            <thead className="bg-white/[0.04] text-zinc-300">
              <tr>
                <th className="px-3 py-2 text-left">Peso max (kg)</th>
                <th className="px-3 py-2 text-left">Tarifa (COP)</th>
                <th className="px-3 py-2 text-left">Transportadora</th>
                <th className="px-3 py-2 text-right">Accion</th>
              </tr>
            </thead>
            <tbody>
              {tarifasEnvio.map((tarifa, index) => (
                <tr key={`${tarifa.transportadora}-${index}`} className="border-t border-white/[0.08] hover:bg-white/[0.03]">
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      min={0}
                      value={tarifa.pesoMaxKg}
                      className="border-white/10 bg-white/[0.03]"
                      onChange={(event) => actualizarTarifa(index, { pesoMaxKg: Number(event.target.value) })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      min={0}
                      value={tarifa.tarifa}
                      className="border-white/10 bg-white/[0.03]"
                      onChange={(event) => actualizarTarifa(index, { tarifa: Number(event.target.value) })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Select
                      value={tarifa.transportadora}
                      onValueChange={(value) => actualizarTarifa(index, { transportadora: value })}
                    >
                      <SelectTrigger className="border-white/10 bg-white/[0.03]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {opcionesTransportadoras.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Button type="button" variant="ghost" onClick={() => eliminarFila(index)}>
                      X
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="outline" onClick={agregarFila}>
            Agregar fila
          </Button>
          <Button type="button" onClick={handleSave} disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar envios"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
