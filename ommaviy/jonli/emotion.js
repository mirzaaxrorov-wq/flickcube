// Yuz ifodalari (emotsiyalar): data/emotions.json (manbasi tools/emotions.mjs) dan shu lahzadagi yuz qiymatlari.
// Modda aynan shu hisob: mod/.../scene/Emotions.java — birga o'zgartiring.
import * as THREE from 'three';
import DATA from './data/emotions.js';

export const EMOTIONS = DATA.list;
/** Avvalgi (bezakli) ifoda nomi → hozirgi o'n bittadan mosi. */
export const nowEmotion = (id) => EMOTIONS[id]?.old || id;
/** Yuzning hamma son qiymatlari (0 — xotirjam): faqat ko'z va og'iz, yana bosh va ko'krak burilishi. emo — jonlanadigan ifoda. */
export const FACE_KEYS = DATA.keys;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (p) => { const x = clamp(p, 0, 1); return x * x * (3 - 2 * x); };
export const RANGE = Object.fromEntries(FACE_KEYS.map((k) => [k, /^h[xyz]$|^cx$|^rt/.test(k) ? [-60, 60] : /^m[xy][LR]$/.test(k) ? [-3, 3] : /^s[zh][LR]$/.test(k) ? [-0.9, 2]
  : /^(smile|look|tl|tc|lt|lc|px|py|pp)/.test(k) ? [-1, 1] : [0, 1]]));
const TAU = 2 * Math.PI;

/** Tebranish qiymati (−1..1 yoki 0..1), t — soniya. */
function wave(kind, f, ph, t) {
  const a = TAU * (f * t + ph);
  switch (kind) {
    case 0: return Math.sin(a);
    case 1: return 0.5 - 0.5 * Math.cos(a);
    case 2: return (Math.sin(a) + 0.6 * Math.sin(1.7 * a + 1.3) + 0.4 * Math.sin(2.9 * a + 2.1)) / 2;
    case 3: { // tasodifiy joylarga tez sakrab turish
      const x = f * t + ph; const i = Math.floor(x); const p = smooth((x - i) / 0.2);
      return jump(i - 1) + (jump(i) - jump(i - 1)) * p;
    }
    case 4: { const s = Math.sin(a); return s > 0 ? Math.pow(s, 0.6) : 0; }
    default: { const x = f * (t - ph); return x > 0 && x < 1 ? Math.sin(Math.PI * x) : 0; }
  }
}
function jump(i) { const x = Math.sin(i * 12.9898 + 4.137) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; }

export const plainFace = (f) => !f || FACE_KEYS.every((k) => !f[k]);
/** Faqat nol bo'lmagan qiymatlar (saqlash uchun); hammasi nol bo'lsa — null. */
export function cleanFace(f) {
  if (plainFace(f)) return null;
  const out = { eyeL: 0, eyeR: 0, mouth: 0 };
  for (const k of FACE_KEYS) if (f[k]) out[k] = Math.round(f[k] * 1000) / 1000;
  if (f.emo && f.emoK) out.emo = f.emo; else delete out.emoK;
  return out;
}

