import { Cormorant_Garamond, Manrope, Unbounded } from 'next/font/google';

/** Display — Hero, заголовки секцій, великі цифри. */
export const unbounded = Unbounded({
  subsets: ['cyrillic', 'latin'],
  weight: ['300', '400', '500'],
  variable: '--font-unbounded',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
});

/** Sans — весь контент та інтерфейс. */
export const manrope = Manrope({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
});

/** Serif — точкові преміальні акценти: цитати, номери розділів. */
export const cormorant = Cormorant_Garamond({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
});

export const fontVariables = [unbounded.variable, manrope.variable, cormorant.variable].join(' ');
