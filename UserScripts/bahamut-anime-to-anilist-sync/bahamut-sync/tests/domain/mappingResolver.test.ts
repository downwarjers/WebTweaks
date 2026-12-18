import { beforeEach, describe, expect, it } from 'vitest';
import { CONSTANTS } from '../../src/config/constants';
import { resolveMapping } from '../../src/domain/mappingResolver';
import { MappingRepository } from '../../src/infra/storage/mappingRepository';
import type { AniListMedia } from '../../src/schemas/anilist';
import type { MappingEntry, PageEpisodeItem } from '../../src/schemas/mapping';
import { InMemoryStorage, MockHttpClient } from '../helpers/mocks';

const samplePageEpisodes: PageEpisodeItem[] = [
  { sn: 11590, label: '1', numericEp: 1, isDecimal: false },
  { sn: 11591, label: '2', numericEp: 2, isDecimal: false },
  { sn: 11601, label: '12', numericEp: 12, isDecimal: false },
  { sn: 11602, label: '12.5', numericEp: 12.5, isDecimal: true },
  { sn: 11603, label: '13', numericEp: 13, isDecimal: false },
  { sn: 11604, label: '特別篇', numericEp: null, isDecimal: false },
];

const baseEntry: MappingEntry = {
  aniListId: 16498,
  title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
  type: 'TV',
  mappings: { malId: 16498 },
  sources: {
    baha: {
      bahaId: 953,
      episodes: {
        '1': 11590,
        '2': 11591,
      },
      skips: {
        '11602': {
          bahaEp: '12.5',
          type: 'RECAP',
          displayEp: 12,
          note: 'Recap',
        },
      },
    },
  },
};

