# Bahamut Anime to AniList Sync (v2 Architecture)

巴哈姆特動畫瘋同步到 AniList 的 Userscript（Preact + `@preact/signals` + Valibot + TypeScript + Vite + `vite-plugin-monkey`）。

## 開發指令

```bash
pnpm install
pnpm dev        # 啟動開發伺服器
pnpm typecheck  # TypeScript 型別檢查
pnpm lint       # ESLint 檢查
pnpm test       # 執行 Vitest 單元與元件測試
pnpm build      # 打包輸出至 dist/bahamut-anime-to-anilist-sync.user.js
```

## 專案架構

- `src/config/` - 常數與 GraphQL 查詢
- `src/schemas/` - Valibot 執行期 Schema 驗證與推導型別
- `src/domain/` - 純函式商業邏輯（集數解析、4-Tier 對照、系列偏移、日期與字串處理）
- `src/infra/` - `GM_*` 儲存與網路封裝、Mapping Repository、DOM Adapter 與外部 API Client
- `src/stores/` - `@preact/signals` 響應式狀態管理
- `src/services/` - 應用層 Use Cases（播放監控、進度同步、自動/系列綁定、聲優主題曲聚合、OAuth）
- `src/ui/` - Preact TSX 元件與分頁
- `tests/` - Vitest 單元與元件測試
