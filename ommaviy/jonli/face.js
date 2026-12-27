// Tanlanadigan ko'z va og'iz: tekis (piksel, multik) va bo'rtib turadigan (3D) turlar.
// Yuzda faqat ko'z va og'iz jonlanadi: qosh, yosh, qizarish, belgi va shunga o'xshash bezaklar yo'q.
// Hamma shakl bosh suyagiga nisbatan pikselda: x — chapdan o'ngga, y — bosh tagidan (0) tepasigacha (8), z = 4 — yuz sirti.
// Modda aynan shu hisob: mod/.../scene/FaceGeo.java — birini o'zgartirsangiz, ikkinchisini ham o'zgartiring.

export const EYES = {
  skin: 'Skindagi', kino: 'Kino', piksel: 'Piksel', multik: 'Multik', katta: 'Anime', nuqta: 'Nuqta', yovuz: 'Yovuz', shar: '3D sharcha', kub: '3D kubik',
};
export const MOUTHS = {
  skin: 'Skindagi', yoq: "Og'izsiz", multik: 'Multik', kulgi: 'Tabassum', piksel: 'Piksel', lab: 'Lablar', tish: "O'tkir tish", lab3d: '3D lab', jag3d: "3D jag'",
};

export const FACE_DEFAULT = {
  eyes: 'multik', mouth: 'multik',
  eyeW: 1, eyeH: 1, eyeGap: 2, eyeY: 3.6, iris: '#2f7de1', white: '#ffffff', pupil: '#111318', glow: false,
  brow: false, browColor: '#2a1c12', browTilt: 0,
  mouthW: 1, mouthH: 1, mouthY: 1.5, lip: '#b5474f', inner: '#3a1216', teeth: true,
  depth: 0.15, hideEyes: true, hideMouth: true, skin: '#c99b74',
};

const DARK = 0x15171c; const TONGUE = 0xd9636b; const TOOTH = 0xf6f3ea;
const hex = (s, def) => (/^#[0-9a-f]{6}$/i.test(s || '') ? parseInt(s.slice(1), 16) : def);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

class Geo {
  /** turn — ko'z o'z markazi atrofida burilib, surilgan bo'lsa. flat — yuzga yopishgan yamoq: yonlari ham oldidagidek yorug', chegarasi bilinmaydi. */
  constructor() { this.quads = []; this.turn = null; this.flat = false; }

  quad(a, b, c, d, rgb, glow) {
    const T = this.turn;
    if (T) [a, b, c, d] = [a, b, c, d].map((p) => { const x = p[0] - T.cx; const y = p[1] - T.cy; return [T.cx + T.dx + x * T.c - y * T.s, T.cy + T.dy + x * T.s + y * T.c, p[2]]; });
    const ux = c[0] - a[0]; const uy = c[1] - a[1]; const uz = c[2] - a[2];
    const vx = d[0] - b[0]; const vy = d[1] - b[1]; const vz = d[2] - b[2];
    let nx = uy * vz - uz * vy; let ny = uz * vx - ux * vz; let nz = ux * vy - uy * vx;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (l < 1e-9) return;
    nx /= l; ny /= l; nz /= l;
    if (this.flat) { nx = 0; ny = 0; nz = 1; }
    this.quads.push({ v: [...a, ...b, ...c, ...d], n: [nx, ny, nz], c: rgb, glow: !!glow });
  }

  /** Qavariq ko'pburchak: oldi z1 da, yonlari z0 gacha. xa, xb — bo'lak chegaralari: shu chiziqlardagi yon devor chizilmaydi (qo'shni bo'lak bor). */
  poly(pts, z0, z1, rgb, glow, xa = NaN, xb = NaN) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i]; const b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (pts.length < 3 || Math.abs(area) < 1e-6) return;
    if (area < 0) pts = pts.slice().reverse();
    const p = (q, z) => [q[0], q[1], z];
    for (let i = 1; i < pts.length - 1; i++) this.quad(p(pts[0], z1), p(pts[i], z1), p(pts[i + 1], z1), p(pts[i + 1], z1), rgb, glow);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]; const b = pts[(i + 1) % pts.length]; const on = (x) => Math.abs(a[0] - x) < 1e-6 && Math.abs(b[0] - x) < 1e-6;
      if (on(xa) || on(xb)) continue;
      this.quad(p(a, z0), p(b, z0), p(b, z1), p(a, z1), rgb, glow);
    }
  }

  /** Yarim shar bo'lagi: a0..a1 — markazdan chetga burchak (gradus). */
  dome(cx, cy, z, rx, ry, rz, a0, a1, rgb, glow, lx = 0, ly = 0) {
    const R = 5; const S = 20;
    const at = (i, j) => {
      const a = ((a0 + ((a1 - a0) * i) / R) * Math.PI) / 180; const t = (j / S) * 2 * Math.PI;
      const q = 0.45 * Math.cos(a) * Math.cos(a); // nigoh tomonga: markaz ko'p suriladi, chetlari joyida
      const x = Math.sin(a) * Math.cos(t) + lx * q; const y = Math.sin(a) * Math.sin(t) + ly * q;
      return [cx + rx * x, cy + ry * y, z + rz * Math.sqrt(Math.max(0, 1 - x * x - y * y))];
    };
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) this.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), rgb, glow);
  }

  /** Shar ustidagi qovoq: line gradusdan chetigacha (90°). dir: 1 — yuqori, −1 — pastki; co, si — qiyaligi. */
  lid(cx, cy, z, rx, ry, rz, line, rgb, dir, co, si) {
    const R = 6; const S = 12;
    const at = (i, j) => {
      const f = ((line + ((90 - line) * i) / R) * Math.PI) / 180; const t = (j / S) * Math.PI; const x = rx * Math.cos(f) * Math.cos(t); const y = dir * ry * Math.sin(f);
      return [cx + x * co - y * si, cy + x * si + y * co, z + rz * Math.cos(f) * Math.sin(t)];
    };
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const q = [at(i, j + 1), at(i, j), at(i + 1, j), at(i + 1, j + 1)]; if (dir < 0) q.reverse(); this.quad(...q, rgb, false); }
  }
}

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function ellipse(cx, cy, rx, ry, n = 20) {
  const out = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI; out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return out;
}
/** Pastga qaragan yarim ellips (usti tekis). */
function bowl(cx, top, rx, h, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; out.push([cx + rx * Math.cos(a), top + h * Math.sin(a)]); }
  return out;
}
/** Ko'pburchakning y chizig'idan yuqori (dir=1) yoki past (dir=-1) qismi. */
function clip(pts, y, dir) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]; const b = pts[(i + 1) % pts.length];
    const da = (a[1] - y) * dir; const db = (b[1] - y) * dir;
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) { const k = da / (da - db); out.push([a[0] + (b[0] - a[0]) * k, y]); }
  }
  return out;
}

