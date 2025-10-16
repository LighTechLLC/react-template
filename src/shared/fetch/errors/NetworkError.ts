import type { RequestConfig, ResponseConfig } from "@/shared/fetch/BaseFetch";

type NetworkErrorStatus = number;
type NetworkErrorMessage = string;
type NetworkErrorRequest = RequestConfig<unknown>;
type NetworkErrorResponse =
  | (ResponseConfig<unknown> & {
      data?: unknown;
    })
  | undefined;

interface ConstructorPayload {
  status: NetworkErrorStatus;
  message: NetworkErrorMessage;
  request: NetworkErrorRequest;
  response: NetworkErrorResponse;
}

export class NetworkError {
  private status: NetworkErrorStatus;
  private message: NetworkErrorMessage;
  private request: NetworkErrorRequest;
  private response: NetworkErrorResponse;

  constructor({ status, message, response, request }: ConstructorPayload) {
    this.status = status;
    this.message = message;
    this.request = request;
    this.response = response;
  }

  public getStatus() {
    return this.status;
  }

  public getMessage() {
    return this.message;
  }

  public getRequest() {
    return this.request;
  }

  public getResponse() {
    return this.response;
  }

  public static isMe(error: any): error is NetworkError {
    return error instanceof NetworkError;
  }
}