describe('mappingResolver (4-tier resolution)', () => {
  let storage: InMemoryStorage;
  let repo: MappingRepository;

  beforeEach(() => {
    storage = new InMemoryStorage();
    repo = new MappingRepository(storage, new MockHttpClient());
  });

  it('Tier 1: returns SKIPPED when currentSn is in skips', async () => {
    repo.upsertEntry(baseEntry);

    const res = await resolveMapping(
      {
        bahaId: 953,
        currentSn: 11602,
        pageEpisodes: samplePageEpisodes,
      },
      repo,
    );

    expect(res.status).toBe('SKIPPED');
    if (res.status === 'SKIPPED') {
      expect(res.aniListId).toBe(16498);
      expect(res.skipInfo.type).toBe('RECAP');
      expect(res.skipInfo.bahaEp).toBe('12.5');
      expect(res.source).toBe('local');
    }
  });

  it('Tier 2: returns MAPPED when currentSn is already in episodes without missing page episodes', async () => {
    storage.set(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE, { '16498': baseEntry });

    const res = await resolveMapping(
      {
        bahaId: 953,
        currentSn: 11591,
        pageEpisodes: samplePageEpisodes.slice(0, 2),
      },
      repo,
    );

    expect(res.status).toBe('MAPPED');
    if (res.status === 'MAPPED') {
      expect(res.aniListId).toBe(16498);
      expect(res.episode).toBe(2);
      expect(res.source).toBe('remote');
    }
  });

  it('Tier 3a: returns UNMAPPED_SKIP_CANDIDATE for decimal or non-numeric episodes', async () => {
    const entryWithoutSkip: MappingEntry = {
      ...baseEntry,
      sources: {
        baha: {
          bahaId: 953,
          episodes: { '1': 11590, '2': 11591 },
        },
      },
    };
    repo.upsertEntry(entryWithoutSkip);

    const decimalRes = await resolveMapping(
      {
        bahaId: 953,
        currentSn: 11602,
        pageEpisodes: samplePageEpisodes,
      },
      repo,
    );
    expect(decimalRes.status).toBe('UNMAPPED_SKIP_CANDIDATE');

    const specialRes = await resolveMapping(
      {
        bahaId: 953,
        currentSn: 11604,
        pageEpisodes: samplePageEpisodes,
      },
      repo,
    );
    expect(specialRes.status).toBe('UNMAPPED_SKIP_CANDIDATE');
  });

  it('Tier 3b: auto-expands ongoing season within maxEp and saves to local DB', async () => {
    repo.upsertEntry(baseEntry);

    const mockChain: AniListMedia[] = [
      {
        id: 16498,
        title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
        format: 'TV',
        episodes: 25,
      },
    ];

    const res = await resolveMapping(
      {
        bahaId: 953,
        currentSn: 11601,
        pageEpisodes: samplePageEpisodes,
        getSequelChain: async () => mockChain,
      },
      repo,
    );

    expect(res.status).toBe('MAPPED');
    if (res.status === 'MAPPED') {
      expect(res.aniListId).toBe(16498);
      expect(res.episode).toBe(12);
      expect(res.source).toBe('local');
    }
    expect(repo.getEntry(16498)?.entry.sources.baha?.episodes['12']).toBe(11601);
  });

  it('Tier 3c: overflows into sequel entry when episode exceeds current season maxEp', async () => {
    repo.upsertEntry(baseEntry);

    const mockChain: AniListMedia[] = [
      {
        id: 16498,
        title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
        format: 'TV',
        episodes: 12,
      },
      {
        id: 20958,
        title: { native: '進撃の巨人 Season 2', romaji: 'Shingeki no Kyojin Season 2' },
        format: 'TV',
        episodes: 12,
        idMal: 25777,
      },
    ];

    const res = await resolveMapping(
      {
        bahaId: 953,
        currentSn: 11603,
        pageEpisodes: samplePageEpisodes,
        getSequelChain: async () => mockChain,
      },
      repo,
    );

    expect(res.status).toBe('MAPPED');
    if (res.status === 'MAPPED') {
      expect(res.aniListId).toBe(20958);
      expect(res.episode).toBe(1);
      expect(res.source).toBe('local');
    }
    expect(repo.getEntry(20958)?.entry.sources.baha?.episodes['1']).toBe(11603);
  });

  it('Tier 4: returns UNBOUND when bahaId is not in merged DB', async () => {
    const res = await resolveMapping(
      {
        bahaId: 99999,
        currentSn: 11590,
        pageEpisodes: samplePageEpisodes,
      },
      repo,
    );

    expect(res).toEqual({
      status: 'UNBOUND',
      sn: 11590,
    });
  });

  it('auto-fills all missing page episodes into local DB as delta even when watching an already-mapped episode', async () => {
    storage.set(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE, { '16498': baseEntry });
    const airingPageEpisodes: PageEpisodeItem[] = [
      { sn: 11590, label: '1', numericEp: 1, isDecimal: false },
      { sn: 11591, label: '2', numericEp: 2, isDecimal: false },
      { sn: 11600, label: '11', numericEp: 11, isDecimal: false },
      { sn: 11601, label: '12', numericEp: 12, isDecimal: false },
    ];
    const mockChain: AniListMedia[] = [
      {
        id: 16498,
        title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
        format: 'TV',
        episodes: 12,
      },
    ];

    const res = await resolveMapping(
      {
        bahaId: 953,
        currentSn: 11591,
        pageEpisodes: airingPageEpisodes,
        getSequelChain: async () => mockChain,
      },
      repo,
    );

    expect(res.status).toBe('MAPPED');
    if (res.status === 'MAPPED') {
      expect(res.episode).toBe(2);
      expect(res.source).toBe('merged');
    }

    const localEntry = repo.getLocalDb()['16498'] as MappingEntry;
    expect(localEntry.sources.baha?.episodes).toEqual({
      '11': 11600,
      '12': 11601,
    });

    const mergedEntry = repo.getEntry(16498)?.entry;
    expect(mergedEntry?.sources.baha?.episodes).toEqual({
      '1': 11590,
      '2': 11591,
      '11': 11600,
      '12': 11601,
    });
  });
});