const mixRgb = (a, b, k) => { let o = 0; for (const s of [16, 8, 0]) { const x = (a >> s) & 255; o |= Math.round(x + (((b >> s) & 255) - x) * k) << s; } return o; };
const lumOf = (c) => 0.3 * ((c >> 16) & 255) + 0.59 * ((c >> 8) & 255) + 0.11 * (c & 255);

// ---------- Ko'z ----------
// Ko'z bitta shakl va uning ustidagi qatlamlardan iborat. Qovoqlar shaklning ustini yopmaydi, qatlamlarni kesadi: shuning uchun ular
// istalgancha egiladi. u — ko'z bo'ylab joy: −1 burun tomoni, 1 tashqi burchagi.

/** Qovoq chetining ko'z ichiga kirishi (0..1): a — yopilishi, t — qiyaligi (1 — burun tomoni ko'proq yopiq), c — egilishi (1 — o'rtasi ko'proq yopiq). */
const dip = (a, t, c, u) => a + 0.24 * Math.abs(t) - 0.36 * t * u + 0.45 * (c > 0 ? c * (1 - u * u) : -c * u * u);
/** Qovoqning uch nuqtasidan (ichki, o'rta, tashqi) dip qiymatlari: muharrirda nuqtani ushlab egish uchun. */
export function undip(i, m, o) {
  const t = clamp((i - o) / 0.72, -1, 1); const ends = (i + o) / 2; const c = clamp((m - ends) / 0.45, -1, 1);
  return [clamp((c > 0 ? ends : m) - 0.24 * Math.abs(t), 0, 1), t, c];
}

/** Bitta ko'zning shu lahzadagi qiymatlari. s: −1 — o'ng, 1 — chap ko'z. */
function eyeState(F, s) {
  const k = s < 0 ? 'R' : 'L'; const v = (n, a, b) => clamp(F[n + k] || 0, a, b); const g = (n, a) => clamp(F[n] || 0, a, 1);
  const lx = clamp(g('lookX', -1) + s * v('px', -1, 1), -1, 1); const ly = clamp(g('lookY', -1) + v('py', -1, 1), -1, 1);
  const pp = v('pp', -1, 1); const shut = v('eye', 0, 1); const sq = g('squint', 0); const droop = 0.2 * Math.max(0, -ly) + 0.12 * sq;
  return {
    lx, ly, pp, P: pp < 0 ? 1 + 0.78 * pp : 1 + 0.5 * pp, wide: g('wide', 0), mx: v('mx', -3, 3), my: v('my', -3, 3), sz: v('sz', -0.9, 2), sh: v('sh', -0.9, 2),
    rot: (s * v('rt', -60, 60) * Math.PI) / 180, shut, top: [shut + droop * (1 - shut), v('tl', -1, 1), v('tc', -1, 1)], low: [0.85 * v('up', 0, 1) + 0.3 * sq, v('lt', -1, 1), v('lc', -1, 1)],
  };
}

/** Ikki rang farqi (uch kanal yig'indisi). */
const chan = (a, b) => Math.abs((a >> 16 & 255) - (b >> 16 & 255)) + Math.abs((a >> 8 & 255) - (b >> 8 & 255)) + Math.abs((a & 255) - (b & 255));

/** Yarim tekislik bilan kesish: a·x + b·y ≥ c tomoni qoladi. */
function cut(pts, a, b, c) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]; const q = pts[(i + 1) % pts.length]; const d = a * p[0] + b * p[1] - c; const e = a * q[0] + b * q[1] - c;
    if (d >= 0) out.push(p);
    if ((d >= 0) !== (e >= 0)) { const k = d / (d - e); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
  }
  return out;
}
/** (x0,y0)–(x1,y1) chizig'idan yuqori (dir=1) yoki past (dir=−1) qismi. */
const side = (pts, x0, y0, x1, y1, dir) => cut(pts, -(y1 - y0) * dir, (x1 - x0) * dir, (-(y1 - y0) * x0 + (x1 - x0) * y0) * dir);
/** Burchaklari kesilgan to'rtburchak (k = 0 — oddiy). */
const cham = (x0, y0, x1, y1, k) => (k < 0.02 ? rect(x0, y0, x1, y1) : [[x0 + k, y0], [x1 - k, y0], [x1, y0 + k], [x1, y1 - k], [x1 - k, y1], [x0 + k, y1], [x0, y1 - k], [x0, y0 + k]]);

