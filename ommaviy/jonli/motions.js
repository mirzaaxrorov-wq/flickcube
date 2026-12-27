// Tayyor harakatlar (yurish, yugurish, sakrash...) — Mine-imator uslubidagi bukilishlar bilan:
// tirsak, tizza va bel bukiladi, tana muvozanati va og'irlik ko'chishi bor.
// Modda aynan shu hisob: mod/.../play/Motions.java — o'zgartirsangiz ikkalasini ham o'zgartiring.
//
// Burchaklar radian, Euler XYZ (three.js va JOML rotationXYZ bilan bir xil).
// Belgilar: qo'l/son x<0 — oldinga; bilak x<0 — oldinga bukiladi; boldir x>0 — orqaga bukiladi;
// ko'krak x>0 — oldinga egiladi; bosh x>0 — pastga qaraydi; o'ng qo'l z<0 — tashqariga, chap qo'l z>0 — tashqariga.
import * as THREE from 'three';
import { BONES } from './rig.js';
import { MOVES, movePose, layDown, mixPose } from './moves.js';

const PX = 1 / 16;
const smooth = (p) => p * p * (3 - 2 * p);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Kalitlar orasida silliq o'tish: keys = [[t, {bone: [x,y,z]}], ...] (t 0..1 o'sib boradi). */
function keyed(p, keys) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (p <= keys[i][0]) {
      const [ta, A] = keys[i - 1];
      const [tb, B] = keys[i];
      const k = smooth((p - ta) / (tb - ta));
      const out = {};
      for (const n of new Set([...Object.keys(A), ...Object.keys(B)])) {
        const a = A[n] || [0, 0, 0]; const b = B[n] || [0, 0, 0];
        out[n] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      }
      return out;
    }
  }
  return keys[keys.length - 1][1];
}

/** Son va boldir burchagidan oyoq qancha qisqargani (piksel). */
function legDrop(thigh, shin) {
  return 12 - (6 * Math.cos(thigh) + 6 * Math.cos(thigh + shin));
}

// ---------- Harakatlar ----------

const GUARD = {
  chest: [0.1, 0.15, 0], head: [-0.08, -0.12, 0],
  armR: [-0.95, 0, -0.25], foreR: [-1.85, 0, 0],
  armL: [-1.05, 0, 0.25], foreL: [-1.9, 0, 0],
  legR: [0.18, 0, -0.06], shinR: [0.32, 0, 0],
  legL: [-0.28, 0, 0.06], shinL: [0.3, 0, 0],
};

const JUMP_KEYS = [
  [0, { foreR: [-0.15, 0, 0], foreL: [-0.15, 0, 0] }],
  [0.22, { chest: [0.42, 0, 0], torso: [0.12, 0, 0], head: [-0.3, 0, 0], armR: [0.75, 0, -0.1], foreR: [-0.35, 0, 0], armL: [0.75, 0, 0.1], foreL: [-0.35, 0, 0], legR: [-0.85, 0, 0], shinR: [1.45, 0, 0], legL: [-0.85, 0, 0], shinL: [1.45, 0, 0] }],
  [0.36, { chest: [-0.12, 0, 0], head: [-0.15, 0, 0], armR: [-2.7, 0, -0.15], foreR: [-0.2, 0, 0], armL: [-2.7, 0, 0.15], foreL: [-0.2, 0, 0], legR: [0.12, 0, 0], shinR: [0.08, 0, 0], legL: [0.12, 0, 0], shinL: [0.08, 0, 0] }],
  [0.58, { chest: [0.18, 0, 0], armR: [-1.35, 0, -0.35], foreR: [-0.9, 0, 0], armL: [-1.35, 0, 0.35], foreL: [-0.9, 0, 0], legR: [-1.0, 0, 0], shinR: [1.55, 0, 0], legL: [-0.75, 0, 0], shinL: [1.35, 0, 0] }],
  [0.84, { chest: [0.45, 0, 0], torso: [0.1, 0, 0], head: [-0.3, 0, 0], armR: [-0.6, 0, -0.45], foreR: [-0.6, 0, 0], armL: [-0.6, 0, 0.45], foreL: [-0.6, 0, 0], legR: [-0.8, 0, 0], shinR: [1.35, 0, 0], legL: [-0.8, 0, 0], shinL: [1.35, 0, 0] }],
  [1, { foreR: [-0.15, 0, 0], foreL: [-0.15, 0, 0] }],
];

