import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";

type LeafChapter = {
  id: string;
  step: string;
  swatch: string;
  swatchLabel: string;
  eyebrow: string;
  title: string;
  body: string;
};

const LEAF_CHAPTERS: LeafChapter[] = [
  {
    id: "spring-emerald",
    step: "01",
    swatch: "#4da83b",
    swatchLabel: "Emerald",
    eyebrow: "Leaf Stage I · Spring Flush",
    title: "Fresh emerald leaves wake the canopy.",
    body: "Early season foliage opens in crisp chartreuse and deep green, shading fragile shoots along the Nashik trellis.",
  },
  {
    id: "sunlit-gold",
    step: "02",
    swatch: "#dca32e",
    swatchLabel: "Gold",
    eyebrow: "Leaf Stage II · High Sun",
    title: "Leaves part in warm sunlit gold.",
    body: "As the sun intensifies across Niphad, chlorophyll shifts toward amber-gold while young Flame berries gather energy.",
  },
  {
    id: "crimson-blush",
    step: "03",
    swatch: "#b8295c",
    swatchLabel: "Crimson",
    eyebrow: "Leaf Stage III · Veraison Blush",
    title: "Crimson veins blush alongside ripening fruit.",
    body: "Anthocyanins paint leaf margins in copper and ruby-crimson just as every Flame cluster sweetens to deep red.",
  },
  {
    id: "autumn-amber",
    step: "04",
    swatch: "#d67a29",
    swatchLabel: "Amber",
    eyebrow: "Leaf Stage IV · Harvest Rest",
    title: "Amber foliage drifts back to the soil.",
    body: "After harvest, golden-russet leaves fall cleanly to nourish the farm earth before the next seasonal cycle begins.",
  },
];

type Rgb = readonly [number, number, number];

type PaletteStop = {
  at: number;
  bg: Rgb;
  fg: Rgb;
  muted: Rgb;
  accent: Rgb;
  leafCore: Rgb;
  leafEdge: Rgb;
  leafVein: Rgb;
  berryCore: Rgb;
  berryRim: Rgb;
  trailAlpha: number;
};

const DEFAULT_PALETTE: PaletteStop = {
  at: 0,
  bg: [13, 38, 24],
  fg: [252, 250, 242],
  muted: [204, 219, 198],
  accent: [179, 224, 92],
  leafCore: [52, 134, 54],
  leafEdge: [122, 198, 64],
  leafVein: [206, 242, 128],
  berryCore: [110, 178, 72],
  berryRim: [178, 228, 122],
  trailAlpha: 0.42,
};

const PALETTE_STOPS: PaletteStop[] = [
  DEFAULT_PALETTE,
  {
    at: 1 / 3,
    bg: [248, 244, 232],
    fg: [19, 58, 36],
    muted: [88, 108, 92],
    accent: [190, 126, 22],
    leafCore: [154, 152, 34],
    leafEdge: [226, 172, 46],
    leafVein: [252, 228, 132],
    berryCore: [176, 86, 114],
    berryRim: [228, 148, 168],
    trailAlpha: 0.36,
  },
  {
    at: 2 / 3,
    bg: [34, 14, 25],
    fg: [252, 248, 242],
    muted: [224, 196, 206],
    accent: [236, 146, 82],
    leafCore: [156, 38, 66],
    leafEdge: [224, 106, 48],
    leafVein: [254, 204, 126],
    berryCore: [152, 20, 82],
    berryRim: [232, 92, 148],
    trailAlpha: 0.48,
  },
  {
    at: 1,
    bg: [13, 35, 23],
    fg: [252, 250, 242],
    muted: [212, 214, 196],
    accent: [228, 168, 72],
    leafCore: [168, 86, 28],
    leafEdge: [236, 176, 62],
    leafVein: [255, 226, 148],
    berryCore: [132, 18, 72],
    berryRim: [212, 76, 132],
    trailAlpha: 0.44,
  },
];

