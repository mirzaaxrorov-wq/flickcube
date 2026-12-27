// Kiyintirish: actor.outfit = { slot: { id, c: [ranglar] } }.
//   Chiziladigan kiyimlar (garments.js) skin ustiga qo'yiladi; 3D buyumlar (data/wear.json) suyaklarga bog'lanadi;
//   zirh o'yinning o'z rasmlari bilan chiqadi. 3D qismi modda aynan shunday: scene/WearGeo.java.
import * as THREE from 'three';
import DATA from './data/wear.js';
import { GARMENTS, UNDER, PARTS, painter } from './garments.js';
import { readSkin } from './face.js';
import { flickOf, skinUrl } from './skin.js';

export const ITEMS3D = DATA.items;
export const ARMOR = { leather: 'Charm', chainmail: 'Zanjirli', iron: 'Temir', golden: 'Oltin', diamond: 'Olmos', netherite: 'Nezerit' };
export const ARMOR_SLOTS = { helmet: 'Dubulg\'a', plate: "Ko'krak zirhi", greaves: 'Zirh shim', boots: 'Zirh etik' };
/** Kiyim turlari: har biridan bittadan kiyiladi. */
export const SLOTS = {
  top: 'Ustki kiyim', bottom: 'Shim', shoes: 'Poyabzal', hair: 'Soch', beard: 'Soqol', hat: 'Bosh kiyim', eyes: "Ko'zoynak", nose: 'Burun', mask: 'Niqob',
  ears: 'Quloq va shox', neck: "Bo'yin", back: 'Orqasida', ...ARMOR_SLOTS,
};
const PAINTED = ['bottom', 'shoes', 'top', 'hair', 'beard'];

