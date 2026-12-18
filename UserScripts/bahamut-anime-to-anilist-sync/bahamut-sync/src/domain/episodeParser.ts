import type { PageEpisodeItem } from '../schemas/mapping';

export function extractSnFromHref(href: string): number | null {
  const match = href.match(/(?:[?&]|^)sn=(\d+)/);
  if (!match) return null;
  const sn = parseInt(match[1], 10);
  return Number.isFinite(sn) && sn > 0 ? sn : null;
}

export function parseEpisodeLabel(label: string): { numericEp: number | null; isDecimal: boolean } {
  const trimmed = label.trim();
  if (/^\d+$/.test(trimmed)) {
    return { numericEp: parseInt(trimmed, 10), isDecimal: false };
  }
  if (/^\d+\.\d+$/.test(trimmed)) {
    return { numericEp: parseFloat(trimmed), isDecimal: true };
  }
  return { numericEp: null, isDecimal: false };
}

export function parseEpisodeFromTitle(title: string): number | null {
  const match = title.match(/\[(\d+(?:\.\d+)?)\]/);
  return match ? parseFloat(match[1]) : null;
}

export function getIntegerEpisodes(pageEpisodes: PageEpisodeItem[]): number[] {
  return pageEpisodes
    .filter((ep) => !ep.isDecimal && ep.numericEp !== null)
    .map((ep) => ep.numericEp as number);
}

export function getMinEpisode(pageEpisodes: PageEpisodeItem[], pageTitle = ''): number | null {
  const eps = getIntegerEpisodes(pageEpisodes);
  if (eps.length > 0) {
    return Math.min(...eps);
  }
  const titleEp = parseEpisodeFromTitle(pageTitle);
  return titleEp !== null ? Math.ceil(titleEp) : null;
}

export function getMaxEpisode(pageEpisodes: PageEpisodeItem[], pageTitle = ''): number | null {
  const eps = getIntegerEpisodes(pageEpisodes);
  if (eps.length > 0) {
    return Math.max(...eps);
  }
  const titleEp = parseEpisodeFromTitle(pageTitle);
  return titleEp !== null ? Math.ceil(titleEp) : null;
}
