export const CONSTANTS = {
  DEBUG: false,
  API_URL: 'https://graphql.anilist.co',
  ANILIST_CLIENT_ID: '35264',

  SYNC_DEBOUNCE_MS: 2000,
  MATCH_TOLERANCE_DAYS: 2,
  SEARCH_RANGE_DAYS: 10,
  STORAGE_PREFIX: 'baha_acg_',
  SYNC_ON_BIND: false,
  MAPPING_DB_CACHE_TTL_MS: 24 * 60 * 60 * 1000,

  URLS: {
    VIDEO_PAGE: 'animeVideo.php',
    ANILIST_BASE: 'https://anilist.co',
    ANILIST_MEDIA: 'https://anilist.co/anime/',
    MAL_MEDIA: 'https://myanimelist.net/anime/',
    SYOBOI_TID: 'https://cal.syoboi.jp/tid/',
  },

  API_MAX_RETRIES: 5,
  RETRY_DELAY_MS: 3000,

  KEYS: {
    TOKEN: 'ANILIST_TOKEN',
    SYNC_MODE: 'SYNC_MODE',
    CUSTOM_SEC: 'SYNC_CUSTOM_SECONDS',
    CUSTOM_PCT: 'SYNC_CUSTOM_PERCENTAGE',
    OVERRIDE_MODE: 'SYNC_OVERRIDE_MODE',
    SHOW_ALL_SERIES: 'SYNC_SHOW_ALL_SERIES',
    SHOW_INLINE_INFO: 'SYNC_SHOW_INLINE_INFO',
    LOCAL_MAPPING_DB: 'LOCAL_MAPPING_DB',
    MAPPING_DB_URL: 'MAPPING_DB_URL',
    MAPPING_DB_REMOTE_CACHE: 'MAPPING_DB_REMOTE_CACHE',
    MAPPING_DB_FETCHED_AT: 'MAPPING_DB_FETCHED_AT',
  },

  SELECTORS: {
    BAHA: {
      PAGE: {
        seasonList: '.season ul li',
        seasonUl: '.season ul',
        playing: '.playing',
        acgLink: 'a[href*="acgDetail.php"]',
        acgLinkAlt: 'a',
        videoElement: 'video',
        inlineContainer: '.anime-option',
      },
      PARSER: {
        infoTitle: '.ACG-info-container > h2',
        infoList: '.ACG-box1listA > li',
      },
    },
    MAL: {
      externalLinks: '.external_links',
      syoboiLink: 'a[href*="cal.syoboi.jp/tid/"]',
      opTheme: '.theme-songs.opnening',
      edTheme: '.theme-songs.ending',
    },
  },

  STATUS: {
    TOKEN_ERROR: 'token_error',
    UNBOUND: 'unbound',
    BOUND: 'bound',
    SYNCING: 'syncing',
    DONE: 'done',
    ERROR: 'error',
    INFO: 'info',
    STANDBY: 'standby',
    SKIPPED: 'skipped',
  } as const,

  SYNC_MODES: {
    INSTANT: { value: 'instant', label: '🚀 即時同步 (播放 5 秒後)' },
    TWO_MIN: { value: '2min', label: '⏳ 觀看確認 (播放 2 分鐘後)' },
    EIGHTY_PCT: { value: '80pct', label: '🏁 快看完時 (進度 80%)' },
    CUSTOM_SEC: { value: 'custom_sec', label: '⚙️ 自訂時間 (秒)' },
    CUSTOM_PCT: { value: 'custom_pct', label: '📊 自訂進度 (%)' },
    PAUSED: { value: 'paused', label: '⏸️ 暫停同步' },
  } as const,

  ANI_STATUS: {
    CURRENT: { value: 'CURRENT', label: '📺 觀看中', anilist_label: 'Watching' },
    COMPLETED: { value: 'COMPLETED', label: '🎉 已看完', anilist_label: 'Completed' },
    PLANNING: { value: 'PLANNING', label: '📅 計畫中', anilist_label: 'Plan to watch' },
    REPEATING: { value: 'REPEATING', label: '🔁 重看中', anilist_label: 'Rewatching' },
    PAUSED: { value: 'PAUSED', label: '⏸️ 暫停', anilist_label: 'Paused' },
    DROPPED: { value: 'DROPPED', label: '🗑️ 棄番', anilist_label: 'Dropped' },
  } as const,

  MEDIA_STATUS: {
    FINISHED: '已完結',
    RELEASING: '連載中',
    NOT_YET_RELEASED: '尚未開播',
    CANCELLED: '已取消',
    HIATUS: '暫停連載',
  } as Record<string, string>,

  OVERRIDE_MODES: {
    PROTECT: { value: 'protect', label: '🛡️ 保護進度 (總是以最新觀看集數為主)' },
    PROMPT: {
      value: 'prompt',
      label: '💬 彈出詢問 (以最新觀看集數為主，觀看舊集數時詢問是否覆蓋)',
    },
    ALWAYS: { value: 'always', label: '⚠️ 強制覆蓋 (總是以當前觀看集數為主)' },
  } as const,

  DEFAULTS: {
    TOKEN: '',
    SYNC_MODE: 'instant' as const,
    CUSTOM_SEC: 60,
    CUSTOM_PCT: 80,
    OVERRIDE_MODE: 'protect' as const,
    SHOW_INLINE_INFO: false,
    MAPPING_DB_URL:
      'https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/bahamut-anime-to-anilist-sync/data/anime-info.json',
  },
} as const;
