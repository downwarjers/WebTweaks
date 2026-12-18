import * as v from 'valibot';

export const SkipInfoSchema = v.object({
  bahaEp: v.string(),
  type: v.string(),
  displayEp: v.optional(v.number()),
  note: v.optional(v.string()),
});

export const BahaSourceMappingSchema = v.object({
  bahaId: v.pipe(v.number(), v.finite(), v.minValue(1)),
  episodes: v.record(v.string(), v.pipe(v.number(), v.finite())),
  skips: v.optional(v.record(v.string(), SkipInfoSchema)),
});

export const MappingEntrySchema = v.object({
  aniListId: v.pipe(v.number(), v.finite(), v.minValue(1)),
  title: v.object({
    native: v.string(),
    romaji: v.string(),
  }),
  type: v.string(),
  mappings: v.object({
    bangumiId: v.optional(v.number()),
    malId: v.optional(v.number()),
    syoboiTid: v.optional(v.number()),
  }),
  sources: v.object({
    baha: v.optional(BahaSourceMappingSchema),
  }),
});

export const LegacyBahaRuleSchema = v.object({
  aniId: v.pipe(v.number(), v.finite(), v.minValue(1)),
  title: v.optional(v.string()),
  malId: v.optional(v.number()),
  syoboiTid: v.optional(v.number()),
  bahaStart: v.pipe(v.number(), v.finite()),
});

export type SkipInfo = v.InferOutput<typeof SkipInfoSchema>;
export type BahaSourceMapping = v.InferOutput<typeof BahaSourceMappingSchema>;
export type MappingEntry = v.InferOutput<typeof MappingEntrySchema>;
export type LegacyBahaRule = v.InferOutput<typeof LegacyBahaRuleSchema>;

export interface MappingDatabase {
  $schema?: string;
  [aniListId: string]: MappingEntry | string | undefined;
}

export type MappingSourceType = 'local' | 'remote' | 'merged';

export interface PageEpisodeItem {
  sn: number;
  label: string;
  numericEp: number | null;
  isDecimal: boolean;
}

export interface SeriesRule {
  aniId: number;
  title: string;
  malId?: number | null;
  syoboiTid?: number | null;
  bahaStart: number;
  episodes?: number | null;
  format?: string | null;
}

export type MappingResolution =
  | {
      status: 'SKIPPED';
      sn: number;
      skipInfo: SkipInfo;
      entry: MappingEntry;
      aniListId: number;
      source: MappingSourceType;
    }
  | {
      status: 'MAPPED';
      sn: number;
      episode: number;
      aniListId: number;
      entry: MappingEntry;
      source: MappingSourceType;
    }
  | {
      status: 'UNMAPPED_SKIP_CANDIDATE';
      sn: number;
      episodeItem: PageEpisodeItem;
      entry: MappingEntry;
      aniListId: number;
      source: MappingSourceType;
    }
  | {
      status: 'UNBOUND';
      sn: number;
    };

export interface MappingDbStatus {
  remoteUrl: string;
  fetchedAt: number | null;
  remoteCount: number;
  localCount: number;
}

export function parseMappingEntry(raw: unknown): MappingEntry | null {
  const result = v.safeParse(MappingEntrySchema, raw);
  return result.success ? result.output : null;
}

export function parseMappingDatabase(raw: unknown): MappingDatabase {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  const db: MappingDatabase = {};
  if (typeof obj.$schema === 'string') {
    db.$schema = obj.$schema;
  }
  for (const [key, val] of Object.entries(obj)) {
    if (key === '$schema') continue;
    const parsed = v.safeParse(MappingEntrySchema, val);
    if (parsed.success) {
      db[String(parsed.output.aniListId)] = parsed.output;
    }
  }
  return db;
}
