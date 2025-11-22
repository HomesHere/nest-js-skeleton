import { AsyncLocalStorage } from 'async_hooks';
import { randomUUID } from 'crypto';

export interface TraceContext {
  traceId: string;
  [key: string]: unknown;
}

// AsyncLocalStorage를 사용하여 요청 컨텍스트 전체에서 trace 정보를 유지
export const traceStorage = new AsyncLocalStorage<TraceContext>();

export const generateTraceId = (): string => {
  return randomUUID();
};

export const getTraceId = (): string | undefined => {
  const store = traceStorage.getStore();
  return store?.traceId;
};

export const setTraceData = <T>(key: string, value: T): void => {
  const store = traceStorage.getStore();
  if (store) {
    store[key] = value;
  }
};

export const getTraceData = <T>(key: string): T | undefined => {
  const store = traceStorage.getStore();
  return store?.[key] as T | undefined;
};
