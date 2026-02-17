import { JsonCollection } from "@/lib/data/json-adapter";
import { ORDER_VALID_TRANSITIONS } from "@/lib/constants";
import type { Order, OrderStatus } from "@/lib/types";

type NewOrderInput = Omit<Order, "id" | "creadoEn" | "actualizadoEn" | "numero">;

class OrdersCollection extends JsonCollection<Order> {
  constructor() {
    super("data/orders.json");
  }

  private buildOrderNumber(orders: Order[]): string {
    const highest = orders.reduce((max, order) => {
      const match = /^ORD-(\d+)$/.exec(order.numero);
      if (!match) {
        return max;
      }

      const value = Number.parseInt(match[1], 10);
      return Number.isNaN(value) ? max : Math.max(max, value);
    }, 0);

    return `ORD-${String(highest + 1).padStart(3, "0")}`;
  }

  validateTransition(currentStatus: OrderStatus, newStatus: OrderStatus): boolean {
    return ORDER_VALID_TRANSITIONS[currentStatus]?.includes(newStatus) ?? false;
  }

  async updateStatus(id: string, newStatus: OrderStatus): Promise<Order> {
    const order = await this.getById(id);
    if (!order) {
      throw new Error(`Pedido con id ${id} no encontrado.`);
    }

    if (order.estado === newStatus) {
      return order;
    }

    if (!this.validateTransition(order.estado, newStatus)) {
      throw new Error(`Transicion invalida: ${order.estado} -> ${newStatus}.`);
    }

    const now = new Date().toISOString();
    const updates: Partial<Order> = { estado: newStatus };

    if (newStatus === "confirmada" && !order.fechaConfirmacion) {
      updates.fechaConfirmacion = now;
    }

    if (newStatus === "en_camino" && !order.fechaEnvio) {
      updates.fechaEnvio = now;
    }

    if (newStatus === "entregada" && !order.fechaEntregaReal) {
      updates.fechaEntregaReal = now;
    }

    return this.update(id, updates);
  }

  async create(item: NewOrderInput): Promise<Order> {
    const orders = await this.getAll();
    const numero = this.buildOrderNumber(orders);

    return super.create({
      ...item,
      ciudadDestino: item.ciudadDestino || "Barranquilla",
      numero,
    });
  }
}

export const ordersData = new OrdersCollection();
