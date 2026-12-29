import data from "./parts.json";
import type { Part } from "../types";

export const PARTS = data as Part[];
export const findPart = (id: string) => PARTS.find((p) => p.id === id);
export const toman = (n: number) => `${n.toLocaleString("fa-IR")} تومان`;

export function applyPrices(prices: Record<string, number>) {
  for (const part of PARTS) part.price = prices[part.id] ?? part.price;
}
