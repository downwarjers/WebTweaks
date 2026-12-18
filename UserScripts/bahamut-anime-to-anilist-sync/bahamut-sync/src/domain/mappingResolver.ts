import type { AniListMedia } from '../schemas/anilist';
import type {
  MappingDatabase,
  MappingEntry,
  MappingResolution,
  MappingSourceType,
  PageEpisodeItem,
} from '../schemas/mapping';
import { Log } from '../utils/logger';
import { buildEntriesFromChain, inferBahaStart } from './seriesBuilder';
import { calculateSeriesOffsets, type SeriesChainItem } from './seriesLogic';

export interface MappingStorePort {
  getEntriesByBahaId(bahaId: number): Array<{ entry: MappingEntry; source: MappingSourceType }>;
  getLocalDb(): MappingDatabase;
  upsertEntry(entry: MappingEntry): void;
}

export interface ResolveMappingOptions {
  bahaId: number;
  currentSn: number;
  pageEpisodes: PageEpisodeItem[];
  currentEpisodeItem?: PageEpisodeItem | null;
  getSequelChain?: (baseAniListId: number) => Promise<AniListMedia[]>;
}

function findEntryEpisodeForSn(entry: MappingEntry, sn: number): number | null {
  const episodes = entry.sources.baha?.episodes;
  if (!episodes) return null;

  for (const [epStr, mappedSn] of Object.entries(episodes)) {
    if (mappedSn === sn) {
      const epNum = Number(epStr);
      if (Number.isFinite(epNum)) {
        return epNum;
      }
    }
  }
  return null;
}

async function tryAutoExpandOrOverflow(
  store: MappingStorePort,
  bahaEntries: Array<{ entry: MappingEntry; source: MappingSourceType }>,
  bahaId: number,
  currentSn: number,
  epItem: PageEpisodeItem,
  pageEpisodes: PageEpisodeItem[],
  getSequelChain?: (baseAniListId: number) => Promise<AniListMedia[]>,
): Promise<MappingResolution | null> {
  if (epItem.isDecimal || epItem.numericEp === null) {
    return null;
  }

  const candidates = bahaEntries
    .map((item) => ({
      ...item,
      bahaStart: inferBahaStart(item.entry, pageEpisodes),
    }))
    .filter(
      (item): item is { entry: MappingEntry; source: MappingSourceType; bahaStart: number } =>
        item.bahaStart !== null && epItem.numericEp !== null && epItem.numericEp >= item.bahaStart,
    )
    .sort((a, b) => b.bahaStart - a.bahaStart);

  if (candidates.length === 0) {
    return null;
  }

  const target = candidates[0];
  const targetAniEp = epItem.numericEp - target.bahaStart + 1;

  if (getSequelChain) {
    try {
      const rawChain = await getSequelChain(target.entry.aniListId);
      const chain: SeriesChainItem[] = rawChain.map((item) => ({ ...item }));
      const chainMedia = chain.find((m) => m.id === target.entry.aniListId);
      const maxEp = chainMedia?.episodes ?? Infinity;

      if (targetAniEp <= maxEp) {
        const updatedEntry: MappingEntry = {
          ...target.entry,
          sources: {
            baha: {
              bahaId,
              episodes: {
                ...(target.entry.sources.baha?.episodes ?? {}),
                [String(targetAniEp)]: currentSn,
              },
              ...(target.entry.sources.baha?.skips
                ? { skips: { ...target.entry.sources.baha.skips } }
                : {}),
            },
          },
        };
        store.upsertEntry(updatedEntry);
        return {
          status: 'MAPPED',
          sn: currentSn,
          episode: targetAniEp,
          aniListId: updatedEntry.aniListId,
          entry: updatedEntry,
          source: 'local',
        };
      }

      const uiState: Record<number, number | null> = {};
      for (const m of chain) {
        const existing = bahaEntries.find((e) => e.entry.aniListId === m.id);
        uiState[m.id] = existing ? inferBahaStart(existing.entry, pageEpisodes) : null;
      }

      calculateSeriesOffsets(chain, target.entry.aniListId, target.bahaStart, uiState);

      for (const m of chain) {
        const alreadyExists = bahaEntries.some((e) => e.entry.aniListId === m.id);
        if (
          alreadyExists ||
          typeof m.calculatedStart !== 'number' ||
          !Number.isFinite(m.calculatedStart)
        ) {
          continue;
        }
        const mStart = m.calculatedStart;
        const mEnd = m.episodes ? mStart + m.episodes - 1 : Infinity;
        if (epItem.numericEp >= mStart && epItem.numericEp <= mEnd) {
          const [newEntry] = buildEntriesFromChain({
            chain: [m],
            bahaId,
            pageEpisodes,
            currentSn,
            existingDb: store.getLocalDb(),
          });
          if (newEntry) {
            store.upsertEntry(newEntry);
            return {
              status: 'MAPPED',
              sn: currentSn,
              episode: epItem.numericEp - mStart + 1,
              aniListId: newEntry.aniListId,
              entry: newEntry,
              source: 'local',
            };
          }
        }
      }
    } catch (err) {
      Log.warn('Failed to check sequel overflow in Tier 3:', err);
    }
  }

  const fallbackEntry: MappingEntry = {
    ...target.entry,
    sources: {
      baha: {
        bahaId,
        episodes: {
          ...(target.entry.sources.baha?.episodes ?? {}),
          [String(targetAniEp)]: currentSn,
        },
        ...(target.entry.sources.baha?.skips
          ? { skips: { ...target.entry.sources.baha.skips } }
          : {}),
      },
    },
  };
  store.upsertEntry(fallbackEntry);
  return {
    status: 'MAPPED',
    sn: currentSn,
    episode: targetAniEp,
    aniListId: fallbackEntry.aniListId,
    entry: fallbackEntry,
    source: 'local',
  };
}

