import { NextResponse } from "next/server";

import { suppliersData } from "@/lib/data/suppliers";

type SupplierCreateBody = {
  nombre?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  ciudad?: string;
  productoPrincipal?: string;
  tiempoEntregaDias?: number;
  activo?: boolean;
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activoFilter = searchParams.get("activo");

    const suppliers = await suppliersData.getAll();
    const filteredSuppliers =
      activoFilter === null
        ? suppliers
        : suppliers.filter((supplier) => supplier.activo === (activoFilter === "true"));

    return NextResponse.json(filteredSuppliers);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo listar proveedores.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SupplierCreateBody;

    if (!body.nombre?.trim()) {
      return NextResponse.json({ error: "El nombre es obligatorio." }, { status: 400 });
    }

    const supplier = await suppliersData.create({
      nombre: body.nombre.trim(),
      telefono: body.telefono?.trim() || undefined,
      email: body.email?.trim() || undefined,
      direccion: body.direccion?.trim() || undefined,
      ciudad: body.ciudad?.trim() || undefined,
      productoPrincipal: body.productoPrincipal?.trim() || undefined,
      tiempoEntregaDias: body.tiempoEntregaDias,
      activo: body.activo ?? true,
    });

    return NextResponse.json(supplier, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear el proveedor.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
