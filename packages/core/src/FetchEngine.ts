import { Client, HeadersObject, Interceptor, Interceptors, Use } from "./type";

const DEFAULT_KEY = "__default__";

export default class FetchEngine {
  key: string;
  headers: HeadersObject;
  baseUrl: string;
  interceptors: Interceptors = { initFetch: [], willFetch: [], didFetch: [] };
  client: Client;

  private static instances: Map<string, FetchEngine> = new Map();

  static getInstance(key?: string): FetchEngine {
    const instanceKey = key ?? DEFAULT_KEY;
    const instance = FetchEngine.instances.get(instanceKey);
    if (!instance) {
      throw new Error(
        `FetchEngine instance "${instanceKey}" not found. Please initialize first.`
      );
    }
    return instance;
  }

  static destroyInstance(key?: string): boolean {
    const instanceKey = key ?? DEFAULT_KEY;
    return FetchEngine.instances.delete(instanceKey);
  }

  static getInstanceKeys(): string[] {
    return Array.from(FetchEngine.instances.keys());
  }

  static clearAllInstances(): void {
    FetchEngine.instances.clear();
  }

  constructor(options: {
    key?: string;
    client: Client;
    baseUrl: string;
    headers?: HeadersObject;
  }) {
    const instanceKey = options.key ?? DEFAULT_KEY;

    if (!FetchEngine.instances.has(instanceKey)) {
      this.key = instanceKey;
      this.client = options.client;
      this.baseUrl = options.baseUrl;
      this.headers = options?.headers ?? {};
      FetchEngine.instances.set(instanceKey, this);
    }
    return FetchEngine.instances.get(instanceKey)!;
  }

  setHeaders(headers: HeadersObject): void {
    this.headers = { ...this.headers, ...headers };
  }

  removeHeader(key: string): void {
    if (key in this.headers) {
      delete this.headers[key];
    }
  }

  interceptor: Interceptor = (hook, hookFunction) => {
    this.interceptors[hook].push(hookFunction);
  };

  use: Use = (plugin) => {
    plugin(this.interceptor);
  };
}
