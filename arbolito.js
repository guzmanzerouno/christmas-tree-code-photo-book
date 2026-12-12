// arbolito.js — a Christmas tree made of letters that spins in 3D and writes itself.
// Point clouds → projection → the letter that best fits each cell. No libraries.
// Christmas Tree Code Photo Book · by Carlos Guzman · envynet.com · @guzmanzerouno (GitHub & Instagram)
// Free to use and adapt — keeping this author credit is a condition of the license (see LICENSE).

const { sin, cos, abs, min, max, floor, round, sqrt, exp, atan2, hypot, log, log2, PI } = Math;
const TAU = PI * 2, GOLDEN = PI * (3 - sqrt(5));
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const backOut = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const wrap = a => a - TAU * round(a / TAU);

// ── script: when each thing is born, in seconds since the song starts
const T = {
  grow: [0.9, 5.9], garland: [6.2, 8.2], balls: [7.4, 9.2], lights: [8.7, 10.4],
  gifts: [10.2, 11.6], star: 11.8, photo: [13.0, 19.6], msg: 19.9,
};
const SPIN = TAU / 20;                       // one full turn every 20 s
const GROUND = 0, Y0 = 0.30, Y1 = 2.42;      // the foliage runs from Y0 up to the tip Y1

const WHITE = [1, 1, 1], GOLD = [1, 0.78, 0.22], RED = [0.93, 0.17, 0.15], SILVER = [0.84, 0.89, 0.96];
const WARM = [1, 0.66, 0.24], BLUE = [0.22, 0.42, 0.95], GREEN = [0.14, 0.7, 0.28], BARK = [0.46, 0.29, 0.15];

// each material writes with its own family of letters, from the faintest to the densest
const NEEDLE = 1, SNOW = 2, CORE = 3, TRUNK = 4, TINSEL = 5, BALL = 6, LIGHT = 7,
      BOX = 8, RIBBON = 9, FLOOR = 10, PHOTO = 11, GLYPH = 12;
const RAMP = [];
RAMP[NEEDLE] = ' .:^*vx%&W#';
RAMP[SNOW] = '.+*#X';
RAMP[CORE] = ' .:^v';
RAMP[TRUNK] = '.:;|!I#';
RAMP[TINSEL] = '-~=*#@';
RAMP[BALL] = '.:o0O%&#@';
RAMP[LIGHT] = 'oO0@';
RAMP[BOX] = '.:=+x%#@';
RAMP[RIBBON] = '+=xX#';
RAMP[FLOOR] = ' ..--=';
const CODES = RAMP.map(s => Uint8Array.from(s, c => c.charCodeAt(0)));

// ── seeded randomness: the same tree on every phone
let seed = 2026;
function rnd(a = 1, b) {
  seed = seed + 0x6D2B79F5 | 0;
  let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
  x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
  x = ((x ^ x >>> 14) >>> 0) / 4294967296;
  return b === undefined ? x * a : a + x * (b - a);
}
const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73;

function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = floor(x), yi = floor(y), u = ease(x - xi), v = ease(y - yi);
  return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}

function radius(y) {                         // the tree's silhouette: a slightly pot-bellied cone
  return 0.8 * (1 - clamp((y - Y0) / (Y1 - Y0))) ** 0.92 + 0.015;
}
function growTime(y) {                       // it grows from the ground up to the tip
  return mix(T.grow[0], T.grow[1], clamp((y - GROUND) / (Y1 - GROUND)));
}

// ── the cloud: each point keeps its position, normal, color, material and the second it is born
const MAXP = 180000, cloud = { n: 0, kind: new Uint8Array(MAXP), pop: new Uint8Array(MAXP) };
for (const k of ['x', 'y', 'z', 'nx', 'ny', 'nz', 'r', 'g', 'b', 't0', 'ao', 'ph', 'cx', 'cy', 'cz']) {
  cloud[k] = new Float32Array(MAXP);
}
function put(x, y, z, nx, ny, nz, rgb, kind, t0, ao = 1, ph = 0, pivot = null) {
  const P = cloud, i = P.n, len = hypot(nx, ny, nz) || 1;
  if (i === MAXP || blocksPhoto(x, y, z)) return;
  P.x[i] = x; P.y[i] = y; P.z[i] = z;
  P.nx[i] = nx / len; P.ny[i] = ny / len; P.nz[i] = nz / len;
  P.r[i] = rgb[0]; P.g[i] = rgb[1]; P.b[i] = rgb[2];
  P.kind[i] = kind; P.t0[i] = t0; P.ao[i] = ao; P.ph[i] = ph;
  if ((P.pop[i] = pivot ? 1 : 0)) { P.cx[i] = pivot[0]; P.cy[i] = pivot[1]; P.cz[i] = pivot[2]; }
  P.n++;
}

// ── needles: 24 tiers of branches in a spiral; the lower ones are longer, denser and droop more
const tips = [];
function needles() {
  for (let i = 0; i < 24; i++) {
    const u = i / 23, y = mix(Y0 + 0.03, Y1 - 0.08, u);
    const reach = radius(y) + 0.05, count = round(mix(18, 6, u));
    for (let b = 0; b < count; b++) {
      const a = (b + rnd(0.5)) / count * TAU + i * GOLDEN, ca = cos(a), sa = sin(a);
      const L = reach * rnd(0.84, 1.08);
      const bend = s => L * s * (0.08 - 0.22 * L * s);              // the branch rises a little, then sags
      for (let k = round(26 + 300 * L); k--;) {
        const s = rnd() ** 0.62;                                    // 0 at the trunk … 1 at the tip
        const wide = (0.022 + 0.085 * s) * gauss(), tone = rnd();
        const frost = s > 0.5 && rnd() < 0.035 * s;                  // snow resting on the tips
        put(ca * L * s - sa * wide, y + bend(s) + 0.012 * gauss(), sa * L * s + ca * wide,
            ca * 0.8 + 0.3 * gauss(), 0.6 + 0.3 * gauss(), sa * 0.8 + 0.3 * gauss(),
            frost ? WHITE : [0.08 + 0.14 * tone, 0.44 + 0.42 * tone, 0.15 + 0.15 * tone],
            frost ? SNOW : NEEDLE, growTime(y) + 0.45 * s,
            frost ? 1 : (0.28 + 0.72 * s ** 1.4) * rnd(0.62, 1.08), rnd());
      }
      tips.push([ca * L * 0.94, y + bend(0.94), sa * L * 0.94]);
    }
  }
}

// ── trunk: a cylinder with wood grain
function trunk() {
  for (let k = 1300; k--;) {
    const a = rnd(TAU), y = rnd(GROUND, Y0 + 0.12);
    const grain = 0.7 + 0.3 * Math.sign(sin(a * 14 + y * 6));
    put(cos(a) * 0.085, y, sin(a) * 0.085, cos(a), 0, sin(a), BARK, TRUNK, growTime(y), grain, rnd());
  }
}

