import { CheckCircle2, Clock, MapPin, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deliveryRegions } from "@/content/delivery";
import { contact } from "@/content/site";
import { checkDeliveryAvailability, type AvailabilityResult } from "@/lib/delivery";

function whatsappLink(pincode: string) {
  if (!contact.whatsapp) return undefined;
  const text = `Hello GOKUL FARMS, I would like grape delivery at PIN code ${pincode}.`;
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

function ResultPanel({ result }: { result: AvailabilityResult }) {
  if (result.status === "invalid") {
    return <p className="text-sm font-medium text-destructive">Enter a valid 6-digit PIN code.</p>;
  }

  if (result.status === "serviceable") {
    return (
      <div className="flex gap-3 rounded-2xl bg-accent p-4 text-accent-foreground">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 text-sm">
          <p className="font-semibold">
            We deliver to {result.pincode} — {result.region.name}.
          </p>
          {result.region.deliveryEstimate ? (
            <p className="mt-1">{result.region.deliveryEstimate}</p>
          ) : null}
        </div>
      </div>
    );
  }

  const link = whatsappLink(result.pincode);
  return (
    <div className="rounded-2xl bg-magenta-soft p-4 text-sm text-foreground">
      <div className="flex gap-3">
        <Clock className="mt-0.5 size-5 shrink-0 text-magenta" aria-hidden="true" />
        <div className="min-w-0">
          {result.status === "upcoming" ? (
            <>
              <p className="font-semibold">
                {result.pincode} is in the {result.region.name} region
                {result.region.note ? ` — ${result.region.note}` : ""}.
              </p>
              <p className="mt-1 text-muted-foreground">
                Ordering has not opened yet, and the exact delivery areas are still being finalised.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">We do not deliver to {result.pincode} yet.</p>
              <p className="mt-1 text-muted-foreground">
                We open new cities and regions as our distribution network grows.
              </p>
            </>
          )}
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 font-semibold text-magenta hover:underline"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Tell the farm you want delivery here
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function RegionList({
  title,
  empty,
  status,
}: {
  title: string;
  empty: string;
  status: "active" | "upcoming";
}) {
  const regions = deliveryRegions.filter((r) => r.status === status);
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <p className="eyebrow">{title}</p>
      {regions.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {regions.map((r) => (
            <li key={r.slug} className="flex gap-3">
              <MapPin className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-xl text-primary">
                  {r.name}
                  <span className="font-sans text-sm text-muted-foreground">, {r.state}</span>
                </p>
                {r.note ? (
                  <p className="text-sm text-muted-foreground first-letter:uppercase">{r.note}</p>
                ) : null}
                {r.deliveryEstimate ? (
                  <p className="mt-1 text-sm font-medium text-foreground">{r.deliveryEstimate}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DeliveryAvailability() {
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setResult(checkDeliveryAvailability(pin, deliveryRegions));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
      <div className="reveal rounded-3xl surface-green p-6 text-primary-foreground shadow-soft md:p-10">
        <h3 className="text-2xl font-medium md:text-3xl">Check your PIN code</h3>
        <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">
          Enter the PIN code of your delivery address to see whether we deliver there.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row" noValidate>
          <label htmlFor="pincode" className="sr-only">
            PIN code
          </label>
          <Input
            id="pincode"
            name="pincode"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={7}
            placeholder="6-digit PIN code"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setResult(null);
            }}
            className="h-12 rounded-full border-transparent bg-background px-5 text-base text-foreground"
          />
          <Button
            type="submit"
            size="lg"
            className="h-12 shrink-0 rounded-full bg-magenta px-7 text-magenta-foreground hover:bg-magenta/90"
          >
            Check availability
          </Button>
        </form>
        <div aria-live="polite" className="mt-5 min-h-6">
          {result ? (
            <div className="animate-in duration-300 fade-in slide-in-from-bottom-1">
              {result.status === "invalid" ? (
                <p className="text-sm font-medium text-magenta-bright">
                  Enter a valid 6-digit PIN code.
                </p>
              ) : (
                <ResultPanel result={result} />
              )}
            </div>
          ) : null}
        </div>
      </div>
      <div className="grid content-start gap-4">
        <RegionList
          title="Delivering now"
          status="active"
          empty="Ordering has not opened yet, so no location is being served right now."
        />
        <RegionList
          title="Opening next"
          status="upcoming"
          empty="New locations will be announced here."
        />
        <p className="px-1 text-sm leading-relaxed text-muted-foreground">
          Delivery dates are published for each location when it opens, based on the farm's actual
          harvest and shipment schedule.
        </p>
      </div>
    </div>
  );
}
