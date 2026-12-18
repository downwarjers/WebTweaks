export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEAD';
  url: string;
  headers?: Record<string, string>;
  data?: string;
  timeout?: number;
  responseType?: 'json' | 'blob' | 'arraybuffer' | 'stream';
}

export interface HttpResponse<T = string> {
  status: number;
  statusText: string;
  responseText: string;
  response: T;
  responseHeaders: string;
}

export interface HttpClient {
  request<T = string>(options: HttpRequestOptions): Promise<HttpResponse<T>>;
}

export class GmHttpClient implements HttpClient {
  request<T = string>(options: HttpRequestOptions): Promise<HttpResponse<T>> {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest !== 'function') {
        reject(new Error('GM_xmlhttpRequest is not available'));
        return;
      }

      GM_xmlhttpRequest({
        method: options.method ?? 'GET',
        url: options.url,
        headers: options.headers,
        data: options.data,
        timeout: options.timeout ?? 15000,
        responseType: options.responseType,
        onload: (res) => {
          resolve({
            status: res.status,
            statusText: res.statusText,
            responseText: res.responseText,
            response: res.response as T,
            responseHeaders: res.responseHeaders,
          });
        },
        onerror: (err) => {
          reject(
            new Error(`GM_xmlhttpRequest network error: ${String(err.statusText || 'unknown')}`),
          );
        },
        ontimeout: () => {
          reject(new Error(`GM_xmlhttpRequest timeout after ${options.timeout ?? 15000}ms`));
        },
      });
    });
  }
}
