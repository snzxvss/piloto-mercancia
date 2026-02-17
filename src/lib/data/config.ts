import { mkdir, readFile, writeFile } from "fs/promises";
import { dirname, join } from "path";
import { AppConfig } from "@/lib/types";

const CONFIG_PATH = join(process.cwd(), "data/config.json");

const DEFAULT_CONFIG: AppConfig = {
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
  tarifasEnvio: [],
  ciudadesFrequentes: ["Barranquilla", "Bogotá", "Medellín", "Cali"],
  transportadorasActivas: ["Servientrega", "TCC", "Inter Rapidísimo", "Coordinadora"],
  actualizadoEn: new Date().toISOString(),
};

let writeQueue: Promise<void> = Promise.resolve();

async function withWriteLock(operation: () => Promise<void>): Promise<void> {
  const next = writeQueue.then(operation, operation);
  writeQueue = next;
  await next;
}

async function ensureConfigFile(): Promise<void> {
  try {
    const raw = await readFile(CONFIG_PATH, "utf-8");
    if (raw.trim().length > 0) {
      return;
    }
  } catch {
    await mkdir(dirname(CONFIG_PATH), { recursive: true });
  }

  await writeFile(CONFIG_PATH, JSON.stringify(DEFAULT_CONFIG, null, 2), "utf-8");
}

export async function getConfig(): Promise<AppConfig> {
  await ensureConfigFile();
  const raw = await readFile(CONFIG_PATH, "utf-8");

  const parsed = JSON.parse(raw) as Partial<AppConfig>;
  const comisionContraentregaPct =
    parsed.comisionContraentregaPct ??
    parsed.comisionContraentrega ??
    DEFAULT_CONFIG.comisionContraentregaPct;

  return {
    ...DEFAULT_CONFIG,
    ...parsed,
    comisionContraentregaPct,
    comisionContraentrega: parsed.comisionContraentrega ?? comisionContraentregaPct,
    actualizadoEn: parsed.actualizadoEn ?? DEFAULT_CONFIG.actualizadoEn,
  };
}

export async function updateConfig(updates: Partial<AppConfig>): Promise<AppConfig> {
  const current = await getConfig();

  const comisionContraentregaPct =
    updates.comisionContraentregaPct ?? updates.comisionContraentrega ?? current.comisionContraentregaPct;

  const next: AppConfig = {
    ...current,
    ...updates,
    comisionContraentregaPct,
    comisionContraentrega: comisionContraentregaPct,
    actualizadoEn: new Date().toISOString(),
  };

  await withWriteLock(async () => {
    await writeFile(CONFIG_PATH, JSON.stringify(next, null, 2), "utf-8");
  });

  return next;
}

export { DEFAULT_CONFIG };
