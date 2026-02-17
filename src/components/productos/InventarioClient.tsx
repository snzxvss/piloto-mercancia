"use client";

import { useMemo, useState } from "react";
import { Boxes, Eye, Package } from "lucide-react";
import { toast } from "sonner";

import { ProductCard } from "@/components/productos/ProductCard";
import { ProductFilters } from "@/components/productos/ProductFilters";
import { ProductForm } from "@/components/productos/ProductForm";
import { Toaster } from "@/components/ui/sonner";
import type { Product, ProductStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type InventarioClientProps = {
  initialProducts: Product[];
};

export function InventarioClient({ initialProducts }: InventarioClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState<"all" | ProductStatus>("all");
  const [categoria, setCategoria] = useState<"all" | string>("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      if (normalizedSearch && !product.nombre.toLowerCase().includes(normalizedSearch)) {
        return false;
      }

      if (estado !== "all" && product.estado !== estado) {
        return false;
      }

      if (categoria !== "all" && product.categoria !== categoria) {
        return false;
      }

      return true;
    });
  }, [products, search, estado, categoria]);

  const stats = useMemo(
    () => [
      {
        title: "Total productos",
        value: products.length.toLocaleString("es-CO"),
        icon: Boxes,
        gradient: "from-emerald-400/80 via-emerald-500/75 to-emerald-700/90",
      },
      {
        title: "Publicados",
        value: products.filter((product) => product.estado === "publicado").length.toLocaleString("es-CO"),
        icon: Eye,
        gradient: "from-violet-400/80 via-indigo-500/75 to-violet-700/90",
      },
      {
        title: "Stock disponible",
        value: products
          .reduce((totalStock, product) => totalStock + Math.max(product.stockActual, 0), 0)
          .toLocaleString("es-CO"),
        icon: Package,
        gradient: "from-amber-300/80 via-orange-400/75 to-amber-600/90",
      },
    ],
    [products],
  );

  function openCreateForm() {
    setFormMode("create");
    setEditingProduct(null);
    setIsFormOpen(true);
  }

  function openEditForm(product: Product) {
    setFormMode("edit");
    setEditingProduct(product);
    setIsFormOpen(true);
  }

  function applySavedProduct(savedProduct: Product) {
    setProducts((current) => {
      const exists = current.some((product) => product.id === savedProduct.id);

      if (!exists) {
        return [savedProduct, ...current].sort(
          (a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime(),
        );
      }

      return current.map((product) => (product.id === savedProduct.id ? savedProduct : product));
    });
  }

  async function handleStatusChange(productId: string, status: ProductStatus): Promise<void> {
    try {
      const response = await fetch(`/api/productos/${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ estado: status }),
      });

      const payload = (await response.json()) as Product | { error?: string };
      if (!response.ok) {
        throw new Error("error" in payload ? payload.error : "No se pudo actualizar el estado.");
      }

      applySavedProduct(payload as Product);
      toast.success("Estado actualizado.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo actualizar el estado.";
      toast.error(message);
    }
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <header className="animate-fade-in-up">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Inventario</h1>
        <p className="mt-1 text-sm text-zinc-400">Gestiona productos, proveedores, variantes y estados.</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              className={cn(
                "animate-fade-in-up animate-pulse-glow rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]",
                index === 0 && "animate-stagger-1",
                index === 1 && "animate-stagger-2",
                index === 2 && "animate-stagger-3",
              )}
            >
              <div
                className={cn(
                  "mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br shadow-lg",
                  stat.gradient,
                )}
              >
                <Icon className="h-6 w-6 text-white" />
              </div>
              <p className="text-xs uppercase tracking-wider text-zinc-400">{stat.title}</p>
              <p className="mt-1 text-2xl font-bold text-zinc-100">{stat.value}</p>
            </article>
          );
        })}
      </section>

      <div className="animate-fade-in-up animate-stagger-1">
        <ProductFilters
          search={search}
          estado={estado}
          categoria={categoria}
          totalCount={products.length}
          filteredCount={filteredProducts.length}
          onSearchChange={setSearch}
          onEstadoChange={setEstado}
          onCategoriaChange={setCategoria}
          onCreateClick={openCreateForm}
        />
      </div>

      {products.length === 0 ? (
        <section className="animate-fade-in-up animate-stagger-2 rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center backdrop-blur-xl">
          <p className="text-lg font-medium text-zinc-200">No hay productos. Agrega tu primer producto!</p>
        </section>
      ) : filteredProducts.length === 0 ? (
        <section className="animate-fade-in-up animate-stagger-2 rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center backdrop-blur-xl">
          <p className="text-lg font-medium text-zinc-200">No hay resultados para los filtros seleccionados.</p>
        </section>
      ) : (
        <section className="animate-fade-in-up animate-stagger-2 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={openEditForm}
              onStatusChange={handleStatusChange}
            />
          ))}
        </section>
      )}

      <ProductForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        mode={formMode}
        product={editingProduct}
        onSaved={applySavedProduct}
      />

      <Toaster richColors position="top-right" />
    </main>
  );
}
