// The Living Grape Cluster: combines a photorealistic DSLR Flame grape texture on a
// 3D depth-displaced mesh (with border flood-fill segmentation, 3D perspective tilt,
// and dynamic 3D lighting) with a 220k-particle liquid force-field (hover scatter,
// click shockwaves, drag vortex, and morph into the 2x supersampled GOKUL FARMS logo).

import { buildLogoPixels } from "./logo";

const MESH_VS = `#version 300 es
in vec2 aUv;
uniform sampler2D uDepth;
uniform vec2 uQuadHalf;
uniform float uDepthAmp;
uniform mat4 uProj;
uniform mat4 uModel;
out vec2 vUv;
out float vDepth;
out vec3 vNormal;

void main() {
  float d = texture(uDepth, aUv).r;
  float dx = textureOffset(uDepth, aUv, ivec2(1, 0)).r - textureOffset(uDepth, aUv, ivec2(-1, 0)).r;
  float dy = textureOffset(uDepth, aUv, ivec2(0, 1)).r - textureOffset(uDepth, aUv, ivec2(0, -1)).r;
  vec3 n = normalize(vec3(-dx * 2.2, dy * 2.2, 1.0));
  vec3 localPos = vec3((aUv.x - 0.5) * 2.0 * uQuadHalf.x, (0.5 - aUv.y) * 2.0 * uQuadHalf.y, d * uDepthAmp);
  gl_Position = uProj * uModel * vec4(localPos, 1.0);
  vUv = aUv;
  vDepth = d;
  vNormal = mat3(uModel) * n;
}`;

const MESH_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in float vDepth;
in vec3 vNormal;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform float uOpacity;
uniform float uTime;
uniform vec2 uTilt;
out vec4 outColor;

void main() {
  if (uOpacity <= 0.002) discard;
  vec4 tex = texture(uTex, vUv);
  if (tex.a <= 0.004) discard;

  float disturb = texture(uMask, vUv).r;
  float maskKeep = 1.0 - smoothstep(0.05, 0.56, disturb);
  float a = tex.a * uOpacity * maskKeep;
  if (a <= 0.003) discard;

  // Dynamic 3D sunlight glint that responds smoothly to 3D tilt & depth relief.
  vec3 N = normalize(vNormal);
  vec3 L = normalize(vec3(-0.45 + uTilt.y * 0.9, 0.55 - uTilt.x * 0.9, 0.72));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(0.0, dot(N, H)), 24.0) * 0.08 * smoothstep(0.15, 0.85, vDepth);
  float rim = pow(1.0 - max(0.0, dot(N, V)), 2.5) * 0.06 * vDepth;
  float sheen = 0.025 * pow(0.5 + 0.5 * sin(vUv.x * 4.0 - vUv.y * 3.0 - uTime * 0.55), 3.0) * vDepth;

  vec3 rgb = min(tex.rgb + vec3(1.0, 0.92, 0.94) * (spec + rim + sheen), 1.0);
  outColor = vec4(rgb * a, a);
}`;

const LOGO_VS = `#version 300 es
in vec2 aUv;
uniform vec2 uQuadHalf;
uniform vec2 uScale;
uniform vec2 uShift;
out vec2 vUv;
void main() {
  vec2 local = vec2((aUv.x - 0.5) * 2.0 * uQuadHalf.x, (aUv.y - 0.5) * 2.0 * uQuadHalf.y);
  gl_Position = vec4(local * uScale + uShift, 0.0, 1.0);
  vUv = aUv;
}`;

const LOGO_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uOpacity;
out vec4 outColor;
void main() {
  if (uOpacity <= 0.002) discard;
  vec4 tex = texture(uTex, vUv);
  float a = tex.a * uOpacity;
  if (a <= 0.003) discard;
  outColor = vec4(tex.rgb * a, a);
}`;

const PARTICLE_VS = `#version 300 es
in vec3 aHome;
in vec2 aTarget;
in vec3 aOffset;
in vec4 aColor;
in vec4 aTargetColor;
in vec2 aSeed;

uniform mat4 uProj;
uniform mat4 uModel;
uniform float uDepthAmp;
uniform vec2 uLogoScale;
uniform vec2 uLogoShift;
uniform float uTime;
uniform float uFlow;
uniform float uMorph;
uniform float uPointSize;
uniform float uPixelScale;
uniform float uReveal;

out vec4 vColor;

void main() {
  float phase = aSeed.x * 6.2831;
  float spatial = clamp(0.5 + 0.32 * sin(aHome.x * 2.1 + aHome.y * 1.7) + 0.18 * (aSeed.x - 0.5), 0.0, 1.0);
  float t = clamp(uMorph * 1.55 - spatial * 0.55, 0.0, 1.0);
  float m = t * t * (3.0 - 2.0 * t);

  float dispWake = clamp(length(aOffset.xy) * uPixelScale * 1.5 + aOffset.z * 1.35, 0.0, 1.0);
  float morphIn = smoothstep(0.0, 0.12, uMorph);
  float morphOut = 1.0 - smoothstep(0.86, 1.0, uMorph);
  float vis = max(dispWake, morphIn * morphOut);

  // Grape particle position in exact 3D model space matching MESH_VS.
  vec3 grapeLocal = vec3(aHome.xy + aOffset.xy, aHome.z * uDepthAmp + aOffset.z * 0.18 * (1.0 - m));
  vec4 grapeClip = uProj * uModel * vec4(grapeLocal, 1.0);
  vec2 grapeNdc = grapeClip.xy / max(0.001, grapeClip.w);

  // Target logo position in NDC matching LOGO_VS.
  vec2 logoNdc = aTarget * uLogoScale + uLogoShift;

  vec2 ndc = mix(grapeNdc, logoNdc, m);
  float mid = sin(m * 3.14159);
  ndc += mid * uFlow * vec2(
    sin(phase * 1.6 + uTime * 1.25 + aHome.y * 2.2),
    cos(phase * 1.4 + uTime * 1.05 + aHome.x * 2.2)
  );

  float zArc = mid * (0.36 * cos(phase + aHome.x * 2.0) + 0.14 * sin(uTime * 1.5 + aHome.y * 2.0));
  float persp = 1.0 / (1.0 - zArc * 0.42);
  ndc *= mix(1.0, persp, mid);

  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = uPointSize * aSeed.y * clamp(persp, 0.72, 1.42) * (1.0 + 0.28 * aOffset.z);

  vec4 col = mix(aColor, aTargetColor, m);
  float depthShade = clamp(0.88 + zArc * 0.36, 0.70, 1.16);
  vColor = vec4(min(col.rgb * depthShade + aOffset.z * 0.07, 1.0), col.a * uReveal * vis);
}`;

