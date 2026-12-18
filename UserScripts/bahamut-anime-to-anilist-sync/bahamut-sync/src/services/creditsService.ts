import { CONSTANTS } from '../config/constants';
import { extractCast } from '../domain/sanitize';
import {
  AniListAuthError,
  AniListMaintenanceError,
  type AniListClient,
} from '../infra/api/anilistClient';
import type { MalClient } from '../infra/api/malClient';
import type { SyoboiClient } from '../infra/api/syoboiClient';
import type { WikipediaClient } from '../infra/api/wikipediaClient';
import type { MappingRepository } from '../infra/storage/mappingRepository';
import type { AniListMedia, CastMember } from '../schemas/anilist';
import type { ShowCreditsResult, ThemeSong } from '../schemas/bahamut';
import type { MappingEntry } from '../schemas/mapping';
import type { SessionStore } from '../stores/sessionStore';
import { Log } from '../utils/logger';

export class CreditsService {
  constructor(
    private readonly session: SessionStore,
    private readonly anilist: AniListClient,
    private readonly mal: MalClient,
    private readonly syoboi: SyoboiClient,
    private readonly wiki: WikipediaClient,
    private readonly repo: MappingRepository,
  ) {}

  async ensureSyoboiTid(
    mediaInfo: AniListMedia,
    resolvedEntry?: MappingEntry | null,
  ): Promise<string | number | null | undefined> {
    if (mediaInfo.syoboiTid) {
      return mediaInfo.syoboiTid;
    }

    const activeRule = this.session.activeRule.value;
    if (activeRule && activeRule.aniId === mediaInfo.id && activeRule.syoboiTid) {
      mediaInfo.syoboiTid = activeRule.syoboiTid;
      return mediaInfo.syoboiTid;
    }

    const storedEntry = resolvedEntry ?? this.repo.getEntry(mediaInfo.id)?.entry ?? null;
    if (storedEntry?.mappings.syoboiTid) {
      mediaInfo.syoboiTid = storedEntry.mappings.syoboiTid;
      if (activeRule && activeRule.aniId === mediaInfo.id) {
        this.session.activeRule.value = {
          ...activeRule,
          syoboiTid: storedEntry.mappings.syoboiTid,
        };
      }
      return mediaInfo.syoboiTid;
    }

    const tid = await this.mal.fetchSyoboiTid(mediaInfo, storedEntry);
    if (tid) {
      mediaInfo.syoboiTid = tid;
      const numTid = parseInt(tid, 10);
      if (activeRule && activeRule.aniId === mediaInfo.id && Number.isFinite(numTid) && numTid > 0) {
        this.session.activeRule.value = {
          ...activeRule,
          syoboiTid: numTid,
        };
      }
    }
    return mediaInfo.syoboiTid;
  }

  async getMediaData(id: number): Promise<AniListMedia> {
    const cached = this.session.cachedMediaInfo.value;
    if (cached && cached.id === id) {
      Log.info('Using Cached Data (CreditsService.getMediaData)');
      if (cached.syoboiTid === undefined) {
        await this.ensureSyoboiTid(cached);
      }
      return cached;
    }

    const data = await this.anilist.getMediaAndStatus(id);
    if (data) {
      await this.ensureSyoboiTid(data);
    }
    this.session.cachedMediaInfo.value = data;
    return data;
  }

  async loadMediaDetailsForRule(
    aniListId: number,
    resolvedEntry?: MappingEntry | null,
  ): Promise<void> {
    try {
      const data = await this.anilist.getMediaAndStatus(aniListId);
      if (data) {
        await this.ensureSyoboiTid(data, resolvedEntry);
      }
      this.session.userStatus.value = data.mediaListEntry ?? null;
      this.session.cachedMediaInfo.value = data;
    } catch (e) {
      if (e instanceof AniListAuthError) {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.TOKEN_ERROR };
      } else if (e instanceof AniListMaintenanceError) {
        this.session.isMaintenance.value = true;
        this.session.stopSync.value = true;
      }
      Log.error('Fetch status error:', e);
    }
  }

  async getShowCreditsForActiveRule(): Promise<ShowCreditsResult | null> {
    const rule = this.session.activeRule.value;
    if (!rule) {
      return null;
    }

    try {
      const mediaInfo = await this.getMediaData(rule.aniId);
      if (!mediaInfo) {
        return null;
      }

      const cacheKey = `media_${mediaInfo.id}`;
      const cached = this.session.cachedCreditsData.value;
      if (cached && cached.cacheKey === cacheKey) {
        return cached;
      }

      const syoboiTid = await this.ensureSyoboiTid(mediaInfo);

      let finalCast: CastMember[] = [];
      let finalSongs: ThemeSong[] = [];
      const sources = new Set<string>();

      if (syoboiTid) {
        const syoboiData = await this.syoboi.fetchInfo(syoboiTid);
        if (syoboiData) {
          finalSongs = syoboiData.song || [];
          finalCast = syoboiData.cast || [];
          if (finalSongs.length > 0 || finalCast.length > 0) {
            sources.add(`${CONSTANTS.URLS.SYOBOI_TID}${syoboiTid}`);
            Log.info('[Cast Source] 成功使用 Syoboi 資料');
          }
        }
      }

      if (finalCast.length === 0) {
        Log.warn('[Cast Source] 無 Syoboi 聲優資料，備用切換至 AniList');
        finalCast = extractCast(mediaInfo);
        if (finalCast.length > 0) {
          sources.add(`${CONSTANTS.URLS.ANILIST_MEDIA}${mediaInfo.id}`);
        }
      }

      if (finalSongs.length === 0 && mediaInfo.idMal) {
        Log.info('[Song Source] 無 Syoboi 主題曲資料，備用切換至 MAL');
        finalSongs = await this.mal.fetchThemeSongs(mediaInfo.idMal);
        if (finalSongs.length > 0) {
          sources.add(`${CONSTANTS.URLS.MAL_MEDIA}${mediaInfo.idMal}`);
        }
      }

      if (sources.size === 0) {
        sources.add(`${CONSTANTS.URLS.ANILIST_MEDIA}${mediaInfo.id}`);
      }

      const wikiMap = await this.wiki.getZhWikiLinks(finalCast);

      const combinedData: ShowCreditsResult = {
        creditsData: {
          cast: finalCast,
          song: finalSongs,
          sources: Array.from(sources),
        },
        wikiMap,
        cacheKey,
      };

      this.session.cachedCreditsData.value = combinedData;
      return combinedData;
    } catch (e) {
      Log.error('Fetch Combined Info Error', e);
      return null;
    }
  }
}
