"use client";

import { ArrowRightLeft, Box } from "lucide-react";
import { Boxes, Tag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PRODUCT_STATUS_LABELS } from "@/lib/constants";
import type { Product, ProductStatus } from "@/lib/types";
import { cn, formatCOP } from "@/lib/utils";

const PRODUCT_TRANSITIONS: Record<ProductStatus, ProductStatus[]> = {
  disponible: ["publicado"],
  publicado: ["disponible"],
  vendido: [],
};

const PRODUCT_STATUS_GRADIENTS: Record<ProductStatus, string> = {
  disponible: "from-emerald-400/85 via-emerald-500/75 to-emerald-700/90",
  publicado: "from-violet-400/85 via-indigo-500/75 to-violet-700/90",
  vendido: "from-amber-300/85 via-orange-400/75 to-amber-600/90",
};

type ProductCardProps = {
  product: Product;
  onEdit: (product: Product) => void;
  onStatusChange: (productId: string, status: ProductStatus) => Promise<void>;
};

export function ProductCard({ product, onEdit, onStatusChange }: ProductCardProps) {
  const image = product.fotos?.[0];
  const nextTransitions = PRODUCT_TRANSITIONS[product.estado] ?? [];

  return (
    <Card
      className="group animate-fade-in-up cursor-pointer overflow-hidden border-white/[0.08] bg-white/[0.03] py-0 backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-white/15 hover:bg-white/[0.05]"
      onClick={() => onEdit(product)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-900/60">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.nombre}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-500">
            <Box className="size-12" />
          </div>
        )}

        <Badge className="absolute top-3 left-3 isolate overflow-hidden border-white/20 bg-transparent text-white relative">
          <span
            className={cn(
              "absolute inset-0 -z-10 bg-gradient-to-r opacity-90",
              PRODUCT_STATUS_GRADIENTS[product.estado],
            )}
          />
          {PRODUCT_STATUS_LABELS[product.estado]}
        </Badge>

        <div className="absolute right-3 bottom-3 rounded-lg border border-white/10 bg-zinc-950/70 px-2 py-1 backdrop-blur-md">
          <p className="text-xs font-semibold text-zinc-100">{formatCOP(product.precioVenta)}</p>
        </div>
      </div>

      <CardContent className="space-y-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-base font-semibold text-zinc-100">{product.nombre}</h3>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-400">
            <Tag className="size-3.5 text-zinc-500" />
            SKU: {product.sku}
          </p>
        </div>

        <div>
          <p className="text-sm text-zinc-400">Costo: {formatCOP(product.costoProducto)}</p>
        </div>

        <div className="flex items-center justify-between text-sm text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <Boxes className="size-4 text-zinc-500" />
            Stock: <span className="font-semibold text-zinc-100">{product.stockActual}</span>
          </span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-white/15 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]"
                onClick={(event) => event.stopPropagation()}
              >
                <ArrowRightLeft className="size-4" /> Estado
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="border-white/[0.12] bg-zinc-950/95 text-zinc-100 backdrop-blur-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <DropdownMenuLabel>Cambiar estado</DropdownMenuLabel>
              {nextTransitions.length === 0 ? (
                <DropdownMenuItem disabled>Sin transiciones disponibles</DropdownMenuItem>
              ) : (
                nextTransitions.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onClick={async (event) => {
                      event.stopPropagation();
                      await onStatusChange(product.id, status);
                    }}
                  >
                    {PRODUCT_STATUS_LABELS[status]}
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}