// ── garland: a golden spiral that climbs 3 turns and hangs in waves from branch to branch
function garland() {
  for (let k = 0; k < 9000; k++) {
    const u = rnd(), a = 0.8 + TAU * 3.4 * u;
    const dip = 0.065 * (1 - abs(cos(a * 2.6)));                    // it sags between two supports
    const y = Y0 + 0.17 + (Y1 - Y0 - 0.5) * u - dip, R = radius(y) + 0.075;
    put(cos(a) * R + 0.015 * gauss(), y + 0.015 * gauss(), sin(a) * R + 0.015 * gauss(),
        cos(a) + 0.6 * gauss(), 0.35 + 0.6 * gauss(), sin(a) + 0.6 * gauss(),
        GOLD, TINSEL, mix(T.garland[0], T.garland[1], u), rnd(0.72, 1.1), rnd());
  }
}

// ── baubles: mostly red, a few gold and silver; they pop in by inflating
function sphere(n) {                         // n evenly spread points (Fibonacci spiral)
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - 2 * (i + 0.5) / n, r = sqrt(1 - y * y);
    return [cos(i * GOLDEN) * r, y, sin(i * GOLDEN) * r];
  });
}
function baubles() {
  const shell = sphere(150);
  for (let k = 0; k < 32; k++) {
    const u = (k + rnd()) / 32, y = Y0 + 0.1 + u * (Y1 - Y0 - 0.44);
    const a = k * GOLDEN + rnd(0.6), R = radius(y) + 0.01, size = 0.1 - 0.036 * u;
    const c = [cos(a) * R, y - 0.03, sin(a) * R], born = rnd(T.balls[0], T.balls[1]);
    const rgb = k % 5 === 3 ? GOLD : k % 7 === 5 ? SILVER : RED;
    for (const s of shell) {
      put(c[0] + s[0] * size, c[1] + s[1] * size, c[2] + s[2] * size, s[0], s[1], s[2], rgb, BALL, born, 1, 0, c);
    }
  }
}

// ── lights: a warm little bulb on the tip of 170 branches; each one twinkles at its own pace
const bulbs = [];
function lights() {
  const bulb = sphere(14);
  for (let i = tips.length - 1; i > 0; i--) {                      // shuffle the tips
    const j = floor(rnd(i + 1));
    [tips[i], tips[j]] = [tips[j], tips[i]];
  }
  for (const [x, y, z] of tips.slice(0, 170)) {
    const rgb = rnd() < 0.8 ? WARM : [1, 0.95, 0.85], born = rnd(T.lights[0], T.lights[1]), ph = rnd();
    for (const s of bulb) {
      put(x + s[0] * 0.03, y - 0.012 + s[1] * 0.03, z + s[2] * 0.03, s[0], s[1], s[2], rgb, LIGHT, born, 1, ph, [x, y, z]);
    }
    bulbs.push(born);
  }
}

// ── gifts: boxes with a crossed ribbon and a bow; each face gets points in proportion to its area
function gifts() {
  const boxes = [    // angle, distance, width, depth, height, turn, box, ribbon — then the floor it stands on and the second it arrives
    [0.35, 1.12, 0.32, 0.26, 0.28, 0.4, RED, GOLD], [1.45, 1.2, 0.26, 0.3, 0.2, 1.3, SILVER, RED],
    [2.55, 1.1, 0.34, 0.2, 0.26, 2.0, GOLD, RED], [3.65, 1.18, 0.25, 0.27, 0.34, 0.7, BLUE, GOLD],
    [4.7, 1.12, 0.3, 0.23, 0.3, 0.1, GREEN, RED], [5.65, 1.22, 0.22, 0.24, 0.22, 2.6, RED, SILVER],
  ].map((box, k) => [...box, 0, mix(T.gifts[0], T.gifts[1], k / 6)]);
  // and they keep arriving for the rest of the minute: one in each gap, one on top of each of the first six, three more on top of those
  const wraps = [[GOLD, RED], [BLUE, SILVER], [RED, GOLD], [GREEN, GOLD], [SILVER, BLUE], [WARM, GREEN]];
  [20.6, 22.0, 29.8, 31.2, 32.6, 34.0, 41.2, 43.4, 45.6, 47.8, 50.0, 52.2, 54.4, 56.6, 58.8].forEach((born, i) => {
    const under = i > 11 ? boxes[6 + (i - 12) * 4] : i % 2 ? boxes[i >> 1] : null, [body, tie] = wraps[i % wraps.length];
    boxes.push(under
      ? [under[0], under[1], under[2] * rnd(0.55, 0.68), under[3] * rnd(0.55, 0.68), rnd(0.13, 0.19), under[5] + rnd(0.3, 1), body, tie, under[8] + under[4], born]
      : [boxes[i >> 1][0] + 0.52, rnd(1.05, 1.24), rnd(0.17, 0.24), rnd(0.17, 0.24), rnd(0.15, 0.24), rnd(TAU), body, tie, 0, born]);
  });
  boxes.forEach(([ang, dist, w, d, h, turn, body, tie, base, born]) => {
    const cx = cos(ang) * dist, cz = sin(ang) * dist, ct = cos(turn), st = sin(turn);
    const pivot = [cx, base + h / 2, cz], band = min(0.026, 0.13 * min(w, d)), bow = min(1, min(w, d) / 0.24);
    const area = [w * d, w * h, w * h, d * h, d * h], total = w * d + 2 * h * (w + d);
    const set = (lx, ly, lz, nx, ny, nz, rgb, kind) =>
      put(cx + lx * ct - lz * st, base + ly, cz + lx * st + lz * ct, nx * ct - nz * st, ny, nx * st + nz * ct,
          rgb, kind, born, rnd(0.8, 1.05), rnd(), pivot);
    for (let i = round(5200 * total); i--;) {
      let pick = rnd(total), f = 0;
      while (pick > area[f]) pick -= area[f++];                     // pick a face according to its area
      const p = rnd(-0.5, 0.5), q = rnd();
      const [lx, ly, lz] = f === 0 ? [p * w, h, (q - 0.5) * d] : f < 3 ? [p * w, q * h, (f - 1.5) * d] : [(f - 3.5) * w, q * h, p * d];
      const ribbon = f < 3 && abs(lx) < band || (f === 0 || f > 2) && abs(lz) < band;
      set(lx, ly, lz, f > 2 ? f * 2 - 7 : 0, f === 0 ? 1 : 0, f === 1 || f === 2 ? f * 2 - 3 : 0, ribbon ? tie : body, ribbon ? RIBBON : BOX);
    }
    for (const s of sphere(60)) for (const side of [-1, 1]) {       // the bow: two loops
      set((side * 0.055 + s[0] * 0.05) * bow, h + (0.035 + s[1] * 0.032) * bow, s[2] * 0.03 * bow, s[0], s[1], s[2], tie, RIBBON);
    }
  });
}

