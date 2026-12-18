import * as v from 'valibot';

export const FuzzyDateSchema = v.object({
  year: v.optional(v.nullable(v.number())),
  month: v.optional(v.nullable(v.number())),
  day: v.optional(v.nullable(v.number())),
});

export const AniListTitleSchema = v.object({
  romaji: v.optional(v.nullable(v.string())),
  native: v.optional(v.nullable(v.string())),
  english: v.optional(v.nullable(v.string())),
});

export const AniListWatchStatusSchema = v.picklist([
  'CURRENT',
  'COMPLETED',
  'PLANNING',
  'REPEATING',
  'PAUSED',
  'DROPPED',
]);

export const AniListMediaListEntrySchema = v.object({
  id: v.optional(v.number()),
  status: AniListWatchStatusSchema,
  progress: v.number(),
});

export const AniListVoiceActorSchema = v.object({
  id: v.optional(v.number()),
  name: v.optional(
    v.nullable(
      v.object({
        native: v.optional(v.nullable(v.string())),
        full: v.optional(v.nullable(v.string())),
      }),
    ),
  ),
});

export const AniListCharacterEdgeSchema = v.object({
  role: v.string(),
  node: v.optional(
    v.nullable(
      v.object({
        name: v.optional(
          v.nullable(
            v.object({
              native: v.optional(v.nullable(v.string())),
              full: v.optional(v.nullable(v.string())),
            }),
          ),
        ),
      }),
    ),
  ),
  voiceActors: v.optional(v.nullable(v.array(AniListVoiceActorSchema))),
});

export const AniListExternalLinkSchema = v.object({
  url: v.string(),
  site: v.optional(v.nullable(v.string())),
});

export type FuzzyDate = v.InferOutput<typeof FuzzyDateSchema>;
export type AniListTitle = v.InferOutput<typeof AniListTitleSchema>;
export type AniListWatchStatus = v.InferOutput<typeof AniListWatchStatusSchema>;
export type AniListMediaListEntry = v.InferOutput<typeof AniListMediaListEntrySchema>;
export type AniListVoiceActor = v.InferOutput<typeof AniListVoiceActorSchema>;
export type AniListCharacterEdge = v.InferOutput<typeof AniListCharacterEdgeSchema>;
export type AniListExternalLink = v.InferOutput<typeof AniListExternalLinkSchema>;

export interface AniListRelationEdge {
  relationType: string;
  node: AniListMedia;
}

export interface AniListMedia {
  id: number;
  idMal?: number | null;
  syoboiTid?: string | number | null;
  title: AniListTitle;
  status?: string | null;
  coverImage?: {
    medium?: string | null;
    large?: string | null;
  } | null;
  format?: string | null;
  episodes?: number | null;
  seasonYear?: number | null;
  startDate?: FuzzyDate | null;
  externalLinks?: AniListExternalLink[] | null;
  mediaListEntry?: AniListMediaListEntry | null;
  characters?: {
    edges: AniListCharacterEdge[];
  } | null;
  relations?: {
    edges: AniListRelationEdge[];
  } | null;
}

export const AniListViewerSchema = v.object({
  id: v.number(),
  name: v.string(),
});

export type AniListViewer = v.InferOutput<typeof AniListViewerSchema>;

export interface CastMember {
  char: string;
  cv: string;
  role?: string;
}
