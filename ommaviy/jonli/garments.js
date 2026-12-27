// Kiyim va sochlar: 64×64 skin ustiga piksel bilan chiziladi (hammasi shu yerda, kod bilan).
// Har biri: { title, slot, colors, draw(H) }. Birinchi rang — asosiysi; foydalanuvchi hammasini almashtira oladi.

/** Skindagi qismlar: UV boshi, en, bo'y, chuqurlik, ustki qatlam UV. */
export const PARTS = {
  head: [0, 0, 8, 8, 8, 32, 0], body: [16, 16, 8, 12, 4, 16, 32],
  armR: [40, 16, 4, 12, 4, 40, 32], armL: [32, 48, 4, 12, 4, 48, 48], legR: [0, 16, 4, 12, 4, 0, 32], legL: [16, 48, 4, 12, 4, 0, 48],
};
/** Tomonlar: R — qahramonning o'ngi, F — old, L — chapi, B — orqa, T — tepa, D — tag. */
const face = ([u0, v0, , h, d, ou, ov], f, over, w) => {
  const u = over ? ou : u0; const v = over ? ov : v0;
  return { R: [u, v + d, d, h], F: [u + d, v + d, w, h], L: [u + d + w, v + d, d, h], B: [u + 2 * d + w, v + d, w, h], T: [u + d, v, w, d], D: [u + d + w, v, w, d] }[f];
};

const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const noise = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Teri o'rni: o'yin (mod) bu rangni o'sha qahramonning teri rangiga almashtiradi. Yashil doim 0, qizil 255, ko'k 0..7 — ohangi. */
export const BARE = (k) => `rgb(255,0,${k})`;

