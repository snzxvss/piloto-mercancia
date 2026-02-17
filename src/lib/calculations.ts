import { MarginResult, ShippingRate } from "./types";

export function calcularComisionContraentrega(monto: number, porcentaje: number): number {
  return Math.round(monto * (porcentaje / 100));
}

export function calcularMargen(params: {
  precioVenta: number;
  costoProducto: number;
  costoEnvio: number;
  comisionContraentregaPct: number;
  quienPagaEnvio: "comprador" | "vendedor" | "dividido";
}): MarginResult {
  const {
    precioVenta,
    costoProducto,
    costoEnvio,
    comisionContraentregaPct,
    quienPagaEnvio,
  } = params;

  const comisionContraentrega = calcularComisionContraentrega(precioVenta, comisionContraentregaPct);

  let costoEnvioAplicado = 0;
  if (quienPagaEnvio === "vendedor") {
    costoEnvioAplicado = costoEnvio;
  } else if (quienPagaEnvio === "dividido") {
    costoEnvioAplicado = costoEnvio / 2;
  }

  const gananciaNet = Math.round(precioVenta - costoProducto - costoEnvioAplicado - comisionContraentrega);
  const margenPorcentaje = Number(((gananciaNet / precioVenta) * 100).toFixed(2));

  return {
    gananciaNet,
    margenPorcentaje,
    comisionContraentrega,
  };
}

export function calcularPesoVolumetrico(largo: number, ancho: number, alto: number): number {
  return Number(((largo * ancho * alto) / 6000).toFixed(2));
}

export function calcularCostoEnvio(
  peso: number,
  tarifas: ShippingRate[],
  transportadora?: string,
): number | null {
  const filtered = transportadora
    ? tarifas.filter((t) => t.transportadora === transportadora)
    : tarifas;
  const tarifa = filtered.find((item) => item.pesoMaxKg >= peso);
  return tarifa ? tarifa.tarifa : null;
}

export function formatCOP(monto: number): string {
  const rounded = Math.round(monto);
  const negative = rounded < 0 ? "-" : "";
  const absolute = Math.abs(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negative}$${absolute}`;
}
