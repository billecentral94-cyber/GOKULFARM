import {
  Flame,
  PackageCheck,
  Pause,
  Play,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sprout,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import boxBottom from "@/assets/box-bottom.jpg";
import boxLong from "@/assets/box-long.jpg";
import boxShort from "@/assets/box-short.jpg";
import boxTop from "@/assets/box-top.jpg";
import boxImg from "@/assets/grape-box.jpg";
import { BOX_WEIGHT_KG, varieties } from "@/content/site";
import { useMediaQuery } from "@/hooks/use-media-query";

type Highlight = {
  id: string;
  badge: string;
  title: string;
  detail: string;
  icon: typeof QrCode;
};

const HIGHLIGHTS: Highlight[] = [
  {
    id: "origin",
    badge: "Single-Farm Origin",
    title: "Packed at Pimpalgaon (B), Niphad",
    detail:
      "Printed right on the carton: GOKUL FARM, D.J. MORE, Pimpalgaon (B), Tal. Niphad, Dist. Nashik — single-farm harvest with zero middlemen.",
    icon: Sprout,
  },
  {
    id: "pack",
    badge: "Ventilated 2 kg Box",
    title: "2 Kg. When Packed · Residue Free",
    detail:
      "Rigid ventilated cartons keep 2 kg of Flame grapes cushioned, cooled, and breathable from our Nashik packhouse to your doorstep.",
    icon: PackageCheck,
  },
  {
    id: "bloom",
    badge: "Natural Waxy Bloom",
    title: "Intact powdery bloom means minimal handling",
    detail:
      "Skipping wholesale mandis keeps the delicate protective bloom on every berry intact until the box opens in your kitchen.",
    icon: Sparkles,
  },
  {
    id: "qr",
    badge: "Direct Reordering",
    title: "Farm contact & Lot traceability",
    detail:
      "Every carton carries farm booking contacts, cold-storage care notes, and a lot box for straightforward seasonal batch tracking.",
    icon: QrCode,
  },
];

const SENSORY_BARS = [
  { label: "Crisp Seedless Snap", value: 94, note: "Firm, thin-skinned crunch" },
  { label: "Natural Sweetness", value: 88, note: "Balanced late-season Brix" },
  { label: "Protective Bloom", value: 96, note: "Minimal-touch farm packing" },
  { label: "Chilled Freshness", value: 90, note: "Keep unwashed until eating" },
];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/**
 * Computes approximate studio light shading (0..0.34 dark overlay opacity)
 * for each face normal after Rx(rxDeg) * Ry(ryDeg).
 */
function faceShade(nx: number, ny: number, nz: number, rxDeg: number, ryDeg: number) {
  const ry = (ryDeg * Math.PI) / 180;
  const rx = (rxDeg * Math.PI) / 180;
  // Rotate around Y first
  const x1 = nx * Math.cos(ry) + nz * Math.sin(ry);
  const y1 = ny;
  const z1 = -nx * Math.sin(ry) + nz * Math.cos(ry);
  // Then rotate around X (CSS screen X tilt: positive rx tips top away, normal Y points down in CSS)
  const x2 = x1;
  const y2 = y1 * Math.cos(rx) - z1 * Math.sin(rx);
  const z2 = y1 * Math.sin(rx) + z1 * Math.cos(rx);
  // Key light from upper-front-right (Y-up in world corresponds to -Y in CSS)
  const dot = clamp(x2 * 0.38 - y2 * 0.72 + z2 * 0.58, -1, 1);
  return clamp((0.88 - dot) * 0.19, 0, 0.32);
}

/**
 * Interactive revolving 3D GOKUL FARMS 2 kg carton viewer built from
 * colour-enhanced photographs of every side, plus a Flame sensory profile switcher.
 */
export function InteractiveBoxInspector() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const shadeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [stageWidth, setStageWidth] = useState(520);
  const [activeId, setActiveId] = useState<string>(HIGHLIGHTS[0]?.id ?? "origin");
  const [tab, setTab] = useState<"details" | "sensory">("details");
  const [showInside, setShowInside] = useState(false);
  const [paused, setPaused] = useState(false);

  const rotRef = useRef({ rx: -21, ry: 28, dragging: false, lx: 0, ly: 0, vx: 0, vy: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) setStageWidth(rect.width);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showInside]);

  useEffect(() => {
    if (showInside) return;
    let raf = 0;
    let last = performance.now();

    // Outward normals in CSS coordinates (+X right, -Y up, +Z toward viewer)
    const normals: Array<readonly [number, number, number]> = [
      [0, 0, 1], // Front (Long)
      [0, 0, -1], // Back (Long)
      [1, 0, 0], // Right (Short)
      [-1, 0, 0], // Left (Short)
      [0, -1, 0], // Top
      [0, 1, 0], // Bottom
    ];

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = rotRef.current;

      if (!r.dragging) {
        if (!reducedMotion && !paused) {
          r.ry += dt * 22;
        }
        r.ry += r.vy * dt * 60;
        r.rx = clamp(r.rx + r.vx * dt * 60, -72, 72);
        r.vx *= 0.9;
        r.vy *= 0.9;
      }

      if (boxRef.current) {
        boxRef.current.style.transform = `rotateX(${r.rx.toFixed(2)}deg) rotateY(${r.ry.toFixed(2)}deg)`;
      }

      for (let i = 0; i < normals.length; i++) {
        const shadeEl = shadeRefs.current[i];
        const n = normals[i];
        if (shadeEl && n) {
          const op = faceShade(n[0], n[1], n[2], r.rx, r.ry);
          shadeEl.style.opacity = op.toFixed(3);
        }
      }

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [paused, reducedMotion, showInside]);

  const activeHighlight = HIGHLIGHTS.find((h) => h.id === activeId) ?? HIGHLIGHTS[0];
  const flame = varieties[0];

  // Authentic carton proportions from the 2 kg box (~2.9 : 1.0 : 1.93)
  const boxW = Math.round(clamp(stageWidth * 0.56, 195, 340));
  const boxH = Math.round(boxW / 2.9);
  const boxD = Math.round(boxW / 1.5);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (showInside) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = rotRef.current;
    r.dragging = true;
    r.lx = e.clientX;
    r.ly = e.clientY;
    r.vx = 0;
    r.vy = 0;
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const r = rotRef.current;
    if (!r.dragging) return;
    const dx = e.clientX - r.lx;
    const dy = e.clientY - r.ly;
    r.vy = dx * 0.32;
    r.vx = -dy * 0.32;
    r.ry += dx * 0.42;
    r.rx = clamp(r.rx - dy * 0.42, -72, 72);
    r.lx = e.clientX;
    r.ly = e.clientY;
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    rotRef.current.dragging = false;
  }

  const faces = [
    {
      key: "front",
      src: boxLong,
      alt: "GOKUL FARMS 2 kg box front long side",
      w: boxW,
      h: boxH,
      transform: `translateZ(${boxD / 2}px)`,
    },
    {
      key: "back",
      src: boxLong,
      alt: "GOKUL FARMS 2 kg box back long side",
      w: boxW,
      h: boxH,
      transform: `rotateY(180deg) translateZ(${boxD / 2}px)`,
    },
    {
      key: "right",
      src: boxShort,
      alt: "GOKUL FARMS 2 kg box right side with farm details",
      w: boxD,
      h: boxH,
      transform: `rotateY(90deg) translateZ(${boxW / 2}px)`,
    },
    {
      key: "left",
      src: boxShort,
      alt: "GOKUL FARMS 2 kg box left side with farm details",
      w: boxD,
      h: boxH,
      transform: `rotateY(-90deg) translateZ(${boxW / 2}px)`,
    },
    {
      key: "top",
      src: boxTop,
      alt: "GOKUL FARMS 2 kg box top lid",
      w: boxW,
      h: boxD,
      transform: `rotateX(90deg) translateZ(${boxH / 2}px)`,
    },
    {
      key: "bottom",
      src: boxBottom,
      alt: "GOKUL FARMS 2 kg box bottom flaps",
      w: boxW,
      h: boxD,
      transform: `rotateX(-90deg) translateZ(${boxH / 2}px)`,
    },
  ];

  return (
    <div
      id="box-inspector"
      className="grid scroll-mt-20 items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16"
    >
      {/* Left: Revolving 3D Box Stage (or inside grape pack view) */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="eyebrow">Interactive 3D box</span>
          <div className="flex items-center gap-2">
            {showInside ? null : (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Resume 3D rotation" : "Pause 3D rotation"}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                <span>{paused ? "Spin" : "Pause"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowInside((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-magenta hover:text-magenta"
            >
              {showInside ? "View 3D outer box" : "Peek inside the 2 kg pack"}
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ touchAction: showInside ? "auto" : "none" }}
          className={`relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-[#f6f2e8] via-[#efeade] to-[#e4decb] shadow-2xl select-none dark:from-[#18251d] dark:via-[#121d16] dark:to-[#0c140f] ${
            showInside ? "" : "cursor-grab active:cursor-grabbing"
          }`}
        >
          {showInside ? (
            <>
              <img
                src={boxImg}
                alt="Freshly packed red Flame grapes inside a GOKUL FARMS 2 kg box"
                className="size-full object-cover transition-opacity duration-300"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10"
              />
            </>
          ) : (
            <div
              className="flex size-full items-center justify-center"
              style={{ perspective: "1050px" }}
            >
              {/* Soft studio floor shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full bg-black/25 blur-2xl"
                style={{
                  width: `${Math.round(boxW * 0.92)}px`,
                  height: `${Math.round(boxD * 0.42)}px`,
                  transform: `translateY(${Math.round(boxH * 0.95)}px)`,
                }}
              />

              <div
                ref={boxRef}
                role="img"
                aria-label="Revolving 3D GOKUL FARMS 2 kg grape box showing all sides"
                style={{
                  position: "relative",
                  width: 0,
                  height: 0,
                  transformStyle: "preserve-3d",
                  transform: "rotateX(-21deg) rotateY(28deg)",
                }}
              >
                {faces.map((face, idx) => (
                  <div
                    key={face.key}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width: `${face.w}px`,
                      height: `${face.h}px`,
                      marginLeft: `${-face.w / 2}px`,
                      marginTop: `${-face.h / 2}px`,
                      transform: face.transform,
                      backfaceVisibility: "hidden",
                      overflow: "hidden",
                      boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.14)",
                    }}
                  >
                    <img
                      src={face.src}
                      alt={face.alt}
                      draggable={false}
                      className="size-full object-fill"
                    />
                    <div
                      ref={(el) => {
                        shadeRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-black"
                      style={{ opacity: 0.08 }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-[0.68rem] text-white/95 sm:inset-x-4 sm:bottom-4 sm:text-xs">
            <span className="rounded-full bg-black/55 px-3 py-1 backdrop-blur-sm">
              {showInside
                ? "Packed fresh at our Nashik farm"
                : "Drag to spin 360° · Live 3D carton"}
            </span>
            <span className="rounded-full bg-black/55 px-3 py-1 font-semibold backdrop-blur-sm">
              {BOX_WEIGHT_KG} kg · {flame?.name ?? "Flame"}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Packaging Highlights & Flame Sensory Profile Tabs */}
      <div>
        <div className="inline-flex rounded-full border border-border bg-secondary p-1">
          <button
            type="button"
            onClick={() => setTab("details")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors ${
              tab === "details"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Box Highlights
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

        {tab === "details" && activeHighlight ? (
          <div className="mt-6">
            <h2 className="text-3xl leading-[1.1] font-medium text-primary md:text-4xl">
              Not just another box of{" "}
              <em className="font-editorial text-magenta italic">grapes.</em>
            </h2>

            <div className="mt-5 flex flex-wrap gap-2">
              {HIGHLIGHTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    item.id === activeId
                      ? "border-magenta bg-magenta-soft text-magenta"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>0{idx + 1}</span>
                  <span>{item.badge}</span>
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-magenta-soft text-magenta">
                  <activeHighlight.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-wider text-magenta uppercase">
                    {activeHighlight.badge}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-medium text-primary">
                    {activeHighlight.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {activeHighlight.detail}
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
            Real GOKUL FARMS 2 kg carton · All sides photographed
          </span>
        </div>
      </div>
    </div>
  );
}
