const HERO = [["Flick",[["Qahramonona yurish",0,5,"#3a78c9"],["Jangga tayyor",5,1.6,"#b8433f"],["Qilich: o'ngdan zarba",6.6,0.9,"#b8433f"],["Jangga tayyor",7.5,0.6,"#b8433f"],["Qalqon bilan himoya",8.1,1.1,"#b8433f"],["Uch zarbali kombo",9.2,1.9,"#b8433f"],["Jangga tayyor",11.1,2,"#b8433f"],["G'alaba quvonchi",13.1,2.8,"#c98a3a"],["Sakrab raqsga tushish",15.9,1.1,"#b44d86"]]],["Oq",[["Erkin turish",0,5,"#6a7a5a"],["Jangga tayyor",5,1.95,"#b8433f"],["Zarba yedi",6.95,0.85,"#b8433f"],["Qilich: tepadan zarba",7.8,1.1,"#b8433f"],["Jangga tayyor",8.9,1.6,"#b8433f"],["Zarbadan uchib ketish",10.5,1.3,"#b8433f"]]],["Kamera",[["Yer bo'ylab orqasidan",0,1.8,"#4f58a0"],["Oldidan chekinish",1.8,3.2,"#5a52a8"],["Ikki qahramon birga",5,1.6,"#6a6fa8"],["Yelka ortidan",6.6,1.2,"#6b5fb8"],["Ikki qahramon birga",7.8,1.4,"#6a6fa8"],["Yelka ortidan",9.2,1.2,"#6b5fb8"],["Ikki qahramon birga",10.4,1.2,"#6a6fa8"],["Pastdan (qudratli)",11.6,1.5,"#5a6a3a"],["Pastdan aylanish",13.1,2.6,"#97703a"],["Kran (ko'tarilish)",15.7,1.3,"#3c7d55"]]],["Effekt",[["Kino ramka",0,13.1,"#202327"],["Qorong'ulikdan chiqish",0,0.8,"#3a3f46"],["Zarba uchqunlari",6.95,0.6,"#c4a03a"],["Zarba uchqunlari",8.25,0.6,"#c4a03a"],["Keskin yaqinlashish",10.5,0.4,"#a0603a"],["Mushakbozlik",13.1,3,"#8a4fb0"]]]];
const MOVES = [["kombo","Uch zarbali kombo"],["kamon","Kamondan otish"],["salto_orqa","Orqaga salto"],["aylanma_tepish","Aylanib tepish"],["sehr","Sehr otish"],["kuch_yigish","Kuch yig'ish"],["qahramon_qonishi","Qahramon qo'nishi"],["dumalash","Yerda dumalash"],["lazgi","Lazgi"],["hiphop","Hip-hop"],["robot_raqsi","Robot raqsi"],["kulish","Qattiq kulish"],["yiglash","Yig'lash"],["uf_deyish","Peshonasiga urish"],["galaba","G'alaba quvonchi"],["quchoqlash","Quchoqlash"],["tazim","Sahnada ta'zim"],["zombi_yurish","Zombi yurishi"],["ninja_yugurish","Ninja yugurishi"],["otjimaniya","Otjimaniya"]];
const CAMS = [["orbit","Aylanib olish"],["spiral","Spiral tushish"],["low_orbit","Pastdan aylanish"],["crash_zoom","Keskin zum"],["dolly_zoom","Fon cho'zilishi"],["push_in","Dramatik yaqinlashish"],["bullet_time","Vaqt to'xtagan aylanish"],["over_shoulder","Yelka ortidan"],["tracking","Yonidan kuzatish"],["snorri","Tanaga ulangan kamera"]];
const NAMES = ["Turish", "Yurish", "Yugurish", "Sakrash", "Urish", "Qo'l silkitish", "Cho'kkalash", "Yiqilish", "Turib olish", "Raqs", "Burilish", "Qo'rqish", "Boshlovchi (gapirish)", "Qahramonona yurish", "Xafa yurish", "Harbiy yurish", "Pisib yurish", "Zombi yurishi", "Cho'loqlanib yurish", "Orqaga chekinish", "Ninja yugurishi", "Charchab yugurish", "Emaklash", "Jangga tayyor", "Qilich: o'ngdan zarba", "Sanchish", "Uch zarbali kombo", "Aylanib kesish", "Qalqon bilan himoya", "Kamondan otish", "Musht kombosi", "Aylanib tepish", "Zarbadan uchib ketish", "Yerga zarba", "Sehr otish", "Kuch yig'ish", "Uloqtirish", "Dramatik o'lim", "Qattiq kulish", "Yig'lash", "Hayratda qolish", "Peshonasiga urish", "G'alaba quvonchi", "Qarsak chalish", "Yelka qisish", "Esnab kerishish", "Sahnada ta'zim", "Harbiy salom", "Besh tashlash", "Telefonda gaplashish", "Quchoqlash", "Chordana qurib o'tirish", "Cho'kich bilan qazish", "Blok qo'yish", "Kitob o'qish", "Qarmoq tashlash", "Orqaga salto", "Yerda dumalash", "Qahramon qo'nishi", "Superqahramon uchishi", "Suzish", "Qoqilib yiqilish", "Eshik ochish", "Qo'l cho'zib turg'izish", "Lazgi", "Robot raqsi", "Hip-hop"];
const SIZE = 265; // o'rnatish fayli, MB
const LIGHTS = [['studiya', 'Studiya', '#ffe9c9'], ['kino', 'Kino', '#ffa050'], ['kocha', "Ko'cha", '#ffb45a'], ['yongin', "Yong'in", '#ff5a10'], ['neon', 'Neon', '#ff2fa0'], ['qorqinch', "Qo'rqinch", '#8fffc0']];
const SCENES = [['yangiliklar', 'Yangiliklar', 'Boshlovchi, muxbir va yugurma qator.'], ['raqs', 'Raqs klipi', 'Musiqali editlar uchun.'], ['noob-pro', 'Noob va Pro', 'Kulgili qisqa video.'], ['epik-jang', 'Epik jang', 'Sekinlashuv va keskin kamera.'], ['tunda-yolgiz', "Tunda yolg'iz", "Qo'rqinchli lavha."], ['galaba', "G'alaba bayrami", 'Mushakbozlik va raqs.'], ['duel', 'Duel', 'Ikki raqib, bitta maydon.']];
// Rollar: [skin, kim, bloklar (boshi, tugashi, nomi) 9 soniyadan]
const ROLES = [['kok', '1-rol: siz', [[0, 2.4, 'Kirib keladi'], [2.4, 4.1, 'Salomlashadi'], [4.1, 9, 'Hayron, keyin kuladi']]], ['oq', '2-rol: yana siz', [[0, 2.6, 'Kutib turadi'], [2.6, 4.3, 'Alik oladi'], [4.3, 9, 'Qarab, qotib kuladi']]], ['tun', '3-rol: yana siz', [[2.6, 3.5, 'Chopadi'], [3.5, 5.4, 'Qoqiladi'], [5.4, 9, 'Turib oladi']]]];
const ASK = [["Ali Valining oldiga yugurib borsin", ["Ali: yugurish, Vali tomonga, 0-soniya"]], ["Ali 3-soniyada qo'l silkitsin, keyin Vali kulsin", ["Ali: qo'l silkitish, 3-soniya", "Vali: qattiq kulish, 4,5-soniya"]], ["Tun bo'lsin, yomg'ir yog'sin", ["Osmon: tun, yomg'ir, butun videoda"]], ["Oxirida ekranga DO'STLAR deb yozib qo'y", ["Ekran yozuvi: DO'STLAR, 5,5-soniya"]]];
const MONTAJ = [['sarlavha3d', '3D sarlavha'], ['jang', 'Kim kuchli?'], ['raqs', "G'alaba raqsi"], ['obuna', 'Obuna tugmasi'], ['telefon', 'Telefon yozishmasi'], ['grafik', "O'sish grafigi"], ['viktorina', 'Viktorina'], ['sanoq', 'Teskari sanoq']];
const WINDOWS = [['muharrir', 'Sahna muharriri'], ['poza', 'Poza muharriri'], ['kiyim', 'Kiyintirish'], ['montaj', 'Montaj']];
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; // hech narsa o'zidan o'zi aylanmaydi
const small = matchMedia('(max-width: 860px)').matches || navigator.connection?.saveData; // telefonga 720p
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const go = (v) => v.play().catch(() => {}); // brauzer avtomatik ijroni taqiqlasa, birinchi kadr turadi
const clip = (src) => { const v = make('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; if (src) v.src = src; return v; };
const big = (name) => `media/${name}${small ? '-720' : ''}.mp4`;
/** Element ko'ringanda yoqiladi, ketganda o'chadi. */
const seen = (el, fn, margin = '0px') => new IntersectionObserver(([e]) => fn(e.isIntersecting), { rootMargin: margin }).observe(el);

// ---- Film: video va vaqt chizig'i bitta narsa. Yorug' rejimda kunduz, qorong'ida oqshom ----
const DUR = 17; const hero = $('hero'); const rows = $('rows'); const clips = [];
for (const [name, list] of HERO) {
  $('heads').append(make('div', '', name));
  const row = make('div', 'row');
  for (const [title, start, dur, color] of list) {
    const c = make('div', 'clip', title);
    Object.assign(c.style, { left: `${start / DUR * 100}%`, width: `${dur / DUR * 100}%`, background: color });
    clips.push([c, start, start + dur]); row.append(c);
  }
  rows.append(row);
}
let painted = -1;
function paint() {
  const t = hero.currentTime; if (t === painted) return; painted = t;
  $('head').style.transform = `translateX(${t / DUR * 100}%)`;
  $('clock').textContent = `0:${t.toFixed(1).padStart(4, '0')}`;
  for (const [c, a, b] of clips) { const on = t >= a && t < b; if (c.on !== on) { c.on = on; c.classList.toggle('on', on); } }
}
let stopped = false; let drag = false; let was = false; let heroSeen = false;
const frame = () => { paint(); if (!hero.paused && heroSeen) requestAnimationFrame(frame); };
hero.addEventListener('play', frame); hero.addEventListener('seeked', () => { paint(); rows.setAttribute('aria-valuenow', Math.round(hero.currentTime)); });
function heroSource(first) {
  const kind = root.dataset.theme === 'dark' ? 'sunset' : 'day'; const t = first ? 5.6 : hero.currentTime;
  hero.poster = `media/hero-${kind}.webp`; hero.src = `${big(`hero-${kind}`)}#t=${t.toFixed(2)}`;
  if (!stopped && heroSeen) go(hero);
}
heroSource(true);
const sync = () => { $('play').classList.toggle('off', stopped); $('play').setAttribute('aria-label', stopped ? "O'ynatish" : "To'xtatish"); };
$('play').onclick = hero.onclick = () => { stopped = !stopped; if (stopped) hero.pause(); else go(hero); sync(); };
const seek = (t) => { hero.currentTime = Math.max(0, Math.min(DUR - 0.05, t)); };
const at = (e) => { const r = rows.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * DUR); };
rows.onpointerdown = (e) => { drag = true; was = !hero.paused; hero.pause(); rows.setPointerCapture(e.pointerId); at(e); };
rows.onpointermove = (e) => { if (drag) at(e); };
rows.onpointerup = rows.onpointercancel = () => { if (!drag) return; drag = false; if (was) go(hero); };
rows.onkeydown = (e) => { const d = { ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key]; if (d) { e.preventDefault(); seek(hero.currentTime + d); } };
seen($('deck'), (on) => { heroSeen = on; if (on && !stopped) go(hero); else hero.pause(); });
// ---- Kunduz va tun ----
const themeUi = () => { const dark = root.dataset.theme === 'dark'; $('rejim').setAttribute('aria-label', dark ? "Yorug' rejim" : "Qorong'i rejim"); document.querySelector('meta[name=theme-color]').content = dark ? '#060f26' : '#eef4fe'; };
themeUi();
$('rejim').onclick = () => {
  const flip = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('rejim', root.dataset.theme); } catch {} themeUi(); heroSource(); dispatchEvent(new Event('rejim')); };
  if (calm || !document.startViewTransition) { flip(); return; }
  const r = $('rejim').getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + r.height / 2; const R = Math.hypot(Math.max(x, innerWidth - x), innerHeight - y);
  document.startViewTransition(flip).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};