/** Ko'z shakli va qatlamlari: { shape, z — sirt, list: [nuqtalar, z0, z1, rang, yonadi], pix — piksel uslubi, X, Y, pw, ph — qorachiq }. */
function eyeParts(C, s, E) {
  const { lx, ly, wide, P } = E; const f = C.f; const sw = Math.max(0.1, 1 + E.sz); const st = Math.max(0.1, 1 + E.sh); const list = [];
  const add = (pts, z0, z1, rgb, glow) => list.push([pts, z0, z1, rgb, glow]);
  // tik qorachiq: oq ustida chetdan chetgacha suriladi; kichrayganda o'rtaga keladi
  const bar = (cx, cy, W, H, w, home) => {
    const pw = 0.5 * w * (1 + 0.5 * E.sz) * P; const ext = Math.max(0, W - pw); const h0 = home * ext * clamp(1 + 1.2 * E.pp, 0, 1);
    const ph = H * Math.min(1, P) * (1 - 0.22 * Math.abs(ly)); return { X: cx + h0 + (lx < 0 ? -ext - h0 : ext - h0) * Math.abs(lx), Y: cy + ly * (H - ph), pw, ph };
  };
  if (C.eyes === 'skin') { // skinning o'z ko'zi: piksellari o'z rangida
    const S = C.sk; const rows = S.eyes[s < 0 ? 0 : 1]; const k = S.k; const up = (S.eyeH < 2 ? 0.42 : 0.3) * wide; const W = k * sw * (1 + 0.08 * wide); const H = 0.5 * S.eyeH * k * st + up;
    const solid = rows.every(([a, b]) => chan(a, b) < 60) ? k : 0; // oqi yo'q, bir rangli ko'z: qayoqqa qarasa, ko'zning o'zi o'sha tomonga suriladi
    const cx = s * 2 * k + 0.75 * solid * lx; const cy = 4 + (S.eyeY - 4) * k + 0.4 * up + 0.6 * solid * ly; const z = f + 0.2 * wide; const shape = cham(cx - W, cy - H, cx + W, cy + H, 0.28 * wide * Math.min(W, H));
    const dark = rows.map(([a, b]) => lumOf(a) < lumOf(b) - 25); const flip = dark.filter(Boolean).length * 2 > rows.length; const B = bar(cx, cy, W, H, k, flip ? s : -s); const h = (2 * H) / rows.length; const ph = (2 * B.ph) / rows.length;
    rows.forEach(([a, b], i) => { const t = cy + H - i * h; add(cut(cut(shape, 0, -1, -t), 0, 1, t - h), z - 0.02, z, flip ? b : a); });
    rows.forEach(([a, b], i) => { const t = B.Y + B.ph - i * ph; add(rect(B.X - B.pw, t - ph, B.X + B.pw, t), z, z + 0.02, flip ? a : b); });
    return { shape, z, list, pix: true, ...B };
  }
  const W = C.eyeW * sw * (1 + 0.12 * wide); const cx = s * C.eyeGap;
  if (C.eyes === 'kino' || C.eyes === 'piksel') {
    const tall = C.eyes === 'kino'; const H = tall ? C.eyeH * (st + 0.3 * wide) : 0.5 * C.eyeH * (st + 0.9 * wide); const cy = C.eyeY + (tall ? 0.1 : 0) * wide; const z = f + 0.2 * wide;
    const shape = cham(cx - W, cy - H, cx + W, cy + H, 0.28 * wide * Math.min(W, H)); const B = bar(cx, cy, W, H, C.eyeW, -s);
    add(shape, z - 0.02, z, C.white); add(rect(B.X - B.pw, B.Y - B.ph, B.X + B.pw, B.Y + B.ph), z, z + 0.05, C.iris, C.glow);
    if (tall) add(rect(B.X - 0.56 * B.pw, B.Y - 0.6 * B.ph, B.X + 0.56 * B.pw, B.Y + 0.6 * B.ph), z + 0.05, z + 0.07, C.pupil);
    return { shape, z, list, pix: true, ...B };
  }
  const H = C.eyeH * (st + 0.35 * wide); const cy = C.eyeY; const eW = C.eyeW * (1 + 0.5 * E.sz) * P; const eH = C.eyeH * (1 + 0.5 * E.sh) * P;
  if (C.eyes === 'multik') {
    const shape = ellipse(cx, cy, 1.05 * W + 0.15, 1.4 * H + 0.15); const r = Math.min(eW, eH); const x = cx - s * 0.2 * W * (1 - Math.abs(lx)) + lx * 0.42 * W; const y = cy - 0.15 * H * (1 - Math.abs(ly)) + ly * 0.62 * H;
    add(shape, f - 0.02, f, DARK); add(ellipse(cx, cy, 1.05 * W, 1.4 * H), f, f + 0.05, C.white);
    add(ellipse(x, y, 0.66 * r, 0.74 * r), f + 0.05, f + 0.1, C.iris, C.glow); add(ellipse(x, y, 0.36 * r, 0.42 * r), f + 0.1, f + 0.15, C.pupil);
    add(ellipse(x + 0.24 * r, y + 0.3 * r, 0.17 * r, 0.19 * r, 10), f + 0.15, f + 0.2, C.white, C.glow);
    return { shape, z: f, list, X: x, Y: y, pw: 0.66 * r, ph: 0.74 * r };
  }
  if (C.eyes === 'katta') {
    const rx = 1.15 * W; const ry = 1.6 * H; const x = cx + lx * 0.3 * W; const y = cy + ly * 0.32 * H; const shape = ellipse(cx, cy + 0.12, rx + 0.16, ry + 0.18);
    add(shape, f - 0.02, f, DARK); add(ellipse(cx, cy, rx, ry), f, f + 0.05, C.white);
    add(ellipse(x, y - 0.1 * eH, 0.84 * eW, 1.28 * eH), f + 0.05, f + 0.1, C.iris, C.glow); add(ellipse(x, y - 0.02 * eH, 0.46 * eW, 0.78 * eH), f + 0.1, f + 0.15, C.pupil);
    add(ellipse(x + 0.34 * eW, y + 0.6 * eH, 0.27 * eW, 0.34 * eH, 12), f + 0.15, f + 0.2, C.white, C.glow); add(ellipse(x - 0.32 * eW, y - 0.72 * eH, 0.15 * eW, 0.18 * eH, 10), f + 0.15, f + 0.2, C.white, C.glow);
    return { shape, z: f, list, X: x, Y: y, pw: 0.84 * eW, ph: 1.28 * eH };
  }
  if (C.eyes === 'nuqta') {
    const p = (1 + 0.4 * E.pp) * (1 + 0.3 * wide); const x = cx + lx * 0.5 * W; const y = cy + ly * 0.5 * H; const shape = ellipse(x, y, 0.62 * W * p, 0.9 * H * p);
    add(shape, f - 0.02, f, C.iris, C.glow); add(ellipse(x + 0.18 * W * p, y + 0.34 * H * p, 0.17 * W * p, 0.22 * H * p, 10), f, f + 0.05, C.white, C.glow);
    return { shape, z: f, list, X: x, Y: y, pw: 0.62 * W * p, ph: 0.9 * H * p };
  }
  if (C.eyes === 'yovuz') {
    const sl = (k) => [[cx - s * 1.15 * k * W, cy - 0.5 * k * H], [cx + s * 1.0 * k * W, cy - 0.35 * k * H], [cx + s * 1.25 * k * W, cy + 0.95 * k * H], [cx - s * 1.15 * k * W, cy + 0.05 * k * H]];
    const shape = sl(1.16); const x = cx + lx * 0.6 * W; const y = cy + ly * 0.15 * H;
    add(shape, f - 0.02, f, DARK); add(sl(1), f, f + 0.05, C.iris, C.glow); add(rect(x - 0.13 * eW, y - 0.4 * eH, x + 0.13 * eW, y + 0.42 * eH), f + 0.05, f + 0.1, C.pupil);
    return { shape, z: f, list, X: x, Y: y, pw: 0.13 * eW, ph: 0.41 * eH };
  }
  if (C.eyes === 'kub') {
    const hw = 0.95 * W; const hh = 0.95 * H; const a = Math.min(hw, 0.52 * eW); const b = Math.min(hh, 0.52 * eH); const x = cx - s * 0.2 * W * (1 - Math.abs(lx)) + lx * (hw - a); const y = cy + ly * (hh - b); const z = f + 0.7;
    const shape = rect(cx - hw, cy - hh, cx + hw, cy + hh);
    add(shape, z - 0.02, z, C.white); add(rect(x - a, y - b, x + a, y + b), z, z + 0.15, C.iris, C.glow); add(rect(x - 0.52 * a, y - 0.52 * b, x + 0.52 * a, y + 0.52 * b), z + 0.15, z + 0.22, C.pupil);
    add(rect(x + 0.2 * a, y + 0.23 * b, x + 0.7 * a, y + 0.73 * b), z + 0.22, z + 0.27, C.white, C.glow);
    return { shape, z, list, box: true, X: x, Y: y, pw: a, ph: b };
  }
  return { shape: ellipse(cx, cy, 1.2 * W, 1.2 * H), z: f, list, ball: true, X: cx + lx * 0.5 * W, Y: cy + ly * 0.5 * H, pw: 0.42 * eW, ph: 0.42 * eH, W, H, cx, cy };
}

const bounds = (pts) => { let x0 = 99; let x1 = -99; let y0 = 99; let y1 = -99; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };

