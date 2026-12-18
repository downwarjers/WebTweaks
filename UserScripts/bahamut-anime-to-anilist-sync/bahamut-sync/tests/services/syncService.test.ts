import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CONSTANTS } from '../../src/config/constants';
import {
  AniListAuthError,
  AniListClient,
  AniListMaintenanceError,
} from '../../src/infra/api/anilistClient';
import { MalClient } from '../../src/infra/api/malClient';
import { SyoboiClient } from '../../src/infra/api/syoboiClient';
import { WikipediaClient } from '../../src/infra/api/wikipediaClient';
import { MappingRepository } from '../../src/infra/storage/mappingRepository';
import { CreditsService } from '../../src/services/creditsService';
import { SyncService } from '../../src/services/syncService';
import { SessionStore } from '../../src/stores/sessionStore';
import { SettingsStore } from '../../src/stores/settingsStore';
import { UiStore } from '../../src/stores/uiStore';
import { InMemoryStorage, MockHttpClient } from '../helpers/mocks';

describe('SyncService', () => {
  let storage: InMemoryStorage;
  let http: MockHttpClient;
  let session: SessionStore;
  let settings: SettingsStore;
  let ui: UiStore;
  let anilist: AniListClient;
  let credits: CreditsService;
  let sync: SyncService;
  let confirmResult = true;

  beforeEach(() => {
    storage = new InMemoryStorage();
    http = new MockHttpClient();
    const repo = new MappingRepository(storage, http);
    session = new SessionStore();
    settings = new SettingsStore(storage);
    settings.setToken('valid-token');
    ui = new UiStore();
    anilist = new AniListClient({ http, getToken: () => settings.token.value });
    credits = new CreditsService(
      session,
      anilist,
      new MalClient(http, repo),
      new SyoboiClient(http),
      new WikipediaClient(http),
      repo,
    );
    confirmResult = true;
    sync = new SyncService(
      session,
      settings,
      ui,
      anilist,
      credits,
      () => confirmResult,
      () => true,
    );

    session.mappingResolution.value = {
      status: 'MAPPED',
      sn: 11594,
      episode: 5,
      aniListId: 16498,
      source: 'local',
      entry: {
        aniListId: 16498,
        title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
        type: 'TV',
        mappings: {},
        sources: { baha: { bahaId: 953, episodes: { '5': 11594 } } },
      },
    };
  });

  it('skips backward progress update in protect mode', async () => {
    vi.spyOn(credits, 'getMediaData').mockResolvedValue({
      id: 16498,
      title: { native: '進撃の巨人' },
      episodes: 25,
      mediaListEntry: { status: 'CURRENT', progress: 10 },
    });
    const updateSpy = vi.spyOn(anilist, 'updateUserProgress');

    settings.setOverrideMode('protect');
    await sync.syncProgress();

    expect(updateSpy).not.toHaveBeenCalled();
    expect(session.navStatus.value).toEqual({
      type: CONSTANTS.STATUS.INFO,
      message: '略過同步(已同步)',
    });
  });

  it('updates progress and auto-completes when reaching maxEp', async () => {
    session.mappingResolution.value = {
      ...(session.mappingResolution.value as Extract<
        NonNullable<typeof session.mappingResolution.value>,
        { status: 'MAPPED' }
      >),
      episode: 25,
    };

    vi.spyOn(credits, 'getMediaData').mockResolvedValue({
      id: 16498,
      title: { native: '進撃の巨人' },
      episodes: 25,
      mediaListEntry: { status: 'PLANNING', progress: 0 },
    });
    const progressSpy = vi
      .spyOn(anilist, 'updateUserProgress')
      .mockResolvedValue({ status: 'CURRENT', progress: 25 });
    const statusSpy = vi
      .spyOn(anilist, 'updateUserStatus')
      .mockResolvedValue({ status: 'COMPLETED', progress: 25 });

    await sync.syncProgress();

    expect(statusSpy).toHaveBeenNthCalledWith(1, 16498, 'CURRENT');
    expect(progressSpy).toHaveBeenCalledWith(16498, 25);
    expect(statusSpy).toHaveBeenNthCalledWith(2, 16498, 'COMPLETED');
    expect(session.navStatus.value).toEqual({
      type: CONSTANTS.STATUS.DONE,
      message: '已同步 Ep.25 (完結)',
    });
  });

  it('asks confirmation in prompt mode and aborts when declined', async () => {
    vi.spyOn(credits, 'getMediaData').mockResolvedValue({
      id: 16498,
      title: { native: '進撃の巨人' },
      episodes: 25,
      mediaListEntry: { status: 'CURRENT', progress: 10 },
    });
    const progressSpy = vi.spyOn(anilist, 'updateUserProgress');

    settings.setOverrideMode('prompt');
    confirmResult = false;
    await sync.syncProgress();

    expect(progressSpy).not.toHaveBeenCalled();
    expect(session.navStatus.value.message).toBe('略過同步(取消覆蓋)');
  });

  it('stops sync on maintenance or repeated auth errors', async () => {
    vi.spyOn(credits, 'getMediaData').mockRejectedValueOnce(new AniListMaintenanceError());
    await sync.syncProgress();
    expect(session.isMaintenance.value).toBe(true);
    expect(session.stopSync.value).toBe(true);

    session.stopSync.value = false;
    vi.spyOn(credits, 'getMediaData').mockRejectedValue(new AniListAuthError());
    await sync.syncProgress();
    await sync.syncProgress();
    await sync.syncProgress();
    expect(session.tokenErrorCount.value).toBe(3);
    expect(session.stopSync.value).toBe(true);
  });
});
