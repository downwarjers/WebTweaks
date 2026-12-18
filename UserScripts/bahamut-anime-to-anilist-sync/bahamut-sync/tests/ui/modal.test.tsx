import { fireEvent, render, screen } from '@testing-library/preact';
import { beforeEach, describe, expect, it } from 'vitest';
import { CONSTANTS } from '../../src/config/constants';
import { AniListClient } from '../../src/infra/api/anilistClient';
import { BahamutClient } from '../../src/infra/api/bahamutClient';
import { MalClient } from '../../src/infra/api/malClient';
import { SyoboiClient } from '../../src/infra/api/syoboiClient';
import { WikipediaClient } from '../../src/infra/api/wikipediaClient';
import { MappingRepository } from '../../src/infra/storage/mappingRepository';
import { AppContext, type AppContainer } from '../../src/services/appContext';
import { BindingService } from '../../src/services/bindingService';
import { CreditsService } from '../../src/services/creditsService';
import { SyncService } from '../../src/services/syncService';
import { VideoMonitorService } from '../../src/services/videoMonitorService';
import { SessionStore } from '../../src/stores/sessionStore';
import { SettingsStore } from '../../src/stores/settingsStore';
import { UiStore } from '../../src/stores/uiStore';
import { Modal } from '../../src/ui/components/Modal';
import { NavbarTrigger } from '../../src/ui/components/NavbarTrigger';
import { InlineInfo } from '../../src/ui/components/InlineInfo';
import { InMemoryStorage, MockHttpClient } from '../helpers/mocks';

function createTestContainer(): AppContainer {
  const storage = new InMemoryStorage();
  const http = new MockHttpClient();
  const repo = new MappingRepository(storage, http);
  const settings = new SettingsStore(storage);
  const session = new SessionStore();
  const ui = new UiStore();
  const anilist = new AniListClient({ http, getToken: () => settings.token.value });
  const bahamut = new BahamutClient(http);
  const mal = new MalClient(http, repo);
  const syoboi = new SyoboiClient(http);
  const wiki = new WikipediaClient(http);
  const credits = new CreditsService(session, anilist, mal, syoboi, wiki, repo);
  const sync = new SyncService(session, settings, ui, anilist, credits);
  const binding = new BindingService(session, ui, anilist, repo, sync);
  const monitor = new VideoMonitorService(
    session,
    settings,
    storage,
    repo,
    anilist,
    bahamut,
    credits,
    sync,
    binding,
  );

  return { session, settings, ui, anilist, repo, credits, sync, binding, monitor };
}

describe('Preact UI: NavbarTrigger & Modal', () => {
  let container: AppContainer;

  beforeEach(() => {
    container = createTestContainer();
    window.history.replaceState({}, '', '/animeVideo.php?sn=11590');
  });

  it('renders reactive nav status and opens modal on click', () => {
    container.session.navStatus.value = { type: CONSTANTS.STATUS.BOUND };
    container.session.activeRule.value = {
      aniId: 16498,
      title: '進撃の巨人',
      bahaStart: 1,
    };

    render(
      <AppContext.Provider value={container}>
        <NavbarTrigger />
        <Modal />
      </AppContext.Provider>,
    );

    expect(screen.getByText('已連動')).toBeTruthy();
    expect(screen.getByText('進撃の巨人')).toBeTruthy();

    fireEvent.click(document.getElementById('al-trigger')!);
    expect(container.ui.isModalOpen.value).toBe(true);
    expect(screen.getByText('AniList 同步設定')).toBeTruthy();
  });

  it('switches tabs and updates sync mode in SettingsTab', () => {
    container.ui.openModal('settings');

    render(
      <AppContext.Provider value={container}>
        <Modal />
      </AppContext.Provider>,
    );

    const select = document.getElementById('set-mode') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'custom_sec' } });
    expect(document.getElementById('custom-sec-group')).toBeTruthy();
  });

  it('renders InlineInfo with valid YT Music, Spotify, and source hyperlinks', () => {
    container.settings.setShowInlineInfo(true);
    container.session.activeRule.value = {
      aniId: 16498,
      title: '進撃の巨人',
      bahaStart: 1,
    };
    container.session.cachedCreditsData.value = {
      cacheKey: 'media_16498',
      wikiMap: {},
      creditsData: {
        cast: [{ char: 'エレン', cv: '梶裕貴' }],
        song: [{ type: 'OP', title: '紅蓮の弓矢', singer: 'Linked Horizon' }],
        sources: ['https://cal.syoboi.jp/tid/2980', 'https://anilist.co/anime/16498'],
      },
    };

    render(
      <AppContext.Provider value={container}>
        <InlineInfo />
      </AppContext.Provider>,
    );

    const ytLink = screen.getByText('🎧 YT Music').closest('a');
    const spotifyLink = screen.getByText('🎧 Spotify').closest('a');
    const sourceLink = screen.getByText('しょぼいカレンダー').closest('a');

    expect(ytLink?.getAttribute('href')).toContain('https://music.youtube.com/search?q=');
    expect(spotifyLink?.getAttribute('href')).toContain('https://open.spotify.com/search/');
    expect(sourceLink?.getAttribute('href')).toBe('https://cal.syoboi.jp/tid/2980');
    expect(sourceLink?.getAttribute('target')).toBe('_blank');
  });

  it('resets Mapping DB URL to default in SettingsTab', () => {
    container.settings.setMappingDbUrl('https://example.com/custom.json');
    container.ui.openModal('settings');

    render(
      <AppContext.Provider value={container}>
        <Modal />
      </AppContext.Provider>,
    );

    const urlInput = document.getElementById('set-mapping-db-url') as HTMLInputElement;
    expect(urlInput.value).toBe('https://example.com/custom.json');

    fireEvent.click(document.getElementById('btn-reset-mapping-db-url')!);
    expect(urlInput.value).toBe(CONSTANTS.DEFAULTS.MAPPING_DB_URL);
    expect(container.settings.syncSettings.value.mappingDbUrl).toBe(
      CONSTANTS.DEFAULTS.MAPPING_DB_URL,
    );
  });
});
