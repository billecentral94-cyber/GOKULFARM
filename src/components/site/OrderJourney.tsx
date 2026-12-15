import { BadgeCheck, CircleDashed } from "lucide-react";

import { farmOrigin } from "@/content/site";

/** Only facts recorded by the farm or a delivery partner. Anything unset stays blank. */
export type VerifiedJourney = {
  harvestBatch?: string;
  packingDate?: string;
  shipmentStatus?: string;
  distributionStatus?: string;
  estimatedDelivery?: string;
};

export function OrderJourney({ journey = {} }: { journey?: VerifiedJourney }) {
  const rows: { label: string; value: string | undefined; hint: string }[] = [
    { label: "Farm origin", value: farmOrigin, hint: "" },
    {
      label: "Harvest batch",
      value: journey.harvestBatch,
      hint: "Matches the lot number on your box",
    },
    { label: "Packing date", value: journey.packingDate, hint: "Recorded when your box is packed" },
    {
      label: "Shipment status",
      value: journey.shipmentStatus,
      hint: "Updated when the shipment leaves the farm",
    },
    {
      label: "Distribution status",
      value: journey.distributionStatus,
      hint: "Updated when a delivery partner is assigned",
    },
    {
      label: "Estimated delivery date",
      value: journey.estimatedDelivery,
      hint: "Set from the delivery schedule for your zone",
    },
  ];

  return (
    <div className="reveal rounded-3xl border border-border bg-card p-6 shadow-soft md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-2xl font-medium text-primary">Your order journey</h3>
        <span className="rounded-full bg-magenta-soft px-3 py-1 text-xs font-semibold text-magenta">
          Available when ordering opens
        </span>
      </div>
      <ol className="mt-6">
        {rows.map((row) => (
          <li
            key={row.label}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0"
          >
            {row.value ? (
              <BadgeCheck className="mt-0.5 size-5 text-primary" aria-hidden="true" />
            ) : (
              <CircleDashed className="mt-0.5 size-5 text-muted-foreground/60" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{row.label}</p>
              {row.value ? (
                <p className="mt-0.5 font-semibold text-foreground">{row.value}</p>
              ) : (
                <p className="mt-0.5 text-sm text-muted-foreground/80 italic">
                  Not recorded yet · {row.hint}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
