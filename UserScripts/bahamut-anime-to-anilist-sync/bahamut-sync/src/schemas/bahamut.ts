import type { CastMember, FuzzyDate } from './anilist';

export interface BahaDateInfo {
  str: string | null;
  obj: FuzzyDate | null;
}

export interface BahaData {
  nameJp: string;
  nameEn: string;
  site: string;
  dateJP: BahaDateInfo;
  dateTW: BahaDateInfo;
}

export interface ThemeSong {
  type: string;
  title: string;
  singer: string;
}

export interface WikiLinkInfo {
  url: string;
  label: string;
}

export interface CreditsData {
  cast: CastMember[];
  song: ThemeSong[];
  sources: string[];
}

export interface SyoboiChallengeInfo {
  blocked: boolean;
  tid: string | number;
  url: string;
}

export interface ShowCreditsResult {
  creditsData: CreditsData;
  wikiMap: Record<string, WikiLinkInfo>;
  cacheKey: string;
  syoboiChallenge?: SyoboiChallengeInfo;
}
