import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Sprout,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import sceneDelivery from "@/assets/scene-delivery.jpg";
import sceneHarvest from "@/assets/scene-harvest.jpg";
import scenePackhouse from "@/assets/scene-packhouse.jpg";
import sceneTransit from "@/assets/scene-transit.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deliveryRegions } from "@/content/delivery";
import { BOX_WEIGHT_KG, BRAND_LINE, contact, farmOrigin, varieties } from "@/content/site";
import { useMediaQuery } from "@/hooks/use-media-query";
import { checkDeliveryAvailability, type AvailabilityResult } from "@/lib/delivery";

type FilmScene = {
  id: string;
  step: string;
  label: string;
  location: string;
  caption: string;
  src: string;
  alt: string;
  pan: "in" | "drift";
};

const SCENES: FilmScene[] = [
  {
    id: "harvest",
    step: "01",
    label: "Harvest",
    location: "Pimpalgaon (B), Nashik",
    caption: "Hand-snipped at sunrise on our own Nashik vines",
    src: sceneHarvest,
    alt: "Farmer harvesting translucent red Flame grapes in a sunlit Nashik vineyard",
    pan: "in",
  },
  {
    id: "packhouse",
    step: "02",
    label: "Packhouse",
    location: "Farm Packhouse, Niphad",
    caption: `Sorted and packed into ventilated ${BOX_WEIGHT_KG} kg QR boxes`,
    src: scenePackhouse,
    alt: "Freshly harvested Flame grapes being packed into 2 kg boxes in the farm packhouse",
    pan: "drift",
  },
  {
    id: "transit",
    step: "03",
    label: "Transit",
    location: "Sahyadri Highway",
    caption: "Consolidated locality shipments travel direct from farm to city",
    src: sceneTransit,
    alt: "Farm delivery truck crossing the misty Sahyadri ghats at sunrise",
    pan: "in",
  },
  {
    id: "delivery",
    step: "04",
    label: "Doorstep",
    location: "Your Home",
    caption: "Handed straight to your doorway with zero middlemen",
    src: sceneDelivery,
    alt: "Fresh 2 kg box of red Flame grapes delivered at an apartment doorway",
    pan: "drift",
  },
];

const SCENE_MS = 4800;