// ── your photos: each one is stored as ever smaller mosaics (mipmaps) so it can be read at any distance
const photos = [null, null, null];           // up to three, one per medallion
let photo = null;                            // the one being read right now
const RGB = [0, 0, 0];
function loadPhoto(rgba, size, slot = 0) {
  if (!rgba) return photos[slot] = null;
  let n = size, px = new Float32Array(n * n * 3), count = 0, sum = 0, weight = 0;
  const luma = (a, i) => 0.3 * a[i * 3] + 0.59 * a[i * 3 + 1] + 0.11 * a[i * 3 + 2], seen = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) {
    for (let c = 0; c < 3; c++) px[i * 3 + c] = rgba[i * 4 + c] / 255;
    if (hypot(i % n + 0.5 - n / 2, floor(i / n) + 0.5 - n / 2) < n / 2) seen[count++] = luma(px, i);   // only what fits inside the circle counts
  }
  // auto exposure: the darkest goes to black and the brightest to white…
  const sorted = seen.subarray(0, count).sort(), lo = sorted[floor(count * 0.01)], span = max(0.1, sorted[floor(count * 0.995)] - lo);
  // …and the tones are spread over the whole scale (the center, where the face goes, weighs more): a very bright photo no longer washes out
  const curve = new Float32Array(257);
  for (let i = 0; i < n * n; i++) {
    const w = max(0, 1 - ((i % n + 0.5 - n / 2) ** 2 + (floor(i / n) + 0.5 - n / 2) ** 2) / (n * n / 4));
    curve[1 + floor(clamp((luma(px, i) - lo) / span) * 255)] += w; weight += w;
  }
  for (let k = 1; k <= 256; k++) { const cut = min(curve[k], 3 * weight / 256); sum += curve[k] - cut; curve[k] = cut; }
  for (let k = 1; k <= 256; k++) curve[k] = curve[k - 1] + (curve[k] + sum / 256) / weight;
  const level = y => {
    const v = clamp((y - lo) / span), k = min(255, floor(v * 255));
    return mix(v, mix(curve[k], curve[k + 1], v * 255 - k), 0.5);
  };
  // local contrast: each point is compared with its neighborhood, so the features stand out
  const soft = new Float32Array(px.length), tmp = new Float32Array(px.length);
  soften(px, tmp, n, n, 12, 12); soften(tmp, soft, n, n, 12, 12);
  for (let i = 0; i < n * n; i++) {
    const raw = luma(px, i), y = level(raw), v = clamp(y + 0.5 * (y - level(luma(soft, i)))), gain = raw > 0.004 ? v / raw : 0;
    let top = 0;
    for (let c = 0; c < 3; c++) top = max(top, px[i * 3 + c] = v + (px[i * 3 + c] * gain - v) * 1.32);
    const keep = top > 1 ? (1 - v) / (top - v) : 1;                 // if a channel overshoots, it loses color instead of burning out
    for (let c = 0; c < 3; c++) px[i * 3 + c] = 0.04 + 0.96 * max(0, v + (px[i * 3 + c] - v) * keep);
  }
  const mips = [];
  while (n >= 4) {
    mips.push({ n, px });
    const h = n >> 1, half = new Float32Array(h * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) for (let c = 0; c < 3; c++) {
      const i = (y * 2 * n + x * 2) * 3 + c;
      half[(y * h + x) * 3 + c] = (px[i] + px[i + 3] + px[i + n * 3] + px[i + n * 3 + 3]) / 4;
    }
    n = h; px = half;
  }
  photos[slot] = { size, mips };
}
function texel(u, v, lod) {                  // photo color at (u,v) ∈ 0…1, with bilinear filtering
  const m = photo.mips[clamp(round(lod), 0, photo.mips.length - 1)], n = m.n, px = m.px;
  const x = clamp(u * n - 0.5, 0, n - 1.001), y = clamp(v * n - 0.5, 0, n - 1.001);
  const x0 = floor(x), y0 = floor(y), fx = x - x0, fy = y - y0, i = (y0 * n + x0) * 3, down = n * 3;
  for (let c = 0; c < 3; c++) {
    RGB[c] = mix(mix(px[i + c], px[i + 3 + c], fx), mix(px[i + down + c], px[i + down + 3 + c], fx), fy);
  }
}

const PAPER = 0.42;                          // the photo is printed over its own color, at this fraction of its brightness
function develop(u, v, lod, white = 0) {     // one point of the photo → its color and how much ink it asks for
  texel(u, v, lod);
  const y = 0.3 * RGB[0] + 0.59 * RGB[1] + 0.11 * RGB[2];
  for (let c = 0; c < 3; c++) RGB[c] = mix(RGB[c], 1, white);       // the color is what draws the image…
  return mix(0.3 + 0.7 * y, 1, white);                              // …the letter only shades it: it never goes hollow
}

// ── portraits: three medallions resting on the branches, 120° apart; with several photos, one on each
const medals = [];
function portraits() {
  const mine = photos.filter(Boolean);
  const first = -PI / 2 - (cam.th + SPIN * (T.photo[0] + 0.8));     // the first one comes around to face the camera right on time
  [[1.04, 0.3], [1.3, 0.25], [0.8, 0.3]].forEach(([y, rad], k) => {
    const a = first - k * TAU / 3, lean = 0.33, R = radius(y) + 0.1;  // in the order the spin brings them around
    const ca = cos(a), sa = sin(a), cl = cos(lean), sl = sin(lean);
    medals.push({
      a, rad, photo: mine[k % mine.length], born: T.photo[0] + 0.35, print: Infinity, c: [ca * R, y, sa * R],
      n: [ca * cl, sl, sa * cl], r: [-sa, 0, ca], u: [-ca * sl, cl, -sa * sl],
    });
  });
}
function blocksPhoto(x, y, z) {              // nothing may cover a portrait: whatever sits in front of it is cleared
  for (const m of medals) {
    const dx = x - m.c[0], dy = y - m.c[1], dz = z - m.c[2];
    const above = dx * m.n[0] + dy * m.n[1] + dz * m.n[2];
    const u = dx * m.r[0] + dy * m.r[1] + dz * m.r[2], v = dx * m.u[0] + dy * m.u[1] + dz * m.u[2];
    if (above > -0.03 && above < 0.6 && u * u + v * v < (m.rad * 1.1) ** 2) return true;
  }
  return false;
}

// ── snow: flakes in a cylinder around the tree; far ones are dots, near ones are crosses
const flakes = [];
function snow() {
  for (let i = 0; i < 430; i++) {
    const a = rnd(TAU), d = 3.7 * sqrt(rnd());
    flakes.push({ x: cos(a) * d, y: rnd(4.8), z: sin(a) * d, fall: rnd(0.22, 0.62), sway: rnd(TAU), size: rnd() });
  }
}

let MESSAGE = 'FELIZ NAVIDAD 2026', SIGNED = '';
function build(message, signed = '') {
  seed = 2026; cloud.n = 0; tips.length = medals.length = bulbs.length = flakes.length = 0;
  MESSAGE = message; SIGNED = signed;
  const framed = photos.some(Boolean);
  T.photo = framed ? [13.0, 19.6] : null;
  T.msg = framed ? 19.9 : 12.9;
  cam.th = 0.07; cam.a = cam.v = cam.fling = 0;
  shot.on = false; shot.k = 0; shot.last = 0;
  if (framed) portraits();
  needles(); trunk(); garland(); baubles(); lights(); gifts(); snow();
}

