import type { AniListMedia } from '../schemas/anilist';
import type {
  MappingDatabase,
  MappingEntry,
  PageEpisodeItem,
  SeriesRule,
} from '../schemas/mapping';
import type { SeriesChainItem } from './seriesLogic';

export interface BuildEntriesOptions {
  chain: SeriesChainItem[];
  bahaId: number;
  pageEpisodes: PageEpisodeItem[];
  currentSn?: number | null;
  existingDb?: MappingDatabase;
  uiState?: Record<number, number | null | undefined>;
  replaceEpisodes?: boolean;
}

function buildEntryFromMedia(
  media: AniListMedia,
  bahaId: number,
  episodes: Record<string, number>,
  existingEntry?: MappingEntry,
  replaceEpisodes = false,
): MappingEntry {
  const mappings: MappingEntry['mappings'] = {
    ...(existingEntry?.mappings ?? {}),
  };
  if (typeof media.idMal === 'number' && Number.isFinite(media.idMal)) {
    mappings.malId = media.idMal;
  }
  if (typeof media.syoboiTid === 'number' && Number.isFinite(media.syoboiTid)) {
    mappings.syoboiTid = media.syoboiTid;
  }

  const existingSkips = existingEntry?.sources.baha?.skips;
  const mergedEpisodes: Record<string, number> = replaceEpisodes
    ? { ...episodes }
    : {
        ...(existingEntry?.sources.baha?.bahaId === bahaId ? existingEntry.sources.baha.episodes : {}),
        ...episodes,
      };

  return {
    aniListId: media.id,
    title: {
      native: media.title?.native || media.title?.romaji || existingEntry?.title.native || '',
      romaji: media.title?.romaji || media.title?.native || existingEntry?.title.romaji || '',
    },
    type: media.format || existingEntry?.type || 'TV',
    mappings,
    sources: {
      baha: {
        bahaId,
        episodes: mergedEpisodes,
        ...(existingSkips && Object.keys(existingSkips).length > 0
          ? { skips: { ...existingSkips } }
          : {}),
      },
    },
  };
}

export function buildEntriesFromChain(options: BuildEntriesOptions): MappingEntry[] {
  const { chain, bahaId, pageEpisodes, currentSn, existingDb, uiState, replaceEpisodes = false } =
    options;
  const hasUiState = Boolean(uiState && Object.keys(uiState).length > 0);
  const entries: MappingEntry[] = [];

  for (const item of chain) {
    if (hasUiState && uiState && !Object.prototype.hasOwnProperty.call(uiState, item.id)) {
      continue;
    }

    const mStart = item.calculatedStart;
    if (typeof mStart !== 'number' || !Number.isFinite(mStart)) {
      continue;
    }

    const mEnd = item.episodes ? mStart + item.episodes - 1 : Infinity;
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
      typeof currentSn === 'number' &&
      Number.isFinite(currentSn) &&
      (pageEpisodes.length === 0 || item.episodes === 1 || item.format === 'MOVIE')
    ) {
      episodes['1'] = currentSn;
    }

    const rawExisting = existingDb?.[String(item.id)];
    const existingEntry =
      rawExisting && typeof rawExisting !== 'string' ? rawExisting : undefined;

    entries.push(buildEntryFromMedia(item, bahaId, episodes, existingEntry, replaceEpisodes));
  }

  return entries;
}

export function buildSingleEntry(
  media: AniListMedia,
  bahaId: number,
  pageEpisodes: PageEpisodeItem[],
  anchorStart = 1,
  currentSn?: number | null,
  existingDb?: MappingDatabase,
): MappingEntry {
  const [entry] = buildEntriesFromChain({
    chain: [{ ...media, calculatedStart: anchorStart }],
    bahaId,
    pageEpisodes,
    currentSn,
    existingDb,
  });
  return entry;
}

export function inferBahaStart(
  entry: MappingEntry,
  pageEpisodes: PageEpisodeItem[],
): number | null {
  const episodes = entry.sources.baha?.episodes;
  if (!episodes) return null;

  const snToPageEp = new Map<number, PageEpisodeItem>();
  for (const ep of pageEpisodes) {
    snToPageEp.set(ep.sn, ep);
  }

  for (const [aniEpStr, sn] of Object.entries(episodes)) {
    const aniEp = Number(aniEpStr);
    if (!Number.isFinite(aniEp)) continue;
    const pageEp = snToPageEp.get(sn);
    if (pageEp && !pageEp.isDecimal && pageEp.numericEp !== null) {
      return pageEp.numericEp - aniEp + 1;
    }
  }

  return null;
}

export function entriesToSeriesRules(
  entries: MappingEntry[],
  pageEpisodes: PageEpisodeItem[],
): SeriesRule[] {
  const rules: SeriesRule[] = entries.map((entry) => ({
    aniId: entry.aniListId,
    title: entry.title.native || entry.title.romaji || String(entry.aniListId),
    malId: entry.mappings.malId ?? null,
    syoboiTid: entry.mappings.syoboiTid ?? null,
    bahaStart: inferBahaStart(entry, pageEpisodes) ?? 1,
    format: entry.type,
  }));

  rules.sort((a, b) => b.bahaStart - a.bahaStart);
  return rules;
}
