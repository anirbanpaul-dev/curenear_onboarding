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

export default async function LandingPage() {
  const session = await getCurrentUser();

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16">
      <section className="max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Provider onboarding
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight">
          Put your health service on CureNear
        </h1>
        <p className="mt-4 text-base text-muted-foreground">
          Doctors, clinics, diagnostic centres, pharmacies and care providers can register here. Add
          your details once, upload your documents and track the review in the same account.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {session ? (
            <Link
              href={homePathForRole(session.user.role)}
              className="rounded-md bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:bg-primary/90"
            >
              Go to your account
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="rounded-md bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:bg-primary/90"
              >
                Register your service
              </Link>
              <Link
                href="/login"
                className="rounded-md border px-5 py-2.5 font-medium hover:bg-accent"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="mt-16">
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

      <section className="mt-16">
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
