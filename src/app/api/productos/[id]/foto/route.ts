import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

import { NextResponse } from "next/server";
import sharp from "sharp";

import { productsData } from "@/lib/data/products";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await productsData.getById(id);

    if (!product) {
      return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
    }

    const formData = await request.formData();
    const uploadedFile = formData.get("foto");

    if (!(uploadedFile instanceof File)) {
      return NextResponse.json({ error: "Debes enviar una foto valida." }, { status: 400 });
    }

    const bytes = await uploadedFile.arrayBuffer();
    const imageBuffer = Buffer.from(bytes);
    const fileName = `${id}-${Date.now()}.jpg`;
    const relativePath = `/uploads/${fileName}`;
    const uploadsDir = join(process.cwd(), "public", "uploads");
    const absolutePath = join(uploadsDir, fileName);

    await mkdir(uploadsDir, { recursive: true });

    const compressedImage = await sharp(imageBuffer)
      .resize({ width: 800, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    await writeFile(absolutePath, compressedImage);

    const fotos = Array.isArray(product.fotos) ? product.fotos : [];
    await productsData.update(id, { fotos: [...fotos, relativePath] });

    return NextResponse.json({ path: relativePath }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo cargar la foto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