/** Tayyor obrazlar. */
export const LOOKS = {
  geymer: ['Geymer', { top: ['hudi', '#16181d', '#39ff88'], bottom: ['sport_shim'], shoes: ['krossovka'], ears: ['naushnik_mik'], hair: ['peshonali'] }],
  blogger: ['Bloger', { top: ['jinsi_kurtka'], bottom: ['jinsi', '#24344f'], shoes: ['kedi'], eyes: ['quyosh'], hair: ['yonga'] }],
  boss: ['Boss', { top: ['kostyum'], bottom: ['klassik'], shoes: ['tufli'], eyes: ['quyosh'], neck: ['zanjir'], hair: ['qisqa', '#1b1512', '#2b2420'] }],
  ozbek: ["O'zbekona", { top: ['chopon'], bottom: ['klassik', '#141518'], shoes: ['etik', '#17181d', '#050506'], hat: ['doppi'], hair: ['qisqa', '#17120e', '#2b2018'] }],
  futbolchi: ['Futbolchi', { top: ['forma'], bottom: ['futbol_shorti'], shoes: ['butsi'], hair: ['anderkat'] }],
  kovboy: ['Kovboy', { top: ['koylak'], bottom: ['jinsi'], shoes: ['etik'], hat: ['kovboy'], beard: ['kalta_soqol'] }],
  oshpaz: ['Oshpaz', { top: ['xalat', '#ffffff', '#ffffff'], bottom: ['klassik', '#3a3f49'], shoes: ['tufli'], hat: ['oshpaz'], beard: ['moylov'] }],
  shifokor: ['Shifokor', { top: ['xalat'], bottom: ['klassik', '#5fa8d8'], shoes: ['krossovka', '#ffffff', '#5fa8d8', '#e9ecf1'], mask: ['niqob'], eyes: ['kozoynak'] }],
  askar: ['Askar', { top: ['harbiy'], bottom: ['harbiy_shim'], shoes: ['etik', '#26241c', '#0f0e0a'], hat: ['kaska', '#5b6b3a', '#3c4527'] }],
  jangchi: ['Viking', { top: ['jangchi'], bottom: ['jinsi', '#4c4034', '#6e4a2a'], shoes: ['qishki_etik'], hat: ['viking'], beard: ['soqol', '#a5541d'], hair: ['uzun', '#a5541d', '#c46a2a'], back: ['qilich_orqa'] }],
  nindzya: ['Nindzya', { top: ['kimono', '#1a1c22', '#b3202c'], bottom: ['qora'], shoes: ['kedi', '#15171c', '#2b2e35'], mask: ['nindzya'], back: ['qilich_orqa'] }],
  superqahramon: ['Superqahramon', { top: ['yengli', '#1d4fd8', '#d42a2f'], bottom: ['qora', '#1d4fd8', '#1d4fd8'], shoes: ['etik', '#d42a2f', '#8a1218'], back: ['plash'], hair: ['yonga', '#17120e', '#2b2018'] }],
  sehrgar: ['Sehrgar', { top: ['palto', '#4a2f8f', '#e9e2f7', '#f4c22b'], bottom: ['qora', '#2a1a55', '#2a1a55'], shoes: ['etik'], hat: ['sehrgar'], beard: ['oq_soqol'] }],
  farishta: ['Farishta', { top: ['kimono', '#ffffff', '#f4c22b'], bottom: ['sport_shim', '#ffffff', '#f4e4b0'], shoes: ['shippak', '#f4c22b'], ears: ['nimb'], back: ['farishta'], hair: ['malla'] }],
  shayton: ['Shayton', { top: ['charm', '#1b1a1d', '#c2182b', '#7a0f1c'], bottom: ['qora'], shoes: ['etik', '#17181d', '#c2182b'], ears: ['shox'], back: ['korshapalak'], hair: ['tikanak', '#17120e', '#3a0a10'] }],
  yangiyil: ['Yangi yil', { top: ['sviter', '#c22a2f', '#ffffff'], bottom: ['klassik', '#8a1218'], shoes: ['etik', '#17181d', '#050506'], hat: ['yangiyil'], beard: ['oq_soqol'], neck: ['sharf', '#2f8a4a', '#ffffff'] }],
  maktab: ["O'quvchi", { top: ['polo', '#ffffff', '#2f7bff'], bottom: ['klassik', '#1c2b52'], shoes: ['kedi'], back: ['ryukzak'], hair: ['peshonali', '#4a2f1b', '#5d3c24'] }],
  dam: ["Dam olish", { top: ['mayka', '#fff2b0', '#ff7a59'], bottom: ['plaj'], shoes: ['shippak'], hat: ['panama'], eyes: ['quyosh'] }],
  masxaraboz: ['Masxaraboz', { top: ['koylak', '#ffcf33', '#e23b6b', '#ffffff'], bottom: ['shorti', '#2f7bff'], shoes: ['krossovka', '#e23b3b', '#ffcf33', '#ffffff'], nose: ['burun'], neck: ['babochka'], hair: ['jingalak', '#ff4f2a', '#ff8a2a'] }],
  olmos: ['Olmos zirhli', { helmet: ['diamond'], plate: ['diamond'], greaves: ['diamond'], boots: ['diamond'] }],
  nezerit: ['Nezerit zirhli', { helmet: ['netherite'], plate: ['netherite'], greaves: ['netherite'], boots: ['netherite'], back: ['plash', '#26242b', '#b3202c'] }],
};
export const outfitOf = (def) => Object.fromEntries(Object.entries(def).map(([slot, [id, ...c]]) => [slot, { id, ...(c.length ? { c } : {}) }]));

export const wearDef = (slot, id) => (ARMOR_SLOTS[slot] ? (ARMOR[id] ? { title: `${ARMOR[id]} — ${ARMOR_SLOTS[slot].toLowerCase()}`, slot, colors: id === 'leather' ? ['#a06540'] : [] } : null) : GARMENTS[id]?.slot === slot ? GARMENTS[id] : DATA.items[id]?.slot === slot ? DATA.items[id] : null);
const colorsOf = (def, it) => def.colors.map((c, i) => it.c?.[i] || c);
export const hasOutfit = (o) => !!o && Object.keys(o).length > 0;
const painted = (o) => !!o && PAINTED.some((s) => o[s]);
/** Niqob og'izni yopadi: gapirganda og'iz niqob ustida chiqmasin. */
export const isMute = (o) => !!(o?.mask && DATA.items[o.mask.id]?.mute);
export function hush(f) { return f && { ...f, mouth: 0, smile: 0 }; }

// ---------- Skin ustiga chizish ----------

