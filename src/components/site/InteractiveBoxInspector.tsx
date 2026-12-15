import { Flame, PackageCheck, QrCode, ShieldCheck, Sparkles, Sprout } from "lucide-react";
import { useState } from "react";

import boxImg from "@/assets/grape-box.jpg";
import boxPhoto from "@/assets/gokul-box-top.jpg.asset.json";
import { BOX_WEIGHT_KG, varieties } from "@/content/site";
import { useMediaQuery } from "@/hooks/use-media-query";

type Hotspot = {
  id: string;
  x: number;
  y: number;
  badge: string;
  title: string;
  detail: string;
  icon: typeof QrCode;
};

const HOTSPOTS: Hotspot[] = [
  {
    id: "qr",
    x: 24,
    y: 28,
    badge: "QR Traceability",
    title: "Scan the farm-printed QR seal",
    detail:
      "Every GOKUL FARMS box carries a printed QR code linking straight back to our site for easy reordering and harvest verification.",
    icon: QrCode,
  },
  {
    id: "pack",
    x: 72,
    y: 34,
    badge: "Ventilated 2 kg Box",
    title: "Packed at Pimpalgaon (B), never repacked",
    detail:
      "Rigid ventilated cartons keep 2 kg of berries cushioned in a single layer—reducing bruising between Nashik and your doorstep.",
    icon: PackageCheck,
  },
  {
    id: "bloom",
    x: 48,
    y: 66,
    badge: "Natural Waxy Bloom",
    title: "Intact powdery bloom means minimal handling",
    detail:
      "The soft matte bloom on Flame berries protects freshness naturally. Because we skip wholesale mandis, berries arrive untouched.",
    icon: Sparkles,
  },
  {
    id: "origin",
    x: 76,
    y: 74,
    badge: "Single-Farm Origin",
    title: "Direct from our own Nashik vines",
    detail:
      "No traders or mixed-lot sourcing. Every box in your neighbourhood shipment is harvested from our own blocks in Niphad, Nashik.",
    icon: Sprout,
  },
];

const SENSORY_BARS = [
  { label: "Crisp Seedless Snap", value: 94, note: "Firm, thin-skinned crunch" },
  { label: "Natural Sweetness", value: 88, note: "Balanced late-season Brix" },
  { label: "Protective Bloom", value: 96, note: "Minimal-touch farm packing" },
  { label: "Chilled Freshness", value: 90, note: "Keep unwashed until eating" },
];

/**
 * Interactive 3D tilting box inspector with clickable packaging hotspots
 * and a Flame grape sensory profile switcher.
 */