// ── camera: the tree never stops spinning; for a photo it holds still, face on, and the camera moves in
const cam = { th: 0.07, a: 0, v: 0, fling: 0, grab: false, zoom: 1, D: 6.5, ce: cos(0.13), se: sin(0.13), eye: [0, 0, 0] };
const shot = { on: false, k: 0, until: 0, last: 0 };
function visit(k, t, stay = 7) {             // close-up of a medallion; if its photo hasn't been printed yet, it prints right there
  const m = medals[k], fresh = m.print > t;
  Object.assign(shot, { on: true, k, until: t + (fresh ? 5.3 : stay) });
  if (fresh) for (const twin of medals) if (twin.photo === m.photo) twin.print = t + 1.05;
}
function director(t) {                       // time for a close-up? One photo at a time, and never the same one twice in a row
  if (!medals.length || t < T.photo[0]) return;
  if (shot.on) { if (t >= shot.until) { shot.on = false; shot.last = t; } return; }
  if (medals[0].print === Infinity) return visit(0, t);             // the premiere
  // next comes the medallion the spin brings around that holds a different photo from the one just shown
  const n = medals.length, step = [1, 2].find(s => medals[(shot.k + s) % n].photo !== medals[shot.k].photo) || 1;
  const k = (shot.k + step) % n, m = medals[k];
  // a photo that hasn't premiered doesn't wait; once the cycle is complete, one take every half minute
  const due = m.print === Infinity ? t > T.msg + 3.6 : t - shot.last > 28;
  if (due && abs(wrap(-PI / 2 - m.a - cam.th) - 0.38) < 0.12) visit(k, t);
}
function aim(t, dt) {
  director(t);
  const m = medals[shot.k];
  for (let left = dt; left > 0; left -= 1 / 60) {                   // short steps: the spring never runs away
    const h = min(left, 1 / 60);
    cam.v += (((shot.on ? 1 : 0) - cam.a) * 20 - cam.v * 9) * h;    // a soft spring, no bounce
    cam.a = clamp(cam.a + cam.v * h);
    if (cam.grab) continue;
    cam.th += (SPIN * (1 - ease(cam.a)) + cam.fling) * h;
    cam.fling *= exp(-h * 2.4);
    // during the take the medallion stays face on, with a slow sway
    if (m && cam.a > 0) cam.th += wrap(-PI / 2 - m.a + 0.1 * sin(t * 0.8) - cam.th) * (1 - exp(-h * 4.5 * ease(cam.a)));
  }
  const e = ease(cam.a);
  cam.c = cos(cam.th); cam.s = sin(cam.th);
  // where it looks and how close it gets
  const to = m ? [m.c[0] * cam.c - m.c[2] * cam.s, m.c[1], m.c[0] * cam.s + m.c[2] * cam.c] : [0, 1.28, 0];
  cam.tx = to[0] * e; cam.ty = mix(1.28, to[1], e); cam.tz = to[2] * e;
  cam.zoom = mix(1, m ? cam.close / m.rad : 1, e);
  cam.f = cam.f1 * cam.zoom; cam.cy = mix(cam.home, grid.rows * 0.46, e);
  cam.eye = [cam.tx, cam.ty + cam.se * cam.D, cam.tz - cam.ce * cam.D];
}
const S = [0, 0, 0];
function project(x, y, z) {                  // point on the tree → column, row and depth
  const xr = x * cam.c - z * cam.s - cam.tx, yr = y - cam.ty, zr = x * cam.s + z * cam.c - cam.tz;
  const zc = zr * cam.ce - yr * cam.se + cam.D, k = cam.f / zc;
  S[0] = cam.cx + xr * k; S[1] = cam.cy - (yr * cam.ce + zr * cam.se) * k * cam.ar; S[2] = zc;
  return S;
}
function turn(v) {                           // direction on the tree → direction as seen by the camera
  const xr = v[0] * cam.c - v[2] * cam.s, zr = v[0] * cam.s + v[2] * cam.c;
  return [xr, v[1] * cam.ce + zr * cam.se, zr * cam.ce - v[1] * cam.se];
}

// ── the grid: each cell remembers the nearest point that landed on it
const grid = { cols: 0, rows: 0, n: 0 };
function allocGrid(cols, rows) {
  const n = cols * rows, f = () => new Float32Array(n);
  Object.assign(grid, {
    cols, rows, n, z: f(), r: f(), g: f(), b: f(), lum: f(), glow: f(), jit: f(), sub: new Float32Array(n * 6),
    win: new Int32Array(n), kind: new Uint8Array(n), ch: new Uint8Array(n),
    out: new Uint8Array(n * 4), halo: new Uint8Array(n * 4), fa: new Float32Array(n * 3), fb: new Float32Array(n * 3),
  });
}
function wipe() {
  grid.z.fill(Infinity); grid.win.fill(-1); grid.kind.fill(0); grid.ch.fill(0); grid.glow.fill(0);
}
const EXTRA = 'ÑñÁÉÍÓÚÜáéíóúü¡¿ÇçÃÕãõÂÊÔâêôÀàÈè♥';   // besides ASCII, 33 extra signs so messages can carry accents
function codeOf(ch) {                        // letter → its slot in the atlas; what doesn't exist goes unaccented or as '?'
  const c = ch.charCodeAt(0), extra = EXTRA.indexOf(ch), plain = c < 127 ? c : ch.normalize('NFD').charCodeAt(0);
  return extra >= 0 ? 127 + extra : plain >= 32 && plain < 127 ? plain : 63;
}
function ink(ix, iy, z, ch, r, g, b, glow = 0) {   // writes a letter as is into a cell
  const j = iy * grid.cols + ix;
  if (ix < 0 || ix >= grid.cols || iy < 0 || iy >= grid.rows || z > grid.z[j]) return;
  grid.z[j] = z; grid.win[j] = -1; grid.kind[j] = GLYPH; grid.ch[j] = codeOf(ch);
  grid.r[j] = r; grid.g[j] = g; grid.b[j] = b; grid.glow[j] = glow;
}

// the light comes from the upper left, on the camera's side
const LX = -0.46, LY = 0.68, LZ = -0.57, HX = -0.25, HY = 0.47, HZ = -0.85;

// ── ground: a plane of snow with soft noise; it turns with the world and fades in the distance
function floorPlane(t) {
  const { cols, rows } = grid, [ox, oy, oz] = cam.eye, far = cam.f * cam.ar;
  const lit = ease(clamp((t - T.lights[0]) / 2));                    // the lights warm the snow
  for (let iy = 0; iy < rows; iy++) {
    const up = (cam.cy - iy - 0.5) / far, dy = up * cam.ce - cam.se, dz = up * cam.se + cam.ce;
    if (dy > -0.004) continue;                                      // above the horizon
    const s = (GROUND - oy) / dy;
    for (let ix = 0; ix < cols; ix++) {
      const hx = ox + s * (ix + 0.5 - cam.cx) / cam.f, hz = oz + s * dz, away = hypot(hx, hz);
      if (away > 4.4) continue;
      const gx = hx * cam.c + hz * cam.s, gz = hz * cam.c - hx * cam.s;   // coordinates glued to the ground
      const dune = 0.65 * noise(gx * 1.5 + 7, gz * 1.5) + 0.35 * noise(gx * 4.6, gz * 4.6 + 3);
      const warm = lit * exp(-away * away / 1.3);
      const v = ease(clamp((4.4 - away) / 3)) * (0.16 + 0.8 * dune * dune + 0.3 * warm) * ((ix + iy) & 1 ? 1 : 0.55);
      const j = iy * cols + ix, k = 0.32 + 0.5 * v;
      grid.z[j] = s; grid.kind[j] = FLOOR; grid.lum[j] = v; grid.jit[j] = 0.5;
      grid.r[j] = k * mix(0.44, 1, warm); grid.g[j] = k * mix(0.5, 0.74, warm); grid.b[j] = k * mix(0.62, 0.4, warm);
    }
  }
}

