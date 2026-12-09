import { describe, expect, it } from 'vitest';
import { experienceYearsFor, mbbsCompletionYear } from './doctor-experience';

const NOW = new Date('2026-12-09T00:00:00.000Z');

describe('doctor experience', () => {
  it('counts from the MBBS year, not from the latest degree', () => {
    const rows = [
      { degree: 'MBBS', institution: 'Calcutta Medical College', year: 2005 },
      { degree: 'MD (Medicine)', institution: 'AIIMS', year: 2010 },
    ];
    expect(mbbsCompletionYear(rows)).toBe(2005);
    expect(experienceYearsFor(rows, NOW)).toBe(21);
  });

  it('finds the shortest MBBS row across repeated entries', () => {
    const rows = [
      { degree: 'MBBS', year: 2012 },
      { degree: 'mbbs (re-registration)', year: 2009 },
    ];
    expect(experienceYearsFor(rows, NOW)).toBe(17);
  });

  it('falls back to the earliest degree when no row says MBBS', () => {
    expect(experienceYearsFor([{ degree: 'BAMS', year: 2015 }], NOW)).toBe(11);
  });

  it('ignores rows without a usable year', () => {
    const rows = [
      { degree: 'MBBS', year: 'unknown' },
      { degree: 'MBBS', year: 2000 },
    ];
    expect(experienceYearsFor(rows, NOW)).toBe(26);
  });

  it('returns null when the year is missing', () => {
    expect(experienceYearsFor([{ degree: 'MBBS' }], NOW)).toBeNull();
    expect(experienceYearsFor(undefined, NOW)).toBeNull();
  });

  it('never returns a negative number for a future year', () => {
    expect(experienceYearsFor([{ degree: 'MBBS', year: 2030 }], NOW)).toBe(0);
  });
});
