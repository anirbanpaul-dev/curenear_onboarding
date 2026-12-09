import Link from 'next/link';
import { providerTypeLabels, providerTypes, type ProviderType } from '@curenear/shared';
import { getCurrentUser, homePathForRole } from '@/server/session';

export const dynamic = 'force-dynamic';

const categoryNotes: Record<ProviderType, string> = {
  doctor: 'Individual practitioners, with registration and qualification details.',
  clinic: 'Clinics and polyclinics, with their branches and doctors.',
  diagnostic_centre: 'Labs and imaging centres, with tests and accreditations.',
  pharmacy: 'Retail and online pharmacies, with licences and delivery details.',
  care_provider: 'Home care and staffing agencies, with categories and coverage.',
};

const steps = [
  {
    title: 'Register',
    text: 'Create an account with your email and mobile number, and pick the service category.',
  },
  {
    title: 'Add your details',
    text: 'Fill in registration, address, document and service details at your own pace.',
  },
  {
    title: 'Get reviewed',
    text: 'Our team checks the details and documents. You see the status in your account.',
  },
];

const bannerFacts = [
  'One account for every step',
  'Documents upload in the same form',
  'Status and review notes in your dashboard',
];

export default async function LandingPage() {
  const session = await getCurrentUser();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-900 via-primary to-cyan-700 text-white shadow-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-300/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-emerald-300/20 blur-2xl"
        />

        <div className="relative grid gap-8 px-5 py-10 sm:gap-10 sm:px-10 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-white/90">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
              Provider onboarding
            </span>
            <h1 className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              Put your health service on CureNear
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Doctors, clinics, diagnostic centres, pharmacies and care providers register here. Add
              your details once, upload your documents and track the review in the same account.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {session ? (
                <Link
                  href={homePathForRole(session.user.role)}
                  className="rounded-md bg-white px-5 py-2.5 font-medium text-primary shadow-sm hover:bg-white/90"
                >
                  Go to your account
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="rounded-md bg-white px-5 py-2.5 font-medium text-primary shadow-sm hover:bg-white/90"
                  >
                    Register your service
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-md border border-white/40 px-5 py-2.5 font-medium text-white hover:bg-white/10"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              {bannerFacts.map((fact) => (
                <li key={fact} className="flex items-center gap-2">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4 text-emerald-300"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0l-3.5-3.5a1 1 0 1 1 1.4-1.4l2.8 2.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {fact}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-white/70">
              What happens next
            </p>
            <ol className="mt-3 space-y-3">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-semibold">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{step.title}</span>
                    <span className="block text-xs leading-relaxed text-white/75">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-5 border-t border-white/20 pt-4 text-xs text-white/70">
              Five provider types. One form, and one review team.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10 sm:mt-14">
        <h2 className="text-lg font-semibold">Who can register</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {providerTypes.map((type) => (
            <li key={type} className="rounded-lg border bg-card p-5">
              <h3 className="font-medium">{providerTypeLabels[type]}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{categoryNotes[type]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 sm:mt-14">
        <h2 className="text-lg font-semibold">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-lg border bg-card p-5">
              <span className="text-xs font-semibold text-muted-foreground">Step {index + 1}</span>
              <h3 className="mt-1 font-medium">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
