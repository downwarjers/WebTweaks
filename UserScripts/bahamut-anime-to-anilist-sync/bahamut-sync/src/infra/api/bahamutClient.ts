import { CONSTANTS } from '../../config/constants';
import { parseDateStr } from '../../domain/date';
import { extractDomain } from '../../domain/sanitize';
import type { BahaData } from '../../schemas/bahamut';
import { Log } from '../../utils/logger';
import type { HttpClient } from '../gm/gmHttp';

export class BahamutClient {
  constructor(private readonly http: HttpClient) {}

  async fetchBahaData(url: string): Promise<BahaData | null> {
    try {
      const res = await this.http.request({ method: 'GET', url });
      const doc = new DOMParser().parseFromString(res.responseText, 'text/html');

      if (!doc.querySelector(CONSTANTS.SELECTORS.BAHA.PARSER.infoTitle)) {
        Log.error('Parser Error: 找不到標題，巴哈可能改版');
      }

      const titleJp =
        doc.querySelector(CONSTANTS.SELECTORS.BAHA.PARSER.infoTitle)?.textContent?.trim() || '';
      const titles = doc.querySelectorAll(CONSTANTS.SELECTORS.BAHA.PARSER.infoTitle);
      const titleEn = titles.length > 1 ? titles[1].textContent?.trim() || '' : '';

      const getTextFromList = (items: Element[], keyword: string): string | null => {
        const found = items.find((el) => (el.textContent || '').includes(keyword));
        if (!found) return null;
        const parts = (found.textContent || '').split('：');
        return parts.length > 1 ? parts[1].trim() : null;
      };

      const listItems = [...doc.querySelectorAll(CONSTANTS.SELECTORS.BAHA.PARSER.infoList)];
      const dateJpStr = getTextFromList(listItems, '當地');
      const dateTwStr = getTextFromList(listItems, '台灣');

      let siteDomain = '';
      const offLinkEl = [...doc.querySelectorAll('.ACG-box1listB > li')]
        .find((el) => (el.textContent || '').includes('官方網站'))
        ?.querySelector('a');

      if (offLinkEl) {
        try {
          const rawHref = offLinkEl.getAttribute('href');
          if (rawHref) {
            const u = new URL(rawHref, 'https://acg.gamer.com.tw');
            siteDomain = extractDomain(u.searchParams.get('url') || rawHref) || '';
          }
        } catch (e) {
          Log.error('Domain Parse Error', e);
        }
      }

      return {
        nameJp: titleJp,
        nameEn: titleEn,
        site: siteDomain,
        dateJP: { str: dateJpStr, obj: parseDateStr(dateJpStr) },
        dateTW: { str: dateTwStr, obj: parseDateStr(dateTwStr) },
      };
    } catch (e) {
      Log.error('Baha Data Error', e);
      return null;
    }
  }
}
