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

function collectKnownSns(
  bahaEntries: Array<{ entry: MappingEntry; source: MappingSourceType }>,
): Set<number> {
  const known = new Set<number>();
  for (const { entry } of bahaEntries) {
    const baha = entry.sources.baha;
    if (!baha) continue;
    for (const sn of Object.values(baha.episodes)) {
      known.add(sn);
    }
    if (baha.skips) {
      for (const snKey of Object.keys(baha.skips)) {
        const sn = Number(snKey);
        if (Number.isFinite(sn)) {
          known.add(sn);
        }
      }
    }
  }
  return known;
}

function createDeltaEntry(base: MappingEntry, bahaId: number, episodes: Record<string, number>): MappingEntry {
  return {
    aniListId: base.aniListId,
    title: { ...base.title },
    type: base.type,
    mappings: { ...base.mappings },
    sources: {
      baha: {
        bahaId,
        episodes,
      },
    },
  };
}

async function syncMissingPageEpisodes(
  store: MappingStorePort,
  bahaEntries: Array<{ entry: MappingEntry; source: MappingSourceType }>,
  bahaId: number,
  pageEpisodes: PageEpisodeItem[],
  getSequelChain?: (baseAniListId: number) => Promise<AniListMedia[]>,
): Promise<boolean> {
  if (pageEpisodes.length === 0) {
    return false;
  }

  const knownSns = collectKnownSns(bahaEntries);
  const missingItems = pageEpisodes.filter(
    (ep) => !ep.isDecimal && ep.numericEp !== null && !knownSns.has(ep.sn),
  );
  if (missingItems.length === 0) {
    return false;
  }

  const candidates = bahaEntries
    .map((item) => ({
      ...item,
      bahaStart: inferBahaStart(item.entry, pageEpisodes),
    }))
    .filter(
      (item): item is { entry: MappingEntry; source: MappingSourceType; bahaStart: number } =>
        item.bahaStart !== null,
    )
    .sort((a, b) => b.bahaStart - a.bahaStart);

  if (candidates.length === 0) {
    return false;
  }

  const chainCache = new Map<number, SeriesChainItem[]>();
  const getChainCached = async (aniListId: number): Promise<SeriesChainItem[] | null> => {
    if (!getSequelChain) return null;
    if (chainCache.has(aniListId)) {
      return chainCache.get(aniListId) ?? null;
    }
    try {
      const rawChain = await getSequelChain(aniListId);
      const chain: SeriesChainItem[] = rawChain.map((item) => ({ ...item }));
      chainCache.set(aniListId, chain);
      return chain;
    } catch (err) {
      Log.warn('Failed to fetch sequel chain while syncing missing episodes:', err);
      return null;
    }
  };

  const pendingDeltas = new Map<number, MappingEntry>();
  const addEpisodeDelta = (base: MappingEntry, aniEp: number, sn: number): void => {
    const existing = pendingDeltas.get(base.aniListId);
    if (existing?.sources.baha) {
      existing.sources.baha.episodes[String(aniEp)] = sn;
    } else {
      pendingDeltas.set(base.aniListId, createDeltaEntry(base, bahaId, { [String(aniEp)]: sn }));
    }
  };

  for (const epItem of missingItems) {
    if (epItem.numericEp === null) continue;
    const target = candidates.find((c) => epItem.numericEp !== null && epItem.numericEp >= c.bahaStart);
    if (!target) continue;

    const targetAniEp = epItem.numericEp - target.bahaStart + 1;
    const chain = await getChainCached(target.entry.aniListId);

    if (chain) {
      const chainMedia = chain.find((m) => m.id === target.entry.aniListId);
      const maxEp = chainMedia?.episodes ?? Infinity;

      if (targetAniEp <= maxEp) {
        addEpisodeDelta(target.entry, targetAniEp, epItem.sn);
        continue;
      }

      const uiState: Record<number, number | null> = {};
      for (const m of chain) {
        const existing = bahaEntries.find((e) => e.entry.aniListId === m.id);
        uiState[m.id] = existing ? inferBahaStart(existing.entry, pageEpisodes) : null;
      }
      calculateSeriesOffsets(chain, target.entry.aniListId, target.bahaStart, uiState);

      let matchedSequel = false;
      for (const m of chain) {
        if (typeof m.calculatedStart !== 'number' || !Number.isFinite(m.calculatedStart)) {
          continue;
        }
        const mStart = m.calculatedStart;
        const mEnd = m.episodes ? mStart + m.episodes - 1 : Infinity;
        if (epItem.numericEp >= mStart && epItem.numericEp <= mEnd) {
          const existingEntry = bahaEntries.find((e) => e.entry.aniListId === m.id)?.entry;
          const aniEp = epItem.numericEp - mStart + 1;
          if (existingEntry) {
            addEpisodeDelta(existingEntry, aniEp, epItem.sn);
          } else {
            const [newEntry] = buildEntriesFromChain({
              chain: [m],
              bahaId,
              pageEpisodes,
              currentSn: epItem.sn,
              existingDb: store.getLocalDb(),
            });
            if (newEntry) {
              addEpisodeDelta(newEntry, aniEp, epItem.sn);
            }
          }
          matchedSequel = true;
          break;
        }
      }

      if (!matchedSequel) {
        addEpisodeDelta(target.entry, targetAniEp, epItem.sn);
      }
    } else {
      addEpisodeDelta(target.entry, targetAniEp, epItem.sn);
    }
  }

  if (pendingDeltas.size === 0) {
    return false;
  }

  for (const deltaEntry of pendingDeltas.values()) {
    store.upsertEntry(deltaEntry);
  }
  return true;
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
        store.upsertEntry(createDeltaEntry(target.entry, bahaId, { [String(targetAniEp)]: currentSn }));
        const updated = store
          .getEntriesByBahaId(bahaId)
          .find((item) => item.entry.aniListId === target.entry.aniListId);
        return {
          status: 'MAPPED',
          sn: currentSn,
          episode: targetAniEp,
          aniListId: target.entry.aniListId,
          entry: updated?.entry ?? target.entry,
          source: updated?.source ?? 'local',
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

  store.upsertEntry(createDeltaEntry(target.entry, bahaId, { [String(targetAniEp)]: currentSn }));
  const updated = store
    .getEntriesByBahaId(bahaId)
    .find((item) => item.entry.aniListId === target.entry.aniListId);
  return {
    status: 'MAPPED',
    sn: currentSn,
    episode: targetAniEp,
    aniListId: target.entry.aniListId,
    entry: updated?.entry ?? target.entry,
    source: updated?.source ?? 'local',
  };
}

export async function resolveMapping(
  options: ResolveMappingOptions,
  store: MappingStorePort,
): Promise<MappingResolution> {
  const { bahaId, currentSn, pageEpisodes, currentEpisodeItem, getSequelChain } = options;
  let bahaEntries = store.getEntriesByBahaId(bahaId);

  if (bahaEntries.length === 0) {
    return {
      status: 'UNBOUND',
      sn: currentSn,
    };
  }

  const didSync = await syncMissingPageEpisodes(
    store,
    bahaEntries,
    bahaId,
    pageEpisodes,
    getSequelChain,
  );
  if (didSync) {
    bahaEntries = store.getEntriesByBahaId(bahaId);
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
