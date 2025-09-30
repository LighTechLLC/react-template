import type {
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse,
  ResponseType,
} from "axios";
import axios from "axios";

export type HttpMethod = "GET" | "PUT" | "PATCH" | "POST" | "DELETE";

export interface RequestConfig<TData = unknown> {
  url: string;
  method: HttpMethod;
  params?: unknown;
  data?: TData;
  responseType?: ResponseType;
  signal?: AbortSignal;
  headers?: AxiosRequestConfig["headers"];
  baseURL?: string;
}

export interface ResponseConfig<TData = unknown> {
  data: TData;
  status: number;
  statusText: string;
  headers?: AxiosResponse["headers"];
}

export type ResponseErrorConfig<TError = unknown> = AxiosError<TError>;

const defaultBaseURL =
  (import.meta as any).env?.VITE_API_BASE_URL || "/backend/api/web";

export const axiosInstance = axios.create({
  baseURL: defaultBaseURL,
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

// TODO: AUTHORIZATION LOGIC
// axiosInstance.interceptors.request.use((config) => {
//   const accessToken = getAccessToken();

//   if (accessToken) {
//     config.headers.Authorization = `Bearer ${accessToken}`;
//   }

//   return config;
// });

// let isRefreshing = false;
// let refreshSubscribers: ((token: string) => void)[] = [];

// const subscribeTokenRefresh = (cb: (token: string) => void) => {
//   refreshSubscribers.push(cb);
// };

// const onRefreshed = (token: string) => {
//   refreshSubscribers.forEach((cb) => cb(token));
//   refreshSubscribers = [];
// };

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   async (error: AxiosError) => {
//     const originalRequest = error.config as AxiosRequestConfig & {
//       _retry?: boolean;
//     };

//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       if (!isRefreshing) {
//         isRefreshing = true;
//         try {
//           const accessToken = await refreshAccessToken();
//           axiosInstance.defaults.headers.Authorization = `Bearer ${accessToken}`;

//           const result = await axiosInstance(originalRequest);
//           onRefreshed(accessToken);

//           isRefreshing = false;
//           return result;
//         } catch (refreshError) {
//           isRefreshing = false;
//           router.navigate({ to: "/signin" });
//           return Promise.reject(refreshError);
//         }
//       }

//       return new Promise((resolve) => {
//         subscribeTokenRefresh(async (token: string) => {
//           if (originalRequest.headers) {
//             originalRequest.headers.Authorization = `Bearer ${token}`;
//           }

//           resolve(axiosInstance(originalRequest));
//         });
//       });
//     }

//     return Promise.reject(error);
//   },
// );

function normalizeParams(params: unknown): unknown {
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

export default async function client<
  TData,
  TError = unknown,
  TVariables = unknown,
>(
  config: RequestConfig<TVariables | FormData>,
): Promise<ResponseConfig<TData>> {
  try {
    const response = await axiosInstance.request<
      TData,
      AxiosResponse<TData>,
      TVariables
    >({
      method: config.method,
      url: config.url,
      params: normalizeParams(config.params) as any,
      data: (config as unknown as RequestConfig).data as any,
      responseType: config.responseType,
      signal: config.signal,
      headers: config.headers,
      baseURL: config.baseURL ?? axiosInstance.defaults.baseURL,
    });

    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    };
  } catch (error) {
    // eslint-disable-next-line
    throw error as ResponseErrorConfig<TError>;
  }
}
