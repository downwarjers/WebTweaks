import { CONSTANTS } from '../../config/constants';
import type { MappingStorePort } from '../../domain/mappingResolver';
import {
  parseMappingDatabase,
  parseMappingEntry,
  type BahaSourceMapping,
  type MappingDatabase,
  type MappingDbStatus,
  type MappingEntry,
  type MappingSourceType,
  type SkipInfo,
} from '../../schemas/mapping';
import { Log } from '../../utils/logger';
import type { HttpClient } from '../gm/gmHttp';
import type { StoragePort } from '../gm/gmStorage';

export function mergeEntries(remote: MappingEntry, local: MappingEntry): MappingEntry {
  const mergedMappings: MappingEntry['mappings'] = {
    ...remote.mappings,
    ...local.mappings,
  };

  let mergedBaha: BahaSourceMapping | undefined;
  const remoteBaha = remote.sources.baha;
  const localBaha = local.sources.baha;

  if (remoteBaha && localBaha) {
    const mergedSkips: Record<string, SkipInfo> = {
      ...(remoteBaha.skips ?? {}),
      ...(localBaha.skips ?? {}),
    };
    mergedBaha = {
      bahaId: localBaha.bahaId ?? remoteBaha.bahaId,
      episodes: {
        ...remoteBaha.episodes,
        ...localBaha.episodes,
      },
      ...(Object.keys(mergedSkips).length > 0 ? { skips: mergedSkips } : {}),
    };
  } else if (localBaha) {
    mergedBaha = {
      bahaId: localBaha.bahaId,
      episodes: { ...localBaha.episodes },
      ...(localBaha.skips ? { skips: { ...localBaha.skips } } : {}),
    };
  } else if (remoteBaha) {
    mergedBaha = {
      bahaId: remoteBaha.bahaId,
      episodes: { ...remoteBaha.episodes },
      ...(remoteBaha.skips ? { skips: { ...remoteBaha.skips } } : {}),
    };
  }

  return {
    aniListId: local.aniListId,
    title: {
      native: local.title.native || remote.title.native,
      romaji: local.title.romaji || remote.title.romaji,
    },
    type: local.type || remote.type,
    mappings: mergedMappings,
    sources: mergedBaha ? { baha: mergedBaha } : {},
  };
}

function getDatabaseEntries(db: MappingDatabase): MappingEntry[] {
  const entries: MappingEntry[] = [];
  for (const [key, value] of Object.entries(db)) {
    if (key === '$schema' || typeof value === 'string' || !value) continue;
    entries.push(value);
  }
  return entries;
}

function cloneEntry(entry: MappingEntry): MappingEntry {
  return parseMappingEntry(entry) ?? entry;
}

export class MappingRepository implements MappingStorePort {
  constructor(
    private readonly storage: StoragePort,
    private readonly http: HttpClient,
  ) {}

  getLocalDb(): MappingDatabase {
    const raw = this.storage.get<unknown>(CONSTANTS.KEYS.LOCAL_MAPPING_DB, {});
    return parseMappingDatabase(raw);
  }

  saveLocalDb(db: MappingDatabase): void {
    const clean = parseMappingDatabase(db);
    this.storage.set(CONSTANTS.KEYS.LOCAL_MAPPING_DB, clean);
  }

  getRemoteDb(): MappingDatabase {
    const raw = this.storage.get<unknown>(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE, {});
    return parseMappingDatabase(raw);
  }

  getMergedDb(): MappingDatabase {
    const remote = this.getRemoteDb();
    const local = this.getLocalDb();
    const merged: MappingDatabase = {};

    if (local.$schema || remote.$schema) {
      merged.$schema = local.$schema ?? remote.$schema;
    }

    for (const entry of getDatabaseEntries(remote)) {
      merged[String(entry.aniListId)] = cloneEntry(entry);
    }

    for (const localEntry of getDatabaseEntries(local)) {
      const key = String(localEntry.aniListId);
      const remoteEntry = merged[key];
      if (remoteEntry && typeof remoteEntry !== 'string') {
        merged[key] = mergeEntries(remoteEntry, localEntry);
      } else {
        merged[key] = cloneEntry(localEntry);
      }
    }

    return merged;
  }

