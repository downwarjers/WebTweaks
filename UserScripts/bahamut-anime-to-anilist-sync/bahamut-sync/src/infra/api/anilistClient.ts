import { CONSTANTS } from '../../config/constants';
import { GQL } from '../../config/graphql';
import { toJsDate } from '../../domain/date';
import { deepSanitize } from '../../domain/sanitize';
import type {
  AniListMedia,
  AniListMediaListEntry,
  AniListViewer,
  AniListWatchStatus,
} from '../../schemas/anilist';
import { Log } from '../../utils/logger';
import type { HttpClient } from '../gm/gmHttp';

export class AniListAuthError extends Error {
  constructor(message = 'Invalid Token') {
    super(message);
    this.name = 'AniListAuthError';
  }
}

export class AniListMaintenanceError extends Error {
  constructor(message = 'AniList 維護中') {
    super(message);
    this.name = 'AniListMaintenanceError';
  }
}

export class AniListRateLimitError extends Error {
  constructor(message = 'Too Many Requests (已達重試上限)') {
    super(message);
    this.name = 'AniListRateLimitError';
  }
}

export interface GraphQLResponse<T> {
  data: T;
  errors?: Array<{ message: string }>;
}

export interface AniListClientOptions {
  http: HttpClient;
  getToken: () => string;
  onRetryStatus?: (message: string) => void;
}

export class AniListClient {
  private readonly http: HttpClient;
  private readonly getToken: () => string;
  private readonly onRetryStatus?: (message: string) => void;

  constructor(options: AniListClientOptions) {
    this.http = options.http;
    this.getToken = options.getToken;
    this.onRetryStatus = options.onRetryStatus;
  }

