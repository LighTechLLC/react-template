import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export type AlwaysNullable<T> = Exclude<T, null> | null;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getObjectKeys = <T extends object>(obj: T): (keyof T)[] => {
  return Object.keys(obj) as (keyof T)[];
};
