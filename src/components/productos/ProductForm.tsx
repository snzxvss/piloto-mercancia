"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIAS_PRODUCTO } from "@/lib/constants";
import type { Product, ProductVariant, Supplier } from "@/lib/types";
import { formatCOP } from "@/lib/utils";

type ProductFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  product?: Product | null;
  onSaved: (product: Product) => void;
};

type ProductFormState = {
  nombre: string;
  descripcion: string;
  sku: string;
  categoria: string;
  costoProducto: number;
  precioVenta: number;
  pesoKg: number;
  fechaCompra: string;
  dimensiones: {
    largoCm: number;
    anchoCm: number;
    altoCm: number;
  };
  proveedorId: string;
  variantes: ProductVariant[];
  stockActual: number;
  stockMinimo: number;
};

function getTodayISODate(): string {
  return new Date().toISOString().slice(0, 10);
}

function getInitialFormState(product?: Product | null): ProductFormState {
  return {
    nombre: product?.nombre ?? "",
    descripcion: product?.descripcion ?? "",
    sku: product?.sku ?? "",
    categoria: product?.categoria ?? "",
    costoProducto: product?.costoProducto ?? 0,
    precioVenta: product?.precioVenta ?? 0,
    pesoKg: product?.pesoKg ?? 0.5,
    fechaCompra: product?.fechaCompra?.slice(0, 10) ?? getTodayISODate(),
    dimensiones: {
      largoCm: product?.dimensiones?.largoCm ?? 0,
      anchoCm: product?.dimensiones?.anchoCm ?? 0,
      altoCm: product?.dimensiones?.altoCm ?? 0,
    },
    proveedorId: product?.proveedorId ?? "none",
    variantes:
      product?.variantes && product.variantes.length > 0
        ? product.variantes.map((variante) => ({ ...variante }))
        : [{ nombre: "", valor: "", stock: 0 }],
    stockActual: product?.stockActual ?? 1,
    stockMinimo: product?.stockMinimo ?? 1,
  };
}

