export { default as FetchEngine } from "./FetchEngine";
import FetchEntity, { FetchEntityOptions } from "./FetchEntity";
export { FetchEntity };
export type { FetchEntityOptions } from "./FetchEntity";
export { serializeDataPlugin } from "./plugin/serializeData";
export { mockPlugin } from "./plugin/mock";
export { debugPlugin } from "./plugin/debug";
export {
  HTTPErrorsPlugin,
  isHTTPErrors,
  HTTPErrors,
} from "./plugin/HTTPErrors";
export { isBrowser, isNodeJs } from "./utils";

export { type Client, type RequestOptions, type RequestData } from "./type";

export interface FetchProxyOptions {
  engineKey?: string;
}

export async function fetchProxy<
  TReq extends import("./type").RequestData,
  TRes,
>(
  data: import("./type").RequestOptions<TReq>,
  options?: FetchProxyOptions,
): Promise<TRes> {
  const fetchEntity = new FetchEntity({ engineKey: options?.engineKey });
  const response = await fetchEntity.fetch<TReq, TRes>(data);
  return response;
}

/** @deprecated Use `fetchProxy` instead. Will be removed in next major version. */
export const fetchX = fetchProxy;
