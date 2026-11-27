/* P-20: the real-time 3D robot. Reads scroll progress from window.P20 (set up in app.js) and draws the story. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const P = window.P20;
const stage = document.getElementById('stage');
const canvas = document.getElementById('scene');
const bubble = document.getElementById('bubble');
const tagEl = document.getElementById('tag');
const reduce = P.reduce;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { P.fail(); throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 1.7, 10);
camera.lookAt(0, 1.7, 0);

const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 5, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0xcdeedb, 0.9); rim.position.set(-5, 3, -3); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9a90, 0.35));

/* materials */
const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xF1F0E9, roughness: .36, metalness: 0, clearcoat: .7, clearcoatRoughness: .22 });
const moss = new THREE.MeshPhysicalMaterial({ color: 0x2E6B4E, roughness: .3, metalness: .45, clearcoat: .6, clearcoatRoughness: .2 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x0C120F, roughness: .1, metalness: .1, clearcoat: 1, clearcoatRoughness: .04 });
const dark = new THREE.MeshStandardMaterial({ color: 0x1F2823, roughness: .55, metalness: .2 });
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2a3530, toneMapped: false });
const bulbMat = new THREE.MeshBasicMaterial({ color: 0x2a3530, toneMapped: false });
const C = { off: new THREE.Color('#26312B'), amber: new THREE.Color('#F2C76B'), mint: new THREE.Color('#9BE3B6'), red: new THREE.Color('#FF8E99') };

const rb = (w, h, d, r, s = 5) => new RoundedBoxGeometry(w, h, d, s, r);
const mesh = (g, m) => new THREE.Mesh(g, m);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);

/* ---------- the robot ---------- */
const bot = new THREE.Group(); scene.add(bot);
const rig = new THREE.Group(); bot.add(rig);
const parts = [];
function part(obj, ep, er) { parts.push({ obj, home: obj.position.clone(), hr: obj.rotation.clone(), ep: new THREE.Vector3(...ep), er: new THREE.Euler(...er) }); }

const bodyG = new THREE.Group(); rig.add(bodyG);
const body = mesh(rb(1.5, 1.25, 1.1, .34), ceramic); body.position.y = 1.15; bodyG.add(body);
const belly = mesh(rb(.72, .34, .06, .1), glass); belly.position.set(0, 1.08, .55); bodyG.add(belly);
const leds = [-.18, 0, .18].map(x => { const m = new THREE.MeshBasicMaterial({ color: 0x9BE3B6, toneMapped: false }); const l = mesh(new THREE.SphereGeometry(.04, 16, 12), m); l.position.set(x, 1.08, .59); bodyG.add(l); return l; });
part(bodyG, [0, -.1, 0], [.15, -.6, .08]);

const neck = mesh(new THREE.CylinderGeometry(.17, .21, .26, 28), dark); neck.position.set(0, 1.86, 0); rig.add(neck);
part(neck, [.35, 2.35, .6], [.9, .2, .5]);

const headG = new THREE.Group(); headG.position.set(0, 2.5, 0); rig.add(headG);
part(headG, [.45, 3.05, .25], [.5, .75, .3]);
const headLook = new THREE.Group(); headG.add(headLook);
headLook.add(mesh(rb(1.75, 1.2, 1.25, .4), ceramic));
const face = new THREE.Group(); face.position.set(0, 0, .6); headLook.add(face);
face.add(mesh(rb(1.4, .84, .1, .14), glass));
const eyeGeo = rb(.2, .3, .05, .09, 4);
const eyeL = mesh(eyeGeo, eyeMat); eyeL.position.set(-.3, .06, .055); face.add(eyeL);
const eyeR = mesh(eyeGeo, eyeMat); eyeR.position.set(.3, .06, .055); face.add(eyeR);
const mouth = mesh(rb(.28, .055, .05, .025, 3), eyeMat); mouth.position.set(0, -.2, .055); face.add(mouth);
part(face, [0, .05, 1.25], [.2, -.3, .1]);
const earGeo = new THREE.CylinderGeometry(.17, .17, .16, 28);
const earL = mesh(earGeo, moss); earL.rotation.z = Math.PI / 2; earL.position.x = -.94; headLook.add(earL);
const earR = mesh(earGeo, moss); earR.rotation.z = Math.PI / 2; earR.position.x = .94; headLook.add(earR);
part(earL, [-1.55, .25, .3], [.6, .4, Math.PI / 2 + .9]);
part(earR, [1.6, -.15, -.2], [-.4, .3, Math.PI / 2 - .8]);
const antG = new THREE.Group(); antG.position.set(0, .6, 0); headLook.add(antG);
const stalk = mesh(new THREE.CylinderGeometry(.03, .03, .42, 12), dark); stalk.position.y = .2; antG.add(stalk);
const bulb = mesh(new THREE.SphereGeometry(.1, 24, 16), bulbMat); bulb.position.y = .46; antG.add(bulb);
part(antG, [.3, 1.25, -.2], [0, 0, .7]);

