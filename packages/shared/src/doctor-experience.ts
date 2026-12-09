/**
 * Doctor experience is derived, never stored. Years of practice are counted from
 * the completion year of the MBBS degree, so the number grows by itself every
 * year and no one has to update it. When no qualification row says MBBS, the
 * earliest degree year is used.
 */

function asYear(value: unknown): number | null {
  const year = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(year) || year < 1950 || year > 2200) return null;
  return Math.trunc(year);
}

function degreeOf(row: unknown): string {
  if (!row || typeof row !== 'object') return '';
  const degree = (row as Record<string, unknown>).degree;
  return typeof degree === 'string' ? degree : '';
}

function qualificationsOf(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** The completion year of the MBBS degree, or of the earliest degree. */
export function mbbsCompletionYear(qualifications: unknown): number | null {
  const rows = qualificationsOf(qualifications);
  const mbbsYears = rows
    .filter((row) => /\bmbbs\b/i.test(degreeOf(row)))
    .map((row) => asYear((row as Record<string, unknown>).year))
    .filter((year): year is number => year !== null);
  if (mbbsYears.length > 0) return Math.min(...mbbsYears);

  const anyYears = rows
    .map((row) =>
      asYear(row && typeof row === 'object' ? (row as Record<string, unknown>).year : null),
    )
    .filter((year): year is number => year !== null);
  return anyYears.length > 0 ? Math.min(...anyYears) : null;
}

/**
 * Whole years since the MBBS degree. `null` means the year is not known yet;
 * a future year counts as zero rather than as a negative number.
 */
export function experienceYearsFor(qualifications: unknown, now: Date = new Date()): number | null {
  const start = mbbsCompletionYear(qualifications);
  if (start === null) return null;
  return Math.max(0, now.getUTCFullYear() - start);
}