const PUNCH_KEYS = [
  [0, GUARD],
  [0.3, { ...GUARD, chest: [0.12, -0.35, 0], torso: [0, -0.08, 0], armR: [-0.7, 0, -0.35], foreR: [-2.1, 0, 0] }],
  [0.52, { ...GUARD, chest: [0.18, 0.5, 0], torso: [0.04, 0.12, 0], head: [-0.05, -0.4, 0], armR: [-1.62, 0.1, 0.05], foreR: [-0.06, 0, 0], legR: [0.3, 0, -0.06], shinR: [0.1, 0, 0], legL: [-0.42, 0, 0.06], shinL: [0.45, 0, 0] }],
  [0.68, { ...GUARD, chest: [0.16, 0.42, 0], torso: [0.04, 0.1, 0], head: [-0.05, -0.35, 0], armR: [-1.55, 0.1, 0], foreR: [-0.15, 0, 0] }],
  [1, GUARD],
];

const FALL_SWAY = (k) => ({
  head: [-0.45 * k, 0, 0.1 * k],
  chest: [-0.25 * k, 0, 0],
  armR: [-0.6 * k, 0, -1.3 * k], foreR: [-0.9 * k, 0, 0],
  armL: [-0.5 * k, 0, 1.3 * k], foreL: [-0.9 * k, 0, 0],
  legR: [-0.35 * k, 0, 0], shinR: [0.75 * k, 0, 0],
  legL: [-0.15 * k, 0, 0], shinL: [0.5 * k, 0, 0],
});

const LYING = {
  head: [0.1, 0.15, 0],
  armR: [0, 0, -0.32], foreR: [-0.35, 0, 0],
  armL: [0, 0, 0.28], foreL: [-0.25, 0, 0],
  legR: [-0.12, 0, -0.08], shinR: [0.28, 0, 0],
  legL: [0, 0, 0.1], shinL: [0.08, 0, 0],
};

function idle(L) {
  const b = Math.sin(L * 1.6);
  return {
    chest: [0.025 * b, 0, 0],
    head: [0.03 * b - 0.03, 0.16 * Math.sin(L * 0.7), 0.03 * Math.sin(L * 0.45)],
    armR: [0.04 * b, 0, -0.07 - 0.02 * b], foreR: [-0.2 - 0.03 * b, 0, 0],
    armL: [-0.04 * b, 0, 0.07 + 0.02 * b], foreL: [-0.2 + 0.03 * b, 0, 0],
    legR: [0.02, 0, -0.05], shinR: [0.06, 0, 0],
    legL: [-0.02, 0, 0.05], shinL: [0.06, 0, 0],
  };
}

function walk(L) {
  const ph = L * 7.5;
  const s = Math.sin(ph); const c = Math.cos(ph);
  return {
    torso: [0.04, -0.07 * s, 0],
    chest: [0.03, 0.14 * s, 0.03 * c],
    head: [0.02, -0.08 * s, 0],
    armR: [-0.55 * s, 0, -0.07], foreR: [-0.3 - 0.35 * Math.max(0, -s), 0, 0],
    armL: [0.55 * s, 0, 0.07], foreL: [-0.3 - 0.35 * Math.max(0, s), 0, 0],
    legR: [0.55 * s, 0, -0.02], shinR: [0.08 + 0.8 * Math.max(0, -c), 0, 0],
    legL: [-0.55 * s, 0, 0.02], shinL: [0.08 + 0.8 * Math.max(0, c), 0, 0],
    _bob: 0.028 * Math.abs(c),
  };
}

function run(L) {
  const ph = L * 11;
  const s = Math.sin(ph); const c = Math.cos(ph);
  return {
    torso: [0.1, -0.1 * s, 0],
    chest: [0.26, 0.2 * s, 0],
    head: [-0.3, -0.12 * s, 0],
    armR: [-0.95 * s, 0, -0.12], foreR: [-1.45, 0, 0],
    armL: [0.95 * s, 0, 0.12], foreL: [-1.45, 0, 0],
    legR: [0.95 * s, 0, 0], shinR: [0.25 + 1.45 * Math.max(0, -c), 0, 0],
    legL: [-0.95 * s, 0, 0], shinL: [0.25 + 1.45 * Math.max(0, c), 0, 0],
    _bob: 0.07 * Math.abs(c),
  };
}

function wave(L) {
  const s = Math.sin(L * 9);
  return {
    chest: [0, 0.06, -0.06],
    head: [-0.05, 0.12, 0.12 + 0.05 * Math.sin(L * 4.5)],
    armR: [-0.25, 0, -2.35], foreR: [-0.15, 0, 0.55 * s],
    armL: [0, 0, 0.08], foreL: [-0.2, 0, 0],
    legR: [0, 0, -0.05], shinR: [0.05, 0, 0],
    legL: [0, 0, 0.05], shinL: [0.05, 0, 0],
  };
}

