import { JsonCollection } from "@/lib/data/json-adapter";
import type { Product, ProductStatus } from "@/lib/types";

class ProductsCollection extends JsonCollection<Product> {
  constructor() {
    super("data/products.json");
  }

  async updateStatus(id: string, newStatus: ProductStatus): Promise<Product> {
    const product = await this.getById(id);
    if (!product) {
      throw new Error(`Producto con id ${id} no encontrado.`);
    }
    return this.update(id, { estado: newStatus });
  }

  async decrementStock(id: string, cantidad: number): Promise<Product> {
    const product = await this.getById(id);
    if (!product) {
      throw new Error(`Producto con id ${id} no encontrado.`);
    }

    const nuevoStock = product.stockActual - cantidad;
    if (nuevoStock < 0) {
      throw new Error(
        `Stock insuficiente para ${product.nombre}. Disponible: ${product.stockActual}, solicitado: ${cantidad}`,
      );
    }

    const updates: Partial<Product> = { stockActual: nuevoStock };
    if (nuevoStock === 0) {
      updates.estado = "vendido";
    }

    return this.update(id, updates);
  }

  async incrementStock(id: string, cantidad: number): Promise<Product> {
    const product = await this.getById(id);
    if (!product) {
      throw new Error(`Producto con id ${id} no encontrado.`);
    }

    const nuevoStock = product.stockActual + cantidad;
    const updates: Partial<Product> = { stockActual: nuevoStock };
    if (product.estado === "vendido" && nuevoStock > 0) {
      updates.estado = "publicado";
    }

    return this.update(id, updates);
  }
}

export const productsData = new ProductsCollection();