/** Qovoq chiziqlari: [yuqori(u), pastki(u)] — ko'zning o'z o'lchamida. Yumilganda pastkisi ham ko'tariladi. */
function lids(E, y0, y1, pix) {
  const r = y1 - y0; const [a, t, c] = E.low; const q = E.shut ** 4; const low = Math.max(a, (pix ? 0.12 : 0.26) * E.shut * E.shut); const [at, tt, ct] = E.top;
  return [(u) => y1 - r * dip(at, tt, ct, u), (u) => y0 + r * (dip(low, t, c, u) + q * 0.24 * (Math.abs(tt) + tt * u))];
}

/** Surilgan ko'z yuzdan tashqariga (iyak ostiga, chakkaga) chiqib ketmaydi. */
function stay(E, s, [x0, y0, x1, y1]) {
  E.mx = clamp(E.mx, Math.min(0, -4 - (s < 0 ? -x1 : x0)), Math.max(0, 4 - (s < 0 ? -x0 : x1))); E.my = clamp(E.my, Math.min(0, -y0), Math.max(0, 8 - y1));
}

function drawEye(g, C, s, E) {
  const O = eyeParts(C, s, E); const [x0, y0, x1, y1] = bounds(O.shape); const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; stay(E, s, [x0, y0, x1, y1]);
  g.turn = E.rot || E.mx || E.my ? { cx, cy, dx: s * E.mx, dy: E.my, c: Math.cos(E.rot), s: Math.sin(E.rot) } : null;
  if (O.ball) ball(g, C, s, E, O); else {
    const [top, low] = lids(E, y0, y1, O.pix); const z = O.z; const hw = (x1 - x0) / 2; const own = C.eyes === 'skin'; const hair = own || C.eyes === 'kino' ? C.sk.above[s < 0 ? 0 : 1] : -1;
    const line = O.pix ? (hair >= 0 ? mixRgb(hair, 0, 0.25) : mixRgb(C.skin, 0, 0.55)) : DARK; const th = O.pix ? 0.14 + 0.14 * E.shut : 0.16; const zt = O.list[O.list.length - 1][2] + 0.04;
    const near = 1 - Math.min(1, Math.hypot(E.mx, y1 + E.my - (4 + (C.sk.eyeY - 4) * C.sk.k + 0.5 * C.sk.eyeH * C.sk.k)) / 0.35); // ko'z qoshdan uzoqlashsa, qosh unga ergashmaydi
    g.flat = !O.box; g.poly(O.shape, 4, z - 0.02, C.skin); g.flat = false;
    const flat = [E.top, E.low].every(([, t, c]) => Math.abs(t) + Math.abs(c) < 0.01); const N = flat ? 1 : 10;
    for (let i = 0; i < N; i++) {
      const xa = x0 + ((x1 - x0) * i) / N; const xb = x0 + ((x1 - x0) * (i + 1)) / N; const ua = (s * (xa - cx)) / hw; const ub = (s * (xb - cx)) / hw;
      const ta = top(ua); const tb = top(ub); const ba = low(ua); const bb = low(ub); const col = (pts) => cut(cut(pts, 1, 0, xa), -1, 0, -xb); const S = N > 1 ? col(O.shape) : O.shape;
      if (ta > ba + 1e-6 || tb > bb + 1e-6) for (const [pts, z0, z2, rgb, glow] of O.list) g.poly(side(side(N > 1 ? col(pts) : pts, xa, ta, xb, tb, -1), xa, ba, xb, bb, 1), z0, z2, rgb, glow, xa, xb);
      const ma = Math.max(ta, ba); const mb = Math.max(tb, bb);
      if (hair >= 0 && near > 0) { const hy = y1 - 0.4 * near * (y1 - y0); g.flat = true; g.poly(side(cut(S, 0, 1, hy), xa, ma + th, xb, mb + th, 1), z - 0.02, z, hair, false, xa, xb); g.flat = false; }
      g.poly(side(side(S, xa, ma, xb, mb, 1), xa, ma + th, xb, mb + th, -1), z - 0.02, zt, line, false, xa, xb);
      if (!O.pix && E.shut < 0.9) g.poly(side(side(S, xa, ba, xb, bb, -1), xa, ba - 0.12, xb, bb - 0.12, 1), z - 0.02, zt - 0.02, DARK, false, xa, xb);
    }
  }
  g.turn = null;
}

/** Bo'rtgan shar ko'z: qovog'i ham shar ustida yuradi, qiyalikka qarab buriladi. */
function ball(g, C, s, E, O) {
  const { cx, cy, W, H } = O; const { lx, ly, P, wide } = E; const f = C.f; const rx = 1.2 * W; const ry = 1.2 * H; const rz = 1.05 * Math.min(W, H); const a = 38 * Math.min(1.5, P); const b = 19 * Math.min(1.5, P);
  g.poly(ellipse(cx, cy, rx, ry), 4, f, C.white);
  g.dome(cx, cy, f, rx, ry, rz, a, 90, C.white, false, lx, ly); g.dome(cx, cy, f, rx, ry, rz, b, a, C.iris, C.glow, lx, ly); g.dome(cx, cy, f, rx, ry, rz, 0, b, C.pupil, false, lx, ly);
  const k = 1.09; const how = ([v, t, c], least) => Math.max(least, v + 0.2 * Math.abs(t) + 0.28 * Math.max(0, c)); const up = how(E.top, 0.2 * (1 - 0.8 * wide)); const lo = how(E.low, 0);
  if (up < 0.36 && lo < 0.55) g.poly(ellipse(cx + 0.26 * W + lx * 0.45 * W, cy + 0.32 * H + ly * 0.4 * H, 0.14 * W, 0.15 * H, 10), f + 0.9 * rz * (1 - 0.25 * Math.max(Math.abs(lx), Math.abs(ly))), f + rz + 0.04, C.white, C.glow);
  const lid = (t, dir, d) => {
    if (d < 0.02) return;
    const line = 90 - 180 * Math.min(1, d); const r = dir * s * 0.5 * t; const co = Math.cos(r); const si = Math.sin(r);
    g.lid(cx, cy, f, rx * k, ry * k, rz * k, line, C.skin, dir, co, si);
    g.poly(cut(ellipse(cx, cy, rx * k, ry * k), -si * dir, co * dir, (-si * cx + co * cy) * dir + ry * k * Math.sin((line * Math.PI) / 180)), 4, f + 0.02, C.skin);
  };
  lid(E.top[1], 1, up); lid(E.low[1], -1, lo);
}

