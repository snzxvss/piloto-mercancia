"use client";

import { Filter, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIAS_PRODUCTO, PRODUCT_STATUS_LABELS } from "@/lib/constants";
import type { ProductStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type ProductFiltersProps = {
  search: string;
  estado: "all" | ProductStatus;
  categoria: "all" | string;
  totalCount: number;
  filteredCount: number;
  onSearchChange: (value: string) => void;
  onEstadoChange: (value: "all" | ProductStatus) => void;
  onCategoriaChange: (value: "all" | string) => void;
  onCreateClick: () => void;
};

export function ProductFilters({
  search,
  estado,
  categoria,
  totalCount,
  filteredCount,
  onSearchChange,
  onEstadoChange,
  onCategoriaChange,
  onCreateClick,
}: ProductFiltersProps) {
  return (
    <section className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 md:flex-row">
          <div className="relative md:max-w-sm md:flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <Input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar por nombre"
              className="border-white/10 bg-zinc-950/30 pl-9"
            />
          </div>

          <Select value={estado} onValueChange={(value) => onEstadoChange(value as "all" | ProductStatus)}>
            <SelectTrigger className="w-full border-white/10 bg-zinc-950/30 md:w-[180px]">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent className="border-white/[0.12] bg-zinc-950/95 text-zinc-100 backdrop-blur-xl">
              <SelectItem value="all">Todos los estados</SelectItem>
              {Object.entries(PRODUCT_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={categoria} onValueChange={(value) => onCategoriaChange(value)}>
            <SelectTrigger className="w-full border-white/10 bg-zinc-950/30 md:w-[180px]">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent className="border-white/[0.12] bg-zinc-950/95 text-zinc-100 backdrop-blur-xl">
              <SelectItem value="all">Todas las categorias</SelectItem>
              {CATEGORIAS_PRODUCTO.map((categoriaItem) => (
                <SelectItem key={categoriaItem} value={categoriaItem}>
                  {categoriaItem}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={onCreateClick}
          className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 text-white transition-all duration-300 hover:scale-[1.02] hover:from-violet-400 hover:to-indigo-500 md:w-auto"
        >
          <Plus className="size-4" /> Nuevo Producto
        </Button>
      </div>

      <p className="mt-3 inline-flex items-center gap-2 text-sm text-zinc-400">
        <Filter className="size-4 text-zinc-500" />
        Mostrando <span className="font-semibold text-zinc-100">{filteredCount}</span> de{" "}
        <span className={cn("font-semibold text-zinc-100")}>{totalCount}</span> productos
      </p>
    </section>
  );
}
