// ==UserScript==
// @name         YouTube 播放清單互斥控制器
// @namespace    https://github.com/downwarjers
// @version      0.2
// @description  確保單部影片僅存在於單一自訂播放清單，加入新清單時自動取消其他已選取清單。
// @author       downwarjers
// @license      MIT
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// @run-at       document-idle
// @downloadURL  https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/youtube-playlist-mutex/youtube-playlist-mutex.user.js
// @updateURL    https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/youtube-playlist-mutex/youtube-playlist-mutex.user.js
// ==/UserScript==

(function () {
  'use strict';

  // --- 設定區：白名單（不會參與互斥，也不會被自動取消） ---
  const WHITELIST_TITLES = new Set([
    // 'Watch later',
    // '稍後觀看',
  ]);

  let isAutoUnchecking = false;

  // 精準對應你貼的 DOM 結構
  const CONTAINER_SELECTOR = 'yt-contextual-sheet-layout';
  const ITEM_SELECTOR = 'toggleable-list-item-view-model';
  const BUTTON_SELECTOR = 'button.ytListItemViewModelButtonOrAnchor[role="menuitem"]';
  const TITLE_SELECTOR = '.ytListItemViewModelTitle';

  // 取得清單名稱
  function getItemTitle(itemEl) {
    const titleEl = itemEl.querySelector(TITLE_SELECTOR);
    return titleEl ? titleEl.textContent.trim() : '';
  }

  // 取得按鈕元素
  function getItemButton(itemEl) {
    return itemEl.querySelector(BUTTON_SELECTOR);
  }

  // 判斷是否為已選取狀態 (依據 aria-pressed)
  function isItemSelected(itemEl) {
    const btn = getItemButton(itemEl);
    if (!btn) {
      return false;
    }
    return btn.getAttribute('aria-pressed') === 'true';
  }

  // Capture Phase 攔截點擊事件
  document.addEventListener(
    'click',
    (event) => {
      if (isAutoUnchecking) {
        return;
      }

      // 確認點擊發生在 toggleable-list-item-view-model 內
      const itemEl = event.target.closest(ITEM_SELECTOR);
      if (!itemEl) {
        return;
      }

      const container = itemEl.closest(CONTAINER_SELECTOR);
      if (!container) {
        return;
      }

      const clickedTitle = getItemTitle(itemEl);
      if (!clickedTitle || WHITELIST_TITLES.has(clickedTitle)) {
        return;
      }

      // 讀取點擊「前」的選取狀態
      const wasSelected = isItemSelected(itemEl);
      console.log(`[YT-Mutex] 點擊「${clickedTitle}」，點擊前 aria-pressed = ${wasSelected}`);

      // 若點擊前已經是 true，代表使用者是手動「取消勾選」，放行不處理
      if (wasSelected) {
        return;
      }

      // 等待 YouTube 完成這次點擊的狀態更新後，掃描其他已選取的項目並取消
      setTimeout(() => {
        const allItems = container.querySelectorAll(ITEM_SELECTOR);
        const targetsToUncheck = [];

        allItems.forEach((el) => {
          if (el === itemEl) {
            return;
          }
          const title = getItemTitle(el);
          if (!title || WHITELIST_TITLES.has(title)) {
            return;
          }
          if (isItemSelected(el)) {
            targetsToUncheck.push({ el, title });
          }
        });

        if (targetsToUncheck.length > 0) {
          console.log(
            `[YT-Mutex] 加入「${clickedTitle}」，自動取消：`,
            targetsToUncheck.map((t) => {
              return t.title;
            }),
          );

          isAutoUnchecking = true;
          try {
            targetsToUncheck.forEach((target, index) => {
              // 稍微錯開點擊時間（每項間隔 120ms），避免短時間連發造成 YouTube 前端狀態競爭
              setTimeout(() => {
                const btn = getItemButton(target.el);
                if (btn && btn.getAttribute('aria-pressed') === 'true') {
                  btn.click();
                  console.log(`[YT-Mutex] 已點擊取消 -> 「${target.title}」`);
                }
                if (index === targetsToUncheck.length - 1) {
                  setTimeout(() => {
                    isAutoUnchecking = false;
                  }, 300);
                }
              }, index * 120);
            });
          } catch (e) {
            isAutoUnchecking = false;
            console.error('[YT-Mutex] 自動取消時發生錯誤:', e);
          }
        }
      }, 200);
    },
    true,
  );
})();