const images = new Map();
function image(src) {
  if (!images.has(src)) {
    if (images.size > 60) images.delete(images.keys().next().value);
    images.set(src, new Promise((resolve) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => resolve(null); i.src = src; }));
  }
  return images.get(src);
}

/** Skinni 64×64 ga keltiradi; eski 64×32 skinda chap qo'l-oyoq o'ngidan olinadi (mod: Skins.pixels). */
function square(img) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  if (img) {
    const k = Math.max(1, Math.floor(img.width / 64));
    if (k === 1) g.drawImage(img, 0, 0); else for (let y = 0; y < 64 && y * k < img.height; y++) for (let x = 0; x < 64; x++) g.drawImage(img, x * k, y * k, 1, 1, x, y, 1, 1);
    if (img.height * 2 === img.width) { g.drawImage(c, 0, 16, 16, 16, 16, 48, 16, 16); g.drawImage(c, 40, 16, 16, 16, 32, 48, 16, 16); }
  }
  return [c, g];
}

/** Boshqa skindan olinadigan qismlar: [qism, ustki qatlam, qator boshi, oxiri, tomonlar, qopqoqlar]. */
const TAKE = {
  top: [['body', 0, 12, 'RFLB', 'TD'], ['armR', 0, 11, 'RFLB', 'T'], ['armL', 0, 11, 'RFLB', 'T']],
  bottom: [['legR', 0, 9, 'RFLB', 'T'], ['legL', 0, 9, 'RFLB', 'T']],
  shoes: [['legR', 9, 12, 'RFLB', 'D'], ['legL', 9, 12, 'RFLB', 'D']],
  hair: [['head', 0, 8, 'RLB', 'T'], ['head', 0, 3, 'F', '']],
};
export const canTake = (slot) => !!TAKE[slot];

function takeFrom(H, src, slot) {
  const [c, sg] = square(src); const px = sg.getImageData(0, 0, 64, 64).data; const tone = parseInt(readSkin(c).skin.slice(1), 16);
  const at = (part, over, f) => { const [u, v, w, h, d, ou, ov] = PARTS[part]; const x = over ? ou : u; const y = over ? ov : v; return { R: [x, y + d], F: [x + d, y + d], L: [x + d + w, y + d], B: [x + 2 * d + w, y + d], T: [x + d, y], D: [x + d + w, y] }[f]; };
  const get = (x, y, over) => {
    const o = (y * 64 + x) * 4; if (over && px[o + 3] < 128) return null;
    const far = Math.abs(px[o] - (tone >> 16)) + Math.abs(px[o + 1] - ((tone >> 8) & 255)) + Math.abs(px[o + 2] - (tone & 255));
    if (far < 36) return over ? null : H.flesh(x, y); // teri joyi — o'zining teri rangi qoladi
    return `rgb(${px[o]},${px[o] === 255 && px[o + 2] < 8 ? Math.max(1, px[o + 1]) : px[o + 1]},${px[o + 2]})`;
  };
  for (const [part, a, b, faces, caps] of TAKE[slot]) for (const over of [false, true]) {
    H.wrap(part, over, a, b, (p) => { const [u, v] = at(part, over, p.f); if (slot === 'hair' && p.f === 'F' && !over && get(u + p.x, v + p.y, false)?.startsWith('rgb(255,0,')) return null; return get(u + p.x, v + p.y, over); }, faces);
    for (const f of caps) H.cap(part, over, f, ({ x, y }) => { const [u, v] = at(part, over, f); return get(u + x, v + y, over); });
  }
}

/** Chiziladigan kiyimlarni bitta tuvalga chizadi. base bo'lmasa — faqat kiyimning o'zi (o'yindagi nik skini uchun). */
async function paint(base, outfit, { slim = false, log = null } = {}) {
  const others = {};
  for (const s of PAINTED) if (outfit[s]?.id === 'skin') others[s] = await image(outfit[s].url);
  const [c, g] = square(base);
  const tone = base ? readSkin(c).skin : null;
  const make = (colors, seed) => { const H = painter(g, { slim, tone, colors, log }); H.seed(seed); return H; };
  const draw = (slot) => {
    const it = outfit[slot]; if (!it) return;
    if (it.id === 'skin') { if (others[slot] && TAKE[slot]) { if (slot === 'hair') make([], 1).clear('head'); takeFrom(make([], 1), others[slot], slot); } return; }
    const d = GARMENTS[it.id]; if (d) d.draw(make(colorsOf(d, it), d.seed));
  };
  for (const s of ['bottom', 'shoes', 'top']) if (outfit[s]) { UNDER[s](make([], 1)); if (s !== 'top') draw(s); }
  draw('hair'); draw('top'); draw('beard');
  return c;
}

