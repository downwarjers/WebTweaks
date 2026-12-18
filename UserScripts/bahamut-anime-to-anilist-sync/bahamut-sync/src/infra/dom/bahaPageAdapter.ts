import { CONSTANTS } from '../../config/constants';
import {
  extractSnFromHref,
  getIntegerEpisodes,
  parseEpisodeFromTitle,
  parseEpisodeLabel,
} from '../../domain/episodeParser';
import type { PageEpisodeItem } from '../../schemas/mapping';
import { Log } from '../../utils/logger';

export const BahaPageAdapter = {
  getAcgLink(): string | null {
    const el = document.querySelector(CONSTANTS.SELECTORS.BAHA.PAGE.acgLink);
    if (el) {
      return el.getAttribute('href');
    }
    const alt = [...document.querySelectorAll(CONSTANTS.SELECTORS.BAHA.PAGE.acgLinkAlt)].find(
      (a) => (a.textContent || '').includes('作品資料'),
    );
    return alt ? alt.getAttribute('href') : null;
  },

  getEpisodeList(): PageEpisodeItem[] {
    const playingEl = document.querySelector(
      `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList}${CONSTANTS.SELECTORS.BAHA.PAGE.playing}`,
    );
    const targetUl = playingEl
      ? playingEl.closest('ul')
      : document.querySelector(CONSTANTS.SELECTORS.BAHA.PAGE.seasonUl);

    const anchors = targetUl
      ? [...targetUl.querySelectorAll<HTMLAnchorElement>('li a[href*="sn="]')]
      : [...document.querySelectorAll<HTMLAnchorElement>('.season ul li a[href*="sn="]')];

    const items: PageEpisodeItem[] = [];
    for (const anchor of anchors) {
      const href = anchor.getAttribute('href') ?? '';
      const sn = extractSnFromHref(href);
      if (sn === null) continue;

      const label = (anchor.textContent ?? '').trim();
      const { numericEp, isDecimal } = parseEpisodeLabel(label);

      items.push({
        sn,
        label,
        numericEp,
        isDecimal,
      });
    }

    return items;
  },

  getRawCurrentEpisode(pageEpisodes: PageEpisodeItem[]): number | null {
    const urlParams = new URLSearchParams(location.search);
    const currentSn = urlParams.get('sn');

    let targetLi: Element | null = null;
    if (currentSn) {
      const anchor = document.querySelector(
        `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList} a[href*="sn=${currentSn}"]`,
      );
      targetLi = anchor ? anchor.closest('li') : null;
    }
    if (!targetLi) {
      targetLi = document.querySelector(
        `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList}${CONSTANTS.SELECTORS.BAHA.PAGE.playing}`,
      );
    }

    if (targetLi) {
      const text = (targetLi.textContent ?? '').trim();
      if (text.includes('.') || !/\d/.test(text)) {
        return null;
      }
      return parseInt(text, 10);
    }

    const titleEp = parseEpisodeFromTitle(document.title);
    if (titleEp !== null) {
      return Number.isInteger(titleEp) ? titleEp : null;
    }

    if (getIntegerEpisodes(pageEpisodes).length === 0) {
      return 1;
    }

    return null;
  },

  waitForElement<T extends Element = Element>(
    selector: string,
    timeout = 10000,
  ): Promise<T | null> {
    return new Promise((resolve) => {
      const el = document.querySelector<T>(selector);
      if (el) {
        resolve(el);
        return;
      }
      const observer = new MutationObserver(() => {
        const found = document.querySelector<T>(selector);
        if (found) {
          observer.disconnect();
          resolve(found);
        }
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
      setTimeout(() => {
        observer.disconnect();
        Log.warn(`Timeout waiting for element: ${selector}`);
        resolve(null);
      }, timeout);
    });
  },

  isDarkMode(): boolean {
    const moonBtn = document.getElementById('darkmode-moon') as HTMLInputElement | null;
    return Boolean(moonBtn?.checked);
  },

  observeDarkMode(onChange: (isDark: boolean) => void): () => void {
    const handler = (): void => onChange(this.isDarkMode());
    const radios = document.querySelectorAll('input[name="darkmode"]');
    radios.forEach((radio) => radio.addEventListener('change', handler));
    return () => {
      radios.forEach((radio) => radio.removeEventListener('change', handler));
    };
  },
};
