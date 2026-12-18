import { signal, type Signal } from '@preact/signals';

export type TabName = 'home' | 'info' | 'series' | 'settings';

export class UiStore {
  readonly isModalOpen: Signal<boolean> = signal(false);
  readonly activeTab: Signal<TabName> = signal('home');
  readonly toastMessage: Signal<string | null> = signal(null);
  readonly isDarkMode: Signal<boolean> = signal(false);

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  openModal(tab?: TabName): void {
    if (tab) {
      this.activeTab.value = tab;
    }
    this.isModalOpen.value = true;
  }

  closeModal(): void {
    this.isModalOpen.value = false;
  }

  setTab(tab: TabName): void {
    this.activeTab.value = tab;
  }

  showToast(message: string, durationMs = 2500): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastMessage.value = message;
    this.toastTimer = setTimeout(() => {
      this.toastMessage.value = null;
      this.toastTimer = null;
    }, durationMs);
  }
}