function sneak(L) {
  const s = Math.sin(L * 3.2);
  return {
    torso: [0.18, 0, 0],
    chest: [0.42, 0.05 * s, 0],
    head: [-0.5, 0.1 * Math.sin(L * 1.3), 0],
    armR: [-0.35 - 0.12 * s, 0, -0.12], foreR: [-0.75, 0, 0],
    armL: [-0.35 + 0.12 * s, 0, 0.12], foreL: [-0.75, 0, 0],
    legR: [-0.62 + 0.15 * s, 0, -0.05], shinR: [1.1 - 0.1 * s, 0, 0],
    legL: [-0.62 - 0.15 * s, 0, 0.05], shinL: [1.1 + 0.1 * s, 0, 0],
  };
}

function dance(L) {
  const ph = L * 6;
  const s = Math.sin(ph); const c = Math.cos(ph);
  const beat = Math.abs(Math.sin(L * 12));
  return {
    torso: [0.05, -0.15 * s, 0],
    chest: [0.08, 0.42 * s, 0.06 * c],
    head: [-0.05 + 0.08 * beat, 0.22 * s, 0.15 * s],
    armR: [-0.35, 0, -0.35 - 1.95 * Math.abs(s)], foreR: [-1.25 * Math.abs(s) - 0.2, 0, 0],
    armL: [-0.35, 0, 0.35 + 1.95 * Math.abs(c)], foreL: [-1.25 * Math.abs(c) - 0.2, 0, 0],
    legR: [-0.38 * beat + 0.12 * s, 0, -0.08], shinR: [0.78 * beat, 0, 0],
    legL: [-0.38 * beat - 0.12 * s, 0, 0.08], shinL: [0.78 * beat, 0, 0],
  };
}

function scared(L) {
  const t = Math.sin(L * 70);
  return {
    torso: [-0.05, 0, 0],
    chest: [-0.2, 0, 0.02 * t],
    head: [0.28, 0.05 * t, 0],
    armR: [-1.75, 0, 0.32], foreR: [-1.45, 0, 0],
    armL: [-1.75, 0, -0.32], foreL: [-1.45, 0, 0],
    legR: [-0.22, 0, -0.1], shinR: [0.42, 0, 0],
    legL: [-0.22, 0, 0.1], shinL: [0.42, 0, 0],
    _x: 0.03 * t,
  };
}

/** Boshlovchi: tik turib gapiradi, goh u, goh bu qo'li bilan ishora qiladi. */
function news(L) {
  const g = Math.max(0, Math.sin(L * 0.9)); const h = Math.max(0, -Math.sin(L * 0.9));
  const b = Math.sin(L * 5.2);
  return {
    chest: [0.03, 0.08 * Math.sin(L * 0.9), 0],
    head: [0.03 * b - 0.02, 0.1 * Math.sin(L * 0.6), 0.03 * Math.sin(L * 1.7)],
    armR: [-0.5 - 0.35 * g, 0, 0.12 - 0.42 * g], foreR: [-1.35 + 0.35 * g + 0.16 * g * b, 0, 0],
    armL: [-0.5 - 0.35 * h, 0, -0.12 + 0.42 * h], foreL: [-1.35 + 0.35 * h + 0.16 * h * b, 0, 0],
    legR: [0, 0, -0.05], shinR: [0.04, 0, 0],
    legL: [0, 0, 0.05], shinL: [0.04, 0, 0],
  };
}

