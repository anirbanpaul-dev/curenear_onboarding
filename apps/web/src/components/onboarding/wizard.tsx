'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { formSectionsFor, isOwnerEditableStatus, type ProviderSection } from '@curenear/shared';
import { api, ApiClientError } from '@/lib/api-client';
import { Badge } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn, formatDateTime } from '@/lib/utils';
import { SectionEditor } from './sections';
import { ClinicDoctorsSection } from './clinic-sections';
import { ConsentSection } from './consent-section';
import { allSectionValues, initialSectionValues, isFieldVisible } from './section-values';
import type { CompletenessDto, ConsentOverviewDto, OrganizationDetailDto } from '@/lib/types';

type SectionState = 'empty' | 'in_progress' | 'complete' | 'has_errors';

const stateTone = {
  empty: 'neutral',
  in_progress: 'warning',
  complete: 'success',
  has_errors: 'danger',
} as const;

const stateLabel = {
  empty: 'Empty',
  in_progress: 'In progress',
  complete: 'Complete',
  has_errors: 'Has errors',
} as const;

function formatValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) {
    return value.length === 0
      ? '—'
      : value
          .map((entry) =>
            typeof entry === 'object' ? Object.values(entry as object).join(' / ') : String(entry),
          )
          .join(', ');
  }
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined && entry !== '')
      .map(([key, entry]) => `${key}: ${String(entry)}`)
      .join(', ');
  }
  return String(value);
}

