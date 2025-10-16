import type { AlwaysNullable } from "@/lib/utils";

type BaseStorageKey = string;
type BaseStoragePayload = unknown;
type BaseStorageReturnData<T> = AlwaysNullable<T>;
type BaseStorageSwitch = boolean;

export abstract class BaseStorage {
  public abstract get<T>(key: BaseStorageKey): BaseStorageReturnData<T>;
  public abstract has(key: BaseStorageKey): BaseStorageSwitch;
  public abstract delete(key: BaseStorageKey): BaseStorageSwitch;
  public abstract set(
    key: BaseStorageKey,
    payload: BaseStoragePayload,
  ): BaseStorageSwitch;
}
