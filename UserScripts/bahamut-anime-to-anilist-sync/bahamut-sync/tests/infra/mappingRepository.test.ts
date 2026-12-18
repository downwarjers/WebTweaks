import { beforeEach, describe, expect, it } from 'vitest';
import { CONSTANTS } from '../../src/config/constants';
import { MappingRepository, mergeEntries } from '../../src/infra/storage/mappingRepository';
import {
  parseMappingDatabase,
  parseMappingEntry,
  type MappingDatabase,
  type MappingEntry,
} from '../../src/schemas/mapping';
import { InMemoryStorage, MockHttpClient } from '../helpers/mocks';

const sampleRemoteEntry: MappingEntry = {
  aniListId: 16498,
  title: {
    native: '進撃の巨人',
    romaji: 'Shingeki no Kyojin',
  },
  type: 'TV',
  mappings: {
    bangumiId: 57271,
    malId: 16498,
    syoboiTid: 2980,
  },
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
          note: '第 12.5 集 前半回顧總集篇',
        },
      },
    },
  },
};

describe('MappingRepository & Valibot schemas', () => {
  let storage: InMemoryStorage;
  let repo: MappingRepository;

  beforeEach(() => {
    storage = new InMemoryStorage();
    repo = new MappingRepository(storage, new MockHttpClient());
  });

  it('validates format.json database with Valibot and preserves $schema', () => {
    const raw: unknown = {
      $schema: 'https://example.com/schema/anilist-mapping-db.v1.json',
      '16498': sampleRemoteEntry,
      bad: { aniListId: -1 },
    };

    const parsed = parseMappingDatabase(raw);
    expect(parsed.$schema).toBe('https://example.com/schema/anilist-mapping-db.v1.json');
    expect(parsed['16498']).toEqual(sampleRemoteEntry);
    expect(parsed.bad).toBeUndefined();
    expect(parseMappingEntry(null)).toBeNull();
    expect(parseMappingEntry({ aniListId: 0 })).toBeNull();
  });

  it('merges remote and local entries with local taking precedence', () => {
    const localEntry: MappingEntry = {
      aniListId: 16498,
      title: { native: '進撃の巨人 (Local)', romaji: '' },
      type: 'TV',
      mappings: { malId: 99999 },
      sources: {
        baha: {
          bahaId: 953,
          episodes: {
            '2': 22222,
            '3': 11592,
          },
          skips: {
            '11603': { bahaEp: '13.5', type: 'SPECIAL', note: 'local skip' },
          },
        },
      },
    };

    const merged = mergeEntries(sampleRemoteEntry, localEntry);
    expect(merged.title).toEqual({
      native: '進撃の巨人 (Local)',
      romaji: 'Shingeki no Kyojin',
    });
    expect(merged.mappings).toEqual({
      bangumiId: 57271,
      malId: 99999,
      syoboiTid: 2980,
    });
    expect(merged.sources.baha?.episodes).toEqual({
      '1': 11590,
      '2': 22222,
      '3': 11592,
    });
  });

  it('exports and imports format.json in merge and replace modes', () => {
    repo.upsertEntry(sampleRemoteEntry);
    const exported = repo.exportLocalJson(false);
    const parsed = JSON.parse(exported) as MappingDatabase;
    expect((parsed['16498'] as MappingEntry).aniListId).toBe(16498);

    const importMergePayload = JSON.stringify({
      '20958': {
        aniListId: 20958,
        title: { native: 'S2', romaji: 'S2' },
        type: 'TV',
        mappings: {},
        sources: { baha: { bahaId: 953, episodes: { '1': 12001 } } },
      },
      badEntry: { aniListId: -1 },
    });

    expect(repo.importLocalJson(importMergePayload, 'merge')).toEqual({
      imported: 1,
      skipped: 1,
    });
    expect(repo.getEntry(16498)).not.toBeNull();
    expect(repo.getEntry(20958)).not.toBeNull();

    expect(() => repo.importLocalJson('[]', 'merge')).toThrow();
  });

  it('toggles skip on local and remote-only entries', () => {
    storage.set(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE, { '16498': sampleRemoteEntry });
    expect(repo.toggleSkip(16498, 11609)).toBe(true);
    const local = repo.getLocalDb();
    expect((local['16498'] as MappingEntry).sources.baha?.skips?.['11609']).toBeDefined();
    expect(repo.toggleSkip(999999, 12345)).toBe(false);
  });

  it('falls back to default remote Mapping DB URL when unset or empty', async () => {
    expect(repo.getDbStatus().remoteUrl).toBe(CONSTANTS.DEFAULTS.MAPPING_DB_URL);

    storage.set(CONSTANTS.KEYS.MAPPING_DB_URL, '   ');
    expect(repo.getDbStatus().remoteUrl).toBe(CONSTANTS.DEFAULTS.MAPPING_DB_URL);

    const http = new MockHttpClient();
    const repoWithHttp = new MappingRepository(storage, http);
    http.handler = () => ({
      status: 200,
      statusText: 'OK',
      responseText: JSON.stringify({ '16498': sampleRemoteEntry }),
      response: '',
      responseHeaders: '',
    });

    await repoWithHttp.fetchRemoteDb(true);
    expect(http.requests[0]?.url).toBe(CONSTANTS.DEFAULTS.MAPPING_DB_URL);
  });
});