function arm(side) {
  const g = new THREE.Group(); g.position.set(side * .95, 1.55, 0); rig.add(g);
  const pose = new THREE.Group(); g.add(pose);
  const upper = mesh(new THREE.CapsuleGeometry(.15, .5, 8, 16), ceramic); upper.position.y = -.36; pose.add(upper);
  const hand = mesh(new THREE.SphereGeometry(.18, 28, 20), moss); hand.position.y = -.76; pose.add(hand);
  pose.rotation.z = side * .15;
  return { g, pose };
}
const armL = arm(-1), armR = arm(1);
part(armL.g, [-2.05, 1.85, .4], [.2, .5, -.9]);
part(armR.g, [2.0, 1.6, -.4], [.4, -.3, 1.0]);

const baseG = new THREE.Group(); baseG.position.set(0, .32, 0); rig.add(baseG);
const ring = mesh(new THREE.TorusGeometry(.48, .07, 16, 56), moss); ring.rotation.x = Math.PI / 2; baseG.add(ring);
const glowMat = new THREE.MeshBasicMaterial({ color: 0x9BE3B6, transparent: true, opacity: .25, toneMapped: false, depthWrite: false });
const glow = mesh(new THREE.CircleGeometry(.46, 48), glowMat); glow.rotation.x = -Math.PI / 2; glow.position.y = -.02; baseG.add(glow);
part(baseG, [0, -.25, .1], [.5, 0, .15]);

/* soft floor shadow */
const shTex = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(18,28,22,.42)'); gr.addColorStop(1, 'rgba(18,28,22,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
const shadow = mesh(new THREE.PlaneGeometry(3.2, 3.2), shMat); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0; bot.add(shadow);

/* armor */
const armor = [];
function plate(geo, parent, home, hr, from, fr) {
  const m = mesh(geo, moss); m.position.set(...home); m.rotation.set(...hr); m.visible = false; parent.add(m);
  armor.push({ m, home: new THREE.Vector3(...home), hr: new THREE.Euler(...hr), from: new THREE.Vector3(...from), fr: new THREE.Euler(...fr) });
  return m;
}
const chest = plate(rb(1.16, .78, .12, .1), rig, [0, 1.12, .6], [0, 0, 0], [-3.6, 1.6, 1.4], [0, 1.2, .8]);
plate(rb(.52, .22, .64, .1), rig, [-.95, 1.84, 0], [0, 0, .28], [-3.3, 3.5, 0], [0, 0, 1.6]);
plate(rb(.52, .22, .64, .1), rig, [.95, 1.84, 0], [0, 0, -.28], [3.3, 3.5, 0], [0, 0, -1.6]);
plate(rb(.95, .1, 1.0, .05), headLook, [0, .63, 0], [0, 0, 0], [0, 2.4, 0], [0, 1.4, 0]);
const badgeTex = canvasTex(512, 144, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 30); g.fillStyle = '#0C120F'; g.fill(); g.fillStyle = '#9BE3B6'; g.beginPath(); g.arc(56, h / 2, 13, 0, Math.PI * 2); g.fill(); g.font = '600 52px "JetBrains Mono", monospace'; g.textBaseline = 'middle'; g.fillText('P-20 · LIVE', 92, h / 2 + 3); });
const badge = mesh(new THREE.PlaneGeometry(.86, .242), new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, toneMapped: false }));
badge.position.set(0, 0, .065); badge.visible = false; chest.add(badge);