const done = new Map(); // skin + kiyim → tayyor tuval va uning manzili
const keyOf = (url, outfit) => { let h = 5381; for (let i = 0; i < url.length; i += url.length > 4000 ? 3 : 1) h = ((h << 5) + h + url.charCodeAt(i)) | 0; return `${url.length}.${h}|${JSON.stringify(PAINTED.map((s) => outfit?.[s] && (outfit[s].url ? [outfit[s].url.length, outfit[s].name] : [outfit[s].id, outfit[s].c])))}`; };

/** Kiyim kiydirilgan skin: { canvas, url }. Kiyim chizilmaydigan bo'lsa — skinning o'zi. */
export async function dressed(url, outfit) {
  if (!painted(outfit)) return { url, canvas: null };
  const key = keyOf(url, outfit); let r = done.get(key);
  if (!r) {
    const canvas = await paint(await image(url), outfit);
    r = { canvas, url: canvas.toDataURL('image/png') };
    done.set(key, r); if (done.size > 80) done.delete(done.keys().next().value);
  }
  return r;
}
/** Tayyor bo'lsa — kiyingan skin manzili, bo'lmasa — oddiysi (yuz oynasi uchun). */
export const dressedNow = (actor) => { const u = skinUrl(actor); return (painted(actor.outfit) && done.get(keyOf(u, actor.outfit))?.url) || u; };
/** Qahramon modeli qachon qayta qurilishi kerak. */
export const lookSig = (a) => `${a?.color}|${a?.skin?.type}|${a?.skin?.value || a?.skin?.dataUrl?.length}|${a?.outfit ? keyOf('', a.outfit) + JSON.stringify(Object.entries(a.outfit).filter(([s]) => !PAINTED.includes(s))) : ''}`;

/** Rig'ga skin va kiyimni birga beradi. */
export async function dressRig(rig, url, outfit, color) {
  const r = await dressed(url, outfit);
  await rig.setSkin(r.canvas || r.url, color);
  wear3d(rig, outfit);
  rig.setArmor(outfit && Object.fromEntries(Object.keys(ARMOR_SLOTS).filter((s) => outfit[s]).map((s) => [s, outfit[s]])));
}

/** Mod uchun: fayl skin — kiyimi bilan tayyor rasm; nik skini — kiyimning o'zi (o'yinda haqiqiy skin ustiga qo'yiladi). */
export async function modActor(a) {
  if (!hasOutfit(a.outfit)) return a;
  const outfit = Object.fromEntries(Object.entries(a.outfit).filter(([s]) => !PAINTED.includes(s)));
  const out = { ...a, outfit };
  if (!painted(a.outfit)) return out;
  if ((a.skin?.type === 'file' && a.skin.dataUrl) || flickOf(a.skin)) return { ...out, skin: { ...a.skin, type: 'file', dataUrl: (await dressed(skinUrl(a), a.outfit)).url } };
  const clear = []; const png = (await paint(null, a.outfit, { log: clear })).toDataURL('image/png');
  const slimLog = []; const slim = (await paint(null, a.outfit, { slim: true, log: slimLog })).toDataURL('image/png');
  return { ...out, wear: { png, slim, clear: [...new Map([...clear, ...slimLog].map((r) => [r.join(), r])).values()] } };
}

// ---------- 3D buyumlar ----------

