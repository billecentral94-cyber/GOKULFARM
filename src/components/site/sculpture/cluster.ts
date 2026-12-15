// Builds a realistic 3D Nashik Flame grape bunch: instanced ovoid berries with neighbor
// occlusion data, plus a solid mesh for the woody cane, branching rachis, individual
// berry pedicels, five-lobed veined vine leaves, and a curling tendril.

export const MAX_BERRIES = 160;
/** Floats per berry: position+radius (4), axis+seed (4), colour+depth (4), four neighbours (16). */
export const BERRY_STRIDE = 28;

export type ClusterModel = {
  berryCount: number;
  berries: Float32Array;
  sphere: { position: Float32Array; index: Uint16Array };
  solid: { position: Float32Array; normal: Float32Array; uvMat: Float32Array; index: Uint16Array };
  width: number;
  height: number;
};

type Vec3 = [number, number, number];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function normalize(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

const TOP = 0.88;
const BOTTOM = -1.08;
const CANE_Y = TOP + 0.44;

/** Tapered conical bunch envelope with full shoulders at t ~ 0.14. */
function bodyRadius(t: number) {
  const rise = smooth(0, 0.18, t);
  const taper = 1 - 0.9 * Math.pow(Math.max(0, (t - 0.18) / 0.82), 1.25);
  return 0.63 * (0.45 + 0.55 * rise) * taper;
}

function spineX(t: number) {
  return 0.065 * Math.sin(t * 2.5 + 0.35);
}

function spineZ(t: number) {
  return 0.045 * Math.cos(t * 2.1 - 0.2);
}

type Berry = { x: number; y: number; z: number; r: number; t: number; outer: boolean };

// Natural Nashik Flame grape tones in linear RGB: deep maroon, rich ruby, plum, sunlit garnet.
const PALETTE: Vec3[] = [
  [0.14, 0.009, 0.02],
  [0.07, 0.005, 0.015],
  [0.22, 0.015, 0.026],
  [0.1, 0.008, 0.034],
  [0.29, 0.026, 0.022],
  [0.18, 0.011, 0.028],
];

function placeBerries(rand: () => number): Berry[] {
  const berries: Berry[] = [];
  const tryAdd = (
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
    outer: boolean,
    gap: number,
  ) => {
    for (const b of berries) {
      if (Math.hypot(b.x - x, b.y - y, b.z - z) < (b.r + r) * gap) return false;
    }
    berries.push({ x, y, z, r, t, outer });
    return true;
  };

  // Main outer shell of berries.
  for (let n = 0; n < 14000 && berries.length < 118; n++) {
    const t = rand();
    const body = bodyRadius(t);
    if (rand() > body / 0.63 + 0.14) continue;
    const r = (0.162 - 0.032 * t) * (0.88 + 0.24 * rand());
    const dist = Math.max(0, body - r * 0.48);
    const angle = rand() * Math.PI * 2;
    const x = spineX(t) + Math.cos(angle) * dist;
    const y = TOP - t * (TOP - BOTTOM);
    const z = spineZ(t) + Math.sin(angle) * dist * 0.96;
    tryAdd(x, y, z, r, t, true, 0.85);
  }

  // Natural upper shoulder wing cluster (characteristic of real Flame bunches).
  for (let n = 0; n < 2500 && berries.length < 134; n++) {
    const t = 0.04 + 0.26 * rand();
    const r = 0.138 * (0.9 + 0.22 * rand());
    const angle = (rand() - 0.5) * 1.6;
    const x = -0.48 - 0.14 * Math.sin(t * Math.PI) + Math.cos(angle) * 0.12;
    const y = TOP - t * 0.68;
    const z = 0.08 + Math.sin(angle) * 0.16;
    tryAdd(x, y, z, r, t, true, 0.85);
  }

  // Inner core berries so looking between gaps reveals deep shadowed grapes, never empty air.
  for (let n = 0; n < 4000 && berries.length < MAX_BERRIES; n++) {
    const t = 0.05 + 0.88 * rand();
    const body = bodyRadius(t);
    const r = (0.135 - 0.025 * t) * (0.88 + 0.2 * rand());
    const dist = body * (0.08 + 0.42 * rand());
    const angle = rand() * Math.PI * 2;
    const x = spineX(t) + Math.cos(angle) * dist;
    const y = TOP - t * (TOP - BOTTOM);
    const z = spineZ(t) + Math.sin(angle) * dist * 0.88;
    tryAdd(x, y, z, r, t, false, 0.78);
  }

  return berries;
}

function buildSphere(segments: number, rings: number) {
  const position = new Float32Array((segments + 1) * (rings + 1) * 3);
  const index = new Uint16Array(segments * rings * 6);
  let p = 0;
  for (let i = 0; i <= rings; i++) {
    const theta = (i / rings) * Math.PI;
    for (let j = 0; j <= segments; j++) {
      const phi = (j / segments) * Math.PI * 2;
      position[p++] = Math.sin(theta) * Math.cos(phi);
      position[p++] = Math.cos(theta);
      position[p++] = Math.sin(theta) * Math.sin(phi);
    }
  }
  let k = 0;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * (segments + 1) + j;
      const b = a + segments + 1;
      index[k++] = a;
      index[k++] = a + 1;
      index[k++] = b;
      index[k++] = a + 1;
      index[k++] = b + 1;
      index[k++] = b;
    }
  }
  return { position, index };
}