/** Chizish yordamchisi: bitta 64×64 tuvalga ishlaydi. */
export function painter(g, { slim = false, tone = null, colors = [], log = null } = {}) {
  let seed = 1;
  const wide = (n) => (slim && n.startsWith('arm') ? 3 : PARTS[n][2]);
  const put = (x, y, c) => { g.clearRect(x, y, 1, 1); g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const H = {
    c: colors,
    seed(s) { seed = s; },
    /** Matodek ohang: mayda dog', pastga va yonga qarab to'qroq. k — umumiy yorug'lik. */
    tint(c, k = 1, x = 0, y = 0, rough = 0.07) {
      const m = k * (1 + (noise(x, y, seed) - 0.5) * 2 * rough);
      const [r, gr, b] = rgb(c).map((v) => Math.max(0, Math.min(255, Math.round(v * m))));
      return `rgb(${r},${r === 255 && b < 8 ? Math.max(1, gr) : gr},${b})`; // sof qizil — teri belgisi bilan adashmasin
    },
    /**
     * Qismning y0..y1 qatorlari. fn({ f, x, y, w, i, out, inn }) → rang | [rang, yorug'lik] | null (tegilmaydi).
     * i — aylana bo'ylab raqam, out — qo'l/oyoqning tashqi tomoni.
     */
    wrap(name, over, y0, y1, fn, faces = 'RFLB') {
      const P = PARTS[name]; const w = wide(name); let i = 0; const right = name.endsWith('R');
      for (const f of 'RFLB') {
        const [u, v, fw] = face(P, f, over, w);
        for (let x = 0; x < fw; x++, i++) {
          if (!faces.includes(f)) continue;
          for (let y = y0; y < y1; y++) {
            const r = fn({ f, x, y, w: fw, i, out: f === (right ? 'R' : 'L'), inn: f === (right ? 'L' : 'R') });
            if (!r) continue;
            const [c, k] = Array.isArray(r) ? r : [r, 1];
            put(u + x, v + y, c[0] === '#' ? H.tint(c, k * (f === 'B' ? 0.97 : f === 'F' ? 1.02 : 0.93) * (1 - y * 0.007), u + x, v + y) : c);
          }
        }
      }
    },
    /** Tepa ('T') yoki tag ('D') qopqog'i. */
    cap(name, over, f, fn) {
      const [u, v, fw, fh] = face(PARTS[name], f, over, wide(name));
      for (let x = 0; x < fw; x++) for (let y = 0; y < fh; y++) {
        const r = typeof fn === 'function' ? fn({ x, y, w: fw, h: fh }) : fn; if (!r) continue;
        const [c, k] = Array.isArray(r) ? r : [r, 1];
        put(u + x, v + y, c[0] === '#' ? H.tint(c, k * (f === 'T' ? 1.05 : 0.8), u + x, v + y) : c);
      }
    },
    clear(name, over = true, y0 = 0, y1 = 99) {
      const w = wide(name); const wipe = (...r) => { g.clearRect(...r); if (over) log?.push(r); };
      for (const f of 'RFLBTD') { const [u, v, fw, fh] = face(PARTS[name], f, over, w); if ('TD'.includes(f)) { if (f === 'T' ? y0 === 0 : y1 >= PARTS[name][3]) wipe(u, v, fw, fh); } else wipe(u, v + y0, fw, Math.min(fh, y1) - y0); }
    },
    /** Yalang'och teri (kiyim yopmagan joy). */
    flesh(x, y) {
      const k = Math.floor(noise(x, y, 9) * 5) + 1; if (!tone) return BARE(k);
      const m = 0.91 + k * 0.025; return `rgb(${rgb(tone).map((v) => Math.min(255, Math.round(v * m))).join()})`;
    },
    bare(name, y0, y1, faces = 'RFLB') {
      const at = H.flesh;
      H.wrap(name, false, y0, y1, ({ f, x, y, i }) => at(i + (f === 'B' ? 3 : 0) + x, y), faces);
      if (y0 === 0 && faces === 'RFLB' && name !== 'head') H.cap(name, false, 'T', ({ x, y }) => at(x, y));
      if (y1 >= 12 && faces === 'RFLB') H.cap(name, false, 'D', ({ x, y }) => at(x, y + 5));
    },
    arms: (over, a, b, fn, faces) => { ARMS.forEach((n, s) => H.wrap(n, over, a, b, (p) => (typeof fn === 'function' ? fn({ ...p, s }) : fn), faces)); },
    legs: (over, a, b, fn, faces) => { LEGS.forEach((n, s) => H.wrap(n, over, a, b, (p) => (typeof fn === 'function' ? fn({ ...p, s }) : fn), faces)); },
    body: (over, a, b, fn, faces) => H.wrap('body', over, a, b, fn, faces),
    head: (over, a, b, fn, faces) => H.wrap('head', over, a, b, fn, faces),
    /** Yeng/pochaning tepasi. */
    tops: (names, over, c) => { for (const n of names) H.cap(n, over, 'T', c); },
    noise: (x, y) => noise(x, y, seed),
  };
  return H;
}

const ARMS = ['armR', 'armL']; const LEGS = ['legR', 'legL'];
const fold = (p) => ((p.i * 3 + p.y * 2) % 7 === 0 ? 0.9 : 1); // mayda burmalar
const seam = (y, at) => (y === at ? 0.78 : 1);

/** Oddiy ustki: tana, yeng uzunligi, yoqa ochiqligi. */
function shirt(H, c, sleeve, { neck = 1, cuff = null, hem = null } = {}) {
  H.body(false, 0, 12, (p) => (p.f === 'F' && neck && p.y < neck && p.x > 1 + p.y && p.x < 6 - p.y ? null : [p.y === 11 && hem ? hem : c, fold(p) * seam(p.y, 11)]));
  H.cap('body', false, 'T', c); H.cap('body', false, 'D', [c, 0.8]);
  H.arms(false, 0, sleeve, (p) => [cuff && p.y === sleeve - 1 ? cuff : c, fold(p) * (p.y === sleeve - 1 ? 0.85 : 1)]);
  if (sleeve) H.tops(ARMS, false, c);
}
/** Ochiq old qism: ustki qatlamda, o'rtasi ochiq. gap — ochiq ustunlar (o'rtadan). */
const front = (p, gap) => p.f === 'F' && Math.abs(p.x - 3.5) < gap;

const TOPS = {
  futbolka: ['Futbolka', ['#2f7bff', '#ffffff'], (H) => { const [a, b] = H.c; shirt(H, a, 5); H.body(false, 0, 1, (p) => (p.f === 'F' && (p.x === 1 || p.x === 6) ? [b, 0.95] : p.f === 'F' ? null : [b, 0.95])); }],
  oversayz: ['Keng futbolka', ['#16181d', '#ffffff'], (H) => { const [a, b] = H.c; shirt(H, a, 7); H.body(true, 9, 12, (p) => [a, 0.95 * seam(p.y, 11)]); H.arms(true, 4, 7, (p) => [a, p.y === 6 ? 0.8 : 1]); for (const [x, y] of [[2, 3], [3, 3], [4, 3], [5, 3], [3, 4], [4, 5], [2, 5], [3, 5], [5, 5]]) H.body(false, y, y + 1, (p) => (p.f === 'F' && p.x === x ? b : null)); }],
  polo: ['Polo', ['#1f8a5b', '#ffffff'], (H) => { const [a, b] = H.c; shirt(H, a, 5, { cuff: b }); H.body(true, 0, 1, (p) => (front(p, 1) ? null : b)); H.body(false, 0, 4, (p) => (p.f === 'F' && p.x === 3 ? [a, 0.7] : null)); H.body(false, 1, 2, (p) => (p.f === 'F' && p.x === 4 ? b : null)); H.body(false, 3, 4, (p) => (p.f === 'F' && p.x === 4 ? b : null)); }],
  yengli: ['Uzun yengli', ['#7a3fd0', '#5c2fa0'], (H) => { const [a, b] = H.c; shirt(H, a, 11, { cuff: b }); H.body(false, 0, 1, (p) => (p.f === 'F' ? null : b)); }],
  sviter: ["Yo'l-yo'l sviter", ['#c0392b', '#f3e9d6'], (H) => { const [a, b] = H.c; const c = (p) => [p.y % 4 < 2 ? a : b, (p.x + p.y) % 2 ? 0.94 : 1.03]; H.body(false, 0, 12, c); H.arms(false, 0, 11, c); H.cap('body', false, 'T', a); H.tops(ARMS, false, a); H.body(true, 10, 12, (p) => [a, p.x % 2 ? 0.85 : 1]); H.body(true, 0, 1, (p) => [a, p.x % 2 ? 0.85 : 1]); H.arms(true, 9, 11, (p) => [a, p.x % 2 ? 0.85 : 1]); }],
  hudi: ['Hudi', ['#3a4252', '#ffffff'], (H) => hoodie(H, false)],
  hudi_kiyilgan: ["Hudi (qalpog'i kiyilgan)", ['#2f7bff', '#ffffff'], (H) => hoodie(H, true)],
  kurtka: ['Bomber kurtka', ['#20242d', '#ffffff', '#d23b3b'], (H) => { const [a, b, d] = H.c; shirt(H, b, 11); H.body(true, 0, 12, (p) => (front(p, 1) ? null : p.y >= 11 ? [d, p.x % 2 ? 0.8 : 1] : p.y === 0 ? [d, 0.95] : p.f === 'F' && (p.x === 2 || p.x === 5) ? [a, 0.7] : [a, fold(p)])); H.arms(false, 0, 11, (p) => [a, fold(p)]); H.arms(true, 0, 11, (p) => (p.y >= 10 ? [d, p.x % 2 ? 0.8 : 1] : p.out && (p.x === 1 || p.x === 2) ? [d, 0.95] : [a, fold(p)])); H.tops(ARMS, true, a); }],
  charm: ['Charm kurtka', ['#1b1a1d', '#8b919c', '#d8d8d8'], (H) => { const [a, b, d] = H.c; shirt(H, d, 11); H.arms(false, 0, 11, (p) => [a, fold(p)]); H.body(true, 0, 12, (p) => { if (p.f === 'F') { const z = 3 + (p.y > 5 ? 1 : 0); if (p.y < 3 && (p.x === 2 || p.x === 5)) return [a, 1.7]; if (p.x === z) return b; if (p.y < 6 && p.x > 2 && p.x < 5) return p.y < 5 ? null : [a, 1]; if (p.y === 9 && (p.x === 1 || p.x === 6)) return b; } return [a, fold(p) * (p.y === 11 ? 1.5 : p.x === 0 ? 1.35 : 1)]; }); H.arms(true, 0, 11, (p) => [a, p.y === 10 ? 1.6 : p.y === 4 ? 1.35 : fold(p)]); H.tops(ARMS, true, [a, 1.4]); }],
  jinsi_kurtka: ['Jinsi kurtka', ['#3d6aa3', '#f3f3f3', '#d9a441'], (H) => { const [a, b, d] = H.c; shirt(H, b, 11); H.arms(false, 0, 11, (p) => [a, 1]); H.body(true, 0, 12, (p) => (front(p, 1) ? null : p.f === 'F' && (p.x === 2 || p.x === 5) && p.y % 3 === 1 ? d : [a, p.y === 3 || p.y === 11 || p.x === 0 ? 0.76 : p.f === 'F' && p.y === 4 && p.x !== 2 && p.x !== 5 ? 1.2 : fold(p)])); H.arms(true, 0, 11, (p) => [a, p.y === 10 || p.y === 0 ? 0.76 : fold(p)]); H.tops(ARMS, true, a); }],
  kostyum: ['Kostyum', ['#23262f', '#ffffff', '#b3202c'], (H) => { const [a, b, d] = H.c; H.body(false, 0, 12, (p) => (p.f !== 'F' ? a : p.x === 3 || p.x === 4 ? (p.y < 9 ? [d, p.x === 3 ? 1.1 : 0.9] : b) : b)); H.cap('body', false, 'T', a); H.cap('body', false, 'D', a); H.arms(false, 0, 11, (p) => (p.y === 10 ? b : a)); H.tops(ARMS, false, a); H.body(true, 0, 12, (p) => { if (p.f === 'F') { const open = p.y < 7 ? (7 - p.y) * 0.45 + 0.4 : 0; const o = Math.abs(p.x - 3.5); if (o < open) return null; if (o < open + 1 && p.y < 7) return [a, 1.55]; if (p.y === 8 && p.x === 4) return '#0e0f13'; if (p.y === 3 && p.x === 6) return b; } return [a, fold(p) * (p.y === 11 ? 0.8 : 1)]; }); H.arms(true, 0, 10, (p) => [a, fold(p)]); H.tops(ARMS, true, [a, 1.15]); }],
  koylak: ["Katak ko'ylak", ['#b3322c', '#1c1c22', '#e9e2d0'], (H) => { const [a, b, d] = H.c; const c = (p) => { const v = p.i % 4 === 0; const h = p.y % 4 === 1; return v && h ? [b, 0.7] : v || h ? b : p.i % 4 === 2 || p.y % 4 === 3 ? [a, 0.82] : a; }; shirt(H, d, 0, { neck: 1 }); H.arms(false, 0, 11, c); H.tops(ARMS, false, a); H.body(true, 0, 12, (p) => (front(p, p.y < 3 ? 1 : 0.4) ? null : p.f === 'F' && p.x === 4 && p.y % 3 === 1 ? d : c(p))); H.arms(true, 0, 6, (p) => (p.y === 5 ? [b, 1] : c(p))); H.tops(ARMS, true, a); }],
  forma: ['Futbol formasi', ['#d62839', '#ffffff'], (H) => { const [a, b] = H.c; const c = (p) => [p.i % 4 < 2 ? a : b, fold(p)]; H.body(false, 0, 12, (p) => (p.f === 'F' && p.y === 0 && p.x > 1 && p.x < 6 ? null : p.f === 'F' ? c(p) : [a, fold(p)])); H.cap('body', false, 'T', a); H.arms(false, 0, 5, (p) => [p.y === 4 ? b : a, 1]); H.tops(ARMS, false, a); const n = ['11.111', '.1.1.1', '.1.1.1', '.1.1.1', '.1.111']; n.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '1') H.body(false, 3 + y, 4 + y, (p) => (p.f === 'B' && p.x === x + 1 ? b : null)); })); H.body(false, 2, 3, (p) => (p.f === 'F' && p.x === 6 ? '#ffd23c' : null)); }],
  nimcha: ['Puxovik nimcha', ['#e2611c', '#2b2e35'], (H) => { const [a, b] = H.c; shirt(H, b, 11); H.body(true, 0, 12, (p) => (front(p, 0.6) ? '#c9ced8' : [a, p.y % 3 === 2 ? 0.68 : p.y % 3 === 0 ? 1.1 : 1])); H.cap('body', true, 'T', a); }],
  palto: ['Palto', ['#8a6a47', '#f0ece4', '#4a3524'], (H) => { const [a, b, d] = H.c; shirt(H, b, 0); H.arms(false, 0, 11, a); H.tops(ARMS, false, a); H.body(true, 0, 12, (p) => { const o = Math.abs(p.x - 3.5); if (p.f === 'F' && p.y < 4 && o < (4 - p.y) * 0.45) return null; if (p.f === 'F' && p.y < 5 && o < (4 - p.y) * 0.45 + 1.1) return [a, 1.2]; if (p.y === 8) return p.f === 'F' && p.x === 4 ? '#ffc93c' : d; if (p.f === 'F' && (p.x === 2 || p.x === 5) && (p.y === 6 || p.y === 10)) return d; return [a, fold(p)]; }); H.arms(true, 0, 11, (p) => [p.y === 8 ? d : a, fold(p)]); H.tops(ARMS, true, a); H.legs(true, 0, 6, (p) => (p.f === 'F' && (p.s ? p.x === 0 : p.x === 3) && p.y > 2 ? null : [a, fold(p) * (p.y === 5 ? 0.8 : 0.96)])); }],
  kimono: ['Kimono', ['#f4f1ea', '#15171c'], (H) => { const [a, b] = H.c; H.body(false, 0, 12, (p) => { if (p.y === 8 || p.y === 9) return b; if (p.f === 'F' && p.y < 8) { const e = p.x - 1.4 - (7 - p.y) * 0.55; if (p.y < 3 && p.x > 2 + p.y * 0.5 && p.x < 5 - p.y * 0.5) return null; if (Math.abs(e) < 0.6) return [a, 0.74]; } return [a, fold(p)]; }); H.cap('body', false, 'T', a); H.body(true, 8, 12, (p) => (p.f === 'F' && ((p.x === 3 && p.y < 12) || (p.x === 4 && p.y < 11)) ? b : null)); H.arms(false, 0, 9, (p) => [a, fold(p)]); H.arms(true, 4, 9, (p) => [a, p.y === 8 ? 0.8 : fold(p)]); H.tops(ARMS, false, a); }],
  chopon: ['Atlas chopon', ['#b8203a', '#f2c230', '#1d5fa8'], (H) => { const [a, b, d] = H.c; const ikat = (p) => { const x = p.i % 6; const y = (p.y + (Math.floor(p.i / 6) % 2) * 4) % 8; const o = Math.abs(x - 2.5) + Math.abs(y - 3.5) * 0.8; return o < 1.1 ? '#fff6e0' : o < 2.2 ? b : o < 3.3 ? d : [a, 1]; }; shirt(H, '#f7f3ea', 0); H.arms(false, 0, 11, a); H.tops(ARMS, false, a); H.body(true, 0, 12, (p) => (front(p, p.y < 6 ? 1 : 0.4) ? null : p.f === 'F' && Math.abs(p.x - 3.5) < (p.y < 6 ? 2 : 1.4) ? [b, 0.9] : ikat(p))); H.arms(true, 0, 11, (p) => (p.y === 10 ? [b, 0.9] : ikat(p))); H.tops(ARMS, true, a); H.legs(true, 0, 8, (p) => (p.f === 'F' && (p.s ? p.x === 0 : p.x === 3) ? null : p.y === 7 ? [b, 0.9] : ikat({ ...p, i: p.i + p.s * 3 }))); }],
  xalat: ['Shifokor xalati', ['#f7f9fc', '#5fa8d8'], (H) => { const [a, b] = H.c; shirt(H, b, 0, { neck: 2 }); H.arms(false, 0, 11, a); H.tops(ARMS, false, a); H.body(true, 0, 12, (p) => (front(p, p.y < 5 ? 1 : 0.5) ? null : p.f === 'F' && p.y < 5 && Math.abs(p.x - 3.5) < 2 ? [a, 0.88] : p.f === 'F' && p.y === 8 && p.x !== 2 && p.x !== 5 ? [a, 0.8] : p.f === 'F' && p.x === 6 && p.y === 3 ? '#d42a2a' : a)); H.arms(true, 0, 11, (p) => [a, p.y === 10 ? 0.86 : 1]); H.tops(ARMS, true, a); H.legs(true, 0, 6, (p) => (p.f === 'F' && (p.s ? p.x === 0 : p.x === 3) ? null : [a, p.y === 5 ? 0.86 : 0.98])); }],
  mayka: ['Mayka', ['#f4f4f4', '#2f7bff'], (H) => { const [a, b] = H.c; H.body(false, 0, 12, (p) => (p.f === 'F' && p.y < 3 && p.x > 1 && p.x < 6 ? null : p.f === 'B' && p.y < 2 && p.x > 1 && p.x < 6 ? null : 'RL'.includes(p.f) && p.y < 4 ? null : [p.y === 11 ? b : a, fold(p)])); }],
  harbiy: ['Harbiy kiyim', ['#5b6b3a', '#3c4527', '#8a8455'], (H) => { const c = (p) => camo(H, p); shirt(H, '#6d6a4a', 0); H.body(false, 1, 12, c); H.arms(false, 0, 11, c); H.tops(ARMS, false, H.c[0]); H.body(true, 9, 11, (p) => (p.y === 9 ? '#26241c' : p.f === 'F' && Math.abs(p.x - 3.5) < 1 ? '#a08a4a' : null)); H.body(true, 3, 6, (p) => (p.f === 'F' && p.x !== 3 && p.x !== 4 && p.x > 0 && p.x < 7 ? [H.c[1], p.y === 3 ? 0.8 : 1] : null)); H.arms(true, 2, 4, (p) => (p.out && p.x > 0 && p.x < 3 ? '#c9b458' : null)); }],
  sport: ['Sport kostyumi', ['#1c2b52', '#ffffff'], (H) => { const [a, b] = H.c; shirt(H, a, 11, { cuff: b, neck: 0 }); H.body(true, 0, 1, (p) => [a, 1.25]); H.body(false, 0, 9, (p) => (p.f === 'F' && p.x === 3 ? [b, 0.8] : null)); H.arms(false, 0, 10, (p) => (p.out && (p.x === 0 || p.x === 2) ? b : null)); H.body(false, 5, 7, (p) => (p.f === 'F' && p.x > 0 && p.x < 3 ? [b, 0.95] : null)); }],
  jangchi: ['Jangchi libosi', ['#6e4a2a', '#8e98a8', '#c9a24b'], (H) => { const [a, b, d] = H.c; shirt(H, '#4c4034', 11); H.body(true, 0, 9, (p) => { if (p.f === 'F' || p.f === 'B') { const k = p.f === 'F' ? p.x : 7 - p.x; if (Math.abs(k - 1 - p.y * 0.6) < 0.8) return [d, p.y % 2 ? 0.8 : 1]; } return [a, p.y % 3 === 2 ? 0.74 : 1]; }); H.body(true, 9, 10, (p) => (p.f === 'F' && Math.abs(p.x - 3.5) < 1 ? d : '#2b1d11')); H.legs(true, 0, 4, (p) => [a, p.x % 2 ? 0.75 : 1]); H.arms(true, 0, 3, (p) => [b, p.y === 2 ? 0.7 : p.y === 0 ? 1.2 : 1]); H.tops(ARMS, true, [b, 1.15]); H.arms(true, 7, 11, (p) => [a, p.y === 7 || p.y === 10 ? 0.7 : 1]); }],
};