// ── core: a dark cone traced ray by ray, so nothing shows through the branches
function core(t) {
  const top = min(Y1 - 0.1, mix(GROUND, Y1, clamp((t - T.grow[0]) / (T.grow[1] - T.grow[0]))));
  if (top <= Y0) return;                                            // it has grown up to here
  const { cols, rows } = grid, [ox, oy, oz] = cam.eye, far = cam.f * cam.ar;
  const K = 0.62 * 0.8 / (Y1 - Y0), K2 = K * K, fresh = t < T.grow[1] + 1;
  const C = ox * ox + oz * oz - K2 * (Y1 - oy) ** 2;
  for (let iy = 0; iy < rows; iy++) {
    const up = (cam.cy - iy - 0.5) / far, dy = up * cam.ce - cam.se, dz = up * cam.se + cam.ce;
    for (let ix = 0; ix < cols; ix++) {
      const dx = (ix + 0.5 - cam.cx) / cam.f;
      const A = dx * dx + dz * dz - K2 * dy * dy, B = ox * dx + oz * dz + K2 * (Y1 - oy) * dy;
      const disc = B * B - A * C;
      if (disc < 0) continue;
      let s = (-B - sqrt(disc)) / A, y = oy + s * dy, lid = false;   // first hit of the ray on the cone
      if (y > top) {                                                // it enters above the cut: does it hit the cap?
        s = (top - oy) / dy; y = top;
        if (dy >= 0 || hypot(ox + s * dx, oz + s * dz) > K * (Y1 - top)) continue;
        lid = top < Y1 - 0.11;
      }
      const j = iy * cols + ix;
      if (y < Y0 || s <= 0 || s > grid.z[j]) continue;
      const hx = ox + s * dx, hz = oz + s * dz, rc = K * (Y1 - y) + 1e-4;
      const lit = max(0, (hx / rc) * LX + K * LY + (hz / rc) * LZ);
      const grain = hash(floor((atan2(hz, hx) - cam.th) * rc * 42), floor(y * 42));   // texture glued to the tree
      const hot = lid ? 1 : fresh ? exp(-(t - growTime(y)) / 0.25) : 0;               // newborn: white
      const v = mix((0.1 + 0.3 * lit) * (0.5 + grain), 1, hot), k = 0.4 + 0.6 * v;
      grid.z[j] = s; grid.kind[j] = hot > 0.5 ? NEEDLE : CORE; grid.lum[j] = v; grid.jit[j] = grain; grid.glow[j] = hot * 0.6;
      grid.r[j] = k * mix(0.06, 1, hot); grid.g[j] = k * mix(0.4, 1, hot); grid.b[j] = k * mix(0.14, 1, hot);
    }
  }
}

// ── splat: each point already born lands in a cell; the one nearest the camera wins
function splat(t) {
  const { cols, rows, z: depth, win } = grid, P = cloud, c = cam.c, s = cam.s;
  const w = clamp(round(0.7 * cam.zoom), 1, 3), h = clamp(round(0.45 * cam.zoom), 1, 2);   // up close, fatter points
  for (let i = 0; i < P.n; i++) {
    const age = t - P.t0[i];
    if (age < 0) continue;
    let x = P.x[i], y = P.y[i], z = P.z[i];
    if (P.pop[i] && age < 0.5) {                                    // it pops in by inflating from its center
      const k = backOut(age * 2);
      x = mix(P.cx[i], x, k); y = mix(P.cy[i], y, k); z = mix(P.cz[i], z, k);
    }
    const xr = x * c - z * s - cam.tx, yr = y - cam.ty, zr = x * s + z * c - cam.tz;
    const zc = zr * cam.ce - yr * cam.se + cam.D;
    if (zc < 0.5) continue;
    const x0 = floor(cam.cx + xr * cam.f / zc - (w - 1) / 2);
    const y0 = floor(cam.cy - (yr * cam.ce + zr * cam.se) * cam.f * cam.ar / zc - (h - 1) / 2);
    for (let iy = max(0, y0); iy < min(rows, y0 + h); iy++) {
      for (let ix = max(0, x0), j = iy * cols + ix; ix < min(cols, x0 + w); ix++, j++) {
        if (zc < depth[j]) { depth[j] = zc; win[j] = i; }
      }
    }
  }
}

// ── shade: only the winning points get light, shine and twinkle
function shade(t) {
  const { n, win } = grid, P = cloud, c = cam.c, s = cam.s;
  for (let j = 0; j < n; j++) {
    const i = win[j];
    if (i < 0) continue;
    const kind = P.kind[i], ph = P.ph[i];
    const nx = P.nx[i] * c - P.nz[i] * s, ny = P.ny[i], nz = P.nx[i] * s + P.nz[i] * c;   // the normal turns with the tree
    let v = P.ao[i] * (0.34 + 0.76 * max(0, nx * LX + ny * LY + nz * LZ));
    let r = P.r[i], g = P.g[i], b = P.b[i], glow = 0;
    if (kind === BALL) {                                            // the light's reflection on the bauble
      const shine = max(0, nx * HX + ny * HY + nz * HZ) ** 22;
      v += shine; r += shine; g += shine; b += shine;
    } else if (kind === TINSEL && sin(t * 5 + ph * TAU) > 0.93) {   // the garland's sparkle
      v = 1.2; r = g = b = 1; glow = 0.8;
    } else if (kind === LIGHT) {
      v = twinkle(t, ph, P.y[i], atan2(P.z[i], P.x[i])); glow = 1.6 * v;
    }
    const hot = exp(-(t - P.t0[i]) / 0.22);                         // everything is born white and cools down to its color
    v = max(v, hot); glow = max(glow, hot * 0.7);
    const k = min(1.15, 0.42 + 0.7 * v);
    grid.kind[j] = kind; grid.lum[j] = v; grid.jit[j] = hash(i, j); grid.glow[j] = glow;
    grid.r[j] = k * mix(r, 1, hot); grid.g[j] = k * mix(g, 1, hot); grid.b[j] = k * mix(b, 1, hot);
  }
}
function twinkle(t, ph, y, a) {              // four choreographies that take turns every 9 s
  const own = 0.74 + 0.26 * sin(t * (1.5 + 2.5 * ph) + ph * 50), turn = t / 9;
  const act = k => k === 0 ? 1                                      // every bulb on its own
    : k === 1 ? 0.56 + 0.44 * sin(t * 2.4 - y * 4)                  // a wave that climbs the tree
    : k === 2 ? 0.56 + 0.44 * sin(a * 2 + y * 3 - t * 3.2)          // a spiral that spins
    : 0.56 + 0.44 * clamp(sin(t * 2.6 + (ph < 0.5 ? 0 : PI)) * 4, -1, 1);   // half and half, alternating
  return own * mix(act(floor(turn) % 4), act(floor(turn + 1) % 4), ease(clamp(turn % 1 * 9 - 8)));
}