function clamp(v: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function rgbStr(c: Rgb, alpha = 1) {
  return alpha >= 1
    ? `rgb(${c[0]}, ${c[1]}, ${c[2]})`
    : `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha.toFixed(3)})`;
}

function samplePalette(p: number): PaletteStop {
  const clamped = clamp(p);
  for (let i = 0; i < PALETTE_STOPS.length - 1; i++) {
    const cur = PALETTE_STOPS[i];
    const nxt = PALETTE_STOPS[i + 1];
    if (!cur || !nxt) continue;
    if (clamped >= cur.at && clamped <= nxt.at) {
      const span = Math.max(0.0001, nxt.at - cur.at);
      const t = (clamped - cur.at) / span;
      return {
        at: clamped,
        bg: lerpRgb(cur.bg, nxt.bg, t),
        fg: lerpRgb(cur.fg, nxt.fg, t),
        muted: lerpRgb(cur.muted, nxt.muted, t),
        accent: lerpRgb(cur.accent, nxt.accent, t),
        leafCore: lerpRgb(cur.leafCore, nxt.leafCore, t),
        leafEdge: lerpRgb(cur.leafEdge, nxt.leafEdge, t),
        leafVein: lerpRgb(cur.leafVein, nxt.leafVein, t),
        berryCore: lerpRgb(cur.berryCore, nxt.berryCore, t),
        berryRim: lerpRgb(cur.berryRim, nxt.berryRim, t),
        trailAlpha: lerp(cur.trailAlpha, nxt.trailAlpha, t),
      };
    }
  }
  return PALETTE_STOPS[PALETTE_STOPS.length - 1] ?? DEFAULT_PALETTE;
}

/** Draw a detailed serrated 5-lobed grape leaf centered around its basal sinus (0, 0) pointing up along -Y. */
function traceGrapeLeafPath(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  // Left lower lobe with serrations
  ctx.quadraticCurveTo(-0.18 * s, 0.14 * s, -0.34 * s, 0.08 * s);
  ctx.lineTo(-0.42 * s, 0.13 * s);
  ctx.lineTo(-0.46 * s, 0.02 * s);
  ctx.lineTo(-0.58 * s, -0.02 * s);
  ctx.lineTo(-0.52 * s, -0.14 * s);
  ctx.lineTo(-0.62 * s, -0.24 * s);
  // Sinus into left lateral lobe
  ctx.quadraticCurveTo(-0.42 * s, -0.28 * s, -0.36 * s, -0.34 * s);
  // Left lateral lobe tips
  ctx.lineTo(-0.68 * s, -0.44 * s);
  ctx.lineTo(-0.62 * s, -0.56 * s);
  ctx.lineTo(-0.74 * s, -0.68 * s);
  ctx.lineTo(-0.54 * s, -0.74 * s);
  ctx.lineTo(-0.56 * s, -0.88 * s);
  // Upper sinus to central terminal lobe
  ctx.quadraticCurveTo(-0.34 * s, -0.78 * s, -0.24 * s, -0.82 * s);
  // Central terminal lobe serrated crown
  ctx.lineTo(-0.32 * s, -1.04 * s);
  ctx.lineTo(-0.18 * s, -1.06 * s);
  ctx.lineTo(-0.16 * s, -1.2 * s);
  ctx.lineTo(0, -1.32 * s);
  ctx.lineTo(0.16 * s, -1.2 * s);
  ctx.lineTo(0.18 * s, -1.06 * s);
  ctx.lineTo(0.32 * s, -1.04 * s);
  // Upper right sinus
  ctx.quadraticCurveTo(0.34 * s, -0.78 * s, 0.24 * s, -0.82 * s);
  // Mirror back to right lateral lobe
  ctx.lineTo(0.56 * s, -0.88 * s);
  ctx.lineTo(0.54 * s, -0.74 * s);
  ctx.lineTo(0.74 * s, -0.68 * s);
  ctx.lineTo(0.62 * s, -0.56 * s);
  ctx.lineTo(0.68 * s, -0.44 * s);
  ctx.quadraticCurveTo(0.42 * s, -0.28 * s, 0.36 * s, -0.34 * s);
  // Right lower lobe
  ctx.lineTo(0.62 * s, -0.24 * s);
  ctx.lineTo(0.52 * s, -0.14 * s);
  ctx.lineTo(0.58 * s, -0.02 * s);
  ctx.lineTo(0.46 * s, 0.02 * s);
  ctx.lineTo(0.42 * s, 0.13 * s);
  ctx.lineTo(0.34 * s, 0.08 * s);
  ctx.quadraticCurveTo(0.18 * s, 0.14 * s, 0, 0);
  ctx.closePath();
}

function drawGrapeLeaf(
  ctx: CanvasRenderingContext2D,
  scale: number,
  angle: number,
  x: number,
  y: number,
  palette: PaletteStop,
  flipX = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flipX, 1);

  // Soft 3D cast shadow behind each leaf
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 6 * flipX;
  ctx.shadowOffsetY = 14;
  traceGrapeLeafPath(ctx, scale);
  const bodyGrad = ctx.createRadialGradient(
    0,
    -0.55 * scale,
    scale * 0.12,
    0,
    -0.62 * scale,
    scale * 1.15,
  );
  bodyGrad.addColorStop(0, rgbStr(palette.leafCore));
  bodyGrad.addColorStop(0.65, rgbStr(lerpRgb(palette.leafCore, palette.leafEdge, 0.55)));
  bodyGrad.addColorStop(1, rgbStr(palette.leafEdge));
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.restore();

  // Backlit glossy diagonal highlight across the upper blade
  ctx.save();
  traceGrapeLeafPath(ctx, scale);
  ctx.clip();
  const sheen = ctx.createLinearGradient(-0.7 * scale, -1.2 * scale, 0.65 * scale, 0.1 * scale);
  sheen.addColorStop(0, "rgba(255, 255, 240, 0.22)");
  sheen.addColorStop(0.45, "rgba(255, 255, 240, 0.04)");
  sheen.addColorStop(1, "rgba(0, 0, 0, 0.16)");
  ctx.fillStyle = sheen;
  ctx.fillRect(-scale, -scale * 1.4, scale * 2, scale * 1.7);

  // Palmate 5 primary veins + delicate secondary forks
  ctx.strokeStyle = rgbStr(palette.leafVein, 0.55);
  ctx.lineCap = "round";
  const ribs: Array<readonly [number, number, number]> = [
    [0, -1.22, 1.9],
    [-0.58, -0.68, 1.4],
    [0.58, -0.68, 1.4],
    [-0.46, -0.14, 1.15],
    [0.46, -0.14, 1.15],
  ];
  for (const [rx, ry, lw] of ribs) {
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(rx * 0.45 * scale, ry * 0.55 * scale, rx * scale, ry * scale);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp subtle edge rim
  traceGrapeLeafPath(ctx, scale);
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = rgbStr(palette.leafVein, 0.35);
  ctx.stroke();

  // Petiole stem curving down
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-0.04 * scale, 0.22 * scale, 0.02 * scale, 0.42 * scale);
  ctx.lineWidth = Math.max(2, scale * 0.032);
  ctx.strokeStyle = rgbStr(lerpRgb(palette.leafCore, palette.leafEdge, 0.45), 0.9);
  ctx.stroke();

  ctx.restore();
}

