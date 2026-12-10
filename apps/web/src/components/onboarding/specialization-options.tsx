'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { subSpecialtiesFor } from '@curenear/shared';
import { api } from '@/lib/api-client';
import type { SpecializationDto } from '@/lib/types';

/**
 * Specializations are master data now, so the doctor form reads them from the
 * API instead of a fixed list. Each group is keyed by its specialty name and
 * code, both flattened to letters and digits, because the form stores the
 * specialty as text ("obstetrics and gynaecology") while master data uses
 * "Obstetrics & Gynaecology".
 */

interface Group {
  id: string;
  keys: string[];
  names: string[];
}

interface Groups {
  groups: Group[];
}

const SpecializationContext = createContext<Groups | null>(null);

function flatten(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
}

function buildGroups(rows: SpecializationDto[]): Groups {
  const bySpecialty = new Map<string, Group>();
  for (const row of rows) {
    if (!row.isActive) continue;
    const current = bySpecialty.get(row.specialtyId) ?? {
      id: row.specialtyId,
      keys: [flatten(row.specialtyName)].filter((key) => key !== ''),
      names: [],
    };
    current.names.push(row.name);
    bySpecialty.set(row.specialtyId, current);
  }
  return {
    groups: Array.from(bySpecialty.values()).map((group) => ({
      ...group,
      names: [...new Set(group.names)].sort((a, b) => a.localeCompare(b)),
    })),
  };
}

/**
 * Fetches the list once for the form it wraps. Without a provider, or when the
 * request fails, the form keeps the fixed list it shipped with.
 */
export function SpecializationOptionsProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<SpecializationDto[] | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .get<SpecializationDto[]>('/api/v1/master/specializations')
      .then((response) => {
        if (alive) setRows(response.data);
      })
      .catch(() => {
        if (alive) setRows([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(() => buildGroups(rows ?? []), [rows]);
  return <SpecializationContext.Provider value={value}>{children}</SpecializationContext.Provider>;
}

/** Specializations offered under a specialty the doctor picked. */
export function useSpecializationsFor(specialty: string | null | undefined): readonly string[] {
  const context = useContext(SpecializationContext);
  const fallback = subSpecialtiesFor(specialty);
  if (!context || context.groups.length === 0 || !specialty) return fallback;

  const needle = flatten(specialty);
  const exact = context.groups.find((group) => group.keys.includes(needle));
  if (exact) return exact.names;

  // Master data names follow the catalogue ("Medical Oncology") while the form
  // stores what the catalogue offered ("oncology"). A single partial match is
  // taken as the same specialty.
  const partial = context.groups.filter((group) =>
    group.keys.some((key) => key.endsWith(needle) || key.startsWith(needle)),
  );
  if (partial.length === 1) return partial[0].names;
  return fallback;
}
