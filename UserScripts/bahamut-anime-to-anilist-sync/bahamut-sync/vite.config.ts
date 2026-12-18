import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

export default defineConfig({
  plugins: [
    preact(),
    monkey({
      entry: 'src/main.tsx',
      userscript: {
        name: {
          '': 'Bahamut Anime to AniList Sync',
          'zh-TW': '巴哈姆特動畫瘋同步到 AniList',
          'zh-CN': '巴哈姆特动画疯同步到 AniList',
        },
        namespace: 'https://github.com/downwarjers/WebTweaks',
        version: '8.0.0',
        description: {
          '': '巴哈姆特動畫瘋同步到 AniList。支援系列設定、自動計算集數、自動日期匹配、深色模式UI、Mapping DB 對照表',
          'zh-TW':
            '巴哈姆特動畫瘋同步到 AniList。支援系列設定、自動計算集數、自動日期匹配、深色模式UI、Mapping DB 對照表',
          'zh-CN':
            '巴哈姆特动画疯同步到 AniList。支持系列设置、自动计算集数、自动日期匹配、深色模式UI、Mapping DB 对照表',
        },
        author: 'downwarjers',
        license: 'MIT',
        match: ['https://ani.gamer.com.tw/*'],
        connect: [
          'acg.gamer.com.tw',
          'graphql.anilist.co',
          'myanimelist.net',
          'cal.syoboi.jp',
          'ja.wikipedia.org',
          'raw.githubusercontent.com',
          '*',
        ],
        icon: 'https://ani.gamer.com.tw/apple-touch-icon-144.jpg',
        'run-at': 'document-idle',
        grant: [
          'GM_xmlhttpRequest',
          'GM_setValue',
          'GM_getValue',
          'GM_deleteValue',
          'GM_addStyle',
          'GM_setClipboard',
        ],
        noframes: true,
        downloadURL:
          'https://update.greasyfork.org/scripts/563959/Bahamut%20Anime%20to%20AniList%20Sync.user.js',
        updateURL:
          'https://update.greasyfork.org/scripts/563959/Bahamut%20Anime%20to%20AniList%20Sync.meta.js',
      },
      build: {
        fileName: 'bahamut-anime-to-anilist-sync.user.js',
      },
    }),
  ],
});
