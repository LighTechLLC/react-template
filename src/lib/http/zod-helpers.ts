import type { AxiosError } from "axios";
import type { z } from "zod";

export type InferForm<TSchema extends z.ZodTypeAny> = z.infer<TSchema>;

export type ZodIssuePath = (string | number)[];

export type ApiErrorPayload = unknown;

export interface ApiErrorShape<TError = ApiErrorPayload> {
  message?: string;
  code?: string | number;
  error?: TError;
}

export function getZodErrorMessage(error: unknown): string | undefined {
  if (typeof error === "object" && error && "message" in error) {
    return (error as any).message as string;
  }
}

export function toFormDefaultValues<TSchema extends z.ZodTypeAny>(
  _schema: TSchema,
): Partial<InferForm<TSchema>> {
  // Небольшая заглушка: значения по умолчанию лучше собирать из UI/бэка
  return {} as Partial<InferForm<TSchema>>;
}

// --- AxiosError helpers ---

export function isAxiosError<T = unknown>(
  error: unknown,
): error is AxiosError<T> {
  return (
    typeof error === "object" && !!error && (error as any).isAxiosError === true
  );
}

export function extractAxiosError<T = unknown>(
  error: unknown,
): {
  isAxiosError: boolean;
  status?: number;
  data?: T;
  message?: string;
  code?: string | number;
} {
  if (isAxiosError<T>(error)) {
    return {
      isAxiosError: true,
      status: error.response?.status,
      data: error.response?.data as T | undefined,
      message: error.message,
      code: error.code ?? error.response?.status,
    };
  }
  return { isAxiosError: false, message: getZodErrorMessage(error) };
}

// --- Mapping helpers ---

export interface FormFieldError<Name extends string = string> {
  name: Name;
  message: string;
}

// Простой маппер backend-ошибок вида { field: 'message' } или { field: ['m1','m2'] }
export function mapErrorObjectToFormErrors<T extends Record<string, unknown>>(
  errorObject: T | undefined,
  nameTransform: (key: string) => string = k => k,
): FormFieldError[] {
  if (!errorObject || typeof errorObject !== "object") return [];
  const result: FormFieldError[] = [];
  for (const [key, value] of Object.entries(errorObject)) {
    const name = nameTransform(key);
    if (Array.isArray(value)) {
      for (const v of value) {
        if (v != null) result.push({ name, message: String(v) });
      }
    } else if (value != null) {
      result.push({ name, message: String(value) });
    }
  }
  return result;
}

// Преобразование Zod issues в ошибки полей формы
export function mapZodIssuesToFormErrors(
  issues: z.ZodIssue[],
  prefix = "",
): FormFieldError[] {
  return issues.map((issue) => {
    const path = issue.path?.length ? issue.path.join(".") : "";
    const name = prefix ? `${prefix}.${path}`.replace(/\.+$/, "") : path;
    return {
      name,
      message: issue.message,
    };
  });
}

// Подготовка payload для react-hook-form: setError(name, { type, message })
export function toSetErrorPayload(
  errors: FormFieldError[],
  type = "server",
): Array<[string, { type: string; message: string }]> {
  return errors.map(e => [e.name, { type, message: e.message }]);
}