function snowfall(t, dt) {
  for (const f of flakes) {
    f.y = (f.y - f.fall * dt + 4.8) % 4.8;
    if (hypot(f.x, f.z) < radius(f.y) * 0.9) continue;              // it doesn't snow inside the tree
    const [sx, sy, zc] = project(f.x + 0.1 * sin(t * 0.8 + f.sway), f.y, f.z + 0.1 * cos(t * 0.6 + f.sway));
    if (zc < 0.8) continue;
    const v = (0.42 + 0.58 * f.size) * clamp(1.5 - zc / 8.5, 0.35, 1);
    ink(floor(sx), floor(sy), zc, v > 0.6 ? '+' : v > 0.42 ? '*' : '.', v, v, v * 1.05, v > 0.6 ? 0.4 : 0);
  }
}

// ── medallion: a disc with a photo. Each cell is split into 2×3 samples to pick the letter by its shape
const SUB = [[0.25, 1 / 6], [0.75, 1 / 6], [0.25, 0.5], [0.75, 0.5], [0.25, 5 / 6], [0.75, 5 / 6]];
function medal(m, t) {
  const age = t - m.born;
  if (age < 0) return;
  photo = m.photo;
  const rad = m.rad * backOut(clamp(age / 0.45)), inner = rad * 0.85;
  const [sx, sy, zc] = project(m.c[0], m.c[1], m.c[2]);
  const R = turn(m.r), U = turn(m.u), front = turn(m.n)[2] < 0, k = cam.f / zc;   // the disc's basis as seen by the camera
  const ax = R[0] * k, ay = -R[1] * k * cam.ar, bx = U[0] * k, by = -U[1] * k * cam.ar, det = ax * by - bx * ay;
  if (abs(det) < 0.03 * k * k * cam.ar) return;                     // edge-on, it can't be seen
  const head = clamp((t - m.print) / 2.4);                          // the photo prints from top to bottom
  const sweep = mix(-1.5, 1.5, clamp((t - m.print - 2.5) / 0.8));   // and when it finishes, a gleam sweeps across it
  const lod = log2(max(1, max(hypot(ax, bx) / 2, hypot(ay, by) / 3) / abs(det) * photo.size / (2 * inner)));
  const edge = rad * 1.09, far = rad * k < 24;                      // around it, a dark edge that lifts it off the foliage
  const ex = edge * (abs(ax) + abs(bx)), ey = edge * (abs(ay) + abs(by)), { cols, rows } = grid;
  for (let iy = max(0, floor(sy - ey)); iy <= min(rows - 1, floor(sy + ey)); iy++) {
    for (let ix = max(0, floor(sx - ex)); ix <= min(cols - 1, floor(sx + ex)); ix++) {
      const j = iy * cols + ix, cx = ix + 0.5 - sx, cy = iy + 0.5 - sy;
      const z = zc + (by * cx - bx * cy) / det * R[2] + (ax * cy - ay * cx) / det * U[2];
      if (z > grid.z[j]) continue;
      let hits = 0, flat = 0, gold = 0, r = 0, g = 0, b = 0, gr = 0, gg = 0, gb = 0, glow = 0;
      for (let q = 0; q < 6; q++) {
        const dx = ix + SUB[q][0] - sx, dy = iy + SUB[q][1] - sy;
        const u = (by * dx - bx * dy) / det, v = (ax * dy - ay * dx) / det, d = hypot(u, v);
        let lum = 0;
        if (d < edge) hits++;
        if (d < rad) {
          if (d < inner) flat++;
          if (!front) { lum = 0.6; r += 0.42; g += 0.31; b += 0.09; }                   // the back, in brass
          else if (d > inner) {                                                       // the golden ring
            const a = atan2(v, u), spark = hash(floor(a * 9), floor(t * 6)) > 0.94 ? 0.6 : 0;
            const sheen = 0.7 + 0.26 * sin(a * 2 - 0.9);                                // the gold shines more on one side
            lum = 0.86; glow += spark; gold++;
            gr += sheen + spark; gg += 0.76 * sheen + spark; gb += 0.24 * sheen + spark;
          } else {
            const pv = 0.5 - v / (2 * inner), done = head - pv;
            if (done < 0) { lum = 0.1; r += 0.34; g += 0.38; b += 0.48; }             // not printed yet
            else {
              const hot = head < 1 ? exp(-done * 16) : 0, gleam = 0.32 * exp(-((((u - v) / inner - sweep) / 0.22) ** 2));
              lum = develop(0.5 + u / (2 * inner), pv, lod, clamp(hot + gleam)); glow += hot;
              r += RGB[0]; g += RGB[1]; b += RGB[2];
            }
          }
        }
        grid.sub[j * 6 + q] = lum;
      }
      if (hits < 2) continue;
      if (gold > 1) {                                                // with two ring samples the whole cell is ring: the frame doesn't get lost from afar
        for (let q = 0; q < 6; q++) if (far || grid.sub[j * 6 + q] > 0) grid.sub[j * 6 + q] = 0.86;
        r = gr / gold * hits; g = gg / gold * hits; b = gb / gold * hits; flat = 0;
      } else { r += gr; g += gg; b += gb; }
      grid.z[j] = z; grid.win[j] = -1; grid.kind[j] = PHOTO; grid.glow[j] = glow / hits * 0.7;
      grid.ch[j] = flat > 3 ? 128 : 0;                               // 128 = photo cell: it prints over its own color
      grid.r[j] = r / hits; grid.g[j] = g / hits; grid.b[j] = b / hits;
    }
  }
}

// ── star: thin rays first, then a five-pointed star; it bursts in white and settles into gold
function star(t) {
  const age = t - T.star;
  if (age < 0) return;
  const [sx, sy] = project(0, Y1 + 0.1, 0);
  const flash = exp(-age / 0.7), size = (2.2 + 2.6 * backOut(clamp(age / 0.4))) * (1 + 0.05 * sin(t * 4)) * cam.zoom;
  const r = 1, g = mix(0.84, 1, flash), b = mix(0.3, 1, flash);
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8 + 0.1 * sin(t * 0.7);
    if (sin(a) < -0.3) continue;                                    // no ray points down, into the tree
    const reach = size * (3 + 0.9 * sin(t * 3 + k * 1.3)) * (k % 2 ? 0.6 : 1) * (1 + 1.6 * flash);
    for (let d = size * 1.1; d < reach; d += 0.5) {
      const v = (0.16 + 0.5 * (1 - d / reach)) * (0.6 + 0.4 * flash + 0.2 * sin(t * 9 + d));
      ink(round(sx + cos(a) * d), round(sy - sin(a) * d * cam.ar), 0, '-/|\\'[round(a / (PI / 4)) & 3], r * v, g * v, b * v);
    }
  }
  const span = Math.ceil(size) + 1, fifth = TAU / 5;
  for (let dy = -span; dy <= span; dy++) {
    for (let dx = -span; dx <= span; dx++) {
      let cover = 0;
      for (let q = 0; q < 9; q++) {                                 // 3×3 samples per cell: the star's tips don't get lost
        const x = (dx + (q % 3 - 1) / 3) / size, y = -(dy + (floor(q / 3) - 1) / 3) / cam.ar / size;
        // angle measured from the nearest tip: the edge is the straight line from the tip to the valley
        const off = abs(((atan2(x, y) + fifth / 2) % fifth + fifth) % fifth - fifth / 2);
        if (hypot(x, y) < 0.27 / (0.27 * cos(off) + 0.628 * sin(off))) cover++;
      }
      if (cover < 2) continue;
      const heart = hypot(dx, dy / cam.ar) < size * 0.42;
      ink(round(sx) + dx, round(sy) + dy, 0, cover < 5 ? '*' : heart ? '@' : '#', r, g, b, 1.4 + 2 * flash);
    }
  }
}

