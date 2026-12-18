import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { AniListClient } from '../infra/api/anilistClient';
import type { MappingRepository } from '../infra/storage/mappingRepository';
import type { SessionStore } from '../stores/sessionStore';
import type { SettingsStore } from '../stores/settingsStore';
import type { UiStore } from '../stores/uiStore';
import type { BindingService } from './bindingService';
import type { CreditsService } from './creditsService';
import type { SyncService } from './syncService';
import type { VideoMonitorService } from './videoMonitorService';

export interface AppContainer {
  session: SessionStore;
  settings: SettingsStore;
  ui: UiStore;
  anilist: AniListClient;
  repo: MappingRepository;
  credits: CreditsService;
  sync: SyncService;
  binding: BindingService;
  monitor: VideoMonitorService;
}

export const AppContext = createContext<AppContainer | null>(null);

export function useApp(): AppContainer {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppContext.Provider');
  }
  return ctx;
}