function hoodie(H, up) {
  const [a, b] = H.c;
  shirt(H, a, 11, { neck: 0 });
  H.body(true, 0, 12, (p) => (p.f === 'F' && p.y >= 7 && p.y < 11 && p.x > 0 && p.x < 7 ? [a, p.y === 7 ? 0.62 : (p.x === 1 || p.x === 6) && p.y < 10 ? 0.7 : 1.1] : p.f === 'F' && (p.x === 2 || p.x === 5) && p.y > 0 && p.y < 5 ? [b, p.y === 4 ? 0.8 : 1] : p.f === 'F' && p.y === 0 && p.x > 1 && p.x < 6 ? [a, 0.6] : p.f === 'B' && !up && p.y < 5 && p.x > 0 && p.x < 7 ? [a, p.y === 4 ? 0.66 : p.y === 0 ? 0.8 : 1.12] : p.y === 11 ? [a, p.x % 2 ? 0.7 : 0.88] : [a, fold(p)]));
  H.arms(true, 0, 11, (p) => [a, p.y === 10 ? (p.x % 2 ? 0.7 : 0.88) : fold(p)]); H.tops(ARMS, true, a);
  if (!up) return;
  H.clear('head');
  H.head(true, 0, 8, (p) => (p.f === 'F' ? (p.y === 0 || p.x === 0 || p.x === 7 || (p.y === 1 && (p.x === 1 || p.x === 6)) ? [a, p.y === 0 ? 1.1 : 0.95] : null) : [a, fold(p) * (p.f !== 'B' && (p.f === 'R' ? p.x === 7 : p.x === 0) ? 1.12 : 1)]));
  H.cap('head', true, 'T', ({ x }) => [a, x === 3 || x === 4 ? 0.9 : 1.02]);
}