// ---- Harakatlar devori ----
{
  const wall = $('wall'); const ring = $('ring'); const COLS = MOVES.length / 2; const STEP = 360 / COLS; const tiles = [];
  MOVES.forEach(([id, title], i) => {
    const t = make('div', 'tile'); const im = make('img'); im.src = `media/move-${id}.webp`; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
    t.append(im, make('b', '', title)); t.col = Math.floor(i / 2); t.row = i % 2; t.id = `h-${id}`; t.src = `media/move-${id}.mp4`; tiles.push(t); ring.append(t);
  });
  let a = 0; let v = 0; let aim = null; let on = false; let raf = 0; let last = 0; let hold = null; let touched = calm; let s = 320; let near = null;
  const lay = () => {
    s = Math.max(190, Math.min(400, innerHeight * 0.31, innerWidth * (innerWidth < 860 ? 0.56 : 0.2))); wall.style.setProperty('--s', `${s}px`);
    const R = (s + 16) / 2 / Math.tan(Math.PI / COLS); ring.R = R;
    for (const t of tiles) t.style.transform = `rotateY(${t.col * STEP}deg) translateZ(${-R}px) translateY(${t.row ? 8 : -s - 8}px)`;
    wall.style.perspective = `${s * 2.8}px`; draw();
  };
  const off = (t) => { let d = (t.col * STEP + a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
  function draw() {
    ring.style.transform = `translateZ(${ring.R * 1.04}px) rotateY(${a}deg)`;
    const key = Math.round(a / STEP); if (key !== near) { near = key; live(); }
  }
  // Faqat ro'paradagi ustunlar jonli, qolgani rasm: videokarta bekor ishlamaydi
  function live() {
    const reach = small ? STEP * 0.6 : STEP * 1.6;
    for (const t of tiles) {
      const want = on && Math.abs(off(t)) < reach;
      if (want && !t.v) { t.v = clip(t.src); t.v.preload = 'auto'; const x = t; t.v.addEventListener('playing', () => x.classList.add('live'), { once: true }); t.insertBefore(t.v, t.lastChild); }
      if (t.v) { if (want) go(t.v); else t.v.pause(); }
    }
  }
  function tick(now) {
    const dt = Math.min(40, now - last); last = now; raf = 0;
    if (!hold) { if (aim !== null) { a += (aim - a) * Math.min(1, dt * 0.009); if (Math.abs(aim - a) < 0.05) { a = aim; aim = null; } } else if (Math.abs(v) > 0.002) { a += v * dt; v *= 0.995 ** dt; } else if (!touched) a -= dt * 0.0045; }
    draw(); if (on && (hold || aim !== null || Math.abs(v) > 0.002 || !touched)) run();
  }
  const run = () => { if (!raf && on) { if (performance.now() - last > 100) last = performance.now(); raf = requestAnimationFrame(tick); } };
  const turn = (d) => { touched = true; v = 0; aim = (Math.round((aim ?? a) / STEP) + d) * STEP; run(); };
  wall.onpointerdown = (e) => { touched = true; aim = null; v = 0; hold = { x: e.clientX, x0: e.clientX, t: e.timeStamp, el: e.target.closest('.tile') }; wall.setPointerCapture(e.pointerId); run(); };
  wall.onpointermove = (e) => { if (!hold) return; const d = (e.clientX - hold.x) * 0.085 * 320 / s; const dt = Math.max(1, e.timeStamp - hold.t); a += d; v = v * 0.6 + d / dt * 0.4; hold.x = e.clientX; hold.t = e.timeStamp; };
  wall.onpointerup = (e) => { if (!hold) return; const h = hold; hold = null; if (e.timeStamp - h.t > 80) v = 0;
    if (Math.abs(e.clientX - h.x0) < 6 && h.el) { v = 0; aim = a - off(h.el); for (const t of tiles) t.classList.toggle('on', t === h.el); if (h.el.v) h.el.v.currentTime = 0; } run(); };
  wall.onpointercancel = () => { hold = null; };
  wall.onkeydown = (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); turn(d); } };
  addEventListener('resize', lay); lay();
  seen(wall, (x) => { on = x; live(); run(); });
}
{ const line = make('div'); for (let k = 0; k < 2; k++) for (const n of NAMES) line.append(make('span', '', n)); $('ticker').append(line); if (!calm) seen($('ticker'), (on) => { line.style.animationPlayState = on ? 'running' : 'paused'; }); }