/** Yozilgan rol (takes.js): turish, yurish, yugurish, cho'kkalash, sakrash va qo'l harakatlari og'irligi bilan qo'shiladi. */
function acted(S, L) {
  const s = Math.sin(S.ph); const c = Math.cos(S.ph); const l = (a, b, k) => a + (b - a) * k; const A = {};
  const still = idle(L); still.head = [0, 0, 0]; const go = walk(S.ph / 7.5); const fast = run(S.ph / 11);
  const low = {
    torso: [0.18, 0, 0], chest: [0.42, 0.05 * s * S.mv, 0], head: [-0.5, 0, 0],
    armR: [-0.35 - 0.3 * s * S.mv, 0, -0.12], foreR: [-0.75, 0, 0], armL: [-0.35 + 0.3 * s * S.mv, 0, 0.12], foreL: [-0.75, 0, 0],
    legR: [-0.62 + 0.5 * s * S.mv, 0, -0.05], shinR: [1.1 + 0.4 * Math.max(0, -c) * S.mv, 0, 0], legL: [-0.62 - 0.5 * s * S.mv, 0, 0.05], shinL: [1.1 + 0.4 * Math.max(0, c) * S.mv, 0, 0],
  };
  const f = clamp01(-S.vy / 9); const air = {
    torso: [0.05, 0, 0], chest: [0.12, 0, 0], head: [-0.12, 0, 0],
    armR: [-0.5 - 0.5 * f, 0, -0.35 - 0.7 * f], foreR: [-0.7, 0, 0], armL: [-0.5 - 0.5 * f, 0, 0.35 + 0.7 * f], foreL: [-0.7, 0, 0],
    legR: [-0.7, 0, -0.04], shinR: [1.05, 0, 0], legL: [0.12, 0, 0.04], shinL: [0.6, 0, 0],
  };
  const sit = {
    torso: [0, 0, 0], chest: [0.06, 0, 0], head: [-0.04, 0, 0],
    armR: [-0.55, 0, -0.05], foreR: [-0.6, 0, 0], armL: [-0.55, 0, 0.05], foreL: [-0.6, 0, 0],
    legR: [-1.42, 0.12, 0], shinR: [1.2, 0, 0], legL: [-1.42, -0.12, 0], shinL: [1.2, 0, 0],
  };
  const pull = S.use > 0.01 ? S.bow / S.use : 0; const Z = [0, 0, 0];
  for (const n of ['torso', 'chest', 'head', 'armR', 'foreR', 'armL', 'foreL', 'legR', 'shinR', 'legL', 'shinL']) {
    A[n] = [0, 1, 2].map((i) => l(l(l(l((still[n] || Z)[i], l((go[n] || Z)[i], (fast[n] || Z)[i], S.rn), S.mv), low[n][i], S.sn), air[n][i], 0.85 * S.air), sit[n][i], S.sit));
  }
  const arm = (n, v, k) => { A[n] = A[n].map((a, i) => l(a, v[i], k)); };
  if (S.use > 0.01) { arm('armR', [l(-1.05, -1.5, pull), l(-0.35, -0.15, pull), 0], S.use); arm('foreR', [l(-1.45, -0.05, pull), 0, 0], S.use); if (pull) { arm('armL', [-1.45, 0.6, 0], S.use * pull); arm('foreL', [-0.75, 0, 0], S.use * pull); } }
  if (S.sw >= 0) { const r = Math.sqrt(S.sw); const q = Math.sin(Math.PI * r); A.chest[1] += 0.22 * Math.sin(2 * Math.PI * r); A.armR[0] -= 1.45 * q; A.armR[1] -= 0.25 * q; A.foreR[0] = l(A.foreR[0], -0.3, q); }
  A._bob = l(0, l(go._bob, fast._bob, S.rn), S.mv) * (1 - S.air) * (1 - S.sit) * (1 - S.sn);
  return A;
}

/** Gapirayotgan og'iz: bo'g'inlar va gap orasidagi qisqa pauzalar. */
function talk(L) {
  if (Math.sin(L * 1.3) < -0.88) return 0;
  return clamp01(0.3 + 0.45 * Math.sin(L * 17) + 0.35 * Math.sin(L * 11.3 + 1));
}

function look(L, p) {
  const k = Math.sin(Math.PI * p);
  const a = idle(L);
  a.head = [a.head[0], a.head[1] + 0.35 * k, 0];
  a.chest = [0.02, 0.12 * k, 0];
  return a;
}

/** Yotganlik darajasi: 0 — tik, 1 — chalqancha yotgan. */
export const lieOf = (anim, p, lying) => (anim === 'fall' ? smooth(p) : anim === 'getup' ? 1 - smooth(p) : lying && !MOVES[anim] ? 1 : 0);

/** Ko'z yumib-ochish (har ~3.7 s), har qahramonga o'z vaqti. 0 — ochiq, 1 — yumuq. */
export function autoBlink(L, seed = 0) {
  const t = (L + seed * 1.37) % 3.7;
  return t < 0 ? 0 : t < 0.14 ? Math.sin((Math.PI * t) / 0.14) : 0;
}

/**
 * Harakat nomi, mahalliy vaqt (s) va jarayon (0..1) bo'yicha poza. tau/len — moves.js harakatlari uchun blok vaqti.
 * @returns {{q: Object, pos: number[], face: Object}} — rig.setPose() uchun
 */
