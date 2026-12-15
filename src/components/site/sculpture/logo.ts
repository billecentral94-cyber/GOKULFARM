// Draws the existing GOKUL FARMS wordmark (same geometry, fonts and colour tokens as
// Wordmark.tsx) onto a canvas so the particles can re-form into it. Keep in step with Wordmark.tsx.

const TENDRIL = "M16 12V7c0-3 2.5-5 5.5-5 2.6 0 4.5 1.8 4.5 4 0 1.8-1.4 3-3 3-1.3 0-2.2-.9-2.2-2";
const GRAPES: Array<[number, number]> = [
  [12.4, 14],
  [19.6, 14],
  [8.8, 20.2],
  [16, 20.2],
  [23.2, 20.2],
  [12.4, 26.4],
  [19.6, 26.4],
];

// Layout in em of the wordmark's base font size, as in Wordmark.tsx.
const MARK = 2;
const GAP = 0.625;
const GOKUL = { text: "GOKUL", size: 1.35, weight: 800, tracking: 0.04 };
const FARMS = { text: "FARMS", size: 0.62, weight: 700, tracking: 0.62 };
const LINE_GAP = 0.25;
const HEIGHT = GOKUL.size + LINE_GAP + FARMS.size;

type Line = typeof GOKUL;

function font(line: Line, u: number) {
  return `${line.weight} ${line.size * u}px Manrope, ui-sans-serif, system-ui, sans-serif`;
}

function lineWidth(ctx: CanvasRenderingContext2D, line: Line, u: number) {
  ctx.font = font(line, u);
  let width = 0;
  for (const ch of line.text) width += ctx.measureText(ch).width + line.tracking * line.size * u;
  return width;
}

function drawLine(ctx: CanvasRenderingContext2D, line: Line, u: number, x: number, top: number) {
  ctx.font = font(line, u);
  ctx.textBaseline = "alphabetic";
  const size = line.size * u;
  const m = ctx.measureText(line.text);
  const baseline = top + size / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
  let cx = x;
  for (const ch of line.text) {
    ctx.fillText(ch, cx, baseline);
    cx += ctx.measureText(ch).width + line.tracking * size;
  }
}

function token(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function setFill(ctx: CanvasRenderingContext2D, color: string, fallback: string) {
  ctx.fillStyle = fallback;
  ctx.fillStyle = color; // ignored if the browser cannot parse it, leaving the fallback
}

export type LogoPixels = {
  width: number;
  height: number;
  count: number;
  x: Float32Array;
  y: Float32Array;
  color: Uint8Array;
  canvas: HTMLCanvasElement;
};

/** Renders the wordmark at 2x supersampled detail to fit maxWidth×maxHeight. */
export async function buildLogoPixels(
  maxWidth: number,
  maxHeight: number,
): Promise<LogoPixels | null> {
  try {
    await Promise.all([
      document.fonts.load("800 32px Manrope", "GOKUL"),
      document.fonts.load("700 32px Manrope", "FARMS"),
    ]);
  } catch {
    // Fall through with the system sans.
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const textEm = Math.max(lineWidth(ctx, GOKUL, 100), lineWidth(ctx, FARMS, 100)) / 100;
  const u = Math.min(maxWidth / (MARK + GAP + textEm), maxHeight / HEIGHT);
  if (!(u > 2)) return null;
  const width = Math.ceil((MARK + GAP + textEm) * u) + 2;
  const height = Math.ceil(HEIGHT * u) + 2;
  const ss = 2;
  const pw = width * ss;
  const ph = height * ss;
  const su = u * ss;
  canvas.width = pw;
  canvas.height = ph;

  const magenta = token("--magenta", "#b00068");
  const leaf = token("--leaf", "#9cb83a");
  const leafDeep = token("--leaf-deep", "#8fa23a");

  ctx.save();
  ctx.translate(ss, ss + ((HEIGHT - MARK) * su) / 2);
  ctx.scale((MARK * su) / 32, (MARK * su) / 32);
  ctx.strokeStyle = "#9cb83a";
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D(TENDRIL));
  setFill(ctx, magenta, "#b00068");
  for (const [cx, cy] of GRAPES) {
    ctx.beginPath();
    ctx.arc(cx, cy, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const textX = ss + (MARK + GAP) * su;
  setFill(ctx, magenta, "#b00068");
  drawLine(ctx, GOKUL, su, textX, ss);
  setFill(ctx, leafDeep, "#8fa23a");
  drawLine(ctx, FARMS, su, textX, ss + (GOKUL.size + LINE_GAP) * su);

  const { data } = ctx.getImageData(0, 0, pw, ph);
  let count = 0;
  for (let i = 0; i < pw * ph; i++) if ((data[i * 4 + 3] ?? 0) > 100) count++;
  if (count === 0) return null;
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const color = new Uint8Array(count * 4);
  let n = 0;
  for (let py = 0; py < ph; py++) {
    for (let px = 0; px < pw; px++) {
      const i = (py * pw + px) * 4;
      if ((data[i + 3] ?? 0) <= 100) continue;
      x[n] = (px + 0.5) / ss - width / 2;
      y[n] = (py + 0.5) / ss - height / 2;
      color[n * 4] = data[i] ?? 0;
      color[n * 4 + 1] = data[i + 1] ?? 0;
      color[n * 4 + 2] = data[i + 2] ?? 0;
      color[n * 4 + 3] = 255;
      n++;
    }
  }
  return { width, height, count, x, y, color, canvas };
}
