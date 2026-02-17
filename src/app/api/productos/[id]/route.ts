import { access, readdir, unlink } from "fs/promises";
import { join } from "path";

import { NextResponse } from "next/server";

import { productsData } from "@/lib/data/products";
import type { ProductStatus } from "@/lib/types";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type ProductPatchBody = {
  estado?: ProductStatus;
  [key: string]: unknown;
};

async function deleteProductPhotos(productId: string, fotos: string[] = []): Promise<void> {
  const uploadsDir = join(process.cwd(), "public", "uploads");

  try {
    await access(uploadsDir);
  } catch {
    return;
  }

  const explicitPhotoPaths = fotos
    .map((fotoPath) => fotoPath.replace(/^\//, ""))
    .map((relativePath) => join(process.cwd(), "public", relativePath));

  for (const filePath of explicitPhotoPaths) {
    try {
      await unlink(filePath);
    } catch {
      // Ignorar archivos faltantes.
    }
  }

  const files = await readdir(uploadsDir);
  const prefixedFiles = files.filter((fileName) => fileName.startsWith(`${productId}-`));

  await Promise.all(
    prefixedFiles.map(async (fileName) => {
      try {
        await unlink(join(uploadsDir, fileName));
      } catch {
        // Ignorar archivos faltantes.
      }
    }),
  );
}

export async function GET(_: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await productsData.getById(id);

    if (!product) {
      return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo obtener el producto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as ProductPatchBody;
    const product = await productsData.getById(id);

    if (!product) {
      return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
    }

    const updatedProduct = await productsData.update(id, body);

    return NextResponse.json(updatedProduct);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar el producto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await productsData.getById(id);

    if (!product) {
      return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
    }

    await deleteProductPhotos(product.id, product.fotos);
    await productsData.delete(id);

    return NextResponse.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo eliminar el producto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
