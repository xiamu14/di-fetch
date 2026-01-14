import { describe, it, expect, beforeEach, vi } from "vitest";
import FetchEngine from "./FetchEngine";
import FetchEntity from "./FetchEntity";
import type { Client, ProcessedRequestOptions, RequestData } from "./type";

const createMockClient = (response: unknown = { success: true }): Client => {
  return async <TReq extends RequestData, TRes>(
    options: ProcessedRequestOptions<TReq>
  ): Promise<TRes> => {
    return response as TRes;
  };
};

describe("FetchEntity", () => {
  beforeEach(() => {
    FetchEngine.clearAllInstances();
  });

  describe("Engine association", () => {
    it("should use default engine when no engineKey provided", () => {
      new FetchEngine({
        client: createMockClient(),
        baseUrl: "/api",
      });

      const entity = new FetchEntity();
      expect(entity.engine.key).toBe("__default__");
    });

    it("should use named engine when engineKey provided", () => {
      new FetchEngine({
        key: "auth",
        client: createMockClient(),
        baseUrl: "/auth-api",
      });

      const entity = new FetchEntity({ engineKey: "auth" });
      expect(entity.engine.key).toBe("auth");
      expect(entity.engine.baseUrl).toBe("/auth-api");
    });

    it("should throw error when engine not found", () => {
      expect(() => new FetchEntity({ engineKey: "nonexistent" })).toThrowError(
        'FetchEngine instance "nonexistent" not found'
      );
    });
  });

  describe("fetch method", () => {
    it("should make request and return response", async () => {
      const mockResponse = { id: 1, name: "test" };
      new FetchEngine({
        client: createMockClient(mockResponse),
        baseUrl: "/api",
      });

      const entity = new FetchEntity();
      const result = await entity.fetch<{ id: number }, { id: number; name: string }>({
        path: "/users/1",
        method: "GET",
        data: { id: 1 },
      });

      expect(result).toEqual(mockResponse);
    });

    it("should use different engines for different entities", async () => {
      const authResponse = { token: "abc" };
      const userResponse = { id: 1 };

      new FetchEngine({
        key: "auth",
        client: createMockClient(authResponse),
        baseUrl: "/auth",
      });
      new FetchEngine({
        key: "user",
        client: createMockClient(userResponse),
        baseUrl: "/user",
      });

      const authEntity = new FetchEntity({ engineKey: "auth" });
      const userEntity = new FetchEntity({ engineKey: "user" });

      const authResult = await authEntity.fetch({
        path: "/login",
        method: "POST",
        data: undefined,
      });
      const userResult = await userEntity.fetch({
        path: "/me",
        method: "GET",
        data: undefined,
      });

      expect(authResult).toEqual(authResponse);
      expect(userResult).toEqual(userResponse);
    });

    it("should handle errors", async () => {
      const error = new Error("Network error");
      const failingClient: Client = async () => {
        throw error;
      };

      new FetchEngine({
        client: failingClient,
        baseUrl: "/api",
      });

      const entity = new FetchEntity();
      await expect(
        entity.fetch({ path: "/fail", method: "GET", data: undefined })
      ).rejects.toThrow("Network error");
    });
  });

  describe("debug option", () => {
    it("should set debug from constructor", () => {
      new FetchEngine({
        client: createMockClient(),
        baseUrl: "/api",
      });

      const entity = new FetchEntity({ debug: true });
      expect(entity.debug).toBe(true);
    });

    it("should default debug to false", () => {
      new FetchEngine({
        client: createMockClient(),
        baseUrl: "/api",
      });

      const entity = new FetchEntity();
      expect(entity.debug).toBe(false);
    });
  });
});
