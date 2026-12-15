import { Progress } from "@/components/ui/progress";
import {
  LOCALITY_STATUS_LABEL,
  localityOrderStatus,
  localityProgressPercent,
} from "@/lib/locality";

export function LocalityProgressCard({
  name,
  requiredBoxes,
  currentBoxes,
  illustration = false,
}: {
  name: string;
  requiredBoxes: number;
  currentBoxes: number;
  /** True when the numbers are an example, not live order data. */
  illustration?: boolean;
}) {
  const percent = localityProgressPercent(currentBoxes, requiredBoxes);
  const status = localityOrderStatus(currentBoxes, requiredBoxes);

  return (
    <div className="reveal rounded-2xl border border-border bg-card p-6 shadow-soft">
      {illustration ? (
        <p className="mb-4 inline-block rounded-full bg-magenta-soft px-3 py-1 text-xs font-semibold text-magenta">
          Example only — not live order data
        </p>
      ) : null}
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-2xl font-medium text-primary">{name}</h3>
        <span className="font-display text-3xl font-medium text-magenta">{percent}%</span>
      </div>
      <Progress value={percent} aria-label={`${name} order progress`} className="mt-4 h-2.5" />
      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Required</dt>
          <dd className="mt-0.5 font-semibold text-foreground">{requiredBoxes} boxes</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Current orders</dt>
          <dd className="mt-0.5 font-semibold text-foreground">{currentBoxes} boxes</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">Status</dt>
          <dd className="mt-0.5 font-semibold text-foreground">{LOCALITY_STATUS_LABEL[status]}</dd>
        </div>
      </dl>
    </div>
  );
}
