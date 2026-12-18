import type { CastMember } from '../../schemas/anilist';
import type { ThemeSong } from '../../schemas/bahamut';
import { Log } from '../../utils/logger';
import type { HttpClient } from '../gm/gmHttp';

export interface SyoboiInfo {
  cast: CastMember[];
  song: ThemeSong[];
}

interface SyoboiTitleRecord {
  TID?: string;
  Title?: string;
  Comment?: string;
}

interface SyoboiTitleFullResponse {
  Titles?: Record<string, SyoboiTitleRecord>;
}

function getSyoboiSongType(heading: string): string | null {
  if (heading.includes('オープニング')) return 'OP';
  if (heading.includes('エンディング')) return 'ED';
  if (heading.includes('挿入歌')) return '插入曲';
  if (heading.includes('主題歌')) return '主題曲';
  return null;
}

export function parseSyoboiComment(comment: string): SyoboiInfo {
  const cast: CastMember[] = [];
  const song: ThemeSong[] = [];
  if (!comment) {
    return { cast, song };
  }

  let section: { kind: 'cast' } | { kind: 'song'; song: ThemeSong } | null = null;

  for (const rawLine of comment.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('*')) {
      const heading = line.replace(/^\*+/, '').trim();
      const songType = getSyoboiSongType(heading);

      if (heading.startsWith('キャスト')) {
        section = { kind: 'cast' };
      } else if (songType) {
        const quotedTitle = heading.match(/「(.*)」/)?.[1]?.trim();
        const fallbackTitle = heading
          .replace(
            /^(?:オープニングテーマ|オープニング|エンディングテーマ|エンディング|挿入歌|主題歌)\s*/,
            '',
          )
          .trim()
          .replace(/^「|」$/g, '');
        const title = quotedTitle || fallbackTitle;
        if (title) {
          const songItem: ThemeSong = {
            type: songType,
            title,
            singer: '-',
          };
          song.push(songItem);
          section = { kind: 'song', song: songItem };
        } else {
          section = null;
        }
      } else {
        section = null;
      }
      continue;
    }

    const match = line.match(/^:([^:]*):(.*)$/);
    if (!match || !section) continue;

    const [, key, value] = match;
    if (section.kind === 'cast') {
      const char = key.trim();
      const cv = value.trim();
      if (char && cv) {
        cast.push({ char, cv });
      }
    } else if (key.includes('歌') && section.song.singer === '-') {
      const singer = value.trim();
      if (singer) {
        section.song.singer = singer;
      }
    }
  }

  return { cast, song };
}

export class SyoboiClient {
  constructor(private readonly http: HttpClient) {}

  async fetchInfo(syoboiTid: string | number): Promise<SyoboiInfo | null> {
    const tid = String(syoboiTid || '').trim();
    if (!tid) {
      return null;
    }

    const url = `https://cal.syoboi.jp/json.php?Req=TitleFull&TID=${encodeURIComponent(tid)}`;

    try {
      const res = await this.http.request({ method: 'GET', url });
      if (res.status < 200 || res.status >= 300) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }

      const data = JSON.parse(res.responseText) as SyoboiTitleFullResponse;
      const titleRecord = data.Titles?.[tid];
      if (!titleRecord) {
        return null;
      }

      return parseSyoboiComment(titleRecord.Comment ?? '');
    } catch (e) {
      Log.error('Syoboi Fetch Error', e);
      return null;
    }
  }
}
