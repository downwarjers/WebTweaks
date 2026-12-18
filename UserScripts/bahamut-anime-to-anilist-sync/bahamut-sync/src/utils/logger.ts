import { CONSTANTS } from '../config/constants';

export const Log = {
  info(msg: string, ...args: unknown[]): void {
    console.log(
      `%c[AniList Sync]%c ${msg}`,
      'color: #3db4f2; font-weight: bold;',
      'color: inherit;',
      ...args,
    );
  },

  warn(msg: string, ...args: unknown[]): void {
    console.warn(`%c[AniList Sync] ⚠️ ${msg}`, 'color: #e6a23c; font-weight: bold;', ...args);
  },

  error(msg: string, ...args: unknown[]): void {
    console.error(`%c[AniList Sync] ❌ ${msg}`, 'color: #f56c6c; font-weight: bold;', ...args);
  },

  debug(msg: string, ...args: unknown[]): void {
    if (CONSTANTS.DEBUG) {
      console.log(`%c[DEBUG] ${msg}`, 'color: #909399;', ...args);
    }
  },
};