  private getEffectiveRemoteUrl(): string {
    const raw = this.storage.get<string>(
      CONSTANTS.KEYS.MAPPING_DB_URL,
      CONSTANTS.DEFAULTS.MAPPING_DB_URL,
    );
    return raw && raw.trim() ? raw.trim() : CONSTANTS.DEFAULTS.MAPPING_DB_URL;
  }

  async fetchRemoteDb(force = false): Promise<MappingDatabase> {
    const url = this.getEffectiveRemoteUrl();

    const fetchedAt = this.storage.get<number | null>(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT, null);
    const now = Date.now();
    if (
      !force &&
      typeof fetchedAt === 'number' &&
      now - fetchedAt < CONSTANTS.MAPPING_DB_CACHE_TTL_MS
    ) {
      const cached = this.getRemoteDb();
      if (getDatabaseEntries(cached).length > 0) {
        return cached;
      }
    }

    try {
      const res = await this.http.request<string>({
        method: 'GET',
        url: url.trim(),
        timeout: 15000,
      });
      if (res.status < 200 || res.status >= 300) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      const parsed: unknown = JSON.parse(res.responseText);
      const clean = parseMappingDatabase(parsed);
      this.storage.set(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE, clean);
      this.storage.set(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT, now);
      return clean;
    } catch (err) {
      Log.error('Failed to fetch remote mapping DB:', err);
      throw err;
    }
  }

  clearRemoteCache(): void {
    this.storage.delete(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE);
    this.storage.delete(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT);
  }

  getEntry(aniListId: number): { entry: MappingEntry; source: MappingSourceType } | null {
    const key = String(aniListId);
    const local = this.getLocalDb();
    const remote = this.getRemoteDb();
    const localEntry = local[key];
    const remoteEntry = remote[key];

    const hasLocal = Boolean(localEntry && typeof localEntry !== 'string');
    const hasRemote = Boolean(remoteEntry && typeof remoteEntry !== 'string');

    if (hasLocal && hasRemote) {
      return {
        entry: mergeEntries(remoteEntry as MappingEntry, localEntry as MappingEntry),
        source: 'merged',
      };
    }
    if (hasLocal) {
      return { entry: cloneEntry(localEntry as MappingEntry), source: 'local' };
    }
    if (hasRemote) {
      return { entry: cloneEntry(remoteEntry as MappingEntry), source: 'remote' };
    }
    return null;
  }

  getEntriesByBahaId(
    bahaId: number,
  ): Array<{ entry: MappingEntry; source: MappingSourceType }> {
    const local = this.getLocalDb();
    const remote = this.getRemoteDb();
    const merged = this.getMergedDb();
    const results: Array<{ entry: MappingEntry; source: MappingSourceType }> = [];

    for (const entry of getDatabaseEntries(merged)) {
      if (entry.sources.baha?.bahaId !== bahaId) continue;
      const key = String(entry.aniListId);
      const hasLocal = Boolean(local[key] && typeof local[key] !== 'string');
      const hasRemote = Boolean(remote[key] && typeof remote[key] !== 'string');
      const source: MappingSourceType =
        hasLocal && hasRemote ? 'merged' : hasLocal ? 'local' : 'remote';
      results.push({ entry, source });
    }

    return results;
  }

  upsertEntry(entry: MappingEntry): void {
    const clean = parseMappingEntry(entry);
    if (!clean) return;

    const local = this.getLocalDb();
    const key = String(clean.aniListId);
    const existing = local[key];
    if (existing && typeof existing !== 'string') {
      local[key] = mergeEntries(existing, clean);
    } else {
      local[key] = clean;
    }
    this.saveLocalDb(local);
  }

  upsertEntries(entries: MappingEntry[]): void {
    const local = this.getLocalDb();
    for (const entry of entries) {
      const clean = parseMappingEntry(entry);
      if (!clean) continue;
      const key = String(clean.aniListId);
      const existing = local[key];
      if (existing && typeof existing !== 'string') {
        local[key] = mergeEntries(existing, clean);
      } else {
        local[key] = clean;
      }
    }
    this.saveLocalDb(local);
  }

