import type { AniListMedia } from '../schemas/anilist';

export type SeriesChainItem = AniListMedia & {
  calculatedStart?: number;
};

export function calculateSeriesOffsets(
  chain: SeriesChainItem[],
  targetId: number,
  anchorStart: number,
  uiState: Record<number, number | null | undefined> = {},
): SeriesChainItem[] {
  const anchorIndex = chain.findIndex((m) => m.id === targetId);
  if (anchorIndex === -1) {
    return chain;
  }

  let baseStart = anchorStart;
  if (uiState[targetId] !== undefined && uiState[targetId] !== null) {
    baseStart = uiState[targetId] as number;
  }
  chain[anchorIndex].calculatedStart = baseStart;

  let nextValidStart = chain[anchorIndex].calculatedStart ?? baseStart;
  for (let i = anchorIndex - 1; i >= 0; i--) {
    const current = chain[i];
    const epCount = current.episodes ?? 12;

    if (uiState[current.id] !== undefined && uiState[current.id] !== null) {
      current.calculatedStart = uiState[current.id] as number;
    } else {
      current.calculatedStart = nextValidStart - epCount;
    }

    const isRuleActive =
      Object.keys(uiState).length === 0 ||
      Object.prototype.hasOwnProperty.call(uiState, current.id) ||
      current.id === targetId;
    if (isRuleActive) {
      nextValidStart = current.calculatedStart;
    }
  }

  let prevValidStart = chain[anchorIndex].calculatedStart ?? baseStart;
  let prevValidEpisodes = chain[anchorIndex].episodes || Infinity;

  for (let i = anchorIndex + 1; i < chain.length; i++) {
    const current = chain[i];

    if (uiState[current.id] !== undefined && uiState[current.id] !== null) {
      current.calculatedStart = uiState[current.id] as number;
    } else if (prevValidEpisodes === Infinity) {
      current.calculatedStart = Infinity;
    } else {
      current.calculatedStart = prevValidStart + prevValidEpisodes;
    }

    const isRuleActive =
      Object.keys(uiState).length === 0 ||
      Object.prototype.hasOwnProperty.call(uiState, current.id) ||
      current.id === targetId;
    if (isRuleActive) {
      prevValidStart = current.calculatedStart;
      prevValidEpisodes = current.episodes || Infinity;
    }
  }

  return chain;
}
