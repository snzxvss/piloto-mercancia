import { mkdir, unlink, writeFile } from "fs/promises";
import { join } from "path";

import { NextResponse } from "next/server";

import { getConfig, updateConfig } from "@/lib/data/config";

const LOGO_DIR = join(process.cwd(), "public", "logo");

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/svg+xml": "svg",
  "image/webp": "webp",
};

const ALLOWED_EXTENSIONS = new Set(["png", "jpg", "jpeg", "svg", "webp"]);

function getExtension(file: File): string | null {
  if (file.type in MIME_TO_EXT) {
    return MIME_TO_EXT[file.type];
  }

  const parts = file.name.toLowerCase().split(".");
  const extension = parts.length > 1 ? parts.at(-1) : undefined;
  if (!extension) {
    return null;
  }

  return ALLOWED_EXTENSIONS.has(extension) ? extension : null;
}

async function deleteLogoFile(logoPath: string | null): Promise<void> {
  if (!logoPath || !logoPath.startsWith("/logo/")) {
    return;
  }

  const filePath = join(process.cwd(), "public", logoPath.replace(/^\//, ""));

  try {
    await unlink(filePath);
  } catch {
    // Si el archivo no existe o no se puede eliminar, seguimos sin bloquear la actualizacion.
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("logo");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Debe enviar un archivo en el campo logo." }, { status: 400 });
    }

    const extension = getExtension(file);
    if (!extension) {
      return NextResponse.json({ error: "Formato no permitido. Use PNG, JPG, SVG o WEBP." }, { status: 400 });
    }

    await mkdir(LOGO_DIR, { recursive: true });

    const config = await getConfig();
    const filename = `${Date.now()}.${extension}`;
    const relativeLogoPath = `/logo/${filename}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await writeFile(join(LOGO_DIR, filename), buffer);
    await deleteLogoFile(config.logoPath);
    await updateConfig({ logoPath: relativeLogoPath });

    return NextResponse.json({ logoPath: relativeLogoPath });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo subir el logo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const config = await getConfig();

    await deleteLogoFile(config.logoPath);
    await updateConfig({ logoPath: null });

    return NextResponse.json({ logoPath: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo eliminar el logo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
