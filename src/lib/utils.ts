import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
// Stable colour slot per full category, so sub-themes of one niche look different.
export function tone(category = "") {
  const key = category.trim().toLowerCase();
  return [...key].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0) % 5;
}
