// Jonli qahramonlar: bosh sahnadagi Flick va kiyintirish xonasi. 3D yuklanmasa, o'rnida rasm qoladi.
import { Sahnacha, outfits } from './jonli/sahnacha.js';
import { FLICKS } from './jonli/skin.js';

const $ = (id) => document.getElementById(id); const root = document.documentElement; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; const phone = matchMedia('(max-width: 860px)');
const seen = (el, fn, m = '0px') => new IntersectionObserver(([e]) => fn(e.isIntersecting), { rootMargin: m }).observe(el);
const make = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
const stages = []; const night = () => { for (const s of stages) s.night(root.dataset.theme === 'dark'); }; addEventListener('rejim', night);

// ---- Bosh sahna: ketma-ketlik va vaqt chizig'i ----
const LIST = [['assalom', 'Salom', 2], ['hiphop', 'Hip-hop', 3.84], ['aylanma_tepish', 'Aylanib tepish', 1.3], ['salto_orqa', 'Orqaga salto', 1.5], ['robot_raqsi', 'Robot raqsi', 3.6], ['kulish', 'Kulish', 1.9], ['tazim', "Ta'zim", 2]];
let end = 0; const SEQ = LIST.map(([id, title, d]) => { const b = [id, end, d, title]; end += d; return b; });
const box = $('solo'); const row = box.firstElementChild; const ph = box.querySelector('.ph'); const clips = SEQ.map(([, a, d, title]) => { const c = make('div', title); c.className = 'clip'; c.style.left = `${a / end * 100}%`; c.style.width = `${d / end * 100}%`; row.append(c); return [c, a, a + d]; });
const frame = () => (phone.matches ? { fov: 26, dist: 5.6, y: 1.0, high: 1.3, x: 0, min: 0.8 } : { fov: 24, dist: 6.5, y: 0.84, high: 1.3, x: 0.2, min: 1.5 });
const A = new Sahnacha($('jonli'), { seq: SEQ, dur: end, grab: $('pavilion'), frame: frame(), onTime(t) {
  ph.style.transform = `translateX(${t / end * 100}%)`; $('vaqt1').textContent = `0:${t.toFixed(1).padStart(4, '0')}`; for (const [c, a, b] of clips) c.classList.toggle('on', t >= a && t < b);
} });
phone.addEventListener('change', () => { A.o.frame = frame(); A.size(); });
let still = calm; const pp = $('pp1'); const sync = () => { A.still = still; pp.classList.toggle('off', still); pp.setAttribute('aria-label', still ? "O'ynatish" : "To'xtatish"); }; sync(); pp.onclick = () => { still = !still; sync(); };
const seek = (t) => { A.t = Math.max(0, Math.min(end - 0.02, t)); box.setAttribute('aria-valuenow', Math.round(A.t)); A.once(); }; let drag = null;
const at = (e) => { const r = box.getBoundingClientRect(); return (e.clientX - r.left) / r.width * end; };
box.onpointerdown = (e) => { drag = { x: e.clientX, moved: false }; box.setPointerCapture(e.pointerId); A.still = true; const t = at(e); const c = clips.find(([, a, b]) => t >= a && t < b); seek(c ? c[1] : t); };
box.onpointermove = (e) => { if (!drag) return; if (Math.abs(e.clientX - drag.x) > 4) drag.moved = true; if (drag.moved) seek(at(e)); };
box.onpointerup = box.onpointercancel = () => { if (!drag) return; if (!drag.moved) still = false; drag = null; sync(); }; // blok bosilsa — o'sha harakat boshidan o'ynaydi
box.onkeydown = (e) => { const d = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key]; if (d) { e.preventDefault(); seek(A.t + d); } };
stages.push(A); A.ready.then(() => { night(); $('jonli').hidden = false; A.size(); $('flickRasm').remove(); seen($('pavilion'), (on) => { if (on) A.play(); else A.stop(); }); });

// ---- Kiyintirish xonasi: yaqinlashganda yuklanadi ----
const FACES = [['', 'Oddiy'], ['tabassum', 'Tabassum'], ['xursand', 'Xursand'], ['jahl', "G'azab"], ['xafa', 'Xafa'], ['hayrat', 'Hayrat'], ['shubha', 'Shubha'], ['koz_qisish', "Ko'z qisish"], ['toliqqan', "Horg'in"], ['uyqu', 'Uxlash']];
const TITLES = { kok: "Ko'k", oq: 'Oq', tun: 'Tungi', moviy: 'Moviy' }; let B = null; let skin = 'kok'; let look = 'ozbek'; let mood = 'tabassum';
const group = (el, list, now, pick, fill) => { const L = list.map(([id, title]) => { const b = make('button', fill ? '' : title); b.type = 'button'; fill?.(b, id, title); const on = id === now; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = () => { for (const x of L) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } pick(id); }; el.append(b); return b; }); };
group($('ranglar'), FLICKS.map((id) => [id, TITLES[id]]), skin, (id) => { skin = id; B?.dress(skin, look); }, (b, id, title) => { const im = make('img'); im.src = `media/yuz-${id}.png`; im.alt = ''; b.append(im, make('span', title)); });
group($('yuzlar'), FACES, mood, (id) => { mood = id; B?.face(id); });
const SKIP = new Set(['olmos', 'nezerit']); // zirh rasmi o'yindan olinadi, saytda yo'q
group($('kiyimlar'), [['', 'Kiyimsiz'], ...Object.entries(outfits).filter(([k]) => !SKIP.has(k))], look, (id) => { look = id; B?.dress(skin, look || null); });
let start = () => { start = null; B = new Sahnacha($('jonli2'), { skin, turn: -0.4, grab: $('booth'), frame: { fov: 24, dist: 5.9, y: 1.03, high: 1.5, min: 0.62 } }); stages.push(B); night(); B.dress(skin, look); B.face(mood); };
seen($('booth'), (on) => { if (on) start?.(); }, '900px'); seen($('booth'), (on) => { if (!B) return; if (on) B.play(); else B.stop(); });
globalThis.__flick = stages; // tekshirish uchun
