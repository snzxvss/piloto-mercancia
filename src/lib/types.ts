export type ProductStatus = "disponible" | "publicado" | "vendido";

export interface ProductVariant {
  nombre: string;
  valor: string;
  sku?: string;
  stock: number;
}

export interface ProductDimensions {
  largoCm: number;
  anchoCm: number;
  altoCm: number;
}

export interface Product {
  id: string;
  nombre: string;
  descripcion?: string;
  sku: string;
  categoria?: string;
  costoProducto: number;
  precioVenta: number;
  pesoKg: number;
  fechaCompra?: string;
  dimensiones: ProductDimensions;
  variantes?: ProductVariant[];
  fotos?: string[];
  stockActual: number;
  stockMinimo: number;
  estado: ProductStatus;
  proveedorId?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface OrderItem {
  productId: string;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  costoUnitario: number;
  subtotal: number;
}

export type OrderStatus = "pendiente" | "confirmada" | "en_camino" | "entregada" | "devuelta" | "cancelada";

export type TipoEnvio = "local" | "nacional";

export type MetodoEntregaLocal = "rappi" | "indriver" | "yango" | "personal" | "otro";

export type ShippingPayer = "comprador" | "vendedor" | "dividido";

export interface Order {
  id: string;
  numero: string;
  clienteNombre: string;
  clienteTelefono: string;
  clienteDireccion: string;
  ciudadDestino: string;
  tipoEnvio: TipoEnvio;
  metodoEntregaLocal?: MetodoEntregaLocal;
  transportadora?: string;
  numeroGuia?: string;
  items: OrderItem[];
  subtotal: number;
  costoEnvio: number;
  total: number;
  estado: OrderStatus;
  quienPagaEnvio: ShippingPayer;
  fechaPedido: string;
  fechaConfirmacion?: string;
  fechaEnvio?: string;
  fechaEntregaEstimada?: string;
  fechaEntregaReal?: string;
  notas?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export type ExpenseType =
  | "compra_mercancia"
  | "envio"
  | "devolucion"
  | "empaque"
  | "transporte"
  | "internet"
  | "plataforma"
  | "otro";

export interface Expense {
  id: string;
  fecha: string;
  tipo: ExpenseType;
  monto: number;
  descripcion: string;
  orderId?: string;
  supplierId?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export type IncomeStatus = "pendiente" | "recibido" | "anulado";

export interface Income {
  id: string;
  orderId: string;
  monto: number;
  estado: IncomeStatus;
  fechaEsperada: string;
  fechaRecibido?: string;
  metodo?: string;
  referencia?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface Supplier {
  id: string;
  nombre: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  ciudad?: string;
  productoPrincipal?: string;
  tiempoEntregaDias?: number;
  activo: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ShippingRate {
  transportadora: string;
  pesoMaxKg: number;
  tarifa: number;
}

export interface AppConfig {
  nombreApp: string;
  logoPath: string | null;
  colorPrimario: string;
  moneda: "COP";
  comisionContraentregaPct: number;
  comisionContraentrega?: number;
  quienPagaEnvioPorDefecto: ShippingPayer;
  umbralStockBajo: number;
  diasPromedioEntrega: number;
  margenMinimoAlerta: number;
  margenMinimoBloqueo: number;
  tarifasEnvio: ShippingRate[];
  ciudadesFrequentes: string[];
  transportadorasActivas: string[];
  actualizadoEn: string;
}

export interface User {
  id: string;
  nombre: string;
  username: string;
  email: string;
  password: string;
  rol: "admin" | "operador";
  activo: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface MarginResult {
  gananciaNet: number;
  margenPorcentaje: number;
  comisionContraentrega: number;
}
