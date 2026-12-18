import { useEffect, useState } from 'preact/hooks';
import type { ShowCreditsResult } from '../../schemas/bahamut';
import { useApp } from '../../services/appContext';
import { CreditsSection } from './CreditsSection';

export function InlineInfo() {
  const { session, settings, ui, credits } = useApp();
  const showInline = settings.syncSettings.value.showInlineInfo;
  const activeRule = session.activeRule.value;
  const cachedCredits = session.cachedCreditsData.value;
  const isDark = ui.isDarkMode.value;
  const [loading, setLoading] = useState(false);
  const [localData, setLocalData] = useState<ShowCreditsResult | null>(cachedCredits);

  useEffect(() => {
    setLocalData(cachedCredits);
  }, [cachedCredits]);

  const fetchCredits = async (): Promise<void> => {
    setLoading(true);
    const res = await credits.getShowCreditsForActiveRule();
    setLocalData(res);
    setLoading(false);
  };

  useEffect(() => {
    if (!showInline || !activeRule) {
      setLocalData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void credits.getShowCreditsForActiveRule().then((res) => {
      if (!cancelled) {
        setLocalData(res);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [showInline, activeRule?.aniId, credits]);

  if (!showInline || !activeRule) {
    return null;
  }

  return (
    <div id="al-inline-info" class={`al-mt-3 ${isDark ? 'al-theme-dark' : ''}`}>
      {loading && !localData ? (
        <div class="al-inline-card al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
          讀取資訊中...
        </div>
      ) : localData ? (
        <CreditsSection
          data={localData}
          isInline
          onRetrySyoboi={() => {
            session.cachedCreditsData.value = null;
            void fetchCredits();
          }}
        />
      ) : (
        <div class="al-inline-card al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
          無法載入情報
        </div>
      )}
    </div>
  );
}
