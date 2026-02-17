import { clsx, type ClassValue } from "clsx"
import { format } from "date-fns"
import { twMerge } from "tailwind-merge"
import { v4 as uuidv4 } from "uuid"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCOP(monto: number): string {
  const valor = Math.round(Math.abs(monto)).toLocaleString("es-CO")
  return monto < 0 ? `-$${valor}` : `$${valor}`
}

export function generateId(): string {
  return uuidv4()
}

export function formatDate(date: string): string {
  return format(new Date(date), "dd/MM/yyyy")
}

export function formatDateTime(date: string): string {
  return format(new Date(date), "dd/MM/yyyy HH:mm")
}
