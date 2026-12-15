import { Grape } from "lucide-react";

import { BOX_WEIGHT_KG, varieties } from "@/content/site";

export function Varieties() {
  if (varieties.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center md:p-12">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-magenta-soft text-magenta">
          <Grape className="size-5" />
        </span>
        <h3 className="mt-4 text-xl font-medium text-primary">This season's varieties</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          The varieties, prices and harvest dates for this season will be listed here as soon as the
          farm confirms them.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {varieties.map((v) => (
        <article
          key={v.slug}
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-transform duration-300 hover:-translate-y-1"
        >
          {v.image ? (
            <img
              src={v.image}
              alt={`${v.name} grapes`}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          ) : null}
          <div className="p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-medium text-primary">{v.name}</h3>
              <span
                className={
                  v.available
                    ? "rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground"
                    : "rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
                }
              >
                {v.available ? "Available" : "Ordering opens soon"}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.description}</p>
            {v.harvestNote ? (
              <p className="mt-3 text-sm font-medium text-foreground">Harvest: {v.harvestNote}</p>
            ) : null}
            <div className="mt-5 flex items-baseline justify-between border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">{BOX_WEIGHT_KG} kg box</span>
              {v.pricePerBoxInr !== undefined ? (
                <span className="font-display text-xl text-primary">
                  ₹{v.pricePerBoxInr.toLocaleString("en-IN")}
                </span>
              ) : v.priceRangeInr !== undefined ? (
                <div className="text-right">
                  <span className="font-display text-xl text-primary">
                    ₹{v.priceRangeInr[0].toLocaleString("en-IN")}–₹
                    {v.priceRangeInr[1].toLocaleString("en-IN")}
                  </span>
                  {v.priceNote ? (
                    <p className="text-xs text-muted-foreground">{v.priceNote}</p>
                  ) : null}
                </div>
              ) : (
                <span className="text-sm font-medium text-primary">Nashik farm-direct</span>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