  replaceEntriesForBahaId(bahaId: number, entries: MappingEntry[]): void {
    const local = this.getLocalDb();
    const prevById = new Map<string, MappingEntry>();

    for (const [key, value] of Object.entries(local)) {
      if (key === '$schema' || typeof value === 'string' || !value) continue;
      if (value.sources.baha?.bahaId === bahaId) {
        prevById.set(key, value);
        delete local[key];
      }
    }

    for (const entry of entries) {
      const clean = parseMappingEntry(entry);
      if (!clean) continue;
      const key = String(clean.aniListId);
      const prev = prevById.get(key);
      if (prev) {
        clean.mappings = { ...prev.mappings, ...clean.mappings };
        if (clean.sources.baha && prev.sources.baha?.skips && !clean.sources.baha.skips) {
          clean.sources.baha.skips = { ...prev.sources.baha.skips };
        }
      }
      local[key] = clean;
    }

    this.saveLocalDb(local);
  }

  removeEntry(aniListId: number): boolean {
    const local = this.getLocalDb();
    const key = String(aniListId);
    if (!local[key]) return false;
    delete local[key];
    this.saveLocalDb(local);
    return true;
  }

  removeByBahaId(bahaId: number): number {
    const local = this.getLocalDb();
    let removed = 0;
    for (const [key, value] of Object.entries(local)) {
      if (key === '$schema' || typeof value === 'string' || !value) continue;
      if (value.sources.baha?.bahaId === bahaId) {
        delete local[key];
        removed++;
      }
    }
    if (removed > 0) {
      this.saveLocalDb(local);
    }
    return removed;
  }

  toggleSkip(aniListId: number, sn: number, skipInfo?: SkipInfo): boolean {
    const snKey = String(sn);
    const local = this.getLocalDb();
    const key = String(aniListId);
    let localEntry = local[key];

    if (!localEntry || typeof localEntry === 'string') {
      const remote = this.getRemoteDb();
      const remoteEntry = remote[key];
      if (!remoteEntry || typeof remoteEntry === 'string' || !remoteEntry.sources.baha) {
        return false;
      }
      localEntry = {
        aniListId: remoteEntry.aniListId,
        title: { ...remoteEntry.title },
        type: remoteEntry.type,
        mappings: { ...remoteEntry.mappings },
        sources: {
          baha: {
            bahaId: remoteEntry.sources.baha.bahaId,
            episodes: {},
          },
        },
      };
    }

    if (!localEntry.sources.baha) {
      return false;
    }

    const skips = localEntry.sources.baha.skips ?? {};
    if (skips[snKey]) {
      delete skips[snKey];
      if (Object.keys(skips).length === 0) {
        delete localEntry.sources.baha.skips;
      } else {
        localEntry.sources.baha.skips = skips;
      }
      local[key] = localEntry;
      this.saveLocalDb(local);
      return false;
    }

    skips[snKey] = skipInfo ?? {
      bahaEp: snKey,
      type: 'OTHER',
      note: '使用者手動標記略過',
    };
    localEntry.sources.baha.skips = skips;
    local[key] = localEntry;
    this.saveLocalDb(local);
    return true;
  }

  exportLocalJson(pretty = true): string {
    const local = this.getLocalDb();
    return JSON.stringify(local, null, pretty ? 2 : undefined);
  }

  importLocalJson(
    json: string,
    mode: 'merge' | 'replace' = 'merge',
  ): { imported: number; skipped: number } {
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid format.json: root must be a JSON object');
    }

    const record = parsed as Record<string, unknown>;
    let imported = 0;
    let skipped = 0;
    const nextDb: MappingDatabase = mode === 'replace' ? {} : this.getLocalDb();

    if (typeof record.$schema === 'string') {
      nextDb.$schema = record.$schema;
    }

    for (const [key, value] of Object.entries(record)) {
      if (key === '$schema') continue;
      const entry = parseMappingEntry(value);
      if (!entry) {
        skipped++;
        continue;
      }
      const idKey = String(entry.aniListId);
      const existing = nextDb[idKey];
      if (mode === 'merge' && existing && typeof existing !== 'string') {
        nextDb[idKey] = mergeEntries(existing, entry);
      } else {
        nextDb[idKey] = entry;
      }
      imported++;
    }

    this.saveLocalDb(nextDb);
    return { imported, skipped };
  }

  getDbStatus(): MappingDbStatus {
    const remoteUrl = this.getEffectiveRemoteUrl();
    const fetchedAt = this.storage.get<number | null>(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT, null);
    const remoteCount = getDatabaseEntries(this.getRemoteDb()).length;
    const localCount = getDatabaseEntries(this.getLocalDb()).length;
    return {
      remoteUrl,
      fetchedAt,
      remoteCount,
      localCount,
    };
  }
}
