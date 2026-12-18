import type { CastMember } from '../../schemas/anilist';
import type { WikiLinkInfo } from '../../schemas/bahamut';
import { Log } from '../../utils/logger';
import type { HttpClient } from '../gm/gmHttp';

interface WikiQueryResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Record<
      string,
      {
        title: string;
        missing?: string;
        langlinks?: Array<{ '*': string }>;
      }
    >;
  };
}

export class WikipediaClient {
  constructor(private readonly http: HttpClient) {}

  async getZhWikiLinks(castList: CastMember[]): Promise<Record<string, WikiLinkInfo>> {
    if (!castList || castList.length === 0) {
      return {};
    }

    const cvNames = [
      ...new Set(
        castList.map((c) => c.cv).filter((cv) => cv && cv !== '未知聲優' && cv !== '無配音'),
      ),
    ];

    const chunks: string[][] = [];
    for (let i = 0; i < cvNames.length; i += 20) {
      chunks.push(cvNames.slice(i, i + 20));
    }

    const wikiResults: Record<string, WikiLinkInfo> = {};

    for (const chunk of chunks) {
      const titles = chunk.join('|');
      const url = `https://ja.wikipedia.org/w/api.php?action=query&format=json&prop=langlinks|pageprops&titles=${encodeURIComponent(
        titles,
      )}&redirects=1&lllang=zh&lllimit=100&ppprop=disambiguation`;

      try {
        const res = await this.http.request({ method: 'GET', url });
        const data = JSON.parse(res.responseText) as WikiQueryResponse;
        const query = data.query || {};
        const pages = query.pages || {};

        const titleMap = new Map<string, string>();

        if (query.normalized) {
          for (const item of query.normalized) {
            titleMap.set(item.to, item.from);
          }
        }

        if (query.redirects) {
          for (const item of query.redirects) {
            const originalFrom = titleMap.get(item.from) || item.from;
            titleMap.set(item.to, originalFrom);
          }
        }

        for (const page of Object.values(pages)) {
          const jpTitle = page.title;
          const originalTitle = titleMap.get(jpTitle) || jpTitle;

          const zhLangLink = page.langlinks?.[0]?.['*'];
          let linkInfo: WikiLinkInfo | null = null;

          if (zhLangLink) {
            linkInfo = {
              url: `https://zh.wikipedia.org/zh-tw/${encodeURIComponent(zhLangLink)}`,
              label: 'Wiki',
            };
          } else if (page.missing === undefined) {
            linkInfo = {
              url: `https://ja.wikipedia.org/wiki/${encodeURIComponent(jpTitle)}`,
              label: 'WikiJP',
            };
          }

          if (linkInfo) {
            wikiResults[jpTitle] = linkInfo;
            wikiResults[originalTitle] = linkInfo;
          }
        }
      } catch (e) {
        Log.error('Wiki API Error', e);
      }
    }

    for (const cv of cvNames) {
      if (!wikiResults[cv]) {
        wikiResults[cv] = {
          url: `https://www.google.com/search?q=${encodeURIComponent(cv)}`,
          label: 'Google',
        };
      }
    }

    return wikiResults;
  }
}
