// Professional harakatlar (data/moves.json, manbasi tools/moves.mjs): kalit pozalar orasidagi egri chiziqlardan
// shu lahzadagi poza. Modda aynan shu hisob: mod/.../scene/Moves.java — birga o'zgartiring.
import { mixFace } from './emotion.js';
import * as THREE from 'three';
import MOVES from './data/moves.js';

export { MOVES };
const PX = 1 / 16;

/** Kanal qiymati: [t, qiymatlar…, og'ishlar…] ketma-ketligidan (Hermite) yoki o'zgarmas qiymat. */
function at(c, w, t, out) {
  if (c.length === w) { for (let k = 0; k < w; k++) out[k] = c[k]; return out; }
  const s = 1 + 2 * w; const n = c.length / s;
  let i = 0;
  while (i < n - 2 && t >= c[(i + 1) * s]) i++;
  const a = i * s; const b = a + s;
  const h = c[b] - c[a]; const p = Math.min(1, Math.max(0, (t - c[a]) / h));
  const p2 = p * p; const p3 = p2 * p;
  const h0 = 2 * p3 - 3 * p2 + 1; const h1 = p3 - 2 * p2 + p; const h2 = -2 * p3 + 3 * p2; const h3 = p3 - p2;
  for (let k = 0; k < w; k++) out[k] = h0 * c[a + 1 + k] + h1 * h * c[a + 1 + w + k] + h2 * c[b + 1 + k] + h3 * h * c[b + 1 + w + k];
  return out;
}

/**
 * Blok ichidagi vaqtdan harakatning o'z vaqti. tau — blok boshidan (0…len), local — davriy harakatlar uchun.
 * Qisqa blokda harakat tezlashadi; uzunida hold oralig'i takrorlanadi, hold bo'lmasa — sekinlashadi.
 */
export function moveTime(M, tau, len, local) {
  if (M.loop) return ((local % M.d) + M.d) % M.d;
  if (!M.hold || len <= M.d) return Math.min(M.d, (tau * M.d) / Math.max(1e-6, len));
  const [a, b] = M.hold;
  if (tau <= a) return tau;
  if (tau >= len - (M.d - b)) return Math.min(M.d, M.d - (len - tau));
  const total = b - a + len - M.d; const n = Math.max(1, Math.round(total / (b - a)));
  return a + ((((tau - a) * n * (b - a)) / total) % (b - a));
}

/** Kamon ipi tortilganmi (harakatdagi draw oralig'i). */
export const isDrawn = (st) => { const M = MOVES[st.anim]; if (!M?.draw) return false; const m = moveTime(M, st.tau, st.len, st.local); return m >= M.draw[0] && m < M.draw[1]; };

/** Harakat davomida bosib o'tilgan yo'l (blok): davriylarda tezlik × vaqt, boshqalarda go = [masofa, boshi, oxiri]. */
export function moveDist(M, tau, len, local) {
  if (M.speed) return M.speed * local;
  if (!M.go) return 0;
  const p = Math.min(1, Math.max(0, (moveTime(M, tau, len, local) - M.go[1]) / (M.go[2] - M.go[1])));
  return M.go[0] * (M.go[3] ? p * (2 - p) : p * p * (3 - 2 * p)); // go[3] — yurib kelgan tezligi bilan boshlanadi
}