const PARTICLE_FS = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 outColor;
void main() {
  if (vColor.a <= 0.004) discard;
  vec2 q = (gl_PointCoord - 0.5) * 2.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  float r = sqrt(r2);
  float edge = 1.0 - smoothstep(0.76, 1.0, r);
  float nz = sqrt(max(0.0, 1.0 - r2));
  float spec = pow(max(0.0, dot(normalize(vec3(q.x, -q.y, nz)), normalize(vec3(-0.38, 0.48, 0.79)))), 14.0);
  float shade = 0.88 + 0.20 * nz;
  vec3 rgb = min(vColor.rgb * shade + vec3(0.28) * spec, 1.0);
  float a = edge * vColor.a;
  if (a <= 0.003) discard;
  outColor = vec4(rgb * a, a);
}`;

const GRID_X = 96;
const GRID_Y = 120;
const DEPTH_W = 96;
const DEPTH_H = 120;
const MASK_W = 128;
const MASK_H = 128;
const MAX_TEX_DIM = 1400;
const REVEAL_MS = 850;
const MORPH_OUT_MS = 2300;
const MORPH_HOLD_MS = 2500;
const MORPH_BACK_MS = 2100;
const WAVE_LIFE = 55;
const MAX_WAVES = 4;

export type MorphState = "grapes" | "transforming" | "brand" | "returning";

type Particles = {
  count: number;
  modelW: number;
  modelH: number;
  home: Float32Array; // x, y, zNorm
  color: Uint8Array;
  seed: Float32Array;
  texCanvas: HTMLCanvasElement;
  depthMap: Uint8Array;
};

type Wave = { x: number; y: number; age: number };

type Options = {
  onContextLost: () => void;
  onMorphState: (state: MorphState) => void;
};

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Flood-fills exterior background from all 4 borders so bright berry specular
 * highlights inside the cluster are never punched out, then computes a smooth 3D
 * relief depth map and extracts particle buffers.
 */
function extractStudioGrapes(img: HTMLImageElement, maxParticles: number): Particles {
  const ratio = img.naturalHeight / img.naturalWidth;
  const texW =
    img.naturalWidth >= img.naturalHeight
      ? Math.min(img.naturalWidth, MAX_TEX_DIM)
      : Math.max(1, Math.round(Math.min(img.naturalHeight, MAX_TEX_DIM) / ratio));
  const texH = Math.max(1, Math.round(texW * ratio));

  const texCanvas = document.createElement("canvas");
  texCanvas.width = texW;
  texCanvas.height = texH;
  const ctx = texCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.drawImage(img, 0, 0, texW, texH);
  const imgData = ctx.getImageData(0, 0, texW, texH);
  const data = imgData.data;

  // Average the 4 corner pixels for the studio background reference.
  const corners = [0, (texW - 1) * 4, (texH - 1) * texW * 4, (texH * texW - 1) * 4];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const c of corners) {
    bgR += data[c] ?? 245;
    bgG += data[c + 1] ?? 242;
    bgB += data[c + 2] ?? 232;
  }
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  const total = texW * texH;
  const dist = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const dr = (data[i * 4] ?? 0) - bgR;
    const dg = (data[i * 4 + 1] ?? 0) - bgG;
    const db = (data[i * 4 + 2] ?? 0) - bgB;
    dist[i] = Math.sqrt(dr * dr + dg * dg + db * db);
  }

  // BFS from all image borders through pixels close to the studio background.
  const ext = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const push = (idx: number) => {
    if (ext[idx] === 1 || (dist[idx] ?? 255) > 42) return;
    ext[idx] = 1;
    queue[tail++] = idx;
  };
  for (let x = 0; x < texW; x++) {
    push(x);
    push((texH - 1) * texW + x);
  }
  for (let y = 0; y < texH; y++) {
    push(y * texW);
    push(y * texW + (texW - 1));
  }
  while (head < tail) {
    const idx = queue[head++] ?? 0;
    const x = idx % texW;
    const y = (idx - x) / texW;
    if (x > 0) push(idx - 1);
    if (x + 1 < texW) push(idx + 1);
    if (y > 0) push(idx - texW);
    if (y + 1 < texH) push(idx + texW);
  }

  // Feather 1-2px fringe along exterior boundary and write crisp alpha into texCanvas.
  const alpha = new Float32Array(total);
  let fgCount = 0;
  for (let y = 0; y < texH; y++) {
    for (let x = 0; x < texW; x++) {
      const i = y * texW + x;
      if (ext[i] === 1) {
        alpha[i] = 0;
        data[i * 4 + 3] = 0;
        continue;
      }
      const touchesExt =
        (x > 0 && ext[i - 1] === 1) ||
        (x + 1 < texW && ext[i + 1] === 1) ||
        (y > 0 && ext[i - texW] === 1) ||
        (y + 1 < texH && ext[i + texW] === 1);
      const a = touchesExt ? smoothstep(14, 52, dist[i] ?? 0) : 1;
      alpha[i] = a;
      data[i * 4 + 3] = Math.round(a * 255);
      if (a > 0.08) fgCount++;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Build smooth 3D relief depth map (DEPTH_W x DEPTH_H) from silhouette inward blur + berry highlight bump.
  const dCount = DEPTH_W * DEPTH_H;
  let dCur = new Float32Array(dCount);
  const dNext = new Float32Array(dCount);
  const dMask = new Float32Array(dCount);
  const dBump = new Float32Array(dCount);

  for (let dy = 0; dy < DEPTH_H; dy++) {
    const sy = Math.min(texH - 1, Math.floor((dy / DEPTH_H) * texH));
    for (let dx = 0; dx < DEPTH_W; dx++) {
      const sx = Math.min(texW - 1, Math.floor((dx / DEPTH_W) * texW));
      const i = sy * texW + sx;
      const a = alpha[i] ?? 0;
      const di = dy * DEPTH_W + dx;
      dMask[di] = a;
      dCur[di] = a;
      const r = data[i * 4] ?? 0;
      const g = data[i * 4 + 1] ?? 0;
      const b = data[i * 4 + 2] ?? 0;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      // Red grapes pop forward relative to green leaves/background.
      const redBias = Math.max(0, (r - g) / 255);
      const verticalWeight = smoothstep(0.18, 0.42, dy / DEPTH_H);
      dBump[di] = 0.55 + 0.25 * lum + 0.35 * redBias * verticalWeight;
    }
  }

  for (let pass = 0; pass < 5; pass++) {
    for (let y = 0; y < DEPTH_H; y++) {
      for (let x = 0; x < DEPTH_W; x++) {
        const i = y * DEPTH_W + x;
        if ((dMask[i] ?? 0) < 0.1) {
          dNext[i] = 0;
          continue;
        }
        let sum = 0;
        let wsum = 0;
        for (let ky = -2; ky <= 2; ky++) {
          const yy = Math.min(DEPTH_H - 1, Math.max(0, y + ky));
          for (let kx = -2; kx <= 2; kx++) {
            const xx = Math.min(DEPTH_W - 1, Math.max(0, x + kx));
            sum += dCur[yy * DEPTH_W + xx] ?? 0;
            wsum += 1;
          }
        }
        dNext[i] = (sum / wsum) * (dMask[i] ?? 1);
      }
    }
    const tmp = dCur;
    dCur = dNext.slice();
    void tmp;
  }

  const depthMap = new Uint8Array(dCount);
  for (let i = 0; i < dCount; i++) {
    const val = Math.pow(dCur[i] ?? 0, 0.72) * (dBump[i] ?? 1);
    depthMap[i] = Math.min(255, Math.max(0, Math.round(val * 240)));
  }

  // Normalized model space: height = 2.0, width = 2.0 * (texW / texH).
  const modelH = 2.0;
  const modelW = 2.0 * (texW / texH);

  // Sample crisp particles proportionally up to maxParticles.
  const stride = fgCount > maxParticles ? Math.ceil(fgCount / maxParticles) : 1;
  const cap = Math.min(maxParticles, Math.ceil(fgCount / stride));
  const home = new Float32Array(cap * 3);
  const color = new Uint8Array(cap * 4);
  const seed = new Float32Array(cap * 2);

  let seen = 0;
  let n = 0;
  for (let y = 0; y < texH && n < cap; y++) {
    const v = (y + 0.5) / texH;
    const dy = Math.min(DEPTH_H - 1, Math.floor(v * DEPTH_H));
    const my = (0.5 - v) * modelH;
    for (let x = 0; x < texW && n < cap; x++) {
      const i = y * texW + x;
      const a = alpha[i] ?? 0;
      if (a <= 0.08) continue;
      if (seen++ % stride !== 0) continue;
      const u = (x + 0.5) / texW;
      const dx = Math.min(DEPTH_W - 1, Math.floor(u * DEPTH_W));
      const mx = (u - 0.5) * modelW;
      const mz = (depthMap[dy * DEPTH_W + dx] ?? 0) / 255;

      home[n * 3] = mx;
      home[n * 3 + 1] = my;
      home[n * 3 + 2] = mz;
      color[n * 4] = data[i * 4] ?? 0;
      color[n * 4 + 1] = data[i * 4 + 1] ?? 0;
      color[n * 4 + 2] = data[i * 4 + 2] ?? 0;
      color[n * 4 + 3] = Math.round(a * 255);
      seed[n * 2] = Math.random();
      seed[n * 2 + 1] = 0.8 + 0.36 * Math.random();
      n++;
    }
  }

  return {
    count: n,
    modelW,
    modelH,
    home: home.subarray(0, n * 3),
    color: color.subarray(0, n * 4),
    seed: seed.subarray(0, n * 2),
    texCanvas,
    depthMap,
  };
}

function buildGridMesh(gx: number, gy: number) {
  const uv = new Float32Array((gx + 1) * (gy + 1) * 2);
  const index = new Uint16Array(gx * gy * 6);
  let p = 0;
  for (let j = 0; j <= gy; j++) {
    const v = j / gy;
    for (let i = 0; i <= gx; i++) {
      uv[p++] = i / gx;
      uv[p++] = v;
    }
  }
  let k = 0;
  const row = gx + 1;
  for (let j = 0; j < gy; j++) {
    for (let i = 0; i < gx; i++) {
      const a = j * row + i;
      const b = a + row;
      index[k++] = a;
      index[k++] = b;
      index[k++] = a + 1;
      index[k++] = a + 1;
      index[k++] = b;
      index[k++] = b + 1;
    }
  }
  return { uv, index };
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Shader allocation failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile failed: ${log ?? ""}`);
  }
  return shader;
}