// ---- Tanlash ro'yxatlari ----
function picker(box, list, choose) {
  const btns = list.map(([id, title, color]) => {
    const b = make('button', '', title); b.type = 'button'; if (color) b.style.setProperty('--c', color);
    b.onclick = () => { for (const x of btns) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } choose(id, b); };
    box.append(b); return b;
  });
  return btns;
}
/** Ikki qatlamli video: yangisi birinchi kadrini chizmaguncha eskisi turadi, qora miltillash bo'lmaydi. */
function swapper(box, keepTime) {
  const pair = [clip(), clip()]; box.append(...pair); const S = { v: pair[0], on: false, src: '' }; let turn = 0;
  S.show = (name) => {
    box.style.backgroundImage ||= `url(media/${name}.webp)`; S.src = name; if (!S.on) { S.wait = true; return; } S.wait = false;
    const old = S.v; const v = pair[turn ^= 1]; const my = name; S.v = v; v.src = big(name); v.load();
    v.onloadeddata = () => { if (S.src !== my) return; if (keepTime) v.currentTime = old.currentTime; go(v); const flip = () => { if (S.src !== my) return; v.classList.add('on'); old.classList.remove('on'); old.pause(); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(flip); else setTimeout(flip, 80); };
  };
  seen(box, (on) => { S.on = on; if (on && (S.wait || !S.v.src)) S.show(S.src); else if (on) go(S.v); else S.v.pause(); }, '150px');
  return S;
}

// Kamera kadrlari navbat bilan almashadi; odam tanlasa, o'shanisi qoladi.
const cam = swapper($('cam')); let mine = calm; let cur = 0;
const camBtns = picker($('camlist'), CAMS, (id, b) => { cur = camBtns.indexOf(b); camBtns.forEach((x) => { x.lastChild.style.transform = 'scaleX(0)'; }); cam.show(`cam-${id}`); });
for (const b of camBtns) { b.append(make('i')); b.addEventListener('click', (e) => { if (e.isTrusted) mine = true; }); }
for (const v of $('cam').children) {
  v.loop = false; v.onended = () => { if (v !== cam.v) return; if (mine) go(v); else camBtns[(cur + 1) % camBtns.length].click(); };
  v.ontimeupdate = () => { if (v === cam.v && v.duration) camBtns[cur].lastChild.style.transform = `scaleX(${v.currentTime / v.duration})`; };
}
camBtns[0].click();

const lt = swapper($('lt'), true); picker($('ltlist'), LIGHTS, (id) => lt.show(`lt-${id}`))[4].click();


// ---- Uch rol: vaqt bir xil, har safar bitta odam qo'shiladi ----
{
  const rv = swapper($('rolv'), true); let n = 0; let own = calm; const len = 9; const bars = [];
  ROLES.forEach(([skin, title, clips], i) => {
    const b = make('button', 'take'); b.type = 'button'; const im = make('img'); im.src = `media/yuz-${skin}.png`; im.alt = ''; im.width = im.height = 40;
    const line = make('span', 'line'); for (const [a, z, t] of clips) { const c = make('em', '', t); c.style.left = `${a / len * 100}%`; c.style.width = `${(z - a) / len * 100}%`; line.append(c); }
    const p = make('i'); line.append(p); bars.push(p); b.append(im, make('b', '', title), line); b.onclick = (e) => { if (e.isTrusted) own = true; show(i); }; $('takes').append(b);
  });
  const show = (i) => { n = i; [...$('takes').children].forEach((b, k) => { b.classList.toggle('on', k <= i); b.setAttribute('aria-pressed', k <= i); }); rv.show(`rol-${i + 1}`); };
  for (const v of $('rolv').children) { v.loop = false; v.onended = () => { if (v !== rv.v) return; if (own) { v.currentTime = 0; go(v); } else { v.currentTime = 0; show((n + 1) % 3); } }; v.ontimeupdate = () => { if (v === rv.v) for (const p of bars) p.style.left = `${v.currentTime / len * 100}%`; }; }
  show(0);
}

// ---- AI yordamchi: har buyruqdan keyingi haqiqiy sahna ----
{
  const av = swapper($('aiv')); let own = calm; const btns = ASK.map(([q, a], i) => {
    const b = make('button'); b.type = 'button'; b.append(make('q', '', q)); const s = make('span'); for (const x of a) s.append(make('em', '', x)); b.append(s); b.onclick = (e) => { if (e.isTrusted) own = true; show(i); }; $('chat').append(b); return b;
  });
  let n = 0; const show = (i) => { n = i; btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); b.setAttribute('aria-pressed', k === i); }); av.show(`ai-${i + 1}`); };
  for (const v of $('aiv').children) { v.loop = false; v.onended = () => { if (v !== av.v) return; if (own) go(v); else show((n + 1) % ASK.length); }; } show(0);
}

