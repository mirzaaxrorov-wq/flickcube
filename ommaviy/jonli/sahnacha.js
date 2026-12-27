// Saytdagi jonli qahramon: ilovadagi rig, harakat, yuz va kiyimning o'zi, faqat sahnasi kichik.
import * as THREE from 'three';
import { Rig } from './rig.js';
import { motionPose } from './motions.js';
import { mixPose } from './moves.js';
import { applyEmotions, emotionBones } from './emotion.js';
import { dressRig, swing, LOOKS, outfitOf } from './wear.js';
import { skinUrl } from './skin.js';

const smooth = (p) => p * p * (3 - 2 * p); const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const outfits = Object.fromEntries(Object.entries(LOOKS).map(([k, [title]]) => [k, title]));

export class Sahnacha {
  /** o.seq — [[harakat, boshi, davomiyligi]…]; o.frame — { y, dist, fov, x } kamera */
  constructor(canvas, o = {}) {
    this.o = o; this.canvas = canvas; this.t = 0; this.turn = o.turn ?? -0.32; this.spin = 0; this.look = [0, 0]; this.aim = [0, 0]; this.emo = null; this.old = null; this.clock = 0; this.k = 1; this.squash = 1;
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(o.frame?.fov || 26, 1, 0.1, 60);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x9fb6e0, 1.9);
    const key = this.key = new THREE.DirectionalLight(0xffffff, 2.5); key.position.set(-3.2, 5.6, 4.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 3; key.shadow.blurSamples = 8; key.shadow.bias = -0.0004;
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -2.2, near: 1, far: 16 }); key.target.position.set(0, 0.9, 0);
    const rim = this.rim = new THREE.DirectionalLight(0x9cc4ff, 2.2); rim.position.set(3.6, 3, -4.5);
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ color: 0x0a2a6e, opacity: 0.24 })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    this.scene.add(this.hemi, key, key.target, rim, this.floor);
    this.rig = new Rig(); this.scene.add(this.rig.object);
    this.size(); new ResizeObserver(() => this.size()).observe(canvas.parentElement);
    this.hold(o.grab || canvas); this.ready = this.dress(o.skin || 'kok', null);
  }

  night(on) { this.hemi.intensity = on ? 0.85 : 1.9; this.hemi.groundColor.set(on ? 0x16316e : 0x9fb6e0); this.key.intensity = on ? 2.7 : 2.5; this.rim.intensity = on ? 5.5 : 2.2; this.floor.material.color.set(on ? 0x000000 : 0x0a2a6e); this.floor.material.opacity = on ? 0.5 : 0.24; this.once(); }

  async dress(skin, look) {
    this.skin = skin; this.outfit = look; const n = this.n = (this.n || 0) + 1; const outfit = look ? outfitOf(LOOKS[look][1]) : undefined;
    await dressRig(this.rig, skinUrl({ skin: { type: 'flick', value: skin } }), outfit, '#2f7bff'); if (n !== this.n) return this.dress(this.skin, this.outfit);
    this.rig.object.traverse((m) => { if (m.isMesh) m.receiveShadow = true; }); this.squash = 0.93; this.once();
  }

  face(id) { this.old = this.emo; this.emo = id ? { id, at: this.clock } : null; if (this.old) this.old.end = this.clock; this.once(); }

  size() {
    const b = this.canvas.parentElement; const w = b.clientWidth; const h = b.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 2) * (this.q || 1);
    this.R.setPixelRatio(d); this.R.setSize(w, h, false); const f = this.o.frame || {}; const a = w / h; this.cam.aspect = a;
    const dist = (f.dist || 6.2) * Math.max(1, (f.min || 0.74) / a); this.cam.position.set(0, f.high ?? 1.35, dist); this.cam.lookAt(0, f.y ?? 0.98, 0);
    this.cam.setViewOffset(w, h, -(f.x || 0) * w, 0, w, h); this.cam.updateProjectionMatrix(); this.once();
  }

  hold(el) {
    let x = 0; let on = false; el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', (e) => { on = true; x = e.clientX; this.spin = 0; el.setPointerCapture(e.pointerId); el.classList.add('held'); });
    el.addEventListener('pointermove', (e) => { if (!on) return; const d = (e.clientX - x) * 0.011; x = e.clientX; this.turn += d; this.spin = d; this.once(); });
    const up = () => { on = false; el.classList.remove('held'); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = this.canvas.getBoundingClientRect(); const cx = r.left + r.width * (0.5 + (this.o.frame?.x || 0)); const cy = r.top + r.height * 0.3; this.aim = [clamp((e.clientX - cx) / innerWidth * 1.6, -1, 1), clamp((e.clientY - cy) / innerHeight * 1.5, -1, 1)]; }, { passive: true });
  }

  /** Ketma-ketlikning t vaqtdagi pozasi; bloklar orasi silliq. */
  at(t) {
    const S = this.o.seq; const one = (b, tau) => motionPose(b[0], tau, Math.min(1, tau / b[2]), { tau: Math.min(tau, b[2]), len: b[2], seed: 0.4 });
    if (!S) return motionPose('erkin_turish', this.clock, 0, { tau: this.clock % 1000, len: 1000, seed: 0.4 });
    let i = S.length - 1; while (i > 0 && t < S[i][1]) i--; const b = S[i]; const L = t - b[1]; const ps = one(b, L); const M = 0.28;
    if (L >= M) return ps; const q = S[(i + S.length - 1) % S.length]; return mixPose(one(q, q[2]), ps, smooth(L / M));
  }

  draw(dt = 0) {
    this.clock += dt; const calm = this.o.seq ? 0.45 : 1; for (const i of [0, 1]) this.look[i] += (this.aim[i] - this.look[i]) * Math.min(1, dt * 7);
    if (Math.abs(this.spin) > 0.0004) { this.turn += this.spin * dt * 60; this.spin *= 0.94 ** (dt * 60); }
    let ps = this.at(this.t); const list = [];
    if (this.emo) list.push({ id: this.emo.id, w: smooth(clamp((this.clock - this.emo.at) / 0.22, 0, 1)), k: 1, t: this.clock - this.emo.at });
    if (this.old) { const w = 1 - smooth(clamp((this.clock - this.old.end) / 0.22, 0, 1)); if (w > 0) list.push({ id: this.old.id, w, k: 1, t: this.clock - this.old.at }); else this.old = null; }
    let f = list.length ? applyEmotions(ps.face, list, -1, this.clock) : { ...ps.face };
    const facing = Math.max(0, Math.cos(this.turn)) * calm; f = { ...f, hy: (f.hy || 0) + this.look[0] * 34 * facing, hx: (f.hx || 0) + this.look[1] * 20 * facing };
    ps = { ...ps, face: f }; this.rig.setPose(ps); emotionBones(this.rig, f); swing(this.rig, this.clock, 0);
    this.squash += (1 - this.squash) * Math.min(1, dt * 9); this.rig.object.scale.set(2 - this.squash, this.squash, 2 - this.squash); this.rig.object.rotation.y = this.turn;
    this.R.render(this.scene, this.cam); this.o.onTime?.(this.t);
  }

  once() { if (!this.on && !this.wait) { this.wait = requestAnimationFrame(() => { this.wait = 0; if (!this.on) this.draw(0.0001); }); } }
  /** Kompyuter ulgurmasa, chizish o'lchami o'zi kichrayadi (ko'pi bilan ikki marta). */
  pace(ms) {
    if (ms > 250) return; const p = this.p ||= { n: -30, s: 0 }; if (++p.n <= 0) return; p.s += ms; if (p.n < 45) return;
    if (p.s / p.n > 25 && (this.q || 1) > 0.5) { this.q = Math.max(0.5, (this.q || 1) - 0.25); this.size(); } this.p = null;
  }
  play() { if (this.on) return; this.on = true; let last = performance.now(); const step = (now) => { if (!this.on) return; this.pace(now - last); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (this.o.seq && !this.still) this.t = (this.t + dt) % this.o.dur; this.draw(dt); requestAnimationFrame(step); }; requestAnimationFrame(step); }
  stop() { this.on = false; }
}