function whatsappUrl(pincode: string) {
  if (!contact.whatsapp) return undefined;
  const text = `Hello GOKUL FARMS, please notify me when grape delivery opens for PIN code ${pincode}.`;
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

/**
 * Full-bleed continuous film-reel hero tracing the real Nashik harvest-to-doorstep
 * journey with lossless cross-dissolves, Ken Burns motion, floating sunlit motes,
 * interactive chapter timeline, and inline PIN availability check.
 */
export function VineyardHero() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);
  const [cycleGen, setCycleGen] = useState(0);
  const [paused, setPaused] = useState(false);

  const [cursor, setCursor] = useState({ x: 70, y: 42, px: 0, py: 0, active: false });
  const [pin, setPin] = useState("");
  const [pinResult, setPinResult] = useState<AvailabilityResult | null>(null);

  const activeIdxRef = useRef(0);
  const elapsedRef = useRef(0);
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const moteCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const flame = varieties[0];
  const pricePerBox = flame?.pricePerBoxInr ?? 360;
  const currentScene = SCENES[activeIdx] ?? SCENES[0];

  function jumpToScene(nextIdx: number) {
    if (nextIdx === activeIdxRef.current) {
      elapsedRef.current = 0;
      return;
    }
    setPrevIdx(activeIdxRef.current);
    activeIdxRef.current = nextIdx;
    elapsedRef.current = 0;
    setActiveIdx(nextIdx);
    setCycleGen((g) => g + 1);
  }

  // Smooth 60fps chapter timeline & automatic film loop.
  useEffect(() => {
    if (reducedMotion || paused) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      elapsedRef.current += dt;

      if (elapsedRef.current >= SCENE_MS) {
        elapsedRef.current = 0;
        const next = (activeIdxRef.current + 1) % SCENES.length;
        setPrevIdx(activeIdxRef.current);
        activeIdxRef.current = next;
        setActiveIdx(next);
        setCycleGen((g) => g + 1);
      }

      const active = activeIdxRef.current;
      const pct = Math.min(1, elapsedRef.current / SCENE_MS);
      barRefs.current.forEach((el, idx) => {
        if (!el) return;
        const scale = idx < active ? 1 : idx === active ? pct : 0;
        el.style.transform = `scaleX(${scale})`;
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, paused]);

  // Keep progress bars synced when paused or reduced-motion.
  useEffect(() => {
    const pct = reducedMotion ? 1 : Math.min(1, elapsedRef.current / SCENE_MS);
    barRefs.current.forEach((el, idx) => {
      if (!el) return;
      const scale = idx < activeIdx ? 1 : idx === activeIdx ? pct : 0;
      el.style.transform = `scaleX(${scale})`;
    });
  }, [activeIdx, paused, reducedMotion]);

  // Subtle floating sunlit vineyard motes over the film backdrop.
  useEffect(() => {
    const canvas = moteCanvasRef.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + (i % 3) * 0.75,
      vx: 0.12 + Math.random() * 0.22,
      vy: -0.15 - Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2,
    }));

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;
      for (const m of motes) {
        m.x += m.vx + Math.sin(t + m.phase) * 0.12;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x > width + 10) m.x = -10;
        const alpha = 0.22 + 0.18 * Math.sin(t * 1.4 + m.phase);
        ctx.fillStyle = `rgba(252, 232, 168, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [reducedMotion]);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const ry = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    const nx = rx / 100 - 0.5;
    const ny = ry / 100 - 0.5;
    setCursor({ x: rx, y: ry, px: nx * -14, py: ny * -10, active: true });
  }

  function handleCheckPin(e: FormEvent) {
    e.preventDefault();
    setPinResult(checkDeliveryAvailability(pin, deliveryRegions));
  }

  function handleQuickPin(sample: string) {
    setPin(sample);
    setPinResult(checkDeliveryAvailability(sample, deliveryRegions));
  }

  const waLink =
    pinResult && (pinResult.status === "upcoming" || pinResult.status === "not_listed")
      ? whatsappUrl(pinResult.pincode)
      : undefined;

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setCursor((c) => ({ ...c, px: 0, py: 0, active: false }))}
      className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden bg-[#09160e] text-[#f9f6ee]"
    >
      {/* Continuous Film Background Layers (lossless cross-dissolve + Ken Burns motion) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-30 overflow-hidden transition-transform duration-300 ease-out"
        style={
          reducedMotion
            ? undefined
            : { transform: `translate3d(${cursor.px}px, ${cursor.py}px, 0)` }
        }
      >
        {SCENES.map((scene, idx) => {
          const isActive = idx === activeIdx;
          const isPrev = idx === prevIdx && idx !== activeIdx;
          if (!isActive && !isPrev) {
            // Keep preloaded silently in background so switching has zero network/decode lag.
            return (
              <img
                key={scene.id}
                src={scene.src}
                alt=""
                className="pointer-events-none absolute inset-0 size-full object-cover opacity-0"
              />
            );
          }
          const panAnim =
            scene.pan === "in"
              ? "hero-pan-in 6.8s linear forwards"
              : "hero-pan-drift 6.8s linear forwards";
          return (
            <div
              key={isActive ? `${scene.id}-${cycleGen}` : scene.id}
              className="absolute inset-0"
              style={{
                zIndex: isActive ? 2 : 1,
                animation:
                  isActive && prevIdx !== activeIdx
                    ? "hero-dissolve 1.15s ease-in-out both"
                    : undefined,
              }}
            >
              <img
                src={scene.src}
                alt=""
                fetchPriority={idx === 0 ? "high" : "auto"}
                className="size-full object-cover object-[70%_center]"
                style={
                  reducedMotion
                    ? { transform: "scale(1.04)" }
                    : {
                        animation: panAnim,
                        animationPlayState: paused ? "paused" : "running",
                      }
                }
              />
            </div>
          );
        })}
      </div>

      {/* Editorial dark-left scrim for crisp copy legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-r from-[#08150d]/92 via-[#08150d]/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-52 bg-gradient-to-t from-[#08150d]/92 via-[#08150d]/50 to-transparent"
      />

      {/* Sunlit motes & cursor golden flare */}
      {reducedMotion ? null : (
        <>
          <canvas
            ref={moteCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 size-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500"
            style={{
              opacity: cursor.active ? 1 : 0.4,
              background: `radial-gradient(460px circle at ${cursor.x}% ${cursor.y}%, rgba(250, 214, 122, 0.2), rgba(212, 92, 134, 0.06) 45%, transparent 72%)`,
            }}
          />
        </>
      )}

      {/* Main editorial copy + live film scene pill */}
      <div className="container-site relative flex flex-1 items-center pt-12 pb-8 lg:pt-14">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#0c1e13]/70 px-4 py-1.5 text-[0.7rem] font-bold tracking-[0.16em] text-[#eef4d8] uppercase backdrop-blur-md">
            <span
              className={`size-2 rounded-full ${paused ? "bg-amber-300" : "animate-pulse bg-leaf"}`}
            />
            <span>
              Scene {currentScene?.step} · {currentScene?.location}
            </span>
          </div>

          <h1 className="mt-5 text-4xl leading-[1.02] font-medium tracking-[-0.025em] text-[#fcfaf2] sm:text-6xl lg:text-[4.5rem]">
            Nature&rsquo;s finest,{" "}
            <span className="block font-editorial text-[1.1em] font-normal text-[#f594bc] italic">
              {BRAND_LINE}
            </span>
          </h1>

          <p
            key={currentScene?.id}
            className="mt-4 min-h-[1.6rem] text-sm font-semibold tracking-wide text-leaf sm:text-base"
          >
            {currentScene?.caption}
          </p>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#e8e4d8]/90 sm:text-base">
            From {farmOrigin} to your doorway—fresh Flame grapes packed in{" "}
            <strong className="font-semibold text-white">{BOX_WEIGHT_KG} kg boxes</strong> at{" "}
            <strong className="font-semibold text-white">
              ₹{pricePerBox.toLocaleString("en-IN")}
            </strong>
            , pooled by neighbourhood with zero middlemen.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-leaf px-7 text-xs font-bold tracking-[0.14em] text-[#0d2215] uppercase shadow-lg transition-transform hover:scale-[1.02] hover:bg-leaf/90"
            >
              <a href="#locality-pool">
                Pack your locality truck <ArrowDown className="size-4" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-full border-white/30 bg-white/10 px-7 text-xs font-bold tracking-[0.14em] text-white uppercase backdrop-blur-md hover:bg-white/20 hover:text-white"
            >
              <Link to="/products">
                Explore the {BOX_WEIGHT_KG} kg box <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Film Chapter Bar + PIN Check Dock */}
      <div className="container-site relative pb-5 sm:pb-7">
        {pinResult ? (
          <div className="mb-3 max-w-xl rounded-2xl border border-white/20 bg-[#102418]/95 p-4 text-xs text-[#f4f1e6] shadow-2xl backdrop-blur-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {pinResult.status === "serviceable" ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-leaf" />
                ) : (
                  <Clock className="mt-0.5 size-4 shrink-0 text-[#f594bc]" />
                )}
                <div>
                  {pinResult.status === "invalid" ? (
                    <p className="font-semibold text-[#ffb3ba]">
                      Please enter a valid 6-digit Indian PIN code.
                    </p>
                  ) : pinResult.status === "serviceable" ? (
                    <p className="font-semibold text-leaf">
                      Delivery active for {pinResult.pincode} ({pinResult.region.name})
                    </p>
                  ) : pinResult.status === "upcoming" ? (
                    <>
                      <p className="font-semibold">
                        {pinResult.pincode} · {pinResult.region.name}
                        {pinResult.region.note ? ` (${pinResult.region.note})` : ""}
                      </p>
                      <p className="mt-0.5 text-[#cfd6c8]">
                        Marked as upcoming — exact delivery zones are finalised before launch.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold">
                        {pinResult.pincode} is not in an open zone yet.
                      </p>
                      <p className="mt-0.5 text-[#cfd6c8]">
                        We open new cities one locality at a time.
                      </p>
                    </>
                  )}
                  {waLink ? (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#f594bc] hover:underline"
                    >
                      <MessageCircle className="size-3.5" /> Request notification on WhatsApp
                    </a>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close PIN result"
                onClick={() => setPinResult(null)}
                className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-3.5 rounded-2xl border border-white/18 bg-[#0b1d12]/82 p-3.5 shadow-2xl backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between lg:px-5">
          {/* Interactive 4-chapter harvest-to-delivery film bar */}
          <div className="flex flex-1 items-center gap-2.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play background film" : "Pause background film"}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-leaf hover:text-leaf"
            >
              {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            </button>

            <div className="grid min-w-[260px] flex-1 grid-cols-4 gap-2">
              {SCENES.map((scene, idx) => {
                const isCurrent = idx === activeIdx;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => jumpToScene(idx)}
                    className={`group text-left transition-opacity ${
                      isCurrent ? "opacity-100" : "opacity-65 hover:opacity-95"
                    }`}
                  >
                    <div className="flex items-center gap-1 text-[0.68rem] font-bold tracking-wider uppercase">
                      <span className={isCurrent ? "text-leaf" : "text-white/60"}>
                        {scene.step}
                      </span>
                      <span className="truncate text-white">{scene.label}</span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/20">
                      <span
                        ref={(el) => {
                          barRefs.current[idx] = el;
                        }}
                        className="block h-full w-full origin-left rounded-full bg-gradient-to-r from-leaf to-[#f594bc]"
                        style={{ transform: "scaleX(0)" }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline quick PIN check */}
          <form onSubmit={handleCheckPin} className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[0.7rem] font-semibold tracking-wider text-[#c9d3c0] uppercase">
              <MapPin className="size-3.5 text-[#f594bc]" aria-hidden="true" />
              PIN:
            </span>
            <Input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="400053"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              aria-label="Delivery PIN code"
              className="h-9 w-24 rounded-full border-white/25 bg-white/10 px-3 text-xs text-white placeholder:text-white/55"
            />
            <Button
              type="submit"
              size="sm"
              className="h-9 rounded-full bg-white px-4 text-xs font-bold text-[#0c1f14] hover:bg-white/90"
            >
              Check
            </Button>
            <button
              type="button"
              onClick={() => handleQuickPin("400053")}
              className="rounded-full border border-white/20 px-2.5 py-1 text-[0.68rem] text-[#e1e6da] hover:border-leaf hover:text-leaf"
            >
              400053
            </button>
            <button
              type="button"
              onClick={() => handleQuickPin("411001")}
              className="rounded-full border border-white/20 px-2.5 py-1 text-[0.68rem] text-[#e1e6da] hover:border-leaf hover:text-leaf"
            >
              411001
            </button>
          </form>
        </div>

        <div className="mt-2 hidden items-center gap-2 text-[0.68rem] text-white/55 sm:flex">
          <Sprout className="size-3 text-leaf" aria-hidden="true" />
          <span>Continuous farm-to-doorstep visual reel · Tap any chapter to jump</span>
        </div>
      </div>
    </section>
  );
}
