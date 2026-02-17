import { NextResponse } from "next/server";

import { suppliersData } from "@/lib/data/suppliers";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supplier = await suppliersData.getById(id);

    if (!supplier) {
      return NextResponse.json({ error: "Proveedor no encontrado." }, { status: 404 });
    }

    return NextResponse.json(supplier);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo obtener el proveedor.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supplier = await suppliersData.getById(id);

    if (!supplier) {
      return NextResponse.json({ error: "Proveedor no encontrado." }, { status: 404 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updatedSupplier = await suppliersData.update(id, body);

    return NextResponse.json(updatedSupplier);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar el proveedor.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supplier = await suppliersData.getById(id);

    if (!supplier) {
      return NextResponse.json({ error: "Proveedor no encontrado." }, { status: 404 });
    }

    const updatedSupplier = await suppliersData.update(id, { activo: false });

    return NextResponse.json({ deleted: true, supplier: updatedSupplier });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo eliminar el proveedor.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