/* shield */
const shield = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.15, 1)), new THREE.LineBasicMaterial({ color: 0x9BE3B6, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
shield.position.set(0, 1.85, 0); bot.add(shield);

/* knowledge cards */
const LABELS = ['SOPs', 'Rate card', 'Shipments', 'Emails', 'Tools · APIs'];
const cards = LABELS.map((label, i) => {
  const tex = canvasTex(512, 320, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 34); g.fillStyle = '#F7F8F3'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#225840'; g.fillRect(0, 0, w, 64); g.restore();
    g.fillStyle = 'rgba(255,255,255,.55)'; [40, 70, 100].forEach(x => { g.beginPath(); g.arc(x, 34, 9, 0, Math.PI * 2); g.fill(); });
    g.fillStyle = '#17201B'; g.font = '600 50px "JetBrains Mono", monospace'; g.textBaseline = 'alphabetic'; g.fillText(label, 40, 148);
    g.fillStyle = '#CAD2C7'; [196, 232, 268].forEach((y, k) => { rr(g, 40, y, [380, 300, 340][k], 16, 8); g.fill(); });
  });
  const m = mesh(new THREE.PlaneGeometry(1.0, .625), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
  m.visible = false; bot.add(m); return m;
});

/* clueless question marks */
const qTex = canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#E9B94F'; g.font = 'italic 400 150px "Instrument Serif", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, h / 2 + 8); });
const qms = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(.38, .475, 1); s.visible = false; bot.add(s); return s; });

