import { NextResponse } from "next/server";

import { getConfig, updateConfig } from "@/lib/data/config";
import type { AppConfig } from "@/lib/types";

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function GET() {
  try {
    const config = await getConfig();
    return NextResponse.json(config);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo obtener la configuracion.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const payload = await request.json();

    if (!isObject(payload)) {
      return NextResponse.json({ error: "El cuerpo debe ser un objeto JSON." }, { status: 400 });
    }

    const updates = payload as Partial<AppConfig>;
    const current = await getConfig();

    const comisionContraentregaPct = updates.comisionContraentregaPct ?? updates.comisionContraentrega;
    if (comisionContraentregaPct !== undefined) {
      if (typeof comisionContraentregaPct !== "number" || Number.isNaN(comisionContraentregaPct)) {
        return NextResponse.json({ error: "La comision debe ser numerica." }, { status: 400 });
      }

      if (comisionContraentregaPct < 0 || comisionContraentregaPct > 100) {
        return NextResponse.json({ error: "La comision contraentrega debe estar entre 0 y 100." }, { status: 400 });
      }
    }

    if (updates.colorPrimario !== undefined) {
      if (typeof updates.colorPrimario !== "string" || !HEX_COLOR_PATTERN.test(updates.colorPrimario)) {
        return NextResponse.json({ error: "El color primario debe estar en formato #RRGGBB." }, { status: 400 });
      }
    }

    if (updates.nombreApp !== undefined) {
      if (typeof updates.nombreApp !== "string" || updates.nombreApp.trim().length === 0) {
        return NextResponse.json({ error: "El nombre de la app es obligatorio." }, { status: 400 });
      }

      updates.nombreApp = updates.nombreApp.trim();
    }

    const margenMinimoAlerta = updates.margenMinimoAlerta ?? current.margenMinimoAlerta;
    const margenMinimoBloqueo = updates.margenMinimoBloqueo ?? current.margenMinimoBloqueo;

    if (margenMinimoAlerta < margenMinimoBloqueo) {
      return NextResponse.json(
        { error: "El margen minimo de alerta debe ser mayor o igual al margen minimo de bloqueo." },
        { status: 400 },
      );
    }

    const nextConfig = await updateConfig(updates);
    return NextResponse.json(nextConfig);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar la configuracion.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
