// Skinlar: foydalanuvchi skin tanlamasa, qahramon — Flickcube'ning o'z qahramoni «Flick» (tools/flick.mjs chizadi, modda ham shu rasm).
// Skin turlari: { type: 'flick', value: 'kok' }, { type: 'file', name, dataUrl }, { type: 'username', value: nik }.
import { FLICK } from './data/flick.js';

export { FLICK };
export const FLICKS = Object.keys(FLICK); // kok, oq, tun, moviy
export const flickName = (id) => `${FLICK[id].title} Flick`;

/** Shu skin Flick bo'lsa — qaysi rangi, bo'lmasa null. Eski sahnalardagi oddiy «Steve» va «Alex» ham endi Flick. */
export function flickOf(skin) {
  if (skin?.type === 'flick') return FLICK[skin.value] ? skin.value : 'kok';
  if (skin?.type === 'file' && skin.dataUrl) return null;
  const v = String(skin?.value || '').trim().toLowerCase(); return v === '' || v === 'steve' ? 'kok' : v === 'alex' ? 'oq' : null;
}

/** 'flick:kok' yoki nik yoki tayyor skin → sahnada saqlanadigan ko'rinish. */
export const skinOf = (v) => (v && typeof v === 'object' ? v : /^flick:/.test(v || '') ? { type: 'flick', value: v.slice(6) } : { type: 'username', value: v || '' });
/** Flick fayl ko'rinishida: rasmning o'zi kerak bo'lgan joylar uchun. */
export const flickFile = (n = 0) => { const id = typeof n === 'string' ? n : FLICKS[n % FLICKS.length]; return { type: 'file', name: flickName(id), dataUrl: FLICK[id].url }; };
/** Rasm manzilidan skin: Flick rasmi bo'lsa — Flick, bo'lmasa fayl. */
export const skinFrom = (url, name = 'Skin') => { const id = FLICKS.find((k) => FLICK[k].url === url); return id ? { type: 'flick', value: id } : { type: 'file', name, dataUrl: url }; };
export const skinTitle = (skin) => { const f = flickOf(skin); return f ? flickName(f) : skin.type === 'file' ? skin.name : `${skin.value} skini`; };

/** Nik skini ilovada ko'rinmaydi (uni o'yin yuklaydi): o'rnida Flick turadi. */
export function skinUrl(actor) {
  if (actor.skin?.type === 'file' && actor.skin.dataUrl) return actor.skin.dataUrl;
  return FLICK[flickOf(actor.skin) || 'kok'].url;
}

// Ro'yxat uchun yuz (8x8 → 28x28)
const faceCache = new Map();
export function faceUrl(actor) {
  const src = skinUrl(actor);
  if (faceCache.has(src)) return faceCache.get(src);
  const out = document.createElement('canvas');
  out.width = 32; out.height = 32;
  const img = new Image();
  const promise = new Promise((resolve) => {
    img.onload = () => {
      const g = out.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(img, 8, 8, 8, 8, 0, 0, 32, 32);
      if (img.height >= 64 || img.height === 32) g.drawImage(img, 40, 8, 8, 8, 0, 0, 32, 32); // shlyapa qatlami
      resolve(out.toDataURL());
    };
    img.onerror = () => resolve(src);
  });
  img.src = src;
  faceCache.set(src, promise);
  return promise;
}
