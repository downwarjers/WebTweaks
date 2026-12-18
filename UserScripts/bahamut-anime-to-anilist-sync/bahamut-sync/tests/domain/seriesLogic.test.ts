import { describe, expect, it } from 'vitest';
import {
  buildEntriesFromChain,
  buildSingleEntry,
  entriesToSeriesRules,
  inferBahaStart,
} from '../../src/domain/seriesBuilder';
import { calculateSeriesOffsets, type SeriesChainItem } from '../../src/domain/seriesLogic';
import type { AniListMedia } from '../../src/schemas/anilist';
import type { MappingDatabase, PageEpisodeItem } from '../../src/schemas/mapping';

const season1: AniListMedia = {
  id: 16498,
  idMal: 16498,
  syoboiTid: 2980,
  title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
  format: 'TV',
  episodes: 12,
};

const season2: AniListMedia = {
  id: 20958,
  idMal: 25777,
  syoboiTid: 4450,
  title: { native: '進撃の巨人 Season 2', romaji: 'Shingeki no Kyojin Season 2' },
  format: 'TV',
  episodes: 12,
};

const season3: AniListMedia = {
  id: 99147,
  idMal: 35760,
  title: { native: '進撃の巨人 Season 3', romaji: 'Shingeki no Kyojin Season 3' },
  format: 'TV',
  episodes: null,
};

describe('seriesLogic & seriesBuilder', () => {
  describe('calculateSeriesOffsets', () => {
    it('calculates forward and backward offsets from an anchor season', () => {
      const chain: SeriesChainItem[] = [{ ...season1 }, { ...season2 }, { ...season3 }];

      calculateSeriesOffsets(chain, 20958, 13);

      expect(chain[0].calculatedStart).toBe(1);
      expect(chain[1].calculatedStart).toBe(13);
      expect(chain[2].calculatedStart).toBe(25);
    });

    it('respects uiState overrides and propagates Infinity when episode count is unknown', () => {
      const chain: SeriesChainItem[] = [{ ...season1, episodes: null }, { ...season2 }];

      calculateSeriesOffsets(chain, 16498, 1);
      expect(chain[0].calculatedStart).toBe(1);
      expect(chain[1].calculatedStart).toBe(Infinity);

      const chainWithOverride: SeriesChainItem[] = [{ ...season1 }, { ...season2 }];
      calculateSeriesOffsets(chainWithOverride, 16498, 1, {
        16498: 1,
        20958: 20,
      });
      expect(chainWithOverride[1].calculatedStart).toBe(20);
    });
  });

  describe('buildEntriesFromChain & buildSingleEntry', () => {
    const pageEpisodes: PageEpisodeItem[] = [
      { sn: 11590, label: '1', numericEp: 1, isDecimal: false },
      { sn: 11591, label: '2', numericEp: 2, isDecimal: false },
      { sn: 11602, label: '12.5', numericEp: 12.5, isDecimal: true },
      { sn: 12001, label: '13', numericEp: 13, isDecimal: false },
      { sn: 12002, label: '14', numericEp: 14, isDecimal: false },
    ];

    it('builds strict format.json entries without bahaStart and skips decimal episodes', () => {
      const chain: SeriesChainItem[] = [{ ...season1 }, { ...season2 }];
      calculateSeriesOffsets(chain, 16498, 1);

      const entries = buildEntriesFromChain({
        chain,
        bahaId: 953,
        pageEpisodes,
      });

      expect(entries).toHaveLength(2);
      expect(entries[0]).toEqual({
        aniListId: 16498,
        title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
        type: 'TV',
        mappings: { malId: 16498, syoboiTid: 2980 },
        sources: {
          baha: {
            bahaId: 953,
            episodes: { '1': 11590, '2': 11591 },
          },
        },
      });
      expect(entries[1].sources.baha?.episodes).toEqual({
        '1': 12001,
        '2': 12002,
      });
    });

    it('falls back to episode "1": currentSn for MOVIE or empty pageEpisodes', () => {
      const movieMedia: AniListMedia = {
        id: 32397,
        title: { native: '劇場版', romaji: 'Movie' },
        format: 'MOVIE',
        episodes: 1,
      };

      const entry = buildSingleEntry(movieMedia, 953, [], 1, 95993);
      expect(entry.sources.baha?.episodes).toEqual({ '1': 95993 });
    });

    it('preserves existing skips and episodes from existingDb', () => {
      const existingDb: MappingDatabase = {
        '16498': {
          aniListId: 16498,
          title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
          type: 'TV',
          mappings: { bangumiId: 57271 },
          sources: {
            baha: {
              bahaId: 953,
              episodes: { '3': 11592 },
              skips: {
                '11602': { bahaEp: '12.5', type: 'RECAP' },
              },
            },
          },
        },
      };

      const entry = buildSingleEntry(season1, 953, pageEpisodes, 1, null, existingDb);
      expect(entry.mappings.bangumiId).toBe(57271);
      expect(entry.sources.baha?.episodes).toEqual({
        '1': 11590,
        '2': 11591,
        '3': 11592,
      });
      expect(entry.sources.baha?.skips?.['11602']).toEqual({
        bahaEp: '12.5',
        type: 'RECAP',
      });
    });

    it('infers bahaStart in memory and converts entries to SeriesRule[]', () => {
      const chain: SeriesChainItem[] = [{ ...season1 }, { ...season2 }];
      calculateSeriesOffsets(chain, 16498, 1);
      const entries = buildEntriesFromChain({ chain, bahaId: 953, pageEpisodes });

      expect(inferBahaStart(entries[0], pageEpisodes)).toBe(1);
      expect(inferBahaStart(entries[1], pageEpisodes)).toBe(13);

      const rules = entriesToSeriesRules(entries, pageEpisodes);
      expect(rules[0].aniId).toBe(20958);
      expect(rules[0].bahaStart).toBe(13);
      expect(rules[1].aniId).toBe(16498);
      expect(rules[1].bahaStart).toBe(1);
    });
  });
});