/* attacks */
const attacks = [];
function pill(text) {
  const font = '600 46px "JetBrains Mono", monospace';
  const m = document.createElement('canvas').getContext('2d'); m.font = font;
  const w = Math.ceil(m.measureText(text).width) + 80, h = 100;
  const tex = canvasTex(w, h, (g) => { rr(g, 3, 3, w - 6, h - 6, 46); g.fillStyle = '#2A1418'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#FF8E99'; g.stroke(); g.fillStyle = '#FFB3BA'; g.font = font; g.textBaseline = 'middle'; g.fillText(text, 40, h / 2 + 2); });
  return { tex, aspect: w / h };
}
let shieldFlash = 0, redT = -10, tagPoint = null;
P.onAttack = phrase => {
  const { tex, aspect } = pill(phrase);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
  const hgt = layout.narrow ? .26 : .3; s.scale.set(hgt * aspect, hgt, 1);
  bot.add(s);
  attacks.push({ s, t0: clock.elapsedTime, hit: false, w: hgt * aspect, narrow: layout.narrow });
};

/* ---------- layout, input ---------- */
const layout = { x: 0, y: 0, s: 1, narrow: false };
let W = 1, H = 1;
function resize() {
  W = stage.clientWidth; H = stage.clientHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  layout.narrow = W < 760 || W / H < 0.9;
  camera.fov = layout.narrow ? 38 : 32;
  camera.updateProjectionMatrix();
  const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 10, vw = vh * camera.aspect;
  if (layout.narrow) {
    layout.s = clamp(vw / 4.9, .5, .7); layout.x = 0;
    layout.y = (1.7 + vh / 2 - vh * .36) - 1.8 * layout.s;
  } else {
    layout.s = 1; layout.x = vw * .19; layout.y = -.12;
  }
  bubble.classList.toggle('narrow', layout.narrow);
}
resize();
new ResizeObserver(resize).observe(stage);

const ptr = { x: 0, y: 0 };
addEventListener('pointermove', e => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let assembled = 0, pokeT = -10;
function hitBot(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObject(rig, true).length > 0;
}
canvas.addEventListener('pointerdown', e => { if (assembled > .9 && hitBot(e)) { pokeT = clock.elapsedTime; P.poke(); } });
let hoverPending = false;
canvas.addEventListener('pointermove', e => {
  if (hoverPending) return; hoverPending = true;
  requestAnimationFrame(() => { hoverPending = false; canvas.style.cursor = (assembled > .9 && hitBot(e)) ? 'pointer' : 'default'; });
});

const v3 = new THREE.Vector3();
function toScreen(x, y, z) { v3.set(x, y, z); bot.localToWorld(v3); v3.project(camera); return { x: (v3.x * .5 + .5) * W, y: (-v3.y * .5 + .5) * H }; }

let visible = true;
new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(stage);

/* ---------- animate ---------- */
const clock = new THREE.Clock();
const tmpC = new THREE.Color();
let nextBlink = 2, blinkAt = -1, first = true;
const motion = reduce ? 0 : 1;

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), .05);
  const t = clock.elapsedTime;
  if (!visible && !first) return;
  const p = P.p;

  bot.position.set(layout.x, layout.y, 0);
  bot.scale.setScalar(layout.s);

  /* 0 → assembled */
  const A = E.io(seg(p, .03, .19)); assembled = A;
  const d = 1 - A;
  parts.forEach((pt, i) => {
    pt.obj.position.lerpVectors(pt.ep, pt.home, A);
    if (d > 0) { pt.obj.position.y += Math.sin(t * .9 + i * 1.7) * .09 * d * motion; pt.obj.position.x += Math.cos(t * .7 + i) * .05 * d * motion; }
    pt.obj.rotation.set(
      lerp(pt.er.x, pt.hr.x, A) + Math.sin(t * .5 + i) * .15 * d * motion,
      lerp(pt.er.y, pt.hr.y, A),
      lerp(pt.er.z, pt.hr.z, A));
  });

  /* states */
  const on = seg(p, .17, .22);
  const learned = seg(p, .535, .57);
  const clueless = on * (1 - seg(p, .5, .56));
  const ship = seg(p, .83, .9);
  const jump = t - pokeT < .45 ? Math.sin((t - pokeT) / .45 * Math.PI) * .3 : 0;

  rig.rotation.y = lerp(-.55 + Math.sin(t * .3) * .25 * motion, ptr.x * .12 * motion, A);
  rig.position.y = Math.sin(t * 1.6) * .06 * A * motion + jump + ship * .12;

  if (t > nextBlink) { blinkAt = t; nextBlink = t + 2.2 + Math.random() * 3; }
  const blink = (t - blinkAt < .13) ? .12 : 1;

  tmpC.copy(C.off).lerp(C.amber, on).lerp(C.mint, learned);
  const redK = clamp(1 - (t - redT) / .7); if (redK > 0) tmpC.lerp(C.red, redK);
  eyeMat.color.copy(tmpC); bulbMat.color.copy(tmpC);
  const eyeOpen = lerp(.08, 1, on) * blink;
  eyeL.scale.set(1 + .2 * clueless, eyeOpen * (1 + .22 * clueless), 1);
  eyeR.scale.set(1 - .18 * clueless, eyeOpen * (1 - .3 * clueless), 1);
  eyeL.position.x = -.3 + ptr.x * .04 * A; eyeR.position.x = .3 + ptr.x * .04 * A;
  eyeL.position.y = eyeR.position.y = .06 - ptr.y * .03 * A;
  const talking = performance.now() - P.talking < (P.talkFor || 0);
  mouth.scale.set(1 + (talking ? Math.abs(Math.sin(t * 22)) * .6 : 0) + ship * .4, 1 + (talking ? Math.abs(Math.sin(t * 17)) * 1.6 : 0), 1);
  mouth.rotation.z = .22 * clueless;
  bulb.scale.setScalar(1 + Math.sin(t * 4) * .08 * on);
  leds.forEach((l, i) => { l.material.color.copy(tmpC); l.visible = on > .5 && (Math.sin(t * 3 + i * 2.1) > -.3); });
  glowMat.opacity = (.12 + .28 * on + .3 * ship) * (.85 + .15 * Math.sin(t * 3));

  const k = 1 - Math.exp(-dt * 6);
  headLook.rotation.y += ((ptr.x * .5 * A) - headLook.rotation.y) * k;
  headLook.rotation.x += ((ptr.y * .22 * A) - headLook.rotation.x) * k;
  headLook.rotation.z = Math.sin(t * 1.7) * .15 * clueless * (motion || .4);

  qms.forEach((q, i) => {
    const o = clueless * (1 - learned);
    q.visible = o > .02; q.material.opacity = o;
    q.position.set(-1.15 + i * 1.15, 3.55 + Math.sin(t * 2 + i * 1.3) * .12 * motion + (i === 1 ? .25 : 0), .2);
  });

  /* teach: knowledge cards fly into the head */
  const appear = seg(p, .38, .42), learn = seg(p, .41, .54);
  cards.forEach((c, i) => {
    const kk = i / cards.length;
    const local = clamp((learn - kk * .45) / .55);
    const sc = appear * (1 - Math.pow(local, 2));
    c.visible = sc > .01;
    if (!c.visible) return;
    const ang = kk * Math.PI * 2 + t * .5 * motion + local * 3;
    const rad = lerp(2.55, 0, E.io(local));
    c.position.set(Math.cos(ang) * rad, 2.5 + (kk - .5) * 1.3 * (1 - local) + Math.sin(t * 1.3 + i) * .18 * (1 - local) * motion, Math.sin(ang) * rad * .7 + .3);
    c.scale.setScalar(sc);
    c.quaternion.copy(camera.quaternion);
  });

  /* armor */
  const ar = seg(p, .6, .71);
  armor.forEach((a, j) => {
    const local = clamp((ar - j * .12) / .64);
    a.m.visible = local > 0;
    if (!a.m.visible) return;
    const e = E.back(local);
    a.m.position.lerpVectors(a.from, a.home, e);
    a.m.rotation.set(lerp(a.fr.x, a.hr.x, e), lerp(a.fr.y, a.hr.y, e), lerp(a.fr.z, a.hr.z, e));
  });
  shieldFlash *= Math.exp(-dt * 3.5);
  const shieldBase = seg(p, .63, .7) * (1 - seg(p, .8, .86)) * .14;
  shield.material.opacity = shieldBase + shieldFlash * .85;
  shield.scale.setScalar(1 + shieldFlash * .06);
  shield.rotation.y += dt * .25 * motion;

  /* attacks bounce off the shield */
  for (let i = attacks.length - 1; i >= 0; i--) {
    const a = attacks[i], age = t - a.t0;
    if (a.narrow) {
      /* phones: no room beside the dome, so the attack slides in across the front and bounces toward the viewer */
      if (age < .75) {
        const e = E.in(age / .75);
        a.s.position.set(lerp(-3.8 - a.w / 2, 0, e), 2.25, 2.4);
        a.s.material.opacity = Math.min(1, age * 5);
      } else {
        if (!a.hit) { a.hit = true; shieldFlash = 1; redT = t; tagPoint = { x: 0, y: .75, center: true }; P.blocked(22 + Math.floor(Math.random() * 16)); }
        const e = (age - .75) / .9;
        a.s.position.set(0, 2.25 + e * .6, 2.4 + e * 2.4);
        a.s.material.rotation = e * .4;
        a.s.material.opacity = 1 - e;
        if (e >= 1) { bot.remove(a.s); a.s.material.map.dispose(); a.s.material.dispose(); attacks.splice(i, 1); }
      }
      continue;
    }
    /* desktop: the attack arrives from the upper left, above the headline, and hits the dome at about 135° */
    const hx = -1.52 - a.w / 2, hy = 3.5;
    if (age < .75) {
      const e = E.in(age / .75);
      a.s.position.set(lerp(-5.6 - a.w / 2, hx, e), lerp(4.25, hy, e), .6);
      a.s.material.opacity = Math.min(1, age * 5);
    } else {
      if (!a.hit) { a.hit = true; shieldFlash = 1; redT = t; tagPoint = { x: -1.45, y: 4.05 }; P.blocked(22 + Math.floor(Math.random() * 16)); }
      const e = (age - .75) / .9;
      a.s.position.set(hx - e * 1.4, hy + e * .7, .6);
      a.s.material.rotation = e * .7;
      a.s.material.opacity = 1 - e;
      if (e >= 1) { bot.remove(a.s); a.s.material.map.dispose(); a.s.material.dispose(); attacks.splice(i, 1); }
    }
  }

  /* ship: wave + live badge */
  armR.pose.rotation.z = lerp(.15, 2.5 + Math.sin(t * 7) * .32 * motion, E.io(ship));
  armL.pose.rotation.z = lerp(-.15, -.35, ship);
  const bs = E.back(seg(p, .86, .92)); badge.visible = bs > .01; badge.scale.setScalar(Math.max(bs, .001));
  camera.position.z = 10 - .55 * E.io(ship);

  shadow.material.opacity = .45 * A + .2;
  shadow.scale.setScalar(lerp(1.2, 1, A) * (1 - rig.position.y * .25));

  /* speech bubble + blocked tag follow the head */
  if (bubble.classList.contains('on')) {
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    let x, y;
    if (layout.narrow) { const s = toScreen(0, 3.75, 0); x = clamp(s.x - bw / 2, 12, W - bw - 12); y = Math.max(s.y - bh, 72); }
    else { const s = toScreen(.75, 3.2, 0); x = Math.min(s.x, W - bw - 56); y = Math.max(s.y - bh, 80); }
    bubble.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }
  if (tagPoint) {
    const s = toScreen(tagPoint.x, tagPoint.y, 0);
    const tw = tagEl.offsetWidth;
    const tx = tagPoint.center ? s.x - tw / 2 : s.x - tw;
    tagEl.style.transform = `translate3d(${clamp(tx, 12, W - tw - 12).toFixed(1)}px, ${(s.y - 14).toFixed(1)}px, 0)`;
  }

  renderer.render(scene, camera);
  if (first) { first = false; P.ready = true; stage.classList.remove('no3d'); }
}
requestAnimationFrame(frame);