export function ProductForm({ open, onOpenChange, mode, product, onSaved }: ProductFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormState>(() => getInitialFormState(product));
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm(getInitialFormState(product));
    setSelectedPhotos([]);
    setPhotoPreviews([]);
  }, [open, product]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;

    async function loadSuppliers() {
      try {
        const response = await fetch("/api/proveedores?activo=true");
        if (!response.ok) {
          throw new Error("No se pudieron cargar proveedores.");
        }

        const data = (await response.json()) as Supplier[];
        if (active) {
          setSuppliers(data);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Error cargando proveedores.";
        toast.error(message);
      }
    }

    loadSuppliers();

    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    return () => {
      photoPreviews.forEach((preview) => URL.revokeObjectURL(preview));
    };
  }, [photoPreviews]);

  const margin = useMemo(() => {
    if (!form.precioVenta) {
      return null;
    }

    const value = form.precioVenta - form.costoProducto;
    const percentage = (value / form.precioVenta) * 100;
    const color = value < 0 ? "text-rose-400" : value / form.precioVenta > 0.15 ? "text-emerald-400" : "text-amber-400";

    return {
      value,
      percentage,
      color,
    };
  }, [form.costoProducto, form.precioVenta]);

  function updateField<K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateDimension(key: keyof ProductFormState["dimensiones"], value: number) {
    setForm((current) => ({
      ...current,
      dimensiones: {
        ...current.dimensiones,
        [key]: value,
      },
    }));
  }

  function updateVariant(index: number, key: keyof ProductVariant, value: string | number) {
    setForm((current) => {
      const nextVariants = [...current.variantes];
      nextVariants[index] = {
        ...nextVariants[index],
        [key]: value,
      };

      return {
        ...current,
        variantes: nextVariants,
      };
    });
  }

  function addVariant() {
    setForm((current) => ({
      ...current,
      variantes: [...current.variantes, { nombre: "", valor: "", stock: 0 }],
    }));
  }

  function removeVariant(index: number) {
    setForm((current) => {
      if (current.variantes.length === 1) {
        return current;
      }

      return {
        ...current,
        variantes: current.variantes.filter((_, variantIndex) => variantIndex !== index),
      };
    });
  }

  function onPhotosChange(files: FileList | null) {
    if (!files) {
      return;
    }

    const array = Array.from(files);
    setSelectedPhotos(array);

    photoPreviews.forEach((preview) => URL.revokeObjectURL(preview));
    setPhotoPreviews(array.map((file) => URL.createObjectURL(file)));
  }

  async function uploadPhotos(productId: string): Promise<void> {
    if (selectedPhotos.length === 0) {
      return;
    }

    await Promise.all(
      selectedPhotos.map(async (file) => {
        const formData = new FormData();
        formData.append("foto", file);

        const response = await fetch(`/api/productos/${productId}/foto`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(payload?.error ?? "No se pudo cargar una de las fotos.");
        }
      }),
    );
  }

  async function fetchProduct(productId: string): Promise<Product> {
    const response = await fetch(`/api/productos/${productId}`);
    if (!response.ok) {
      throw new Error("No se pudo obtener el producto actualizado.");
    }

    return (await response.json()) as Product;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);

    try {
      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion || undefined,
        sku: form.sku || undefined,
        categoria: form.categoria || undefined,
        costoProducto: form.costoProducto,
        precioVenta: form.precioVenta,
        pesoKg: form.pesoKg,
        fechaCompra: form.fechaCompra,
        dimensiones: form.dimensiones,
        proveedorId: form.proveedorId === "none" ? undefined : form.proveedorId,
        variantes: form.variantes
          .filter((variante) => variante.nombre.trim() && variante.valor.trim())
          .map((variante) => ({
            nombre: variante.nombre.trim(),
            valor: variante.valor.trim(),
            stock: Number(variante.stock) || 0,
            sku: variante.sku || undefined,
          })),
        stockActual: form.stockActual,
        stockMinimo: form.stockMinimo,
      };

      const endpoint = mode === "create" ? "/api/productos" : `/api/productos/${product?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as Product | { error?: string };
      if (!response.ok) {
        throw new Error("error" in result ? result.error : "No se pudo guardar el producto.");
      }

      const savedProduct = result as Product;
      await uploadPhotos(savedProduct.id);

      const latestProduct = await fetchProduct(savedProduct.id);
      onSaved(latestProduct);
      router.refresh();

      toast.success(mode === "create" ? "Producto creado con exito." : "Producto actualizado con exito.");
      onOpenChange(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo guardar el producto.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Nuevo Producto" : "Editar Producto"}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Completa la informacion de inventario, costos, variantes y fotos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="nombre">Nombre *</Label>
              <Input
                id="nombre"
                required
                value={form.nombre}
                onChange={(event) => updateField("nombre", event.target.value)}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="descripcion">Descripcion</Label>
              <textarea
                id="descripcion"
                value={form.descripcion}
                onChange={(event) => updateField("descripcion", event.target.value)}
                className="border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-[3px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" value={form.sku} onChange={(event) => updateField("sku", event.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoria">Categoria</Label>
              <Select value={form.categoria || "none"} onValueChange={(value) => updateField("categoria", value === "none" ? "" : value)}>
                <SelectTrigger id="categoria" className="w-full">
                  <SelectValue placeholder="Selecciona categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin categoria</SelectItem>
                  {CATEGORIAS_PRODUCTO.map((categoriaItem) => (
                    <SelectItem key={categoriaItem} value={categoriaItem}>
                      {categoriaItem}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="costoProducto">Costo producto *</Label>
              <Input
                id="costoProducto"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.costoProducto}
                onChange={(event) => updateField("costoProducto", Number(event.target.value))}
              />
              <p className="text-xs text-zinc-500">{formatCOP(form.costoProducto || 0)}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="precioVenta">Precio venta *</Label>
              <Input
                id="precioVenta"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.precioVenta}
                onChange={(event) => updateField("precioVenta", Number(event.target.value))}
              />
              <p className="text-xs text-zinc-500">{formatCOP(form.precioVenta || 0)}</p>
            </div>

            {margin && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm md:col-span-2">
                <span className={margin.color}>
                  Margen estimado: {formatCOP(margin.value)} ({margin.percentage.toFixed(1)}%)
                </span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="pesoKg">Peso (kg) *</Label>
              <Input
                id="pesoKg"
                type="number"
                min={0}
                step="0.01"
                value={form.pesoKg}
                onChange={(event) => updateField("pesoKg", Number(event.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fechaCompra">Fecha compra</Label>
              <Input
                id="fechaCompra"
                type="date"
                value={form.fechaCompra}
                onChange={(event) => updateField("fechaCompra", event.target.value)}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Dimensiones (cm)</Label>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  type="number"
                  min={0}
                  placeholder="Largo"
                  value={form.dimensiones.largoCm}
                  onChange={(event) => updateDimension("largoCm", Number(event.target.value))}
                />
                <Input
                  type="number"
                  min={0}
                  placeholder="Ancho"
                  value={form.dimensiones.anchoCm}
                  onChange={(event) => updateDimension("anchoCm", Number(event.target.value))}
                />
                <Input
                  type="number"
                  min={0}
                  placeholder="Alto"
                  value={form.dimensiones.altoCm}
                  onChange={(event) => updateDimension("altoCm", Number(event.target.value))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="proveedor">Proveedor</Label>
              <Select value={form.proveedorId} onValueChange={(value) => updateField("proveedorId", value)}>
                <SelectTrigger id="proveedor" className="w-full">
                  <SelectValue placeholder="Seleccionar proveedor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin proveedor</SelectItem>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stockActual">Stock actual</Label>
              <Input
                id="stockActual"
                type="number"
                min={0}
                value={form.stockActual}
                onChange={(event) => updateField("stockActual", Number(event.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stockMinimo">Stock minimo</Label>
              <Input
                id="stockMinimo"
                type="number"
                min={0}
                value={form.stockMinimo}
                onChange={(event) => updateField("stockMinimo", Number(event.target.value))}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Variantes</h3>
              <Button type="button" size="sm" variant="outline" onClick={addVariant}>
                <Plus className="size-4" /> Agregar
              </Button>
            </div>

            <div className="space-y-2">
              {form.variantes.map((variante, index) => (
                <div key={`${index}-${variante.nombre}-${variante.valor}`} className="grid gap-2 md:grid-cols-[1fr_1fr_120px_auto]">
                  <Input
                    placeholder="Nombre"
                    value={variante.nombre}
                    onChange={(event) => updateVariant(index, "nombre", event.target.value)}
                  />
                  <Input
                    placeholder="Valor"
                    value={variante.valor}
                    onChange={(event) => updateVariant(index, "valor", event.target.value)}
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Stock"
                    value={variante.stock}
                    onChange={(event) => updateVariant(index, "stock", Number(event.target.value))}
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeVariant(index)}>
                    <Trash2 className="size-4 text-zinc-400" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
            <Label htmlFor="fotos" className="text-sm font-semibold">
              Fotos del producto
            </Label>
            <div className="flex items-center gap-3">
              <Input id="fotos" type="file" multiple accept="image/*" onChange={(event) => onPhotosChange(event.target.files)} />
              <ImagePlus className="size-4 text-zinc-500" />
            </div>

            {mode === "edit" && product?.fotos && product.fotos.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {product.fotos.map((foto, index) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={`${foto}-${index}`} src={foto} alt={`Foto actual ${index + 1}`} className="aspect-square rounded-md border border-zinc-700 object-cover" />
                ))}
              </div>
            )}

            {photoPreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {photoPreviews.map((preview, index) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={`${preview}-${index}`} src={preview} alt={`Nueva foto ${index + 1}`} className="aspect-square rounded-md border border-zinc-700 object-cover" />
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {mode === "create" ? "Crear producto" : "Guardar cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
