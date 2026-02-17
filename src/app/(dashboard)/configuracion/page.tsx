"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Building2, LoaderCircle, MapPin, Settings2, Sparkles } from "lucide-react";
import { Toaster, toast } from "sonner";

import { BrandingSection } from "@/components/configuracion/BrandingSection";
import { FinancialSection } from "@/components/configuracion/FinancialSection";
import { ShippingRatesSection } from "@/components/configuracion/ShippingRatesSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CIUDADES_POR_DEPARTAMENTO } from "@/lib/constants";
import type { AppConfig } from "@/lib/types";

const CIUDADES_DISPONIBLES = Object.keys(CIUDADES_POR_DEPARTAMENTO).sort((a, b) => a.localeCompare(b));

function normalizarHexColor(hexColor: string): string {
  const clean = hexColor.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) {
    return clean;
  }

  return "#6366f1";
}

function aplicarColorPrimario(color: string) {
  const root = document.documentElement;
  root.style.setProperty("--primary", color);
  root.style.setProperty("--sidebar-primary", color);
  const clean = color.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  root.style.setProperty("--app-primary-rgb", `${r},${g},${b}`);
}

export default function ConfiguracionPage() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [ciudadNueva, setCiudadNueva] = useState("");
  const [ciudadesFrequentesDraft, setCiudadesFrequentesDraft] = useState<string[]>([]);
  const [guardandoCiudades, setGuardandoCiudades] = useState(false);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/configuracion", { cache: "no-store" });
        const payload = (await response.json()) as AppConfig | { error?: string };

        if (!response.ok) {
          const message = "error" in payload ? payload.error : "No se pudo cargar la configuracion.";
          throw new Error(message);
        }

        const nextConfig = payload as AppConfig;
        setConfig(nextConfig);
        setCiudadesFrequentesDraft(nextConfig.ciudadesFrequentes);
        aplicarColorPrimario(normalizarHexColor(nextConfig.colorPrimario));
        document.title = `${nextConfig.nombreApp} | Configuracion`;
      } catch (fetchError) {
        const message = fetchError instanceof Error ? fetchError.message : "No se pudo cargar la configuracion.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  const actualizarConfig = (updates: Partial<AppConfig>) => {
    setConfig((prev) => {
      if (!prev) {
        return prev;
      }

      const merged = { ...prev, ...updates };
      if (updates.colorPrimario) {
        aplicarColorPrimario(normalizarHexColor(updates.colorPrimario));
      }

      if (updates.nombreApp) {
        document.title = `${updates.nombreApp} | Configuracion`;
      }

      return merged;
    });
  };

  const patchConfig = async (updates: Partial<AppConfig>) => {
    const response = await fetch("/api/configuracion", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    const payload = (await response.json()) as AppConfig | { error?: string };
    if (!response.ok) {
      const message = "error" in payload ? payload.error : "No se pudo guardar la configuracion.";
      throw new Error(message);
    }

    const nextConfig = payload as AppConfig;
    setConfig(nextConfig);
    setCiudadesFrequentesDraft(nextConfig.ciudadesFrequentes);
    aplicarColorPrimario(normalizarHexColor(nextConfig.colorPrimario));
    document.title = `${nextConfig.nombreApp} | Configuracion`;
  };

  const ciudadesSugeridas = useMemo(() => {
    const draftSet = new Set(ciudadesFrequentesDraft.map((ciudad) => ciudad.toLowerCase()));
    return CIUDADES_DISPONIBLES.filter((ciudad) => !draftSet.has(ciudad.toLowerCase()));
  }, [ciudadesFrequentesDraft]);

  const agregarCiudad = () => {
    const ciudad = ciudadNueva.trim();
    if (!ciudad) {
      return;
    }

    const existe = ciudadesFrequentesDraft.some((item) => item.toLowerCase() === ciudad.toLowerCase());
    if (existe) {
      setCiudadNueva("");
      return;
    }

    setCiudadesFrequentesDraft((prev) => [...prev, ciudad]);
    setCiudadNueva("");
  };

  const eliminarCiudad = (ciudad: string) => {
    setCiudadesFrequentesDraft((prev) => prev.filter((item) => item !== ciudad));
  };

  const guardarCiudades = async () => {
    try {
      setGuardandoCiudades(true);
      await patchConfig({ ciudadesFrequentes: ciudadesFrequentesDraft });
      toast.success("Ciudades frecuentes guardadas");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "No se pudieron guardar las ciudades.";
      toast.error(message);
    } finally {
      setGuardandoCiudades(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6">
        <Card className="animate-fade-in-up border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-zinc-100">
              <LoaderCircle className="h-4 w-4 animate-spin text-zinc-300" />
              Cargando configuracion...
            </CardTitle>
            <CardDescription>Estamos preparando el modulo de configuracion.</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  if (!config || error) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6">
        <Card className="animate-fade-in-up border border-rose-400/25 bg-rose-500/10 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-rose-200">
              <AlertTriangle className="h-4 w-4" />
              No se pudo cargar la configuracion
            </CardTitle>
            <CardDescription>{error ?? "Intenta recargar la pagina."}</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6">
      <Toaster richColors position="top-right" theme="dark" />

      <div className="animate-fade-in-up mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="animate-pulse-glow flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-violet-400/80 via-indigo-500/75 to-violet-700/90 shadow-lg">
            <Settings2 className="h-7 w-7 text-white" />
          </div>

          <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 md:text-3xl">Configuracion</h1>
            <p className="mt-1 text-sm text-zinc-400">Personaliza marca, envios, parametros financieros y ciudades.</p>
          </div>
        </div>

        <Badge variant="outline" className="border-white/15 bg-white/[0.03] text-zinc-200">
          {config.nombreApp}
        </Badge>
      </div>

      <Tabs defaultValue="branding" className="space-y-4">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 backdrop-blur-xl">
          <TabsTrigger value="branding" className="data-[state=active]:bg-white/10 data-[state=active]:text-zinc-100">Marca</TabsTrigger>
          <TabsTrigger value="envios" className="data-[state=active]:bg-white/10 data-[state=active]:text-zinc-100">Envios</TabsTrigger>
          <TabsTrigger value="financiero" className="data-[state=active]:bg-white/10 data-[state=active]:text-zinc-100">Financiero</TabsTrigger>
          <TabsTrigger value="general" className="data-[state=active]:bg-white/10 data-[state=active]:text-zinc-100">General</TabsTrigger>
        </TabsList>

        <TabsContent value="branding">
          <BrandingSection
            config={config}
            onGuardar={patchConfig}
            onLogoActualizado={(logoPath) => actualizarConfig({ logoPath })}
          />
        </TabsContent>

        <TabsContent value="envios">
          <ShippingRatesSection config={config} onGuardar={patchConfig} />
        </TabsContent>

        <TabsContent value="financiero">
          <FinancialSection config={config} onGuardar={patchConfig} />
        </TabsContent>

        <TabsContent value="general">
          <Card className="animate-fade-in-up rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
            <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>Moneda activa, parametros operativos y ciudades frecuentes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-br from-emerald-400/80 via-emerald-500/75 to-emerald-700/90 shadow-lg">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  <div className="text-xs uppercase tracking-wider text-zinc-400">Moneda</div>
                  <div className="mt-1 text-2xl font-bold text-zinc-100">{config.moneda}</div>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-br from-amber-300/80 via-orange-400/75 to-amber-600/90 shadow-lg">
                    <Building2 className="h-4 w-4 text-white" />
                  </div>
                  <div className="text-xs uppercase tracking-wider text-zinc-400">Umbral stock bajo</div>
                  <div className="mt-1 text-2xl font-bold text-zinc-100">{config.umbralStockBajo}</div>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-br from-sky-300/85 via-cyan-400/75 to-blue-600/90 shadow-lg">
                    <MapPin className="h-4 w-4 text-white" />
                  </div>
                  <div className="text-xs uppercase tracking-wider text-zinc-400">Dias promedio entrega</div>
                  <div className="mt-1 text-2xl font-bold text-zinc-100">{config.diasPromedioEntrega}</div>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-medium text-zinc-200">Ciudades frecuentes</h2>
                <div className="flex flex-wrap gap-2">
                  {ciudadesFrequentesDraft.length === 0 ? (
                    <span className="text-sm text-zinc-500">No hay ciudades configuradas.</span>
                  ) : (
                    ciudadesFrequentesDraft.map((ciudad) => (
                      <span
                        key={ciudad}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs"
                      >
                        {ciudad}
                        <button
                          type="button"
                          className="rounded-full bg-white/10 px-1.5 leading-none text-zinc-200"
                          onClick={() => eliminarCiudad(ciudad)}
                          aria-label={`Eliminar ciudad ${ciudad}`}
                        >
                          X
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Input
                    list="ciudades-disponibles"
                    value={ciudadNueva}
                    onChange={(event) => setCiudadNueva(event.target.value)}
                    placeholder="Agregar ciudad"
                    className="max-w-sm border-white/10 bg-white/[0.03]"
                  />
                  <datalist id="ciudades-disponibles">
                    {ciudadesSugeridas.map((ciudad) => (
                      <option key={ciudad} value={ciudad} />
                    ))}
                  </datalist>
                  <Button type="button" variant="outline" onClick={agregarCiudad}>
                    Agregar
                  </Button>
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="button" onClick={guardarCiudades} disabled={guardandoCiudades}>
                  {guardandoCiudades ? "Guardando..." : "Guardar ciudades"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
