// Calvyrn pro kit: cinematic depth-photo sequences, line-split text reveals,
// masked image reveals, magnetic buttons and a keyboard-friendly lightbox.
import * as THREE from 'three';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => matchMedia('(pointer: fine)').matches;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };

export const proCSS = `
.sl .w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}
.sl .w>i{display:inline-block;font-style:inherit;transform:translateY(108%);transition:transform 1.1s cubic-bezier(.16,.84,.24,1)}
.sl.in .w>i{transform:none}
.mr{overflow:hidden;clip-path:inset(10% 8% 10% 8% round var(--mr-r,22px));transition:clip-path 1.5s cubic-bezier(.16,.84,.24,1)}
.mr img{transform:scale(1.18);transition:transform 1.8s cubic-bezier(.16,.84,.24,1)}
.mr.in{clip-path:inset(0 0 0 0 round var(--mr-r,22px))}.mr.in img{transform:none}
.fu{opacity:0;transform:translateY(28px);transition:opacity 1s cubic-bezier(.16,.84,.24,1),transform 1s cubic-bezier(.16,.84,.24,1)}.fu.in{opacity:1;transform:none}
.pro-seq{position:absolute;inset:0}.pro-seq canvas{display:block;width:100%!important;height:100%!important}
.lb{position:fixed;inset:0;z-index:200;background:rgba(10,9,7,.94);display:none;align-items:center;justify-content:center}
.lb.on{display:flex}.lb img{max-width:min(92vw,1600px);max-height:82vh;object-fit:contain;border-radius:6px}
.lb button{position:absolute;border:0;background:rgba(255,255,255,.12);color:#fff;width:52px;height:52px;border-radius:50%;cursor:pointer;font-size:22px;display:grid;place-items:center}
.lb button:hover{background:rgba(255,255,255,.24)}.lb .x{top:18px;right:18px}.lb .p{left:18px;top:50%;transform:translateY(-50%)}.lb .n{right:18px;top:50%;transform:translateY(-50%)}
.lb figcaption{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#d8d2c6;font-size:14px}
@media (prefers-reduced-motion:reduce){.sl .w>i,.mr,.mr img,.fu{transition:none!important;transform:none!important;clip-path:none!important;opacity:1!important}}
`;

// Wrap each word of the element in a mask so lines can rise into view.
export function splitLines(el, { stagger = .045, delay = 0 } = {}) {
  const walk = n => {
    [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return }
          const w = document.createElement('span'); w.className = 'w'; const i = document.createElement('i'); i.textContent = part; w.appendChild(i); frag.appendChild(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && !c.classList.contains('w')) walk(c);
    });
  };
  if (!el.dataset.split) { walk(el); el.dataset.split = 1; el.classList.add('sl') }
  el.querySelectorAll('.w>i').forEach((i, k) => i.style.transitionDelay = (delay + k * stagger).toFixed(3) + 's');
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  return el;
}

// Add .in to elements as they enter the viewport (once).
export function reveal(selector = '.sl,.mr,.fu', root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' });
  root.querySelectorAll(selector).forEach(el => io.observe(el));
  return io;
}

