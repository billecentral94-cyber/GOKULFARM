import { Link } from "@tanstack/react-router";
import { ArrowRight, Sprout } from "lucide-react";
import { useEffect, useRef } from "react";

import heroGrapesImg from "@/assets/hero-grapes.jpg";
import sceneDelivery from "@/assets/scene-delivery.jpg";
import sceneHarvest from "@/assets/scene-harvest.jpg";
import stageAwakening from "@/assets/stage-awakening.jpg";
import stageClimb from "@/assets/stage-climb.jpg";
import stageTrellis from "@/assets/stage-trellis.jpg";
import { Button } from "@/components/ui/button";
import { BOX_WEIGHT_KG, farmOrigin } from "@/content/site";
import { useMediaQuery } from "@/hooks/use-media-query";

type Chapter = {
  id: string;
  step: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  align: "center-right" | "center-left";
  scrim: "radial-dark" | "left-dark";
  focus: string;
};

const CHAPTERS: Chapter[] = [
  {
    id: "bud-break",
    step: "01",
    eyebrow: "Week 0 · Grafted Flame Vine",
    title: "Bud Break",
    subtitle: "Dormant buds swell on our pruned Niphad vines and new climbing shoots emerge.",
    src: stageAwakening,
    alt: "Pruned grafted woody grapevine cane breaking bud in warm golden light",
    align: "center-right",
    scrim: "radial-dark",
    focus: "object-[38%_center]",
  },
  {
    id: "trellis-bloom",
    step: "02",
    eyebrow: "Weeks 6–8 · Trellis Climber",
    title: "Trellis & Bloom",
    subtitle: "Climbing shoots anchor onto the trellis wire as delicate vineyard blossoms open.",
    src: stageClimb,
    alt: "Young climbing grapevine shoot wrapping a curling tendril around a trellis wire",
    align: "center-right",
    scrim: "radial-dark",
    focus: "object-[34%_center]",
  },
  {
    id: "fruit-set",
    step: "03",
    eyebrow: "Weeks 10–12 · Canopy Set",
    title: "Fruit Set",
    subtitle: "Beneath sunlit trellis leaves, fertilized blossoms develop into tiny green berries.",
    src: stageTrellis,
    alt: "Nashik vineyard overhead trellis canopy with tiny newly set green grape clusters",
    align: "center-left",
    scrim: "left-dark",
    focus: "object-[65%_center]",
  },
  {
    id: "veraison",
    step: "04",
    eyebrow: "Weeks 16–20 · Nashik Sun",
    title: "Veraison",
    subtitle: "Flame berries soften and blush deep ruby-crimson as natural sugars develop.",
    src: heroGrapesImg,
    alt: "Backlit red Flame grape cluster ripening on Nashik vines",
    align: "center-left",
    scrim: "left-dark",
    focus: "object-[72%_center]",
  },
  {
    id: "harvest",
    step: "05",
    eyebrow: "Weeks 20–24 · Optimal Ripeness",
    title: "Harvest",
    subtitle: `Hand-snipped at sunrise and packed straight into ${BOX_WEIGHT_KG} kg boxes—zero middlemen.`,
    src: sceneHarvest,
    alt: "Farmer hands harvesting ripe red Flame grapes into a crate at sunrise",
    align: "center-left",
    scrim: "left-dark",
    focus: "object-[68%_center]",
  },
  {
    id: "your-home",
    step: "06",
    eyebrow: "Direct Delivery · 140–170 Day Season",
    title: "Your Home",
    subtitle: "Pooled by neighbourhood and delivered fresh from our Nashik vines to your doorway.",
    src: sceneDelivery,
    alt: "Fresh 2 kg box of red Flame grapes handed directly at an apartment doorway",
    align: "center-left",
    scrim: "left-dark",
    focus: "object-[68%_center]",
  },
];

const STAGE_SEC = 4.6;