// ---- Montaj: ko'ringanda o'ynaydi, telefonda ham ----
for (const [id, title] of MONTAJ) {
  const f = make('figure'); const v = clip(`media/mon-${id}.mp4`); v.poster = `media/mon-${id}.webp`; f.append(v, make('figcaption', '', title)); $('mgrid').append(f);
  if (!calm) seen(f, (on) => { if (on) go(v); else v.pause(); }, '-8% 0px');
}

// ---- Ilova oynalari ----
{
  const im = $('oyna'); const src = (id) => `media/oyna-${id}.webp`;
  picker($('oynalar'), WINDOWS, (id, b) => { im.src = src(id); im.alt = `Flickcube: ${b.textContent}`; })[0].click();
  seen(im, (on) => { if (on) for (const [id] of WINDOWS) new Image().src = src(id); }, '600px');
}

// ---- Nuqtalar va qahramon: bitta videoning ikki yarmi, shuning uchun hech qachon ajralib ketmaydi ----
{
  const box = $('cmp'); const v = $('skel'); const cv = box.querySelector('canvas'); const g = cv.getContext('2d'); const range = box.querySelector('input'); let x = 50; let on = false; let touched = calm; let t0 = 0;
  const draw = () => { const W = cv.width; const X = Math.round(W * x / 100); const H = v.videoHeight; if (!H) return; const c = X / W * H; if (X > 0) g.drawImage(v, 0, 0, c, H, 0, 0, X, W); if (X < W) g.drawImage(v, H + c, 0, H - c, H, X, 0, W - X, W); };
  const put = (k) => { x = k; box.style.setProperty('--x', `${k}%`); draw(); };
  const step = (now) => { if (!on) return; if (!touched) { t0 ||= now; x = 50 + 28 * Math.sin((now - t0) / 1500); box.style.setProperty('--x', `${x}%`); } draw(); requestAnimationFrame(step); };
  range.oninput = () => { touched = true; put(+range.value); }; v.onloadeddata = draw;
  seen(box, (s) => { on = s; if (s) { go(v); requestAnimationFrame(step); } else v.pause(); });
}

