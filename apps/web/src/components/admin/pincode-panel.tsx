'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiClientError } from '@/lib/api-client';
import { formatDateTime } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
  PincodeDto,
  PincodeImportSummaryDto,
  PincodePageDto,
  PincodeStatsDto,
} from '@/lib/types';

/**
 * PIN code tab: browser upload of the India Post CSV (same importer as
 * scripts/import-pincodes.ts), a paged list of what was imported, and
 * enable/disable actions on each row or in bulk.
 */
export function PincodePanel({ stats: initialStats }: { stats: PincodeStatsDto }) {
  const [stats, setStats] = useState(initialStats);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [rows, setRows] = useState<PincodeDto[]>([]);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [reloadKey, setReloadKey] = useState(0);

  const [selected, setSelected] = useState<string[]>([]);
  const [updating, setUpdating] = useState(false);
  const [busyPin, setBusyPin] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dryRun, setDryRun] = useState(false);
  const [importing, setImporting] = useState(false);
  const [summary, setSummary] = useState<PincodeImportSummaryDto | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  // The typed filter waits for a pause, so each keystroke does not load a page.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (showInactive) params.set('includeInactive', 'true');

    api
      .get<PincodePageDto>(`/api/v1/admin/master/pincodes?${params.toString()}`)
      .then((result) => {
        if (cancelled) return;
        setRows(result.data.rows);
        setTotal(result.data.total);
        setSelected([]);
        setState('done');
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, page, pageSize, showInactive, reloadKey]);

  async function upload(): Promise<void> {
    if (!file) return;
    setImporting(true);
    setImportError(null);
    setSummary(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('dryRun', dryRun ? 'true' : 'false');
      const result = await api.postForm<PincodeImportSummaryDto>(
        '/api/v1/admin/master/pincodes/import',
        form,
      );
      setSummary(result.data);
      // A dry run writes nothing, so the status cards keep their values.
      if (!dryRun) {
        setStats(result.data.stats);
        setReloadKey((key) => key + 1);
      }
    } catch (error) {
      setImportError(
        error instanceof ApiClientError ? error.message : 'The import could not be completed.',
      );
    } finally {
      setImporting(false);
    }
  }

  const updateStatus = useCallback(async (pinCodes: string[], isActive: boolean) => {
    if (pinCodes.length === 0) return;
    setUpdating(true);
    setActionError(null);
    setActionMessage(null);
    try {
      const result = await api.patch<{ changed: number }>('/api/v1/admin/master/pincodes', {
        pinCodes,
        isActive,
      });
      setActionMessage(
        `${result.data.changed} PIN code${result.data.changed === 1 ? '' : 's'} marked ${
          isActive ? 'active' : 'inactive'
        }.`,
      );
      setSelected([]);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setActionError(
        error instanceof ApiClientError ? error.message : 'The update could not be completed.',
      );
    } finally {
      setUpdating(false);
      setBusyPin(null);
    }
  }, []);

  function toggleAll(): void {
    setSelected(selected.length === rows.length ? [] : rows.map((row) => row.pinCode));
  }

  function toggleOne(pinCode: string): void {
    setSelected((current) =>
      current.includes(pinCode)
        ? current.filter((entry) => entry !== pinCode)
        : [...current, pinCode],
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Import the directory</CardTitle>
          <CardDescription>
            Upload the official India Post CSV from{' '}
            <a
              href="https://www.data.gov.in/catalog/all-india-pincode-directory"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              data.gov.in
            </a>
            . Re-uploading the same file is safe: matching rows are reported as unchanged, never
            duplicated. See docs/pincode-import.md for the expected columns.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <Label htmlFor="pincode-file">CSV file</Label>
              <input
                id="pincode-file"
                type="file"
                accept=".csv,text/csv"
                disabled={importing}
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                className="block w-full rounded-md border bg-card px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-sm"
              />
              <p className="field-help">
                {file
                  ? `${file.name} · ${(file.size / (1024 * 1024)).toFixed(1)} MB`
                  : 'all_india_pin_code.csv, up to 25 MB'}
              </p>
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={dryRun}
                  disabled={importing}
                  onChange={(event) => setDryRun(event.target.checked)}
                />
                Validate only (no writes)
              </label>
              <Button
                onClick={() => void upload()}
                disabled={importing || !file}
                data-testid="import-pincodes"
              >
                {importing ? 'Importing…' : dryRun ? 'Validate file' : 'Import PIN codes'}
              </Button>
            </div>
          </div>

          {importing ? (
            <p className="text-sm text-muted-foreground">
              Reading and importing the file — the full all-India file can take a minute…
            </p>
          ) : null}

          {importError ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {importError}
            </p>
          ) : null}

          {summary ? (
            <div
              role="status"
              className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-950"
            >
              <p className="font-medium">
                {summary.dryRun ? 'Validation only' : 'Import finished'} — {summary.fileName}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
                <Count label="Rows read" value={summary.rowsRead} />
                <Count label="Added" value={summary.added} testId="import-added" />
                <Count label="Updated" value={summary.updated} />
                <Count label="Unchanged" value={summary.unchanged} />
                <Count label="Skipped" value={summary.skipped} />
                <Count label="Districts new" value={summary.districtsCreated} />
                <Count label="States matched" value={summary.statesMatched} />
                <Count label="Seconds" value={(summary.durationMs / 1000).toFixed(1)} />
              </dl>
              {Object.keys(summary.skippedReasons).length > 0 ? (
                <p className="mt-1 text-xs">
                  Skipped:{' '}
                  {Object.entries(summary.skippedReasons)
                    .map(([reason, count]) => `${reason} ${count}`)
                    .join(' · ')}
                </p>
              ) : null}
              {summary.unknownStates.length > 0 ? (
                <p className="mt-1 text-xs">
                  No matching seeded state for: {summary.unknownStates.join(', ')} — add those
                  states and re-upload.
                </p>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Directory</CardTitle>
          <CardDescription>
            Read-only rows: a correction belongs in the CSV you upload. You can switch a PIN code
            off here when the service does not cover it yet.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border bg-secondary/40 p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">PIN codes</p>
            <p className="mt-1 text-2xl font-semibold">{stats.totalPins.toLocaleString('en-IN')}</p>
          </div>
          <div className="rounded-md border bg-secondary/40 p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Districts</p>
            <p className="mt-1 text-2xl font-semibold">
              {stats.totalDistricts.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-md border bg-secondary/40 p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Last import</p>
            <p className="mt-1 text-sm font-medium">
              {stats.totalPins === 0 ? 'Not imported yet' : formatDateTime(stats.lastUpdatedAt)}
            </p>
            {stats.totalPins === 0 ? (
              <p className="mt-1 text-xs text-muted-foreground">
                See docs/pincode-import.md for the download link.
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>PIN codes and status</CardTitle>
          <CardDescription>
            Inactive PIN codes disappear from every provider form; providers that already serve them
            keep working.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-full max-w-sm">
              <Label htmlFor="pincode-search">PIN or office</Label>
              <Input
                id="pincode-search"
                placeholder="700091 or Salt Lake"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(event) => {
                  setShowInactive(event.target.checked);
                  setPage(1);
                }}
              />
              Show inactive
            </label>
            <div className="w-28 pb-0.5">
              <Label htmlFor="pincode-page-size">Rows</Label>
              <Select
                id="pincode-page-size"
                value={String(pageSize)}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
              >
                {[25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {selected.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 rounded-md border bg-secondary/40 px-3 py-2 text-sm">
              <span>{selected.length} selected</span>
              <Button
                size="sm"
                onClick={() => void updateStatus(selected, false)}
                disabled={updating}
                data-testid="pincodes-deactivate"
              >
                Mark inactive
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => void updateStatus(selected, true)}
                disabled={updating}
                data-testid="pincodes-activate"
              >
                Mark active
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected([])} disabled={updating}>
                Clear
              </Button>
            </div>
          ) : null}

          {actionMessage ? (
            <p
              role="status"
              className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-950"
            >
              {actionMessage}
            </p>
          ) : null}
          {actionError ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {actionError}
            </p>
          ) : null}

          {state === 'error' ? (
            <p className="text-sm text-destructive">Could not load the directory.</p>
          ) : null}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={rows.length > 0 && selected.length === rows.length}
                    onChange={toggleAll}
                  />
                </TableHead>
                <TableHead>PIN</TableHead>
                <TableHead>Office</TableHead>
                <TableHead>District</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state === 'loading' && rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">
                    Loading PIN codes…
                  </TableCell>
                </TableRow>
              ) : null}
              {state !== 'loading' && rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">
                    No PIN codes match this filter.
                  </TableCell>
                </TableRow>
              ) : null}
              {rows.map((row) => (
                <TableRow key={row.pinCode}>
                  <TableCell>
                    <input
                      type="checkbox"
                      aria-label={`Select ${row.pinCode}`}
                      checked={selected.includes(row.pinCode)}
                      onChange={() => toggleOne(row.pinCode)}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-xs">{row.pinCode}</TableCell>
                  <TableCell>{row.officeName}</TableCell>
                  <TableCell>{row.districtName ?? '—'}</TableCell>
                  <TableCell>{row.stateName ?? '—'}</TableCell>
                  <TableCell>{row.isActive ? 'Active' : 'Inactive'}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={updating || busyPin === row.pinCode}
                      onClick={() => {
                        setBusyPin(row.pinCode);
                        void updateStatus([row.pinCode], !row.isActive);
                      }}
                    >
                      {row.isActive ? 'Mark inactive' : 'Mark active'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-muted-foreground">
              {total === 0
                ? 'No rows'
                : `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total.toLocaleString('en-IN')}`}
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1 || state === 'loading'}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <span className="text-muted-foreground">
                Page {page} of {pageCount}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= pageCount || state === 'loading'}
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Count({
  label,
  value,
  testId,
}: {
  label: string;
  value: number | string;
  testId?: string;
}) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-emerald-900/80">{label}</dt>
      <dd className="font-mono" data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}
