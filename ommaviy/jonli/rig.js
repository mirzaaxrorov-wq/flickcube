// Bukiladigan Minecraft qahramoni (Mine-imator uslubida): tirsak, tizza va bel o'rtasidan yumaloq bo'lib bukiladi.
// Minecraft o'lchamlari va 64x64 skin tartibi saqlangan. Har bir qo'l-oyoq 12 bo'lakdan iborat: bo'g'in atrofidagi
// bo'laklar burchakning bir qismiga aylanadi (yoy), shuning uchun tirsak siqilmaydi.
// Modda aynan shu hisob: mod/.../play/BendyRenderer.java
import * as THREE from 'three';
import { buildFace, readSkin, moving, LOOK_KEYS } from './face.js';
import { cleanFace } from './emotion.js';
import { armorTexture, loadItems, mcState } from './mcitems.js';

export const PX = 1 / 16;

// suyak: [ota, joylashuv (piksel, otaga nisbatan)]
const BONE_DEFS = {
  root:  [null, [0, 0, 0]],
  torso: ['root', [0, 12, 0]],
  chest: ['torso', [0, 6, 0]],
  head:  ['chest', [0, 6, 0]],
  armR:  ['chest', [-6, 4, 0]],
  foreR: ['armR', [0, -4, 0]],
  armL:  ['chest', [6, 4, 0]],
  foreL: ['armL', [0, -4, 0]],
  legR:  ['root', [-2, 12, 0]],
  shinR: ['legR', [0, -6, 0]],
  legL:  ['root', [2, 12, 0]],
  shinL: ['legL', [0, -6, 0]],
};
export const BONES = Object.keys(BONE_DEFS);

// suyaklarning dam holatidagi joyi (model fazosi, piksel)
const REST = {};
for (const [n, [parent, p]] of Object.entries(BONE_DEFS)) {
  const base = parent ? REST[parent] : [0, 0, 0];
  REST[n] = [base[0] + p[0], base[1] + p[1], base[2] + p[2]];
}

export const BONE_LABELS = {
  root: 'Butun tana', torso: 'Bel (pastki tana)', chest: "Ko'krak (yuqori tana)", head: 'Bosh',
  armR: "O'ng yelka", foreR: "O'ng bilak", armL: 'Chap yelka', foreL: 'Chap bilak',
  legR: "O'ng son", shinR: "O'ng boldir", legL: 'Chap son', shinL: 'Chap boldir',
};
/** Bukilish suyaklari (pastki yarmi) — muharrirda "Bukilish" slayderi chiqadi. */
export const BEND_BONES = ['chest', 'foreR', 'foreL', 'shinR', 'shinL'];
export const MIRROR = { armR: 'armL', armL: 'armR', foreR: 'foreL', foreL: 'foreR', legR: 'legL', legL: 'legR', shinR: 'shinL', shinL: 'shinR' };

/** Bukilish yoyining yarim uzunligi (piksel) va bo'laklar soni — BendyRenderer.java bilan bir xil. */
const BEND_HALF = 3;
const SEGS = 12;

// Qism: o'lcham, markaz (model fazosi, piksel), skin UV boshi, yuqori/pastki suyak, bo'g'in balandligi
const PARTS = [
  { name: 'head', size: [8, 8, 8], center: [0, 28, 0], uv: [0, 0], over: [32, 0], bones: ['head'] },
  { name: 'body', size: [8, 12, 4], center: [0, 18, 0], uv: [16, 16], over: [16, 32], bones: ['chest', 'torso'], joint: 18 },
  { name: 'armR', size: [4, 12, 4], center: [-6, 18, 0], uv: [40, 16], over: [40, 32], bones: ['armR', 'foreR'], joint: 18 },
  { name: 'armL', size: [4, 12, 4], center: [6, 18, 0], uv: [32, 48], over: [48, 48], legacy: [40, 16], bones: ['armL', 'foreL'], joint: 18 },
  { name: 'legR', size: [4, 12, 4], center: [-2, 6, 0], uv: [0, 16], over: [0, 32], bones: ['legR', 'shinR'], joint: 6 },
  { name: 'legL', size: [4, 12, 4], center: [2, 6, 0], uv: [16, 48], over: [0, 48], legacy: [0, 16], bones: ['legL', 'shinL'], joint: 6 },
];

