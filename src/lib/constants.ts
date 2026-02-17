import {
  type ExpenseType,
  type MetodoEntregaLocal,
  type OrderStatus,
  type ProductStatus,
  type TipoEnvio,
} from "@/lib/types"

export const DEPARTAMENTOS_COLOMBIA = [
  "Amazonas",
  "Antioquia",
  "Arauca",
  "Atlántico",
  "Bolívar",
  "Boyacá",
  "Caldas",
  "Caquetá",
  "Casanare",
  "Cauca",
  "Cesar",
  "Chocó",
  "Córdoba",
  "Cundinamarca",
  "Guainía",
  "Guaviare",
  "Huila",
  "La Guajira",
  "Magdalena",
  "Meta",
  "Nariño",
  "Norte de Santander",
  "Putumayo",
  "Quindío",
  "Risaralda",
  "San Andrés y Providencia",
  "Santander",
  "Sucre",
  "Tolima",
  "Valle del Cauca",
  "Vaupés",
  "Vichada",
  "Bogotá D.C.",
] as const

export const CIUDADES_POR_DEPARTAMENTO: Record<string, string> = {
  "Bogotá": "Bogotá D.C.",
  "Medellín": "Antioquia",
  "Cali": "Valle del Cauca",
  "Barranquilla": "Atlántico",
  "Cartagena": "Bolívar",
  "Bucaramanga": "Santander",
  "Cúcuta": "Norte de Santander",
  "Pereira": "Risaralda",
  "Santa Marta": "Magdalena",
  "Ibagué": "Tolima",
  "Manizales": "Caldas",
  "Pasto": "Nariño",
  "Villavicencio": "Meta",
  "Neiva": "Huila",
  "Armenia": "Quindío",
  "Sincelejo": "Sucre",
  "Valledupar": "Cesar",
  "Montería": "Córdoba",
  "Riohacha": "La Guajira",
  "Popayán": "Cauca",
  "Tunja": "Boyacá",
  "Florencia": "Caquetá",
  "Quibdó": "Chocó",
  "Yopal": "Casanare",
  "Arauca": "Arauca",
  "Leticia": "Amazonas",
  "Mocoa": "Putumayo",
  "Inírida": "Guainía",
  "Mitú": "Vaupés",
  "Puerto Carreño": "Vichada",
  "San José del Guaviare": "Guaviare",
  "San Andrés": "San Andrés y Providencia",
  "Soledad": "Atlántico",
  "Bello": "Antioquia",
  "Envigado": "Antioquia",
  "Itagüí": "Antioquia",
  "Rionegro": "Antioquia",
  "Apartadó": "Antioquia",
  "Turbo": "Antioquia",
  "Palmira": "Valle del Cauca",
  "Buenaventura": "Valle del Cauca",
  "Tuluá": "Valle del Cauca",
  "Cartago": "Valle del Cauca",
  "Buga": "Valle del Cauca",
  "Jamundí": "Valle del Cauca",
  "Fusagasugá": "Cundinamarca",
  "Chía": "Cundinamarca",
  "Soacha": "Cundinamarca",
  "Girardot": "Cundinamarca",
  "Facatativá": "Cundinamarca",
  "Zipaquirá": "Cundinamarca",
  "Maicao": "La Guajira",
  "Sabanalarga": "Atlántico",
  "Magangué": "Bolívar",
  "Turbaco": "Bolívar",
  "Dosquebradas": "Risaralda",
  "Pitalito": "Huila",
  "Ipiales": "Nariño",
  "Mosquera": "Cundinamarca",
  "Cajicá": "Cundinamarca",
}

export const CATEGORIAS_PRODUCTO = [
  "Bolsos",
  "Manos libres",
  "Carteras",
  "Billeteras",
  "Accesorios",
  "Correas",
  "Otro",
] as const

export const TIPOS_GASTO_LABELS: Record<ExpenseType, string> = {
  compra_mercancia: "Compra de mercancía",
  envio: "Envío",
  devolucion: "Devolución",
  empaque: "Empaque",
  transporte: "Transporte",
  internet: "Internet",
  plataforma: "Plataforma",
  otro: "Otro",
}

export const TRANSPORTADORAS = ["Servientrega", "TCC", "Inter Rapidísimo", "Coordinadora", "Otra"] as const

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  disponible: "Disponible",
  publicado: "Publicado",
  vendido: "Vendido",
}

export const PRODUCT_STATUS_BADGE_COLORS: Record<ProductStatus, string> = {
  disponible: "bg-slate-500 text-white",
  publicado: "bg-indigo-600 text-white",
  vendido: "bg-emerald-600 text-white",
}

export const ORDER_VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ["confirmada", "cancelada"],
  confirmada: ["en_camino", "cancelada"],
  en_camino: ["entregada", "devuelta"],
  entregada: [],
  devuelta: [],
  cancelada: [],
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  en_camino: "En camino",
  entregada: "Entregada",
  devuelta: "Devuelta",
  cancelada: "Cancelada",
}

export const ORDER_STATUS_BADGE_COLORS: Record<OrderStatus, string> = {
  pendiente: "bg-amber-500/90 text-black",
  confirmada: "bg-blue-500/90 text-white",
  en_camino: "bg-sky-500/90 text-white",
  entregada: "bg-emerald-600/90 text-white",
  devuelta: "bg-rose-600/90 text-white",
  cancelada: "bg-zinc-600 text-white",
}

export const INCOME_STATUS_LABELS = {
  pendiente: "Pendiente",
  recibido: "Recibido",
} as const

export const INCOME_STATUS_BADGE_COLORS = {
  pendiente: "bg-zinc-500 text-white",
  recibido: "bg-emerald-600 text-white",
} as const

export const METODOS_ENTREGA_LOCAL: Record<MetodoEntregaLocal, string> = {
  rappi: "Rappi",
  indriver: "InDriver",
  yango: "Yango",
  personal: "Entrega personal",
  otro: "Otro",
}

export const TIPO_ENVIO_LABELS: Record<TipoEnvio, string> = {
  local: "Local (Barranquilla)",
  nacional: "Nacional",
}