// ---- Tayyor sahnalar karuseli ----
{
  const reel = $('reel'); const dots = $('dots'); let cur = -1; let on = false; let busy = false;
  const figs = SCENES.map(([id, title, text], i) => {
    const f = make('figure'); const v = clip(big(`tpl-${id}`)); v.poster = `media/tpl-${id}.webp`; const c = make('figcaption'); c.append(make('b', '', title), text); f.append(v, c); reel.append(f); f.v = v;
    v.onclick = () => { if (i !== cur) to(i); else if (v.paused) go(v); else v.pause(); };
    const d = make('button'); d.type = 'button'; d.setAttribute('aria-label', title); d.onclick = () => to(i); dots.append(d); return f;
  });
  const to = (i) => { const k = (i + figs.length) % figs.length; reel.scrollTo({ left: figs[k].offsetLeft - (reel.clientWidth - figs[k].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };
  const lay = () => {
    busy = false; const mid = reel.scrollLeft + reel.clientWidth / 2; let best = 0; let min = 1e9;
    figs.forEach((f, i) => { const d = (f.offsetLeft + f.offsetWidth / 2 - mid) / f.offsetWidth; if (Math.abs(d) < min) { min = Math.abs(d); best = i; } const k = Math.max(-1, Math.min(1, d)); f.style.transform = calm ? `scale(${1 - 0.1 * Math.abs(k)})` : `perspective(1600px) translateX(${(-k * 5).toFixed(2)}%) rotateY(${(-k * 24).toFixed(2)}deg) scale(${(1 - 0.16 * Math.abs(k)).toFixed(3)})`; });
    if (best !== cur) { cur = best; figs.forEach((f, i) => { f.classList.toggle('on', i === cur); dots.children[i].classList.toggle('on', i === cur); if (i === cur && on) go(f.v); else f.v.pause(); }); }
  };
  reel.addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(lay); } }, { passive: true });
  addEventListener('resize', lay); $('prev').onclick = () => to(cur - 1); $('next').onclick = () => to(cur + 1);
  reel.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); to(cur + d); } };
  seen(reel, (s) => { on = s; if (s) go(figs[cur].v); else figs[cur].v.pause(); }); lay();
}

