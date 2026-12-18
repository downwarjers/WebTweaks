import { CONSTANTS } from '../../config/constants';
import { useApp } from '../../services/appContext';
import type { TabName } from '../../stores/uiStore';
import { HomeTab } from '../tabs/HomeTab';
import { InfoTab } from '../tabs/InfoTab';
import { SeriesTab } from '../tabs/SeriesTab';
import { SettingsTab } from '../tabs/SettingsTab';

export function Modal() {
  const { session, ui } = useApp();
  const isOpen = ui.isModalOpen.value;
  const activeTab = ui.activeTab.value;
  const isDark = ui.isDarkMode.value;
  const hasRules = session.rules.value.length > 0;
  const isVideo =
    typeof location !== 'undefined' && location.href.includes(CONSTANTS.URLS.VIDEO_PAGE);

  if (!isOpen) {
    return null;
  }

  const tabs: Array<{ id: TabName; label: string; disabled: boolean }> = [
    { id: 'home', label: '主頁 / 狀態', disabled: !isVideo },
    { id: 'info', label: '聲優 / 主題曲', disabled: !isVideo || !hasRules },
    { id: 'series', label: '系列設定', disabled: !isVideo || !hasRules },
    { id: 'settings', label: '設定', disabled: false },
  ];

  return (
    <div
      id="al-modal"
      class="al-modal-overlay"
      onClick={(e) => {
        if ((e.target as HTMLElement | null)?.id === 'al-modal') {
          ui.closeModal();
        }
      }}
    >
      <div class={`al-modal-content ${isDark ? 'al-theme-dark' : ''}`}>
        <div class="al-modal-header">
          <strong style={{ fontSize: '15px' }}>AniList 同步設定</strong>
          <button class="al-close-btn" title="關閉" onClick={() => ui.closeModal()}>
            &times;
          </button>
        </div>

        <div class="al-tabs-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              class={`al-tab-item ${activeTab === tab.id ? 'active' : ''}`}
              disabled={tab.disabled}
              onClick={() => ui.setTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div class="al-modal-body">
          <div class="al-tab-pane">
            {activeTab === 'home' && <HomeTab />}
            {activeTab === 'info' && <InfoTab />}
            {activeTab === 'series' && <SeriesTab />}
            {activeTab === 'settings' && <SettingsTab />}
          </div>
        </div>
      </div>
    </div>
  );
}
