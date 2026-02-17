import { NextResponse } from "next/server";

import { expensesData } from "@/lib/data/expenses";
import { productsData } from "@/lib/data/products";
import type { ProductStatus } from "@/lib/types";

type ProductCreateBody = {
  nombre?: string;
  descripcion?: string;
  sku?: string;
  categoria?: string;
  costoProducto?: number;
  precioVenta?: number;
  pesoKg?: number;
  fechaCompra?: string;
  dimensiones?: {
    largoCm?: number;
    anchoCm?: number;
    altoCm?: number;
  };
  variantes?: Array<{
    nombre?: string;
    valor?: string;
    sku?: string;
    stock?: number;
  }>;
  stockActual?: number;
  stockMinimo?: number;
  estado?: ProductStatus;
  proveedorId?: string;
  fotos?: string[];
};

function parseNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  return fallback;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim().toLowerCase();
    const estado = searchParams.get("estado")?.trim();
    const categoria = searchParams.get("categoria")?.trim().toLowerCase();
    const proveedorId = searchParams.get("proveedorId")?.trim();

    const allProducts = await productsData.getAll();
    const filteredProducts = allProducts
      .filter((product) => {
        if (q && !product.nombre.toLowerCase().includes(q)) {
          return false;
        }

        if (estado && product.estado !== estado) {
          return false;
        }

        if (categoria && (!product.categoria || product.categoria.toLowerCase() !== categoria)) {
          return false;
        }

        if (proveedorId && product.proveedorId !== proveedorId) {
          return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime());

    return NextResponse.json(filteredProducts);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo listar productos.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ProductCreateBody;

    if (!body.nombre?.trim()) {
      return NextResponse.json({ error: "El nombre es obligatorio." }, { status: 400 });
    }

    if (typeof body.costoProducto !== "number" || Number.isNaN(body.costoProducto)) {
      return NextResponse.json({ error: "El costoProducto es obligatorio." }, { status: 400 });
    }

    if (typeof body.precioVenta !== "number" || Number.isNaN(body.precioVenta)) {
      return NextResponse.json({ error: "El precioVenta es obligatorio." }, { status: 400 });
    }

    if (typeof body.pesoKg !== "number" || Number.isNaN(body.pesoKg)) {
      return NextResponse.json({ error: "El pesoKg es obligatorio." }, { status: 400 });
    }

    const generatedSku = `SKU-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const stockActual = parseNumber(body.stockActual, 1);

    const product = await productsData.create({
      nombre: body.nombre.trim(),
      descripcion: body.descripcion?.trim() || undefined,
      sku: body.sku?.trim() || generatedSku,
      categoria: body.categoria?.trim() || undefined,
      costoProducto: body.costoProducto,
      precioVenta: body.precioVenta,
      pesoKg: body.pesoKg,
      fechaCompra: body.fechaCompra,
      dimensiones: {
        largoCm: parseNumber(body.dimensiones?.largoCm, 0),
        anchoCm: parseNumber(body.dimensiones?.anchoCm, 0),
        altoCm: parseNumber(body.dimensiones?.altoCm, 0),
      },
      variantes:
        body.variantes
          ?.map((variante) => ({
            nombre: variante.nombre?.trim() || "",
            valor: variante.valor?.trim() || "",
            sku: variante.sku?.trim() || undefined,
            stock: parseNumber(variante.stock, 0),
          }))
          .filter((variante) => variante.nombre && variante.valor) || [],
      fotos: body.fotos ?? [],
      stockActual,
      stockMinimo: parseNumber(body.stockMinimo, 1),
      estado: body.estado ?? "disponible",
      proveedorId: body.proveedorId,
    });

    await expensesData.create({
      tipo: "compra_mercancia",
      monto: body.costoProducto * stockActual,
      fecha: body.fechaCompra || new Date().toISOString(),
      descripcion: `Compra: ${product.nombre} x${stockActual}`,
      orderId: undefined,
      supplierId: product.proveedorId,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear el producto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