/** Muharrir uchun: ko'zning joyi, o'lchami, qovoq nuqtalari va qorachig'i (yuz pikselida), hamda ko'zning o'z o'lchamiga o'girish. */
export function eyeFrame(look, face, auto, s) {
  const C = resolveLook(look, auto); const E = eyeState(face || {}, s); const O = eyeParts(C, s, E); const [x0, y0, x1, y1] = bounds(O.shape); stay(E, s, [x0, y0, x1, y1]); const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; const hw = (x1 - x0) / 2; const r = y1 - y0;
  const c = Math.cos(E.rot); const n = Math.sin(E.rot); const [top, low] = lids(E, y0, y1, O.pix); const put = (x, y) => [cx + s * E.mx + (x - cx) * c - (y - cy) * n, cy + E.my + (x - cx) * n + (y - cy) * c];
  const ends = (f, up) => [-1, 0, 1].map((u) => (up ? y1 - f(u) : f(u) - y0) / r); const sq = clamp(face?.squint || 0, 0, 1); const droop = 0.2 * Math.max(0, -E.ly) + 0.12 * sq;
  const go = (v, o, a, b) => { const up = Math.abs(b - o) > 0.02 && v > o === b > o; const k = up ? b : a; return Math.abs(k - o) < 0.02 ? 0 : clamp((v - o) / (k - o), 0, 1) * (up ? 1 : -1); }; const gz = (lx, ly) => eyeParts(C, s, { ...E, lx, ly });
  return {
    s, z: O.z + (O.ball ? 0.8 : 0.05), cx, cy, hw, r, y0, y1, put, at: (u, y) => put(cx + s * u * hw, y), top, low, X: O.X, Y: O.Y, pw: O.pw, ph: O.ph,
    /** Qovoqlarning uch nuqtadagi kirishi (undip uchun) va undan qiymatga o'tish. */
    dips: { top: ends(top, true), low: ends(low, false) }, shut: (a) => clamp((a - droop) / (1 - droop), 0, 1), raise: (a) => clamp((a - 0.3 * sq) / 0.85, 0, 1),
    /** Qorachiq shu joyga borishi uchun nigoh: [yonga, tepaga] */
    gaze: (x, y) => { const m = gz(0, 0); return [go(x, m.X, gz(-1, 0).X, gz(1, 0).X), go(y, m.Y, gz(0, -1).Y, gz(0, 1).Y)]; },
    /** Yuz pikselidan ko'zning o'z joyiga: [u, y, x] */
    from: (x, y) => { const p = x - cx - s * E.mx; const q = y - cy - E.my; const a = cx + p * c + q * n; return [(s * (a - cx)) / hw, cy - p * n + q * c, a]; },
  };
}

/** Skinning o'z og'zi, piksel uslubida: gapda pastga ochiladi, tabassumda burchaklari ko'tariladi, xafada tushadi. */
function ownMouth(g, C, m, smile) {
  const S = C.sk; if (!S.mouthOn) smile = 0; // skinda og'iz yo'q: hissiyotni ko'z aytadi, og'iz faqat gapda ochiladi
  const f = C.f; const k = Math.abs(smile); const top = S.mouthY + (S.mouthOn ? 0.5 : 0.22); const bot = S.mouthY - (S.mouthOn ? 0.5 : 0.22);
  if (!S.mouthOn) { const on = Math.min(1, 6 * Math.max(m, k)); g.poly(rect(-1, S.mouthY - 0.22 * on, 1, S.mouthY + 0.22 * on), 4, f, S.mouth); }
  if (k > 0.03) for (const s of [-1, 1]) g.poly(smile > 0 ? rect(s < 0 ? -2 : 1, top - 0.2 * k, s < 0 ? -1 : 2, top + 0.6 * k) : rect(s < 0 ? -2 : 1, bot - 0.6 * k, s < 0 ? -1 : 2, bot + 0.2 * k), 4, f, S.mouth);
  if (m > 0.03) g.poly(rect(-1, top - Math.min(1.5, top - 0.1) * m, 1, top), 4, f + 0.02, S.inner);
}

/** Tanlangan og'izning tabassumi yoki xafaligi: burchaklari ko'tariladi yoki tushadi. */
function feelMouth(g, C, m, feel) {
  const base = C.mouth === 'kulgi' || C.mouth === 'tish' ? 0.45 : 0; const smile = clamp(feel + base * (1 - Math.abs(feel)), -1, 1);
  const f = C.f; const H = C.mouthH; const hw = C.mouthW * (1.2 + 0.35 * Math.max(0, smile));
  const N = 12; const open = m * H; const cy = C.mouthY - 0.12 * smile * H + 0.25 * open * (smile > 0 ? smile * 0.6 : 0);
  const mid = (u) => cy + smile * 0.62 * H * (u * u - 0.35); const X = (u) => u * hw; const round = (u) => Math.sqrt(Math.max(0, 1 - u * u));
  const thick = C.mouth === 'lab' ? 0.3 : 0.16;
  if (open < 0.07) {
    const th = (u) => (C.mouth === 'lab' ? 0.24 : 0.11) * H ** 0.5 * (0.55 + 0.45 * round(u));
    for (let i = 0; i < N; i++) { const a = -1 + (2 * i) / N; const b = -1 + (2 * (i + 1)) / N; g.poly([[X(a), mid(a) - th(a)], [X(b), mid(b) - th(b)], [X(b), mid(b) + th(b)], [X(a), mid(a) + th(a)]], 4, f + 0.02, C.mouth === 'lab' ? C.lip : C.line); }
    return;
  }
  const U = (u) => mid(u) + (0.12 + 0.25 * (1 - Math.abs(smile))) * open * round(u); const L = (u) => mid(u) - (0.1 + 1.25 * open) * round(u);
  const band = (hi, lw, k, z0, z1, rgb) => { for (let i = 0; i < N; i++) { const a = k * (-1 + (2 * i) / N); const b = k * (-1 + (2 * (i + 1)) / N); if (hi(a) - lw(a) + hi(b) - lw(b) > 0.01) g.poly([[X(a), lw(a)], [X(b), lw(b)], [X(b), Math.max(lw(b), hi(b))], [X(a), Math.max(lw(a), hi(a))]], z0, z1, rgb); } };
  const e = 1 + thick / hw; const tall = U(0) - L(0);
  for (let i = 0; i < N; i++) { const a = -1 + (2 * i) / N; const b = -1 + (2 * (i + 1)) / N; g.poly([[X(a * e), L(a) - thick], [X(b * e), L(b) - thick], [X(b * e), U(b) + thick], [X(a * e), U(a) + thick]], 4, f, C.lip); }
  band(U, L, 1, f, f + 0.05, C.inner);
  if (tall > 0.35) band((u) => Math.min(U(u), L(u) + 0.36 * (U(u) - L(u)) * round(u / 0.8)), L, 0.78, f + 0.05, f + 0.08, TONGUE);
  if (C.teeth && tall > 0.4) band(U, (u) => U(u) - Math.min(0.3 * H, 0.26 * (U(u) - L(u))), 0.92, f + 0.05, f + 0.13, TOOTH);
  if (C.mouth === 'tish' && tall > 0.2) for (const s of [-1, 1]) { const x = X(s * 0.55); const y = U(s * 0.55); g.poly([[x - 0.2 * C.mouthW, y], [x + 0.2 * C.mouthW, y], [x, y - 0.6 * H]], f + 0.05, f + 0.16, TOOTH); }
}