class SolidBuilder {
  position: number[] = [];
  normal: number[] = [];
  uvMat: number[] = [];
  index: number[] = [];

  get count() {
    return this.position.length / 3;
  }

  vertex(p: Vec3, n: Vec3, u: number, v: number, mat: number) {
    this.position.push(p[0], p[1], p[2]);
    this.normal.push(n[0], n[1], n[2]);
    this.uvMat.push(u, v, mat);
  }

  tube(
    path: (t: number) => Vec3,
    radius: (t: number) => number,
    steps: number,
    sides: number,
    mat: number,
    caps = false,
  ) {
    const start = this.count;
    let prevSide: Vec3 = [0, 0, 1];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const c = path(t);
      const a = path(Math.max(0, t - 0.01));
      const b = path(Math.min(1, t + 0.01));
      const tangent = normalize([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      let ortho = cross(prevSide, tangent);
      if (Math.hypot(ortho[0], ortho[1], ortho[2]) < 1e-4) {
        ortho = cross([1, 0, 0], tangent);
      }
      const side = normalize(cross(tangent, ortho));
      prevSide = side;
      const up = cross(tangent, side);
      const r = radius(t);
      for (let j = 0; j <= sides; j++) {
        const ang = (j / sides) * Math.PI * 2;
        const n: Vec3 = [
          side[0] * Math.cos(ang) + up[0] * Math.sin(ang),
          side[1] * Math.cos(ang) + up[1] * Math.sin(ang),
          side[2] * Math.cos(ang) + up[2] * Math.sin(ang),
        ];
        this.vertex([c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r], n, j / sides, t, mat);
      }
      if (caps && (i === 0 || i === steps)) {
        const dir: Vec3 = i === 0 ? [-tangent[0], -tangent[1], -tangent[2]] : tangent;
        const centre = this.count;
        this.vertex(c, dir, 0, 0, 3);
        for (let j = 0; j <= sides; j++) {
          const ang = (j / sides) * Math.PI * 2;
          const cs = Math.cos(ang);
          const sn = Math.sin(ang);
          this.vertex(
            [
              c[0] + (side[0] * cs + up[0] * sn) * r,
              c[1] + (side[1] * cs + up[1] * sn) * r,
              c[2] + (side[2] * cs + up[2] * sn) * r,
            ],
            dir,
            cs,
            sn,
            3,
          );
        }
        for (let j = 0; j < sides; j++) this.index.push(centre, centre + 1 + j, centre + 2 + j);
      }
    }
    const capSize = caps ? sides + 2 : 0;
    const rowStart = (i: number) => start + i * (sides + 1) + (i > 0 && caps ? capSize : 0);
    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < sides; j++) {
        const a = rowStart(i) + j;
        const b = rowStart(i + 1) + j;
        this.index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }

  leaf(place: (p: Vec3) => Vec3, phase: number) {
    const rings = 20;
    const sectors = 160;
    const start = this.count;
    const local: Vec3[] = [];
    for (let i = 0; i <= rings; i++) {
      const rho = i / rings;
      for (let j = 0; j <= sectors; j++) {
        const theta = -Math.PI + (j / sectors) * Math.PI * 2;
        const d = rho * leafOutline(theta);
        const x = d * Math.sin(theta);
        const y = d * Math.cos(theta);
        let nearest = 10;
        for (const lobe of LEAF_LOBES) nearest = Math.min(nearest, Math.abs(theta - lobe[0]));
        const z =
          0.18 * d * d +
          0.075 * Math.sin(5 * theta + phase) * d * d +
          0.065 * d * (1 - Math.exp(-(nearest * nearest) / 0.045)) +
          0.015 * Math.sin(rho * 14 + phase) * rho;
        local.push([x, y, z]);
      }
    }
    const placed = local.map(place);
    const normals: Vec3[] = placed.map(() => [0, 0, 0]);
    const row = sectors + 1;
    const tris: number[] = [];
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < sectors; j++) {
        const a = i * row + j;
        const b = a + row;
        tris.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    for (let k = 0; k < tris.length; k += 3) {
      const ia = tris[k] as number;
      const ib = tris[k + 1] as number;
      const ic = tris[k + 2] as number;
      const a = placed[ia] as Vec3;
      const b = placed[ib] as Vec3;
      const c = placed[ic] as Vec3;
      const n = cross(
        [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
      );
      for (const i of [ia, ib, ic]) {
        const t = normals[i] as Vec3;
        t[0] += n[0];
        t[1] += n[1];
        t[2] += n[2];
      }
    }
    placed.forEach((p, i) => {
      const l = local[i] as Vec3;
      this.vertex(p, normalize(normals[i] as Vec3), l[0], l[1], 0);
    });
    for (const t of tris) this.index.push(start + t);
  }
}

export const LEAF_LOBES: Vec3[] = [
  [0, 1, 0.35],
  [1.1, 0.92, 0.32],
  [-1.1, 0.92, 0.32],
  [2.08, 0.68, 0.34],
  [-2.08, 0.68, 0.34],
];

function leafOutline(theta: number) {
  let r = 0.28;
  for (const [angle, length, width] of LEAF_LOBES) {
    const d = (theta - angle) / width;
    r = Math.max(r, 0.28 + 0.72 * length * Math.exp(-d * d));
  }
  r *= 0.2 + 0.8 * smooth(0, 0.62, Math.PI - Math.abs(theta));
  return r * (0.94 + 0.085 * Math.pow(Math.abs(Math.sin(theta * 19)), 0.68));
}

function leafPlacement(origin: Vec3, size: number, spin: number, tiltX: number, tiltY: number) {
  const cz = Math.cos(spin);
  const sz = Math.sin(spin);
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  const cy = Math.cos(tiltY);
  const sy = Math.sin(tiltY);
  return (p: Vec3): Vec3 => {
    let x = p[0] * size;
    let y = p[1] * size;
    let z = p[2] * size;
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    [y, z] = [y * cx - z * sx, y * sx + z * cx];
    [x, y] = [x * cz - y * sz, x * sz + y * cz];
    return [x + origin[0], y + origin[1], z + origin[2]];
  };
}

function bezier(a: Vec3, b: Vec3, c: Vec3) {
  return (t: number): Vec3 => {
    const u = 1 - t;
    return [
      u * u * a[0] + 2 * u * t * b[0] + t * t * c[0],
      u * u * a[1] + 2 * u * t * b[1] + t * t * c[1],
      u * u * a[2] + 2 * u * t * b[2] + t * t * c[2],
    ];
  };
}

export function buildCluster(detail: 0 | 1): ClusterModel {
  const rand = mulberry32(8605);
  const list = placeBerries(rand);
  const solid = new SolidBuilder();
  const sides = detail ? 14 : 10;

  // Woody horizontal grapevine cane at the top.
  solid.tube(
    bezier([-0.55, CANE_Y - 0.04, -0.05], [0, CANE_Y + 0.05, 0.03], [0.52, CANE_Y + 0.02, -0.04]),
    (t) => 0.056 * (1 - 0.14 * Math.abs(t - 0.5)) + 0.006 * Math.sin(t * 22),
    detail ? 20 : 12,
    sides,
    1,
    true,
  );

  // Main bunch peduncle / central rachis extending down into the berry core.
  solid.tube(
    bezier(
      [0.02, CANE_Y + 0.01, 0.01],
      [0.08, TOP + 0.16, 0.05],
      [spineX(0.45), TOP - 0.72, spineZ(0.45)],
    ),
    (t) => 0.036 * (1 - 0.45 * t),
    detail ? 18 : 12,
    sides,
    2,
  );

  // Lateral shoulder branch stem feeding the side wing cluster.
  solid.tube(
    bezier([-0.01, TOP + 0.05, 0.03], [-0.26, TOP - 0.04, 0.07], [-0.47, TOP - 0.14, 0.08]),
    (t) => 0.024 * (1 - 0.45 * t),
    8,
    7,
    2,
  );

  // Individual green pedicels (stems) connecting berries to the central rachis.
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    if (!b || !b.outer) continue;
    const bt = Math.min(0.85, Math.max(0.02, b.t));
    const rx = spineX(bt) * 0.75;
    const ry = TOP - bt * (TOP - BOTTOM) * 0.85 + 0.14;
    const rz = spineZ(bt) * 0.75;
    // Only build visible upper/outer pedicels to keep triangle count fast and clean.
    if (b.t < 0.48 || Math.hypot(b.x - rx, b.z - rz) > 0.28) {
      const attach: Vec3 = [b.x, b.y + b.r * 0.82, b.z];
      const mid: Vec3 = [
        (rx + attach[0]) * 0.5,
        Math.max(ry, attach[1]) + 0.045,
        (rz + attach[2]) * 0.5,
      ];
      solid.tube(
        bezier([rx, ry, rz], mid, attach),
        (u) => 0.0085 + 0.009 * Math.pow(u, 4),
        4,
        5,
        2,
      );
    }
  }

  // Two five-lobed grapevine leaves with petioles + a curling green tendril.
  const leafA: Vec3 = [-0.44, CANE_Y + 0.12, -0.14];
  const leafB: Vec3 = [0.42, CANE_Y + 0.14, -0.18];
  solid.tube(
    bezier([-0.24, CANE_Y, -0.02], [-0.34, CANE_Y + 0.14, -0.06], leafA),
    (t) => 0.023 - 0.006 * t,
    8,
    8,
    2,
  );
  solid.tube(
    bezier([0.22, CANE_Y + 0.02, -0.02], [0.3, CANE_Y + 0.15, -0.09], leafB),
    (t) => 0.021 - 0.006 * t,
    8,
    8,
    2,
  );
  solid.leaf(leafPlacement(leafA, 0.86, 1.88, 0.45, -0.24), 0.4);
  solid.leaf(leafPlacement(leafB, 0.64, -1.08, -0.22, 0.36), 2.1);

  solid.tube(
    (t): Vec3 => [
      0.34 + 0.32 * t + 0.12 * (1 - t) * Math.sin(t * 10),
      CANE_Y + 0.03 - 0.34 * t + 0.11 * (1 - t) * (1 - Math.cos(t * 10)),
      0.04 + 0.11 * Math.sin(t * 5),
    ],
    (t) => 0.015 * (1 - 0.62 * t),
    detail ? 56 : 36,
    6,
    2,
  );

  // Centre the model around its bounding box.
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of list) {
    minX = Math.min(minX, b.x - b.r);
    maxX = Math.max(maxX, b.x + b.r);
    minY = Math.min(minY, b.y - b.r);
    maxY = Math.max(maxY, b.y + b.r);
  }
  for (let i = 0; i < solid.position.length; i += 3) {
    const px = solid.position[i] ?? 0;
    const py = solid.position[i + 1] ?? 0;
    minX = Math.min(minX, px);
    maxX = Math.max(maxX, px);
    minY = Math.min(minY, py);
    maxY = Math.max(maxY, py);
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  for (let i = 0; i < solid.position.length; i += 3) {
    solid.position[i] = (solid.position[i] ?? 0) - cx;
    solid.position[i + 1] = (solid.position[i + 1] ?? 0) - cy;
  }

  const berries = new Float32Array(list.length * BERRY_STRIDE);
  list.forEach((b, i) => {
    const o = i * BERRY_STRIDE;
    berries[o] = b.x - cx;
    berries[o + 1] = b.y - cy;
    berries[o + 2] = b.z;
    berries[o + 3] = b.r;
    const axis = normalize([spineX(Math.max(0, b.t - 0.08)) - b.x, 0.18, spineZ(b.t) - b.z]);
    berries[o + 4] = axis[0];
    berries[o + 5] = axis[1];
    berries[o + 6] = axis[2];
    berries[o + 7] = rand();
    const c1 = PALETTE[Math.floor(rand() * PALETTE.length)] as Vec3;
    const c2 = PALETTE[Math.floor(rand() * PALETTE.length)] as Vec3;
    const mix = rand();
    const lift = 1 + 0.22 * (1 - b.t) * rand();
    for (let k = 0; k < 3; k++) {
      berries[o + 8 + k] = Math.min(
        1,
        ((c1[k] as number) * mix + (c2[k] as number) * (1 - mix)) * lift,
      );
    }
    berries[o + 11] = b.outer ? 1 : 0.55;
    const near = list
      .map((other, j) => ({
        j,
        gap: Math.hypot(other.x - b.x, other.y - b.y, other.z - b.z) - other.r,
      }))
      .filter((entry) => entry.j !== i)
      .sort((p, q) => p.gap - q.gap)
      .slice(0, 4);
    near.forEach((entry, k) => {
      const other = list[entry.j] as Berry;
      berries[o + 12 + k * 4] = other.x - b.x;
      berries[o + 13 + k * 4] = other.y - b.y;
      berries[o + 14 + k * 4] = other.z - b.z;
      berries[o + 15 + k * 4] = other.r;
    });
  });

  return {
    berryCount: list.length,
    berries,
    sphere: detail ? buildSphere(44, 28) : buildSphere(30, 20),
    solid: {
      position: new Float32Array(solid.position),
      normal: new Float32Array(solid.normal),
      uvMat: new Float32Array(solid.uvMat),
      index: new Uint16Array(solid.index),
    },
    width: (maxX - minX) * 1.08,
    height: (maxY - minY) * 1.08,
  };
}
