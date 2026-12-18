import type { AniListMedia, CastMember } from '../schemas/anilist';

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;',
};

export function deepSanitize<T>(input: T): T {
  if (typeof input === 'string') {
    return input.replace(/[&<>"']/g, (m) => ESCAPE_MAP[m]) as unknown as T;
  }
  if (Array.isArray(input)) {
    return input.map((item) => deepSanitize(item)) as unknown as T;
  }
  if (typeof input === 'object' && input !== null) {
    const newObj: Record<string, unknown> = {};
    for (const key of Object.keys(input)) {
      newObj[key] = deepSanitize((input as Record<string, unknown>)[key]);
    }
    return newObj as T;
  }
  return input;
}

export function decodeHTML(html: string | null | undefined): string {
  if (!html) return '';
  if (typeof document !== 'undefined') {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  }
  return html
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'");
}

export function extractDomain(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

export function extractCast(mediaData: AniListMedia | null | undefined): CastMember[] {
  if (!mediaData?.characters?.edges) return [];

  return mediaData.characters.edges
    .map((edge): CastMember | null => {
      const charName = edge.node?.name?.native || edge.node?.name?.full || '未知角色';
      const actor = edge.voiceActors?.[0];
      if (!actor) return null;

      const cvName = actor.name?.native || actor.name?.full || '未知聲優';
      return {
        char: charName,
        cv: cvName,
        role: edge.role,
      };
    })
    .filter((item): item is CastMember => item !== null);
}

export function getSourceName(url: string | null | undefined): string {
  if (!url) return '未知來源';

  if (url.includes('syoboi.jp')) return 'しょぼいカレンダー';
  if (url.includes('myanimelist.net')) return 'MyAnimeList';
  if (url.includes('anilist.co')) return 'AniList';

  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '外部來源';
  }
}
