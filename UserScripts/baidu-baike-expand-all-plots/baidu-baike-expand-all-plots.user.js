// ==UserScript==
// @name         百度百科分集劇情全部展開
// @namespace    https://github.com/downwarjers/WebTweaks
// @version      0.1
// @description  自動將百度百科分集劇情的分頁標籤內容依序全部載入並合併顯示，隱藏分頁按鈕
// @author       downwarjers
// @license      MIT
// @match        https://baike.baidu.com/item/*
// @grant        none
// @run-at       document-idle
// @downloadURL  https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/baidu-baike-expand-all-plots/baidu-baike-expand-all-plots.user.js
// @updateURL    https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/baidu-baike-expand-all-plots/baidu-baike-expand-all-plots.user.js
// ==/UserScript==

(function () {
  'use strict';

  const PLOT_MODULE_SELECTOR = 'div[data-module-type="plot"]';
  const PAGE_BAR_SELECTOR = '[class*="pageBar_"]';
  const TAB_LINK_SELECTOR = '[class*="pagers_"] a[data-index]';
  const PLOT_WRAP_SELECTOR = 'ul[class*="plotWrap_"]';
  const TAB_WAIT_TIMEOUT_MS = 5000;

  /**
   * 建立並插入載入進度提示元素
   * @param {HTMLElement} plotModule
   * @returns {HTMLDivElement}
   */
  function createProgressBanner(plotModule) {
    const banner = document.createElement('div');
    banner.style.cssText = [
      'padding: 8px 12px',
      'margin-bottom: 10px',
      'background-color: #f5f7fa',
      'border: 1px solid #e4e7ed',
      'border-radius: 4px',
      'font-size: 13px',
      'color: #606266',
    ].join(';');
    plotModule.prepend(banner);
    return banner;
  }

  /**
   * 取得目前 plotWrap 內 <dl> 的所有子節點複本
   * @param {HTMLElement} plotWrap
   * @returns {Node[]}
   */
  function cloneCurrentEpisodes(plotWrap) {
    const dl = plotWrap.querySelector('dl');
    if (!dl) {
      return [];
    }
    return Array.from(dl.childNodes).map((node) => {
      return node.cloneNode(true);
    });
  }

  /**
   * 點擊指定分頁按鈕並等待 plotWrap 內容更新
   * @param {HTMLAnchorElement} tabLink
   * @param {HTMLElement} plotWrap
   * @returns {Promise<void>}
   */
  function switchToTab(tabLink, plotWrap) {
    return new Promise((resolve) => {
      const previousText = plotWrap.textContent;
      let settled = false;

      const finish = () => {
        if (settled) {
          return;
        }
        settled = true;
        observer.disconnect();
        clearTimeout(timer);
        // 等待一個微任務/繪製幀確保 React 完成 DOM 更新
        requestAnimationFrame(() => {
          return resolve();
        });
      };

      const observer = new MutationObserver(() => {
        if (plotWrap.textContent !== previousText) {
          finish();
        }
      });

      observer.observe(plotWrap, {
        childList: true,
        subtree: true,
        characterData: true,
      });

      const timer = setTimeout(finish, TAB_WAIT_TIMEOUT_MS);
      tabLink.click();
    });
  }

  /**
   * 展開單一劇情模組的所有分頁
   * @param {HTMLElement} plotModule
   */
  async function expandPlotModule(plotModule) {
    if (plotModule.dataset.plotExpanded === 'true') {
      return;
    }
    plotModule.dataset.plotExpanded = 'true';

    const firstPageBar = plotModule.querySelector(PAGE_BAR_SELECTOR);
    const plotWrap = plotModule.querySelector(PLOT_WRAP_SELECTOR);
    if (!firstPageBar || !plotWrap) {
      return;
    }

    const tabIndices = Array.from(firstPageBar.querySelectorAll(TAB_LINK_SELECTOR))
      .map((a) => {
        return a.getAttribute('data-index');
      })
      .filter(Boolean);
    if (tabIndices.length <= 1) {
      return;
    }

    const totalTabs = tabIndices.length;
    const banner = createProgressBanner(plotModule);
    const collectedNodes = [];

    try {
      // 先收集第 1 頁（目前顯示中）的內容
      banner.textContent = `正在載入全部分集 (1/${totalTabs})...`;
      collectedNodes.push(...cloneCurrentEpisodes(plotWrap));

      // 依序切換並收集剩餘分頁（每次重新查詢 DOM，避免 React 重繪導致節點失效）
      for (let i = 1; i < totalTabs; i++) {
        banner.textContent = `正在載入全部分集 (${i + 1}/${totalTabs})...`;
        const targetIndex = tabIndices[i];
        const liveTabLink = plotModule.querySelector(
          `${PAGE_BAR_SELECTOR} [class*="pagers_"] a[data-index="${targetIndex}"]`,
        );
        if (!liveTabLink) {
          continue;
        }

        const previousText = plotWrap.textContent;
        await switchToTab(liveTabLink, plotWrap);
        if (plotWrap.textContent !== previousText) {
          collectedNodes.push(...cloneCurrentEpisodes(plotWrap));
        }
      }

      // 將所有收集到的集數依序寫回 <dl>
      const dl = plotWrap.querySelector('dl');
      if (dl && collectedNodes.length > 0) {
        const fragment = document.createDocumentFragment();
        for (const node of collectedNodes) {
          fragment.appendChild(node);
        }
        dl.replaceChildren(fragment);
      }

      // 隱藏所有分頁按鈕列
      const pageBars = plotModule.querySelectorAll(PAGE_BAR_SELECTOR);
      for (const bar of pageBars) {
        bar.style.display = 'none';
      }
    } finally {
      banner.remove();
    }
  }

  /**
   * 掃描並處理頁面上的劇情模組
   */
  function scanAndExpand() {
    const plotModules = document.querySelectorAll(PLOT_MODULE_SELECTOR);
    for (const mod of plotModules) {
      expandPlotModule(mod);
    }
  }

  // 初始掃描
  scanAndExpand();

  // 監聽動態載入的內容
  const bodyObserver = new MutationObserver(() => {
    scanAndExpand();
  });
  bodyObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });
})();
