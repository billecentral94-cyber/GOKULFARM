import { MapPin, Package, Sprout, Truck, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BOX_WEIGHT_KG, farmOrigin } from "@/content/site";
import { useMediaQuery } from "@/hooks/use-media-query";

type Stop = {
  id: string;
  step: string;
  place: string;
  title: string;
  body: string;
  x: number;
  y: number;
  icon: typeof Sprout;
};

const STOPS: Stop[] = [
  {
    id: "harvest",
    step: "01",
    place: "Pimpalgaon (B), Nashik",
    title: "Hand-harvested on our vines",
    body: `Grapes are picked from ${farmOrigin} only when the batch is ready—never sitting in wholesale warehouses.`,
    x: 72,
    y: 165,
    icon: Sprout,
  },
  {
    id: "pack",
    step: "02",
    place: "Farm Packhouse, Niphad",
    title: `Packed in ${BOX_WEIGHT_KG} kg QR boxes`,
    body: `Every order is packed on-farm into our branded ${BOX_WEIGHT_KG} kg ventilated box with a traceability QR code printed on the lid.`,
    x: 205,
    y: 92,
    icon: Package,
  },
  {
    id: "pool",
    step: "03",
    place: "Farm-to-City Transit",
    title: "Pooled by neighbourhood",
    body: "Once your locality reaches its box threshold, orders consolidate onto one dedicated farm shipment.",
    x: 360,
    y: 138,
    icon: Users,
  },
  {
    id: "hub",
    step: "04",
    place: "City Receiving Hub",
    title: "Inspected & sorted by zone",
    body: "Boxes arrive in bulk from Nashik, are checked for condition, and sorted into local delivery batches by PIN code.",
    x: 525,
    y: 78,
    icon: Truck,
  },
  {
    id: "doorstep",
    step: "05",
    place: "Your Doorstep",
    title: "Delivered via local partners",
    body: "Local delivery partners like Porter carry each 2 kg box on the final leg straight to your registered address.",
    x: 668,
    y: 148,
    icon: MapPin,
  },
];

const ROUTE_PATH = "M 72 165 Q 140 80, 205 92 T 360 138 T 525 78 T 668 148";
const TOUR_SEC = 11.5;

/**
 * Automated & interactive Nashik -> City Doorstep SVG route map where a live
 * shipment marker glides continuously along the path and visitors can also scrub or tap stops.
 */
export function RouteJourneyExplorer() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [activeIdx, setActiveIdx] = useState(0);

  const pathRef = useRef<SVGPathElement | null>(null);
  const fillPathRef = useRef<SVGPathElement | null>(null);
  const travelerRef = useRef<SVGGElement | null>(null);
  const progressRef = useRef(0);
  const activeIdxRef = useRef(0);

  function syncVisuals(pct: number) {
    const clamped = Math.max(0, Math.min(1, pct));
    if (fillPathRef.current) {
      fillPathRef.current.style.strokeDashoffset = String((1 - clamped) * 100);
    }
    if (pathRef.current && travelerRef.current) {
      const totalLen = pathRef.current.getTotalLength();
      const pt = pathRef.current.getPointAtLength(clamped * totalLen);
      travelerRef.current.setAttribute(
        "transform",
        `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
      );
    }
    const idx = Math.min(STOPS.length - 1, Math.round(clamped * (STOPS.length - 1)));
    if (idx !== activeIdxRef.current) {
      activeIdxRef.current = idx;
      setActiveIdx(idx);
    }
  }

  useEffect(() => {
    if (reducedMotion) {
      syncVisuals(activeIdxRef.current / (STOPS.length - 1));
      return;
    }

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      progressRef.current = (progressRef.current + dt / TOUR_SEC) % 1;
      syncVisuals(progressRef.current);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  function jumpToStop(idx: number) {
    const pct = idx / (STOPS.length - 1);
    progressRef.current = pct;
    activeIdxRef.current = idx;
    setActiveIdx(idx);
    syncVisuals(pct);
  }

  const current = STOPS[activeIdx] ?? STOPS[0];
  if (!current) return null;

  return (
    <div
      id="route-journey"
      className="scroll-mt-20 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10"
    >
      <div>
        <p className="eyebrow">Interactive route map</p>
        <h3 className="mt-1 font-display text-2xl font-medium text-primary sm:text-3xl">
          Trace a {BOX_WEIGHT_KG} kg box from Nashik to your door
        </h3>
      </div>

      {/* Interactive SVG Route Visualization */}
      <div className="mt-7 overflow-hidden rounded-2xl bg-[#0d2116] p-4 text-[#f7f4ea] sm:p-6">
        <svg
          viewBox="0 0 740 220"
          className="h-auto w-full"
          role="img"
          aria-label="Interactive route from Nashik farm to city doorstep"
        >
          <circle cx="72" cy="165" r="78" fill="none" stroke="rgba(162, 198, 72, 0.10)" />
          <circle cx="72" cy="165" r="118" fill="none" stroke="rgba(162, 198, 72, 0.06)" />
          <circle cx="668" cy="148" r="72" fill="none" stroke="rgba(244, 140, 184, 0.12)" />

          {/* Base dashed route path */}
          <path
            ref={pathRef}
            d={ROUTE_PATH}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="4"
            strokeDasharray="7 7"
            strokeLinecap="round"
          />

          {/* Live animated completed path */}
          <path
            ref={fillPathRef}
            d={ROUTE_PATH}
            fill="none"
            stroke="#b8d95b"
            strokeWidth="4"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100}
          />

          {/* Milestone nodes */}
          {STOPS.map((stop, idx) => {
            const reached = idx <= activeIdx;
            const isCurrent = idx === activeIdx;
            return (
              <g key={stop.id} onClick={() => jumpToStop(idx)} className="cursor-pointer">
                <circle
                  cx={stop.x}
                  cy={stop.y}
                  r={isCurrent ? 13 : 9}
                  fill={isCurrent ? "#f594bc" : reached ? "#b8d95b" : "#1c3828"}
                  stroke="#fcfaf2"
                  strokeWidth={isCurrent ? 2.5 : 2}
                  className="transition-all duration-300"
                />
                <text
                  x={stop.x}
                  y={stop.y - 21}
                  textAnchor="middle"
                  fill={isCurrent ? "#ffffff" : "rgba(255,255,255,0.75)"}
                  fontSize="14"
                  fontWeight={isCurrent ? "700" : "500"}
                >
                  {stop.step}
                </text>
              </g>
            );
          })}

          {/* Continuously travelling live shipment beacon */}
          <g ref={travelerRef} transform="translate(72, 165)" className="pointer-events-none">
            <circle r="18" fill="rgba(245, 148, 188, 0.28)" className="animate-pulse" />
            <circle r="7" fill="#f594bc" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        </svg>
      </div>

      {/* Active automated stage detail card */}
      <div className="mt-6 rounded-2xl border border-border bg-secondary/50 p-5">
        <div className="flex items-start gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-magenta-soft text-magenta">
            <current.icon className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[0.7rem] font-bold tracking-wider text-magenta uppercase">
              Stage {current.step} · {current.place}
            </p>
            <h4 className="mt-1 font-display text-xl font-medium text-primary">{current.title}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{current.body}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
