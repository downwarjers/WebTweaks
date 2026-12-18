import * as v from 'valibot';
import { CONSTANTS } from '../config/constants';

export const SyncModeSchema = v.picklist([
  'instant',
  '2min',
  '80pct',
  'custom_sec',
  'custom_pct',
  'paused',
]);

export const OverrideModeSchema = v.picklist(['protect', 'prompt', 'always']);

export const StatusCodeSchema = v.picklist([
  'token_error',
  'unbound',
  'bound',
  'syncing',
  'done',
  'error',
  'info',
  'standby',
  'skipped',
]);

export const SyncSettingsSchema = v.object({
  syncMode: v.fallback(SyncModeSchema, CONSTANTS.DEFAULTS.SYNC_MODE),
  customSec: v.fallback(v.pipe(v.number(), v.finite(), v.minValue(1)), CONSTANTS.DEFAULTS.CUSTOM_SEC),
  customPct: v.fallback(
    v.pipe(v.number(), v.finite(), v.minValue(1), v.maxValue(100)),
    CONSTANTS.DEFAULTS.CUSTOM_PCT,
  ),
  overrideMode: v.fallback(OverrideModeSchema, CONSTANTS.DEFAULTS.OVERRIDE_MODE),
  showInlineInfo: v.fallback(v.boolean(), CONSTANTS.DEFAULTS.SHOW_INLINE_INFO),
  mappingDbUrl: v.fallback(v.string(), CONSTANTS.DEFAULTS.MAPPING_DB_URL),
});

export type SyncMode = v.InferOutput<typeof SyncModeSchema>;
export type OverrideMode = v.InferOutput<typeof OverrideModeSchema>;
export type StatusCode = v.InferOutput<typeof StatusCodeSchema>;
export type SyncSettings = v.InferOutput<typeof SyncSettingsSchema>;
