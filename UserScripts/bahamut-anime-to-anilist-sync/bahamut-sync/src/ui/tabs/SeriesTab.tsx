import { useEffect, useMemo, useState } from 'preact/hooks';
import { CONSTANTS } from '../../config/constants';
import { formatDate } from '../../domain/date';
import { getMaxEpisode, getMinEpisode } from '../../domain/episodeParser';
import { decodeHTML } from '../../domain/sanitize';
import { buildEntriesFromChain } from '../../domain/seriesBuilder';
import { calculateSeriesOffsets, type SeriesChainItem } from '../../domain/seriesLogic';
import { BahaPageAdapter } from '../../infra/dom/bahaPageAdapter';
import { useApp } from '../../services/appContext';

export function SeriesTab() {
  const { session, settings, ui, anilist, repo } = useApp();
  const activeRules = session.rules.value;
  const baseRule =
    (session.activeRule.value && activeRules.find((r) => r.aniId === session.activeRule.value?.aniId)
      ? session.activeRule.value
      : activeRules[0]) ?? null;

  const searchId = baseRule?.aniId ?? null;
  const showAllSeries = settings.showAllSeries.value;

  const [chain, setChain] = useState<SeriesChainItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rowInputs, setRowInputs] = useState<Record<number, string>>({});
  const [rowActive, setRowActive] = useState<Record<number, boolean>>({});

  const pageTitle = typeof document !== 'undefined' ? document.title : '';
  const pageMin = useMemo(
    () => getMinEpisode(session.pageEpisodes.value, pageTitle),
    [session.pageEpisodes.value, pageTitle],
  );
  const pageMax = useMemo(
    () => getMaxEpisode(session.pageEpisodes.value, pageTitle),
    [session.pageEpisodes.value, pageTitle],
  );

  const loadChain = async (forceRefresh = false): Promise<void> => {
    if (!searchId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      let rawChain: SeriesChainItem[];
      if (
        !forceRefresh &&
        session.cachedSeriesChain.value &&
        session.cachedSeriesBaseId.value === searchId
      ) {
        rawChain = session.cachedSeriesChain.value.map((m) => ({ ...m }));
      } else {
        rawChain = (await anilist.getSequelChain(searchId)).map((m) => ({ ...m }));
        session.cachedSeriesChain.value = rawChain;
        session.cachedSeriesBaseId.value = searchId;
      }

      const initialActive: Record<number, boolean> = {};
      const initialInputs: Record<number, string> = {};
      for (const r of activeRules) {
        initialActive[r.aniId] = true;
        initialInputs[r.aniId] = String(r.bahaStart);
      }
      setRowActive(initialActive);
      setRowInputs(initialInputs);
      setChain(rawChain);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadChain(false);
  }, [searchId]);

  const anchorStart = baseRule ? baseRule.bahaStart : (pageMin ?? 1);

  const computedChain = useMemo(() => {
    if (!searchId || chain.length === 0) return [];
    const cloned: SeriesChainItem[] = chain.map((m) => ({ ...m }));
    const uiState: Record<number, number | null> = {};
    for (const m of cloned) {
      if (rowActive[m.id]) {
        const parsed = parseInt(rowInputs[m.id] ?? '', 10);
        uiState[m.id] = Number.isNaN(parsed) ? null : parsed;
      }
    }
    calculateSeriesOffsets(cloned, searchId, anchorStart, uiState);
    return cloned;
  }, [chain, searchId, anchorStart, rowActive, rowInputs]);

  if (!baseRule && activeRules.length === 0) {
    return (
      <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
        請先在主頁綁定作品
      </div>
    );
  }

  if (loading) {
    return (
      <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
        讀取系列資訊中...
      </div>
    );
  }

  if (error) {
    return (
      <div class="al-p-4">
        <div class="al-card" style={{ borderColor: 'var(--al-danger)' }}>
          <div class="al-text-danger al-font-bold al-mb-1">❌ 無法載入系列資訊</div>
          <div class="al-text-sm al-text-sub">{error}</div>
        </div>
      </div>
    );
  }

  const rootMedia = computedChain.find((x) => x.id === searchId);
  const rootFormat = rootMedia?.format ?? null;

  const isItemFilterable = (m: SeriesChainItem): boolean => {
    const isActive = activeRules.some((r) => r.aniId === m.id);
    if (isActive || !rootFormat) return false;
    if (['OVA', 'SPECIAL'].includes(rootFormat)) {
      return !['OVA', 'SPECIAL'].includes(m.format ?? '');
    }
    if (rootFormat === 'MOVIE') {
      return m.format !== 'MOVIE';
    }
    return m.format === 'MOVIE';
  };

  const hasFilterableItems = computedChain.some(isItemFilterable);

  const visibleChain = computedChain.filter((m) => {
    const isActive = activeRules.some((r) => r.aniId === m.id);
    if (showAllSeries || isActive || !rootFormat) return true;
    return !isItemFilterable(m);
  });

  const toggleRow = (id: number, suggested?: number): void => {
    const currentlyActive = Boolean(rowActive[id]);
    if (currentlyActive) {
      setRowActive((prev) => ({ ...prev, [id]: false }));
      setRowInputs((prev) => ({ ...prev, [id]: '' }));
    } else {
      setRowActive((prev) => ({ ...prev, [id]: true }));
      if (suggested !== undefined && Number.isFinite(suggested)) {
        const clamped = Math.max(1, Math.round(suggested));
        setRowInputs((prev) => ({ ...prev, [id]: String(clamped) }));
      }
    }
  };

  const handleInput = (id: number, raw: string): void => {
    let val = raw;
    if (val !== '' && Number(val) < 0) {
      val = '0';
    }
    setRowInputs((prev) => ({ ...prev, [id]: val }));
    setRowActive((prev) => ({ ...prev, [id]: Boolean(val) }));
  };

  const handleSave = (): void => {
    if (!searchId) return;
    const uiState: Record<number, number> = {};
    for (const m of computedChain) {
      const val = parseInt(rowInputs[m.id] ?? '', 10);
      if (rowActive[m.id] && !Number.isNaN(val)) {
        uiState[m.id] = val;
      }
    }

    if (Object.keys(uiState).length === 0) {
      ui.showToast('❌ 至少需要設定一個起始集數');
      return;
    }

    const bahaSn = session.bahaSn.value;
    const bahaId = bahaSn ? Number(bahaSn) : NaN;
    if (!Number.isFinite(bahaId)) {
      ui.showToast('❌ 無法取得巴哈作品 ID');
      return;
    }

    const workingChain = computedChain.map((m) => ({ ...m }));
    calculateSeriesOffsets(workingChain, searchId, anchorStart, uiState);

    const pageEpisodes =
      session.pageEpisodes.value.length > 0
        ? session.pageEpisodes.value
        : BahaPageAdapter.getEpisodeList();
    const urlSn = session.currentUrlSn.value;
    const currentSn = urlSn ? parseInt(urlSn, 10) : null;

    const entries = buildEntriesFromChain({
      chain: workingChain,
      bahaId,
      pageEpisodes,
      currentSn: currentSn && Number.isFinite(currentSn) ? currentSn : null,
      existingDb: repo.getLocalDb(),
      uiState,
      replaceEpisodes: true,
    });

    repo.replaceEntriesForBahaId(bahaId, entries);
    ui.showToast('✅ 系列設定已儲存，重新整理中...');
    ui.closeModal();
    setTimeout(() => {
      location.reload();
    }, 500);
  };

  return (
    <div class="al-p-4 al-flex al-flex-col al-gap-3">
      <div class="al-flex al-justify-between al-items-center al-flex-wrap al-gap-2">
        <span class="al-font-bold al-text-sub al-text-sm">
          系列作設定 (本頁範圍: {pageMin ?? '?'}~{pageMax ?? '?'})
        </span>
        <div class="al-flex al-items-center al-gap-3">
          {hasFilterableItems && (
            <label
              class="al-text-xs al-text-sub al-flex al-items-center al-gap-1"
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              <input
                type="checkbox"
                checked={showAllSeries}
                onChange={(e) => settings.setShowAllSeries((e.target as HTMLInputElement).checked)}
              />
              🗂️ 顯示全部系列作
            </label>
          )}
          <button
            id="btn-refresh-series"
            class="al-btn al-btn-outline al-btn-sm"
            title="強制重新抓取"
            onClick={() => {
              session.cachedSeriesChain.value = null;
              void loadChain(true);
            }}
          >
            🔄 刷新
          </button>
        </div>
      </div>

      <div class="al-table-wrap">
        <table class="al-table">
          <thead>
            <tr>
              <th style={{ width: '74px' }}>狀態</th>
              <th>作品名稱</th>
              <th style={{ width: '56px' }}>總集</th>
              <th style={{ width: '88px' }}>巴哈起始</th>
              <th style={{ width: '76px' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {visibleChain.map((m) => {
              const isActive = Boolean(rowActive[m.id]);
              const calcStart = m.calculatedStart;
              let isOut = true;
              if (calcStart !== undefined && Number.isFinite(calcStart)) {
                if (pageMin !== null && pageMax !== null) {
                  const mEnd = m.episodes ? calcStart + m.episodes - 1 : 999999;
                  isOut = calcStart > pageMax || mEnd < pageMin;
                } else {
                  isOut = m.id !== searchId;
                }
              }
              const isSuggestion = !isActive && !isOut;
              const storedEntry = repo.getEntry(m.id)?.entry;
              const mappedCount = storedEntry?.sources.baha?.episodes
                ? Object.keys(storedEntry.sources.baha.episodes).length
                : 0;
              const placeholder =
                calcStart === undefined || calcStart === Infinity ? '?' : String(calcStart);
              const titleText = decodeHTML(m.title.native || m.title.romaji || String(m.id));
              const mediaStatus =
                (m.status ? CONSTANTS.MEDIA_STATUS[m.status] : '') || m.status || '未知';

              let tagClass = 'default';
              let tagLabel = '未使用';
              let btnClass = 'al-btn-outline';
              let btnLabel = '啟用';

              if (isActive) {
                tagClass = 'success';
                tagLabel = '使用中';
                btnClass = 'al-btn-danger';
                btnLabel = '取消';
              } else if (isSuggestion) {
                tagClass = 'warn';
                tagLabel = '建議';
                btnClass = 'al-btn-primary';
                btnLabel = '套用';
              } else if (isOut) {
                tagClass = 'error';
                tagLabel = '非本頁';
              }

              return (
                <tr
                  key={m.id}
                  class={`series-row ${isActive ? 'al-row-active' : isSuggestion ? 'al-row-suggest' : ''}`}
                >
                  <td style={{ textAlign: 'center' }}>
                    <span class={`al-tag ${tagClass}`}>{tagLabel}</span>
                  </td>
                  <td>
                    <div class="al-flex al-gap-2 al-items-center">
                      {m.coverImage?.medium && (
                        <a
                          href={`${CONSTANTS.URLS.ANILIST_MEDIA}${m.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="al-shrink-0"
                        >
                          <img src={m.coverImage.medium} class="al-cover al-cover-sm" />
                        </a>
                      )}
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <a
                          href={`${CONSTANTS.URLS.ANILIST_MEDIA}${m.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="al-link al-text-sm al-font-bold"
                          style={{
                            display: 'block',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {titleText}
                        </a>
                        <div class="al-text-sub al-text-xs">
                          {formatDate(m.startDate)} · {mediaStatus} · {m.format || '未知'}
                          {mappedCount > 0 && (
                            <span class="al-text-success al-ml-1">(已對照 {mappedCount} 集)</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--al-text-sub)' }}>
                    {m.episodes ?? '?'}
                  </td>
                  <td>
                    <input
                      type="number"
                      class="al-input inp-start"
                      value={rowInputs[m.id] ?? (isSuggestion && calcStart ? String(calcStart) : '')}
                      placeholder={placeholder}
                      onInput={(e) => handleInput(m.id, (e.target as HTMLInputElement).value)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      class={`al-btn btn-toggle al-btn-sm ${btnClass}`}
                      onClick={() => toggleRow(m.id, calcStart)}
                    >
                      {btnLabel}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button id="save-series" class="al-btn al-btn-success al-btn-block" onClick={handleSave}>
        儲存系列設定
      </button>
    </div>
  );
}