/** Kamera qaraydigan balandlik (blok, oyoq ostidan). */
export function eyeAt(M, tau, len, local) {
  const k = M.eye; if (!k) return 1.5;
  const m = moveTime(M, tau, len, local);
  if (m <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (m <= k[i][0]) { const p = (m - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * p * p * (3 - 2 * p); }
  return k.at(-1)[1];
}

// Suyaklar: ota, otaga nisbatan joyi (rig.js bilan bir xil) va qutisi [x0,y0,z0,x1,y1,z1] — eng past nuqtani topish uchun
const B = {
  root: [null, 0, 0, 0], torso: ['root', 0, 12, 0, [-4, 0, -2, 4, 6, 2]], chest: ['torso', 0, 6, 0, [-4, 0, -2, 4, 6, 2]], head: ['chest', 0, 6, 0, [-4, 0, -4, 4, 8, 4]],
  armR: ['chest', -6, 4, 0, [-2, -4, -2, 2, 2, 2]], foreR: ['armR', 0, -4, 0, [-2, -6, -2, 2, 0, 2]], armL: ['chest', 6, 4, 0, [-2, -4, -2, 2, 2, 2]], foreL: ['armL', 0, -4, 0, [-2, -6, -2, 2, 0, 2]],
  legR: ['root', -2, 12, 0, [-2, -6, -2, 2, 0, 2]], shinR: ['legR', 0, -6, 0, [-2, -6, -2, 2, 0, 2]], legL: ['root', 2, 12, 0, [-2, -6, -2, 2, 0, 2]], shinL: ['legL', 0, -6, 0, [-2, -6, -2, 2, 0, 2]],
};
const NAMES = Object.keys(B);
const W = Object.fromEntries(NAMES.map((n) => [n, { q: new THREE.Quaternion(), p: new THREE.Vector3() }]));
const v = new THREE.Vector3(); const e = new THREE.Euler(); const x = [0, 0, 0, 0];

/** Suyaklar joyi; pivot — bel (0,12,0): butun gavda shu nuqta atrofida aylanadi. */
function solve(q) {
  for (const n of NAMES) {
    const [parent, px, py, pz] = B[n]; const w = W[n];
    if (!parent) { w.q.copy(q.root); w.p.set(0, 12, 0).sub(v.set(0, 12, 0).applyQuaternion(w.q)); continue; }
    const o = W[parent];
    w.p.set(px, py, pz).applyQuaternion(o.q).add(o.p); w.q.copy(o.q).multiply(q[n]);
  }
}
function lowest() {
  let y = Infinity;
  for (const n of NAMES) {
    const b = B[n][4]; if (!b) continue;
    for (let i = 0; i < 8; i++) y = Math.min(y, v.set(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]).applyQuaternion(W[n].q).y + W[n].p.y);
  }
  return y;
}
const foot = (n) => { v.set(0, -6, 0).applyQuaternion(W[n].q).add(W[n].p); return [v.x, v.z]; };

const Q = Object.fromEntries(NAMES.map((n) => [n, new THREE.Quaternion()]));
function bones(M, m) {
  at(M.ch.root || [0, 0, 0], 3, m, x); Q.root.setFromEuler(e.set(x[0], x[1], x[2], 'XYZ'));
  for (const n of NAMES) if (n !== 'root') { const c = M.ch[n]; if (c) { at(c, 4, m, x); Q[n].set(x[0], x[1], x[2], x[3]).normalize(); } else Q[n].identity(); }
}

/** @returns {{pos, q, face: {eyes, mouth}, item: [qR, qL]}} — pos blokda */
export function movePose(M, tau, len, local) {
  const m = moveTime(M, tau, len, local);
  if (M.plant && !M.ref) { // boshlanishdagi oyoqlar joyi — keyin ham shu yerda tursin
    bones(M, 0); solve(Q);
    const r = foot('shinR'); const l = foot('shinL'); const cx = (r[0] + l[0]) / 2; const cz = (r[1] + l[1]) / 2;
    M.ref = [r[0] - cx, r[1] - cz, l[0] - cx, l[1] - cz];
  }
  bones(M, m);
  if (!M.loop) Q.chest.multiply(W.root.q.setFromEuler(e.set(0.018 * Math.sin(local * 1.7), 0, 0, 'XYZ'))); // nafas
  solve(Q);
  const g = at(M.ch.ground || [1], 1, m, x)[0];
  let px = W.root.p.x; let py = W.root.p.y - g * lowest(); let pz = W.root.p.z;
  if (M.plant) {
    const w = at(M.ch.foot || [0.5], 1, m, x)[0]; const r = foot('shinR'); const l = foot('shinL');
    px += w * (M.ref[0] - r[0]) + (1 - w) * (M.ref[2] - l[0]); pz += w * (M.ref[1] - r[1]) + (1 - w) * (M.ref[3] - l[1]);
  }
  at(M.ch.pos || [0, 0, 0], 3, m, x);
  const pos = [(px + x[0]) * PX, (py + x[1]) * PX, (pz + x[2]) * PX];
  const q = {}; for (const n of NAMES) q[n] = Q[n].toArray();
  const item = ['itemR', 'itemL'].map((n) => { const c = M.ch[n]; if (!c) return null; at(c, 4, m, x); return new THREE.Quaternion(x[0], x[1], x[2], x[3]).normalize().toArray(); });
  return { pos, q, face: { eyes: at(M.ch.eyes || [0], 1, m, x)[0], mouth: at(M.ch.mouth || [0], 1, m, x)[0] }, item };
}

const _a = new THREE.Quaternion(); const _b = new THREE.Quaternion();
/** Ikki poza orasidagi o'tish (harakatdan harakatga silliq o'tish uchun). */
export function mixPose(a, b, k) {
  if (k >= 1) return b;
  const q = {};
  for (const n of NAMES) q[n] = _a.fromArray(a.q[n] || [0, 0, 0, 1]).slerp(_b.fromArray(b.q[n] || [0, 0, 0, 1]), k).toArray();
  const l = (p, r) => (p || 0) + ((r || 0) - (p || 0)) * k;
  const it = (i) => { const p = a.item?.[i]; const r = b.item?.[i]; return p || r ? _a.fromArray(p || [0, 0, 0, 1]).slerp(_b.fromArray(r || [0, 0, 0, 1]), k).toArray() : null; };
  let p = null; if (a.p || b.p) { p = {}; for (const n of NAMES) { const u = a.p?.[n]; const w = b.p?.[n]; if (u || w) p[n] = [0, 1, 2].map((i) => l(u?.[i], w?.[i])); } } // qo'lda surilgan a'zolar
  return { q, ...(p ? { p } : {}), pos: [0, 1, 2].map((i) => l(a.pos?.[i], b.pos?.[i])), face: mixFace(a.face, b.face, k), item: [it(0), it(1)] };
}

/** Yotgan gavda (yiqilish/yotish): butun poza orqaga ag'dariladi. lie: 0 — tik, 1 — chalqancha. */
export function layDown(pose, lie) {
  if (lie <= 0) return pose;
  _a.setFromEuler(e.set(-Math.PI / 2 * lie, 0, 0, 'XYZ'));
  v.set(...(pose.pos || [0, 0, 0])).applyQuaternion(_a);
  return { ...pose, pos: [v.x, v.y + 0.25 * lie, v.z], q: { ...pose.q, root: _b.fromArray(pose.q.root || [0, 0, 0, 1]).premultiply(_a).toArray() } };
}