// Buttons drift toward the pointer a little (desktop only).
export function magnetic(selector = '[data-mag]', strength = .28) {
  if (!fine() || reduce()) return;
  document.querySelectorAll(selector).forEach(b => {
    b.style.transition = 'transform .45s cubic-bezier(.16,.84,.24,1)';
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px,${(e.clientY - r.top - r.height / 2) * strength}px)` });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
}

// Fullscreen gallery. items: [{src, alt}]; open(i).
export function lightbox() {
  const box = document.createElement('div'); box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo gallery');
  box.innerHTML = '<figure style="margin:0"><img alt=""><figcaption></figcaption></figure><button class="x" aria-label="Close">✕</button><button class="p" aria-label="Previous photo">‹</button><button class="n" aria-label="Next photo">›</button>';
  document.body.appendChild(box);
  let items = [], i = 0, last = null;
  const img = box.querySelector('img'), cap = box.querySelector('figcaption');
  const show = () => { img.src = items[i].src; img.alt = items[i].alt || ''; cap.textContent = `${i + 1} / ${items.length}${items[i].alt ? ' · ' + items[i].alt : ''}` };
  const close = () => { box.classList.remove('on'); document.documentElement.style.overflow = ''; last && last.focus() };
  box.querySelector('.x').onclick = close;
  box.querySelector('.p').onclick = () => { i = (i - 1 + items.length) % items.length; show() };
  box.querySelector('.n').onclick = () => { i = (i + 1) % items.length; show() };
  box.addEventListener('click', e => { if (e.target === box) close() });
  addEventListener('keydown', e => { if (!box.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') box.querySelector('.p').click(); if (e.key === 'ArrowRight') box.querySelector('.n').click() });
  return { open(list, k = 0) { items = list; i = k; last = document.activeElement; show(); box.classList.add('on'); document.documentElement.style.overflow = 'hidden'; box.querySelector('.x').focus() } };
}

// A sequence of real photos, each lifted into 3D by its depth map.
// set(p): p from 0 to items.length-1; the camera dollies into photo floor(p)
// and the next photo fades in over the last part of each step.
export function depthSequence(host, items, { strength = .36, overscan = 1.14, fade = .3, onProgress = () => {}, onReady = () => {} } = {}) {
  const mob = innerWidth < 760; const wrap = document.createElement('div'); wrap.className = 'pro-seq'; host.appendChild(wrap);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }) } catch (e) { host.classList.add('pro-fallback'); onReady(); return { set() {}, ready: Promise.resolve() } }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.5 : 1.75)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x000000);
  wrap.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(30, 1, .01, 60); camera.position.z = 4;
  const tl = new THREE.TextureLoader(); const seg = mob ? 180 : 260;
  const vs = `uniform sampler2D dmap;uniform float k;varying vec2 vUv;void main(){vUv=uv;float d=texture2D(dmap,uv).r;vec3 p=position;p.z+=(d-.45)*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const fs = `uniform sampler2D map;uniform float a;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);gl_FragColor=vec4(c.rgb,a);\n#include <colorspace_fragment>\n}`;
  const slots = items.map(() => ({ mesh: null, aspect: 1.5, loaded: false }));
  let loadedN = 0;
  const load = i => new Promise(res => {
    const it = items[i]; let t, d, n = 0;
    const done = () => { if (++n < 2) return; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; d.colorSpace = THREE.NoColorSpace;
      const aspect = t.image.width / t.image.height; const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: t }, dmap: { value: d }, k: { value: it.strength ?? strength }, a: { value: 0 } }, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false });
      const s = Math.round(seg); const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * aspect, 2, Math.round(s * Math.sqrt(aspect)), Math.round(s / Math.sqrt(aspect))), mat);
      mesh.visible = false; mesh.renderOrder = i; scene.add(mesh); slots[i] = { mesh, aspect, loaded: true }; loadedN++; onProgress(loadedN / items.length); fit(); res() };
    t = tl.load(mob && it.srcMobile ? it.srcMobile : it.src, done, undefined, done); d = tl.load(it.depth, done, undefined, done);
  });
  function fit() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const Hv = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), Wv = Hv * camera.aspect;
    slots.forEach(s => { if (s.mesh) s.mesh.scale.setScalar(overscan * Math.max(Hv / 2, Wv / (2 * s.aspect))) });
  }
  new ResizeObserver(fit).observe(host);
  const ready = load(0).then(() => { onReady(); (async () => { for (let i = 1; i < items.length; i++) await load(i) })() });
  const st = { p: 0, tp: 0, mx: 0, my: 0, x: 0, y: 0 };
  if (fine() && !reduce()) addEventListener('pointermove', e => { st.mx = e.clientX / innerWidth - .5; st.my = e.clientY / innerHeight - .5 });
  let vis = true; new IntersectionObserver(es => vis = es[0].isIntersecting).observe(host);
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(.05, clock.getDelta()); if (!vis) return;
    const k = 1 - Math.pow(.002, dt); st.p += (st.tp - st.p) * k; st.x += (st.mx - st.x) * k * .6; st.y += (st.my - st.y) * k * .6;
    const i = Math.max(0, Math.min(items.length - 1, Math.floor(st.p))), t = st.p - i;
    slots.forEach((s, j) => { if (!s.mesh) return; s.mesh.visible = false });
    const cur = slots[i], nxt = slots[i + 1];
    if (cur && cur.mesh) { cur.mesh.visible = true; cur.mesh.material.uniforms.a.value = 1; cur.mesh.position.z = t * .55; cur.mesh.position.x = -st.x * .08; cur.mesh.position.y = st.y * .05 }
    if (nxt && nxt.mesh && t > 1 - fade) { const a = smooth(1 - fade, 1, t); nxt.mesh.visible = true; nxt.mesh.material.uniforms.a.value = a; nxt.mesh.position.z = -.25 * (1 - a); nxt.mesh.position.x = -st.x * .08; nxt.mesh.position.y = st.y * .05 }
    renderer.render(scene, camera);
  });
  return { ready, set(p) { st.tp = reduce() ? Math.round(p) : p }, get loaded() { return loadedN } };
}
