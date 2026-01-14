import FetchEngine from "./FetchEngine";
import { DataObject, RequestData, RequestOptions, ProcessedRequestOptions } from "./type";

export interface FetchEntityOptions {
  debug?: boolean;
  engineKey?: string;
}

export default class FetchEntity {
  engine: FetchEngine;
  response: unknown;
  error: unknown;
  debug: boolean;

  constructor(options?: FetchEntityOptions) {
    this.engine = FetchEngine.getInstance(options?.engineKey);
    this.debug = options?.debug ?? false;
  }

  async fetch<TReq extends RequestData, TRes>(
    options: RequestOptions<TReq>
  ): Promise<TRes> {
    const {
      headers: globalHeaders,
      baseUrl,
      interceptors,
      client,
    } = this.engine;
    const { initFetch, willFetch, didFetch } = interceptors;
    const { path, method, headers: instanceHeaders, data } = options;

    for (const plugin of initFetch) {
      const result = plugin({ path, method });

      if (result?.debug) {
        this.debug = result.debug;
        console.group(`${path} [${method}]`);
      }
    }

    let next = true;
    const url = `${baseUrl}${path}`;

    const headers = { ...globalHeaders, ...instanceHeaders };
    let requestOptions: ProcessedRequestOptions<TReq> = { method, headers, url, data };
    this.log("info", "requestOptions", requestOptions as DataObject);

    for (const plugin of willFetch) {
      const result = plugin(requestOptions as ProcessedRequestOptions<unknown>);
      if (result?.requestOptions) {
        requestOptions = result.requestOptions as ProcessedRequestOptions<TReq>;
      }
      if (result?.skipFetch) {
        this.response = result?.response;
        next = false;
        break;
      }
    }

    if (next) {
      try {
        this.response = await client<TReq, TRes>(requestOptions as ProcessedRequestOptions<TReq>);
        this.log("info", "response", this.response as DataObject);
      } catch (error) {
        this.error = error;
      } finally {
        for (const plugin of didFetch) {
          const result = plugin(this.response, this.error);
          this.response = result.response;
          this.error = result.error;
        }
      }
    }

    if (this.debug) {
      console.groupEnd();
    }

    if (this.error) {
      throw this.error;
    }
    return this.response as TRes;
  }

  log(level: "info" | "warn" | "error", group: string, data: DataObject): void {
    if (this.debug) {
      const colors = { info: "#4096ff", error: "#ff4d4f", warn: "#ffa940" };
      console[level](
        `%c [${group}]`,
        `color:white;background: ${colors[level]};padding:4px`,
        data
      );
    }
  }
}
