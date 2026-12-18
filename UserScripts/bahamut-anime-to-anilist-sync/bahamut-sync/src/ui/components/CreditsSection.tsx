import { getSourceName } from '../../domain/sanitize';
import type { ShowCreditsResult } from '../../schemas/bahamut';

interface CreditsSectionProps {
  data: ShowCreditsResult;
  isInline?: boolean;
  onRetrySyoboi?: () => void;
}

export function CreditsSection({
  data,
  isInline = false,
  onRetrySyoboi,
}: CreditsSectionProps) {
  const { creditsData, wikiMap, syoboiChallenge } = data;
  const castList = creditsData.cast || [];
  const songList = creditsData.song || [];
  const sources = creditsData.sources || [];

  const layoutClass = isInline ? 'al-info-split-layout' : 'al-flex al-flex-col al-gap-3';

  return (
    <div id="al-syoboi-info-container" class={isInline ? 'al-inline-card' : 'al-p-4'}>
      {syoboiChallenge?.blocked && (
        <div class="al-notice-warn al-mb-3 al-flex al-items-center al-justify-between al-gap-2 al-flex-wrap">
          <span>
            ⚠️ Syoboi 觸發 Cloudflare 人機驗證，目前暫時顯示備援資料（驗證完成後切回本頁將自動更新）。
          </span>
          <div class="al-flex al-gap-2 al-shrink-0">
            <a
              href={syoboiChallenge.url}
              target="_blank"
              rel="noopener noreferrer"
              class="al-btn al-btn-outline al-btn-sm"
            >
              前往 Syoboi 完成驗證
            </a>
            {onRetrySyoboi && (
              <button
                type="button"
                id="btn-retry-syoboi"
                class="al-btn al-btn-primary al-btn-sm"
                onClick={onRetrySyoboi}
              >
                🔄 重新讀取 Syoboi
              </button>
            )}
          </div>
        </div>
      )}

      <div class={layoutClass}>
        <div class="al-card">
          <div class="al-info-title">👥 聲優名單 (CV)</div>
          <div class="al-info-scroll">
            {castList.length === 0 ? (
              <div class="al-text-sub al-text-sm">無 CAST 資料</div>
            ) : (
              castList.map((c, idx) => {
                const wikiInfo = wikiMap[c.cv];
                const wikiUrl =
                  wikiInfo?.url ??
                  `https://www.google.com/search?q=${encodeURIComponent(c.cv)}`;
                const wikiLabel = wikiInfo?.label ?? 'Google';
                return (
                  <div key={`${c.char}-${c.cv}-${idx}`} class="al-info-row">
                    <div
                      style={{
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span class="al-font-bold">{c.char}</span>
                      <span class="al-text-sub al-ml-1">CV: {c.cv}</span>
                    </div>
                    <a
                      href={wikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="al-link al-text-xs al-shrink-0"
                    >
                      🔗 {wikiLabel}
                    </a>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div class="al-card">
          <div class="al-info-title">🎵 主題曲 (OP / ED / 插入曲)</div>
          <div class="al-info-scroll">
            {songList.length === 0 ? (
              <div class="al-text-sub al-text-sm">無主題曲資料</div>
            ) : (
              songList.map((s, idx) => {
                const searchQuery = `${s.title} ${s.singer !== '-' ? s.singer : ''}`.trim();
                const encodedQuery = encodeURIComponent(searchQuery);
                return (
                  <div key={`${s.type}-${s.title}-${idx}`} class="al-info-row">
                    <div
                      style={{
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span
                        class={`al-tag al-mr-1 ${
                          s.type === 'OP' ? 'info' : s.type === 'ED' ? 'warn' : 'default'
                        }`}
                      >
                        {s.type}
                      </span>
                      <span class="al-font-bold">「{s.title}」</span>
                      <span class="al-text-sub"> / {s.singer}</span>
                    </div>
                    <div class="al-flex al-gap-2 al-shrink-0">
                      <a
                        href={`https://music.youtube.com/search?q=${encodedQuery}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="al-link al-text-xs"
                      >
                        🎧 YT Music
                      </a>
                      <a
                        href={`https://open.spotify.com/search/${encodedQuery}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="al-link al-text-xs"
                      >
                        🎧 Spotify
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {sources.length > 0 && (
        <div class="al-text-xs al-text-sub al-mt-2" style={{ textAlign: 'right' }}>
          資料來源：
          {sources.map((url, i) => (
            <span key={url}>
              {i > 0 && <span style={{ opacity: 0.4 }}> | </span>}
              <a href={url} target="_blank" rel="noopener noreferrer" class="al-link">
                {getSourceName(url)}
              </a>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
