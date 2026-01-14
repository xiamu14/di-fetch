import { describe, it, expect, beforeEach } from "vitest";
import { fetchProxy, fetchX, FetchEngine } from "./index";
import type { Client, ProcessedRequestOptions, RequestData } from "./type";

const createMockClient = (response: unknown = { success: true }): Client => {
  return async <TReq extends RequestData, TRes>(
    options: ProcessedRequestOptions<TReq>
  ): Promise<TRes> => {
    return response as TRes;
  };
};

describe("fetchProxy", () => {
  beforeEach(() => {
    FetchEngine.clearAllInstances();
  });

  it("should make request using default engine", async () => {
    const mockResponse = { data: "test" };
    new FetchEngine({
      client: createMockClient(mockResponse),
      baseUrl: "/api",
    });

    const result = await fetchProxy({
      path: "/test",
      method: "GET",
      data: undefined,
    });

    expect(result).toEqual(mockResponse);
  });

  it("should make request using named engine", async () => {
    const authResponse = { token: "secret" };
    new FetchEngine({
      key: "auth",
      client: createMockClient(authResponse),
      baseUrl: "/auth-api",
    });

    const result = await fetchProxy(
      { path: "/login", method: "POST", data: undefined },
      { engineKey: "auth" }
    );

    expect(result).toEqual(authResponse);
  });

  it("should support typed request and response", async () => {
    interface LoginRequest {
      username: string;
      password: string;
    }
    interface LoginResponse {
      token: string;
      expiresIn: number;
    }

    const mockResponse: LoginResponse = { token: "abc123", expiresIn: 3600 };
    new FetchEngine({
      client: createMockClient(mockResponse),
      baseUrl: "/api",
    });

    const result = await fetchProxy<LoginRequest, LoginResponse>({
      path: "/login",
      method: "POST",
      data: { username: "user", password: "pass" },
    });

    expect(result.token).toBe("abc123");
    expect(result.expiresIn).toBe(3600);
  });
});

describe("fetchX (deprecated)", () => {
  beforeEach(() => {
    FetchEngine.clearAllInstances();
  });

  it("should be an alias for fetchProxy", () => {
    expect(fetchX).toBe(fetchProxy);
  });

  it("should work the same as fetchProxy", async () => {
    const mockResponse = { legacy: true };
    new FetchEngine({
      client: createMockClient(mockResponse),
      baseUrl: "/api",
    });

    const result = await fetchX({
      path: "/legacy",
      method: "GET",
      data: undefined,
    });

    expect(result).toEqual(mockResponse);
  });
});
