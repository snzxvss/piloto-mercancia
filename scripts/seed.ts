import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { addDays, subDays } from "date-fns";
import { v4 as uuidv4 } from "uuid";

import type { AppConfig, Expense, Income, Order, OrderStatus, Product, Supplier } from "../src/lib/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT_DIR, "data");

const toIso = (date: Date): string => date.toISOString();

async function writeJson<T>(fileName: string, data: T): Promise<void> {
  const filePath = path.join(DATA_DIR, fileName);
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function shippingTotal(subtotal: number, costoEnvio: number, quienPagaEnvio: Order["quienPagaEnvio"]): number {
  if (quienPagaEnvio === "comprador") {
    return subtotal + costoEnvio;
  }

  if (quienPagaEnvio === "dividido") {
    return subtotal + Math.round(costoEnvio / 2);
  }

  return subtotal;
}

async function main(): Promise<void> {
  const now = new Date();

  await mkdir(DATA_DIR, { recursive: true });

  await writeJson("suppliers.json", []);
  await writeJson("products.json", []);
  await writeJson("orders.json", []);
  await writeJson("expenses.json", []);
  await writeJson("incomes.json", []);

  const suppliers: Supplier[] = [
    {
      id: uuidv4(),
      nombre: "Proveedora Diana",
      telefono: "3103456789",
      email: "contacto@proveedoradiana.co",
      direccion: "Cra 19 #53-24",
      ciudad: "Bogota",
      productoPrincipal: "Bolsos",
      tiempoEntregaDias: 4,
      activo: true,
      creadoEn: toIso(subDays(now, 95)),
      actualizadoEn: toIso(subDays(now, 18)),
    },
    {
      id: uuidv4(),
      nombre: "Bolsos MaryLu",
      telefono: "3204567890",
      email: "ventas@bolsosmarylu.co",
      direccion: "Calle 10 #43D-88",
      ciudad: "Medellin",
      productoPrincipal: "Manos libres",
      tiempoEntregaDias: 3,
      activo: true,
      creadoEn: toIso(subDays(now, 90)),
      actualizadoEn: toIso(subDays(now, 12)),
    },
    {
      id: uuidv4(),
      nombre: "Accesorios JM",
      telefono: "3005678901",
      email: "comercial@accesoriosjm.com",
      direccion: "Av 6N #28-43",
      ciudad: "Cali",
      productoPrincipal: "Accesorios",
      tiempoEntregaDias: 5,
      activo: true,
      creadoEn: toIso(subDays(now, 88)),
      actualizadoEn: toIso(subDays(now, 10)),
    },
  ];

  const products: Product[] = [
    {
      id: uuidv4(),
      nombre: "Bolso Cruzado Rosa",
      descripcion: "Bolso cruzado en cuero sintetico con broche dorado.",
      sku: "BOL-001",
      categoria: "Bolsos",
      costoProducto: 28000,
      precioVenta: 68000,
      pesoKg: 0.72,
      fechaCompra: toIso(subDays(now, 84)),
      dimensiones: { largoCm: 26, anchoCm: 9, altoCm: 20 },
      stockActual: 3,
      stockMinimo: 1,
      estado: "publicado",
      proveedorId: suppliers[0].id,
      creadoEn: toIso(subDays(now, 84)),
      actualizadoEn: toIso(subDays(now, 7)),
    },
    {
      id: uuidv4(),
      nombre: "Bolso Tote Beige Ejecutivo",
      descripcion: "Tote espacioso con bolsillo interno y cierre metalico.",
      sku: "BOL-002",
      categoria: "Bolsos",
      costoProducto: 35000,
      precioVenta: 80000,
      pesoKg: 1.1,
      fechaCompra: toIso(subDays(now, 73)),
      dimensiones: { largoCm: 34, anchoCm: 11, altoCm: 28 },
      stockActual: 2,
      stockMinimo: 1,
      estado: "publicado",
      proveedorId: suppliers[0].id,
      creadoEn: toIso(subDays(now, 73)),
      actualizadoEn: toIso(subDays(now, 6)),
    },
    {
      id: uuidv4(),
      nombre: "Bolso Shoulder Negro Charol",
      descripcion: "Shoulder bag compacto con acabado charol brillante.",
      sku: "BOL-003",
      categoria: "Bolsos",
      costoProducto: 24000,
      precioVenta: 59000,
      pesoKg: 0.64,
      fechaCompra: toIso(subDays(now, 62)),
      dimensiones: { largoCm: 24, anchoCm: 8, altoCm: 18 },
      stockActual: 4,
      stockMinimo: 1,
      estado: "publicado",
      proveedorId: suppliers[1].id,
      creadoEn: toIso(subDays(now, 62)),
      actualizadoEn: toIso(subDays(now, 4)),
    },
    {
      id: uuidv4(),
      nombre: "Bolso Mini Verde Menta",
      descripcion: "Mini bolso para salidas casuales con correa ajustable.",
      sku: "BOL-004",
      categoria: "Bolsos",
      costoProducto: 18000,
      precioVenta: 45000,
      pesoKg: 0.38,
      fechaCompra: toIso(subDays(now, 58)),
      dimensiones: { largoCm: 20, anchoCm: 7, altoCm: 15 },
      stockActual: 5,
      stockMinimo: 2,
      estado: "publicado",
      proveedorId: suppliers[2].id,
      creadoEn: toIso(subDays(now, 58)),
      actualizadoEn: toIso(subDays(now, 2)),
    },
    {
      id: uuidv4(),
      nombre: "Manos Libres Negro Clasico",
      descripcion: "Manos libres liviano con dos compartimientos.",
      sku: "ML-001",
      categoria: "Manos libres",
      costoProducto: 12000,
      precioVenta: 30000,
      pesoKg: 0.42,
      fechaCompra: toIso(subDays(now, 55)),
      dimensiones: { largoCm: 21, anchoCm: 6, altoCm: 16 },
      stockActual: 2,
      stockMinimo: 1,
      estado: "disponible",
      proveedorId: suppliers[1].id,
      creadoEn: toIso(subDays(now, 55)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Manos Libres Azul Petroleo",
      descripcion: "Diseno urbano con cremallera frontal de facil acceso.",
      sku: "ML-002",
      categoria: "Manos libres",
      costoProducto: 15000,
      precioVenta: 35000,
      pesoKg: 0.47,
      fechaCompra: toIso(subDays(now, 49)),
      dimensiones: { largoCm: 22, anchoCm: 6, altoCm: 15 },
      stockActual: 2,
      stockMinimo: 1,
      estado: "publicado",
      proveedorId: suppliers[1].id,
      creadoEn: toIso(subDays(now, 49)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Manos Libres Arena Premium",
      descripcion: "Acabado texturizado y correa ancha removible.",
      sku: "ML-003",
      categoria: "Manos libres",
      costoProducto: 8000,
      precioVenta: 20000,
      pesoKg: 0.35,
      fechaCompra: toIso(subDays(now, 46)),
      dimensiones: { largoCm: 19, anchoCm: 5, altoCm: 14 },
      stockActual: 1,
      stockMinimo: 1,
      estado: "publicado",
      proveedorId: suppliers[2].id,
      creadoEn: toIso(subDays(now, 46)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Cartera Larga Vinotinto",
      descripcion: "Cartera con ranuras internas y cierre completo.",
      sku: "CAR-001",
      categoria: "Carteras",
      costoProducto: 30000,
      precioVenta: 70000,
      pesoKg: 0.58,
      fechaCompra: toIso(subDays(now, 39)),
      dimensiones: { largoCm: 23, anchoCm: 4, altoCm: 13 },
      stockActual: 2,
      stockMinimo: 1,
      estado: "publicado",
      proveedorId: suppliers[0].id,
      creadoEn: toIso(subDays(now, 39)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Cartera Corta Marfil",
      descripcion: "Cartera compacta con broche magnetico interior.",
      sku: "CAR-002",
      categoria: "Carteras",
      costoProducto: 22000,
      precioVenta: 55000,
      pesoKg: 0.52,
      fechaCompra: toIso(subDays(now, 34)),
      dimensiones: { largoCm: 20, anchoCm: 4, altoCm: 12 },
      stockActual: 2,
      stockMinimo: 1,
      estado: "publicado",
      proveedorId: suppliers[0].id,
      creadoEn: toIso(subDays(now, 34)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Billetera Doble Cierre Nude",
      descripcion: "Billetera amplia para documentos y tarjetas.",
      sku: "BIL-001",
      categoria: "Billeteras",
      costoProducto: 18000,
      precioVenta: 40000,
      pesoKg: 0.31,
      fechaCompra: toIso(subDays(now, 27)),
      dimensiones: { largoCm: 18, anchoCm: 3, altoCm: 11 },
      stockActual: 0,
      stockMinimo: 1,
      estado: "vendido",
      proveedorId: suppliers[2].id,
      creadoEn: toIso(subDays(now, 27)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Billetera Compacta Taupe",
      descripcion: "Billetera de bolsillo con compartimiento para monedas.",
      sku: "BIL-002",
      categoria: "Billeteras",
      costoProducto: 10000,
      precioVenta: 25000,
      pesoKg: 0.3,
      fechaCompra: toIso(subDays(now, 22)),
      dimensiones: { largoCm: 14, anchoCm: 3, altoCm: 9 },
      stockActual: 1,
      stockMinimo: 1,
      estado: "disponible",
      proveedorId: suppliers[2].id,
      creadoEn: toIso(subDays(now, 22)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Accesorio Llavero Corazon Dorado",
      descripcion: "Llavero metalico decorativo para bolso y cartera.",
      sku: "ACC-001",
      categoria: "Accesorios",
      costoProducto: 7000,
      precioVenta: 18000,
      pesoKg: 0.33,
      fechaCompra: toIso(subDays(now, 14)),
      dimensiones: { largoCm: 9, anchoCm: 2, altoCm: 9 },
      stockActual: 6,
      stockMinimo: 2,
      estado: "publicado",
      proveedorId: suppliers[2].id,
      creadoEn: toIso(subDays(now, 14)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
    {
      id: uuidv4(),
      nombre: "Bolso Crossbody Gris Oscuro",
      descripcion: "Bolso crossbody moderno con multiples compartimientos.",
      sku: "BOL-005",
      categoria: "Bolsos",
      costoProducto: 32000,
      precioVenta: 75000,
      pesoKg: 0.85,
      fechaCompra: toIso(subDays(now, 10)),
      dimensiones: { largoCm: 28, anchoCm: 10, altoCm: 22 },
      stockActual: 0,
      stockMinimo: 1,
      estado: "vendido",
      proveedorId: suppliers[0].id,
      creadoEn: toIso(subDays(now, 10)),
      actualizadoEn: toIso(subDays(now, 1)),
    },
  ];

  const createOrderItem = (product: Product, cantidad = 1): Order["items"][number] => ({
    productId: product.id,
    productoNombre: product.nombre,
    cantidad,
    precioUnitario: product.precioVenta,
    costoUnitario: product.costoProducto,
    subtotal: product.precioVenta * cantidad,
  });

  const orderData: Array<{
    numero: string;
    clienteNombre: string;
    clienteTelefono: string;
    clienteDireccion: string;
    ciudadDestino: string;
    tipoEnvio: "local" | "nacional";
    metodoEntregaLocal?: "rappi" | "indriver" | "personal" | "otro";
    productIndexes: number[];
    costoEnvio: number;
    quienPagaEnvio: Order["quienPagaEnvio"];
    fechaPedidoDaysAgo: number;
    estado: OrderStatus;
    transportadora?: string;
    numeroGuia?: string;
    notas?: string;
  }> = [
    {
      numero: "ORD-2026-001",
      clienteNombre: "Maria Fernanda Lopez",
      clienteTelefono: "3104567890",
      clienteDireccion: "Cra 45 #23-12",
      ciudadDestino: "Barranquilla",
      tipoEnvio: "local",
      metodoEntregaLocal: "rappi",
      productIndexes: [4, 5],
      costoEnvio: 7000,
      quienPagaEnvio: "comprador",
      fechaPedidoDaysAgo: 58,
      estado: "pendiente",
      notas: "Cliente solicita entrega en jornada de la tarde.",
    },
    {
      numero: "ORD-2026-002",
      clienteNombre: "Andrea Carolina Ruiz",
      clienteTelefono: "3006789012",
      clienteDireccion: "Calle 72 #10-45",
      ciudadDestino: "Barranquilla",
      tipoEnvio: "local",
      metodoEntregaLocal: "indriver",
      productIndexes: [6],
      costoEnvio: 8000,
      quienPagaEnvio: "comprador",
      fechaPedidoDaysAgo: 51,
      estado: "pendiente",
      notas: "Prefiere pago contraentrega.",
    },
    {
      numero: "ORD-2026-003",
      clienteNombre: "Laura Camila Hernandez",
      clienteTelefono: "3207654321",
      clienteDireccion: "Av 3N #44-90",
      ciudadDestino: "Cali",
      tipoEnvio: "nacional",
      productIndexes: [7],
      costoEnvio: 14500,
      quienPagaEnvio: "comprador",
      fechaPedidoDaysAgo: 40,
      estado: "confirmada",
      transportadora: "Inter Rapidisimo",
      numeroGuia: "INT76543001",
    },
    {
      numero: "ORD-2026-004",
      clienteNombre: "Paola Jimena Castro",
      clienteTelefono: "3109988776",
      clienteDireccion: "Calle 8 #15-62",
      ciudadDestino: "Bucaramanga",
      tipoEnvio: "nacional",
      productIndexes: [8, 7],
      costoEnvio: 12000,
      quienPagaEnvio: "vendedor",
      fechaPedidoDaysAgo: 34,
      estado: "en_camino",
      transportadora: "Servientrega",
      numeroGuia: "SVG22100490",
    },
    {
      numero: "ORD-2026-005",
      clienteNombre: "Valentina Rojas Martinez",
      clienteTelefono: "3203344556",
      clienteDireccion: "Cra 9 #31-18",
      ciudadDestino: "Cartagena",
      tipoEnvio: "nacional",
      productIndexes: [9],
      costoEnvio: 13000,
      quienPagaEnvio: "comprador",
      fechaPedidoDaysAgo: 26,
      estado: "en_camino",
      transportadora: "TCC",
      numeroGuia: "TCC99812004",
    },
    {
      numero: "ORD-2026-006",
      clienteNombre: "Daniela Patricia Gomez",
      clienteTelefono: "3002233445",
      clienteDireccion: "Cra 11 #25-30",
      ciudadDestino: "Barranquilla",
      tipoEnvio: "local",
      metodoEntregaLocal: "personal",
      productIndexes: [9],
      costoEnvio: 5000,
      quienPagaEnvio: "comprador",
      fechaPedidoDaysAgo: 21,
      estado: "entregada",
    },
    {
      numero: "ORD-2026-007",
      clienteNombre: "Diana Marcela Perez",
      clienteTelefono: "3105544332",
      clienteDireccion: "Calle 14 #7-92",
      ciudadDestino: "Santa Marta",
      tipoEnvio: "nacional",
      productIndexes: [10],
      costoEnvio: 11000,
      quienPagaEnvio: "comprador",
      fechaPedidoDaysAgo: 16,
      estado: "devuelta",
      transportadora: "Inter Rapidisimo",
      numeroGuia: "INT55671221",
      notas: "Producto devuelto por cambio de color.",
    },
    {
      numero: "ORD-2026-008",
      clienteNombre: "Sofia Alejandra Torres",
      clienteTelefono: "3201122334",
      clienteDireccion: "Cra 32 #44-21",
      ciudadDestino: "Barranquilla",
      tipoEnvio: "local",
      metodoEntregaLocal: "rappi",
      productIndexes: [0],
      costoEnvio: 7000,
      quienPagaEnvio: "comprador",
      fechaPedidoDaysAgo: 9,
      estado: "cancelada",
      notas: "Orden cancelada antes de alistar mercancia.",
    },
  ];

  const orders: Order[] = orderData.map((entry) => {
    const items = entry.productIndexes.map((productIndex) => createOrderItem(products[productIndex]));
    const subtotal = items.reduce((acc, item) => acc + item.subtotal, 0);
    const total = shippingTotal(subtotal, entry.costoEnvio, entry.quienPagaEnvio);
    const fechaPedido = subDays(now, entry.fechaPedidoDaysAgo);

    const order: Order = {
      id: uuidv4(),
      numero: entry.numero,
      clienteNombre: entry.clienteNombre,
      clienteTelefono: entry.clienteTelefono,
      clienteDireccion: entry.clienteDireccion,
      ciudadDestino: entry.ciudadDestino,
      tipoEnvio: entry.tipoEnvio,
      items,
      subtotal,
      costoEnvio: entry.costoEnvio,
      total,
      estado: entry.estado,
      quienPagaEnvio: entry.quienPagaEnvio,
      fechaPedido: toIso(fechaPedido),
      fechaEntregaEstimada: toIso(addDays(fechaPedido, 3)),
      notas: entry.notas,
      creadoEn: toIso(fechaPedido),
      actualizadoEn: toIso(addDays(fechaPedido, 1)),
    };

    if (entry.metodoEntregaLocal) {
      order.metodoEntregaLocal = entry.metodoEntregaLocal;
    }

    if (entry.transportadora) {
      order.transportadora = entry.transportadora;
    }

    if (entry.numeroGuia) {
      order.numeroGuia = entry.numeroGuia;
    }

    if (entry.estado === "confirmada") {
      order.fechaConfirmacion = toIso(addDays(fechaPedido, 1));
    }

    if (entry.estado === "en_camino") {
      order.fechaEnvio = toIso(addDays(fechaPedido, 2));
    }

    if (entry.estado === "entregada") {
      order.fechaEnvio = toIso(addDays(fechaPedido, 2));
      order.fechaEntregaReal = toIso(addDays(fechaPedido, 4));
      order.actualizadoEn = toIso(addDays(fechaPedido, 4));
    }

    if (entry.estado === "devuelta") {
      order.fechaEnvio = toIso(addDays(fechaPedido, 2));
      order.fechaEntregaReal = toIso(addDays(fechaPedido, 6));
      order.actualizadoEn = toIso(addDays(fechaPedido, 6));
    }

    if (entry.estado === "cancelada") {
      order.fechaEntregaEstimada = undefined;
      order.transportadora = undefined;
      order.numeroGuia = undefined;
      order.actualizadoEn = toIso(addDays(fechaPedido, 1));
    }

    return order;
  });

  const statusCounts = orders.reduce<Record<OrderStatus, number>>(
    (acc, order) => {
      acc[order.estado] += 1;
      return acc;
    },
    {
      pendiente: 0,
      confirmada: 0,
      en_camino: 0,
      entregada: 0,
      devuelta: 0,
      cancelada: 0,
    },
  );

  if (
    statusCounts.pendiente !== 2 ||
    statusCounts.confirmada !== 1 ||
    statusCounts.en_camino !== 2 ||
    statusCounts.entregada !== 1 ||
    statusCounts.devuelta !== 1 ||
    statusCounts.cancelada !== 1
  ) {
    throw new Error("La distribucion de estados de orden no coincide con la requerida.");
  }

  const expenses: Expense[] = [
    ...products.map<Expense>((product, index) => {
      const fecha = subDays(now, 90 - index * 7);
      return {
        id: uuidv4(),
        fecha: toIso(fecha),
        tipo: "compra_mercancia",
        monto: product.costoProducto,
        descripcion: `Compra de inventario: ${product.nombre}`,
        ...(product.proveedorId ? { supplierId: product.proveedorId } : {}),
        creadoEn: toIso(fecha),
        actualizadoEn: toIso(fecha),
      };
    }),
    {
      id: uuidv4(),
      fecha: toIso(subDays(now, 24)),
      tipo: "empaque",
      monto: 15000,
      descripcion: "Compra de bolsas de empaque y cinta adhesiva.",
      creadoEn: toIso(subDays(now, 24)),
      actualizadoEn: toIso(subDays(now, 24)),
    },
    {
      id: uuidv4(),
      fecha: toIso(subDays(now, 12)),
      tipo: "transporte",
      monto: 8000,
      descripcion: "Transporte local para entrega de mercancia al operador logistica.",
      creadoEn: toIso(subDays(now, 12)),
      actualizadoEn: toIso(subDays(now, 12)),
    },
  ];

  const vendorShippingOrder = orders.find((order) => order.quienPagaEnvio === "vendedor");
  if (!vendorShippingOrder) {
    throw new Error("Debe existir al menos una orden con envio pagado por vendedor.");
  }

  expenses.push({
    id: uuidv4(),
    fecha: toIso(addDays(new Date(vendorShippingOrder.fechaPedido), 1)),
    tipo: "envio",
    monto: vendorShippingOrder.costoEnvio,
    descripcion: `Flete asumido por vendedor para ${vendorShippingOrder.numero}`,
    orderId: vendorShippingOrder.id,
    creadoEn: toIso(addDays(new Date(vendorShippingOrder.fechaPedido), 1)),
    actualizadoEn: toIso(addDays(new Date(vendorShippingOrder.fechaPedido), 1)),
  });

  const incomes: Income[] = orders.map((order, index) => {
    const esperado = addDays(new Date(order.fechaPedido), 2);
    const creado = new Date(order.creadoEn);

    if (order.estado === "entregada") {
      const fechaRecibido = addDays(new Date(order.fechaEntregaReal ?? order.fechaPedido), 1);
      return {
        id: uuidv4(),
        orderId: order.id,
        monto: order.total,
        estado: "recibido",
        fechaEsperada: toIso(esperado),
        fechaRecibido: toIso(fechaRecibido),
        metodo: index % 2 === 0 ? "transferencia" : "nequi",
        referencia: `ING-${order.numero.replace("ORD-", "")}`,
        creadoEn: toIso(creado),
        actualizadoEn: toIso(fechaRecibido),
      };
    }

    if (order.estado === "devuelta" || order.estado === "cancelada") {
      return {
        id: uuidv4(),
        orderId: order.id,
        monto: order.total,
        estado: "anulado",
        fechaEsperada: toIso(esperado),
        creadoEn: toIso(creado),
        actualizadoEn: toIso(addDays(creado, 1)),
      };
    }

    return {
      id: uuidv4(),
      orderId: order.id,
      monto: order.total,
      estado: "pendiente",
      fechaEsperada: toIso(esperado),
      creadoEn: toIso(creado),
      actualizadoEn: toIso(addDays(creado, 1)),
    };
  });

  const config: AppConfig = {
    nombreApp: "Sin Nombre",
    logoPath: null,
    colorPrimario: "#6366f1",
    moneda: "COP",
    comisionContraentregaPct: 5,
    comisionContraentrega: 5,
    quienPagaEnvioPorDefecto: "comprador",
    umbralStockBajo: 5,
    diasPromedioEntrega: 3,
    margenMinimoAlerta: 15,
    margenMinimoBloqueo: 0,
    tarifasEnvio: [
      { transportadora: "Inter Rapidisimo", pesoMaxKg: 5, tarifa: 7000 },
      { transportadora: "Inter Rapidisimo", pesoMaxKg: 5, tarifa: 14500 },
      { transportadora: "Servientrega", pesoMaxKg: 5, tarifa: 12000 },
      { transportadora: "TCC", pesoMaxKg: 5, tarifa: 11000 },
      { transportadora: "Coordinadora", pesoMaxKg: 5, tarifa: 9500 },
    ],
    ciudadesFrequentes: ["Barranquilla", "Bogota", "Medellin", "Cali", "Cartagena", "Santa Marta", "Bucaramanga"],
    transportadorasActivas: ["Servientrega", "TCC", "Inter Rapidisimo", "Coordinadora"],
    actualizadoEn: toIso(now),
  };

  await writeJson("suppliers.json", suppliers);
  await writeJson("products.json", products);
  await writeJson("orders.json", orders);
  await writeJson("expenses.json", expenses);
  await writeJson("incomes.json", incomes);
  await writeJson("config.json", config);

  console.log("Seed de demo generado correctamente.");
  console.log(`- Proveedores: ${suppliers.length}`);
  console.log(`- Productos: ${products.length}`);
  console.log(`- Ordenes: ${orders.length}`);
  console.log(`- Gastos: ${expenses.length}`);
  console.log(`- Ingresos: ${incomes.length}`);
  console.log(`- Nombre app: ${config.nombreApp}`);
}

main().catch((error) => {
  console.error("Error ejecutando seed:", error);
  process.exitCode = 1;
});
