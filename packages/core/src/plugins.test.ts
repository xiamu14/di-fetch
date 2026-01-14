import { describe, it, expect, beforeEach } from "vitest";
import FetchEngine from "./FetchEngine";
import FetchEntity from "./FetchEntity";
import { serializeDataPlugin } from "./plugin/serializeData";
import { mockPlugin } from "./plugin/mock";
import type { Client, ProcessedRequestOptions, RequestData } from "./type";

const createTrackingClient = (): { client: Client; calls: ProcessedRequestOptions<unknown>[] } => {
  const calls: ProcessedRequestOptions<unknown>[] = [];
  const client: Client = async <TReq extends RequestData, TRes>(
    options: ProcessedRequestOptions<TReq>
  ): Promise<TRes> => {
    calls.push(options as ProcessedRequestOptions<unknown>);
    return { success: true } as TRes;
  };
  return { client, calls };
};

describe("serializeDataPlugin", () => {
  beforeEach(() => {
    FetchEngine.clearAllInstances();
  });

  it("should serialize GET query parameters", async () => {
    const { client, calls } = createTrackingClient();
    const engine = new FetchEngine({
      client,
      baseUrl: "/api",
    });
    engine.use(serializeDataPlugin);

    const entity = new FetchEntity();
    await entity.fetch({
      path: "/users",
      method: "GET",
      data: { page: 1, limit: 10 },
    });

    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe("/api/users?page=1&limit=10");
  });

  it("should not modify POST requests", async () => {
    const { client, calls } = createTrackingClient();
    const engine = new FetchEngine({
      client,
      baseUrl: "/api",
    });
    engine.use(serializeDataPlugin);

    const entity = new FetchEntity();
    await entity.fetch({
      path: "/users",
      method: "POST",
      data: { name: "test" },
    });

    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe("/api/users");
    expect(calls[0].data).toEqual({ name: "test" });
  });
});

describe("mockPlugin", () => {
  beforeEach(() => {
    FetchEngine.clearAllInstances();
  });

  it("should return mock response and skip fetch", async () => {
    const { client, calls } = createTrackingClient();
    const mockResponse = { id: 1, name: "mocked" };

    const engine = new FetchEngine({
      client,
      baseUrl: "/api",
    });
    engine.use(
      mockPlugin([
        {
          urlReg: /\/users\/\d+/,
          method: "GET",
          response: mockResponse,
        },
      ])
    );

    const entity = new FetchEntity();
    const result = await entity.fetch({
      path: "/users/123",
      method: "GET",
      data: undefined,
    });

    expect(result).toEqual(mockResponse);
    expect(calls.length).toBe(0);
  });

  it("should not mock unmatched requests", async () => {
    const { client, calls } = createTrackingClient();

    const engine = new FetchEngine({
      client,
      baseUrl: "/api",
    });
    engine.use(
      mockPlugin([
        {
          urlReg: /\/users\/\d+/,
          method: "GET",
          response: { mocked: true },
        },
      ])
    );

    const entity = new FetchEntity();
    await entity.fetch({
      path: "/posts",
      method: "GET",
      data: undefined,
    });

    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe("/api/posts");
  });

  it("should match method as well as url", async () => {
    const { client, calls } = createTrackingClient();

    const engine = new FetchEngine({
      client,
      baseUrl: "/api",
    });
    engine.use(
      mockPlugin([
        {
          urlReg: /\/users/,
          method: "GET",
          response: { mocked: true },
        },
      ])
    );

    const entity = new FetchEntity();
    await entity.fetch({
      path: "/users",
      method: "POST",
      data: { name: "new" },
    });

    expect(calls.length).toBe(1);
  });
});
