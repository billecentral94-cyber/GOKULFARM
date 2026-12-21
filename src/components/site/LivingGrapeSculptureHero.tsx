import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import grapeStudio from "@/assets/flame-grapes-studio.jpg";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useTheme } from "@/hooks/use-theme";

import type { MorphState, SculptureEngine } from "./sculpture/engine";

const DESKTOP_PARTICLES = 220_000;
const TABLET_PARTICLES = 140_000;
const MOBILE_PARTICLES = 75_000;

// "webgl": particles are drawing. "static": WebGL2 is missing, show the plain image.
// "none": the image itself could not be loaded, so the hero stays text-only.
type Mode = "loading" | "webgl" | "static" | "none";

const MORPH_LABEL: Record<MorphState, string> = {
  grapes: "Watch it become GOKUL FARMS",
  transforming: "Transforming…",
  brand: "GOKUL FARMS",
  returning: "Returning to the cluster…",
};

/** "The Living Grape Cluster": the home page hero with the interactive particle sculpture. */
export function LivingGrapeSculptureHero() {
  const { theme } = useTheme();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isTablet = useMediaQuery("(max-width: 1023px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<SculptureEngine | null>(null);
  const [mode, setMode] = useState<Mode>("loading");
  const [morph, setMorph] = useState<MorphState>("grapes");

  const dark = theme === "dark";
  const src = grapeStudio;
  const maxParticles = isMobile
    ? MOBILE_PARTICLES
    : isTablet
      ? TABLET_PARTICLES
      : DESKTOP_PARTICLES;

  // The engine is loaded lazily, only in the browser, and lives outside React's render cycle.
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = sectionRef.current;
    const frame = frameRef.current;
    if (!canvas || !host || !frame) return;
    let created: SculptureEngine | null = null;
    let cancelled = false;
    import("./sculpture/engine").then(
      ({ SculptureEngine: Engine }) => {
        if (cancelled) return;
        try {
          created = new Engine(canvas, host, frame, {
            onContextLost: () => setMode("static"),
            onMorphState: setMorph,
          });
          setEngine(created);
        } catch {
          setMode("static");
        }
      },
      () => setMode("static"),
    );
    return () => {
      cancelled = true;
      created?.destroy();
      setEngine(null);
    };
  }, []);

  useEffect(() => {
    if (!engine) return;
    let cancelled = false;
    engine.load(src, maxParticles).then(
      () => {
        if (!cancelled) setMode("webgl");
      },
      () => {
        if (!cancelled) setMode("none");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [engine, src, maxParticles]);

  useEffect(() => {
    engine?.setDark(dark);
  }, [engine, dark]);

  useEffect(() => {
    engine?.setReducedMotion(reducedMotion);
  }, [engine, reducedMotion]);

  const morphLabel =
    reducedMotion && morph === "brand" ? "Show the grape cluster" : MORPH_LABEL[morph];
  const morphBusy = !reducedMotion && morph !== "grapes";

  return (
    <section
      ref={sectionRef}
      data-sculpture={mode}
      className="relative isolate flex min-h-[calc(100svh-4rem)] touch-pan-y flex-col overflow-hidden bg-background"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[40%] -z-10 -translate-y-1/2 text-center font-sans text-[27vw] leading-none font-extrabold tracking-[0.02em] text-foreground/[0.045] select-none"
      >
        GOKUL
      </span>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={
          mode === "static" || mode === "none"
            ? "hidden"
            : "pointer-events-none absolute inset-0 size-full"
        }
      />

      <div className="container-site relative z-10 flex justify-end pt-5 md:pt-7">
        <p className="rounded-full border border-border bg-background/70 px-4 py-1.5 text-[0.68rem] font-bold tracking-[0.2em] text-muted-foreground uppercase backdrop-blur-sm">
          Farm direct <span className="text-magenta">•</span> Seasonal harvest
        </p>
      </div>

      <div ref={frameRef} className="relative min-h-[40svh] flex-1 select-none md:min-h-[36svh]">
        {mode === "static" ? (
          <img
            src={src}
            alt="A cluster of red grapes"
            onError={() => setMode("none")}
            className="absolute inset-0 size-full object-contain"
            style={{
              maskImage: "radial-gradient(closest-side, black 72%, transparent 100%)",
            }}
          />
        ) : null}
      </div>

      {mode === "webgl" ? (
        <div className="relative z-10 flex flex-col items-center gap-3 px-5 pt-2">
          <button
            type="button"
            onClick={() => engine?.playMorph()}
            disabled={morphBusy}
            aria-live="polite"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-magenta/40 bg-background/80 px-5 text-xs font-bold tracking-[0.14em] text-foreground uppercase backdrop-blur-sm transition-colors hover:border-magenta hover:text-magenta focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-default disabled:text-magenta"
          >
            <Sparkles className="size-4 text-magenta" />
            {morphLabel}
          </button>
          {reducedMotion ? null : (
            <p className="pointer-events-none text-center text-[0.65rem] font-semibold tracking-[0.28em] text-muted-foreground uppercase">
              <span className="text-magenta">✦</span> Move, click or drag to interact
            </p>
          )}
        </div>
      ) : null}

      <div className="container-site relative z-10 grid gap-7 pt-6 pb-10 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-16 md:pt-8 md:pb-14">
        <div>
          <p className="eyebrow">From our farms • Freshness in every box</p>
          <h1 className="mt-4 text-[2.6rem] leading-[1.02] text-foreground sm:text-6xl lg:text-7xl">
            <span className="block font-sans font-semibold tracking-[-0.035em]">
              Nature&rsquo;s finest,
            </span>
            <span className="block font-editorial text-[1.12em] font-normal text-magenta italic">
              delivered with care.
            </span>
          </h1>
        </div>
        <div className="md:pb-2">
          <p className="max-w-md text-base leading-relaxed text-muted-foreground">
            Discover grapes grown on our own farm in Nashik, carefully harvested and packed in our
            signature 2 kg boxes.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full px-7 text-xs font-bold tracking-[0.14em] uppercase"
            >
              <Link to="/products">
                Explore Our Grapes <ArrowRight />
              </Link>
            </Button>
            <Link
              to="/"
              hash="our-farm"
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.14em] text-foreground uppercase underline decoration-magenta decoration-2 underline-offset-[6px] transition-colors hover:text-magenta"
            >
              Discover Our Farm <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
