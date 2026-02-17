"use client";

import { useEffect, useRef, useState } from "react";
import { Palette } from "lucide-react";
import { toast } from "sonner";

import type { AppConfig } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type BrandingSectionProps = {
  config: AppConfig;
  onGuardar: (updates: Partial<AppConfig>) => Promise<void>;
  onLogoActualizado: (logoPath: string | null) => void;
};

export function BrandingSection({ config, onGuardar, onLogoActualizado }: BrandingSectionProps) {
  const [nombreApp, setNombreApp] = useState(config.nombreApp);
  const [colorPrimario, setColorPrimario] = useState(config.colorPrimario);
  const [guardando, setGuardando] = useState(false);
  const [subiendoLogo, setSubiendoLogo] = useState(false);
  const inputLogoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNombreApp(config.nombreApp);
    setColorPrimario(config.colorPrimario);
  }, [config.colorPrimario, config.nombreApp]);

  useEffect(() => {
    if (/^#[0-9a-fA-F]{6}$/.test(colorPrimario)) {
      const root = document.documentElement;
      root.style.setProperty("--primary", colorPrimario);
      root.style.setProperty("--sidebar-primary", colorPrimario);
      const clean = colorPrimario.replace("#", "");
      const r = parseInt(clean.substring(0, 2), 16);
      const g = parseInt(clean.substring(2, 4), 16);
      const b = parseInt(clean.substring(4, 6), 16);
      root.style.setProperty("--app-primary-rgb", `${r},${g},${b}`);
    }
  }, [colorPrimario]);

  const handleSave = async () => {
    try {
      setGuardando(true);
      await onGuardar({ nombreApp, colorPrimario });
      toast.success("Marca actualizada");
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo guardar la marca.";
      toast.error(message);
    } finally {
      setGuardando(false);
    }
  };

  const handleUploadLogo = async (file?: File) => {
    if (!file) {
      return;
    }

    try {
      setSubiendoLogo(true);

      const body = new FormData();
      body.append("logo", file);

      const response = await fetch("/api/configuracion/logo", {
        method: "POST",
        body,
      });

      const payload = (await response.json()) as { logoPath?: string; error?: string };
      if (!response.ok || !payload.logoPath) {
        throw new Error(payload.error ?? "No se pudo subir el logo.");
      }

      onLogoActualizado(payload.logoPath);
      toast.success("Logo actualizado");
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo subir el logo.";
      toast.error(message);
    } finally {
      setSubiendoLogo(false);
      if (inputLogoRef.current) {
        inputLogoRef.current.value = "";
      }
    }
  };

  const handleDeleteLogo = async () => {
    try {
      setSubiendoLogo(true);
      const response = await fetch("/api/configuracion/logo", {
        method: "DELETE",
      });

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo eliminar el logo.");
      }

      onLogoActualizado(null);
      toast.success("Logo eliminado");
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo eliminar el logo.";
      toast.error(message);
    } finally {
      setSubiendoLogo(false);
    }
  };

  return (
    <Card className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-zinc-100">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-fuchsia-300/80 via-violet-500/75 to-indigo-700/90 shadow-lg">
            <Palette className="h-5 w-5 text-white" />
          </span>
          Marca
        </CardTitle>
        <CardDescription>Configura nombre, logo y color principal de la aplicacion.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="nombreApp">Nombre de la app</Label>
            <Input
              id="nombreApp"
              value={nombreApp}
              onChange={(event) => setNombreApp(event.target.value)}
              placeholder="Nombre de tu app"
              className="border-white/10 bg-white/[0.03]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="colorPrimario">Color primario</Label>
            <div className="flex items-center gap-3">
              <Input
                id="colorPrimario"
                type="color"
                value={colorPrimario}
                onChange={(event) => setColorPrimario(event.target.value)}
                className="h-10 w-16 border-white/10 bg-white/[0.03] p-1"
              />
              <Input
                value={colorPrimario}
                onChange={(event) => setColorPrimario(event.target.value)}
                className="border-white/10 bg-white/[0.03] uppercase"
              />
              <div className="h-10 w-10 rounded-md border border-white/20" style={{ backgroundColor: colorPrimario }} />
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
          <div className="text-sm font-medium text-zinc-200">Logo</div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-dashed border-white/20 bg-white/[0.03]">
              {config.logoPath ? (
                <img src={config.logoPath} alt="Logo de la app" className="h-full w-full object-contain" />
              ) : (
                <span className="text-xs text-zinc-400">Sin logo</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Input
                ref={inputLogoRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                className="max-w-xs border-white/10 bg-white/[0.03]"
                onChange={(event) => handleUploadLogo(event.target.files?.[0])}
                disabled={subiendoLogo}
              />
              <Button type="button" variant="outline" onClick={handleDeleteLogo} disabled={subiendoLogo || !config.logoPath}>
                Quitar logo
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="button" onClick={handleSave} disabled={guardando || subiendoLogo}>
            {guardando ? "Guardando..." : "Guardar marca"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