function mouth(g, C, m) {
  const W = C.mouthW; const H = C.mouthH; const f = C.f; const cy = C.mouthY;
  const teeth = (shape, y) => { if (C.teeth) g.poly(clip(shape, y, 1), f + 0.05, f + 0.13, TOOTH); };
  if (C.mouth === 'multik') {
    if (m < 0.06) { g.poly(ellipse(0, cy, 1.15 * W, 0.12 * H, 16), 4, f, C.line); return; }
    const rx = (1.15 - 0.28 * m) * W; const ry = (0.14 + 0.72 * m) * H; const y = cy - 0.35 * m * H;
    g.poly(ellipse(0, y, rx + 0.14, ry + 0.14), 4, f, C.lip);
    const s = ellipse(0, y, rx, ry);
    g.poly(s, f, f + 0.05, C.inner);
    g.poly(ellipse(0, y - 0.5 * ry, 0.52 * rx, 0.36 * ry, 14), f + 0.05, f + 0.09, TONGUE);
    if (ry > 0.3) teeth(s, y + 0.52 * ry);
  } else if (C.mouth === 'kulgi' || C.mouth === 'tish') {
    const fang = C.mouth === 'tish';
    const hw = 1.45 * W; const top = cy + 0.3 * H;
    if (m < 0.06) {
      const N = 10; const c = (i) => { const x = -hw + (2 * hw * i) / N; const k = x / hw; return [x, top - 0.55 * H * (1 - k * k)]; };
      for (let i = 0; i < N; i++) { const a = c(i); const b = c(i + 1); g.poly([[a[0], a[1] - 0.09], [b[0], b[1] - 0.09], [b[0], b[1] + 0.09], [a[0], a[1] + 0.09]], 4, f, C.line); }
    } else {
      const h = (0.55 + 1.15 * m) * H;
      g.poly(bowl(0, top + 0.12, hw + 0.16, h + 0.26), 4, f, C.lip);
      const s = bowl(0, top, hw, h);
      g.poly(s, f, f + 0.05, C.inner);
      g.poly(ellipse(0, top - 0.74 * h, 0.42 * hw, 0.2 * h, 14), f + 0.05, f + 0.09, TONGUE);
      if (!fang) teeth(s, top - 0.28 * h);
    }
    if (fang) {
      for (const s of [-1, 1]) {
        const x = s * 0.56 * hw; const y = m < 0.06 ? top - 0.3 * H : top; const l = (0.55 + 0.35 * m) * H;
        g.poly([[x - 0.2 * W, y], [x + 0.2 * W, y], [x, y - l]], f, f + 0.16, TOOTH);
      }
    }
  } else if (C.mouth === 'piksel') {
    const top = cy + 0.25 * H; const h = (0.3 + 1.5 * m) * H; const hw = 1.0 * W;
    const s = rect(-hw, top - h, hw, top);
    g.poly(s, 4, f, m > 0.2 ? C.inner : C.line);
    if (m > 0.2) { if (C.teeth) g.poly(rect(-hw, top - 0.3 * H, hw, top), f, f + 0.08, TOOTH); g.poly(rect(-0.5 * hw, top - h, 0.5 * hw, top - h + 0.3 * H * m), f, f + 0.06, TONGUE); }
  } else if (C.mouth === 'lab') {
    const y = cy - 0.25 * m * H;
    g.poly(ellipse(0, y, 1.3 * W, (0.42 + 0.68 * m) * H), 4, f, C.lip);
    const s = ellipse(0, y, 1.0 * W, (0.06 + 0.74 * m) * H);
    g.poly(s, f, f + 0.05, C.inner);
    if (m > 0.25) teeth(s, y + 0.4 * m * H);
  } else if (C.mouth === 'lab3d') { // to'rt bo'lakli bo'rtgan lab, pastkisi tushadi
    const hw = 1.25 * W; const top = cy + 0.42 * H; const low = cy - 0.02 - 1.25 * m * H; const t = 0.38 * H;
    g.poly(rect(-hw, low - t, hw, top), 4, f, C.inner);
    if (C.teeth && m > 0.12) g.poly(rect(-hw + 0.1, cy + 0.04 - Math.min(0.32, 0.6 * m) * H, hw - 0.1, cy + 0.04), f, f + 0.22, TOOTH);
    g.poly(rect(-hw, cy + 0.02, hw, top), 4, f + 0.5, C.lip);
    g.poly(rect(-hw + 0.12, low - t, hw - 0.12, low), 4, f + 0.55, C.lip);
    if (m > 0.05) for (const s of [-1, 1]) g.poly(rect(s * hw - 0.14, low - 0.1, s * hw + 0.14, cy + 0.1), 4, f + 0.4, C.lip);
  } else { // jag3d: teri rangidagi pastki jag' tushadi, ikki qator tish
    const hw = 1.7 * W; const top = cy + 0.2 * H; const low = top - 0.12 - 1.2 * m * H;
    g.poly(rect(-hw, low - 0.05, hw, top + 0.1), 4, f, C.inner);
    if (C.teeth) {
      const tl = Math.min(0.3 * H, (top - low) * 0.45);
      for (let i = 0; i < 6; i++) {
        const x0 = -hw + 0.12 + (i * (2 * hw - 0.24)) / 6 + 0.03; const x1 = -hw + 0.12 + ((i + 1) * (2 * hw - 0.24)) / 6 - 0.03;
        g.poly(rect(x0, top - tl, x1, top), f, f + 0.3, TOOTH);
        g.poly(rect(x0, low, x1, low + tl), f, f + 0.42, TOOTH);
      }
    }
    g.poly(rect(-hw - 0.12, low - 0.85 * H, hw + 0.12, low), 4, f + 0.6, C.skin);
    g.poly(rect(-hw - 0.12, top, hw + 0.12, top + 0.28 * H), 4, f + 0.45, C.skin);
  }
}

/** Skin rasmi hali o'qilmagan bo'lsa (Steve yuzi). readSkin shularni haqiqiy skindan topadi. */
export const FACE_AUTO = { skin: '#b4846d', hat: false, eyeY: 3.5, eyeH: 1, eyes: [[[0xffffff, 0x523d89]], [[0xffffff, 0x523d89]]], above: [-1, -1], k: 1, mouthY: 1.5, mouthOn: false, mouth: '#83493c', inner: '#3a1a1a', brow: '#2f200d' };

