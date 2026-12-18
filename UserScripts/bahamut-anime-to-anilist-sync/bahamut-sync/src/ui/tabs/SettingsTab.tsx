import { useEffect, useState } from 'preact/hooks';
import { CONSTANTS } from '../../config/constants';
import type { OverrideMode, SyncMode } from '../../schemas/settings';
import { useApp } from '../../services/appContext';
import { Log } from '../../utils/logger';
import { EyeOffIcon, EyeOpenIcon } from '../components/Icons';

function copyToClipboard(text: string): void {
  if (typeof GM_setClipboard === 'function') {
    GM_setClipboard(text);
    return;
  }
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(text);
  }
}

export function SettingsTab() {
  const { session, settings, ui, anilist, repo } = useApp();
  const currentSettings = settings.syncSettings.value;
  const savedToken = settings.token.value;

  const [tokenInput, setTokenInput] = useState(savedToken);
  const [showToken, setShowToken] = useState(false);
  const [clientId, setClientId] = useState('');
  const [syncMode, setSyncMode] = useState<SyncMode>(currentSettings.syncMode);
  const [customSec, setCustomSec] = useState(String(currentSettings.customSec));
  const [customPct, setCustomPct] = useState(String(currentSettings.customPct));
  const [overrideMode, setOverrideMode] = useState<OverrideMode>(currentSettings.overrideMode);
  const [showInlineInfo, setShowInlineInfo] = useState(currentSettings.showInlineInfo);
  const [mappingDbUrl, setMappingDbUrl] = useState(currentSettings.mappingDbUrl);

  const [importJson, setImportJson] = useState('');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [fetchingDb, setFetchingDb] = useState(false);
  const [dbStatus, setDbStatus] = useState(() => repo.getDbStatus());

  const [authState, setAuthState] = useState<{
    status: 'idle' | 'ok' | 'error';
    title: string;
    sub: string;
  }>({
    status: 'idle',
    title: savedToken ? '身分驗證中...' : '尚未授權',
    sub: savedToken ? '正在確認 Token 有效性' : '請點擊按鈕進行 OAuth 授權',
  });

  useEffect(() => {
    if (!savedToken) {
      setAuthState({
        status: 'idle',
        title: '尚未授權',
        sub: '請點擊按鈕進行 OAuth 授權',
      });
      return;
    }

    const cached = session.cachedViewer.value;
    if (cached) {
      setAuthState({ status: 'ok', title: '已完成授權', sub: `Hi，${cached.name}` });
      return;
    }

    anilist
      .getViewer()
      .then((viewer) => {
        session.cachedViewer.value = viewer;
        setAuthState({ status: 'ok', title: '已完成授權', sub: `Hi，${viewer.name}` });
      })
      .catch((err) => {
        Log.error('Auth Error', err);
        setAuthState({
          status: 'error',
          title: session.isMaintenance.value ? '伺服器維護中' : 'Token 無效',
          sub: session.isMaintenance.value ? 'API 暫時關閉' : '請檢查 Token 或重新登入',
        });
      });
  }, [savedToken, anilist, session]);

  const authUrl = `https://anilist.co/api/v2/oauth/authorize?client_id=${CONSTANTS.ANILIST_CLIENT_ID}&response_type=token`;
  const customAuthUrl = clientId.trim()
    ? `https://anilist.co/api/v2/oauth/authorize?client_id=${clientId.trim()}&response_type=token`
    : '#';

  const handleOAuth = (): void => {
    const w = 600;
    const h = 800;
    const left = screen.width / 2 - w / 2;
    const top = screen.height / 2 - h / 2;
    window.open(authUrl, 'AniListAuth', `width=${w},height=${h},top=${top},left=${left}`);
    ui.showToast('⏳ 請在新視窗中完成授權...');
  };

  const handleLogout = (): void => {
    if (!confirm('確定要登出嗎？Token 將被清除。')) return;
    settings.setToken('');
    setTokenInput('');
    session.cachedViewer.value = null;
    ui.showToast('👋 已登出');
  };

  const handleFetchMappingDb = async (): Promise<void> => {
    settings.setMappingDbUrl(mappingDbUrl);
    const effectiveUrl = settings.syncSettings.value.mappingDbUrl;
    setMappingDbUrl(effectiveUrl);
    setFetchingDb(true);
    try {
      await repo.fetchRemoteDb(true);
      setDbStatus(repo.getDbStatus());
      ui.showToast('✅ 遠端對照表更新完成');
    } catch (e) {
      ui.showToast(`❌ 更新失敗: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setFetchingDb(false);
    }
  };

  const handleResetMappingDbUrl = (): void => {
    const defaultUrl = settings.resetMappingDbUrl();
    setMappingDbUrl(defaultUrl);
    setDbStatus(repo.getDbStatus());
    ui.showToast('↩️ 已回復預設對照表網址');
  };

  const handleExportDownload = (): void => {
    const json = repo.exportLocalJson(true);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = 'format.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(blobUrl);
    ui.showToast('💾 已匯出 format.json');
  };

  const handleImport = (): void => {
    const raw = importJson.trim();
    if (!raw) {
      ui.showToast('⚠️ 請貼上 JSON 內容或選擇檔案');
      return;
    }
    try {
      const result = repo.importLocalJson(raw, importMode);
      setDbStatus(repo.getDbStatus());
      ui.showToast(`✅ 匯入完成：${result.imported} 筆成功，${result.skipped} 筆略過`);
    } catch (e) {
      ui.showToast(`❌ 匯入失敗: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handleSaveSettings = (): void => {
    if (tokenInput.trim()) {
      settings.setToken(tokenInput.trim());
    }
    settings.setSyncMode(syncMode);
    const secNum = parseInt(customSec, 10);
    if (!Number.isNaN(secNum)) settings.setCustomSec(secNum);
    const pctNum = parseInt(customPct, 10);
    if (!Number.isNaN(pctNum)) settings.setCustomPct(pctNum);
    settings.setOverrideMode(overrideMode);
    settings.setShowInlineInfo(showInlineInfo);
    settings.setMappingDbUrl(mappingDbUrl);

    ui.showToast('✅ 設定已儲存，重新整理中...');
    setTimeout(() => {
      location.reload();
    }, 500);
  };

  const timeText = dbStatus.fetchedAt
    ? new Date(dbStatus.fetchedAt).toLocaleString('zh-TW', { hour12: false })
    : '尚未快取';

  return (
    <div class="al-p-4 al-flex al-flex-col al-gap-3">
      {/* 帳號連結狀態 */}
      <div class="al-card">
        <label class="al-font-bold al-mb-2 al-text-sm" style={{ display: 'block' }}>
          帳號連結狀態
        </label>
        {savedToken ? (
          <div
            id="auth-card"
            class="al-card-elevated al-flex al-items-center al-justify-between"
            style={{
              borderColor:
                authState.status === 'ok'
                  ? 'var(--al-success)'
                  : authState.status === 'error'
                    ? 'var(--al-danger)'
                    : undefined,
            }}
          >
            <div class="al-flex al-items-center al-gap-3">
              <span id="auth-icon" style={{ fontSize: '20px' }}>
                {authState.status === 'ok' ? '✅' : authState.status === 'error' ? '❌' : '⏳'}
              </span>
              <div>
                <div id="auth-title" class="al-text-sm al-font-bold">
                  {authState.title}
                </div>
                <div id="auth-sub" class="al-text-xs al-text-sub">
                  {authState.sub}
                </div>
              </div>
            </div>
            <button id="btn-logout" class="al-btn al-btn-danger al-btn-sm" onClick={handleLogout}>
              登出
            </button>
          </div>
        ) : (
          <div>
            <button id="btn-oauth" class="al-btn al-btn-primary al-btn-block" onClick={handleOAuth}>
              🔗 連結 AniList 帳號
            </button>
            <div class="al-text-xs al-text-sub al-mt-2">點擊後將跳轉至 AniList 官方進行授權</div>

            <details
              class="al-mt-3"
              style={{ borderTop: '1px dashed var(--al-border)', paddingTop: '10px' }}
            >
              <summary class="al-text-xs al-link" style={{ cursor: 'pointer' }}>
                手動輸入 Token (進階)
              </summary>
              <div class="al-card-elevated al-mt-2 al-text-xs al-text-sub al-flex al-flex-col al-gap-2">
                <div
                  class="al-font-bold"
                  style={{
                    color: 'var(--al-text)',
                    borderBottom: '1px solid var(--al-border)',
                    paddingBottom: '6px',
                  }}
                >
                  如何自行申請 Token?
                </div>
                <div>
                  <b class="al-text-primary">1.</b> 登入{' '}
                  <a
                    href="https://anilist.co/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="al-link"
                  >
                    AniList
                  </a>{' '}
                  後，前往{' '}
                  <a
                    href="https://anilist.co/settings/developer"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="al-link"
                  >
                    開發者設定
                  </a>{' '}
                  新增 Client。
                </div>
                <div>
                  <b class="al-text-primary">2.</b> Redirect URL 設定為{' '}
                  <code
                    id="ref-url-btn"
                    class="al-link"
                    title="點擊複製"
                    style={{
                      background: 'var(--al-primary-soft)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      copyToClipboard('https://anilist.co/api/v2/oauth/pin');
                      ui.showToast('✅ 網址已複製！');
                    }}
                  >
                    https://anilist.co/api/v2/oauth/pin
                  </code>{' '}
                  (點擊複製)。
                </div>
                <div class="al-flex al-items-center al-gap-2">
                  <span>
                    <b class="al-text-primary">3.</b> 輸入 Client ID：
                  </span>
                  <input
                    id="client-id"
                    type="text"
                    class="al-input al-input-sm"
                    style={{ width: '90px' }}
                    placeholder="ID"
                    value={clientId}
                    onInput={(e) => setClientId((e.target as HTMLInputElement).value)}
                  />
                  <a
                    id="auth-link"
                    href={customAuthUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="al-btn al-btn-primary al-btn-sm"
                    style={{
                      opacity: clientId.trim() ? 1 : 0.5,
                      pointerEvents: clientId.trim() ? 'auto' : 'none',
                    }}
                  >
                    前往授權
                  </a>
                </div>
                <div>
                  <b class="al-text-primary">4.</b> 授權後將 Access Token 貼在下方：
                </div>
              </div>

              <div class="al-flex al-gap-2 al-mt-2">
                <input
                  id="set-token"
                  type={showToken ? 'text' : 'password'}
                  class="al-input al-flex-1"
                  placeholder="請貼上 Token"
                  value={tokenInput}
                  onInput={(e) => setTokenInput((e.target as HTMLInputElement).value)}
                />
                <button
                  id="toggle-token-btn"
                  class="al-btn al-btn-outline"
                  style={{ width: '42px' }}
                  onClick={() => setShowToken((prev) => !prev)}
                >
                  {showToken ? <EyeOpenIcon /> : <EyeOffIcon />}
                </button>
              </div>
            </details>
          </div>
        )}
      </div>

      {/* 同步與策略設定 */}
      <div class="al-card al-flex al-flex-col al-gap-3">
        <div>
          <label class="al-font-bold al-mb-1 al-text-sm" style={{ display: 'block' }}>
            同步觸發時機
          </label>
          <select
            id="set-mode"
            class="al-input"
            value={syncMode}
            onChange={(e) => setSyncMode((e.target as HTMLSelectElement).value as SyncMode)}
          >
            {Object.values(CONSTANTS.SYNC_MODES).map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {syncMode === 'custom_sec' && (
            <div id="custom-sec-group" class="al-flex al-items-center al-gap-2 al-mt-2">
              <span class="al-text-sub al-text-sm">播放超過：</span>
              <input
                id="set-custom-sec"
                type="number"
                class="al-input al-input-sm"
                style={{ width: '80px' }}
                min={1}
                value={customSec}
                onInput={(e) => setCustomSec((e.target as HTMLInputElement).value)}
              />
              <span class="al-text-sub al-text-sm">秒後同步</span>
            </div>
          )}

          {syncMode === 'custom_pct' && (
            <div id="custom-pct-group" class="al-flex al-items-center al-gap-2 al-mt-2">
              <span class="al-text-sub al-text-sm">播放進度達：</span>
              <input
                id="set-custom-pct"
                type="number"
                class="al-input al-input-sm"
                style={{ width: '80px' }}
                min={1}
                max={100}
                value={customPct}
                onInput={(e) => setCustomPct((e.target as HTMLInputElement).value)}
              />
              <span class="al-text-sub al-text-sm">% 後同步</span>
            </div>
          )}
        </div>

        {syncMode !== 'paused' && (
          <div id="override-mode-group">
            <label class="al-font-bold al-mb-1 al-text-sm" style={{ display: 'block' }}>
              集數更新策略
            </label>
            <select
              id="set-override-mode"
              class="al-input"
              value={overrideMode}
              onChange={(e) =>
                setOverrideMode((e.target as HTMLSelectElement).value as OverrideMode)
              }
            >
              {Object.values(CONSTANTS.OVERRIDE_MODES).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <label
          class="al-flex al-items-center al-gap-2 al-text-sm"
          style={{ cursor: 'pointer', userSelect: 'none' }}
        >
          <input
            id="set-inline-info"
            type="checkbox"
            checked={showInlineInfo}
            onChange={(e) => setShowInlineInfo((e.target as HTMLInputElement).checked)}
          />
          <span>在播放頁面直接顯示聲優/主題曲資訊</span>
        </label>
      </div>

      {/* Mapping DB 管理 */}
      <div class="al-card">
        <label class="al-font-bold al-mb-1 al-text-sm" style={{ display: 'block' }}>
          對照表資料庫 (Mapping DB)
        </label>
        <div id="mapping-db-status-text" class="al-text-xs al-text-sub al-mb-2">
          遠端快取：{dbStatus.remoteCount} 筆 | 本地紀錄：{dbStatus.localCount} 筆 | 上次更新：
          {timeText}
        </div>
        <div class="al-flex al-gap-2 al-mb-2">
          <input
            id="set-mapping-db-url"
            type="url"
            class="al-input al-text-sm al-flex-1"
            placeholder="遠端 format.json URL (https://...)"
            value={mappingDbUrl}
            onInput={(e) => setMappingDbUrl((e.target as HTMLInputElement).value)}
          />
          <button
            id="btn-fetch-mapping-db"
            class="al-btn al-btn-primary al-btn-sm"
            style={{ height: '36px' }}
            disabled={fetchingDb}
            onClick={() => void handleFetchMappingDb()}
          >
            {fetchingDb ? '更新中...' : '立即更新對照表'}
          </button>
          <button
            id="btn-reset-mapping-db-url"
            class="al-btn al-btn-outline al-btn-sm"
            style={{ height: '36px' }}
            title="回復預設遠端對照表網址"
            onClick={handleResetMappingDbUrl}
          >
            ↩️ 回復預設
          </button>
        </div>

        <div class="al-flex al-gap-2 al-flex-wrap al-mb-2">
          <button
            id="btn-export-download"
            class="al-btn al-btn-outline al-btn-sm"
            onClick={handleExportDownload}
          >
            匯出本地 format.json (下載)
          </button>
          <button
            id="btn-export-copy"
            class="al-btn al-btn-outline al-btn-sm"
            onClick={() => {
              copyToClipboard(repo.exportLocalJson(true));
              ui.showToast('📋 已複製本地 format.json');
            }}
          >
            複製本地 JSON
          </button>
          <button
            id="btn-clear-remote-cache"
            class="al-btn al-btn-outline al-btn-sm"
            onClick={() => {
              repo.clearRemoteCache();
              setDbStatus(repo.getDbStatus());
              ui.showToast('🧹 已清除遠端對照表快取');
            }}
          >
            清除遠端快取
          </button>
        </div>

        <details style={{ borderTop: '1px dashed var(--al-border)', paddingTop: '8px' }}>
          <summary class="al-text-xs al-link" style={{ cursor: 'pointer' }}>
            匯入 format.json
          </summary>
          <div class="al-flex al-flex-col al-gap-2 al-mt-2">
            <div class="al-flex al-items-center al-gap-2">
              <input
                id="file-import-mapping-db"
                type="file"
                accept=".json,application/json"
                class="al-text-xs al-flex-1"
                onChange={(e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      setImportJson(reader.result);
                    }
                  };
                  reader.readAsText(file);
                }}
              />
              <select
                id="sel-import-mode"
                class="al-input al-input-sm"
                style={{ width: '140px' }}
                value={importMode}
                onChange={(e) =>
                  setImportMode(
                    (e.target as HTMLSelectElement).value === 'replace' ? 'replace' : 'merge',
                  )
                }
              >
                <option value="merge">合併 (Merge)</option>
                <option value="replace">覆蓋 (Replace)</option>
              </select>
            </div>
            <textarea
              id="inp-import-json"
              class="al-input al-text-xs"
              rows={4}
              placeholder="貼上 format.json 內容，或從上方選擇檔案..."
              value={importJson}
              onInput={(e) => setImportJson((e.target as HTMLTextAreaElement).value)}
            />
            <button
              id="btn-import-mapping-db"
              class="al-btn al-btn-primary al-btn-sm"
              onClick={handleImport}
            >
              執行匯入
            </button>
          </div>
        </details>
      </div>

      <button id="save-set" class="al-btn al-btn-success al-btn-block" onClick={handleSaveSettings}>
        儲存設定
      </button>
    </div>
  );
}
