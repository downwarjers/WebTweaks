import { render } from 'preact';
import './ui/styles.css';
import { CONSTANTS } from './config/constants';
import { AniListClient } from './infra/api/anilistClient';
import { BahamutClient } from './infra/api/bahamutClient';
import { MalClient } from './infra/api/malClient';
import { SyoboiClient } from './infra/api/syoboiClient';
import { WikipediaClient } from './infra/api/wikipediaClient';
import { BahaPageAdapter } from './infra/dom/bahaPageAdapter';
import { GmHttpClient } from './infra/gm/gmHttp';
import { GmStorageAdapter } from './infra/gm/gmStorage';
import { MappingRepository } from './infra/storage/mappingRepository';
import { AppContext, type AppContainer } from './services/appContext';
import { BindingService } from './services/bindingService';
import { CreditsService } from './services/creditsService';
import { setupOAuthListener } from './services/oauthService';
import { SyncService } from './services/syncService';
import { VideoMonitorService } from './services/videoMonitorService';
import { SessionStore } from './stores/sessionStore';
import { SettingsStore } from './stores/settingsStore';
import { UiStore } from './stores/uiStore';
import { InlineInfo } from './ui/components/InlineInfo';
import { Modal } from './ui/components/Modal';
import { NavbarTrigger } from './ui/components/NavbarTrigger';
import { Toast } from './ui/components/Toast';
import { Log } from './utils/logger';

function createAppContainer(): AppContainer {
  const storage = new GmStorageAdapter();
  const http = new GmHttpClient();
  const repo = new MappingRepository(storage, http);

  const settings = new SettingsStore(storage);
  const session = new SessionStore();
  const ui = new UiStore();

  const anilist = new AniListClient({
    http,
    getToken: () => settings.token.value,
    onRetryStatus: (message) => {
      session.navStatus.value = { type: CONSTANTS.STATUS.SYNCING, message };
    },
  });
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

  binding.setReloadHandler(() => monitor.loadEpisodeData());

  return {
    session,
    settings,
    ui,
    anilist,
    repo,
    credits,
    sync,
    binding,
    monitor,
  };
}

async function bootstrap(): Promise<void> {
  const container = createAppContainer();

  if (!container.settings.token.value) {
    Log.warn('Token 未設定');
  }

  setupOAuthListener(container.settings, container.ui);
  container.ui.isDarkMode.value = BahaPageAdapter.isDarkMode();
  BahaPageAdapter.observeDarkMode((isDark) => {
    container.ui.isDarkMode.value = isDark;
  });

  // Mount Modal & Toast root
  const overlayRoot = document.createElement('div');
  overlayRoot.id = 'al-overlay-root';
  document.body.appendChild(overlayRoot);
  render(
    <AppContext.Provider value={container}>
      <Modal />
      <Toast />
    </AppContext.Provider>,
    overlayRoot,
  );

  // Mount Navbar trigger
  void BahaPageAdapter.waitForElement('a[href="index.php"]').then((indexLink) => {
    const nav = indexLink?.closest('ul');
    if (!nav || document.getElementById('al-trigger')) {
      return;
    }
    const li = document.createElement('li');
    li.className = 'al-nav-item';
    nav.appendChild(li);
    render(
      <AppContext.Provider value={container}>
        <NavbarTrigger />
      </AppContext.Provider>,
      li,
    );
    container.sync.updateNavStatus();
  });

  // Mount InlineInfo container
  void BahaPageAdapter.waitForElement(CONSTANTS.SELECTORS.BAHA.PAGE.inlineContainer).then(
    (anchor) => {
      if (!anchor || document.getElementById('al-inline-root')) {
        return;
      }
      const inlineRoot = document.createElement('div');
      inlineRoot.id = 'al-inline-root';
      anchor.appendChild(inlineRoot);
      render(
        <AppContext.Provider value={container}>
          <InlineInfo />
        </AppContext.Provider>,
        inlineRoot,
      );
    },
  );

  container.monitor.start();
}

void bootstrap();
