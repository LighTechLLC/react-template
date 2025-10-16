type HttpMethod = "GET" | "PUT" | "PATCH" | "POST" | "DELETE";

interface HeadersCookies {
  // "set-cookie"?: string[];
}

interface BaseHeaders {
  [x: string]: string | string[] | number | boolean | null | undefined;
}

export type Headers = BaseHeaders & HeadersCookies;

type ResponseType =
  | "arraybuffer"
  | "blob"
  | "document"
  | "json"
  | "text"
  | "stream"
  | "formdata";

export interface RequestConfig<TData = unknown> {
  url: string;
  method: HttpMethod;
  params?: unknown;
  data?: TData;
  responseType?: ResponseType;
  signal?: AbortSignal;
  headers?: Headers;
  baseURL?: string;
}

export interface ResponseConfig<TData = unknown> {
  data: TData;
  status: number;
  statusText: string;
  headers?: Headers;
}

export type ResponseErrorConfig<_TError = unknown> = any;

export abstract class BaseFetch {
  protected baseUrl = "";

  constructor(url: string) {
    this.baseUrl = url;
  }

  public abstract get<TResponseData = unknown, TRequestData = any>(
    url: string,
    config?: Partial<RequestConfig<TRequestData | FormData>>,
  ): Promise<ResponseConfig<TResponseData>>;

  public abstract post<TResponseData = unknown, TRequestData = any>(
    url: string,
    data: TRequestData,
    config?: Partial<RequestConfig<TRequestData | FormData>>,
  ): Promise<ResponseConfig<TResponseData>>;

  public abstract patch<TResponseData = unknown, TRequestData = any>(
    url: string,
    data: TRequestData,
    config?: Partial<RequestConfig<TRequestData | FormData>>,
  ): Promise<ResponseConfig<TResponseData>>;

  public abstract put<TResponseData = unknown, TRequestData = any>(
    url: string,
    data: TRequestData,
    config?: Partial<RequestConfig<TRequestData | FormData>>,
  ): Promise<ResponseConfig<TResponseData>>;

  public abstract delete<TResponseData = unknown, TRequestData = any>(
    url: string,
    config?: Partial<RequestConfig<TRequestData | FormData>>,
  ): Promise<ResponseConfig<TResponseData>>;

  public abstract request<TData = any, _TError = unknown, TVariables = unknown>(
    config: RequestConfig<TVariables | FormData>,
  ): Promise<ResponseConfig<TData>>;
}