/** Zirh: qaysi qismda, 64×32 rasmdagi UV boshi, kattalashish. */
const ARMOR_PARTS = {
  helmet: [['head', [0, 0], 2], ['head', [32, 0], 3]],
  plate: [['body', [16, 16], 2.02], ['armR', [40, 16], 2], ['armL', [40, 16], 2]],
  greaves: [['body', [16, 16], 1.02], ['legR', [0, 16], 1], ['legL', [0, 16], 1]],
  boots: [['legR', [0, 16], 1.9], ['legL', [0, 16], 1.9]],
};

function loadImage(src) {
  if (typeof src !== 'string') return src; // tayyor tuval (kiyim kiydirilgan skin)
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Minecraft 64x64 skin bo'yicha UV; heightSegments bilan ham to'g'ri ishlaydi (affine qayta xaritalash). */
function skinBox(size, center, uv, texH, inflate, bend, mirror = false) {
  const [w, h, d] = size;
  const segs = bend ? SEGS : 1;
  const geo = new THREE.BoxGeometry((w + inflate) * PX, (h + inflate) * PX, (d + inflate) * PX, 1, segs, 1);
  geo.translate(center[0] * PX, center[1] * PX, center[2] * PX);
  const [u, v] = uv;
  // yuz tartibi: +x(chap), -x(o'ng), +y(tepa), -y(past), +z(old), -z(orqa)
  const rects = [
    [u + d + w, v + d, d, h], [u, v + d, d, h], [u + d, v, w, d],
    [u + d + w, v, w, d], [u + d, v + d, w, h], [u + 2 * d + w, v + d, w, h],
  ];
  if (mirror) { const r = rects[0]; rects[0] = rects[1]; rects[1] = r; } // chap qo'l-oyoq zirhi — o'ngining aksi
  const counts = [2 * (segs + 1), 2 * (segs + 1), 4, 4, 2 * (segs + 1), 2 * (segs + 1)];
  const uvAttr = geo.attributes.uv;
  let vi = 0;
  rects.forEach(([x, y, fw, fh], f) => {
    const e = inflate ? 0.16 : 0.04; // chetdagi qo'shni piksel oqib chiqmasin (tekislashda)
    const u0 = (x + e) / 64; const u1 = (x + fw - e) / 64;
    const vt = 1 - (y + e) / texH; const vb = 1 - (y + fh - e) / texH;
    for (let k = 0; k < counts[f]; k++, vi++) {
      const su = mirror ? 1 - uvAttr.getX(vi) : uvAttr.getX(vi); const sv = uvAttr.getY(vi);
      uvAttr.setXY(vi, u0 + su * (u1 - u0), vb + sv * (vt - vb));
    }
  });
  uvAttr.needsUpdate = true;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
  return geo;
}

const _inv = new THREE.Matrix4();
const _v = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _id = new THREE.Quaternion();

export class Rig {
  /** object — dunyoga qo'yiladigan guruh; inner — yiqilish/sakrash uchun; bones — nom → THREE.Bone */
  constructor() {
    this.object = new THREE.Group();
    this.inner = new THREE.Group();
    this.object.add(this.inner);
    this.bones = {};
    for (const [name, [parent, p]] of Object.entries(BONE_DEFS)) {
      const b = new THREE.Bone();
      b.name = name;
      b.position.set(p[0] * PX, p[1] * PX, p[2] * PX);
      this.bones[name] = b;
      (parent ? this.bones[parent] : this.inner).add(b);
    }
    this.boneList = BONES.map((n) => this.bones[n]);
    this.meshes = [];
    this.face = { eyeL: 0, eyeR: 0, mouth: 0 };
    this.look = null; // tanlangan ko'z/og'iz (face.js); null — skinning o'z yuzi
    this.skinFace = undefined; // skindan o'qilgan teri, ko'z va qosh rangi (ifoda uchun)
    this.lookMesh = new THREE.Mesh(new THREE.BufferGeometry(), [
      new THREE.MeshLambertMaterial({ vertexColors: true }), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })]);
    this.lookMesh.frustumCulled = false;
    this.lookMesh.visible = false;
    this.bones.head.add(this.lookMesh);
    // har chizishdan oldin suyaklar bo'yicha shaklni yangilaymiz (Mine-imator yoyi)
    const rig = this;
    const base = this.object.updateMatrixWorld.bind(this.object);
    this.object.updateMatrixWorld = function updateMatrixWorld(force) {
      base(force);
      rig.deform();
    };
    this.object.updateMatrixWorld(true);
  }

  async setSkin(url, fallbackColor = '#2f7de1') {
    const img = url ? await loadImage(url) : null;
    for (const m of this.meshes) { m.removeFromParent(); m.geometry.dispose(); }
    this.meshes = [];
    const texH = img && img.height === 32 ? 32 : 64;
    const legacy = texH === 32;
    this.skinFace = img ? readSkin(img) : undefined;
    this.lookKey = null;
    let mat; let over = null;
    if (img) {
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      mat = new THREE.MeshLambertMaterial({ map: tex });
      over = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    } else {
      mat = new THREE.MeshLambertMaterial({ color: fallbackColor });
    }
    for (const part of PARTS) {
      const uv = legacy && part.legacy ? part.legacy : part.uv;
      const bend = part.joint != null;
      const add = (geo, material, overlay) => {
        const mesh = new THREE.Mesh(geo, material);
        mesh.frustumCulled = false;
        mesh.castShadow = !overlay;
        mesh.userData = { part: part.name, bones: part.bones, overlay };
        this.prepare(mesh, part);
        this.object.add(mesh);
        this.meshes.push(mesh);
      };
      add(skinBox(part.size, part.center, uv, texH, 0, bend), mat, false);
      if (over && !(legacy && part.name !== 'head')) {
        add(skinBox(part.size, part.center, part.over, texH, part.name === 'head' ? 1 : 0.5, bend), over, true);
      }
    }
    this.buildLook();
    this.object.updateMatrixWorld(true);
  }

  /** Minecraft zirhi (rasmi foydalanuvchining o'yinidan). list: { helmet|plate|greaves|boots: { id, c } }. BendyRenderer.armor bilan bir xil. */
  setArmor(list) {
    this.armorList = list || null;
    for (const m of this.armor || []) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
    this.armor = [];
    if (!list || !Object.keys(list).length) return;
    if (mcState() !== 'ready') { loadItems().then((s) => { if (s === 'ready' && this.armorList === list) { this.setArmor(list); this.onArmor?.(); } }); return; }
    for (const [slot, it] of Object.entries(list)) {
      const map = armorTexture(it.id, slot === 'greaves' ? 2 : 1, it.c?.[0]); if (!map) continue;
      for (const [name, uv, inflate] of ARMOR_PARTS[slot]) {
        const part = PARTS.find((p) => p.name === name); const bend = part.joint != null;
        const mesh = new THREE.Mesh(skinBox(part.size, part.center, uv, 32, inflate, bend, name.endsWith('L')), new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide }));
        mesh.frustumCulled = false; mesh.castShadow = true; mesh.userData = { part: name, bones: part.bones, overlay: true };
        this.prepare(mesh, part); this.object.add(mesh); this.armor.push(mesh);
      }
    }
    this.object.updateMatrixWorld(true);
  }

  /** Har bir uchi uchun: qaysi suyak(lar)ga bog'liq va bukilish og'irligi. */
  prepare(mesh, part) {
    const pos = mesh.geometry.attributes.position;
    const n = pos.count;
    const rest = new Float32Array(pos.array);
    const w = new Float32Array(n);
    let parent; let child; let flip = false;
    if (part.joint != null) {
      const [upper, lower] = part.bones;
      // qo'l-oyoqda pastki suyak — bola; tanada esa ko'krak (yuqori) bola
      if (BONE_DEFS[lower][0] === upper) { parent = upper; child = lower; } else { parent = lower; child = upper; flip = true; }
      for (let i = 0; i < n; i++) {
        const y = rest[i * 3 + 1] / PX;
        const k = THREE.MathUtils.clamp((part.joint + BEND_HALF - y) / (2 * BEND_HALF), 0, 1); // 0 — yuqori, 1 — pastki
        w[i] = flip ? 1 - k : k;
      }
    } else {
      parent = part.bones[0];
    }
    mesh.userData.deform = { rest, w, parent, child, flip };
  }

  /** Suyaklar bo'yicha uchlarni joylashtiradi (Mine-imator yoyi: bo'laklar burchakning bir qismiga aylanadi). */
  deform() {
    if (!this.meshes.length) return;
    _inv.copy(this.object.matrixWorld).invert();
    const local = {};
    const boneLocal = (name) => {
      if (!local[name]) local[name] = new THREE.Matrix4().multiplyMatrices(_inv, this.bones[name].matrixWorld);
      return local[name];
    };
    for (const mesh of this.armor?.length ? [...this.meshes, ...this.armor] : this.meshes) {
      const { rest, w, parent, child } = mesh.userData.deform;
      const pos = mesh.geometry.attributes.position;
      const arr = pos.array;
      const MP = boneLocal(parent);
      const RP = REST[parent];
      if (!child) {
        for (let i = 0; i < arr.length; i += 3) {
          _v.set(rest[i] - RP[0] * PX, rest[i + 1] - RP[1] * PX, rest[i + 2] - RP[2] * PX).applyMatrix4(MP);
          arr[i] = _v.x; arr[i + 1] = _v.y; arr[i + 2] = _v.z;
        }
      } else {
        const RC = REST[child];
        const qc = this.bones[child].quaternion;
        const jx = (RC[0] - RP[0]) * PX; const jy = (RC[1] - RP[1]) * PX; const jz = (RC[2] - RP[2]) * PX;
        // surilgan pastki yarmi: bo'g'in atrofi cho'ziladi
        const cp = this.bones[child].position; const D = BONE_DEFS[child][1]; const sx = cp.x - D[0] * PX; const sy = cp.y - D[1] * PX; const sz = cp.z - D[2] * PX;
        let lastW = -1;
        for (let i = 0, vi = 0; i < arr.length; i += 3, vi++) {
          const k = w[vi];
          if (k !== lastW) { _q.copy(_id).slerp(qc, k); lastW = k; }
          _v.set(rest[i] - RC[0] * PX, rest[i + 1] - RC[1] * PX, rest[i + 2] - RC[2] * PX)
            .applyQuaternion(_q);
          _v.x += jx + sx * k; _v.y += jy + sy * k; _v.z += jz + sz * k;
          _v.applyMatrix4(MP);
          arr[i] = _v.x; arr[i + 1] = _v.y; arr[i + 2] = _v.z;
        }
      }
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    }
  }

  /** Raycast natijasidan suyak nomini topadi (bukilish og'irligi bo'yicha). */
  boneFromHit(hit) {
    const mesh = hit.object;
    const bones = mesh.userData.bones;
    if (!bones) return null;
    if (bones.length === 1) return bones[0];
    const { w, flip } = mesh.userData.deform;
    const { a, b, c } = hit.face;
    const lower = (w[a] + w[b] + w[c]) / 3;
    const isLower = flip ? lower < 0.5 : lower > 0.5;
    return isLower ? bones[1] : bones[0];
  }

  resetPose() {
    for (const b of this.boneList) { b.quaternion.identity(); this.setShift(b.name, null); }
    this.setFace(null);
  }

  /** A'zoning o'z joyidan siljishi, piksel (ota suyagi o'qlari bo'yicha). */
  shift(name) { const d = BONE_DEFS[name][1]; const p = this.bones[name].position; return [p.x / PX - d[0], p.y / PX - d[1], p.z / PX - d[2]]; }

  setShift(name, v) { const d = BONE_DEFS[name][1]; this.bones[name].position.set((d[0] + (v?.[0] || 0)) * PX, (d[1] + (v?.[1] || 0)) * PX, (d[2] + (v?.[2] || 0)) * PX); }

  getPose() {
    const q = {};
    for (const n of BONES) q[n] = this.bones[n].quaternion.toArray().map((x) => Math.round(x * 1e5) / 1e5);
    const p = this.bones.root.position;
    const shift = {};
    for (const n of BONES) if (n !== 'root') { const v = this.shift(n).map((x) => Math.round(x * 100) / 100); if (v.some(Boolean)) shift[n] = v; }
    const pose = { pos: [p.x, p.y, p.z].map((x) => Math.round(x * 1e4) / 1e4), q };
    if (Object.keys(shift).length) pose.p = shift;
    const f = cleanFace(this.face);
    if (f) pose.face = f;
    return pose;
  }

  setPose(pose) {
    if (!pose) return;
    for (const n of BONES) {
      const a = pose.q?.[n];
      if (a) this.bones[n].quaternion.fromArray(a); else this.bones[n].quaternion.identity();
      if (n !== 'root') this.setShift(n, pose.p?.[n]);
    }
    const p = pose.pos || [0, 0, 0];
    this.bones.root.position.set(p[0], p[1], p[2]);
    this.setFace(pose.face);
  }

  /** Yuz ifodasi: eyeL/eyeR — ko'z yumilishi (0..1), mouth — og'iz ochilishi (0..1), qolgani — emotion.js FACE_KEYS. */
  setFace(face) {
    this.face = { ...face, eyeL: face?.eyeL || 0, eyeR: face?.eyeR || 0, mouth: face?.mouth || 0 };
    this.buildLook();
  }

  /** Tanlangan ko'z/og'iz sozlamasi (face.js) yoki null. */
  setLook(look) {
    if ((look || null) === this.look) return;
    this.look = look || null;
    this.lookKey = null;
    this.buildLook();
  }

  /** Tanlangan yuz shaklini quradi; faqat ifoda sezilarli o'zgarganda. */
  buildLook() {
    const f = this.face;
    this.lookMesh.visible = !!this.look || moving(f);
    if (!this.lookMesh.visible) { this.lookKey = null; return; }
    const key = `${LOOK_KEYS.map((k) => Math.round((f[k] || 0) * 100))}`;
    if (key === this.lookKey) return;
    this.lookKey = key;
    const quads = buildFace(this.look, f, this.skinFace).sort((a, b) => a.glow - b.glow);
    const pos = new Float32Array(quads.length * 18); const nor = new Float32Array(quads.length * 18); const col = new Float32Array(quads.length * 18);
    const c = new THREE.Color();
    quads.forEach((q, i) => {
      c.setHex(q.c);
      [0, 1, 2, 0, 2, 3].forEach((v, k) => {
        const o = i * 18 + k * 3;
        for (let j = 0; j < 3; j++) { pos[o + j] = q.v[v * 3 + j] * PX; nor[o + j] = q.n[j]; }
        col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
      });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const plain = quads.filter((q) => !q.glow).length * 6;
    geo.addGroup(0, plain, 0);
    geo.addGroup(plain, quads.length * 6 - plain, 1);
    this.lookMesh.geometry.dispose();
    this.lookMesh.geometry = geo;
  }

  /** Oyoqlar yerga tegib tursin: eng past nuqta y=0 bo'ladi. */
  groundAlign() {
    this.bones.root.position.y = 0;
    this.object.updateMatrixWorld(true);
    const tmp = new THREE.Vector3();
    let minY = Infinity;
    for (const n of ['shinR', 'shinL']) {
      // boldir uchi: suyakdan 6 px pastda
      tmp.set(0, -6 * PX, 0).applyMatrix4(this.bones[n].matrixWorld);
      this.inner.worldToLocal(tmp);
      minY = Math.min(minY, tmp.y);
    }
    if (Number.isFinite(minY)) this.bones.root.position.y = -minY;
  }
}
