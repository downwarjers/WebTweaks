// ==UserScript==
// @name         DudooEat 增強版
// @namespace    https://github.com/downwarjers/WebTweaks
// @version      0.1
// @description  進入首頁自動點擊「目前位置」、中鍵與 Ctrl+左鍵開新分頁、滾動到底部自動載入更多餐廳
// @author       downwarjers
// @license      MIT
// @match        *://store.dudooeat.com/*
// @run-at       document-idle
// @grant        none
// @downloadURL  https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/dudooeat-enhancer/dudooeat-enhancer.user.js
// @updateURL    https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/dudooeat-enhancer/dudooeat-enhancer.user.js
// ==/UserScript==

(function () {
  'use strict';

  // 通用點擊觸發器（相容原生 JS 與 jQuery）
  function triggerClick(el) {
    if (!el) {
      return;
    }
    el.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
      }),
    );
    if (window.jQuery) {
      window.jQuery(el).trigger('click');
    }
  }

  // ==========================================
  // 功能一：進入首頁自動觸發「目前位置」定位
  // ==========================================
  let hasTriggeredLocation = false;

  function triggerCurrentLocation() {
    if (hasTriggeredLocation) {
      return true;
    }

    const currentLocBtn = document.querySelector('.city-view .option[data-value="目前位置"]');
    const firstStoreTitle = document.querySelector('.order-content .store-item .title');

    if (
      currentLocBtn &&
      firstStoreTitle &&
      firstStoreTitle.textContent.includes('新光保全總公司')
    ) {
      hasTriggeredLocation = true;
      triggerClick(currentLocBtn);
      return true;
    }
    return false;
  }

  let retryCount = 0;
  const checkTimer = setInterval(() => {
    retryCount++;
    const firstStoreTitle = document.querySelector('.order-content .store-item .title');
    if (
      triggerCurrentLocation() ||
      (firstStoreTitle && !firstStoreTitle.textContent.includes('新光保全總公司')) ||
      retryCount > 16
    ) {
      clearInterval(checkTimer);
    }
  }, 300);

  // ==========================================
  // 功能二：中鍵與 Ctrl+左鍵 開新分頁
  // ==========================================
  function getStoreUrl(item) {
    const id = item.getAttribute('data-id');
    const type = item.getAttribute('data-type');
    return `${window.location.origin}/${type}/store/${id}`;
  }

  document.addEventListener(
    'auxclick',
    function (e) {
      if (e.button === 1) {
        const item = e.target.closest('.store-item');
        if (item) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.open(getStoreUrl(item), '_blank');
        }
      }
    },
    true,
  );

  document.addEventListener(
    'click',
    function (e) {
      if (e.ctrlKey || e.metaKey) {
        const item = e.target.closest('.store-item');
        if (item) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.open(getStoreUrl(item), '_blank');
        }
      }
    },
    true,
  );

  document.addEventListener(
    'mousedown',
    function (e) {
      if (e.button === 1 && e.target.closest('.store-item')) {
        e.preventDefault();
      }
    },
    true,
  );

  // ==========================================
  // 功能三：滾動到底部自動點擊「查看更多」
  // ==========================================
  let lastLoadTime = 0;
  const LOAD_COOLDOWN = 800; // 冷卻時間 800ms，防止短時間重複觸發 AJAX

  function isElementVisible(el) {
    if (!el) {
      return false;
    }
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
  }

  // 1. 建立 IntersectionObserver：當「查看更多」按鈕進入距離視窗底部 200px 內時觸發
  const loadMoreObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const btn = entry.target;
          const now = Date.now();

          // 確認按鈕本身可見、所屬的列表分頁也處於顯示狀態，且已過冷卻時間
          if (isElementVisible(btn) && now - lastLoadTime > LOAD_COOLDOWN) {
            lastLoadTime = now;
            triggerClick(btn);
          }
        }
      });
    },
    {
      root: null,
      rootMargin: '0px 0px 200px 0px', // 提前 200px 預先載入，滑動更順暢
      threshold: 0.1,
    },
  );

  // 2. 掃描並綁定頁面上所有的 .nextPage 按鈕
  function observeNextPageButtons() {
    document.querySelectorAll('.btn.nextPage').forEach((btn) => {
      if (!btn.dataset.autoLoadObserved) {
        btn.dataset.autoLoadObserved = 'true';
        loadMoreObserver.observe(btn);
      }
    });
  }

  // 初始掃描一次
  observeNextPageButtons();

  // 3. 監聽 DOM 變化：切換分頁或 AJAX 重繪列表後，自動重新綁定新出現的按鈕
  const domObserver = new MutationObserver(() => {
    observeNextPageButtons();
  });

  const mainContainer = document.querySelector('.main') || document.body;
  domObserver.observe(mainContainer, {
    childList: true,
    subtree: true,
  });
})();
