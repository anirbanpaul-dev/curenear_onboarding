import Link from 'next/link';
import { cn } from '@/lib/utils';

/** One number with a label, used on the overview pages. */
export function StatCard({
  label,
  value,
  hint,
  href,
  emphasis = false,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  href?: string;
  emphasis?: boolean;
  className?: string;
}) {
  const body = (
    <>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          'mt-1.5 text-3xl font-semibold tabular-nums tracking-tight',
          emphasis ? 'text-primary' : 'text-foreground',
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </>
  );

  const shell = cn(
    'block h-full rounded-xl border bg-card p-4 shadow-sm transition-colors sm:p-5',
    href ? 'hover:border-primary/40 hover:bg-accent/30' : null,
    className,
  );

  return href ? (
    <Link href={href} className={shell}>
      {body}
    </Link>
  ) : (
    <div className={shell}>{body}</div>
  );
}
