import { mkdir, readFile, writeFile } from "fs/promises";
import { dirname, join } from "path";
import { v4 as uuidv4 } from "uuid";
import type { DataService } from "@/lib/data/data-service";

type EntityBase = {
  id: string;
  creadoEn: string;
  actualizadoEn: string;
};

const writeLocks = new Map<string, Promise<void>>();

export class JsonCollection<T extends EntityBase> implements DataService<T> {
  constructor(private readonly relativeFilePath: string) {}

  private get filePath(): string {
    return join(process.cwd(), this.relativeFilePath);
  }

  private async ensureFile(): Promise<void> {
    const path = this.filePath;

    try {
      await readFile(path, "utf-8");
    } catch {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, "[]", "utf-8");
    }
  }

  private async readItems(): Promise<T[]> {
    await this.ensureFile();
    const raw = await readFile(this.filePath, "utf-8");

    if (raw.trim().length === 0) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error(`El archivo ${this.relativeFilePath} no contiene un arreglo JSON.`);
    }

    return parsed as T[];
  }

  private async writeItems(items: T[]): Promise<void> {
    await this.withWriteLock(async () => {
      await writeFile(this.filePath, JSON.stringify(items, null, 2), "utf-8");
    });
  }

  private async withWriteLock(operation: () => Promise<void>): Promise<void> {
    const key = this.filePath;
    const previous = writeLocks.get(key) ?? Promise.resolve();

    const next = previous.then(operation, operation);
    writeLocks.set(key, next);

    try {
      await next;
    } finally {
      if (writeLocks.get(key) === next) {
        writeLocks.delete(key);
      }
    }
  }

  async getAll(): Promise<T[]> {
    return this.readItems();
  }

  async getById(id: string): Promise<T | null> {
    const items = await this.readItems();
    return items.find((item) => item.id === id) ?? null;
  }

  async create(item: Omit<T, "id" | "creadoEn" | "actualizadoEn">): Promise<T> {
    const items = await this.readItems();
    const now = new Date().toISOString();

    const newItem = {
      ...item,
      id: uuidv4(),
      creadoEn: now,
      actualizadoEn: now,
    } as T;

    items.push(newItem);
    await this.writeItems(items);

    return newItem;
  }

  async update(id: string, updates: Partial<T>): Promise<T> {
    const items = await this.readItems();
    const index = items.findIndex((item) => item.id === id);

    if (index === -1) {
      throw new Error(`Registro con id ${id} no encontrado.`);
    }

    const current = items[index];
    const updatedItem = {
      ...current,
      ...updates,
      id: current.id,
      creadoEn: current.creadoEn,
      actualizadoEn: new Date().toISOString(),
    } as T;

    items[index] = updatedItem;
    await this.writeItems(items);

    return updatedItem;
  }

  async delete(id: string): Promise<boolean> {
    const items = await this.readItems();
    const filtered = items.filter((item) => item.id !== id);

    if (filtered.length === items.length) {
      return false;
    }

    await this.writeItems(filtered);
    return true;
  }

  async query(filter: Partial<T>): Promise<T[]> {
    const entries = Object.entries(filter) as Array<[keyof T, T[keyof T]]>;
    if (entries.length === 0) {
      return this.readItems();
    }

    const items = await this.readItems();
    return items.filter((item) =>
      entries.every(([key, value]) => item[key] === value),
    );
  }
}