// ---- Mod: versiya va yuklovchi tanlash. [o'yin versiyasi, shu versiyaga mos fayl] ----
{
  const GAMES = [['26.2', '26.2'], ['26.1.2', '26.1.2'], ['26.1.1', '26.1.2'], ['26.1', '26.1.2'], ['1.21.11', '1.21.11'], ['1.21.10', '1.21.10'], ['1.21.9', '1.21.10'], ['1.21.8', '1.21.8'], ['1.21.7', '1.21.8'], ['1.21.6', '1.21.8'], ['1.21.5', '1.21.5'], ['1.21.4', '1.21.4'], ['1.21.3', '1.21.3'], ['1.21.2', '1.21.3'], ['1.21.1', '1.21.1'], ['1.21', '1.21.1']];
  let mc = '1.21.1'; let loader = 'fabric'; const FILE = Object.fromEntries(GAMES);
  const link = (href, text) => { const a = make('a', '', text); a.href = href; a.rel = 'noopener'; return a; };
  const step = (title, ...body) => { const li = make('li'); li.append(make('b', '', title), ...body); return li; };
  const paint = () => {
    const forge = loader === 'forge'; const name = forge ? 'Forge' : 'Fabric'; const java = mc.startsWith('26') ? 25 : 21; const file = `flickcube-${loader}-${FILE[mc]}-0.2.0.jar`;
    $('modnom').textContent = `Minecraft ${mc}, ${name}`; $('modfayl').href = `yuklash/${file}`; $('modhajm').textContent = `${file}, 0,5 MB`;
    $('modqadam').replaceChildren(
      forge ? step("Forge'ni o'rnating", link(`https://files.minecraftforge.net/net/minecraftforge/forge/index_${mc}.html`, `Forge ${mc} sahifasi`), "dan «Installer»ni yuklab oling. Uni ochib, «Install client»ni tanlang va OK'ni bosing.")
        : step("Fabric Loader'ni o'rnating", link('https://fabricmc.net/use/installer/', "Fabric o'rnatuvchisi"), `ni oching, «Minecraft Version» qatorida ${mc} ni tanlang va «Install»ni bosing. Fabric API shart emas.`),
      step("Mod faylini mods papkasiga tashlang", 'Papka manzili: ', make('code', '', '%APPDATA%\\.minecraft\\mods'), ". Bo'lmasa, o'zingiz oching. Flickcube'ning eski fayli tursa, o'chiring."),
      step(`O'yinni ${name} bilan oching`, `Launcherda «${forge ? 'forge' : 'fabric-loader'}» yozuvi va ${mc} bor profilni tanlang. Kerakli Java ${java}, rasmiy launcher uni o'zi yuklab oladi.`),
      step('Flickcube ilovasini ham oching', `Dunyoga kirsangiz, ilovaning tepasida «Minecraft ${mc} ulangan» yozuvi chiqadi. Videoni yozadigan dastur ilovaning ichida, alohida hech narsa kerak emas.`));
    $('maslahat').textContent = FILE[mc] !== mc ? `${mc} va ${FILE[mc]} uchun fayl bitta. Mod o'yinda ${FILE[mc]} da sinalgan.` : forge ? "Forge 1.21.2 uchun chiqmagan. Shu versiyada o'ynasangiz, Fabric'ni tanlang." : "Versiyangiz ro'yxatda bo'lmasa, launcherda shulardan birini o'rnating.";
  };
  const vers = picker($('versiyalar'), GAMES.map(([v]) => [v, v]), (v) => { mc = v; paint(); });
  const none = vers[GAMES.findIndex(([v]) => v === '1.21.2')]; const pickVer = (v) => vers[GAMES.findIndex(([x]) => x === v)].click();
  picker($('yuklovchi'), [['fabric', 'Fabric'], ['forge', 'Forge']], (id) => { loader = id; none.disabled = id === 'forge'; if (none.disabled && mc === '1.21.2') pickVer('1.21.3'); else paint(); })[0].click();
  pickVer(mc);
}