export function InteractiveBoxInspector() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [activeId, setActiveId] = useState<string>(HOTSPOTS[0]?.id ?? "qr");
  const [tab, setTab] = useState<"hotspots" | "sensory">("hotspots");
  const [showInside, setShowInside] = useState(false);

  const activeSpot = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[0];
  const flame = varieties[0];

  function handleMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ rx: ny * -12, ry: nx * 14 });
  }

  return (
    <div
      id="box-inspector"
      className="grid scroll-mt-20 items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16"
    >
      {/* Left: Interactive 3D Tilting Box with Clickable Hotspots */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="eyebrow">Interactive box inspector</span>
          <button
            type="button"
            onClick={() => setShowInside((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-magenta hover:text-magenta"
          >
            {showInside ? "View branded outer box" : "Peek inside the 2 kg pack"}
          </button>
        </div>

        <div
          onPointerMove={handleMove}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          className="perspective-[1100px]"
        >
          <div
            className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-2xl transition-transform duration-200 ease-out"
            style={
              reducedMotion
                ? undefined
                : {
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    transformStyle: "preserve-3d",
                  }
            }
          >
            <img
              src={showInside ? boxImg : boxPhoto.url}
              alt={
                showInside
                  ? "Freshly packed red Flame grapes inside a GOKUL FARMS 2 kg box"
                  : "The GOKUL FARMS branded 2 kg grape box"
              }
              className="aspect-[4/3] size-full object-cover transition-opacity duration-300"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10"
            />

            {/* Interactive Hotspots */}
            {HOTSPOTS.map((spot, idx) => {
              const selected = spot.id === activeId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => {
                    setActiveId(spot.id);
                    setTab("hotspots");
                  }}
                  aria-label={spot.badge}
                  aria-pressed={selected}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden ${
                    selected
                      ? "z-20 flex size-9 scale-110 items-center justify-center bg-magenta text-white shadow-lg ring-4 ring-white/40 sm:size-auto sm:px-3 sm:py-1.5 sm:ring-0"
                      : "z-10 flex size-8 items-center justify-center border-2 border-white bg-[#0d2215]/85 text-white shadow-md hover:scale-110 hover:bg-magenta"
                  }`}
                >
                  {selected ? (
                    <>
                      <span className="text-[0.68rem] font-bold sm:hidden">{idx + 1}</span>
                      <span className="hidden items-center gap-1.5 text-[0.68rem] font-bold tracking-wider uppercase whitespace-nowrap sm:flex">
                        <span className="size-1.5 animate-pulse rounded-full bg-white" />
                        {spot.badge}
                      </span>
                    </>
                  ) : (
                    <span className="text-[0.68rem] font-bold">{idx + 1}</span>
                  )}
                </button>
              );
            })}

            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-[0.68rem] text-white/90 sm:inset-x-4 sm:bottom-4 sm:text-xs">
              <span className="rounded-full bg-black/50 px-3 py-1 backdrop-blur-sm">
                <span className="sm:hidden">Tap numbered pins</span>
                <span className="hidden sm:inline">Move cursor to tilt · Tap numbered pins</span>
              </span>
              <span className="rounded-full bg-black/50 px-3 py-1 font-semibold backdrop-blur-sm">
                {BOX_WEIGHT_KG} kg · {flame?.name ?? "Flame"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Hotspot Detail & Flame Sensory Profile Tabs */}
      <div>
        <div className="inline-flex rounded-full border border-border bg-secondary p-1">
          <button
            type="button"
            onClick={() => setTab("hotspots")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors ${
              tab === "hotspots"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Packaging & Farm Pins
          </button>
          <button
            type="button"
            onClick={() => setTab("sensory")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors ${
              tab === "sensory"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Flame Grape Profile
          </button>
        </div>

        {tab === "hotspots" && activeSpot ? (
          <div className="mt-6">
            <h2 className="text-3xl leading-[1.1] font-medium text-primary md:text-4xl">
              Not just another box of{" "}
              <em className="font-editorial text-magenta italic">grapes.</em>
            </h2>

            {/* Hotspot pill selector */}
            <div className="mt-5 flex flex-wrap gap-2">
              {HOTSPOTS.map((spot, idx) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveId(spot.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    spot.id === activeId
                      ? "border-magenta bg-magenta-soft text-magenta"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>0{idx + 1}</span>
                  <span>{spot.badge}</span>
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-magenta-soft text-magenta">
                  <activeSpot.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-wider text-magenta uppercase">
                    {activeSpot.badge}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-medium text-primary">
                    {activeSpot.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {activeSpot.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <h2 className="text-3xl leading-[1.1] font-medium text-primary md:text-4xl">
              Built for <em className="font-editorial text-magenta italic">Flame</em> crispness.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {flame?.description ??
                "Our red Flame variety is harvested when natural sugars and crunch peak."}
            </p>
            <div className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
              {SENSORY_BARS.map((bar) => (
                <div key={bar.label}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-foreground">{bar.label}</span>
                    <span className="text-muted-foreground">{bar.note}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-magenta transition-all duration-500"
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Tip: Refrigerate unwashed in the ventilated box and rinse just before serving.
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Flame className="size-3.5 text-magenta" aria-hidden="true" />
            Real box photograph · No stock mockups
          </span>
        </div>
      </div>
    </div>
  );
}
