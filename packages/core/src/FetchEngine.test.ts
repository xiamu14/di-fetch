import { describe, it, expect, beforeEach } from "vitest";
import FetchEngine from "./FetchEngine";
import type { Client, ProcessedRequestOptions, RequestData } from "./type";

const mockClient: Client = async <TReq extends RequestData, TRes>(
  options: ProcessedRequestOptions<TReq>
): Promise<TRes> => {
  return { url: options.url, method: options.method } as TRes;
};

describe("FetchEngine", () => {
  beforeEach(() => {
    FetchEngine.clearAllInstances();
  });

  describe("Multi-instance support", () => {
    it("should create default instance without key", () => {
      const engine = new FetchEngine({
        client: mockClient,
        baseUrl: "/api",
      });

      expect(engine.key).toBe("__default__");
      expect(engine.baseUrl).toBe("/api");
    });

    it("should create named instance with key", () => {
      const engine = new FetchEngine({
        key: "auth",
        client: mockClient,
        baseUrl: "/auth-api",
      });

      expect(engine.key).toBe("auth");
      expect(engine.baseUrl).toBe("/auth-api");
    });

    it("should support multiple named instances", () => {
      new FetchEngine({ key: "auth", client: mockClient, baseUrl: "/auth" });
      new FetchEngine({ key: "payment", client: mockClient, baseUrl: "/payment" });
      new FetchEngine({ client: mockClient, baseUrl: "/default" });

      const keys = FetchEngine.getInstanceKeys();
      expect(keys).toContain("auth");
      expect(keys).toContain("payment");
      expect(keys).toContain("__default__");
      expect(keys.length).toBe(3);
    });

    it("should return existing instance for same key", () => {
      const engine1 = new FetchEngine({
        key: "test",
        client: mockClient,
        baseUrl: "/api1",
      });
      const engine2 = new FetchEngine({
        key: "test",
        client: mockClient,
        baseUrl: "/api2",
      });

      expect(engine1).toBe(engine2);
      expect(engine1.baseUrl).toBe("/api1");
    });
  });

  describe("getInstance", () => {
    it("should get default instance", () => {
      new FetchEngine({ client: mockClient, baseUrl: "/api" });
      const instance = FetchEngine.getInstance();

      expect(instance.baseUrl).toBe("/api");
    });

    it("should get named instance", () => {
      new FetchEngine({ key: "auth", client: mockClient, baseUrl: "/auth-api" });
      const instance = FetchEngine.getInstance("auth");

      expect(instance.baseUrl).toBe("/auth-api");
    });

    it("should throw error for non-existent instance", () => {
      expect(() => FetchEngine.getInstance("nonexistent")).toThrowError(
        'FetchEngine instance "nonexistent" not found'
      );
    });
  });

  describe("destroyInstance", () => {
    it("should destroy named instance", () => {
      new FetchEngine({ key: "temp", client: mockClient, baseUrl: "/temp" });
      expect(FetchEngine.getInstanceKeys()).toContain("temp");

      const result = FetchEngine.destroyInstance("temp");
      expect(result).toBe(true);
      expect(FetchEngine.getInstanceKeys()).not.toContain("temp");
    });

    it("should destroy default instance", () => {
      new FetchEngine({ client: mockClient, baseUrl: "/api" });
      expect(FetchEngine.getInstanceKeys()).toContain("__default__");

      const result = FetchEngine.destroyInstance();
      expect(result).toBe(true);
      expect(FetchEngine.getInstanceKeys()).not.toContain("__default__");
    });

    it("should return false for non-existent instance", () => {
      const result = FetchEngine.destroyInstance("nonexistent");
      expect(result).toBe(false);
    });
  });

  describe("Headers management", () => {
    it("should set headers", () => {
      const engine = new FetchEngine({
        client: mockClient,
        baseUrl: "/api",
        headers: { "Content-Type": "application/json" },
      });

      engine.setHeaders({ Authorization: "Bearer token" });
      expect(engine.headers).toEqual({
        "Content-Type": "application/json",
        Authorization: "Bearer token",
      });
    });

    it("should remove header", () => {
      const engine = new FetchEngine({
        client: mockClient,
        baseUrl: "/api",
        headers: { "Content-Type": "application/json", "X-Custom": "value" },
      });

      engine.removeHeader("X-Custom");
      expect(engine.headers).toEqual({ "Content-Type": "application/json" });
    });
  });

  describe("Plugin system", () => {
    it("should register interceptor via use()", () => {
      const engine = new FetchEngine({
        client: mockClient,
        baseUrl: "/api",
      });

      engine.use((interceptor) => {
        interceptor("initFetch", () => ({ debug: true }));
      });

      expect(engine.interceptors.initFetch.length).toBe(1);
    });
  });
});
