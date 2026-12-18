import { CONSTANTS } from '../config/constants';
import { resolveMapping } from '../domain/mappingResolver';
import { entriesToSeriesRules, inferBahaStart } from '../domain/seriesBuilder';
import type { AniListClient } from '../infra/api/anilistClient';
import type { BahamutClient } from '../infra/api/bahamutClient';
import { BahaPageAdapter } from '../infra/dom/bahaPageAdapter';
import { migrateLegacyBahaKey } from '../infra/storage/legacyMigration';
import type { MappingRepository } from '../infra/storage/mappingRepository';
import type { StoragePort } from '../infra/gm/gmStorage';
import type { MappingEntry, PageEpisodeItem, SeriesRule } from '../schemas/mapping';
import type { SessionStore } from '../stores/sessionStore';
import type { SettingsStore } from '../stores/settingsStore';
import { Log } from '../utils/logger';
import type { BindingService } from './bindingService';
import type { CreditsService } from './creditsService';
import type { SyncService } from './syncService';

function entryToFallbackRule(entry: MappingEntry, pageEpisodes: PageEpisodeItem[]): SeriesRule {
  return {
    aniId: entry.aniListId,
    title: entry.title.native || entry.title.romaji || String(entry.aniListId),
    malId: entry.mappings.malId ?? null,
    syoboiTid: entry.mappings.syoboiTid ?? null,
    bahaStart: inferBahaStart(entry, pageEpisodes) ?? 1,
    format: entry.type,
  };
}

export class VideoMonitorService {
  private lastTimeUpdate = 0;
  private monitorTimer: ReturnType<typeof setInterval> | null = null;
  private readonly boundTimeUpdate: (e: Event) => void;

  constructor(
    private readonly session: SessionStore,
    private readonly settings: SettingsStore,
    private readonly storage: StoragePort,
    private readonly repo: MappingRepository,
    private readonly anilist: AniListClient,
    private readonly bahamut: BahamutClient,
    private readonly credits: CreditsService,
    private readonly sync: SyncService,
    private readonly binding: BindingService,
  ) {
    this.boundTimeUpdate = this.handleTimeUpdate.bind(this);
  }

  start(): void {
    this.checkUrlChange();
    if (!this.monitorTimer) {
      this.monitorTimer = setInterval(() => {
        this.checkUrlChange();
      }, 1000);
    }
  }

  stop(): void {
    if (this.monitorTimer) {
      clearInterval(this.monitorTimer);
      this.monitorTimer = null;
    }
  }

  checkUrlChange(): void {
    if (!location.href.includes(CONSTANTS.URLS.VIDEO_PAGE)) {
      return;
    }
    const params = new URLSearchParams(location.search);
    const newSn = params.get('sn');
    if (newSn && newSn !== this.session.currentUrlSn.value) {
      this.session.currentUrlSn.value = newSn;
      this.resetEpisodeState();
      void this.loadEpisodeData();
      void this.startVideoHunt();
    }
  }

  resetEpisodeState(): void {
    const video = document.querySelector<HTMLVideoElement>(
      CONSTANTS.SELECTORS.BAHA.PAGE.videoElement,
    );
    if (video) {
      video.removeEventListener('timeupdate', this.boundTimeUpdate);
    }
    this.lastTimeUpdate = 0;
    this.session.resetForNewEpisode();
  }