// ── message: typed letter by letter while the colors run like lights; below it, if you like, a second line
function message(t) {
  const age = t - T.msg, { cols, rows } = grid;
  if (age < 0 || cam.zoom > 1.03) return;
  const text = MESSAGE.split('').join(' '), all = text.length + (SIGNED ? SIGNED.length + 6 : 0);
  const typed = floor(age * max(20, all / 3.3));                    // 20 letters per second, or faster if there's a lot to write
  // the line stays fixed in front of the tree: the point is turned against the world so it doesn't orbit with it
  const row = min(rows - (SIGNED ? 13 : 11), round(project(-1.42 * cam.s, GROUND, -1.42 * cam.c)[1]) + 2);
  const type = (line, y, from, paint) => {
    const x0 = (cols - line.length) >> 1, shown = min(line.length, typed - from);
    if (!line || shown < 0) return;
    for (let i = -3; i < shown + 3; i++) {
      for (let dy = -1; dy <= 1; dy++) {                            // a clean strip behind the text
        const j = (y + dy) * cols + x0 + i;
        if (x0 + i >= 0 && x0 + i < cols) { grid.kind[j] = 0; grid.z[j] = 0; }
      }
      if (i >= 0 && i < shown && line[i] !== ' ') paint(x0 + i, line[i], i);
    }
  };
  type(text, row, 0, (x, ch, i) => {
    const [r, g, b] = [RED, GOLD, GREEN][((i >> 2) + floor(t * 1.5)) % 3], v = 0.95 + 0.25 * sin(t * 5 + i);
    ink(x, row, 0, ch, r * v + 0.08, g * v + 0.08, b * v + 0.08, 0.5);
  });
  type(SIGNED, row + 2, text.length + 6, (x, ch, i) => {            // the second line arrives later, calmer
    const v = 0.76 + 0.12 * sin(t * 2.4 - i * 0.45);
    ink(x, row + 2, 0, ch, v, v * 0.93, v * 0.8, 0.2);
  });
}

// ── resolve: from each cell's brightness to a letter of its family
const glyphs = { ink: new Float32Array(128), tone: new Uint8Array(16), shape: new Uint8Array(4 ** 6) };
const stats = { letters: 0, lights: 0 };
function shapeOf(sub, o) {                   // flat cell → letter by density; with an edge inside → letter by shape
  let lo = 1, hi = 0, mean = 0, key = 0;
  for (let q = 0; q < 6; q++) { lo = min(lo, sub[o + q]); hi = max(hi, sub[o + q]); mean += sub[o + q] / 6; }
  if (hi - lo < 0.24) return glyphs.tone[min(15, floor(mean * 16))];
  for (let q = 5; q >= 0; q--) key = key * 4 + min(3, floor(clamp(mean + (sub[o + q] - mean) * 2) * 4));
  return glyphs.shape[key];
}
function resolve() {
  const { cols, n, kind, ch, lum, jit, out, r, g, b, sub } = grid;
  // spotlight: during the portrait take, everything around it dims
  const m = medals[shot.k], dim = m ? 0.8 * ease(cam.a) : 0;
  const [fx, fy, fz] = m ? project(m.c[0], m.c[1], m.c[2]) : S, reach = m ? m.rad * cam.f / fz : 1;
  let letters = 0;
  for (let j = 0, o = 0; j < n; j++, o += 4) {
    const k = kind[j];
    let code = 32, fade = 255, paper = 0;
    if (k === GLYPH) code = ch[j];
    else if (k === PHOTO) { code = shapeOf(sub, j * 6); paper = ch[j]; }
    else if (k) {
      const ramp = CODES[k];
      code = ramp[clamp(floor((lum[j] + (jit[j] - 0.5) * 0.2) * ramp.length), 0, ramp.length - 1)];
    }
    if (dim && k !== PHOTO) {
      fade *= 1 - dim * ease(clamp((hypot(j % cols + 0.5 - fx, (floor(j / cols) + 0.5 - fy) / cam.ar) / reach - 1) / 0.5));
    }
    if (code !== 32) letters++;
    out[o] = min(255, r[j] * fade); out[o + 1] = min(255, g[j] * fade); out[o + 2] = min(255, b[j] * fade);
    out[o + 3] = k ? code - 32 + paper : 0;
  }
  stats.letters = letters;
}

// ── halo: each cell's ink, blurred, is added underneath as a glow
function halo() {
  const { cols, rows, n, out, glow, fa, fb } = grid;
  for (let j = 0; j < n; j++) {
    const a = out[j * 4 + 3], k = glyphs.ink[a & 127] * (a > 127 ? 0.35 : 1 + 2 * glow[j]);   // a photo barely radiates
    fa[j * 3] = out[j * 4] * k; fa[j * 3 + 1] = out[j * 4 + 1] * k; fa[j * 3 + 2] = out[j * 4 + 2] * k;
  }
  soften(fa, fb, cols, rows, 1, 1); soften(fb, fa, cols, rows, 1, 1);    // a short glow…
  for (let i = 0; i < n * 3; i++) grid.halo[(i / 3 | 0) * 4 + i % 3] = min(255, fa[i] * 0.5);
  soften(fa, fb, cols, rows, 4, 3); soften(fb, fa, cols, rows, 4, 3);    // …plus a wide, faint one
  for (let i = 0; i < n * 3; i++) {
    const o = (i / 3 | 0) * 4 + i % 3;
    grid.halo[o] = min(255, grid.halo[o] + fa[i] * 0.5);
  }
}
function soften(src, dst, cols, rows, rx, ry) {   // box average with a sliding window: rows, then columns
  const tmp = soften.tmp && soften.tmp.length === src.length ? soften.tmp : (soften.tmp = new Float32Array(src.length));
  const slide = (from, to, start, step, len, r) => {
    let sum = 0;
    for (let i = -r; i <= r; i++) sum += from[start + clamp(i, 0, len - 1) * step];
    for (let i = 0; i < len; i++) {
      to[start + i * step] = sum / (2 * r + 1);
      sum += from[start + min(len - 1, i + r + 1) * step] - from[start + max(0, i - r) * step];
    }
  };
  for (let y = 0; y < rows; y++) for (let c = 0; c < 3; c++) slide(src, tmp, y * cols * 3 + c, 3, cols, rx);
  for (let x = 0; x < cols; x++) for (let c = 0; c < 3; c++) slide(tmp, dst, x * 3 + c, cols * 3, rows, ry);
}