// ---- Versiyalar: ilova ham shu ro'yxatni o'qiydi ----
fetch('versiyalar.json').then((r) => r.json()).then(({ versiyalar }) => {
  const OYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const kun = (s) => { const [y, m, d] = s.split('-').map(Number); return `${d}-${OYLAR[m - 1]}, ${y}`; };
  const matn = (e) => [['Yangi', e.yangi], ['Tuzatildi', e.tuzatildi]].filter(([, l]) => l && l.length).map(([t, l]) => { const d = make('div'); const u = make('ul'); for (const x of l) u.append(make('li', '', x)); d.append(make('h4', '', t), u); return d; });
  $('vers').replaceChildren(...versiyalar.map((e, i) => {
    const d = make('details', i ? '' : 'last'); d.open = !i; const s = make('summary'); s.append(make('b', '', e.v), make('span', '', i ? kun(e.sana) : `${kun(e.sana)}, eng yangisi`)); const in_ = make('div', 'vin'); const w = make('div', 'vtxt'); w.append(...matn(e)); in_.append(w);
    const a = make('a', i ? 'old' : 'btn', i ? `${e.v} ni yuklab olish` : 'Windows uchun yuklab olish'); a.rel = 'noopener'; a.href = `https://github.com/${OMBOR}/releases/download/v${e.v}/Flickcube-Setup.exe`; in_.append(a); d.append(s, in_); return d;
  }));
  const e = versiyalar[0]; if (e.toliq) for (const s of document.querySelectorAll('[data-size]')) s.textContent = `Windows 10 va 11, ${Math.round(e.toliq.hajm / 1048576)} MB, versiya ${e.v}`;
  if (location.hash === '#versiyalar-tarixi') $('versiyalar-tarixi').scrollIntoView();
}).catch(() => { $('versiyalar-tarixi').hidden = true; });