function camo(H, p) {
  const u = Math.floor((p.i + (p.y % 5)) / 2); const v = Math.floor((p.y + (p.s || 0) * 3) / 2); const n = H.noise(u, v);
  return [n < 0.36 ? H.c[0] : n < 0.7 ? H.c[1] : H.c[2], 1];
}

/** Shim: a..b qatorlar. */
function pants(H, c, len = 12, side = null) {
  H.legs(false, 0, len, (p) => [side && p.out && (p.x === 1 || p.x === 2) ? side : c, fold(p) * (p.y === len - 1 ? 0.84 : p.inn ? 0.92 : 1)]);
  H.tops(LEGS, false, c); if (len >= 12) for (const n of LEGS) H.cap(n, false, 'D', [c, 0.7]);
}
const belt = (H, c, buckle) => H.legs(false, 0, 1, (p) => (buckle && p.f === 'F' && (p.s ? p.x === 0 : p.x === 3) ? buckle : c));

const BOTTOMS = {
  jinsi: ['Jinsi', ['#345a92', '#c98b3a'], (H) => { const [a, b] = H.c; pants(H, a); H.legs(false, 0, 12, (p) => (p.f === 'F' && p.y > 2 && p.y < 8 && (p.x === 1 || p.x === 2) ? [a, 1.2] : p.out && p.x === 0 ? [a, 0.7] : null)); belt(H, '#3b2616', '#d9d9d9'); H.legs(false, 1, 3, (p) => (p.f === 'F' && (p.s ? p.x === 3 : p.x === 0) && p.y === 2 ? b : p.f === 'B' && p.y === 2 && p.x > 0 && p.x < 3 ? [a, 0.7] : null)); }],
  yirtiq: ['Yirtiq jinsi', ['#7fa3cf'], (H) => { const [a] = H.c; H.bare('legR', 3, 9, 'F'); H.bare('legL', 3, 9, 'F'); H.legs(false, 0, 12, (p) => (p.f === 'F' && ((p.s ? p.y === 5 || p.y === 6 : p.y === 4 || p.y === 7) && p.x > 0 && p.x < 3) ? null : p.f === 'F' && (p.y === 3 || p.y === 8) ? [a, 1.35] : [a, fold(p)])); H.tops(LEGS, false, a); belt(H, '#1b1b20', '#c9ced8'); }],
  sport_shim: ['Sport shim', ['#17191f', '#ffffff'], (H) => { const [a, b] = H.c; pants(H, a); H.legs(false, 0, 12, (p) => (p.out && (p.x === 1 || p.x === 3) ? b : null)); H.legs(true, 10, 12, (p) => [a, p.x % 2 ? 0.8 : 1.15]); }],
  shorti: ['Shorti', ['#c9a56a'], (H) => { const [a] = H.c; pants(H, a, 6); H.legs(true, 0, 6, (p) => [a, p.y === 5 ? 0.76 : p.out && p.x === 1 ? 0.8 : fold(p)]); }],
  plaj: ["Plyaj shortisi", ['#19b5a5', '#ff7a59', '#fff2b0'], (H) => { const [a, b, d] = H.c; pants(H, a, 7); H.legs(true, 0, 7, (p) => { const n = H.noise(p.i, p.y * 3); return p.y === 0 ? [a, 0.7] : n > 0.86 ? d : n > 0.68 ? b : a; }); }],
  kargo: ['Kargo shim', ['#6b6a4e'], (H) => { const [a] = H.c; pants(H, a); H.legs(true, 4, 9, (p) => (p.out || (p.f === 'F' && (p.s ? p.x === 3 : p.x === 0)) ? [a, p.y === 5 ? 0.62 : p.y === 4 ? 1.15 : 1.05] : null)); H.legs(true, 10, 12, (p) => [a, p.y === 10 ? 0.7 : 0.95]); belt(H, '#2b2a20', '#8b919c'); }],
  klassik: ['Klassik shim', ['#23262f'], (H) => { const [a] = H.c; pants(H, a); H.legs(false, 1, 12, (p) => (p.f === 'F' && p.x === 2 - p.s ? [a, 1.45] : null)); belt(H, '#0f1013', '#c9a24b'); }],
  harbiy_shim: ['Harbiy shim', ['#5b6b3a', '#3c4527', '#8a8455'], (H) => { H.legs(false, 0, 12, (p) => camo(H, { ...p, i: p.i + 9 })); H.tops(LEGS, false, H.c[0]); H.legs(true, 5, 8, (p) => (p.out ? [H.c[1], p.y === 5 ? 0.75 : 1] : null)); belt(H, '#26241c', '#a08a4a'); }],
  futbol_shorti: ['Futbol shorti va getr', ['#ffffff', '#d62839'], (H) => { const [a, b] = H.c; pants(H, a, 5, b); H.legs(true, 0, 5, (p) => [p.out && (p.x === 1 || p.x === 2) ? b : a, p.y === 4 ? 0.85 : 1]); H.legs(false, 7, 11, (p) => (p.y === 7 || p.y === 9 ? [a, 0.95] : b)); }],
  qora: ["Tor qora shim", ['#101116', '#c9ced8'], (H) => { const [a, b] = H.c; pants(H, a); H.legs(true, 1, 5, (p) => (p.s === 0 && (p.f === 'R' || p.f === 'F') && Math.round(1.6 + Math.sin((p.i / 7) * Math.PI) * 2.2) === p.y ? [b, p.i % 2 ? 0.75 : 1] : null)); belt(H, '#2b2e35', b); }],
};

