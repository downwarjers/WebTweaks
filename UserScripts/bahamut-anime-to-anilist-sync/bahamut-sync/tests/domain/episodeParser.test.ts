import { beforeEach, describe, expect, it } from 'vitest';
import {
  getMaxEpisode,
  getMinEpisode,
  parseEpisodeFromTitle,
} from '../../src/domain/episodeParser';
import { BahaPageAdapter } from '../../src/infra/dom/bahaPageAdapter';

describe('episodeParser & BahaPageAdapter', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.title = '';
    window.history.replaceState({}, '', '/animeVideo.php');
  });

  it('parses integers, decimals (like 12.5), and non-numeric labels from .season ul li a[href*="sn="]', () => {
    document.body.innerHTML = `
      <section class="season">
        <ul>
          <li><a href="?sn=11590">1</a></li>
          <li><a href="?sn=11601">12</a></li>
          <li class="playing"><a href="?sn=11602">12.5</a></li>
          <li><a href="animeVideo.php?sn=11603&foo=bar">13</a></li>
          <li><a href="?sn=33766">OVA</a></li>
        </ul>
      </section>
    `;

    const list = BahaPageAdapter.getEpisodeList();
    expect(list).toEqual([
      { sn: 11590, label: '1', numericEp: 1, isDecimal: false },
      { sn: 11601, label: '12', numericEp: 12, isDecimal: false },
      { sn: 11602, label: '12.5', numericEp: 12.5, isDecimal: true },
      { sn: 11603, label: '13', numericEp: 13, isDecimal: false },
      { sn: 33766, label: 'OVA', numericEp: null, isDecimal: false },
    ]);
  });

  it('prefers the ul containing .playing when multiple season lists exist', () => {
    document.body.innerHTML = `
      <section class="season">
        <ul>
          <li><a href="?sn=1001">1</a></li>
        </ul>
        <ul>
          <li class="playing"><a href="?sn=2001">1</a></li>
          <li><a href="?sn=2002">2</a></li>
        </ul>
      </section>
    `;

    const list = BahaPageAdapter.getEpisodeList();
    expect(list.map((e) => e.sn)).toEqual([2001, 2002]);
  });

  it('returns integer episode from URL sn or .playing li and min/max bounds', () => {
    document.body.innerHTML = `
      <section class="season">
        <ul>
          <li><a href="?sn=11590">1</a></li>
          <li class="playing"><a href="?sn=11591">2</a></li>
        </ul>
      </section>
    `;
    window.history.replaceState({}, '', '/animeVideo.php?sn=11591');

    const episodes = BahaPageAdapter.getEpisodeList();
    expect(BahaPageAdapter.getRawCurrentEpisode(episodes)).toBe(2);
    expect(getMinEpisode(episodes)).toBe(1);
    expect(getMaxEpisode(episodes)).toBe(2);
  });

  it('returns null for decimal episodes in getRawCurrentEpisode', () => {
    document.body.innerHTML = `
      <section class="season">
        <ul>
          <li class="playing"><a href="?sn=11602">12.5</a></li>
        </ul>
      </section>
    `;
    window.history.replaceState({}, '', '/animeVideo.php?sn=11602');

    const episodes = BahaPageAdapter.getEpisodeList();
    expect(BahaPageAdapter.getRawCurrentEpisode(episodes)).toBeNull();
  });

  it('falls back to document.title and single-ep fallback (1) when no season list exists', () => {
    document.title = '進撃の巨人 [5] 線上看 - 巴哈姆特動畫瘋';
    expect(parseEpisodeFromTitle(document.title)).toBe(5);
    expect(BahaPageAdapter.getRawCurrentEpisode([])).toBe(5);
    expect(getMinEpisode([], document.title)).toBe(5);
    expect(getMaxEpisode([], document.title)).toBe(5);

    document.title = '進撃の巨人 [12.5] 線上看';
    expect(parseEpisodeFromTitle(document.title)).toBe(12.5);
    expect(BahaPageAdapter.getRawCurrentEpisode([])).toBeNull();

    document.title = '劇場版 進撃の巨人';
    expect(parseEpisodeFromTitle(document.title)).toBeNull();
    expect(BahaPageAdapter.getRawCurrentEpisode([])).toBe(1);
  });
});