function clamp(v: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

/**
 * Continuous background film experience tracing a grafted Nashik Flame grapevine
 * from pruned cane bud-break and trellis climbing to harvest and doorstep delivery.
 */
export function ScrollVineyardStory() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const textRefs = useRef<Array<HTMLDivElement | null>>([]);
  const titleRefs = useRef<Array<HTMLHeadingElement | null>>([]);
  const bokehCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const canvas = bokehCanvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;

    let cw = 1280;
    let ch = 720;
    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      cw = Math.max(1, rect.width);
      ch = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    const ro = canvas ? new ResizeObserver(resizeCanvas) : null;
    if (canvas && ro) ro.observe(canvas);

    const particles = Array.from({ length: 58 }, (_, i) => {
      const depth = i < 11 ? 0.9 : i < 32 ? 0.55 : 0.25;
      return {
        x: Math.random(),
        y: Math.random(),
        depth,
        r:
          depth > 0.75
            ? 14 + Math.random() * 18
            : depth > 0.4
              ? 3.2 + Math.random() * 4.5
              : 1.2 + Math.random() * 1.8,
        speedY: 0.012 + depth * 0.024,
        drift: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const n = CHAPTERS.length;
    const cycleSec = STAGE_SEC * n;
    const startMs = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const elapsedSec = reducedMotion ? 0 : (now - startMs) / 1000;
      const seg = ((elapsedSec % cycleSec) / cycleSec) * n;
      const base = Math.floor(seg) % n;
      const next = (base + 1) % n;
      const frac = seg - Math.floor(seg);
      const blend = smoothstep(0.62, 0.98, frac);

      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.08;
      ptr.y += (ptr.ty - ptr.y) * 0.08;

      for (let i = 0; i < n; i++) {
        const layer = layerRefs.current[i];
        const img = imgRefs.current[i];
        const text = textRefs.current[i];
        const title = titleRefs.current[i];

        if (layer) {
          let opacity = 0;
          let zIndex = 0;
          if (i === base) {
            opacity = 1;
            zIndex = 1;
          } else if (i === next) {
            opacity = blend;
            zIndex = 2;
          }
          layer.style.opacity = opacity.toFixed(4);
          layer.style.zIndex = String(zIndex);
        }

        if (img) {
          let age = 0;
          if (i === base) age = 0.36 + frac;
          else if (i === next && frac >= 0.62) age = frac - 0.62;
          const u = clamp(age / 1.36);
          const scale = reducedMotion ? 1.03 : 1.02 + u * 0.12;
          const riseY = reducedMotion ? 0 : (0.5 - u) * 16;
          const px = reducedMotion ? 0 : ptr.x * -14;
          const py = reducedMotion ? 0 : ptr.y * -10;
          img.style.transform = `translate3d(${px.toFixed(1)}px, ${(riseY + py).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        }

        if (text) {
          let vis = 0;
          if (i === base) vis = 1 - smoothstep(0.6, 0.82, frac);
          else if (i === next) vis = smoothstep(0.76, 0.98, frac);
          text.style.opacity = vis.toFixed(4);
          const yShift = reducedMotion ? 0 : (1 - vis) * 18;
          text.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
          if (title) {
            const spacing = reducedMotion ? 0.08 : 0.08 + (1 - vis) * 0.12;
            title.style.letterSpacing = `${spacing.toFixed(3)}em`;
          }
        }
      }

      if (ctx && !reducedMotion) {
        ctx.clearRect(0, 0, cw, ch);
        const t = now * 0.001;
        // Stronger bokeh glow in dark stages (Bud Break & The Climb), softer sunlit motes later.
        const darkPhase =
          base === 0 || base === 1
            ? base === 1
              ? 1 - blend * 0.6
              : 1
            : base === n - 1
              ? blend * 0.65
              : 0.35;

        for (const pt of particles) {
          const pyNorm = (pt.y - t * pt.speedY) % 1;
          const yWrapped = pyNorm < 0 ? pyNorm + 1 : pyNorm;
          const xWrapped =
            (pt.x +
              Math.sin(t * 0.45 * pt.drift + pt.phase) * 0.018 +
              ptr.x * pt.depth * 0.025 +
              1) %
            1;

          const x = xWrapped * cw;
          const y = yWrapped * ch;
          const twinkle = 0.55 + 0.45 * Math.sin(t * 1.45 + pt.phase);
          const alpha = (pt.depth > 0.75 ? 0.17 : 0.48) * twinkle * darkPhase;
          if (alpha < 0.01) continue;

          if (pt.depth > 0.75) {
            const grad = ctx.createRadialGradient(x, y, 0, x, y, pt.r);
            grad.addColorStop(0, `rgba(255, 234, 184, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(246, 214, 146, ${(alpha * 0.45).toFixed(3)})`);
            grad.addColorStop(1, "rgba(246, 214, 146, 0)");
            ctx.fillStyle = grad;
          } else {
            ctx.fillStyle = `rgba(255, 236, 190, ${alpha.toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.arc(x, y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [reducedMotion]);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.tx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    pointerRef.current.ty = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
  }

  return (
    <section
      aria-label="GOKUL FARMS — From grafted Nashik vine to your home"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current.tx = 0;
        pointerRef.current.ty = 0;
      }}
      className="relative isolate flex h-[calc(100svh-4rem)] min-h-[540px] w-full flex-col justify-between overflow-hidden bg-[#050806] text-[#f9f6ee]"
    >
      {/* Continuous seamless background film layers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {CHAPTERS.map((chapter, idx) => (
          <div
            key={chapter.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            className="absolute inset-0 will-change-[opacity]"
            style={{ opacity: idx === 0 ? 1 : 0, zIndex: idx === 0 ? 1 : 0 }}
          >
            <img
              ref={(el) => {
                imgRefs.current[idx] = el;
              }}
              src={chapter.src}
              alt=""
              fetchPriority={idx === 0 ? "high" : "auto"}
              className={`size-full object-cover will-change-transform ${chapter.focus}`}
            />
            <div
              className={`absolute inset-0 ${
                chapter.scrim === "radial-dark"
                  ? "bg-gradient-to-t from-black/80 via-black/30 to-black/40 sm:via-transparent"
                  : "bg-gradient-to-t from-[#07110b]/85 via-[#07110b]/45 to-[#07110b]/30 sm:bg-gradient-to-r sm:from-[#07110b]/88 sm:via-[#07110b]/42 sm:to-transparent"
              }`}
            />
          </div>
        ))}
      </div>

      {/* Depth-of-field bokeh particle layer */}
      {reducedMotion ? null : (
        <canvas
          ref={bokehCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 size-full"
        />
      )}

      {/* Subtle farm origin pill top-left */}
      <div className="container-site relative z-30 pt-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-4 py-1.5 text-[0.68rem] font-bold tracking-[0.18em] text-[#edf3d8] uppercase backdrop-blur-md">
          <Sprout className="size-3.5 text-leaf" aria-hidden="true" />
          <span>{farmOrigin}</span>
        </div>
      </div>

      {/* Continuously transitioning botanical story titles */}
      <div className="relative flex-1">
        {CHAPTERS.map((chapter, idx) => {
          const isRight = chapter.align === "center-right";
          const posClass = isRight
            ? "inset-x-5 top-1/2 -translate-y-1/2 sm:inset-x-auto sm:right-14 sm:max-w-lg"
            : "inset-x-5 top-1/2 -translate-y-1/2 sm:inset-x-auto sm:left-14 sm:max-w-xl";

          return (
            <div key={chapter.id} className={`pointer-events-none absolute z-20 ${posClass}`}>
              <div
                ref={(el) => {
                  textRefs.current[idx] = el;
                }}
                className={`flex flex-col ${
                  isRight
                    ? "items-start text-left sm:items-end sm:text-right"
                    : "items-start text-left"
                }`}
                style={{ opacity: idx === 0 ? 1 : 0 }}
              >
                <span className="text-[0.65rem] font-bold tracking-[0.22em] text-leaf uppercase sm:text-[0.68rem] sm:tracking-[0.26em]">
                  Stage {chapter.step} · {chapter.eyebrow}
                </span>
                <h2
                  ref={(el) => {
                    titleRefs.current[idx] = el;
                  }}
                  className="mt-2 font-display text-[2.35rem] leading-none font-normal tracking-[0.08em] text-[#fcfaf2] uppercase sm:text-6xl lg:text-7xl"
                >
                  {chapter.title}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#e9e5d8]/90 sm:mt-4 sm:text-base">
                  {chapter.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Clean persistent bottom-left CTAs */}
      <div className="container-site relative z-30 flex flex-wrap items-center justify-between gap-3 pb-6 sm:pb-8">
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3">
          <Button
            asChild
            size="lg"
            className="h-10 rounded-full bg-leaf px-5 text-[0.7rem] font-bold tracking-[0.12em] text-[#0c1f13] uppercase shadow-lg hover:bg-leaf/90 sm:h-11 sm:px-6 sm:text-xs sm:tracking-[0.14em]"
          >
            <Link to="/products">
              Explore the {BOX_WEIGHT_KG} kg box <ArrowRight />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-10 rounded-full border-white/30 bg-black/45 px-5 text-[0.7rem] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md hover:bg-white/20 hover:text-white sm:h-11 sm:px-6 sm:text-xs sm:tracking-[0.14em]"
          >
            <Link to="/products" hash="box-details">
              Check delivery availability <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