const shoe = (H, top, fn, sole = '#ffffff') => { H.legs(false, top, 12, (p) => (p.y === 11 ? sole : fn(p))); for (const n of LEGS) H.cap(n, false, 'D', [sole, 0.9]); };
const SHOES = {
  krossovka: ['Krossovka', ['#ffffff', '#2f7bff', '#e9ecf1'], (H) => { const [a, b, d] = H.c; shoe(H, 9, (p) => ('RL'.includes(p.f) && p.x + p.y === 12 ? b : 'RL'.includes(p.f) && p.x === 1 && p.y === 10 ? b : p.f === 'F' && p.y === 9 ? [b, 0.9] : a), d); H.legs(true, 10, 12, (p) => (p.f === 'F' ? [p.y === 11 ? d : a, 1] : null)); }],
  kedi: ['Baland kedi', ['#15171c', '#ffffff'], (H) => { const [a, b] = H.c; shoe(H, 8, (p) => (p.f === 'F' && (p.x === 1 || p.x === 2) ? (p.y % 2 ? b : [a, 1.5]) : p.out && p.y === 9 && p.x > 0 && p.x < 3 ? b : a), b); H.legs(true, 11, 12, () => b); H.legs(true, 8, 9, (p) => [a, 1.4]); }],
  etik: ['Etik', ['#5b3a1e', '#2b1a0e'], (H) => { const [a, b] = H.c; shoe(H, 7, (p) => [a, p.y === 8 ? 0.8 : fold(p)], b); H.legs(true, 6, 8, (p) => [a, p.y === 6 ? 1.25 : 1.05]); H.legs(true, 10, 12, (p) => (p.y === 11 ? b : [a, 1.05])); }],
  tufli: ['Klassik tufli', ['#141417'], (H) => { const [a] = H.c; shoe(H, 10, (p) => [a, p.f === 'F' && p.x > 0 && p.x < 3 ? 2.2 : 1.1], '#050506'); H.legs(true, 10, 12, (p) => (p.f === 'F' ? [a, p.y === 11 ? 0.8 : 1.8] : null)); }],
  butsi: ['Butsi', ['#39ff88', '#101116'], (H) => { const [a, b] = H.c; shoe(H, 10, (p) => ('RL'.includes(p.f) && p.x === 2 ? b : a), b); }],
  shippak: ['Shippak', ['#2f7bff'], (H) => { const [a] = H.c; for (const n of LEGS) { H.bare(n, 9, 12); H.cap(n, false, 'D', [a, 0.7]); } H.legs(false, 11, 12, (p) => [a, 0.75]); H.legs(true, 10, 11, (p) => (p.f === 'F' || ('RL'.includes(p.f) && (p.f === 'R' ? p.x > 1 : p.x < 2)) ? a : null)); }],
  qishki_etik: ['Qishki etik', ['#8a5a34', '#f4efe4'], (H) => { const [a, b] = H.c; shoe(H, 8, (p) => (p.f === 'F' && (p.x === 1 || p.x === 2) && p.y % 2 ? '#d9a441' : a), '#2b1a0e'); H.legs(true, 7, 9, (p) => [b, (p.x + p.y) % 2 ? 0.92 : 1.02]); H.legs(true, 10, 12, (p) => (p.y === 11 ? '#2b1a0e' : null)); }],
};

