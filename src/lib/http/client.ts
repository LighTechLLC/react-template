import type {
  BaseFetch,
  RequestConfig,
  ResponseErrorConfig,
} from "@/shared/fetch/BaseFetch";
import { AxiosFetchStrategy } from "@/shared/fetch/AxiosFetch";

const defaultBaseURL =
  (import.meta as any).env?.VITE_API_BASE_URL || "/backend/api/web";

export const client: BaseFetch = new AxiosFetchStrategy(defaultBaseURL);

export default client.request.bind(client);

export type { RequestConfig, ResponseErrorConfig };
