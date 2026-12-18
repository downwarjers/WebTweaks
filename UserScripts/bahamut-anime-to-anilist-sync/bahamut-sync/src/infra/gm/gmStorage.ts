import * as v from 'valibot';

export interface StoragePort {
  get<T>(key: string, defaultValue: T): T;
  getValidated<T>(
    key: string,
    schema: v.BaseSchema<unknown, T, v.BaseIssue<unknown>>,
    defaultValue: T,
  ): T;
  set(key: string, value: unknown): void;
  delete(key: string): void;
}

export class GmStorageAdapter implements StoragePort {
  get<T>(key: string, defaultValue: T): T {
    return typeof GM_getValue === 'function' ? GM_getValue<T>(key, defaultValue) : defaultValue;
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
    const result = v.safeParse(schema, raw);
    return result.success ? result.output : defaultValue;
  }

  set(key: string, value: unknown): void {
    if (typeof GM_setValue === 'function') {
      GM_setValue(key, value as Parameters<typeof GM_setValue>[1]);
    }
  }

  delete(key: string): void {
    if (typeof GM_deleteValue === 'function') {
      GM_deleteValue(key);
    }
  }
}