/** Soch: avval eskisi olinadi, keyin tepa, orqa, yon va peshona chiziladi. */
function hair(H, { side = 3, back = 5, over = true, fringe = () => false, top = () => 1, overSide = side, overBack = back }) {
  const [a, b = a] = H.c; const s = (p) => [H.noise(p.i, 3) > 0.72 ? b : a, 0.86 + H.noise(p.i, 7) * 0.26];
  H.clear('head'); H.bare('head', 0, 8, 'RLB'); H.bare('head', 0, 2, 'F');
  const at = (p, sd, bk) => (p.f === 'B' ? p.y < (typeof bk === 'function' ? bk(p.x) : bk) : p.f === 'F' ? fringe(p.x, p.y) : p.y < (typeof sd === 'function' ? sd(p.f === 'R' ? 7 - p.x : p.x) : sd));
  H.head(false, 0, 8, (p) => (at(p, side, back) ? s(p) : null)); H.cap('head', false, 'T', ({ x, y }) => [H.noise(x, 3) > 0.72 ? b : a, (0.9 + H.noise(x, y) * 0.2) * top(x, y)]);
  if (!over) return;
  H.head(true, 0, 8, (p) => (at(p, overSide, overBack) && !(p.f !== 'F' && H.noise(p.i, p.y + 20) > 0.93) ? s(p) : null)); H.cap('head', true, 'T', ({ x, y }) => (top(x, y) ? [H.noise(x, 3) > 0.72 ? b : a, 0.92 + H.noise(x, y + 9) * 0.22] : null));
}
const sideCut = (n, burn = 2) => (x) => (x < 1 ? n + burn : n); // x — yuzdan orqaga
const HAIR = {
  qisqa: ['Qisqa soch', ['#4a2f1b', '#5d3c24'], (H) => hair(H, { side: sideCut(3, 1), back: 4, fringe: (x, y) => y === 0 || (y === 1 && (x < 2 || x > 5)), overSide: 2, overBack: 3 })],
  peshonali: ['Peshonali soch', ['#20180f', '#33261a'], (H) => hair(H, { side: sideCut(4, 1), back: 6, fringe: (x, y) => y < 2 || (y === 2 && x !== 3 && x !== 6) })],
  yonga: ['Yonga taralgan', ['#8a5a2b', '#a9743d'], (H) => hair(H, { side: sideCut(3, 1), back: 4, fringe: (x, y) => y === 0 || (y === 1 && x < 6) || (y === 2 && x < 3), overSide: 3 })],
  jingalak: ['Jingalak soch', ['#2b1a10', '#4a2f1c'], (H) => { hair(H, { side: sideCut(5, 0), back: 6, fringe: (x, y) => y < 1 + ((x * 5) % 3 ? 1 : 0) + (x % 3 === 1 ? 1 : 0) }); const [a, b] = H.c; H.head(true, 0, 6, (p) => (p.f !== 'F' && (p.i * 3 + p.y * 5) % 7 < 2 ? [b, 1.1] : null)); H.cap('head', true, 'T', ({ x, y }) => [(x * 3 + y * 5) % 4 < 2 ? a : b, 1]); }],
  uzun: ['Uzun soch', ['#6b3f1d', '#87552b'], (H) => { hair(H, { side: 8, back: 8, fringe: (x, y) => y === 0 || (y === 1 && x !== 3 && x !== 4) || (y < 6 && (x === 0 || x === 7)), overSide: (x) => (x < 7 ? 8 : 8) }); const [a, b] = H.c; H.body(true, 0, 5, (p) => (p.f === 'B' && !(p.y === 4 && p.x % 2) ? [p.x % 3 ? a : b, 0.95 - p.y * 0.03] : null)); }],
  malla: ['Malla uzun soch', ['#e7c25b', '#f4dd8f'], (H) => { hair(H, { side: 8, back: 8, fringe: (x, y) => y === 0 || (y === 1 && x < 6) || (y === 2 && x < 2) || (y < 7 && (x === 0 || x === 7)) }); const [a, b] = H.c; H.body(true, 0, 7, (p) => (p.f === 'B' && p.x > 0 && p.x < 7 && !(p.y === 6 && p.x % 2) ? [p.x % 3 ? a : b, 0.97 - p.y * 0.02] : null)); }],
  dum: ["Ot dumi", ['#7a3d1a', '#94532a'], (H) => { hair(H, { side: 3, back: 5, fringe: (x, y) => y === 0 || (y === 1 && (x < 3 || x > 6)) || (y === 2 && x === 0), overSide: 2, overBack: 3 }); const [a, b] = H.c; H.head(true, 3, 5, (p) => (p.f === 'B' && p.x > 2 && p.x < 5 ? '#e23b6b' : null)); H.head(true, 5, 8, (p) => (p.f === 'B' && p.x > 2 && p.x < 5 ? [p.x % 2 ? a : b, 1] : null)); H.body(true, 0, 6, (p) => (p.f === 'B' && p.x > 2 && p.x < 5 ? [p.x % 2 ? a : b, 0.97] : null)); }],
  tikanak: ['Tikanak soch', ['#f0c93a', '#ffe27a'], (H) => hair(H, { side: sideCut(3, 1), back: (x) => 4 + (x % 2), fringe: (x, y) => y === 0 || (y === 1 && x % 2 === 0) || (y === 2 && x % 4 === 2), overSide: (x) => 2 + (x % 2) })],
  anderkat: ['Anderkat', ['#1b1512', '#3b2f27'], (H) => { const [a, b] = H.c; H.clear('head'); H.bare('head', 0, 8, 'RLB'); H.bare('head', 0, 2, 'F'); H.head(false, 0, 5, (p) => (p.f === 'F' ? (p.y === 0 ? a : null) : p.y < (p.f === 'B' ? 5 : 4) ? [b, 1.35] : null)); H.cap('head', false, 'T', a); H.head(true, 0, 2, (p) => (p.f === 'F' ? (p.y === 0 || p.x < 5 ? [a, 1 + (p.x % 2) * 0.2] : null) : p.y === 0 ? [a, 1.1] : null)); H.cap('head', true, 'T', ({ x }) => [a, 1 + (x % 2) * 0.25]); }],
  pank: ['Pank', ['#ff3da5', '#7c2bff'], (H) => { const [a, b] = H.c; H.clear('head'); H.bare('head', 0, 8, 'RLB'); H.bare('head', 0, 2, 'F'); H.cap('head', false, 'T', ({ x }) => (x > 2 && x < 5 ? a : '#5a463a')); H.head(false, 0, 6, (p) => (p.f === 'B' ? (p.x > 2 && p.x < 5 ? a : p.y < 3 ? '#5a463a' : null) : p.f === 'F' ? (p.y === 0 && p.x > 2 && p.x < 5 ? a : null) : p.y < 3 ? '#5a463a' : null)); H.cap('head', true, 'T', ({ x, y }) => (x > 2 && x < 5 ? [y % 2 ? a : b, 1] : null)); H.head(true, 0, 6, (p) => (p.x > 2 && p.x < 5 && (p.f === 'B' || (p.f === 'F' && p.y < 2)) ? [p.y % 2 ? a : b, 1] : null)); }],
  kal: ["Sochsiz", [], (H) => { H.clear('head'); H.bare('head', 0, 8, 'RLB'); H.bare('head', 0, 2, 'F'); H.cap('head', false, 'T', ({ x, y }) => H.flesh(x, y)); }],
};