// ── atlas: the 128 signs drawn once; from it comes how much ink each one has, and its shape
const FONT = '"JetBrains Mono", ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", monospace';
function makeAtlas(cw, ch) {
  const cv = document.createElement('canvas');
  cv.width = cw * 16; cv.height = ch * 8;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#fff'; g.font = `700 ${cw / 0.6}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (let i = 0; i < 128; i++) {
    const x = (i % 16) * cw, y = (i >> 4) * ch, sign = i < 95 ? String.fromCharCode(32 + i) : EXTRA[i - 95];
    g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip();
    g.translate(x + cw / 2, y + ch * 0.86);
    if (i >= 95 && sign !== sign.toLowerCase()) g.scale(1, 0.82);  // Ñ, Á…: squashed a little so the accent fits
    g.fillText(sign, 0, 0);
    g.restore();
  }
  // total ink of each letter and how it spreads over 2×3 blocks (for the photos)
  const px = g.getImageData(0, 0, cv.width, cv.height).data, sig = new Float32Array(128 * 6);
  let densest = 0, block = 0;
  for (let i = 0; i < 128; i++) {
    const x0 = (i % 16) * cw, y0 = (i >> 4) * ch;
    let total = 0;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const v = px[((y0 + y) * cv.width + x0 + x) * 4] / 255;
      total += v; sig[i * 6 + min(2, floor(y * 3 / ch)) * 2 + min(1, floor(x * 2 / cw))] += v;
    }
    glyphs.ink[i] = total / (cw * ch);
    densest = max(densest, glyphs.ink[i]);
    for (let q = 0; q < 6; q++) block = max(block, sig[i * 6 + q] /= cw * ch / 6);
  }
  for (let i = 0; i < 128; i++) glyphs.ink[i] /= densest;
  // tone ramp: 16 even steps of ink, using letters without descenders
  const pool = Array.from(" .':-~=+*cxoaeXO0%#W@", c => c.charCodeAt(0));
  for (let level = 0; level < 16; level++) {
    glyphs.tone[level] = pool.reduce((best, code) =>
      abs(glyphs.ink[code - 32] - level / 15) < abs(glyphs.ink[best - 32] - level / 15) ? code : best);
  }
  // table: for every combination of 6 samples (4 levels each), the sign with the closest shape
  const edges = Array.from(" .:-=+*xoaXO0%#W@/\\|_^'\"()[]<>!", c => c.charCodeAt(0) - 32);
  for (let key = 0; key < 4096; key++) {
    let best = 0, least = 1e9;
    for (const i of edges) {
      let err = 0, bias = 0;
      for (let q = 0, k = key; q < 6; q++, k >>= 2) {
        const miss = sig[i * 6 + q] / (block * 0.86) - (k & 3) / 3;
        err += miss * miss; bias += miss;
      }
      err += bias * bias * 0.25;                                    // and it should weigh the same overall, too
      if (err < least) { least = err; best = i; }
    }
    glyphs.shape[key] = best + 32;
  }
  return cv;
}

// ── screen: a single shader. Each pixel looks at its cell, finds its letter in the atlas and tints it
const view = { gl: null, cw: 0, ch: 0, dpr: 1, fade: 1 };
const FRAG = `precision highp float;
uniform sampler2D cells, halo, atlas;
uniform vec2 res, cell, count;
uniform float fade;
void main() {
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec2 id = floor(p / cell), at = p - id * cell;
  vec4 c = texture2D(cells, (id + 0.5) / count);
  float code = floor(c.a * 255.0 + 0.5), paper = step(128.0, code);   // from 128 up: photo cell
  code -= 128.0 * paper;
  vec2 slot = vec2(mod(code, 16.0), floor(code / 16.0));
  float ink = texture2D(atlas, (slot * cell + at) / (cell * vec2(16.0, 8.0))).r;
  vec3 glow = texture2D(halo, p / res).rgb * (1.0 - paper);            // the glow doesn't fall on the photo: it would wash it out
  vec2 q = p / res - 0.5;
  vec3 col = c.rgb * mix(ink * 1.12, ${PAPER.toFixed(2)} + ${(1 - PAPER).toFixed(2)} * ink, paper) + glow * 0.42 + vec3(0.018, 0.024, 0.042);
  gl_FragColor = vec4(col * fade * (1.0 - 0.55 * dot(q, q)), 1.0);
}`;
function setupGL(canvas) {
  const gl = view.gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return false;
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  };
  const prog = view.prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // one triangle that covers everything
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  view.tex = ['cells', 'halo', 'atlas'].map((name, unit) => {
    const tex = gl.createTexture(), smooth = name === 'halo' ? gl.LINEAR : gl.NEAREST;
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, name), unit);
    return tex;
  });
  return true;
}
function resize(canvas, width, height, dpr = min(window.devicePixelRatio || 1, 3)) {   // whole cells in real pixels: crisp letters
  const gl = view.gl;
  const cw = max(5, round(width * dpr / clamp(round(width / 4), 64, 136))), ch = round(cw * 14 / 9);
  const cols = floor(width * dpr / cw), rows = floor(height * dpr / ch);
  canvas.width = cols * cw; canvas.height = rows * ch;
  canvas.style.width = canvas.width / dpr + 'px'; canvas.style.height = canvas.height / dpr + 'px';
  Object.assign(view, { cw, ch, dpr });
  allocGrid(cols, rows);
  // framing: the gifts must fit across, and top to bottom it runs from the star to the message without stepping on the HUD
  cam.ar = cw / ch; cam.cx = cols / 2;
  const unit = min(0.97 * cols / 2.8, (rows - 18) / (3.12 * cam.ar));           // columns per world unit
  cam.f1 = cam.D * unit;
  cam.home = 3 + 1.34 * unit * cam.ar + 0.5 * (rows - 18 - 3.12 * unit * cam.ar);   // the row where the tree's center lands
  cam.close = min(0.94 * cols, 0.84 * rows / cam.ar) * (cam.D - 0.65) / (2 * cam.f1);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.activeTexture(gl.TEXTURE2);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, makeAtlas(cw, ch));
  for (const unit of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }
  const set = (name, x, y) => gl.uniform2f(gl.getUniformLocation(view.prog, name), x, y);
  set('res', canvas.width, canvas.height); set('cell', cw, ch); set('count', cols, rows);
}
function draw() {
  const gl = view.gl, { cols, rows } = grid;
  gl.activeTexture(gl.TEXTURE0);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, grid.out);
  gl.activeTexture(gl.TEXTURE1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, grid.halo);
  gl.uniform1f(gl.getUniformLocation(view.prog, 'fade'), view.fade);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ── one frame: aim the camera, fill the grid from back to front and paint it
function frame(t, dt) {
  aim(t, dt);
  wipe();
  floorPlane(t);
  core(t);
  splat(t);
  shade(t);
  snowfall(t, dt);
  for (const m of medals) medal(m, t);
  star(t);
  message(t);
  resolve();
  halo();
  draw();
  stats.lights = bulbs.filter(born => born <= t).length;
}
