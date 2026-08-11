'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const COMPARE_LIMIT = 4;
const STORAGE_KEY = 'oriel:compare';

type CompareState = {
  publicIds: string[];
  toggle: (publicId: string) => void;
  remove: (publicId: string) => void;
  clear: () => void;
};

/**
 * Список порівняння живе в localStorage і не потребує авторизації.
 * Сервер усе одно перевіряє існування квартир перед показом —
 * ідентифікаторам із браузера не довіряємо.
 */
export const useCompareStore = create<CompareState>()(
  persist(
    (set) => ({
      publicIds: [],
      toggle: (publicId) =>
        set((state) => {
          if (state.publicIds.includes(publicId)) {
            return { publicIds: state.publicIds.filter((id) => id !== publicId) };
          }
          if (state.publicIds.length >= COMPARE_LIMIT) return state;
          return { publicIds: [...state.publicIds, publicId] };
        }),
      remove: (publicId) =>
        set((state) => ({ publicIds: state.publicIds.filter((id) => id !== publicId) })),
      clear: () => set({ publicIds: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (state) => ({ publicIds: state.publicIds }),
    },
  ),
);
