import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AniListClient } from '../../src/infra/api/anilistClient';
import { MalClient } from '../../src/infra/api/malClient';
import { parseSyoboiComment, SyoboiClient } from '../../src/infra/api/syoboiClient';
import { WikipediaClient } from '../../src/infra/api/wikipediaClient';
import { MappingRepository } from '../../src/infra/storage/mappingRepository';
import type { AniListMedia } from '../../src/schemas/anilist';
import { CreditsService } from '../../src/services/creditsService';
import { SessionStore } from '../../src/stores/sessionStore';
import { InMemoryStorage, MockHttpClient } from '../helpers/mocks';

describe('CreditsService, MalClient & SyoboiClient', () => {
  let storage: InMemoryStorage;
  let http: MockHttpClient;
  let repo: MappingRepository;
  let session: SessionStore;
  let anilist: AniListClient;
  let mal: MalClient;
  let syoboi: SyoboiClient;
  let wiki: WikipediaClient;
  let credits: CreditsService;

  beforeEach(() => {
    storage = new InMemoryStorage();
    http = new MockHttpClient();
    repo = new MappingRepository(storage, http);
    session = new SessionStore();
    anilist = new AniListClient({ http, getToken: () => 'test-token' });
    mal = new MalClient(http, repo);
    syoboi = new SyoboiClient(http);
    wiki = new WikipediaClient(http);
    credits = new CreditsService(session, anilist, mal, syoboi, wiki, repo);
  });

  it('MalClient.fetchSyoboiTid returns syoboiTid from MappingRepository even when idMal is absent', async () => {
    repo.upsertEntry({
      aniListId: 16498,
      title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
      type: 'TV',
      mappings: { syoboiTid: 2980 },
      sources: { baha: { bahaId: 953, episodes: { '1': 11590 } } },
    });

    const media: AniListMedia = {
      id: 16498,
      title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
    };

    const tid = await mal.fetchSyoboiTid(media);
    expect(tid).toBe('2980');
  });

  it('CreditsService prioritizes Syoboi cast and song when cachedMediaInfo lacks syoboiTid', async () => {
    repo.upsertEntry({
      aniListId: 16498,
      title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
      type: 'TV',
      mappings: { malId: 16498, syoboiTid: 2980 },
      sources: { baha: { bahaId: 953, episodes: { '1': 11590 } } },
    });

    session.activeRule.value = {
      aniId: 16498,
      title: '進撃の巨人',
      bahaStart: 1,
    };

    vi.spyOn(anilist, 'getMediaAndStatus').mockResolvedValue({
      id: 16498,
      idMal: 16498,
      title: { native: '進撃の巨人', romaji: 'Shingeki no Kyojin' },
      characters: {
        edges: [
          {
            role: 'MAIN',
            node: { name: { native: 'AniList Char' } },
            voiceActors: [{ id: 1, name: { native: 'AniList CV' } }],
          },
        ],
      },
    });

    const syoboiSpy = vi.spyOn(syoboi, 'fetchInfo').mockResolvedValue({
      cast: [{ char: 'エレン・イェーガー', cv: '梶裕貴' }],
      song: [{ type: 'OP', title: '紅蓮の弓矢', singer: 'Linked Horizon' }],
    });
    const malSongSpy = vi.spyOn(mal, 'fetchThemeSongs').mockResolvedValue([]);
    vi.spyOn(wiki, 'getZhWikiLinks').mockResolvedValue({});

    const result = await credits.getShowCreditsForActiveRule();

    expect(syoboiSpy).toHaveBeenCalledWith(2980);
    expect(malSongSpy).not.toHaveBeenCalled();
    expect(result?.creditsData.cast).toEqual([{ char: 'エレン・イェーガー', cv: '梶裕貴' }]);
    expect(result?.creditsData.song).toEqual([
      { type: 'OP', title: '紅蓮の弓矢', singer: 'Linked Horizon' },
    ]);
    expect(result?.creditsData.sources).toEqual(['https://cal.syoboi.jp/tid/2980']);
  });

  it('parseSyoboiComment parses cast and OP/ED/insert songs', () => {
    const comment = `
*オープニングテーマ「紅蓮の弓矢」
:作詞・作曲・歌:Linked Horizon
*エンディングテーマ「美しき残酷な世界」
:歌:日笠陽子
*挿入歌「Call your name」
*キャスト
:エレン・イェーガー:梶裕貴
:ミカサ・アッカーマン:石川由依
    `;

    const parsed = parseSyoboiComment(comment);
    expect(parsed.cast).toEqual([
      { char: 'エレン・イェーガー', cv: '梶裕貴' },
      { char: 'ミカサ・アッカーマン', cv: '石川由依' },
    ]);
    expect(parsed.song).toEqual([
      { type: 'OP', title: '紅蓮の弓矢', singer: 'Linked Horizon' },
      { type: 'ED', title: '美しき残酷な世界', singer: '日笠陽子' },
      { type: '插入曲', title: 'Call your name', singer: '-' },
    ]);
  });

  it('SyoboiClient.fetchInfo queries json.php TitleFull', async () => {
    http.handler = () => ({
      status: 200,
      statusText: 'OK',
      responseText: JSON.stringify({
        Titles: {
          '2980': {
            TID: '2980',
            Title: '進撃の巨人',
            Comment: '*キャスト\n:エレン:梶裕貴\n*オープニングテーマ「紅蓮の弓矢」\n:歌:Linked Horizon',
          },
        },
      }),
      response: '',
      responseHeaders: '',
    });

    const info = await syoboi.fetchInfo(2980);
    expect(http.requests[0].url).toBe('https://cal.syoboi.jp/json.php?Req=TitleFull&TID=2980');
    expect(info).toEqual({
      cast: [{ char: 'エレン', cv: '梶裕貴' }],
      song: [{ type: 'OP', title: '紅蓮の弓矢', singer: 'Linked Horizon' }],
    });
  });
});
