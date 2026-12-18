import { signal, type Signal } from '@preact/signals';
import * as v from 'valibot';
import { CONSTANTS } from '../config/constants';
import type { StoragePort } from '../infra/gm/gmStorage';
import {
  OverrideModeSchema,
  SyncModeSchema,
  type OverrideMode,
  type SyncMode,
  type SyncSettings,
} from '../schemas/settings';

export class SettingsStore {
  readonly token: Signal<string>;
  readonly syncSettings: Signal<SyncSettings>;
  readonly showAllSeries: Signal<boolean>;

  constructor(private readonly storage: StoragePort) {
    this.token = signal(storage.get<string>(CONSTANTS.KEYS.TOKEN, CONSTANTS.DEFAULTS.TOKEN));
    this.showAllSeries = signal(storage.get<boolean>(CONSTANTS.KEYS.SHOW_ALL_SERIES, false));
    this.syncSettings = signal<SyncSettings>({
      syncMode: storage.getValidated(
        CONSTANTS.KEYS.SYNC_MODE,
        SyncModeSchema,
        CONSTANTS.DEFAULTS.SYNC_MODE,
      ),
      customSec: storage.getValidated(
        CONSTANTS.KEYS.CUSTOM_SEC,
        v.pipe(v.number(), v.finite(), v.minValue(1)),
        CONSTANTS.DEFAULTS.CUSTOM_SEC,
      ),
      customPct: storage.getValidated(
        CONSTANTS.KEYS.CUSTOM_PCT,
        v.pipe(v.number(), v.finite(), v.minValue(1), v.maxValue(100)),
        CONSTANTS.DEFAULTS.CUSTOM_PCT,
      ),
      overrideMode: storage.getValidated(
        CONSTANTS.KEYS.OVERRIDE_MODE,
        OverrideModeSchema,
        CONSTANTS.DEFAULTS.OVERRIDE_MODE,
      ),
      showInlineInfo: storage.getValidated(
        CONSTANTS.KEYS.SHOW_INLINE_INFO,
        v.boolean(),
        CONSTANTS.DEFAULTS.SHOW_INLINE_INFO,
      ),
      mappingDbUrl: this.readMappingDbUrl(),
    });
  }

  private readMappingDbUrl(): string {
    const stored = this.storage.getValidated(
      CONSTANTS.KEYS.MAPPING_DB_URL,
      v.string(),
      CONSTANTS.DEFAULTS.MAPPING_DB_URL,
    );
    return stored.trim() || CONSTANTS.DEFAULTS.MAPPING_DB_URL;
  }

  setToken(token: string): void {
    const trimmed = token.trim();
    this.token.value = trimmed;
    if (trimmed) {
      this.storage.set(CONSTANTS.KEYS.TOKEN, trimmed);
    } else {
      this.storage.delete(CONSTANTS.KEYS.TOKEN);
    }
  }

  setSyncMode(mode: SyncMode): void {
    this.syncSettings.value = { ...this.syncSettings.value, syncMode: mode };
    this.storage.set(CONSTANTS.KEYS.SYNC_MODE, mode);
  }

  setCustomSec(sec: number): void {
    const valid = Math.max(1, Math.round(sec));
    this.syncSettings.value = { ...this.syncSettings.value, customSec: valid };
    this.storage.set(CONSTANTS.KEYS.CUSTOM_SEC, valid);
  }

  setCustomPct(pct: number): void {
    const valid = Math.min(100, Math.max(1, Math.round(pct)));
    this.syncSettings.value = { ...this.syncSettings.value, customPct: valid };
    this.storage.set(CONSTANTS.KEYS.CUSTOM_PCT, valid);
  }

  setOverrideMode(mode: OverrideMode): void {
    this.syncSettings.value = { ...this.syncSettings.value, overrideMode: mode };
    this.storage.set(CONSTANTS.KEYS.OVERRIDE_MODE, mode);
  }

  setShowInlineInfo(show: boolean): void {
    this.syncSettings.value = { ...this.syncSettings.value, showInlineInfo: show };
    this.storage.set(CONSTANTS.KEYS.SHOW_INLINE_INFO, show);
  }

  setMappingDbUrl(url: string): void {
    const resolved = url.trim() || CONSTANTS.DEFAULTS.MAPPING_DB_URL;
    this.syncSettings.value = { ...this.syncSettings.value, mappingDbUrl: resolved };
    this.storage.set(CONSTANTS.KEYS.MAPPING_DB_URL, resolved);
  }

  resetMappingDbUrl(): string {
    const defaultUrl = CONSTANTS.DEFAULTS.MAPPING_DB_URL;
    this.syncSettings.value = { ...this.syncSettings.value, mappingDbUrl: defaultUrl };
    this.storage.set(CONSTANTS.KEYS.MAPPING_DB_URL, defaultUrl);
    return defaultUrl;
  }

  setShowAllSeries(show: boolean): void {
    this.showAllSeries.value = show;
    this.storage.set(CONSTANTS.KEYS.SHOW_ALL_SERIES, show);
  }

  reloadFromStorage(): void {
    this.syncSettings.value = {
      ...this.syncSettings.value,
      syncMode: this.storage.getValidated(
        CONSTANTS.KEYS.SYNC_MODE,
        SyncModeSchema,
        CONSTANTS.DEFAULTS.SYNC_MODE,
      ),
      customSec: this.storage.getValidated(
        CONSTANTS.KEYS.CUSTOM_SEC,
        v.pipe(v.number(), v.finite(), v.minValue(1)),
        CONSTANTS.DEFAULTS.CUSTOM_SEC,
      ),
      customPct: this.storage.getValidated(
        CONSTANTS.KEYS.CUSTOM_PCT,
        v.pipe(v.number(), v.finite(), v.minValue(1), v.maxValue(100)),
        CONSTANTS.DEFAULTS.CUSTOM_PCT,
      ),
      overrideMode: this.storage.getValidated(
        CONSTANTS.KEYS.OVERRIDE_MODE,
        OverrideModeSchema,
        CONSTANTS.DEFAULTS.OVERRIDE_MODE,
      ),
      showInlineInfo: this.storage.getValidated(
        CONSTANTS.KEYS.SHOW_INLINE_INFO,
        v.boolean(),
        CONSTANTS.DEFAULTS.SHOW_INLINE_INFO,
      ),
      mappingDbUrl: this.readMappingDbUrl(),
    };
  }
}