const BEARDS = {
  soqol: ['Soqol', ['#3b2414'], (H) => { const [a] = H.c; H.head(true, 4, 8, (p) => (p.f === 'F' ? ((p.y === 4 && (p.x === 0 || p.x === 7)) || (p.y === 5 && (p.x < 2 || p.x > 5 || p.x === 2 || p.x === 5)) || (p.y === 6 && (p.x < 3 || p.x > 4)) || p.y === 7 ? [a, 1] : null) : p.f === 'B' ? null : (p.f === 'R' ? p.x > 5 : p.x < 2) ? [a, 0.95] : null)); H.cap('head', true, 'D', ({ y }) => (y < 3 ? [a, 1.1] : null)); }],
  kalta_soqol: ['Kalta soqol', ['#5a4030'], (H) => { const [a] = H.c; H.head(false, 5, 8, (p) => (p.f === 'F' && ((p.y === 5 && p.x !== 3 && p.x !== 4) || (p.y === 6 && (p.x < 3 || p.x > 4)) || p.y === 7) ? [a, (p.x + p.y) % 2 ? 1 : 1.25] : 'RL'.includes(p.f) && (p.f === 'R' ? p.x > 6 : p.x < 1) ? [a, 1.1] : null)); }],
  moylov: ["Mo'ylov", ['#2b1a0e'], (H) => { const [a] = H.c; H.head(true, 5, 7, (p) => (p.f === 'F' && ((p.y === 5 && p.x > 1 && p.x < 6) || (p.y === 6 && (p.x === 1 || p.x === 6))) ? a : null)); }],
  echki: ['Echki soqol', ['#2b1a0e'], (H) => { const [a] = H.c; H.head(true, 5, 8, (p) => (p.f === 'F' && ((p.y === 5 && p.x > 1 && p.x < 6) || (p.y === 6 && (p.x === 2 || p.x === 5)) || (p.y === 7 && p.x > 1 && p.x < 6)) ? a : null)); H.cap('head', true, 'D', ({ x, y }) => (y < 1 && x > 1 && x < 6 ? a : null)); }],
  oq_soqol: ['Oq uzun soqol', ['#f1f1ee'], (H) => { const [a] = H.c; BEARDS.soqol[2](H); H.body(true, 0, 5, (p) => (p.f === 'F' && Math.abs(p.x - 3.5) < 3.4 - p.y * 0.6 ? [a, p.x % 2 ? 0.93 : 1.02] : null)); }],
};

const pack = (slot, o) => Object.entries(o).map(([id, [title, colors, draw]], i) => [id, { title, slot, colors, draw, seed: i + 2 }]);
/** Hamma chiziladigan kiyimlar: id → { title, slot, colors, draw }. */
export const GARMENTS = Object.fromEntries([...pack('bottom', BOTTOMS), ...pack('shoes', SHOES), ...pack('top', TOPS), ...pack('hair', HAIR), ...pack('beard', BEARDS)]);

/** Kiyim kiyilishidan oldin o'sha joy tozalanadi: ustki qatlam olinadi, yopilmagan yeri teri bo'ladi. */
export const UNDER = {
  top(H) { for (const n of ['body', ...ARMS]) H.clear(n); H.bare('body', 0, 12); for (const n of ARMS) H.bare(n, 0, 11); },
  bottom(H) { for (const n of LEGS) { H.clear(n, true, 0, 9); H.bare(n, 0, 9); } },
  shoes(H) { for (const n of LEGS) H.clear(n, true, 8, 12); },
};
