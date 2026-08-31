import { create } from "zustand";

export const useUiStore = create((set) => ({
  selectedProduct: null,
  openProduct: (product) => set({ selectedProduct: product }),
  closeProduct: () => set({ selectedProduct: null }),
}));
