import { Grape, Home, MapPinned, Package, Truck } from "lucide-react";

import { journeyStages } from "@/content/site";

const icons = [Grape, Package, Truck, MapPinned, Home];

/** The five stages a box travels through, drawn as one connected line. */
export function JourneyStages() {
  return (
    <ol className="grid lg:grid-cols-5">
      {journeyStages.map((stage, i) => {
        const Icon = icons[i] ?? Grape;
        const last = i === journeyStages.length - 1;
        return (
          <li
            key={stage.title}
            className="group reveal relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:gap-0 lg:pb-0"
          >
            {last ? null : (
              <span
                aria-hidden="true"
                className="absolute top-14 left-7 h-[calc(100%-3.5rem)] border-l border-dashed border-leaf/40 lg:top-7 lg:left-14 lg:h-0 lg:w-[calc(100%-3.5rem)] lg:border-t lg:border-l-0"
              />
            )}
            <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full border border-leaf/50 bg-primary text-leaf transition-all duration-300 group-hover:scale-105 group-hover:border-magenta-bright group-hover:text-magenta-bright">
              <Icon className="size-6" />
            </span>
            <div className="min-w-0 lg:mt-6 lg:pr-6">
              <p className="text-xs font-bold tracking-[0.18em] text-magenta-bright uppercase">
                <span className="font-display text-base tracking-normal">
                  {String(i + 1).padStart(2, "0")}
                </span>{" "}
                — {stage.title}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">
                {stage.body}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