function linkProgram(gl: WebGL2RenderingContext, vsSource: string, fsSource: string) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  if (!program) throw new Error("WebGL allocation failed");
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program link failed: ${gl.getProgramInfoLog(program) ?? ""}`);
  }
  return program;
}

function makePerspective(
  fovY: number,
  aspect: number,
  near: number,
  far: number,
  shiftX: number,
  shiftY: number,
) {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[8] = -shiftX;
  m[9] = -shiftY;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function makeModel(rx: number, ry: number, rz: number, ty: number, tz: number) {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const m = new Float32Array(16);
  m[0] = cy * cz + sy * sx * sz;
  m[1] = cx * sz;
  m[2] = -sy * cz + cy * sx * sz;
  m[4] = -cy * sz + sy * sx * cz;
  m[5] = cx * cz;
  m[6] = sy * sz + cy * sx * cz;
  m[8] = sy * cx;
  m[9] = -sx;
  m[10] = cy * cx;
  m[13] = ty;
  m[14] = tz;
  m[15] = 1;
  return m;
}

type BufferName = "home" | "target" | "offset" | "color" | "targetColor" | "seed";

export class SculptureEngine {
  private gl: WebGL2RenderingContext;
  private meshProgram: WebGLProgram;
  private meshVao: WebGLVertexArrayObject;
  private meshUvBuf: WebGLBuffer;
  private meshIdxBuf: WebGLBuffer;
  private meshIndexCount = 0;

  private logoProgram: WebGLProgram;
  private logoVao: WebGLVertexArrayObject;
  private logoBuf: WebGLBuffer;

  private particleProgram: WebGLProgram;
  private particleVao: WebGLVertexArrayObject;
  private buffers: Record<BufferName, WebGLBuffer>;

  private grapeTexture: WebGLTexture | null = null;
  private depthTexture: WebGLTexture;
  private logoTexture: WebGLTexture | null = null;
  private maskTexture: WebGLTexture;
  private maskData = new Uint8Array(MASK_W * MASK_H);
  private maskDirty = false;
  private logoSize: [number, number] = [0, 0];

  private particles: Particles | null = null;
  private hasTarget = false;
  private offset = new Float32Array(0);
  private velocity = new Float32Array(0);

  private cssWidth = 1;
  private cssHeight = 1;
  private dpr = 1;
  private scale = 1; // CSS px per model unit
  private shiftX = 0;
  private shiftY = 0;
  private camDist = 4.2;
  private depthAmp = 0.28;
  private proj = new Float32Array(16);

  private pointer = {
    active: false,
    down: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    nx: 0,
    ny: 0,
    seen: false,
  };
  private waves: Wave[] = [];
  private awake = false;
  private rotX = 0;
  private rotY = 0;
  private floatY = 0;
  private reducedMotion = false;
  private visible = true;
  private destroyed = false;
  private raf = 0;
  private lastFrame = 0;
  private startTime = performance.now();
  private revealStart = 0;
  private loadToken = 0;

  private morph = 0;
  private morphState: MorphState = "grapes";
  private morphPhaseStart = 0;

  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private host: HTMLElement,
    private frame: HTMLElement,
    private options: Options,
  ) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;

    this.meshProgram = linkProgram(gl, MESH_VS, MESH_FS);
    this.logoProgram = linkProgram(gl, LOGO_VS, LOGO_FS);
    this.particleProgram = linkProgram(gl, PARTICLE_VS, PARTICLE_FS);

    const makeBuf = () => {
      const b = gl.createBuffer();
      if (!b) throw new Error("WebGL allocation failed");
      return b;
    };
    const makeVao = () => {
      const v = gl.createVertexArray();
      if (!v) throw new Error("WebGL allocation failed");
      return v;
    };
    const makeTex = () => {
      const t = gl.createTexture();
      if (!t) throw new Error("WebGL allocation failed");
      return t;
    };

    this.meshVao = makeVao();
    this.meshUvBuf = makeBuf();
    this.meshIdxBuf = makeBuf();
    this.logoVao = makeVao();
    this.logoBuf = makeBuf();
    this.particleVao = makeVao();
    this.buffers = {
      home: makeBuf(),
      target: makeBuf(),
      offset: makeBuf(),
      color: makeBuf(),
      targetColor: makeBuf(),
      seed: makeBuf(),
    };

    const grid = buildGridMesh(GRID_X, GRID_Y);
    this.meshIndexCount = grid.index.length;
    gl.bindVertexArray(this.meshVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.meshUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, grid.uv, gl.STATIC_DRAW);
    const mLoc = gl.getAttribLocation(this.meshProgram, "aUv");
    if (mLoc >= 0) {
      gl.enableVertexAttribArray(mLoc);
      gl.vertexAttribPointer(mLoc, 2, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grid.index, gl.STATIC_DRAW);

    gl.bindVertexArray(this.logoVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.logoBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
      gl.STATIC_DRAW,
    );
    const lLoc = gl.getAttribLocation(this.logoProgram, "aUv");
    if (lLoc >= 0) {
      gl.enableVertexAttribArray(lLoc);
      gl.vertexAttribPointer(lLoc, 2, gl.FLOAT, false, 0, 0);
    }

    gl.bindVertexArray(this.particleVao);
    const attr = (name: string, buffer: WebGLBuffer, size: number, type: number, norm: boolean) => {
      const loc = gl.getAttribLocation(this.particleProgram, name);
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, type, norm, 0, 0);
    };
    attr("aHome", this.buffers.home, 3, gl.FLOAT, false);
    attr("aTarget", this.buffers.target, 2, gl.FLOAT, false);
    attr("aOffset", this.buffers.offset, 3, gl.FLOAT, false);
    attr("aColor", this.buffers.color, 4, gl.UNSIGNED_BYTE, true);
    attr("aTargetColor", this.buffers.targetColor, 4, gl.UNSIGNED_BYTE, true);
    attr("aSeed", this.buffers.seed, 2, gl.FLOAT, false);
    gl.bindVertexArray(null);

    this.depthTexture = makeTex();
    gl.bindTexture(gl.TEXTURE_2D, this.depthTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.maskTexture = makeTex();
    gl.bindTexture(gl.TEXTURE_2D, this.maskTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      MASK_W,
      MASK_H,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      this.maskData,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    host.addEventListener("pointermove", this.onPointerMove, { passive: true });
    host.addEventListener("pointerdown", this.onPointerDown, { passive: true });
    host.addEventListener("pointerup", this.onPointerUp, { passive: true });
    host.addEventListener("pointerleave", this.onPointerEnd, { passive: true });
    host.addEventListener("pointercancel", this.onPointerEnd, { passive: true });
    canvas.addEventListener("webglcontextlost", this.onLost);

    this.resizeObserver = new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(canvas);
    this.resizeObserver.observe(frame);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? true;
      this.schedule();
    });
    this.intersectionObserver.observe(canvas);
    this.measure();
  }

  load(url: string, maxParticles: number): Promise<number> {
    const token = ++this.loadToken;
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (this.destroyed || token !== this.loadToken) return;
        try {
          const particles = extractStudioGrapes(img, maxParticles);
          if (particles.count === 0) throw new Error("No particles found in image");
          this.uploadTextures(particles);
          this.setParticles(particles);
          void this.buildTarget(token);
          resolve(particles.count);
        } catch (error) {
          reject(error instanceof Error ? error : new Error("Image sampling failed"));
        }
      };
      img.onerror = () => {
        if (this.destroyed || token !== this.loadToken) return;
        reject(new Error("Sculpture image failed to load"));
      };
      img.src = url;
    });
  }

  setDark(_dark: boolean) {
    // Flood-filled RGBA studio texture blends cleanly on both cream and dark surfaces.
  }

  playMorph(): boolean {
    if (!this.particles || !this.hasTarget) return false;
    if (this.reducedMotion) {
      const toBrand = this.morph < 0.5;
      this.morph = toBrand ? 1 : 0;
      this.setMorphState(toBrand ? "brand" : "grapes");
      this.schedule();
      return true;
    }
    if (this.morphState !== "grapes") return false;
    this.morphPhaseStart = performance.now();
    this.setMorphState("transforming");
    return true;
  }

  setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
    if (reduced) {
      this.offset.fill(0);
      this.velocity.fill(0);
      this.waves.length = 0;
      this.awake = false;
      this.clearMask();
      this.morph = this.morph < 0.5 ? 0 : 1;
      this.setMorphState(this.morph === 1 ? "brand" : "grapes");
      this.uploadOffsets();
    }
    this.schedule();
  }

  destroy() {
    this.destroyed = true;
    this.loadToken++;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.host.removeEventListener("pointermove", this.onPointerMove);
    this.host.removeEventListener("pointerdown", this.onPointerDown);
    this.host.removeEventListener("pointerup", this.onPointerUp);
    this.host.removeEventListener("pointerleave", this.onPointerEnd);
    this.host.removeEventListener("pointercancel", this.onPointerEnd);
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    const gl = this.gl;
    for (const buf of Object.values(this.buffers)) gl.deleteBuffer(buf);
    gl.deleteBuffer(this.meshUvBuf);
    gl.deleteBuffer(this.meshIdxBuf);
    gl.deleteBuffer(this.logoBuf);
    gl.deleteVertexArray(this.meshVao);
    gl.deleteVertexArray(this.logoVao);
    gl.deleteVertexArray(this.particleVao);
    gl.deleteProgram(this.meshProgram);
    gl.deleteProgram(this.logoProgram);
    gl.deleteProgram(this.particleProgram);
    if (this.grapeTexture) gl.deleteTexture(this.grapeTexture);
    if (this.logoTexture) gl.deleteTexture(this.logoTexture);
    gl.deleteTexture(this.depthTexture);
    gl.deleteTexture(this.maskTexture);
    this.particles = null;
    this.offset = new Float32Array(0);
    this.velocity = new Float32Array(0);
  }

  private uploadTextures(particles: Particles) {
    const gl = this.gl;
    if (this.grapeTexture) gl.deleteTexture(this.grapeTexture);
    const tex = gl.createTexture();
    if (!tex) throw new Error("WebGL texture allocation failed");
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, particles.texCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.grapeTexture = tex;

    gl.bindTexture(gl.TEXTURE_2D, this.depthTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      DEPTH_W,
      DEPTH_H,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      particles.depthMap,
    );
  }

  private clearMask() {
    if (!this.maskDirty) return;
    this.maskData.fill(0);
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.maskTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      MASK_W,
      MASK_H,
      gl.RED,
      gl.UNSIGNED_BYTE,
      this.maskData,
    );
    this.maskDirty = false;
  }

  private setMorphState(state: MorphState) {
    if (state === this.morphState) return;
    this.morphState = state;
    this.canvas.dataset["morphState"] = state;
    this.options.onMorphState(state);
  }

  private setParticles(particles: Particles) {
    const gl = this.gl;
    this.particles = particles;
    this.hasTarget = false;
    this.offset = new Float32Array(particles.count * 3);
    this.velocity = new Float32Array(particles.count * 2);
    this.waves.length = 0;
    this.awake = false;
    this.clearMask();
    this.morph = 0;
    this.setMorphState("grapes");

    const upload = (buffer: WebGLBuffer, data: ArrayBufferView, usage: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    };
    upload(this.buffers.home, particles.home, gl.STATIC_DRAW);
    upload(this.buffers.target, new Float32Array(particles.count * 2), gl.STATIC_DRAW);
    upload(this.buffers.color, particles.color, gl.STATIC_DRAW);
    upload(this.buffers.targetColor, particles.color, gl.STATIC_DRAW);
    upload(this.buffers.seed, particles.seed, gl.STATIC_DRAW);
    upload(this.buffers.offset, this.offset, gl.DYNAMIC_DRAW);
    this.revealStart = performance.now();
    this.canvas.dataset["particles"] = String(particles.count);
    this.canvas.dataset["logo"] = "pending";
    this.measure();
  }

  private async buildTarget(token: number) {
    const particles = this.particles;
    if (!particles) return;
    const frameRect = this.frame.getBoundingClientRect();
    const logo = await buildLogoPixels(
      Math.max(120, Math.min(frameRect.width * 0.8, 760)),
      Math.max(80, frameRect.height * 0.6),
    );
    if (this.destroyed || token !== this.loadToken || this.particles !== particles) return;
    if (!logo) {
      this.canvas.dataset["logo"] = "unavailable";
      return;
    }

    const gl = this.gl;
    if (this.logoTexture) gl.deleteTexture(this.logoTexture);
    const lTex = gl.createTexture();
    if (!lTex) return;
    gl.bindTexture(gl.TEXTURE_2D, lTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, logo.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.logoTexture = lTex;
    this.logoSize = [logo.width, logo.height];

    const target = new Float32Array(particles.count * 2);
    const targetColor = new Uint8Array(particles.count * 4);
    const phi = 0.6180339887498949;
    for (let i = 0; i < particles.count; i++) {
      const j = Math.floor(((i * phi) % 1) * logo.count);
      target[i * 2] = logo.x[j] ?? 0;
      target[i * 2 + 1] = logo.y[j] ?? 0;
      targetColor[i * 4] = logo.color[j * 4] ?? 0;
      targetColor[i * 4 + 1] = logo.color[j * 4 + 1] ?? 0;
      targetColor[i * 4 + 2] = logo.color[j * 4 + 2] ?? 0;
      targetColor[i * 4 + 3] = 255;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.target);
    gl.bufferData(gl.ARRAY_BUFFER, target, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.targetColor);
    gl.bufferData(gl.ARRAY_BUFFER, targetColor, gl.STATIC_DRAW);
    this.hasTarget = true;
    this.canvas.dataset["logo"] = "ready";
  }

  private uploadOffsets() {
    if (!this.particles) return;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.offset);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.offset);
  }

  private measure() {
    if (this.destroyed) return;
    const canvasRect = this.canvas.getBoundingClientRect();
    const frameRect = this.frame.getBoundingClientRect();
    this.cssWidth = Math.max(1, canvasRect.width);
    this.cssHeight = Math.max(1, canvasRect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(this.cssWidth * this.dpr));
    const h = Math.max(1, Math.round(this.cssHeight * this.dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
    this.shiftX = frameRect.left + frameRect.width / 2 - (canvasRect.left + canvasRect.width / 2);
    this.shiftY = frameRect.top + frameRect.height / 2 - (canvasRect.top + canvasRect.height / 2);

    if (this.particles) {
      const fov = (34 * Math.PI) / 180;
      const tanHalf = Math.tan(fov * 0.5);
      const aspect = this.cssWidth / this.cssHeight;
      const frameFracW = Math.max(0.15, frameRect.width / this.cssWidth);
      const frameFracH = Math.max(0.15, frameRect.height / this.cssHeight);
      const distH = (this.particles.modelH * 0.45) / (tanHalf * frameFracH * 0.98);
      const distW = (this.particles.modelW * 0.45) / (tanHalf * aspect * frameFracW * 0.92);
      this.camDist = Math.max(distH, distW) + 0.3;
      const shiftNdcX = (2 * this.shiftX) / this.cssWidth;
      const shiftNdcY = (-2 * this.shiftY) / this.cssHeight;
      this.proj = makePerspective(fov, aspect, 0.2, 20, shiftNdcX, shiftNdcY);
      this.scale = ((this.proj[0] ?? 1) / this.camDist) * (this.cssWidth * 0.5);
    }

    this.draw(performance.now());
    this.schedule();
  }

  private schedule() {
    if (this.destroyed) return;
    cancelAnimationFrame(this.raf);
    if (!this.particles || !this.visible) return;
    if (this.reducedMotion) {
      this.raf = requestAnimationFrame((now) => {
        this.draw(now);
        if (now - this.revealStart < REVEAL_MS) this.schedule();
      });
      return;
    }
    this.lastFrame = 0;
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    if (this.destroyed) return;
    const dt = this.lastFrame ? Math.min(2.5, (now - this.lastFrame) / 16.667) : 1;
    this.lastFrame = now;
    this.advanceMorph(now);

    const t = (now - this.startTime) / 1000;
    const targetRotY =
      (this.pointer.active ? this.pointer.nx * 0.24 : 0) + Math.sin(t * 0.45) * 0.045;
    const targetRotX =
      (this.pointer.active ? this.pointer.ny * 0.16 : 0) + Math.sin(t * 0.32) * 0.02;
    const follow = 1 - Math.pow(0.9, dt);
    this.rotY += (targetRotY - this.rotY) * follow;
    this.rotX += (targetRotX - this.rotX) * follow;
    this.floatY = Math.sin(t * 0.6) * 0.022;

    if (this.awake) {
      this.simulate(dt);
      this.uploadOffsets();
    }
    this.draw(now);
    this.raf = requestAnimationFrame(this.tick);
  };

  private advanceMorph(now: number) {
    const elapsed = now - this.morphPhaseStart;
    const ease = (x: number) => {
      const c = Math.min(1, Math.max(0, x));
      return c * c * (3 - 2 * c);
    };
    if (this.morphState === "transforming") {
      this.morph = ease(elapsed / MORPH_OUT_MS);
      if (elapsed >= MORPH_OUT_MS) {
        this.morph = 1;
        this.morphPhaseStart = now;
        this.setMorphState("brand");
      }
    } else if (this.morphState === "brand") {
      if (elapsed >= MORPH_HOLD_MS) {
        this.morphPhaseStart = now;
        this.setMorphState("returning");
      }
    } else if (this.morphState === "returning") {
      this.morph = 1 - ease(elapsed / MORPH_BACK_MS);
      if (elapsed >= MORPH_BACK_MS) {
        this.morph = 0;
        this.setMorphState("grapes");
      }
    }
    this.canvas.dataset["morph"] = this.morph.toFixed(2);
  }

  /** Pointer position (canvas CSS px) in model coordinates. */
  private toLocal(x: number, y: number): [number, number] {
    const s = Math.max(1, this.scale);
    const lx = (x - (this.cssWidth / 2 + this.shiftX)) / s;
    const ly = -(y - (this.cssHeight / 2 + this.shiftY)) / s - this.floatY;
    return [lx, ly];
  }

  private simulate(dt: number) {
    const particles = this.particles;
    if (!particles) return;
    const { home, seed, count, modelW, modelH } = particles;
    const off = this.offset;
    const vel = this.velocity;
    const p = this.pointer;
    const s = Math.max(1, this.scale);
    const [px, py] = this.toLocal(p.x, p.y);

    const speed = Math.hypot(p.vx, p.vy);
    const boost = Math.min(1, speed / 36);
    const radius = (p.down ? 195 : 88 + 112 * boost) / s;
    const radius2 = radius * radius;
    const push = ((p.down ? 1.5 : 1.0 + 4.8 * boost) / s) * dt;
    const swirl = ((p.down ? 2.6 : 0.48 + 0.85 * boost) / s) * dt;
    const pull = ((p.down ? 1.05 : 0) / s) * dt;
    const carry = p.down ? 0.18 : 0.09 + 0.2 * boost;
    const dragX = (p.vx / s) * carry;
    const dragY = (-p.vy / s) * carry;
    const damping = Math.pow(0.9, dt);
    const calm = Math.pow(0.93, dt);

    const waves = this.waves;
    const waveSpeed = 9.5 / s;
    const waveWidth = 46 / s;
    const morphing = this.morph > 0.001;
    let energy = 0;

    const mask = this.maskData;
    mask.fill(0);
    const halfW = modelW * 0.5;
    const halfH = modelH * 0.5;
    const invW = MASK_W / modelW;
    const invH = MASK_H / modelH;
    let anyMask = false;

    for (let i = 0; i < count; i++) {
      const ix = i * 2;
      const hIdx = i * 3;
      const o = i * 3;
      let ox = off[o] ?? 0;
      let oy = off[o + 1] ?? 0;
      let excite = (off[o + 2] ?? 0) * calm;
      let vx = vel[ix] ?? 0;
      let vy = vel[ix + 1] ?? 0;
      const sd = seed[ix] ?? 0;
      const hx0 = home[hIdx] ?? 0;
      const hy0 = home[hIdx + 1] ?? 0;
      const hx = hx0 + ox;
      const hy = hy0 + oy;

      if (p.active && !morphing) {
        const dx = hx - px;
        const dy = hy - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < radius2) {
          const d = Math.sqrt(d2) + 0.0001;
          const q = d / radius;
          let f = 1 - q;
          f *= f;
          const nx = dx / d;
          const ny = dy / d;
          const radial = q > 0.45 ? push * 0.25 - pull : push;
          const spin = p.down ? swirl : sd > 0.5 ? swirl : -swirl * 0.6;
          vx += (nx * radial - ny * spin + dragX) * f;
          vy += (ny * radial + nx * spin + dragY) * f;
          excite = Math.min(1, excite + f * 0.25 * dt);
        }
      }

      for (let w = 0; w < waves.length; w++) {
        const wave = waves[w];
        if (!wave) continue;
        const dx = hx - wave.x;
        const dy = hy - wave.y;
        const d = Math.sqrt(dx * dx + dy * dy) + 0.0001;
        const band = Math.abs(d - wave.age * waveSpeed);
        if (band < waveWidth) {
          let f = 1 - band / waveWidth;
          f *= f * (1 - wave.age / WAVE_LIFE);
          const strength = (5.5 / s) * f * dt;
          vx += (dx / d) * strength;
          vy += (dy / d) * strength;
          excite = Math.min(1, excite + f * 0.3 * dt);
        }
      }

      const spring = 0.03 * dt * (0.55 + 0.9 * sd);
      vx = (vx - ox * spring) * damping;
      vy = (vy - oy * spring) * damping;
      ox += vx * dt;
      oy += vy * dt;
      off[o] = ox;
      off[o + 1] = oy;
      off[o + 2] = excite;
      vel[ix] = vx;
      vel[ix + 1] = vy;

      const distPx = (Math.abs(ox) + Math.abs(oy)) * s + excite * 3.5;
      if (distPx > 0.45 && !morphing) {
        const mx = Math.floor((hx0 + halfW) * invW);
        const my = Math.floor((halfH - hy0) * invH);
        if (mx >= 0 && mx < MASK_W && my >= 0 && my < MASK_H) {
          const val = Math.min(255, Math.round(distPx * 64));
          for (let dy = -1; dy <= 1; dy++) {
            const yy = my + dy;
            if (yy < 0 || yy >= MASK_H) continue;
            const row = yy * MASK_W;
            for (let dx = -1; dx <= 1; dx++) {
              const xx = mx + dx;
              if (xx < 0 || xx >= MASK_W) continue;
              const idx = row + xx;
              const v = dx === 0 && dy === 0 ? val : (val * 3) >> 2;
              if (v > (mask[idx] ?? 0)) mask[idx] = v;
            }
          }
          anyMask = true;
        }
      }

      const e = Math.abs(ox) + Math.abs(oy) + Math.abs(vx) + Math.abs(vy);
      if (e > energy) energy = e;
    }

    if (anyMask || this.maskDirty) {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.maskTexture);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MASK_W, MASK_H, gl.RED, gl.UNSIGNED_BYTE, mask);
      this.maskDirty = anyMask;
    }

    for (let w = waves.length - 1; w >= 0; w--) {
      const wave = waves[w];
      if (!wave) continue;
      wave.age += dt;
      if (wave.age >= WAVE_LIFE) waves.splice(w, 1);
    }
    p.vx *= 0.82;
    p.vy *= 0.82;
    this.canvas.dataset["energy"] = (energy * s).toFixed(2);
    this.canvas.dataset["waves"] = String(waves.length);
    if (!p.active && waves.length === 0 && energy * s < 0.05) {
      off.fill(0);
      vel.fill(0);
      this.awake = false;
      this.clearMask();
      this.canvas.dataset["energy"] = "0";
    }
  }

  private draw(now: number) {
    const gl = this.gl;
    const particles = this.particles;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!particles) return;

    const still = this.reducedMotion;
    const revealRaw = Math.min(1, (now - this.revealStart) / REVEAL_MS);
    const reveal = revealRaw * revealRaw * (3 - 2 * revealRaw);
    const timeSec = (now - this.startTime) / 1000;
    const rx = still ? 0 : this.rotX;
    const ry = still ? 0 : this.rotY;
    const rz = still ? 0 : Math.sin(timeSec * 0.34) * 0.018;
    const fy = still ? 0 : this.floatY;
    const model = makeModel(
      rx * (1 - this.morph),
      ry * (1 - this.morph),
      rz * (1 - this.morph),
      fy * (1 - this.morph),
      -this.camDist,
    );

    // 1. Photorealistic 3D depth-parallax grape mesh.
    const grapeAlpha = 1 - smoothstep(0, 0.12, this.morph);
    if (this.grapeTexture && grapeAlpha > 0.002) {
      gl.useProgram(this.meshProgram);
      gl.uniform2f(
        gl.getUniformLocation(this.meshProgram, "uQuadHalf"),
        particles.modelW * 0.5,
        particles.modelH * 0.5,
      );
      gl.uniform1f(gl.getUniformLocation(this.meshProgram, "uDepthAmp"), this.depthAmp);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.meshProgram, "uProj"), false, this.proj);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.meshProgram, "uModel"), false, model);
      gl.uniform1f(gl.getUniformLocation(this.meshProgram, "uOpacity"), reveal * grapeAlpha);
      gl.uniform1f(gl.getUniformLocation(this.meshProgram, "uTime"), timeSec);
      gl.uniform2f(gl.getUniformLocation(this.meshProgram, "uTilt"), rx, ry);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.grapeTexture);
      gl.uniform1i(gl.getUniformLocation(this.meshProgram, "uTex"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.depthTexture);
      gl.uniform1i(gl.getUniformLocation(this.meshProgram, "uDepth"), 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.maskTexture);
      gl.uniform1i(gl.getUniformLocation(this.meshProgram, "uMask"), 2);

      gl.bindVertexArray(this.meshVao);
      gl.drawElements(gl.TRIANGLES, this.meshIndexCount, gl.UNSIGNED_SHORT, 0);
    }

    // 2. Crisp 2x supersampled GOKUL FARMS logo when settled at brand state.
    const logoAlpha = smoothstep(0.86, 1.0, this.morph);
    if (this.logoTexture && logoAlpha > 0.002) {
      gl.useProgram(this.logoProgram);
      gl.uniform2f(
        gl.getUniformLocation(this.logoProgram, "uQuadHalf"),
        this.logoSize[0] * 0.5,
        this.logoSize[1] * 0.5,
      );
      gl.uniform2f(
        gl.getUniformLocation(this.logoProgram, "uScale"),
        2 / this.cssWidth,
        -2 / this.cssHeight,
      );
      gl.uniform2f(
        gl.getUniformLocation(this.logoProgram, "uShift"),
        (2 * this.shiftX) / this.cssWidth,
        (-2 * this.shiftY) / this.cssHeight,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.logoTexture);
      gl.uniform1i(gl.getUniformLocation(this.logoProgram, "uTex"), 0);
      gl.uniform1f(gl.getUniformLocation(this.logoProgram, "uOpacity"), reveal * logoAlpha);
      gl.bindVertexArray(this.logoVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    // 3. 220k interactive liquid force-field & morph micro-bead particles.
    if (this.awake || (this.morph > 0.002 && this.morph < 0.998)) {
      gl.useProgram(this.particleProgram);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.particleProgram, "uProj"), false, this.proj);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.particleProgram, "uModel"), false, model);
      gl.uniform1f(gl.getUniformLocation(this.particleProgram, "uDepthAmp"), this.depthAmp);
      gl.uniform2f(
        gl.getUniformLocation(this.particleProgram, "uLogoScale"),
        2 / this.cssWidth,
        -2 / this.cssHeight,
      );
      gl.uniform2f(
        gl.getUniformLocation(this.particleProgram, "uLogoShift"),
        (2 * this.shiftX) / this.cssWidth,
        (-2 * this.shiftY) / this.cssHeight,
      );
      gl.uniform1f(gl.getUniformLocation(this.particleProgram, "uTime"), timeSec);
      gl.uniform1f(gl.getUniformLocation(this.particleProgram, "uFlow"), still ? 0 : 0.24);
      gl.uniform1f(gl.getUniformLocation(this.particleProgram, "uMorph"), this.morph);
      gl.uniform1f(
        gl.getUniformLocation(this.particleProgram, "uPointSize"),
        Math.max(1.5, (particles.count < 120_000 ? 1.8 : 1.45) * this.dpr),
      );
      gl.uniform1f(gl.getUniformLocation(this.particleProgram, "uPixelScale"), this.scale);
      gl.uniform1f(gl.getUniformLocation(this.particleProgram, "uReveal"), reveal);
      gl.bindVertexArray(this.particleVao);
      gl.drawArrays(gl.POINTS, 0, particles.count);
    }

    gl.bindVertexArray(null);
  }

  private track(event: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const p = this.pointer;
    if (p.seen && p.active) {
      p.vx = p.vx * 0.5 + (x - p.x) * 0.5;
      p.vy = p.vy * 0.5 + (y - p.y) * 0.5;
    } else {
      p.vx = 0;
      p.vy = 0;
    }
    p.x = x;
    p.y = y;
    p.nx = Math.max(
      -1,
      Math.min(1, (x - (this.cssWidth * 0.5 + this.shiftX)) / Math.max(120, this.cssWidth * 0.42)),
    );
    p.ny = Math.max(
      -1,
      Math.min(
        1,
        (y - (this.cssHeight * 0.5 + this.shiftY)) / Math.max(120, this.cssHeight * 0.42),
      ),
    );
    p.seen = true;
  }

  private onPointerMove = (event: PointerEvent) => {
    if (this.reducedMotion) return;
    this.track(event);
    this.pointer.active = true;
    this.awake = true;
  };

  private onPointerDown = (event: PointerEvent) => {
    if (this.reducedMotion) return;
    if (event.target instanceof Element && event.target.closest("a, button")) return;
    this.track(event);
    this.pointer.active = true;
    this.pointer.down = true;
    this.awake = true;
    const [x, y] = this.toLocal(this.pointer.x, this.pointer.y);
    if (this.waves.length >= MAX_WAVES) this.waves.shift();
    this.waves.push({ x, y, age: 0 });
    this.canvas.dataset["waves"] = String(this.waves.length);
  };

  private onPointerUp = (event: PointerEvent) => {
    this.pointer.down = false;
    if (event.pointerType !== "mouse") this.pointer.active = false;
  };

  private onPointerEnd = () => {
    this.pointer.down = false;
    this.pointer.active = false;
  };

  private onLost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(this.raf);
    this.options.onContextLost();
  };
}
