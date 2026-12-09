'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiClientError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';

export interface StaffOption {
  id: string;
  name: string;
  email: string;
}

/**
 * Admin hand-over: one staff member handles the provider from here on. Staff see
 * the providers they onboarded plus the ones assigned to them.
 */
export function AssignStaffForm({
  providerId,
  staff,
  assignedStaffUserId,
}: {
  providerId: string;
  staff: StaffOption[];
  assignedStaffUserId: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(assignedStaffUserId ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const changed = (assignedStaffUserId ?? '') !== value;

  async function save(): Promise<void> {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await api.patch(`/api/v1/providers/${providerId}/staff`, {
        staffUserId: value === '' ? null : value,
      });
      setMessage('Assignment saved.');
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof ApiClientError ? caught.message : 'The assignment could not be saved.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor="assigned-staff" className="text-xs text-muted-foreground">
        Assigned staff
      </label>
      <Select
        id="assigned-staff"
        value={value}
        disabled={busy}
        onChange={(event) => setValue(event.target.value)}
      >
        <option value="">Not assigned</option>
        {staff.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name} · {member.email}
          </option>
        ))}
      </Select>
      <Button size="sm" onClick={() => void save()} disabled={busy || !changed}>
        {busy ? 'Saving…' : 'Save assignment'}
      </Button>
      {message ? <p className="text-xs text-emerald-700">{message}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
