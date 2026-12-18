import { CONSTANTS } from '../config/constants';
import type { FuzzyDate } from '../schemas/anilist';

export function jsDateToInt(d: Date): number {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

export function toJsDate(dObj: FuzzyDate | null | undefined, maximize = false): Date | null {
  if (!dObj?.year) return null;

  let month = dObj.month ?? undefined;
  let day = dObj.day ?? undefined;

  if (maximize) {
    month = month || 12;
    day = day || new Date(dObj.year, month, 0).getDate();
  } else {
    month = month || 1;
    day = day || 1;
  }

  return new Date(dObj.year, month - 1, day);
}

export function formatDate(dObj: FuzzyDate | null | undefined): string {
  if (!dObj || !dObj.year) return '日期未定';
  if (!dObj.month) return `${dObj.year}`;
  if (!dObj.day) return `${dObj.year}/${String(dObj.month).padStart(2, '0')}`;
  return `${dObj.year}/${String(dObj.month).padStart(2, '0')}/${String(dObj.day).padStart(2, '0')}`;
}

export function getFuzzyDateRange(
  dateObj: FuzzyDate | null | undefined,
  toleranceDays: number,
): { start: number; end: number } | null {
  const target = toJsDate(dateObj);
  if (!target) return null;

  const min = new Date(target);
  min.setDate(min.getDate() - toleranceDays);

  const max = new Date(target);
  max.setDate(max.getDate() + toleranceDays);

  return { start: jsDateToInt(min), end: jsDateToInt(max) };
}

export function isDateCloseEnough(
  targetObj: FuzzyDate | null | undefined,
  checkObj: FuzzyDate | null | undefined,
  toleranceDays = CONSTANTS.MATCH_TOLERANCE_DAYS,
): boolean {
  const target = toJsDate(targetObj);
  const check = toJsDate(checkObj);

  if (!target || !check) return false;

  const diffTime = Math.abs(target.getTime() - check.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays <= toleranceDays;
}

export function parseDateStr(str: string | null | undefined): FuzzyDate | null {
  if (!str || typeof str !== 'string') return null;
  const match = str.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) {
    return {
      year: parseInt(match[1], 10),
      month: parseInt(match[2], 10),
      day: parseInt(match[3], 10),
    };
  }
  return null;
}
