import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
// Stable colour slot for a category; "Running / Cycling" shares Running's colour.
export function tone(category = "") {
  const group = category.split(/[\/×]/)[0].trim().toLowerCase();
  return [...group].reduce((n, c) => n + c.charCodeAt(0), 0) % 5;
}
