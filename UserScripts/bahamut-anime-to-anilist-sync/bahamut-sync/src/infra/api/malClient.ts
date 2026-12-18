import { CONSTANTS } from '../../config/constants';
import type { AniListMedia } from '../../schemas/anilist';
import type { ThemeSong } from '../../schemas/bahamut';
import type { MappingEntry } from '../../schemas/mapping';
import { Log } from '../../utils/logger';
import type { HttpClient } from '../gm/gmHttp';
import type { MappingRepository } from '../storage/mappingRepository';

export class MalClient {
  constructor(
    private readonly http: HttpClient,
    private readonly repo: MappingRepository,
  ) {}

  async fetchSyoboiTid(
    mediaInfo: AniListMedia | null | undefined,
    resolvedEntry?: MappingEntry | null,
  ): Promise<string | null> {
    if (!mediaInfo) {
      return '';
    }

    const targetEntry = resolvedEntry ?? this.repo.getEntry(mediaInfo.id)?.entry ?? null;
    if (
      targetEntry &&
      targetEntry.aniListId === mediaInfo.id &&
      typeof targetEntry.mappings.syoboiTid === 'number' &&
      Number.isFinite(targetEntry.mappings.syoboiTid) &&
      targetEntry.mappings.syoboiTid > 0
    ) {
      Log.info(
        `[MAL Cache] Hit for AniList ID ${mediaInfo.id}: TID=${targetEntry.mappings.syoboiTid}`,
      );
      return String(targetEntry.mappings.syoboiTid);
    }

    if (!mediaInfo.idMal) {
      return '';
    }
    const malId = mediaInfo.idMal;
    const url = `${CONSTANTS.URLS.MAL_MEDIA}${malId}`;

    try {
      const res = await this.http.request({ method: 'GET', url });
      const doc = new DOMParser().parseFromString(res.responseText, 'text/html');

      if (!doc.querySelector(CONSTANTS.SELECTORS.MAL.externalLinks)) {
        Log.error('Parser Error: 找不到外部資源區塊，MAL 可能改版');
      }

      const syoboiEl = doc.querySelector(CONSTANTS.SELECTORS.MAL.syoboiLink);
      let syoboiTid = '';
      if (syoboiEl) {
        const href = syoboiEl.getAttribute('href') || '';
        const match = href.match(/cal\.syoboi\.jp\/tid\/(\d+)/);
        if (match) {
          syoboiTid = match[1];
        }
      }

      if (!syoboiTid) {
        Log.warn(
          `MAL Parser Warning: 該作品頁面未建立 Syoboi 連結或無法解析 TID (MALID: ${malId})`,
        );
      }

      if (targetEntry && targetEntry.aniListId === mediaInfo.id) {
        const parsedTid = syoboiTid ? parseInt(syoboiTid, 10) : NaN;
        const updatedEntry: MappingEntry = {
          ...targetEntry,
          mappings: {
            ...targetEntry.mappings,
            malId,
            ...(Number.isFinite(parsedTid) && parsedTid > 0 ? { syoboiTid: parsedTid } : {}),
          },
        };
        this.repo.upsertEntry(updatedEntry);
      }

      return syoboiTid;
    } catch (e) {
      Log.error('MAL Data Fetch Error', e);
      return null;
    }
  }

  async fetchThemeSongs(malId: number | string | null | undefined): Promise<ThemeSong[]> {
    if (!malId) {
      return [];
    }
    const url = `${CONSTANTS.URLS.MAL_MEDIA}${malId}`;
    try {
      const res = await this.http.request({ method: 'GET', url });
      const doc = new DOMParser().parseFromString(res.responseText, 'text/html');
      const songs: ThemeSong[] = [];

      const parseSection = (selector: string, type: string): void => {
        const container = doc.querySelector(selector);
        if (!container) return;
        container.querySelectorAll('table tr').forEach((row) => {
          const text = row.querySelector('td:nth-child(2)')?.textContent?.trim() || '';
          if (!text) return;
          const match = text.match(/"([^"]+)"(?:\s*by\s*(.+))?/);
          if (match) {
            songs.push({
              type,
              title: match[1].trim(),
              singer: match[2] ? match[2].trim() : '-',
            });
          }
        });
      };

      parseSection(CONSTANTS.SELECTORS.MAL.opTheme, 'OP');
      parseSection(CONSTANTS.SELECTORS.MAL.edTheme, 'ED');
      return songs;
    } catch (e) {
      Log.error('MAL Theme Songs Fetch Error', e);
      return [];
    }
  }
}
