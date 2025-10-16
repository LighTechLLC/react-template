import type { AlwaysNullable } from "@/lib/utils";
import { BaseStorage } from "@/shared/storage/BaseStorage";

export class LocalStorage extends BaseStorage {
  public get<T>(key: string): AlwaysNullable<T> {
    const data = localStorage.getItem(key);

    if (data === null) return null;

    try {
      return JSON.parse(data) as AlwaysNullable<T>;
    } catch {
      return null;
    }
  }

  public set(key: string, payload: unknown): boolean {
    localStorage.setItem(key, String(payload));
    return true;
  }

  public delete(key: string): boolean {
    localStorage.removeItem(key);

    return true;
  }

  public has(key: string): boolean {
    const value = this.get(key);

    return value !== null;
  }
}