const BERRY_CLUSTER: Array<readonly [number, number, number, number]> = [
  [-0.22, 0.14, 0.135, 0.82],
  [0.2, 0.16, 0.13, 0.8],
  [0, 0.18, 0.145, 0.95],
  [-0.28, 0.34, 0.13, 0.78],
  [0.26, 0.35, 0.132, 0.82],
  [-0.12, 0.36, 0.142, 0.96],
  [0.12, 0.37, 0.142, 1.0],
  [-0.19, 0.55, 0.132, 0.88],
  [0.17, 0.56, 0.13, 0.86],
  [0, 0.58, 0.14, 1.0],
  [-0.09, 0.76, 0.128, 0.92],
  [0.09, 0.77, 0.125, 0.9],
  [0, 0.94, 0.12, 0.98],
];

function drawBerryCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  reveal: number,
  palette: PaletteStop,
) {
  if (reveal <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(reveal);
  ctx.translate(cx, cy);
  const s = scale * (0.78 + 0.22 * reveal);

  // Cluster stem rachis
  ctx.strokeStyle = rgbStr(palette.leafCore, 0.85);
  ctx.lineWidth = Math.max(2, s * 0.032);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -0.08 * s);
  ctx.quadraticCurveTo(0.02 * s, 0.35 * s, 0, 0.82 * s);
  ctx.stroke();

  for (const [bx, by, br, depth] of BERRY_CLUSTER) {
    const x = bx * s;
    const y = by * s;
    const r = br * s;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.26)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    const berryGrad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.35, r * 0.1, x, y, r * 1.08);
    berryGrad.addColorStop(0, rgbStr(palette.berryRim));
    berryGrad.addColorStop(0.55, rgbStr(palette.berryCore));
    berryGrad.addColorStop(1, rgbStr(lerpRgb(palette.berryCore, [18, 8, 16], 0.55)));
    ctx.fillStyle = berryGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Specular bloom highlight
    if (depth > 0.82) {
      ctx.fillStyle = `rgba(255, 250, 248, ${(0.32 * depth).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(x - r * 0.28, y - r * 0.32, r * 0.26, r * 0.15, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

const DRIFT_MOTES = Array.from({ length: 14 }, (_, i) => ({
  seed: i * 1.37 + 0.5,
  xBias: ((i * 73) % 100) / 100,
  yBias: ((i * 41) % 100) / 100,
  size: 5 + (i % 4) * 2.5,
}));

export function ScrollLeafCanopyStory() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const outerRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const eyebrowRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const textBlockRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [activeIdx, setActiveIdx] = useState(0);
  const [paletteSnapshot, setPaletteSnapshot] = useState(() => samplePalette(0));

  useEffect(() => {
    const outer = outerRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    if (!outer || !sticky) return;

    let cw = 640;
    let ch = 560;
    const resize = () => {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      cw = Math.max(1, rect.width);
      ch = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = canvas ? new ResizeObserver(resize) : null;
    if (canvas && ro) ro.observe(canvas);

    let targetP = 0;
    let smoothP = 0;
    let lastActive = 0;
    let raf = 0;

    const readScroll = () => {
      if (reducedMotion) {
        targetP = 0.5;
        return;
      }
      const rect = outer.getBoundingClientRect();
      const scrollable = Math.max(1, outer.offsetHeight - sticky.offsetHeight);
      targetP = clamp(-rect.top / scrollable);
    };
    readScroll();
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll, { passive: true });

    const tick = (now: number) => {
      const tSec = now * 0.001;
      smoothP += (targetP - smoothP) * (reducedMotion ? 1 : 0.14);

      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.08;
      ptr.y += (ptr.ty - ptr.y) * 0.08;

      const pal = samplePalette(smoothP);
      sticky.style.backgroundColor = rgbStr(pal.bg);
      sticky.style.color = rgbStr(pal.fg);

      const idxFloat = smoothP * (LEAF_CHAPTERS.length - 1);
      const nearest = Math.round(idxFloat);
      if (nearest !== lastActive) {
        lastActive = nearest;
        setActiveIdx(nearest);
        setPaletteSnapshot(pal);
      }

      for (let i = 0; i < LEAF_CHAPTERS.length; i++) {
        const block = textBlockRefs.current[i];
        const eb = eyebrowRefs.current[i];
        const dist = Math.abs(idxFloat - i);
        const vis = clamp(1 - dist * 1.45);
        if (block) {
          block.style.opacity = vis.toFixed(4);
          block.style.transform = `translate3d(0, ${((idxFloat - i) * -18).toFixed(1)}px, 0)`;
          block.style.pointerEvents = vis > 0.35 ? "auto" : "none";
        }
        if (eb) {
          eb.style.color = rgbStr(pal.accent);
        }
      }

      if (ctx) {
        ctx.clearRect(0, 0, cw, ch);
        const cx = cw * 0.5 + ptr.x * 18;
        const cy = ch * 0.52 + ptr.y * 14;
        const baseScale = Math.min(cw, ch) * 0.42;

        // Ambient soft glow halo behind botanical centerpiece
        const halo = ctx.createRadialGradient(
          cx,
          cy - baseScale * 0.15,
          0,
          cx,
          cy,
          baseScale * 1.45,
        );
        halo.addColorStop(0, rgbStr(pal.accent, 0.2));
        halo.addColorStop(0.55, rgbStr(pal.leafEdge, 0.08));
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, cw, ch);

        // Curved botanical scroll-progress trail arc (inspired by butterfly/orchid flight arc)
        ctx.save();
        const arcStartX = cw * 0.08;
        const arcStartY = ch * 0.82;
        const arcEndX = cw * 0.92;
        const arcEndY = ch * 0.18;
        ctx.beginPath();
        ctx.moveTo(arcStartX, arcStartY);
        ctx.bezierCurveTo(cw * 0.28, ch * 0.22, cw * 0.72, ch * 0.84, arcEndX, arcEndY);
        ctx.setLineDash([1200]);
        ctx.lineDashOffset = 1200 * (1 - clamp(0.15 + smoothP * 0.85));
        ctx.strokeStyle = rgbStr(pal.fg, pal.trailAlpha);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Wing-like parting spread of the two outer leaves to reveal the emerging Flame cluster
        const wingSpread = Math.sin(clamp(smoothP * 1.15) * Math.PI * 0.82);
        const sway = reducedMotion ? 0 : Math.sin(tSec * 1.1) * 0.035;
        const berryReveal = clamp((smoothP - 0.12) * 2.2);

        // Emerging Flame grape cluster rising gently as leaves part
        drawBerryCluster(
          ctx,
          cx,
          cy + baseScale * (0.16 - berryReveal * 0.24),
          baseScale * 0.95,
          berryReveal,
          pal,
        );

        // Left & right symmetrical wing-spread grape leaves
        const spreadOffset = wingSpread * baseScale * 0.42;
        const spreadAngle = 0.22 + wingSpread * 0.44;
        drawGrapeLeaf(
          ctx,
          baseScale * 0.78,
          -spreadAngle + sway + ptr.x * -0.1,
          cx - spreadOffset * 0.85,
          cy + baseScale * 0.28,
          pal,
          -1,
        );
        drawGrapeLeaf(
          ctx,
          baseScale * 0.78,
          spreadAngle - sway + ptr.x * 0.1,
          cx + spreadOffset * 0.85,
          cy + baseScale * 0.28,
          pal,
          1,
        );

        // Central crown leaf receding gracefully upward as cluster emerges
        const crownFade = clamp(1 - smoothP * 1.35);
        if (crownFade > 0.02) {
          ctx.save();
          ctx.globalAlpha = crownFade;
          drawGrapeLeaf(
            ctx,
            baseScale * (0.86 - smoothP * 0.14),
            sway * 0.6,
            cx,
            cy + baseScale * (0.34 - smoothP * 0.26),
            pal,
            1,
          );
          ctx.restore();
        }

        // Drifting colour-shifted mini-leaves during transition & leaf drop
        const moteAlpha = clamp(0.25 + smoothP * 0.75);
        for (const m of DRIFT_MOTES) {
          const mx = ((m.xBias + smoothP * 0.35 + Math.sin(tSec * 0.6 + m.seed) * 0.04) % 1) * cw;
          const my = ((m.yBias + smoothP * 0.65 + tSec * 0.025) % 1) * ch;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(m.seed + smoothP * 4 + tSec * 0.5);
          ctx.globalAlpha = moteAlpha * 0.55;
          ctx.fillStyle = rgbStr(lerpRgb(pal.leafEdge, pal.accent, 0.5));
          ctx.beginPath();
          ctx.ellipse(0, 0, m.size, m.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (!reducedMotion) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
    };
  }, [reducedMotion]);

  function jumpToChapter(index: number) {
    const outer = outerRef.current;
    const sticky = stickyRef.current;
    if (!outer || !sticky) return;
    const scrollable = Math.max(1, outer.offsetHeight - sticky.offsetHeight);
    const ratio = index / Math.max(1, LEAF_CHAPTERS.length - 1);
    const top = window.scrollY + outer.getBoundingClientRect().top + ratio * scrollable;
    window.scrollTo({ top, behavior: "smooth" });
  }

  return (
    <section
      ref={outerRef}
      aria-label="Seasonal grape leaf colour transformation"
      className={reducedMotion ? "relative w-full" : "relative h-[240vh] w-full"}
    >
      <div
        ref={stickyRef}
        onPointerMove={(e) => {
          if (reducedMotion) return;
          const r = e.currentTarget.getBoundingClientRect();
          pointerRef.current.tx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
          pointerRef.current.ty = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        }}
        onPointerLeave={() => {
          pointerRef.current.tx = 0;
          pointerRef.current.ty = 0;
        }}
        className="sticky top-[4.25rem] flex h-[calc(100svh-4.25rem)] min-h-[540px] w-full items-center overflow-x-clip transition-colors duration-150 sm:top-16 sm:h-[calc(100svh-4rem)]"
        style={{ backgroundColor: "rgb(13, 38, 24)", color: "rgb(252, 250, 242)" }}
      >
        <div className="container-site grid size-full grid-rows-[1.05fr_auto] items-center gap-4 py-6 lg:grid-cols-2 lg:grid-rows-1 lg:gap-12 lg:py-10">
          {/* Canvas: Botanical colour-changing leaf wings & Flame berry reveal */}
          <div className="relative size-full min-h-[240px] lg:order-2 lg:min-h-[440px]">
            <canvas ref={canvasRef} aria-hidden="true" className="size-full" />
          </div>

          {/* Left: Scroll-synced editorial storytelling & colour swatches */}
          <div className="relative flex flex-col justify-between pb-2 lg:order-1 lg:min-h-[340px]">
            <div className="relative min-h-[205px] sm:min-h-[225px]">
              {LEAF_CHAPTERS.map((chapter, idx) => (
                <div
                  key={chapter.id}
                  ref={(el) => {
                    textBlockRefs.current[idx] = el;
                  }}
                  style={{ opacity: idx === 0 ? 1 : 0 }}
                  className="absolute inset-0 flex flex-col justify-center"
                >
                  <p
                    ref={(el) => {
                      eyebrowRefs.current[idx] = el;
                    }}
                    className="inline-flex items-center gap-2 text-[0.7rem] font-bold tracking-[0.22em] uppercase"
                    style={{ color: rgbStr(paletteSnapshot.accent) }}
                  >
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    <span>{chapter.eyebrow}</span>
                  </p>
                  <h2 className="mt-3 font-editorial text-4xl leading-[1.04] font-normal tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
                    {chapter.title}
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed opacity-80 sm:mt-4 sm:text-base">
                    {chapter.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-current/15 pt-4">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Leaf colour stages"
              >
                {LEAF_CHAPTERS.map((chapter, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => jumpToChapter(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.7rem] font-semibold transition-all ${
                        isActive
                          ? "border-current/45 bg-current/15 shadow-sm"
                          : "border-current/15 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: chapter.swatch }}
                        aria-hidden="true"
                      />
                      <span>{chapter.swatchLabel}</span>
                    </button>
                  );
                })}
              </div>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full border-current/35 bg-transparent px-4 text-xs font-semibold text-current hover:bg-current/15 hover:text-current"
              >
                <Link to="/products" hash="box-details">
                  See 2 kg box <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
