import type { SettingsStore } from '../stores/settingsStore';
import type { UiStore } from '../stores/uiStore';
import { Log } from '../utils/logger';

export function setupOAuthListener(settings: SettingsStore, ui: UiStore): () => void {
  const handler = (event: MessageEvent): void => {
    const data = event.data as { type?: string; token?: string } | null;
    if (data && data.type === 'ANILIST_AUTH_TOKEN' && data.token) {
      settings.setToken(data.token);
      ui.showToast('🎉 授權成功！正在重新整理...');
      Log.info('Token received via OAuth');
      setTimeout(() => {
        location.reload();
      }, 1000);
    }
  };

  window.addEventListener('message', handler, false);
  return () => {
    window.removeEventListener('message', handler, false);
  };
}