export function OnboardingWizard({
  initial,
  backHref = '/staff/providers',
  backLabel = 'Back to my providers',
}: {
  /** The saved form, loaded on the server. */
  initial: OrganizationDetailDto;
  /** Footer link target; the provider portal points at its own overview. */
  backHref?: string;
  backLabel?: string;
}) {
  const [detail, setDetail] = useState(initial);
  const [activeKey, setActiveKey] = useState<string>(() => {
    const first = formSectionsFor(initial.organization.providerType).find(
      (section) => !section.notInProviderForm,
    );
    return first?.key ?? 'review';
  });
  const [errorSections, setErrorSections] = useState<Set<string>>(new Set());
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dirtyKeys, setDirtyKeys] = useState<Set<string>>(new Set());
  const saveHandlers = useRef(new Map<string, () => Promise<void>>());
  const [version, setVersion] = useState(initial.organization.version);
  const [consentOverview, setConsentOverview] = useState<ConsentOverviewDto | null>(null);
  const [stepsOpen, setStepsOpen] = useState(false);

  const organization = detail.organization;
  const editable = isOwnerEditableStatus(organization.status) && !conflict;
  const sections = useMemo(
    () =>
      formSectionsFor(organization.providerType).filter((section) => !section.notInProviderForm),
    [organization.providerType],
  );
  const values = useMemo(() => allSectionValues(sections, organization), [sections, organization]);
  const clinicDoctorsSection = useMemo(
    () =>
      organization.providerType === 'clinic'
        ? (formSectionsFor('clinic').find((section) => section.key === 'clinic_doctors') ?? null)
        : null,
    [organization.providerType],
  );
  const activeSection = sections.find((section) => section.key === activeKey) ?? null;
  const steps: Array<{ key: string; title: string }> = [
    ...sections.map((section) => ({ key: section.key, title: section.title })),
    ...(clinicDoctorsSection ? [{ key: 'clinic_doctors', title: 'Doctors' }] : []),
    { key: 'consent', title: 'Consent and agreement' },
    { key: 'review', title: 'Review and submit' },
  ];

  useEffect(() => {
    let active = true;
    api
      .get<ConsentOverviewDto>(`/api/v1/providers/${organization.id}/consents`)
      .then((response) => {
        if (active) setConsentOverview(response.data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [organization.id, organization.version]);
  const activeIndex = steps.findIndex((step) => step.key === activeKey);

  const refresh = useCallback(async () => {
    const response = await api.get<OrganizationDetailDto>(`/api/v1/providers/${organization.id}`);
    setDetail(response.data);
    setVersion(response.data.organization.version);
    setConflict(false);
  }, [organization.id]);

  const registerSave = useCallback((key: string, save: () => Promise<void>) => {
    saveHandlers.current.set(key, save);
  }, []);

  const registerDirty = useCallback((key: string, dirty: boolean) => {
    setDirtyKeys((current) => {
      if (current.has(key) === dirty) return current;
      const next = new Set(current);
      if (dirty) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  useEffect(() => {
    function beforeUnload(event: BeforeUnloadEvent): void {
      if (dirtyKeys.size === 0) return;
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [dirtyKeys]);

  function onError(caught: unknown): void {
    if (caught instanceof ApiClientError && caught.code === 'VERSION_CONFLICT') {
      setConflict(true);
      return;
    }
    setErrorSections((current) => new Set(current).add(activeKey));
    setError(caught instanceof ApiClientError ? caught.message : 'Something went wrong.');
  }

  async function saveDraft(): Promise<void> {
    setError(null);
    const handler = saveHandlers.current.get(activeKey);
    if (!handler) {
      setStatus('Use the save button inside this section.');
      return;
    }
    await handler();
  }

  async function submit(): Promise<void> {
    setSubmitting(true);
    setError(null);
    try {
      await api.post(`/api/v1/providers/${organization.id}/submit`, { version });
      setStatus('Submitted for verification');
      await refresh();
      setActiveKey('review');
    } catch (caught) {
      onError(caught);
    } finally {
      setSubmitting(false);
    }
  }

  const completeness: CompletenessDto = detail.completeness;
  const completed = completeness.sections.filter((section) => section.status === 'complete').length;
  const progress = sections.length === 0 ? 0 : Math.round((completed / sections.length) * 100);
  const clinicDoctors = detail.clinicDoctors ?? [];
  const inchargeId =
    typeof organization.typeData.clinic_incharge === 'string'
      ? organization.typeData.clinic_incharge
      : '';
  const clinicDoctorsReady =
    organization.providerType !== 'clinic' ||
    (clinicDoctors.length > 0 && clinicDoctors.some((row) => row.doctor.id === inchargeId));
  const missingLabels = completeness.missingRequiredFields.map((key) => {
    for (const section of sections) {
      const field = section.fields.find((entry) => entry.key === key);
      if (field) return field.label;
    }
    return key;
  });

  const onSaved = useCallback((key: string) => {
    setErrorSections((current) => {
      if (!current.has(key)) return current;
      const next = new Set(current);
      next.delete(key);
      return next;
    });
    setError(null);
  }, []);

  function stateFor(section: ProviderSection): SectionState {
    if (errorSections.has(section.key)) return 'has_errors';
    const report = completeness.sections.find((entry) => entry.key === section.key);
    return report?.status ?? 'empty';
  }

  const readOnly = !editable;

  // One tap on a step: switch to it and close the step sheet.
  function selectStep(key: string, event: MouseEvent<HTMLButtonElement>): void {
    setActiveKey(key);
    event.currentTarget.closest('details')?.removeAttribute('open');
    setStepsOpen(false);
  }

  const goTo = (index: number): void =>
    setActiveKey(steps[Math.min(steps.length - 1, Math.max(0, index))]?.key ?? activeKey);

  const stepButton = (key: string, label: string, badge: React.ReactNode): React.ReactNode => (
    <button
      key={key}
      type="button"
      onClick={(event) => selectStep(key, event)}
      aria-current={activeKey === key ? 'step' : undefined}
      className={cn(
        'flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm',
        activeKey === key ? 'bg-accent font-medium' : 'hover:bg-accent/60',
      )}
    >
      <span className="min-w-0 flex-1 leading-snug">{label}</span>
      {badge}
    </button>
  );

  const stepsNav = (
    <div className="space-y-1">
      {sections.map((section) => {
        const state = stateFor(section);
        return stepButton(
          section.key,
          section.title,
          <Badge tone={stateTone[state]}>{stateLabel[state]}</Badge>,
        );
      })}
      {stepButton(
        'consent',
        'Consent and agreement',
        <Badge tone={consentOverview && consentOverview.gaps.length === 0 ? 'success' : 'neutral'}>
          {consentOverview ? `${consentOverview.gaps.length} left` : '—'}
        </Badge>,
      )}
      {clinicDoctorsSection
        ? stepButton(
            'clinic_doctors',
            'Doctors',
            <Badge tone={clinicDoctorsReady ? 'success' : 'neutral'}>
              {clinicDoctors.length > 0 ? `${clinicDoctors.length}` : 'None'}
            </Badge>,
          )
        : null}
      {stepButton('review', 'Review and submit', null)}
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
      <aside className="hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
        <div className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Progress
              </p>
              <p className="text-sm font-semibold tabular-nums">{progress}%</p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {completed} of {sections.length} sections complete
            </p>
          </div>
          <nav aria-label="Form sections" className="-mx-1 border-t pt-3">
            {stepsNav}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 space-y-5 pb-28 lg:pb-24">
        {/*
         * Phones and tablets: one bar for the current step. The whole list
         * opens in a sheet, so the form sits right under the header and staff
         * move through the wizard with Back and Next.
         */}
        <div className="sticky top-14 z-20 -mx-3 border-b bg-background/95 px-3 py-2 backdrop-blur sm:-mx-5 sm:px-5 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStepsOpen(true)}
              aria-expanded={stepsOpen}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium shadow-sm"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Steps
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {steps[activeIndex]?.title ?? 'Sections'}
              </p>
              <p className="text-xs text-muted-foreground">
                Step {Math.max(1, activeIndex + 1)} of {steps.length} · {progress}% complete
              </p>
            </div>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {organization.code} · {organization.providerType.replace('_', ' ')}
            </p>
            <h1 className="text-xl font-semibold sm:text-2xl">
              {organization.legalName ?? 'Provider draft'}
            </h1>
          </div>
          <Badge tone={organization.status === 'SUBMITTED' ? 'info' : 'neutral'}>
            {organization.status.replace('_', ' ')}
          </Badge>
        </div>

        {detail.changeRequest ? (
          <div
            role="status"
            className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
              Changes requested by the reviewer
            </p>
            <p className="mt-1 whitespace-pre-line">{detail.changeRequest.comment}</p>
            <p className="mt-1 text-xs text-amber-800">{formatDateTime(detail.changeRequest.at)}</p>
            {(detail.reviewComments ?? []).length > 0 ? (
              <ul className="mt-2 space-y-1.5 border-t border-amber-200 pt-2">
                {(detail.reviewComments ?? []).map((comment) => (
                  <li key={comment.id}>
                    <span className="font-medium capitalize">
                      {comment.sectionKey.replace(/_/g, ' ')}:
                    </span>{' '}
                    {comment.body}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        {conflict ? (
          <div
            role="alert"
            className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
          >
            <p>This provider changed since you loaded it. Reload to fetch the latest version.</p>
            <Button size="sm" onClick={() => void refresh()}>
              Reload provider
            </Button>
          </div>
        ) : null}
        {error ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        {status ? (
          <p role="status" className="text-sm text-emerald-700">
            {status}
          </p>
        ) : null}

        {activeKey === 'review' ? (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">Review and submit</h2>
              <p className="text-xs text-muted-foreground">
                Check each section, then submit. Submission locks the form until an administrator
                reviews it.
              </p>
            </div>
            {missingLabels.length > 0 ? (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-medium">Missing required items</p>
                <ul className="mt-1 list-disc pl-5">
                  {missingLabels.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-emerald-700">All required items are complete.</p>
            )}
            {consentOverview && consentOverview.gaps.length > 0 ? (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-medium">Consents still outstanding</p>
                <ul className="mt-1 list-disc pl-5">
                  {consentOverview.gaps.map((gap) => (
                    <li key={`${gap.kind}:${gap.key}`}>{gap.label}</li>
                  ))}
                </ul>
                <Button
                  variant="link"
                  size="sm"
                  className="px-0"
                  onClick={() => setActiveKey('consent')}
                >
                  Open consent and agreement
                </Button>
              </div>
            ) : null}
            {organization.providerType === 'clinic' && !clinicDoctorsReady ? (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-medium">Clinic doctors</p>
                <p>
                  Add at least one doctor and select the in-charge doctor in the Doctors step before
                  submitting.
                </p>
              </div>
            ) : null}
            <div className="space-y-3">
              {sections.map((section) => {
                const localValues = initialSectionValues(section, organization);
                const visible = section.fields.filter(
                  (field) =>
                    field.storage.kind !== 'related' &&
                    isFieldVisible(field, values, organization.providerType),
                );
                const related =
                  section.key === 'locations'
                    ? `${detail.locations.length} location(s)`
                    : section.key === 'contacts'
                      ? `${detail.contacts.length} contact(s)`
                      : section.key === 'insurance'
                        ? `${detail.insurance.length} policy(ies)`
                        : section.key === 'service_area'
                          ? `${detail.servicePins.length} PIN code(s)`
                          : section.key === 'registered_office'
                            ? detail.locations.some((row) => row.isPrimary)
                              ? 'Registered office saved'
                              : 'No registered office'
                            : null;
                return (
                  <div key={section.key} className="rounded-md border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-medium">{section.title}</h3>
                      <Button variant="link" size="sm" onClick={() => setActiveKey(section.key)}>
                        Edit
                      </Button>
                    </div>
                    {related ? <p className="text-sm text-muted-foreground">{related}</p> : null}
                    <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                      {visible.slice(0, 8).map((field) => (
                        <div key={field.key} className="flex justify-between gap-2">
                          <dt className="text-muted-foreground">{field.label}</dt>
                          <dd className="text-right">{formatValue(localValues[field.key])}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })}
            </div>
            {organization.status === 'SUBMITTED' ? (
              <p className="text-sm text-muted-foreground">
                This provider is submitted and read-only until it is reviewed.
              </p>
            ) : (
              <Button
                onClick={submit}
                disabled={
                  submitting ||
                  !completeness.complete ||
                  !clinicDoctorsReady ||
                  !consentOverview ||
                  consentOverview.gaps.length > 0
                }
              >
                Submit for verification
              </Button>
            )}
          </section>
        ) : activeKey === 'consent' ? (
          <ConsentSection
            provider={detail}
            disabled={readOnly}
            overview={consentOverview}
            onChanged={(next) => {
              setConsentOverview(next);
              void refresh();
            }}
            onError={onError}
          />
        ) : activeKey === 'clinic_doctors' && clinicDoctorsSection ? (
          <ClinicDoctorsSection
            provider={detail}
            section={clinicDoctorsSection}
            values={values}
            disabled={readOnly}
            registerSave={registerSave}
            registerDirty={registerDirty}
            refresh={refresh}
            onError={onError}
            onSaved={onSaved}
          />
        ) : activeSection ? (
          <SectionEditor
            provider={detail}
            section={activeSection}
            values={values}
            disabled={readOnly}
            registerSave={registerSave}
            registerDirty={registerDirty}
            refresh={refresh}
            onError={onError}
            onSaved={onSaved}
          />
        ) : null}

        <footer className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:left-auto lg:right-0 lg:w-[calc(100%-17rem)]">
          <div className="mx-auto w-full max-w-5xl px-3 py-2.5 sm:px-5 lg:px-6">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="h-10 shrink-0"
                disabled={activeIndex <= 0}
                onClick={() => goTo(activeIndex - 1)}
              >
                Back
              </Button>
              <Button
                variant="ghost"
                className="h-10 shrink-0"
                disabled={readOnly || activeKey === 'review'}
                onClick={() => void saveDraft()}
              >
                Save draft
              </Button>
              <Button
                className="h-10 min-w-0 flex-1 sm:ml-auto sm:flex-none sm:min-w-40 sm:max-w-72"
                disabled={activeIndex >= steps.length - 1}
                onClick={() => goTo(activeIndex + 1)}
              >
                <span className="truncate sm:hidden">
                  {activeIndex >= steps.length - 1 ? 'Last step' : 'Next'}
                </span>
                <span className="hidden truncate sm:inline">
                  {activeIndex >= steps.length - 1
                    ? 'Last step'
                    : `Next: ${steps[activeIndex + 1]?.title ?? ''}`}
                </span>
              </Button>
            </div>
          </div>
        </footer>

        <p className="text-center text-xs text-muted-foreground">
          <Link href={backHref} className={buttonVariants({ variant: 'link', size: 'sm' })}>
            {backLabel}
          </Link>
        </p>
      </div>

      {stepsOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close the step list"
            onClick={() => setStepsOpen(false)}
            className="absolute inset-0 h-full w-full bg-slate-950/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Onboarding steps"
            className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-2xl border-t bg-card p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-xl"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Steps</p>
                <p className="text-xs text-muted-foreground">
                  {completed} of {sections.length} sections complete
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStepsOpen(false)}
                className="h-10 shrink-0 rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent"
              >
                Close
              </button>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
            </div>
            <nav aria-label="Form sections" className="mt-3">
              {stepsNav}
            </nav>
          </div>
        </div>
      ) : null}
    </div>
  );
}
