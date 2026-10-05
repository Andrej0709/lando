/*
 * Procedural 3D race helmet (Three.js).
 * The shell, visor, livery texture and the "x-ray" cursor reveal are all
 * generated here; no model files are loaded.
 *
 * Usage: <div data-helmet3d="hero|gold|footer"></div>
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const THETA = Math.PI * 0.8; // how far down the shell goes (open at the neck)
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PRESETS = {
  hero: { baseY: -0.6, livery: 'lime', xray: true, wire: 0x282c20, zoom: 1, sway: 1, intro: true, radius: 130 },
  footer: { baseY: 0.55, livery: 'lime', xray: true, wire: 0xd2ff00, zoom: 1.08, sway: 0.6, intro: false, radius: 110 },
  gold: { baseY: 0.95, livery: 'gold', xray: false, wire: 0xd2ff00, zoom: 1, sway: 1.4, intro: true, radius: 0, spin: true }
};

/* ---------- geometry ---------- */

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Turn a sphere into a helmet: oval footprint, chin bar pushed forward, back tucked in.
const SX = 0.86, SZ = 1.1;
function shapeHelmet(geo) {
  geo.scale(SX, 1, SZ);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const low = smooth(0.05, -0.85, y);
    const front = Math.max(0, z) / SZ;
    const back = Math.max(0, -z) / SZ;
    if (y > 0.55) y = 0.55 + (y - 0.55) * 0.88; // flatter crown
    z += front * low * 0.2; // chin bar forward
    y -= front * low * 0.08; // ...and down
    y += back * low * 0.24; // neck line rises at the back
    z += back * low * 0.12; // back tucks in
    x *= 1 - low * 0.08; // narrower jaw
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/* ---------- textures ---------- */

function drawContours(g, w, h, opts, color, width) {
  if (!window.LN || !window.LN.contours) return;
  const segs = window.LN.contours(w, h, opts);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  for (let k = 0; k < segs.length; k += 2) {
    g.moveTo(segs[k][0], segs[k][1]);
    g.lineTo(segs[k + 1][0], segs[k + 1][1]);
  }
  g.stroke();
}

function bandPath(g, W, H, y0, amp, thick, phase) {
  g.beginPath();
  for (let x = 0; x <= W; x += 8) {
    const y = H * y0 + Math.sin((x / W) * Math.PI * 4 + phase) * H * amp;
    x ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  for (let x = W; x >= 0; x -= 8) {
    const y = H * (y0 + thick) + Math.sin((x / W) * Math.PI * 4 + phase + 0.5) * H * amp;
    g.lineTo(x, y);
  }
  g.closePath();
}

function textOnSide(g, txt, x, y, size, color) {
  g.save();
  g.fillStyle = color;
  g.font = `800 ${size}px Archivo, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.translate(x, y);
  g.transform(1, 0, -0.2, 1, 0, 0);
  g.fillText(txt, 0, 0);
  g.restore();
}

function liveryTexture(kind, maxAniso) {
  const W = 2048, H = 1024;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');

  const gold = kind === 'gold';
  const ink = gold ? '#141512' : '#282c20';
  if (gold) {
    const gr = g.createLinearGradient(0, 0, W, H);
    [['#6e500e', 0], ['#e9c45a', 0.22], ['#fff1b0', 0.32], ['#b8891e', 0.48], ['#f3d27a', 0.66], ['#7a5a12', 0.84], ['#e9c45a', 1]].forEach(([col, o]) => gr.addColorStop(o, col));
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    drawContours(g, W, H, { seed: 41, step: 10, scale: 1 / 120, levels: 9 }, 'rgba(20,21,18,.75)', 6);
  } else {
    g.fillStyle = '#d2ff00';
    g.fillRect(0, 0, W, H);
    drawContours(g, W, H, { seed: 12, step: 10, scale: 1 / 130, levels: 8 }, '#bde600', 5);
  }

  // lower shell (chin bar + neck) in the dark colour, with a pinstripe on top
  g.fillStyle = ink;
  bandPath(g, W, H, 0.74, 0.025, 0.4, 0.9);
  g.fill();
  g.fillStyle = gold ? '#fff1b0' : '#f4f4ed';
  bandPath(g, W, H, 0.715, 0.025, 0.012, 0.9);
  g.fill();

  // crest stripe over the top, running front to back
  g.fillStyle = ink;
  g.fillRect(W * 0.236, 0, W * 0.028, H * 0.34);
  g.fillRect(W * 0.736, 0, W * 0.028, H * 0.5);

  // side initials + name on the back
  [0, W * 0.5, W].forEach((x) => textOnSide(g, 'LN', x, H * 0.55, 170, ink));
  textOnSide(g, 'NORRIS', W * 0.75, H * 0.6, 96, ink);

  // visor gasket + neck trim
  g.fillStyle = '#0f100e';
  g.beginPath();
  g.roundRect(W * 0.118, H * 0.425, W * 0.264, H * 0.29, 70);
  g.fill();
  g.fillRect(0, H * 0.94, W, H * 0.06);
  // chin vents
  for (let i = 0; i < 4; i++) g.fillRect(W * (0.205 + i * 0.026), H * 0.8, W * 0.014, H * 0.07);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function linerTexture() {
  const W = 1024, H = 512;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#20231a';
  g.fillRect(0, 0, W, H);
  drawContours(g, W, H, { seed: 5, step: 6, scale: 1 / 60, levels: 10 }, '#d2ff00', 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- x-ray shader patch ---------- */

function patch(mat, mode, U) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    const test = mode === 'hole'
      ? 'if (distance(gl_FragCoord.xy, uMouse) < uRadius) discard;'
      : 'if (distance(gl_FragCoord.xy, uMouse) > uRadius) discard;';
    sh.fragmentShader = 'uniform vec2 uMouse;\nuniform float uRadius;\nuniform float uDpr;\nuniform vec3 uRing;\n' +
      sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + test);
    if (mode === 'hole') {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\nif (uRadius > 1.0 && distance(gl_FragCoord.xy, uMouse) < uRadius + 2.5 * uDpr) gl_FragColor = vec4(uRing, 1.0);'
      );
    }
  };
}

/* ---------- mount ---------- */

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

function mount(el) {
  const cfg = Object.assign({}, PRESETS[el.dataset.helmet3d] || PRESETS.hero);
  if (!webglOK()) {
    if (window.LN) el.innerHTML = window.LN.helmetSVG(cfg.livery === 'gold' ? 'gold' : 'lime', 3);
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(2.5, 3, 4);
  const rim = new THREE.DirectionalLight(0xd2ff00, cfg.livery === 'gold' ? 0.6 : 1.1);
  rim.position.set(-3, 1, -2);
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25));

  const U = {
    uMouse: { value: new THREE.Vector2(-9999, -9999) },
    uRadius: { value: 0 },
    uDpr: { value: dpr },
    uRing: { value: new THREE.Vector3(0.824, 1, 0) }
  };

  const helmet = new THREE.Group();
  const aniso = renderer.capabilities.getMaxAnisotropy();

  // shell
  const shellGeo = shapeHelmet(new THREE.SphereGeometry(1, 160, 110, 0, Math.PI * 2, 0, THETA));
  const shellMat = new THREE.MeshPhysicalMaterial({
    map: liveryTexture(cfg.livery, aniso),
    metalness: cfg.livery === 'gold' ? 0.85 : 0.05,
    roughness: cfg.livery === 'gold' ? 0.26 : 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.08
  });
  if (cfg.xray) patch(shellMat, 'hole', U);
  helmet.add(new THREE.Mesh(shellGeo, shellMat));

  // visor
  const visorGeo = shapeHelmet(new THREE.SphereGeometry(1.02, 96, 32, Math.PI / 2 - 0.8, 1.6, Math.PI * 0.36, Math.PI * 0.19));
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0c0f,
    metalness: 0.9,
    roughness: 0.05,
    clearcoat: 1,
    iridescence: 1,
    iridescenceIOR: 1.7,
    iridescenceThicknessRange: [250, 900]
  });
  if (cfg.xray) patch(visorMat, 'hole', U);
  helmet.add(new THREE.Mesh(visorGeo, visorMat));

  // neck rim, built from the last vertex ring of the shell
  const segW = 160, segH = 110;
  const ring = [];
  const sp = shellGeo.attributes.position;
  for (let ix = 0; ix < segW; ix += 2) {
    const i = segH * (segW + 1) + ix;
    ring.push(new THREE.Vector3(sp.getX(i), sp.getY(i), sp.getZ(i)));
  }
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x0f100e, roughness: 0.7 });
  if (cfg.xray) patch(rimMat, 'hole', U);
  helmet.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 200, 0.045, 10, true), rimMat));

  // visor pivots
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x141512, roughness: 0.35, metalness: 0.2 });
  if (cfg.xray) patch(darkMat, 'hole', U);
  [-1, 1].forEach((s) => {
    const phi = Math.PI / 2 + s * 0.86, th = Math.PI * 0.46;
    const v = new THREE.Vector3(-Math.cos(phi) * Math.sin(th) * SX, Math.cos(th), Math.sin(phi) * Math.sin(th) * SZ);
    const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), darkMat);
    pivot.position.copy(v.multiplyScalar(1.02));
    pivot.lookAt(v.clone().multiplyScalar(2));
    pivot.rotateX(Math.PI / 2);
    helmet.add(pivot);
  });

  // x-ray layers: wireframe + inner liner, only drawn inside the cursor circle
  if (cfg.xray) {
    const wireMat = new THREE.MeshBasicMaterial({ color: cfg.wire, wireframe: true, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    patch(wireMat, 'inside', U);
    helmet.add(new THREE.Mesh(shapeHelmet(new THREE.SphereGeometry(1.004, 44, 26, 0, Math.PI * 2, 0, THETA)), wireMat));
    const linerMat = new THREE.MeshBasicMaterial({ map: linerTexture() });
    patch(linerMat, 'inside', U);
    const liner = new THREE.Mesh(new THREE.SphereGeometry(0.8, 64, 40), linerMat);
    liner.scale.set(0.9, 1, 1.05);
    helmet.add(liner);
  }

  helmet.position.y = 0.06;
  scene.add(helmet);

  /* sizing */
  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px';
    renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h;
    const fit = 1.3 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0.05, (fit / Math.min(camera.aspect, 1)) / cfg.zoom);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el);
  resize();

  /* input */
  const target = { x: 0, y: 0, r: 0 };
  const state = { x: 0, y: 0, r: 0, mx: -9999, my: -9999, intro: cfg.intro && !REDUCED ? 0 : 1, spin: 0 };
  let hovering = false;

  window.addEventListener('pointermove', (e) => {
    target.y = (e.clientX / window.innerWidth - 0.5) * 1.1;
    target.x = (e.clientY / window.innerHeight - 0.5) * 0.35;
    if (!cfg.xray) return;
    const r = el.getBoundingClientRect();
    hovering = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && e.pointerType !== 'touch';
    state.mx = (e.clientX - r.left) * dpr;
    state.my = (r.bottom - e.clientY) * dpr;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { hovering = false; });

  /* loop */
  let visible = true, running = false;
  const clock = new THREE.Clock();
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !running) { running = true; clock.getDelta(); requestAnimationFrame(tick); }
  }).observe(el);

  // the intro starts once the page curtain has lifted (main.js fires ln:reveal)
  let startAt = Infinity;
  const arm = () => { if (startAt === Infinity) startAt = performance.now() + 150; };
  if (window.__lnRevealed) arm();
  else {
    window.addEventListener('ln:reveal', arm, { once: true });
    setTimeout(arm, 4000);
  }
  function tick() {
    if (!visible) { running = false; return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const k = 1 - Math.pow(0.0015, dt);

    if (state.intro < 1 && performance.now() > startAt) state.intro = Math.min(1, (performance.now() - startAt) / 1800);
    const ie = 1 - Math.pow(1 - state.intro, 3);

    state.x += (target.x - state.x) * k;
    state.y += (target.y - state.y) * k;
    target.r = hovering ? cfg.radius * dpr : 0;
    state.r += (target.r - state.r) * Math.min(1, k * 1.6);

    if (cfg.spin && !REDUCED) state.spin += dt * 0.35;
    const sway = REDUCED ? 0 : Math.sin(t * 0.6) * 0.12 * cfg.sway;

    helmet.rotation.y = cfg.baseY + state.y + sway + (1 - ie) * -2.4 + (cfg.spin ? Math.sin(state.spin) * 0.6 : 0);
    helmet.rotation.x = state.x + (REDUCED ? 0 : Math.sin(t * 0.8) * 0.03);
    helmet.rotation.z = (REDUCED ? 0 : Math.sin(t * 0.5) * 0.02) - state.y * 0.06;
    helmet.position.y = 0.06 + (REDUCED ? 0 : Math.sin(t * 0.9) * 0.03) - (1 - ie) * 0.4;
    const s = 0.82 + 0.18 * ie;
    helmet.scale.setScalar(s);

    U.uMouse.value.set(state.mx, state.my);
    U.uRadius.value = state.r < 0.5 ? 0 : state.r;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
}

function init() {
  document.querySelectorAll('[data-helmet3d]').forEach((el) => {
    if (el.dataset.mounted) return;
    el.dataset.mounted = '1';
    // wait for fonts so the painted livery uses Archivo
    const go = () => mount(el);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    else go();
  });
}

init();