/** Sozlamani to'ldirib, chegaradan chiqqan qiymatlarni to'g'rilaydi. */
export function resolveLook(look, auto = FACE_AUTO) {
  const D = FACE_DEFAULT; const L = look || { eyes: 'skin', mouth: 'skin', skin: auto.skin, depth: auto.hat ? 0.6 : 0.15, browColor: auto.brow };
  const n = (k, a, b) => clamp(Number.isFinite(L[k]) ? L[k] : D[k], a, b);
  const c = (k) => hex(L[k], hex(D[k], 0));
  const b = (k) => (typeof L[k] === 'boolean' ? L[k] : D[k]);
  const depth = n('depth', 0.05, 2);
  const skin = c('skin');
  // yopiq og'iz chizig'i: qoramtir skinda lab rangida (qora ustida qora ko'rinmaydi)
  const dark = 0.3 * ((skin >> 16) & 255) + 0.59 * ((skin >> 8) & 255) + 0.11 * (skin & 255) < 70;
  return {
    eyes: L.eyes in EYES ? L.eyes : D.eyes, mouth: L.mouth in MOUTHS ? L.mouth : D.mouth,
    eyeW: n('eyeW', 0.3, 2.5), eyeH: n('eyeH', 0.3, 2.5), eyeGap: n('eyeGap', 0.5, 3.5), eyeY: n('eyeY', 1, 7),
    iris: c('iris'), white: c('white'), pupil: c('pupil'), glow: b('glow'),
    brow: b('brow'), browColor: c('browColor'), browTilt: n('browTilt', -1, 1),
    mouthW: n('mouthW', 0.3, 2.5), mouthH: n('mouthH', 0.3, 2.5), mouthY: n('mouthY', 0, 5), lip: c('lip'), inner: c('inner'), teeth: b('teeth'),
    depth, f: 4 + depth, hideEyes: b('hideEyes'), hideMouth: b('hideMouth'), skin, line: dark ? c('lip') : c('inner'),
    sk: { eyeY: auto.eyeY, eyeH: auto.eyeH, eyes: auto.eyes, above: auto.above || [-1, -1], k: auto.k || 1, mouthY: auto.mouthY, mouthOn: auto.mouthOn, mouth: hex(auto.mouth, 0), inner: hex(auto.inner, 0) },
  };
}

const EACH = ['eye', 'mx', 'my', 'sz', 'sh', 'rt', 'tl', 'tc', 'up', 'lt', 'lc', 'px', 'py', 'pp'];
/** Yuz shakliga ta'sir qiladigan hamma qiymatlar (bosh burilishidan tashqari). */
export const LOOK_KEYS = [...EACH.flatMap((k) => [`${k}L`, `${k}R`]), 'mouth', 'smile', 'wide', 'squint', 'lookX', 'lookY'];
/** Yuzda chizilgan narsa bormi: tanlangan ko'z/og'iz yoki qimirlayotgan ko'z va og'iz. */
export const moving = (f) => !!f && LOOK_KEYS.some((k) => Math.abs(f[k] || 0) > 0.02);

/**
 * Yuz bo'laklari ro'yxati: har biri { v: 4 uch (piksel), n: normal, c: rang, glow }.
 * look — tanlangan yuz yoki null (skinning o'zi), face — emotion.js → FACE_KEYS qiymatlari, auto — skindan o'qilgani (readSkin).
 * "skin" turi skinning o'z piksellari bilan, faqat qimirlaganda chiziladi.
 */
export function buildFace(look, face, auto) {
  const C = resolveLook(look, auto); const g = new Geo(); const F = face || {}; const n = (k, a = 0) => clamp(F[k] || 0, a, 1);
  const m = n('mouth'); const smile = n('smile', -1);
  const cover = Math.max(4.02, C.f - 0.05); const own = C.eyes === 'skin';
  g.flat = true; // ustki qatlam 9/8 marta katta; ko'z ustida qosh yoki soch bo'lsa, u ochiq qoladi. Ko'z o'z joyidan surilsa, skindagisi doim yopiladi
  if (!own) for (const s of [-1, 1]) {
    const e = s < 0 ? 'R' : 'L'; if (!C.hideEyes && !['mx', 'my', 'sz', 'sh', 'rt'].some((k) => Math.abs(F[k + e] || 0) > 0.05)) continue;
    const S = C.sk; const x = s < 0 ? -3.45 : 0.55; const top = (C.eyes === 'kino' || C.eyes === 'piksel') && S.above[s < 0 ? 0 : 1] >= 0 ? 4 + (S.eyeY - 4) * S.k + 0.5 * S.eyeH * S.k + 0.02 : Math.max(5.2, S.eyeY + 0.5 * S.eyeH + 0.2);
    g.poly(rect(x, Math.min(2.8, S.eyeY - 0.5 * S.eyeH - 0.2), x + 2.9, top), 4, cover, C.skin);
  }
  g.flat = false;
  if (!own || LOOK_KEYS.some((k) => k !== 'mouth' && k !== 'smile' && Math.abs(F[k] || 0) > 0.02)) for (const s of [-1, 1]) {
    if (own) { g.flat = true; const S = C.sk; const k = S.k; const y = 4 + (S.eyeY - 4) * k; const h = 0.5 * S.eyeH * k + 0.02; g.poly(rect(s * 2 * k - k - 0.02, y - h, s * 2 * k + k + 0.02, y + h), 4, C.f - 0.03, C.skin); g.flat = false; } // skindagi ko'z o'rni
    drawEye(g, C, s, eyeState(F, s));
  }
  if (C.brow) for (const s of [-1, 1]) { // faqat odam o'zi tanlagan qosh, qimirlamaydi
    const y = Math.min(7.3, (own ? C.sk.eyeY + 0.5 * C.sk.eyeH + 0.75 : C.eyeY + 1.75 * C.eyeH)); const tl = 0.55 * C.browTilt; const w = own ? 1 : C.eyeW; const gap = own ? 2 : C.eyeGap; const a = s * (gap - 1.1 * w); const b = s * (gap + 1.15 * w);
    g.poly([[a, y - tl], [b, y + tl], [b, y + tl + 0.34], [a, y - tl + 0.46]], 4, C.f + 0.35, C.browColor);
  }
  if (C.mouth === 'skin') { if (m > 0.03 || Math.abs(smile) > 0.03) ownMouth(g, C, m, smile); return g.quads; }
  if (C.hideMouth) { g.flat = true; g.poly(rect(-2.35, 0.55, 2.35, 3.1), 4, cover, C.skin); g.flat = false; }
  if (C.mouth === 'yoq') return g.quads; // og'izsiz: skindagisi yopiladi, yangisi chizilmaydi
  if (Math.abs(smile) > 0.02 && C.mouth !== 'lab3d' && C.mouth !== 'jag3d') feelMouth(g, C, m, smile); else mouth(g, C, m);
  return g.quads;
}

