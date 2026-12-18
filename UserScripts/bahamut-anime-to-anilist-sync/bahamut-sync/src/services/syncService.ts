import { CONSTANTS } from '../config/constants';
import {
  AniListAuthError,
  AniListMaintenanceError,
  AniListRateLimitError,
  type AniListClient,
} from '../infra/api/anilistClient';
import { BahaPageAdapter } from '../infra/dom/bahaPageAdapter';
import type { SessionStore } from '../stores/sessionStore';
import type { SettingsStore } from '../stores/settingsStore';
import type { UiStore } from '../stores/uiStore';
import { Log } from '../utils/logger';
import type { CreditsService } from './creditsService';

export class SyncService {
  constructor(
    private readonly session: SessionStore,
    private readonly settings: SettingsStore,
    private readonly ui: UiStore,
    private readonly anilist: AniListClient,
    private readonly credits: CreditsService,
    private readonly confirmFn: (message: string) => boolean = (msg) => window.confirm(msg),
    private readonly isVideoPageFn: () => boolean = () =>
      typeof location !== 'undefined' && location.href.includes(CONSTANTS.URLS.VIDEO_PAGE),
  ) {}

  updateNavStatus(): void {
    if (!this.settings.token.value) {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.TOKEN_ERROR };
      return;
    }
    if (!this.isVideoPageFn()) {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.STANDBY };
      return;
    }

    const resolution = this.session.mappingResolution.value;
    if (resolution?.status === 'SKIPPED') {
      this.session.navStatus.value = {
        type: CONSTANTS.STATUS.SKIPPED,
        message: resolution.skipInfo.note || '已標記略過',
      };
      return;
    }
    if (resolution?.status === 'UNMAPPED_SKIP_CANDIDATE') {
      this.session.navStatus.value = {
        type: CONSTANTS.STATUS.INFO,
        message: '特別篇/小數集數 (未同步)',
      };
      return;
    }
    if (this.session.rules.value.length === 0) {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.UNBOUND };
    } else if (this.session.isMaintenance.value) {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: 'AniList 維護中' };
    } else if (
      this.settings.syncSettings.value.syncMode === CONSTANTS.SYNC_MODES.PAUSED.value
    ) {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.INFO, message: '已暫停同步' };
    } else {
      this.session.navStatus.value = { type: CONSTANTS.STATUS.BOUND };
    }
  }

  async syncProgress(): Promise<void> {
    const resolution = this.session.mappingResolution.value;
    if (resolution?.status === 'SKIPPED' || resolution?.status === 'UNMAPPED_SKIP_CANDIDATE') {
      return;
    }

    const activeRule = this.session.activeRule.value;
    let targetAniListId: number | null = null;
    let progress: number | null = null;

    if (resolution?.status === 'MAPPED') {
      targetAniListId = resolution.aniListId;
      progress = resolution.episode;
    } else if (activeRule) {
      const rawEp = BahaPageAdapter.getRawCurrentEpisode(this.session.pageEpisodes.value);
      if (rawEp !== null) {
        targetAniListId = activeRule.aniId;
        progress = rawEp - activeRule.bahaStart + 1;
      }
    }

    if (targetAniListId === null || progress === null) {
      return;
    }

    this.session.navStatus.value = {
      type: CONSTANTS.STATUS.SYNCING,
      message: `同步 Ep.${progress}...`,
    };
    Log.info(`Syncing progress: Ep.${progress} for media ${targetAniListId}`);

    try {
      const data = await this.credits.getMediaData(targetAniListId);
      const maxEp = data.episodes;
      const checkData = data.mediaListEntry;

      if (maxEp && progress > maxEp) {
        Log.info(`Progress clamped from ${progress} to ${maxEp}`);
        progress = maxEp;
      }

      if (
        checkData?.status === CONSTANTS.ANI_STATUS.COMPLETED.value &&
        checkData?.progress === maxEp
      ) {
        this.session.navStatus.value = {
          type: CONSTANTS.STATUS.INFO,
          message: '略過同步(已完成)',
        };
        return;
      }

      if (
        checkData?.status === CONSTANTS.ANI_STATUS.PLANNING.value ||
        checkData?.status === CONSTANTS.ANI_STATUS.PAUSED.value
      ) {
        Log.info(`Auto switching status from ${checkData.status} to CURRENT`);
        await this.anilist.updateUserStatus(targetAniListId, CONSTANTS.ANI_STATUS.CURRENT.value);
      }

      if (checkData && checkData.progress > progress) {
        const overrideMode = this.settings.syncSettings.value.overrideMode;
        if (overrideMode === CONSTANTS.OVERRIDE_MODES.PROTECT.value) {
          this.session.navStatus.value = {
            type: CONSTANTS.STATUS.INFO,
            message: '略過同步(已同步)',
          };
          return;
        }
        if (overrideMode === CONSTANTS.OVERRIDE_MODES.PROMPT.value) {
          const isConfirm = this.confirmFn(
            `您目前正在觀看 Ep.${progress}\n但 AniList 紀錄已達 Ep.${checkData.progress}。\n\n請問是否要將雲端進度「往前回退」到 Ep.${progress}？`,
          );
          if (!isConfirm) {
            this.session.navStatus.value = {
              type: CONSTANTS.STATUS.INFO,
              message: '略過同步(取消覆蓋)',
            };
            return;
          }
        }
      } else if (checkData?.progress === progress) {
        this.session.navStatus.value = {
          type: CONSTANTS.STATUS.INFO,
          message: '略過同步(已同步)',
        };
        return;
      }

      let result = await this.anilist.updateUserProgress(targetAniListId, progress);
      this.session.updateLocalStatus(targetAniListId, result);

      if (maxEp && progress === maxEp && result.status !== CONSTANTS.ANI_STATUS.COMPLETED.value) {
        Log.info('Auto completing media...');
        result = await this.anilist.updateUserStatus(
          targetAniListId,
          CONSTANTS.ANI_STATUS.COMPLETED.value,
        );
        this.session.updateLocalStatus(targetAniListId, result);
        this.session.navStatus.value = {
          type: CONSTANTS.STATUS.DONE,
          message: `已同步 Ep.${progress} (完結)`,
        };
      } else {
        this.session.navStatus.value = {
          type: CONSTANTS.STATUS.DONE,
          message: `已同步 Ep.${progress}`,
        };
      }
    } catch (e) {
      if (e instanceof AniListMaintenanceError) {
        this.session.isMaintenance.value = true;
        this.session.stopSync.value = true;
        this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: 'AniList 維護中' };
        this.ui.showToast('⚠️ 伺服器維護中，已暫停自動同步');
      } else if (e instanceof AniListAuthError) {
        this.session.tokenErrorCount.value += 1;
        if (this.session.tokenErrorCount.value >= 3) {
          this.session.stopSync.value = true;
        }
        this.session.navStatus.value = { type: CONSTANTS.STATUS.TOKEN_ERROR };
        this.ui.showToast('❌ Token 無效或過期，請重新設定');
      } else if (e instanceof AniListRateLimitError) {
        this.session.stopSync.value = true;
        this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: '同步失敗' };
        this.ui.showToast('⚠️ 請求過於頻繁，已暫停同步');
      } else {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: '同步失敗' };
        setTimeout(() => {
          this.session.hasSynced.value = false;
        }, CONSTANTS.SYNC_DEBOUNCE_MS);
      }
    }
  }
}