  async loadEpisodeData(): Promise<void> {
    const requestId = ++this.session.currentRequestId;

    if (document.hidden) {
      Log.info('分頁在背景中，暫停同步...');
      this.session.navStatus.value = { type: CONSTANTS.STATUS.STANDBY };

      await new Promise<void>((resolve) => {
        const handler = (): void => {
          if (!document.hidden) {
            document.removeEventListener('visibilitychange', handler);
            resolve();
          }
        };
        document.addEventListener('visibilitychange', handler);
      });

      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }

    const acgLink = BahaPageAdapter.getAcgLink();
    if (!acgLink) {
      return;
    }

    const queryPart = acgLink.split('?')[1] ?? '';
    const bahaSn = new URLSearchParams(queryPart).get('s');
    this.session.bahaSn.value = bahaSn;
    const bahaId = bahaSn ? parseInt(bahaSn, 10) : NaN;

    if (!this.session.bahaData.value) {
      this.session.bahaData.value = await this.bahamut.fetchBahaData(acgLink);
    }
    if (requestId !== this.session.currentRequestId) {
      return;
    }

    let pageEpisodes = BahaPageAdapter.getEpisodeList();
    if (pageEpisodes.length === 0) {
      await BahaPageAdapter.waitForElement(
        `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList} a[href*="sn="]`,
        2000,
      );
      if (requestId !== this.session.currentRequestId) {
        return;
      }
      pageEpisodes = BahaPageAdapter.getEpisodeList();
    }
    this.session.pageEpisodes.value = pageEpisodes;
    const urlSn = this.session.currentUrlSn.value;
    const currentSn = urlSn ? parseInt(urlSn, 10) : NaN;

    if (Number.isFinite(bahaId) && bahaId > 0) {
      migrateLegacyBahaKey(
        bahaId,
        pageEpisodes,
        this.storage,
        this.repo,
        Number.isFinite(currentSn) ? currentSn : null,
      );
    }

    try {
      await this.repo.fetchRemoteDb(false);
    } catch (e) {
      Log.warn('Remote mapping DB fetch failed (using local/cache):', e);
    }
    if (requestId !== this.session.currentRequestId) {
      return;
    }

    if (Number.isFinite(bahaId) && bahaId > 0 && Number.isFinite(currentSn) && currentSn > 0) {
      const currentEpisodeItem = pageEpisodes.find((ep) => ep.sn === currentSn) ?? null;
      const resolution = await resolveMapping(
        {
          bahaId,
          currentSn,
          pageEpisodes,
          currentEpisodeItem,
          getSequelChain: (baseId) => this.anilist.getSequelChain(baseId),
        },
        this.repo,
      );
      if (requestId !== this.session.currentRequestId) {
        return;
      }

      this.session.mappingResolution.value = resolution;
      const bahaEntries = this.repo.getEntriesByBahaId(bahaId).map((item) => item.entry);
      const rules = entriesToSeriesRules(bahaEntries, pageEpisodes);
      this.session.rules.value = rules;

      if (resolution.status === 'SKIPPED') {
        this.session.stopSync.value = true;
        const active =
          rules.find((r) => r.aniId === resolution.aniListId) ??
          entryToFallbackRule(resolution.entry, pageEpisodes);
        this.session.activeRule.value = active;
        if (this.settings.token.value) {
          await this.credits.loadMediaDetailsForRule(active.aniId, resolution.entry);
        }
      } else if (resolution.status === 'MAPPED') {
        const active =
          rules.find((r) => r.aniId === resolution.aniListId) ??
          entryToFallbackRule(resolution.entry, pageEpisodes);
        this.session.activeRule.value = active;
        if (this.settings.token.value) {
          await this.credits.loadMediaDetailsForRule(resolution.aniListId, resolution.entry);
        }
      } else if (resolution.status === 'UNMAPPED_SKIP_CANDIDATE') {
        this.session.stopSync.value = true;
        const active =
          rules.find((r) => r.aniId === resolution.aniListId) ??
          entryToFallbackRule(resolution.entry, pageEpisodes);
        this.session.activeRule.value = active;
        if (this.settings.token.value) {
          await this.credits.loadMediaDetailsForRule(resolution.aniListId, resolution.entry);
        }
      } else {
        this.session.activeRule.value = null;
        this.session.userStatus.value = null;
        if (this.settings.token.value) {
          await this.binding.tryAutoBind();
        }
      }
    } else {
      this.session.rules.value = [];
      this.session.activeRule.value = null;
      this.session.mappingResolution.value = null;
    }

    if (requestId !== this.session.currentRequestId) {
      return;
    }

    this.sync.updateNavStatus();
    if (this.settings.syncSettings.value.showInlineInfo && this.session.activeRule.value) {
      void this.credits.getShowCreditsForActiveRule();
    }
  }

  async startVideoHunt(): Promise<void> {
    if (this.session.isHunting.value) {
      return;
    }
    this.session.isHunting.value = true;
    if (this.session.rules.value.length > 0) {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.SYNCING, message: '搜尋播放器...' };
    }

    this.settings.reloadFromStorage();

    const video = await BahaPageAdapter.waitForElement<HTMLVideoElement>(
      CONSTANTS.SELECTORS.BAHA.PAGE.videoElement,
      120000,
    );
    if (video) {
      const currentSn = this.session.currentUrlSn.value ?? '';
      if (video.dataset.alHooked !== currentSn) {
        video.dataset.alHooked = currentSn;
        video.addEventListener('timeupdate', this.boundTimeUpdate);
        this.session.isHunting.value = false;
        if (this.session.rules.value.length > 0) {
          this.sync.updateNavStatus();
        }
      }
    } else {
      this.session.isHunting.value = false;
      Log.warn('Video player search timeout');
    }
  }

  handleTimeUpdate(e: Event): void {
    if (this.session.hasSynced.value || this.session.stopSync.value) {
      return;
    }
    const status = this.session.mappingResolution.value?.status;
    if (status === 'SKIPPED' || status === 'UNMAPPED_SKIP_CANDIDATE') {
      return;
    }

    const now = Date.now();
    if (now - this.lastTimeUpdate < 1000) {
      return;
    }
    this.lastTimeUpdate = now;

    const video = e.target as HTMLVideoElement | null;
    if (!video) {
      return;
    }

    const playerContainer = video.closest('.video-js');
    const isAdClass = Boolean(playerContainer?.classList.contains('vjs-ad-playing'));
    const isTooShort = !video.duration || video.duration < 90;

    if (isAdClass || isTooShort) {
      Log.info('Skipping: Ad detected or video too short.');
      return;
    }

    const { syncMode, customSec, customPct } = this.settings.syncSettings.value;
    if (syncMode === CONSTANTS.SYNC_MODES.PAUSED.value) {
      return;
    }

    let shouldSync = false;
    if (syncMode === CONSTANTS.SYNC_MODES.INSTANT.value) {
      shouldSync = video.currentTime > 5;
    } else if (syncMode === CONSTANTS.SYNC_MODES.TWO_MIN.value) {
      shouldSync = video.currentTime > 120;
    } else if (syncMode === CONSTANTS.SYNC_MODES.EIGHTY_PCT.value) {
      shouldSync = video.duration > 0 && video.currentTime / video.duration > 0.8;
    } else if (syncMode === CONSTANTS.SYNC_MODES.CUSTOM_SEC.value) {
      shouldSync = video.currentTime > customSec;
    } else if (syncMode === CONSTANTS.SYNC_MODES.CUSTOM_PCT.value) {
      shouldSync = video.duration > 0 && video.currentTime / video.duration > customPct / 100;
    }

    if (shouldSync) {
      this.session.hasSynced.value = true;
      void this.sync.syncProgress();
    }
  }
}
