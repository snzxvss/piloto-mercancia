import { InventarioClient } from "@/components/productos/InventarioClient";
import { productsData } from "@/lib/data/products";

export default async function InventarioPage() {
  const products = await productsData.getAll();
  const sortedProducts = products.sort(
    (a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime(),
  );

  return <InventarioClient initialProducts={sortedProducts} />;
}
