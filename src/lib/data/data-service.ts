export interface DataService<T> {
  getAll(): Promise<T[]>;
  getById(id: string): Promise<T | null>;
  create(item: Omit<T, "id" | "creadoEn" | "actualizadoEn">): Promise<T>;
  update(id: string, updates: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
  query(filter: Partial<T>): Promise<T[]>;
}
