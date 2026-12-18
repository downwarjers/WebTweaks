import * as v from 'valibot';
import type { HttpClient, HttpRequestOptions, HttpResponse } from '../../src/infra/gm/gmHttp';
import type { StoragePort } from '../../src/infra/gm/gmStorage';

export class InMemoryStorage implements StoragePort {
  private readonly store = new Map<string, unknown>();

  get<T>(key: string, defaultValue: T): T {
    if (!this.store.has(key)) {
      return defaultValue;
    }
    return this.store.get(key) as T;
  }

  getValidated<T>(
    key: string,
    schema: v.BaseSchema<unknown, T, v.BaseIssue<unknown>>,
    defaultValue: T,
  ): T {
    const raw = this.get<unknown>(key, undefined);
    if (raw === undefined) {
      return defaultValue;
    }
    const res = v.safeParse(schema, raw);
    return res.success ? res.output : defaultValue;
  }

  set(key: string, value: unknown): void {
    this.store.set(key, value);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

export class MockHttpClient implements HttpClient {
  requests: HttpRequestOptions[] = [];
  handler: (options: HttpRequestOptions) => HttpResponse<string> = () => ({
    status: 200,
    statusText: 'OK',
    responseText: '{}',
    response: '{}',
    responseHeaders: '',
  });

  async request<T = string>(options: HttpRequestOptions): Promise<HttpResponse<T>> {
    this.requests.push(options);
    return this.handler(options) as unknown as HttpResponse<T>;
  }
}
