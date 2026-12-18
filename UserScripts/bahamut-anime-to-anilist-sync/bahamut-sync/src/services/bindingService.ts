import { CONSTANTS } from '../config/constants';
import { getFuzzyDateRange, isDateCloseEnough } from '../domain/date';
import { getMaxEpisode, getMinEpisode } from '../domain/episodeParser';
import { extractDomain } from '../domain/sanitize';
import { buildEntriesFromChain, buildSingleEntry } from '../domain/seriesBuilder';
import { calculateSeriesOffsets, type SeriesChainItem } from '../domain/seriesLogic';
import type { AniListClient } from '../infra/api/anilistClient';
import { BahaPageAdapter } from '../infra/dom/bahaPageAdapter';
import type { MappingRepository } from '../infra/storage/mappingRepository';
import type { AniListMedia } from '../schemas/anilist';
import type { MappingEntry } from '../schemas/mapping';
import type { SessionStore } from '../stores/sessionStore';
import type { UiStore } from '../stores/uiStore';
import { Log } from '../utils/logger';
import type { SyncService } from './syncService';

export class BindingService {
  private onReloadEpisode?: () => Promise<void>;

  constructor(
    private readonly session: SessionStore,
    private readonly ui: UiStore,
    private readonly anilist: AniListClient,
    private readonly repo: MappingRepository,
    private readonly sync: SyncService,
  ) {}

  setReloadHandler(handler: () => Promise<void>): void {
    this.onReloadEpisode = handler;
  }

