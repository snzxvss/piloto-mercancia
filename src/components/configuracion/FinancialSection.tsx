"use client";

import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AppConfig } from "@/lib/types";

type FinancialSectionProps = {
  config: AppConfig;
  onGuardar: (updates: Partial<AppConfig>) => Promise<void>;
};

export function FinancialSection({ config, onGuardar }: FinancialSectionProps) {
  const [comisionContraentregaPct, setComisionContraentregaPct] = useState(config.comisionContraentregaPct);
  const [margenMinimoAlerta, setMargenMinimoAlerta] = useState(config.margenMinimoAlerta);
  const [margenMinimoBloqueo, setMargenMinimoBloqueo] = useState(config.margenMinimoBloqueo);
  const [umbralStockBajo, setUmbralStockBajo] = useState(config.umbralStockBajo);
  const [diasPromedioEntrega, setDiasPromedioEntrega] = useState(config.diasPromedioEntrega);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    setComisionContraentregaPct(config.comisionContraentregaPct);
    setMargenMinimoAlerta(config.margenMinimoAlerta);
    setMargenMinimoBloqueo(config.margenMinimoBloqueo);
    setUmbralStockBajo(config.umbralStockBajo);
    setDiasPromedioEntrega(config.diasPromedioEntrega);
  }, [config]);

  const handleSave = async () => {
    try {
      setGuardando(true);
      await onGuardar({
        comisionContraentregaPct,
        margenMinimoAlerta,
        margenMinimoBloqueo,
        umbralStockBajo,
        diasPromedioEntrega,
      });
      toast.success("Configuracion financiera guardada");
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo guardar la configuracion financiera.";
      toast.error(message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Card className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-zinc-100">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-amber-300/80 via-orange-400/75 to-amber-600/90 shadow-lg">
            <Settings className="h-5 w-5 text-white" />
          </span>
          Financiero
        </CardTitle>
        <CardDescription>Ajusta comisiones, margenes y parametros operativos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="comisionContraentregaPct">Comision contraentrega (%)</Label>
            <Input
              id="comisionContraentregaPct"
              type="number"
              min={0}
              max={100}
              value={comisionContraentregaPct}
              className="border-white/10 bg-white/[0.03]"
              onChange={(event) => setComisionContraentregaPct(Number(event.target.value))}
            />
            <p className="text-xs text-zinc-400">Porcentaje de comision descontado en pagos contraentrega.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="margenMinimoAlerta">Margen minimo alerta (%)</Label>
            <Input
              id="margenMinimoAlerta"
              type="number"
              min={0}
              value={margenMinimoAlerta}
              className="border-white/10 bg-white/[0.03]"
              onChange={(event) => setMargenMinimoAlerta(Number(event.target.value))}
            />
            <p className="text-xs text-zinc-400">Si el margen neto cae por debajo, se muestra advertencia amarilla.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="margenMinimoBloqueo">Margen minimo bloqueo (%)</Label>
            <Input
              id="margenMinimoBloqueo"
              type="number"
              min={0}
              value={margenMinimoBloqueo}
              className="border-white/10 bg-white/[0.03]"
              onChange={(event) => setMargenMinimoBloqueo(Number(event.target.value))}
            />
            <p className="text-xs text-zinc-400">Si el margen neto cae por debajo, se dispara alerta roja de bloqueo.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="umbralStockBajo">Umbral stock bajo</Label>
            <Input
              id="umbralStockBajo"
              type="number"
              min={0}
              value={umbralStockBajo}
              className="border-white/10 bg-white/[0.03]"
              onChange={(event) => setUmbralStockBajo(Number(event.target.value))}
            />
            <p className="text-xs text-zinc-400">Cantidad minima para mostrar aviso de stock bajo.</p>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="diasPromedioEntrega">Dias promedio de entrega</Label>
            <Input
              id="diasPromedioEntrega"
              type="number"
              min={1}
              value={diasPromedioEntrega}
              className="border-white/10 bg-white/[0.03]"
              onChange={(event) => setDiasPromedioEntrega(Number(event.target.value))}
            />
            <p className="text-xs text-zinc-400">Estimado de dias para prometer fechas de entrega a clientes.</p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="button" onClick={handleSave} disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar financiero"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
