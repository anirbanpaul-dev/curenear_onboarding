'use client';

import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/**
 * Weekly schedule editor for doctors and clinic doctors.
 *
 * One day can hold more than one session (morning and evening clinics). Each
 * session has a start, an end and a slot length, so the availability a patient
 * sees can be built from it. A day with no session is a day off.
 *
 * The stored shape stays the existing `timings` list — `{day, start, end,
 * slot_minutes}` rows — so old data loads unchanged and every session is one row.
 */

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SLOT_OPTIONS = [5, 10, 15, 20, 30, 45, 60] as const;

type SessionRow = Record<string, unknown>;

function isTime(value: unknown): boolean {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * A session needs a start and an end time before it can be saved. Returns a
 * short message for the form to show, or null when every session is complete.
 */
export function scheduleProblem(value: unknown): string | null {
  if (!Array.isArray(value)) return null;
  const incomplete = (value as SessionRow[]).filter(
    (row) => !isTime(row.start) || !isTime(row.end),
  ).length;
  if (incomplete === 0) return null;
  return incomplete === 1
    ? '1 session needs both a start and an end time.'
    : `${incomplete} sessions need both a start and an end time.`;
}

export function WeekScheduleEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
}) {
  const rows = Array.isArray(value) ? (value as SessionRow[]) : [];
  const sessionsFor = (day: string): SessionRow[] => rows.filter((row) => row.day === day);

  function replaceDay(day: string, sessions: SessionRow[]): void {
    const next = DAYS.flatMap((name) =>
      name === day
        ? sessions.map((session) => ({ ...session, day }))
        : rows.filter((row) => row.day === name),
    );
    onChange(next);
  }

  function updateSession(day: string, index: number, patch: SessionRow): void {
    replaceDay(
      day,
      sessionsFor(day).map((session, sessionIndex) =>
        sessionIndex === index ? { ...session, ...patch } : session,
      ),
    );
  }

  function addSession(day: string): void {
    const sessions = sessionsFor(day);
    const last = sessions[sessions.length - 1];
    // The next session starts when the previous one ends, which is the common
    // case: a morning clinic followed by an evening clinic.
    const start = typeof last?.end === 'string' && last.end ? last.end : '09:00';
    replaceDay(day, [...sessions, { start, end: '', slot_minutes: 15 }]);
  }

  function removeSession(day: string, index: number): void {
    replaceDay(
      day,
      sessionsFor(day).filter((_, sessionIndex) => sessionIndex !== index),
    );
  }

  const activeDays = DAYS.filter((day) => sessionsFor(day).length > 0).length;
  const problem = scheduleProblem(rows);

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        {activeDays === 0
          ? 'No sessions yet. Add one to mark a day available.'
          : `${activeDays} day${activeDays === 1 ? '' : 's'} available · ${rows.length} session${
              rows.length === 1 ? '' : 's'
            }`}
      </p>
      {problem ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {problem}
        </p>
      ) : null}
      {DAYS.map((day) => {
        const sessions = sessionsFor(day);
        return (
          <div key={day} className="space-y-2 rounded-md border bg-card p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">{day}</p>
              <p className="text-xs text-muted-foreground">
                {sessions.length === 0
                  ? 'Not available'
                  : `${sessions.length} session${sessions.length === 1 ? '' : 's'}`}
              </p>
            </div>
            {sessions.map((session, index) => (
              <div key={index} className="space-y-1 rounded-md border border-dashed p-2">
                {!isTime(session.start) || !isTime(session.end) ? (
                  <p className="text-xs text-destructive">Give this session a start and an end.</p>
                ) : null}
                <div className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_9rem_auto]">
                  <div>
                    <Label htmlFor={`${day}-${index}-start`}>Starts</Label>
                    <Input
                      id={`${day}-${index}-start`}
                      type="time"
                      value={typeof session.start === 'string' ? session.start : ''}
                      disabled={disabled}
                      onChange={(event) => updateSession(day, index, { start: event.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`${day}-${index}-end`}>Ends</Label>
                    <Input
                      id={`${day}-${index}-end`}
                      type="time"
                      value={typeof session.end === 'string' ? session.end : ''}
                      disabled={disabled}
                      onChange={(event) => updateSession(day, index, { end: event.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`${day}-${index}-slot`}>Slot (minutes)</Label>
                    <Select
                      id={`${day}-${index}-slot`}
                      value={
                        typeof session.slot_minutes === 'number' ? String(session.slot_minutes) : ''
                      }
                      disabled={disabled}
                      onChange={(event) =>
                        updateSession(day, index, {
                          slot_minutes:
                            event.target.value === '' ? undefined : Number(event.target.value),
                        })
                      }
                    >
                      <option value="">Not set</option>
                      {SLOT_OPTIONS.map((minutes) => (
                        <option key={minutes} value={minutes}>
                          {minutes}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={disabled}
                    onClick={() => removeSession(day, index)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
            <Button size="sm" variant="outline" disabled={disabled} onClick={() => addSession(day)}>
              Add session
            </Button>
          </div>
        );
      })}
    </div>
  );
}