// Yuqoridagi bo'lim nomi
for (const a of document.querySelectorAll('.top nav a')) seen(document.querySelector(a.hash), (on) => a.classList.toggle('on', on), '-45% 0px -50% 0px');
for (const s of document.querySelectorAll('[data-size]')) s.textContent = `Windows 10 va 11, ${SIZE} MB`;

// GitHub Pages'da o'rnatish fayli shu omborning oxirgi relizidan olinadi (Pages'ga 100 MB dan katta fayl sig'maydi)
function setupUrl(host, path) {
  if (!host.endsWith('.github.io')) return null;
  return `https://github.com/${host.split('.')[0]}/${path.split('/')[1] || host}/releases/latest/download/Flickcube-Setup.exe`;
}
// Boshqa hostda (Render, o'z domeni) shu GitHub omborining relizidan olinadi: 'egasi/ombor'. Bo'sh bo'lsa, yuklash/ papkasidan.
const OMBOR = 'mirzaaxrorov-wq/flickcube';
const setup = setupUrl(location.hostname, location.pathname) || (OMBOR && `https://github.com/${OMBOR}/releases/latest/download/Flickcube-Setup.exe`);
if (setup) for (const a of document.querySelectorAll('[data-setup]')) a.href = setup;

// Kirganlar soni: serverga bitta bo'sh so'rov ketadi. Cookie qo'yilmaydi, manzil saqlanmaydi. Manzilni tools/server.cjs qo'yadi.
const SANOQ = 'https://flickcube-server.onrender.com';
if (SANOQ && !navigator.webdriver) {
  fetch(`${SANOQ}/sayt`, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {});
  document.querySelector('footer p')?.append(' Sayt faqat kirganlar sonini sanaydi: cookie qo\'yilmaydi, IP manzil saqlanmaydi.');
}