  async request<T = unknown>(
    query: string,
    variables: Record<string, unknown> = {},
    retryCount = 0,
  ): Promise<GraphQLResponse<T>> {
    const token = this.getToken();
    if (!token && !query.includes('search')) {
      throw new AniListAuthError('Token 未設定');
    }

    if (retryCount > 0) {
      Log.warn(`API 重試中 (${retryCount}/${CONSTANTS.API_MAX_RETRIES})...`);
    } else {
      Log.info('API Request:', {
        query: `${query.substring(0, 50)}...`,
        variables,
      });
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const r = await this.http.request({
        method: 'POST',
        url: CONSTANTS.API_URL,
        headers,
        data: JSON.stringify({ query, variables }),
      });

      const isMaintenance =
        r.status >= 500 ||
        r.responseText.includes('temporarily disabled') ||
        r.responseText.includes('stability issues');

      if (isMaintenance) {
        Log.error('AniList Maintenance Mode Detected');
        throw new AniListMaintenanceError('AniList 維護中');
      }

      if (r.status === 429) {
        if (retryCount < CONSTANTS.API_MAX_RETRIES) {
          const delay = CONSTANTS.RETRY_DELAY_MS * Math.pow(2, retryCount);
          this.onRetryStatus?.(
            `連線過於頻繁，重試中...(${retryCount + 1}/${CONSTANTS.API_MAX_RETRIES})`,
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          return this.request<T>(query, variables, retryCount + 1);
        }
        throw new AniListRateLimitError();
      }

      if (r.status === 401 || r.responseText.includes('Invalid token')) {
        throw new AniListAuthError('Invalid Token');
      }

      try {
        const d = JSON.parse(r.responseText) as GraphQLResponse<T>;
        if (d.errors && d.errors.length > 0) {
          const msg = d.errors[0].message;
          Log.warn('API Logic Error:', msg);
          throw new Error(msg);
        }
        return deepSanitize(d);
      } catch (e) {
        if (e instanceof SyntaxError && r.status >= 500) {
          throw new Error('伺服器回應錯誤 (非 JSON)');
        }
        throw e;
      }
    } catch (e) {
      if (
        e instanceof AniListAuthError ||
        e instanceof AniListMaintenanceError ||
        e instanceof AniListRateLimitError
      ) {
        throw e;
      }
      const err = e instanceof Error ? e : new Error(String(e));
      const isNetworkError =
        err.message.includes('GM_xmlhttpRequest network error') ||
        err.message.includes('GM_xmlhttpRequest timeout');

      if (isNetworkError && retryCount < CONSTANTS.API_MAX_RETRIES) {
        this.onRetryStatus?.(`連線重試 (${retryCount + 1}/${CONSTANTS.API_MAX_RETRIES})`);
        await new Promise((resolve) => setTimeout(resolve, CONSTANTS.RETRY_DELAY_MS));
        return this.request<T>(query, variables, retryCount + 1);
      }
      throw err;
    }
  }

  async getViewer(): Promise<AniListViewer> {
    const d = await this.request<{ Viewer: AniListViewer }>(GQL.GET_VIEWER);
    return d.data.Viewer;
  }

  search(term: string): Promise<GraphQLResponse<{ Page: { media: AniListMedia[] } }>> {
    return this.request<{ Page: { media: AniListMedia[] } }>(GQL.SEARCH, { s: term });
  }

  searchByDateRange(
    start: number,
    end: number,
  ): Promise<GraphQLResponse<{ Page: { media: AniListMedia[] } }>> {
    return this.request<{ Page: { media: AniListMedia[] } }>(GQL.SEARCH_RANGE, { start, end });
  }

  getMedia(id: number): Promise<AniListMedia> {
    return this.request<{ Media: AniListMedia }>(GQL.GET_MEDIA, { id }).then((d) => d.data.Media);
  }

  getMediaAndStatus(id: number): Promise<AniListMedia> {
    return this.request<{ Media: AniListMedia }>(GQL.GET_MEDIA_AND_STATUS, { id }).then(
      (d) => d.data.Media,
    );
  }

  getUserStatus(id: number): Promise<AniListMediaListEntry | null> {
    return this.request<{ Media: { mediaListEntry: AniListMediaListEntry | null } }>(
      GQL.GET_USER_STATUS,
      { id },
    ).then((d) => d.data.Media.mediaListEntry);
  }

  updateUserProgress(id: number, p: number): Promise<AniListMediaListEntry> {
    return this.request<{ SaveMediaListEntry: AniListMediaListEntry }>(GQL.UPDATE_PROGRESS, {
      id,
      p,
    }).then((d) => d.data.SaveMediaListEntry);
  }

  updateUserStatus(id: number, status: AniListWatchStatus): Promise<AniListMediaListEntry> {
    return this.request<{ SaveMediaListEntry: AniListMediaListEntry }>(GQL.UPDATE_STATUS, {
      id,
      status,
    }).then((d) => d.data.SaveMediaListEntry);
  }

  async getSequelChain(id: number): Promise<AniListMedia[]> {
    const query = GQL.SEQUEL_CHAIN(GQL.MEDIA_FIELDS);
    const data = await this.request<{ Media: AniListMedia | null }>(query, { id });
    const root = data.data.Media;
    if (!root) {
      return [];
    }

    const targetFormats = ['TV', 'TV_SHORT', 'ONA', 'OVA', 'SPECIAL', 'MOVIE'];
    const visited = new Map<number, AniListMedia>();
    const targetRelations = ['SEQUEL', 'PREQUEL', 'PARENT', 'SIDE_STORY', 'SPIN_OFF'];

    const traverse = (node: AniListMedia | null | undefined): void => {
      if (!node || visited.has(node.id)) {
        return;
      }
      visited.set(node.id, node);

      if (node.relations?.edges) {
        const relatedEdges = node.relations.edges.filter((e) =>
          targetRelations.includes(e.relationType),
        );
        for (const edge of relatedEdges) {
          if (edge.node) {
            traverse(edge.node);
          }
        }
      }
    };

    traverse(root);

    const resultChain = Array.from(visited.values()).filter(
      (media) => media.format && targetFormats.includes(media.format),
    );

    resultChain.sort((a, b) => {
      const dateA = toJsDate(a.startDate, true);
      const dateB = toJsDate(b.startDate, true);

      const timeA = dateA ? dateA.getTime() : Infinity;
      const timeB = dateB ? dateB.getTime() : Infinity;

      if (timeA === timeB) {
        return a.id - b.id;
      }
      return timeA - timeB;
    });

    return resultChain;
  }
}