export async function resolveMapping(
  options: ResolveMappingOptions,
  store: MappingStorePort,
): Promise<MappingResolution> {
  const { bahaId, currentSn, pageEpisodes, currentEpisodeItem, getSequelChain } = options;
  const bahaEntries = store.getEntriesByBahaId(bahaId);

  if (bahaEntries.length === 0) {
    return {
      status: 'UNBOUND',
      sn: currentSn,
    };
  }

  const snKey = String(currentSn);

  // Tier 1: Check skips[currentSn]
  for (const { entry, source } of bahaEntries) {
    const skipInfo = entry.sources.baha?.skips?.[snKey];
    if (skipInfo) {
      return {
        status: 'SKIPPED',
        sn: currentSn,
        skipInfo,
        entry,
        aniListId: entry.aniListId,
        source,
      };
    }
  }

  // Tier 2: Check episodes where sn === currentSn
  for (const { entry, source } of bahaEntries) {
    const episode = findEntryEpisodeForSn(entry, currentSn);
    if (episode !== null) {
      return {
        status: 'MAPPED',
        sn: currentSn,
        episode,
        aniListId: entry.aniListId,
        entry,
        source,
      };
    }
  }

  // Tier 3: bahaId exists in merged DB, but currentSn is not mapped
  const epItem: PageEpisodeItem = currentEpisodeItem ??
    pageEpisodes.find((e) => e.sn === currentSn) ?? {
      sn: currentSn,
      label: String(currentSn),
      numericEp: null,
      isDecimal: false,
    };

  if (epItem.isDecimal || epItem.numericEp === null) {
    const primary = bahaEntries[0];
    return {
      status: 'UNMAPPED_SKIP_CANDIDATE',
      sn: currentSn,
      episodeItem: epItem,
      entry: primary.entry,
      aniListId: primary.entry.aniListId,
      source: primary.source,
    };
  }

  const expanded = await tryAutoExpandOrOverflow(
    store,
    bahaEntries,
    bahaId,
    currentSn,
    epItem,
    pageEpisodes,
    getSequelChain,
  );
  if (expanded) {
    return expanded;
  }

  const primary = bahaEntries[0];
  return {
    status: 'UNMAPPED_SKIP_CANDIDATE',
    sn: currentSn,
    episodeItem: epItem,
    entry: primary.entry,
    aniListId: primary.entry.aniListId,
    source: primary.source,
  };
}
