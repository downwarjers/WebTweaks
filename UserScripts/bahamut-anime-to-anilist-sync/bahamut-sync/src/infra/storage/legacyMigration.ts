import * as v from 'valibot';
import { CONSTANTS } from '../../config/constants';
import {
  LegacyBahaRuleSchema,
  type LegacyBahaRule,
  type MappingEntry,
  type PageEpisodeItem,
} from '../../schemas/mapping';
import { Log } from '../../utils/logger';
import type { StoragePort } from '../gm/gmStorage';
import type { MappingRepository } from './mappingRepository';

export function migrateLegacyBahaKey(
  bahaId: number,
  pageEpisodes: PageEpisodeItem[],
  storage: StoragePort,
  repo: MappingRepository,
  currentSn?: number | null,
): MappingEntry[] {
  const legacyKey = `${CONSTANTS.STORAGE_PREFIX}${bahaId}`;
  const raw = storage.get<unknown>(legacyKey, null);
  if (!Array.isArray(raw) || raw.length === 0) {
    return [];
  }

  const rules = raw
    .map((item) => v.safeParse(LegacyBahaRuleSchema, item))
    .filter((res): res is v.SafeParseResult<typeof LegacyBahaRuleSchema> & { success: true } => res.success)
    .map((res): LegacyBahaRule => res.output)
    .sort((a, b) => a.bahaStart - b.bahaStart);

  if (rules.length === 0) {
    storage.delete(legacyKey);
    return [];
  }

  const migratedEntries: MappingEntry[] = [];

  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    const nextRule = rules[i + 1];
    const mStart = rule.bahaStart;
    const mEnd = nextRule ? nextRule.bahaStart - 1 : Infinity;

    const episodes: Record<string, number> = {};
    for (const ep of pageEpisodes) {
      if (ep.isDecimal || ep.numericEp === null) continue;
      if (ep.numericEp >= mStart && ep.numericEp <= mEnd) {
        const aniEp = ep.numericEp - mStart + 1;
        episodes[String(aniEp)] = ep.sn;
      }
    }

    if (
      Object.keys(episodes).length === 0 &&
      pageEpisodes.length === 0 &&
      typeof currentSn === 'number' &&
      Number.isFinite(currentSn) &&
      rules.length === 1
    ) {
      episodes['1'] = currentSn;
    }

    const mappings: MappingEntry['mappings'] = {};
    if (typeof rule.malId === 'number' && Number.isFinite(rule.malId)) {
      mappings.malId = rule.malId;
    }
    if (typeof rule.syoboiTid === 'number' && Number.isFinite(rule.syoboiTid)) {
      mappings.syoboiTid = rule.syoboiTid;
    }

    migratedEntries.push({
      aniListId: rule.aniId,
      title: {
        native: rule.title || '',
        romaji: '',
      },
      type: 'TV',
      mappings,
      sources: {
        baha: {
          bahaId,
          episodes,
        },
      },
    });
  }

  if (migratedEntries.length > 0) {
    repo.upsertEntries(migratedEntries);
    Log.info(`Migrated ${migratedEntries.length} legacy entries for bahaId ${bahaId}`);
  }

  storage.delete(legacyKey);
  return migratedEntries;
}
