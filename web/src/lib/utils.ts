import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// combina clases condicionales de tailwind limpiamente
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