const PX = 1 / 16;
const FACES = [
  [[1, 0, 0], [[1, 1, 1], [1, -1, 1], [1, -1, -1], [1, 1, -1]]], [[-1, 0, 0], [[-1, 1, -1], [-1, -1, -1], [-1, -1, 1], [-1, 1, 1]]],
  [[0, 1, 0], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]]], [[0, -1, 0], [[-1, -1, 1], [-1, -1, -1], [1, -1, -1], [1, -1, 1]]],
  [[0, 0, 1], [[-1, 1, 1], [-1, -1, 1], [1, -1, 1], [1, 1, 1]]], [[0, 0, -1], [[1, 1, -1], [1, -1, -1], [-1, -1, -1], [-1, 1, -1]]],
];
const shade = (hex, m = 1) => [16, 8, 0].reduce((a, s) => a | (Math.min(255, Math.round(((parseInt(hex.slice(1), 16) >> s) & 255) * m)) << s), 0);

/** Guruh bo'laklari: { v: 12 son (piksel), n, c, g }. */
export function wearQuads(group, colors) {
  const out = []; const q = new THREE.Quaternion(); const p = new THREE.Vector3();
  for (const b of group.boxes) {
    if (b.q) q.fromArray(b.q).normalize(); else q.identity();
    const c = b.k ? shade(b.k) : shade(colors[b.i] || '#888888', b.m);
    for (const [n, corners] of FACES) {
      const v = [];
      for (const k of corners) { p.set(k[0] * b.s[0] / 2, k[1] * b.s[1] / 2, k[2] * b.s[2] / 2).applyQuaternion(q); v.push(p.x + b.c[0], p.y + b.c[1], p.z + b.c[2]); }
      p.set(...n).applyQuaternion(q);
      out.push({ v, n: [p.x, p.y, p.z], c, g: !!b.g });
    }
  }
  return out;
}

const MATS = [new THREE.MeshLambertMaterial({ vertexColors: true }), new THREE.MeshBasicMaterial({ vertexColors: true })];
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];

/** Guruhning burilish burchagi (gradus). t — soat, run — 0..1 tezlik. WearGeo.angle bilan bir xil. */
export const wearAngle = (g, t, run) => (g.wave ? g.wave[1] + g.wave[2] * Math.sin(2 * Math.PI * (g.wave[3] * t + g.wave[4])) : 0) + (g.run || 0) * run;

function wear3d(rig, outfit) {
  for (const w of rig.wear || []) { w.mesh.removeFromParent(); w.mesh.geometry.dispose(); }
  rig.wear = [];
  for (const slot of Object.keys(SLOTS)) {
    const def = outfit?.[slot] && DATA.items[outfit[slot].id]; if (!def || def.slot !== slot) continue;
    for (const group of def.groups) {
      const quads = wearQuads(group, colorsOf(def, outfit[slot])).sort((a, b) => a.g - b.g); const pos = []; const nor = []; const col = []; const c = new THREE.Color();
      for (const q of quads) { c.setHex(q.c); for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(q.v[i * 3] * PX, q.v[i * 3 + 1] * PX, q.v[i * 3 + 2] * PX); nor.push(...q.n); col.push(c.r, c.g, c.b); } }
      const geo = new THREE.BufferGeometry();
      for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
      const plain = quads.filter((q) => !q.g).length * 6; geo.addGroup(0, plain, 0); geo.addGroup(plain, quads.length * 6 - plain, 1);
      const mesh = new THREE.Mesh(geo, MATS); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
      mesh.position.set(group.p[0] * PX, group.p[1] * PX, group.p[2] * PX);
      rig.bones[group.bone].add(mesh); rig.wear.push({ mesh, group });
    }
  }
  swing(rig, 0, 0);
}

/** Qanot, plash, quloq kabilar qimirlab turadi. */
export function swing(rig, t, run) {
  for (const { mesh, group } of rig.wear || []) { const i = group.wave ? group.wave[0] : 0; if (group.wave || group.run) mesh.quaternion.setFromAxisAngle(AXES[i], (wearAngle(group, t, run) * Math.PI) / 180); }
}
export const pace = (st) => { const k = (s) => (s.anim === 'take' && s.take ? s.take.mv * (0.35 + 0.65 * s.take.rn) : { walk: 0.35, run: 1 }[s.anim] || 0); return st.prev ? k(st.prev) + (k(st) - k(st.prev)) * st.mix : k(st); };
