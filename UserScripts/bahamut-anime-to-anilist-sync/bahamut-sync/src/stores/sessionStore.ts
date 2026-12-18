import { signal, type Signal } from '@preact/signals';
import { CONSTANTS } from '../config/constants';
import type { AniListMedia, AniListMediaListEntry, AniListViewer } from '../schemas/anilist';
import type { BahaData, ShowCreditsResult } from '../schemas/bahamut';
import type { MappingResolution, PageEpisodeItem, SeriesRule } from '../schemas/mapping';
import type { StatusCode } from '../schemas/settings';

export interface NavStatusState {
  type: StatusCode;
  message?: string;
}

export class SessionStore {
  readonly bahaSn: Signal<string | null> = signal(null);
  readonly currentUrlSn: Signal<string | null> = signal(null);
  readonly bahaData: Signal<BahaData | null> = signal(null);
  readonly rules: Signal<SeriesRule[]> = signal([]);
  readonly activeRule: Signal<SeriesRule | null> = signal(null);
  readonly mappingResolution: Signal<MappingResolution | null> = signal(null);
  readonly pageEpisodes: Signal<PageEpisodeItem[]> = signal([]);
  readonly candidate: Signal<AniListMedia | null> = signal(null);
  readonly userStatus: Signal<AniListMediaListEntry | null> = signal(null);

  readonly navStatus: Signal<NavStatusState> = signal({ type: CONSTANTS.STATUS.STANDBY });

  readonly hasSynced: Signal<boolean> = signal(false);
  readonly isHunting: Signal<boolean> = signal(false);
  readonly stopSync: Signal<boolean> = signal(false);
  readonly isMaintenance: Signal<boolean> = signal(false);
  readonly pendingSyoboiRetry: Signal<boolean> = signal(false);
  readonly tokenErrorCount: Signal<number> = signal(0);

  readonly cachedViewer: Signal<AniListViewer | null> = signal(null);
  readonly cachedMediaInfo: Signal<AniListMedia | null> = signal(null);
  readonly cachedSeriesChain: Signal<AniListMedia[] | null> = signal(null);
  readonly cachedSeriesBaseId: Signal<number | null> = signal(null);
  readonly cachedCreditsData: Signal<ShowCreditsResult | null> = signal(null);

  currentRequestId = 0;

  resetForNewEpisode(): void {
    this.hasSynced.value = false;
    this.isHunting.value = false;
    this.stopSync.value = false;
    this.tokenErrorCount.value = 0;
    this.mappingResolution.value = null;
    this.pendingSyoboiRetry.value = false;
  }

  updateLocalStatus(targetId: number, newStatusEntry: AniListMediaListEntry | null): void {
    this.userStatus.value = newStatusEntry;
    const cached = this.cachedMediaInfo.value;
    if (cached && cached.id === targetId) {
      this.cachedMediaInfo.value = {
        ...cached,
        mediaListEntry: newStatusEntry,
      };
    }
  }
}
