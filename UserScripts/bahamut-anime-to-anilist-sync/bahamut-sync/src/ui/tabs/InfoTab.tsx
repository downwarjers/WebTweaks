import { useEffect, useState } from 'preact/hooks';
import type { ShowCreditsResult } from '../../schemas/bahamut';
import { useApp } from '../../services/appContext';
import { CreditsSection } from '../components/CreditsSection';

export function InfoTab() {
  const { session, credits } = useApp();
  const activeRule = session.activeRule.value;
  const [data, setData] = useState<ShowCreditsResult | null>(session.cachedCreditsData.value);
  const [loading, setLoading] = useState(!session.cachedCreditsData.value);

  const loadCredits = async (): Promise<void> => {
    setLoading(true);
    const res = await credits.getShowCreditsForActiveRule();
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    if (!activeRule) {
      setData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    void credits.getShowCreditsForActiveRule().then((res) => {
      if (!cancelled) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeRule?.aniId, credits]);

  if (!activeRule) {
    return (
      <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
        請先在主頁綁定作品
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
        讀取聲優與主題曲情報中...
      </div>
    );
  }

  if (!data) {
    return (
      <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
        無法載入情報
      </div>
    );
  }

  return (
    <CreditsSection
      data={data}
      onRetrySyoboi={() => {
        session.cachedCreditsData.value = null;
        void loadCredits();
      }}
    />
  );
}
