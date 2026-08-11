import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Об'єднує класи Tailwind без конфліктів. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