/** Yuzni 2D canvasga chizadi (tanlash tugmalari va kichik ko'rinish uchun). px — bir piksel necha ekran nuqtasi. */
export function paintFace(g, look, face, ox, oy, px, auto) {
  const quads = buildFace(look, face, auto).filter((q) => q.n[2] > 0.02)
    .map((q) => ({ q, z: Math.max(q.v[2], q.v[5], q.v[8], q.v[11]) })).sort((a, b) => a.z - b.z);
  for (const { q } of quads) {
    const k = q.glow ? 1 : 0.62 + 0.38 * q.n[2];
    const ch = (sh) => Math.round(((q.c >> sh) & 255) * k);
    g.fillStyle = g.strokeStyle = `rgb(${ch(16)},${ch(8)},${ch(0)})`;
    g.lineWidth = 0.6;
    g.beginPath();
    for (let i = 0; i < 4; i++) g[i ? 'lineTo' : 'moveTo'](ox + q.v[i * 3] * px, oy - q.v[i * 3 + 1] * px);
    g.closePath(); g.fill(); g.stroke();
  }
}

/**
 * Skin rasmidan: yuz terisi rangi va ustki qatlam (shlyapa) yuzni yopadimi.
 * Yana ko'z va og'iz jonlanishi uchun: ularning qatori va piksel ranglari (FACE_AUTO shaklida). Modda: FaceGeo.Auto.
 */
export function readSkin(img) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  const k = 64 / img.width; g.drawImage(img, 0, 0, 64, img.height * k);
  const d = g.getImageData(0, 0, 64, 32).data;
  const at = (x, y) => { const i = (y * 64 + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  // yuzda ko'rinadigan rang: ustki qatlam bo'lsa — u, bo'lmasa — asosiy
  const seen = (x, y) => { const o = at(40 + x, 8 + y); return o[3] > 127 ? o : at(8 + x, 8 + y); };
  let hat = false;
  for (let y = 2; y < 8; y++) for (let x = 0; x < 8; x++) if (at(40 + x, 8 + y)[3] > 127) hat = true;
  // yonoq va peshona atrofidagi eng ko'p uchragan rang — teri
  const count = new Map();
  for (const [x, y] of [[0, 5], [1, 5], [2, 5], [5, 5], [6, 5], [7, 5], [1, 6], [6, 6], [2, 3], [5, 3], [3, 4], [4, 4], [3, 5], [4, 5]]) {
    const p = seen(x, y); const key = `${p[0] >> 4},${p[1] >> 4},${p[2] >> 4}`;
    const e = count.get(key) || { n: 0, p }; e.n++; count.set(key, e);
  }
  const lum = (p) => 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2];
  const toHex = (p) => `#${[0, 1, 2].map((i) => Math.round(p[i]).toString(16).padStart(2, '0')).join('')}`;
  const far = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  let best = [...count.values()].sort((a, b) => b.n - a.n)[0].p;
  // soqolli yoki niqobli skin: yuzda ko'p uchragan rang teri emas — kaftning rangiga o'xshashi olinadi
  const hand = at(45, 31);
  if (hand[3] > 127 && far(hand, best) > 110) {
    let n = 0; let near = 60; let pick = null;
    for (let y = 2; y < 8; y++) for (let x = 0; x < 8; x++) { const p = seen(x, y); const f = far(p, hand); if (f < 60) n++; if (f < near) { near = f; pick = p; } }
    if (n > 2) best = pick;
  }
  // ko'z qatori: teridan eng ko'p farq qiladigan, chap-o'ngi bir xil qator (odatda 4-qator)
  let row = 4; let top = -1;
  for (let y = 2; y < 6; y++) {
    const [a, b, c, e] = [1, 2, 5, 6].map((x) => seen(x, y));
    const score = far(a, best) + far(b, best) + far(c, best) + far(e, best) - 0.5 * (far(a, e) + far(b, c)) + far(a, b) + far(e, c) + (y === 4 ? 60 : y === 3 ? 30 : 0);
    if (score > top) { top = score; row = y; }
  }
  // qora qosh yoki soch ko'zga o'xshab qolmasin: qator bir xil rangda, pastida esa oqi va qorachig'i bor qator tursa — ko'z o'sha
  const eyeish = (y) => { const [a, b, c, e] = [1, 2, 5, 6].map((x) => seen(x, y)); return [a, b, c, e].every((p) => far(p, best) > 60) && far(a, b) > 100 && far(e, c) > 100 && lum(a) > lum(b) && lum(e) > lum(c); };
  if (far(seen(1, row), seen(2, row)) < 60 && far(seen(6, row), seen(5, row)) < 60) for (const y of [row + 1, row + 2]) if (y < 7 && eyeish(y)) { row = y; break; }
  // ikki qatorli ko'z: yonidagi qator bir xil, yoki cheti (oqi) bir xil va ichki pikseli ham teridan farqli
  const same = (y) => (y > 1 && y < 7 && eyeish(y) && eyeish(row)) || y > 1 && y < 6 && ([1, 2, 5, 6].reduce((n, x) => n + far(seen(x, y), seen(x, row)), 0) < 120
    || ([1, 6].every((x) => far(seen(x, y), seen(x, row)) < 40 && far(seen(x, y), best) > 60) && [2, 5].every((x) => far(seen(x, y), best) > 60)));
  const low = same(row + 1); const high = !low && same(row - 1); const eyeH = low || high ? 2 : 1; const from = high ? row - 1 : row;
  const num = (p) => (p[0] << 16) | (p[1] << 8) | p[2]; const eyes = [[], []];
  for (let y = from; y < from + eyeH; y++) { eyes[0].push([num(seen(1, y)), num(seen(2, y))]); eyes[1].push([num(seen(6, y)), num(seen(5, y))]); }
  const above = [1, 6].map((x) => { const p = seen(x, from - 1); return far(p, best) > 70 ? num(p) : -1; }); // ko'z ustida soch bo'lsa, qovoq shu rangda tushadi
  const k2 = at(41, 8 + row)[3] > 127 ? 1.125 : 1; // ko'z ustki qatlamda chizilgan bo'lsa, u 9/8 marta katta
  // og'iz: ko'zdan pastda o'rtadagi ikki piksel teridan farq qilsa — skinda og'iz chizilgan
  let my = 6; let mouthOn = false; let gap = 60;
  for (const y of [6, 5, 7]) { const a = seen(3, y); const b = seen(4, y); if (y >= from + eyeH && far(a, b) < 40 && far(a, best) > gap) { my = y; mouthOn = true; gap = far(a, best) + 30; } }
  const dark = lum(best) < 60; const skin = num(best); const line = mouthOn ? num(seen(3, my)) : dark ? mixRgb(skin, 0xffffff, 0.3) : mixRgb(skin, 0x5a1f1f, 0.55);
  const css = (c) => `#${c.toString(16).padStart(6, '0')}`; const hair = seen(3, 0);
  return {
    skin: toHex(best), hat,
    eyeY: 8 - from - eyeH / 2, eyeH, eyes, above, k: k2, mouthY: 7.5 - my, mouthOn, mouth: css(line), inner: css(dark ? 0x7a2630 : mixRgb(line, 0x1c0a0c, 0.75)),
    brow: toHex(far(hair, best) < 60 ? best.map((v) => v * 0.4) : hair),
  };
}
