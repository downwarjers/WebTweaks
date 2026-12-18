import { useEffect, useState } from 'preact/hooks';
import { CONSTANTS } from '../../config/constants';
import { formatDate } from '../../domain/date';
import { decodeHTML } from '../../domain/sanitize';
import { BahaPageAdapter } from '../../infra/dom/bahaPageAdapter';
import type { AniListMedia, AniListWatchStatus } from '../../schemas/anilist';
import { useApp } from '../../services/appContext';

function ErrorCard({ message, isMaintenance }: { message: string; isMaintenance: boolean }) {
  return (
    <div class="al-p-4">
      <div class="al-card" style={{ borderColor: 'var(--al-danger)' }}>
        <div class="al-text-danger al-font-bold al-mb-1">❌ 無法載入資訊</div>
        <div class="al-text-sm al-text-sub al-mb-2">{message}</div>
        {isMaintenance && (
          <a
            href="https://discord.com/invite/anilist"
            target="_blank"
            rel="noopener noreferrer"
            class="al-btn al-btn-primary al-btn-sm"
          >
            前往 AniList Discord ↗
          </a>
        )}
      </div>
    </div>
  );
}

export function HomeTab() {
  const { session, settings, ui, anilist, repo, credits, binding, sync, monitor } = useApp();
  const activeRule = session.activeRule.value ?? session.rules.value[0] ?? null;
  const isMaintenance = session.isMaintenance.value;

  if (!activeRule) {
    return <HomeUnbound />;
  }

  return <HomeBound rule={activeRule} isMaintenance={isMaintenance} />;

  function HomeBound({
    rule,
    isMaintenance: maint,
  }: {
    rule: NonNullable<typeof activeRule>;
    isMaintenance: boolean;
  }) {
    const [mediaInfo, setMediaInfo] = useState<AniListMedia | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editId, setEditId] = useState(String(rule.aniId));
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const loadData = async (): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        const info = await credits.getMediaData(rule.aniId);
        session.userStatus.value = info.mediaListEntry ?? null;
        setMediaInfo(info);
        sync.updateNavStatus();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      setEditId(String(rule.aniId));
      void loadData();
    }, [rule.aniId]);

    if (loading) {
      return (
        <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
          讀取中...
        </div>
      );
    }
    if (error || !mediaInfo) {
      return <ErrorCard message={error ?? '未知錯誤'} isMaintenance={maint} />;
    }

    const statusData = mediaInfo.mediaListEntry;
    const currentStatus = statusData?.status ?? 'NOT_IN_LIST';
    const res = session.mappingResolution.value;
    const mappingSource =
      res && 'source' in res ? res.source : (repo.getEntry(rule.aniId)?.source ?? null);
    const skipInfo = res?.status === 'SKIPPED' ? res.skipInfo : null;
    const isSkipCandidate = res?.status === 'UNMAPPED_SKIP_CANDIDATE';
    const urlSn = session.currentUrlSn.value;
    const currentSn = urlSn ? parseInt(urlSn, 10) : null;
    const isUnknownEp =
      BahaPageAdapter.getRawCurrentEpisode(session.pageEpisodes.value) === null;

    const handleStatusChange = async (newStatus: string): Promise<void> => {
      if (newStatus === 'NOT_IN_LIST') return;
      setUpdatingStatus(true);
      try {
        const updated = await anilist.updateUserStatus(
          rule.aniId,
          newStatus as AniListWatchStatus,
        );
        session.updateLocalStatus(rule.aniId, updated);
        setMediaInfo((prev) => (prev ? { ...prev, mediaListEntry: updated } : prev));
        ui.showToast('✅ 狀態已更新');
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        ui.showToast(`❌ 更新失敗: ${msg}`);
      } finally {
        setUpdatingStatus(false);
      }
    };

    const handleSaveId = (): void => {
      const nid = parseInt(editId, 10);
      if (nid) {
        void binding.bindSeries(nid, '手動更新');
      }
    };

    const handleToggleSkip = async (): Promise<void> => {
      if (!currentSn) return;
      const targetAniId = res && 'aniListId' in res ? res.aniListId : rule.aniId;
      const epItem = session.pageEpisodes.value.find((e) => e.sn === currentSn);
      const skipPayload = epItem
        ? {
            bahaEp: epItem.label,
            type: epItem.isDecimal ? 'SPECIAL' : 'OTHER',
            ...(epItem.numericEp !== null ? { displayEp: epItem.numericEp } : {}),
            note: '使用者手動標記略過',
          }
        : undefined;

      const isNowSkipped = repo.toggleSkip(targetAniId, currentSn, skipPayload);
      ui.showToast(isNowSkipped ? '⏭️ 已標記 Skip' : '✅ 已取消 Skip');
      await monitor.loadEpisodeData();
    };

    const handleUnbind = (): void => {
      if (!confirm('確定要解除此作品的所有綁定嗎？')) return;
      const bahaSn = session.bahaSn.value;
      if (bahaSn) {
        const bahaId = Number(bahaSn);
        if (Number.isFinite(bahaId)) {
          repo.removeByBahaId(bahaId);
        }
        settings.setShowAllSeries(false);
      }
      session.cachedCreditsData.value = null;
      location.reload();
    };

    const handleRefresh = (): void => {
      session.cachedMediaInfo.value = null;
      session.cachedCreditsData.value = null;
      void loadData();
    };

    const mediaStatusText =
      (mediaInfo.status ? CONSTANTS.MEDIA_STATUS[mediaInfo.status] : '') ||
      mediaInfo.status ||
      '未知';
    const romajiTitle = mediaInfo.title.romaji || '';
    const syoboiTid = mediaInfo.syoboiTid ?? rule.syoboiTid;

    return (
      <div class="al-p-4 al-flex al-flex-col al-gap-3">
        {skipInfo ? (
          <div class="al-notice-warn">
            ⚠️ 本集{skipInfo.bahaEp ? ` [${skipInfo.bahaEp}]` : ''} 已標記為略過同步 ({skipInfo.type})
            {skipInfo.note ? `（${skipInfo.note}）` : ''}，<b>已暫停自動同步</b>。
          </div>
        ) : (
          (isUnknownEp || isSkipCandidate) && (
            <div class="al-notice-warn">
              ⚠️ 當前集數無法判定 (如小數點集數或特別篇)，<b>已暫停自動同步</b>
              ，但您仍可手動管理狀態或標記 Skip。
            </div>
          )
        )}

        <div class="al-flex al-justify-between al-items-center">
          <div class="al-flex al-items-center al-gap-2">
            <span class="al-text-sub al-font-bold al-text-xs">目前綁定作品</span>
            {mappingSource && (
              <span
                class={`al-tag ${
                  mappingSource === 'remote'
                    ? 'info'
                    : mappingSource === 'merged'
                      ? 'warn'
                      : 'success'
                }`}
              >
                {mappingSource === 'remote'
                  ? '遠端對照表'
                  : mappingSource === 'merged'
                    ? '本地覆寫'
                    : '本地紀錄'}
              </span>
            )}
          </div>
          <div class="al-flex al-items-center al-gap-2">
            {currentSn && (
              <button
                id="btn-toggle-skip"
                class={`al-btn al-btn-sm ${skipInfo ? 'al-btn-warn' : 'al-btn-outline'}`}
                onClick={() => void handleToggleSkip()}
              >
                {skipInfo ? '取消 Skip' : '標記 Skip'}
              </button>
            )}
            <button
              id="btn-refresh-data"
              class="al-btn al-btn-outline al-btn-sm"
              onClick={handleRefresh}
            >
              🔄 刷新
            </button>
          </div>
        </div>

        <div class="al-card al-flex al-gap-4">
          {mediaInfo.coverImage?.medium && (
            <a
              href={`${CONSTANTS.URLS.ANILIST_MEDIA}${rule.aniId}`}
              target="_blank"
              rel="noopener noreferrer"
              class="al-shrink-0"
            >
              <img src={mediaInfo.coverImage.medium} class="al-cover al-cover-lg" />
            </a>
          )}
          <div class="al-flex-1 al-flex al-flex-col al-justify-between" style={{ overflow: 'hidden' }}>
            <div>
              <a
                href={`${CONSTANTS.URLS.ANILIST_MEDIA}${rule.aniId}`}
                target="_blank"
                rel="noopener noreferrer"
                class="al-link al-font-bold al-text-lg"
                style={{ display: 'block' }}
              >
                {decodeHTML(mediaInfo.title.native || mediaInfo.title.romaji || rule.title)} ↗
              </a>
              {romajiTitle && (
                <div
                  class="al-text-sub al-text-xs al-mt-1"
                  style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {decodeHTML(romajiTitle)}
                </div>
              )}
              <div class="al-meta-grid">
                <div class="al-meta-item">
                  <span class="al-meta-label">AniList ID：</span>
                  <span class="al-meta-val">{rule.aniId}</span>
                </div>
                <div class="al-meta-item">
                  <span class="al-meta-label">開播日：</span>
                  <span class="al-meta-val">{formatDate(mediaInfo.startDate)}</span>
                </div>
                <div class="al-meta-item">
                  <span class="al-meta-label">放送狀態：</span>
                  <span class="al-meta-val">{mediaStatusText}</span>
                </div>
                <div class="al-meta-item">
                  <span class="al-meta-label">播映方式：</span>
                  <span class="al-meta-val">
                    {mediaInfo.format || '未知'} ({mediaInfo.episodes ?? '?'} 集)
                  </span>
                </div>
              </div>
            </div>

            <div class="al-mt-2 al-pt-2" style={{ borderTop: '1px dashed var(--al-border)' }}>
              <div class="al-flex al-items-center al-justify-between al-flex-wrap al-gap-2 al-text-sm">
                <span class="al-text-success">
                  AniList 進度：{statusData?.progress ?? 0} / {mediaInfo.episodes ?? '?'}
                </span>
                {(mediaInfo.idMal || syoboiTid) && (
                  <div class="al-flex al-items-center al-gap-2 al-text-xs">
                    <span class="al-text-sub">外部連結：</span>
                    {mediaInfo.idMal && (
                      <a
                        href={`${CONSTANTS.URLS.MAL_MEDIA}${mediaInfo.idMal}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="al-link"
                      >
                        MyAnimeList
                      </a>
                    )}
                    {mediaInfo.idMal && syoboiTid && (
                      <span class="al-text-sub" style={{ opacity: 0.4 }}>
                        |
                      </span>
                    )}
                    {syoboiTid && (
                      <a
                        href={`${CONSTANTS.URLS.SYOBOI_TID}${syoboiTid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="al-link"
                      >
                        しょぼいカレンダー
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div class="al-card-elevated al-flex al-flex-col al-gap-3">
          <div>
            <label class="al-text-sub al-font-bold al-text-xs al-mb-1" style={{ display: 'block' }}>
              切換狀態
            </label>
            <select
              id="home-status"
              class="al-input"
              value={currentStatus}
              disabled={updatingStatus}
              onChange={(e) => void handleStatusChange((e.target as HTMLSelectElement).value)}
            >
              {currentStatus === 'NOT_IN_LIST' && (
                <option value="NOT_IN_LIST">尚未加入清單 (Not in List)</option>
              )}
              {Object.values(CONSTANTS.ANI_STATUS).map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label} ({s.anilist_label})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label class="al-text-sub al-font-bold al-text-xs al-mb-1" style={{ display: 'block' }}>
              手動修改 ID
            </label>
            <div class="al-flex al-gap-2">
              <input
                id="home-edit-id"
                type="number"
                class="al-input"
                value={editId}
                onInput={(e) => setEditId((e.target as HTMLInputElement).value)}
              />
              <button id="home-save-id" class="al-btn al-btn-outline" onClick={handleSaveId}>
                更新
              </button>
            </div>
          </div>
        </div>

        <button id="btn-unbind" class="al-btn al-btn-danger al-btn-block" onClick={handleUnbind}>
          解除所有綁定
        </button>
      </div>
    );
  }

  function HomeUnbound() {
    const bahaData = session.bahaData.value;
    const candidate = session.candidate.value;
    const initialSearch = bahaData?.nameJp || '';
    const [query, setQuery] = useState(initialSearch);
    const [results, setResults] = useState<AniListMedia[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);

    const doSearch = async (term: string): Promise<void> => {
      if (!term.trim()) return;
      setSearching(true);
      setSearchError(null);
      setHasSearched(true);
      try {
        const res = await anilist.search(term.trim());
        setResults(res.data.Page.media || []);
      } catch (e) {
        setSearchError(e instanceof Error ? e.message : String(e));
      } finally {
        setSearching(false);
      }
    };

    useEffect(() => {
      if (initialSearch) {
        void doSearch(initialSearch);
      }
    }, [initialSearch]);

    return (
      <div class="al-p-4 al-flex al-flex-col al-gap-3">
        {candidate && (
          <div class="al-card al-card-suggest">
            <div class="al-font-bold al-text-warn al-text-xs al-mb-2">💡 建議匹配</div>
            <div class="al-flex al-gap-3 al-items-center">
              {candidate.coverImage?.medium && (
                <a
                  href={`${CONSTANTS.URLS.ANILIST_MEDIA}${candidate.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="al-shrink-0"
                >
                  <img src={candidate.coverImage.medium} class="al-cover al-cover-md" />
                </a>
              )}
              <div class="al-flex-1" style={{ overflow: 'hidden' }}>
                <a
                  href={`${CONSTANTS.URLS.ANILIST_MEDIA}${candidate.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="al-link al-font-bold al-text-base"
                >
                  {decodeHTML(candidate.title.native || candidate.title.romaji || '')}
                </a>
                {candidate.title.romaji && (
                  <div
                    class="al-text-sub al-text-xs"
                    style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {decodeHTML(candidate.title.romaji)}
                  </div>
                )}
                <div class="al-text-sub al-text-xs al-mt-1">
                  {formatDate(candidate.startDate)} · {candidate.format || '未知'} ·{' '}
                  {candidate.episodes ?? '?'} 集
                </div>
              </div>
              <button
                id="btn-quick"
                class="al-btn al-btn-primary al-btn-sm"
                onClick={() =>
                  void binding.bindSeries(
                    candidate.id,
                    candidate.title.native || candidate.title.romaji || '',
                  )
                }
              >
                綁定
              </button>
            </div>
          </div>
        )}

        <div class="al-flex al-gap-2">
          <input
            id="search-in"
            type="text"
            class="al-input al-flex-1"
            placeholder="搜尋作品..."
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') void doSearch(query);
            }}
          />
          <button
            id="btn-search"
            class="al-btn al-btn-primary"
            onClick={() => void doSearch(query)}
          >
            搜尋
          </button>
        </div>

        <div id="search-res">
          {searching ? (
            <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
              搜尋中...
            </div>
          ) : searchError ? (
            <ErrorCard message={searchError} isMaintenance={isMaintenance} />
          ) : hasSearched && results.length === 0 ? (
            <div class="al-p-4 al-text-sub" style={{ textAlign: 'center' }}>
              找不到結果
            </div>
          ) : (
            results.length > 0 && (
              <div class="al-card-elevated al-flex al-flex-col" style={{ padding: '4px 12px' }}>
                {results.map((m, idx) => (
                  <div
                    key={m.id}
                    class="al-flex al-gap-3 al-items-center al-pt-2 al-pb-2"
                    style={
                      idx < results.length - 1
                        ? { borderBottom: '1px solid var(--al-border)' }
                        : undefined
                    }
                  >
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
                    <div class="al-flex-1" style={{ overflow: 'hidden' }}>
                      <a
                        href={`${CONSTANTS.URLS.ANILIST_MEDIA}${m.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="al-link al-font-bold al-text-sm"
                      >
                        {decodeHTML(m.title.native || m.title.romaji || '')}
                      </a>
                      {m.title.romaji && (
                        <div
                          class="al-text-sub al-text-xs"
                          style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {decodeHTML(m.title.romaji)}
                        </div>
                      )}
                      <div class="al-text-sub al-text-xs">
                        {formatDate(m.startDate)} |{' '}
                        {(m.status ? CONSTANTS.MEDIA_STATUS[m.status] : '') || m.status || '未知'} |{' '}
                        {m.format || '未知'} | {m.episodes ?? '?'}集
                      </div>
                    </div>
                    <button
                      class="al-btn al-btn-primary al-btn-sm bind-it"
                      onClick={() =>
                        void binding.bindSeries(m.id, m.title.native || m.title.romaji || '')
                      }
                    >
                      綁定
                    </button>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    );
  }
}