  async tryAutoBind(): Promise<void> {
    const bahaData = this.session.bahaData.value;
    if (!bahaData) {
      return;
    }

    this.session.navStatus.value = { type: CONSTANTS.STATUS.SYNCING, message: '自動匹配中...' };

    const strategies: Array<{ name: string; execute: () => Promise<AniListMedia | null> }> = [
      {
        name: 'NameSearch',
        execute: async () => {
          const { nameEn, nameJp, dateJP, dateTW } = bahaData;
          const terms = [nameEn, nameJp].filter(Boolean);

          for (const term of terms) {
            try {
              const res = await this.anilist.search(term);
              const list = res.data.Page.media || [];

              if (list.length > 0 && !this.session.candidate.value) {
                this.session.candidate.value = list[0];
              }

              const match = list.find(
                (media) =>
                  isDateCloseEnough(dateJP.obj, media.startDate) ||
                  isDateCloseEnough(dateTW.obj, media.startDate),
              );

              if (match) {
                return match;
              }
            } catch (e) {
              Log.warn(`[AutoBind] NameSearch Error (${term}):`, e);
            }
          }
          return null;
        },
      },
      {
        name: 'DateRangeDomainSearch',
        execute: async () => {
          const { dateJP, dateTW, site } = bahaData;
          if (!site) return null;

          const range = getFuzzyDateRange(dateJP.obj || dateTW.obj, CONSTANTS.SEARCH_RANGE_DAYS);
          if (!range) return null;

          try {
            const res = await this.anilist.searchByDateRange(range.start, range.end);
            const list = res.data.Page.media || [];

            return (
              list.find((media) => {
                const domainMatch = media.externalLinks?.some((l) =>
                  extractDomain(l.url)?.includes(site),
                );
                const dateMatch =
                  isDateCloseEnough(dateJP.obj, media.startDate) ||
                  isDateCloseEnough(dateTW.obj, media.startDate);
                return Boolean(domainMatch && dateMatch);
              }) ?? null
            );
          } catch (e) {
            Log.warn('[AutoBind] DateRangeSearch Error:', e);
            return null;
          }
        },
      },
    ];

    let match: AniListMedia | null = null;
    for (const strategy of strategies) {
      Log.info(`Executing AutoBind Strategy: ${strategy.name}`);
      match = await strategy.execute();
      if (match) {
        Log.info(`[AutoBind] Matched by ${strategy.name}:`, match.title.native);
        break;
      }
    }

    if (match) {
      await this.bindSeries(match.id, match.title.native || match.title.romaji || '');
    } else {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.UNBOUND };
      if (this.session.candidate.value) {
        this.ui.showToast('🧐 找到可能的作品，請點擊確認');
      }
    }
  }

  async bindSeries(id: number | string, title: string): Promise<void> {
    const targetId = typeof id === 'number' ? id : parseInt(id, 10);
    let resolvedTitle = title;
    let fallbackMedia: AniListMedia | null = null;

    if (resolvedTitle === '手動更新' || resolvedTitle === '手動輸入' || !resolvedTitle) {
      try {
        const info = await this.anilist.getMedia(targetId);
        fallbackMedia = info;
        resolvedTitle = info.title.native || info.title.romaji || 'Unknown Title';
      } catch (e) {
        Log.error('Failed to fetch media title:', e);
        resolvedTitle = 'Unknown Title';
      }
    }

    this.session.navStatus.value = {
      type: CONSTANTS.STATUS.SYNCING,
      message: '分析系列作結構...',
    };

    const bahaSn = this.session.bahaSn.value;
    const bahaId = bahaSn ? parseInt(bahaSn, 10) : NaN;
    if (!Number.isFinite(bahaId) || bahaId <= 0) {
      this.session.navStatus.value = {
        type: CONSTANTS.STATUS.ERROR,
        message: '無法取得巴哈作品 ID',
      };
      return;
    }

    const pageEpisodes =
      this.session.pageEpisodes.value.length > 0
        ? this.session.pageEpisodes.value
        : BahaPageAdapter.getEpisodeList();
    this.session.pageEpisodes.value = pageEpisodes;

    const urlSn = this.session.currentUrlSn.value;
    const currentSn = urlSn ? parseInt(urlSn, 10) : null;
    const existingDb = this.repo.getLocalDb();

    let newEntries: MappingEntry[] = [];

    try {
      const rawChain = await this.anilist.getSequelChain(targetId);
      const chain: SeriesChainItem[] = rawChain.map((m) => ({ ...m }));

      if (!chain.find((m) => m.id === targetId)) {
        chain.push(
          fallbackMedia ?? {
            id: targetId,
            title: { native: resolvedTitle, romaji: resolvedTitle },
            episodes: 12,
            format: 'TV',
          },
        );
      }

      const pageTitle = typeof document !== 'undefined' ? document.title : '';
      const pageMin = getMinEpisode(pageEpisodes, pageTitle);
      const pageMax = getMaxEpisode(pageEpisodes, pageTitle);
      const anchorStart = pageMin !== null ? pageMin : 1;

      const currentUIState: Record<number, number | null> = {};
      const currentRules = this.session.rules.value;
      if (currentRules.some((r) => r.aniId === targetId)) {
        for (const r of currentRules) {
          currentUIState[r.aniId] = r.bahaStart;
        }
      }

      calculateSeriesOffsets(chain, targetId, anchorStart, currentUIState);

      const targetMedia = chain.find((x) => x.id === targetId);
      const targetStart = targetMedia?.calculatedStart ?? null;

      const matchedChain = chain.filter((m) => {
        if (m.calculatedStart === undefined) return false;
        const mStart = m.calculatedStart;
        const mEnd = m.episodes ? mStart + m.episodes : 999999;

        let isOverlapping =
          pageMax !== null && pageMax > 0 && pageMin !== null
            ? mStart <= pageMax && mEnd >= pageMin
            : false;

        if (targetStart !== null && targetStart === pageMin && mStart < targetStart) {
          isOverlapping = false;
        }

        return m.id === targetId || isOverlapping;
      });

      newEntries = buildEntriesFromChain({
        chain: matchedChain,
        bahaId,
        pageEpisodes,
        currentSn,
        existingDb,
        replaceEpisodes: true,
      });
    } catch (e) {
      Log.warn('Series Bind Failed:', e);
    }

    if (newEntries.length === 0) {
      const pageTitle = typeof document !== 'undefined' ? document.title : '';
      const fallbackStart = getMinEpisode(pageEpisodes, pageTitle) ?? 1;
      newEntries = [
        buildSingleEntry(
          fallbackMedia ?? {
            id: targetId,
            title: { native: resolvedTitle, romaji: resolvedTitle },
            format: 'TV',
          },
          bahaId,
          pageEpisodes,
          fallbackStart,
          currentSn,
          existingDb,
        ),
      ];
    }

    this.repo.replaceEntriesForBahaId(bahaId, newEntries);
    this.session.cachedCreditsData.value = null;

    if (this.onReloadEpisode) {
      await this.onReloadEpisode();
    }

    this.ui.showToast(`✅ 綁定成功！(已自動設定 ${this.session.rules.value.length} 個系列作)`);
    this.ui.closeModal();

    if (CONSTANTS.SYNC_ON_BIND && !this.session.isHunting.value) {
      await this.sync.syncProgress();
    }
  }
}
