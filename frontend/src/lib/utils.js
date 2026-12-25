import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges conditional class names and resolves Tailwind utility conflicts.
 * Compatible with Aceternity UI and shadcn-style components in JS/JSX.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
