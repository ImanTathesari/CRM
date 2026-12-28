const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  calendar: 'persian',
};

const DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  ...DATE_OPTIONS,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
};

/**
 * Shared Jalali (Persian) date formatter.
 * Never uses dayjs/jalaliday `jYYYY/jMM/jDD` tokens, which can produce broken
 * output such as `j1901/j01/j01`.
 *
 * Returns '-' for null/undefined/empty/invalid/sentinel dates (year < 1900).
 */
export function formatJalaliDate(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 1900) return '-';
  return new Intl.DateTimeFormat('fa-IR', DATE_OPTIONS).format(date);
}

/**
 * Shared Jalali (Persian) date-time formatter.
 * Returns '-' for null/undefined/empty/invalid/sentinel dates.
 */
export function formatJalaliDateTime(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 1900) return '-';
  return new Intl.DateTimeFormat('fa-IR', DATE_TIME_OPTIONS).format(date);
}
