import type { BaseStorage } from "@/shared/storage/BaseStorage";
import { LocalStorage } from "@/shared/storage/LocalStorage";

export const storage: BaseStorage = new LocalStorage();