/** Ikki yuz orasidagi holat. Ifodasi boshqa bo'lsa: birinchisi so'nib, ikkinchisi paydo bo'ladi. */
export function mixFace(a, b, p) {
  if (!a && !b) return null;
  a ||= {}; b ||= {};
  const out = {};
  for (const k of FACE_KEYS) out[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * p;
  const x = a.emo || null; const y = b.emo || null;
  if (x === y) { if (x) out.emo = x; else out.emoK = 0; } else {
    const first = y == null || (x != null && p < 0.5);
    out.emo = first ? x : y;
    if (x != null && y != null) out.emoK = first ? (a.emoK || 0) * (1 - 2 * p) : (b.emoK || 0) * (2 * p - 1);
  }
  if (a.t || b.t) out.t = b.t || a.t;
  return out;
}

/** Ifodaning kalitga yoziladigan qiymatlari: bosh burilishi yozilmaydi — boshni odam o'zi buradi. */
export function emotionFace(id, k = 1) {
  const D = EMOTIONS[id]; const out = { eyeL: 0, eyeR: 0, mouth: 0 };
  if (!D) return out;
  for (const [key, v] of Object.entries(D.f)) if (!/^h[xyz]$|^cx$/.test(key)) out[key] = clamp(v * k, ...RANGE[key]);
  out.emo = id; out.emoK = Math.min(1, k);
  return out;
}

const bound = (f) => { for (const k of FACE_KEYS) f[k] = clamp(f[k] || 0, ...RANGE[k]); return f; };

/** Kalitdagi ifoda ijroda jonlanadi: kulganda og'iz qimirlaydi, qo'rqqanda titraydi. quiet — og'iz gap bilan band. */
export function alive(face, t, quiet = false) {
  const D = face?.emo && face.emoK > 0 ? EMOTIONS[face.emo] : null;
  if (!face) return face;
  const out = { ...face, t };
  if (!D) return out;
  for (const [key, kind, amp, f, ph] of D.life) if (!(quiet && key === 'mouth')) out[key] = (out[key] || 0) + amp * wave(kind, f, ph, t) * face.emoK;
  return bound(out);
}

export const FADE = 0.3;
/** O'zi yasalgan yuz animatsiyasi ("yuz" bloki) shuncha vaqtda paydo bo'ladi. */
const attackOf = (type) => (type === 'yuz' ? 0.2 : EMOTIONS[type].attack);
/**
 * Shu lahzada qahramon yuzidagi ifoda bloklari: [{ id, w, k, t }] — ketma-ket kelganda biri ikkinchisiga silliq o'tadi,
 * ustma-ust tushsa — keyin boshlangani ustun. since(a, b) — a..b orasida o'tgan vaqt (sekinlashuv hisobga olinadi).
 */
export function emotionsAt(track, actorId, t, since = (a, b) => b - a) {
  const out = []; const mine = (track?.clips || []).filter((c) => c.params?.actorId === actorId && (EMOTIONS[c.type] || c.type === 'yuz'));
  for (const c of mine) {
    let end = c.start + c.dur; let att = 0;
    for (const o of mine) if (o !== c && o.start > c.start && o.start < end + 1e-6) { end = o.start; att = attackOf(o.type); } // keyingisi qancha tez kelsa, bu ham shuncha tez ketadi
    const fade = att || FADE;
    if (t < c.start || t >= end + fade) continue;
    const on = smooth((t - c.start) / attackOf(c.type)); const off = 1 - smooth((t - end) / fade);
    out.push({ id: c.type, w: Math.min(on, off), k: c.params.k ?? 1, t: since(c.start, t), ...(c.type === 'yuz' ? { animId: c.params.animId, speed: c.params.speed || 1 } : {}) });
  }
  return out;
}

/** Harakatdagi yuzga (ko'z yumish, og'iz) ifodalarni qo'shadi. say — ovozli gap: 0 va undan katta bo'lsa, og'iz ovozga ergashadi. */
export function applyEmotions(base, list, say = -1, clock = 0) {
  const f = {}; for (const k of FACE_KEYS) f[k] = base?.[k] || 0;
  if (base?.emo) f.emo = base.emo;
  f.t = clock;
  let total = 0; let best = null; let mouth = 0;
  for (const e of list) {
    const D = e.f ? { f: Object.fromEntries(FACE_KEYS.filter((k) => k !== 'emoK').map((k) => [k, e.f[k] || 0])), life: [] } : EMOTIONS[e.id]; const w = e.w * e.k;
    if (w <= 0 || !D) continue; // e.f — yasalgan yuzning shu lahzadagi qiymatlari (animation.js → faceAt)
    total += e.w; if (!best || e.w > best.w) best = e;
    const v = { ...D.f };
    for (const [key, kind, amp, fr, ph] of D.life) if (!(say >= 0 && key === 'mouth')) v[key] = (v[key] || 0) + amp * wave(kind, fr, ph, e.t);
    for (const key in v) {
      const x = v[key] * w;
      if (key === 'eyeL' || key === 'eyeR') f[key] = 1 - (1 - f[key]) * (1 - clamp(x, 0, 1));
      else if (key === 'mouth') mouth += x;
      else f[key] = e.f ? f[key] * (1 - Math.min(1, e.w)) + x : f[key] + x; // yasalgan yuz harakatdagi yuzning o'rnini oladi
    }
  }
  if (!best) return bound(f);
  f.mouth = say >= 0 ? Math.max(f.mouth, 0.25 * mouth) : f.mouth * (1 - Math.min(1, total)) + mouth;
  f.t = best.t;
  return bound(f);
}

const _q = new THREE.Quaternion(); const _e = new THREE.Euler(); const R = Math.PI / 180;
/** Ifodadagi bosh va ko'krak burilishi pozaning ustiga qo'shiladi. */
export function emotionBones(rig, f) {
  if (!f) return;
  if (f.hx || f.hy || f.hz) rig.bones.head.quaternion.multiply(_q.setFromEuler(_e.set((f.hx || 0) * R, (f.hy || 0) * R, (f.hz || 0) * R, 'XYZ')));
  if (f.cx) rig.bones.chest.quaternion.multiply(_q.setFromEuler(_e.set(f.cx * R, 0, 0, 'XYZ')));
}