export function motionPose(anim, L, p, { lying = false, seed = 0, tau = L, len, take = null } = {}) {
  if (anim === 'take' && take && !lying && (take.swm > 0.01 || take.crl > 0.01)) { // suzish va emaklash: tayyor harakatlardan
    const rest = motionPose('take', L, p, { seed, take: { ...take, swm: 0, crl: 0 } }); const w = Math.max(take.swm, take.crl); const M = MOVES[take.swm >= take.crl ? 'suzish' : 'emaklash']; const r = movePose(M, L, 1e6, L);
    return mixPose(rest, { ...r, face: rest.face }, w);
  }
  const M = MOVES[anim];
  if (M) {
    const r = movePose(M, tau, len ?? M.d, L);
    const eye = Math.max(r.face.eyes, autoBlink(L, seed));
    return { pos: r.pos, q: r.q, item: r.item, face: { eyeL: eye, eyeR: eye, mouth: clamp01(r.face.mouth) } };
  }
  let A;
  let ground = 1;
  switch (anim) {
    case 'walk': A = walk(L); break;
    case 'run': A = run(L); break;
    case 'jump': {
      A = keyed(p, JUMP_KEYS);
      // havoda oyoq yerga tortilmaydi
      ground = 1 - clamp01((p - 0.26) / 0.06) * clamp01((0.86 - p) / 0.06);
      break;
    }
    case 'punch': A = keyed(p, PUNCH_KEYS); break;
    case 'wave': A = wave(L); break;
    case 'sneak': A = sneak(L); break;
    case 'fall': A = FALL_SWAY(Math.sin(Math.PI * Math.min(1, p * 1.15))); ground = 0; break;
    case 'getup': A = keyed(p, [[0, LYING], [0.45, { ...FALL_SWAY(0.6), legR: [-1.2, 0, 0], shinR: [1.9, 0, 0], legL: [-1.1, 0, 0], shinL: [1.8, 0, 0] }], [1, idle(L)]]); ground = 0; break;
    case 'dance': A = dance(L); break;
    case 'scared': A = scared(L); break;
    case 'look': A = look(L, p); break;
    case 'news': A = news(L); break;
    case 'take': if (take) { A = acted(take, L); ground = (1 - take.air) * (1 - take.sit); } else A = idle(L); break;
    default: A = idle(L);
  }
  if (lying && anim !== 'fall' && anim !== 'getup') { A = LYING; ground = 0; }

  const q = {};
  const e = new THREE.Euler();
  const quat = new THREE.Quaternion();
  for (const n of BONES) {
    const v = A[n];
    q[n] = v ? quat.setFromEuler(e.set(v[0], v[1], v[2], 'XYZ')).toArray() : [0, 0, 0, 1];
  }
  const legR = A.legR || [0, 0, 0]; const legL = A.legL || [0, 0, 0];
  const shinR = A.shinR || [0, 0, 0]; const shinL = A.shinL || [0, 0, 0];
  const drop = Math.min(legDrop(legR[0], shinR[0]), legDrop(legL[0], shinL[0]));
  const y = -drop * PX * ground + (A._bob || 0);
  const blink = autoBlink(L, seed);
  // yiqilish/yotish: butun tana orqaga ag'dariladi
  return layDown({ pos: [A._x || 0, y, 0], q, face: { eyeL: blink, eyeR: blink, mouth: anim === 'scared' ? 0.6 : anim === 'news' && !lying ? talk(L) : 0 } }, lieOf(anim, p, lying));
}

const LEGS = ['root', 'torso', 'legR', 'shinR', 'legL', 'shinL']; const FREE = new Set(['wave', 'punch', 'look', 'scared']);
/**
 * Yozilgan rol ustiga qo'yilgan imo-ishora: qahramon yurayotgan, sakragan yoki o'tirgan bo'lsa, oyog'i yozuvdagidek qimirlaydi,
 * qo'li va gavdasi esa ishorani bajaradi — sirpanib ketmaydi. Modda: Motions.ride.
 */
export function ride(pose, anim, S, L, seed = 0) {
  const k = clamp01(Math.max(S.mv, S.air, S.sit, S.sn, S.swm, S.crl)); if (k < 0.01 || !(MOVES[anim]?.plant || FREE.has(anim))) return pose;
  const m = mixPose(pose, motionPose('take', L, 0, { seed, take: S }), k); const q = { ...pose.q }; for (const n of LEGS) q[n] = m.q[n]; return { ...pose, q, pos: m.pos };
}
