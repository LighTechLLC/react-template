import type {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from "axios";
import type { RequestConfig, ResponseConfig } from "@/shared/fetch/BaseFetch";
import axios, { isAxiosError } from "axios";
import { getAccessToken, refreshAccessToken } from "@/shared/auth/AuthContext";
import { BaseFetch } from "@/shared/fetch/BaseFetch";
import { NetworkError } from "@/shared/fetch/errors/NetworkError";

export type ResponseErrorConfig<TError = unknown> = AxiosError<TError>;

export class AxiosFetchStrategy extends BaseFetch {
  private instance: AxiosInstance;

  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor(url: string) {
    super(url);

    this.instance = this.createAxiosInstance();
    this.interceptors();
  }

  public async get<TResponseData = unknown, TRequestData = any>(
    url: string,
    config?: Partial<RequestConfig<TRequestData | FormData>>,
  ): Promise<ResponseConfig<TResponseData>> {
    try {
      const response = await this.instance.get(url, config);

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as any,
      };
    } catch (e) {
      if (isAxiosError(e)) {
        const response = e.response;

        throw new NetworkError({
          status: e.status as number,
          message: e.message,
          request: e.request,
          response: response
            ? {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as any,
              }
            : undefined,
        });
      }
      throw e;
    }
  }

  public async post<TResponseData, TRequestData>(
    url: string,
    data: TRequestData,
    config: RequestConfig<TRequestData>,
  ): Promise<ResponseConfig<TResponseData>> {
    try {
      const response = await this.instance.post(url, data, config);

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as any,
      };
    } catch (e) {
      if (isAxiosError(e)) {
        const response = e.response;

        throw new NetworkError({
          status: e.status as number,
          message: e.message,
          request: e.request,
          response: response
            ? {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as any,
              }
            : undefined,
        });
      }
      throw e;
    }
  }

  public async put<TResponseData, TRequestData>(
    url: string,
    data: TRequestData,
    config: RequestConfig<TRequestData>,
  ): Promise<ResponseConfig<TResponseData>> {
    try {
      const response = await this.instance.put(url, data, config);

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as any,
      };
    } catch (e) {
      if (isAxiosError(e)) {
        const response = e.response;

        throw new NetworkError({
          status: e.status as number,
          message: e.message,
          request: e.request,
          response: response
            ? {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as any,
              }
            : undefined,
        });
      }
      throw e;
    }
  }

  public async patch<TResponseData, TRequestData>(
    url: string,
    data: TRequestData,
    config: RequestConfig<TRequestData>,
  ): Promise<ResponseConfig<TResponseData>> {
    try {
      const response = await this.instance.patch(url, data, config);

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as any,
      };
    } catch (e) {
      if (isAxiosError(e)) {
        const response = e.response;

        throw new NetworkError({
          status: e.status as number,
          message: e.message,
          request: e.request,
          response: response
            ? {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as any,
              }
            : undefined,
        });
      }
      throw e;
    }
  }

  public async delete<TResponseData, TRequestData = any>(
    url: string,
    config?: Partial<RequestConfig<TRequestData | FormData>>,
  ): Promise<ResponseConfig<TResponseData>> {
    try {
      const response = await this.instance.delete(url, config);

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as any,
      };
    } catch (e) {
      if (isAxiosError(e)) {
        const response = e.response;

        throw new NetworkError({
          status: e.status as number,
          message: e.message,
          request: e.request,
          response: response
            ? {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as any,
              }
            : undefined,
        });
      }
      throw e;
    }
  }

  public async request<TData, _TError = unknown, TVariables = unknown>(
    config: RequestConfig<TVariables | FormData>,
  ): Promise<ResponseConfig<TData>> {
    try {
      const response = await this.instance.request<
        TData,
        AxiosResponse<TData>,
        TVariables
      >({
        method: config.method,
        url: config.url,
        params: this.normalizeParams(config.params) as any,
        data: (config as unknown as RequestConfig).data as any,
        responseType: config.responseType,
        signal: config.signal,
        headers: config.headers,
        baseURL: config.baseURL ?? this.baseUrl,
      });

      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as any,
      };
    } catch (e) {
      if (isAxiosError(e)) {
        const response = e.response;

        throw new NetworkError({
          status: e.status as number,
          message: e.message,
          request: e.request,
          response: response
            ? {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as any,
              }
            : undefined,
        });
      }
      throw e;
    }
  }

  private createAxiosInstance() {
    return axios.create({
      baseURL: this.baseUrl,
      headers: {
        "Content-Type": "application/json",
      },
      paramsSerializer: {
        serialize(params) {
          const search = new URLSearchParams();
          if (params && typeof params === "object") {
            for (const [key, value] of Object.entries(params)) {
              if (value == null) continue;
              if (Array.isArray(value)) {
                for (const v of value) {
                  if (v != null) search.append(key, String(v));
                }
              } else {
                search.append(key, String(value));
              }
            }
          }
          return search.toString();
        },
      },
    });
  }

  private normalizeParams(params: unknown): unknown {
    if (
      params &&
      typeof params === "object" &&
      "params" in (params as any) &&
      Object.keys(params as any).length === 1
    ) {
      return (params as any).params;
    }
    return params;
  }

  private subscribeTokenRefresh(cb: (token: string) => void) {
    this.refreshSubscribers.push(cb);
  }

  private onRefreshed(token: string) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  private interceptors() {
    this.instance.interceptors.request.use((config) => {
      const accessToken = getAccessToken();

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }

      return config;
    });

    this.instance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & {
          _retry?: boolean;
        };
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          if (!this.isRefreshing) {
            this.isRefreshing = true;
            try {
              const accessToken = await refreshAccessToken();
              this.instance.defaults.headers.Authorization = `Bearer ${accessToken}`;
              const result = await this.instance(originalRequest);
              this.onRefreshed(accessToken);
              this.isRefreshing = false;
              return result;
            } catch (refreshError) {
              this.isRefreshing = false;
              // router.navigate({ to: "/signin" });
              return Promise.reject(refreshError);
            }
          }
          return new Promise((resolve) => {
            this.subscribeTokenRefresh(async (token: string) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              resolve(this.instance(originalRequest));
            });
          });
        }
        return Promise.reject(error);
      },
    );
  }
}
