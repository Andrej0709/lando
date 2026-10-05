/*
 * Procedural art. Every visual on the site (topographic backgrounds,
 * helmets, "photos", circuits, garments) is generated here from code.
 * Exposed on window.LN.
 */
(function () {
  'use strict';
  const LN = (window.LN = window.LN || {});
  let uid = 0;
  const f = (n) => Math.round(n * 10) / 10;

  /* ---------- random + noise ---------- */

  function rng(seed) {
    let a = (seed * 2654435761) >>> 0 || 1;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const GRADS = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071]];

  function makeNoise(seed) {
    const r = rng(seed);
    const p = new Uint8Array(512);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = (r() * (i + 1)) | 0;
      const t = p[i]; p[i] = p[j]; p[j] = t;
    }
    for (let i = 0; i < 256; i++) p[i + 256] = p[i];
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const grad = (h, x, y) => { const g = GRADS[h & 7]; return g[0] * x + g[1] * y; };
    function perlin(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = x - xi, yf = y - yi;
      const X = xi & 255, Y = yi & 255;
      const u = fade(xf), v = fade(yf);
      const aa = p[p[X] + Y], ab = p[p[X] + Y + 1], ba = p[p[X + 1] + Y], bb = p[p[X + 1] + Y + 1];
      const x1 = grad(aa, xf, yf) + u * (grad(ba, xf - 1, yf) - grad(aa, xf, yf));
      const x2 = grad(ab, xf, yf - 1) + u * (grad(bb, xf - 1, yf - 1) - grad(ab, xf, yf - 1));
      return x1 + v * (x2 - x1);
    }
    return function fbm(x, y) {
      let s = 0, amp = 0.62, fr = 1;
      for (let o = 0; o < 3; o++) { s += amp * perlin(x * fr, y * fr); fr *= 2.03; amp *= 0.42; }
      return s;
    };
  }

  /* ---------- marching squares contours ---------- */

  function contours(w, h, o) {
    const opt = Object.assign({ seed: 1, scale: 1 / 420, step: 9, levels: 9, ox: 0, oy: 0, min: -0.55, max: 0.55 }, o);
    const noise = makeNoise(opt.seed);
    const step = opt.step;
    const cols = Math.ceil(w / step) + 1, rows = Math.ceil(h / step) + 1;
    const fld = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) fld[j * cols + i] = noise(i * step * opt.scale + opt.ox, j * step * opt.scale + opt.oy);
    const segs = [];
    for (let l = 0; l < opt.levels; l++) {
      const t = opt.min + ((opt.max - opt.min) * (l + 0.5)) / opt.levels;
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = fld[j * cols + i], b = fld[j * cols + i + 1], c = fld[(j + 1) * cols + i + 1], d = fld[(j + 1) * cols + i];
          const idx = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          const x = i * step, y = j * step;
          const T = () => [x + (step * (t - a)) / (b - a), y];
          const R = () => [x + step, y + (step * (t - b)) / (c - b)];
          const B = () => [x + (step * (t - d)) / (c - d), y + step];
          const L = () => [x, y + (step * (t - a)) / (d - a)];
          switch (idx) {
            case 1: case 14: segs.push(L(), B()); break;
            case 2: case 13: segs.push(B(), R()); break;
            case 3: case 12: segs.push(L(), R()); break;
            case 4: case 11: segs.push(T(), R()); break;
            case 5: segs.push(L(), T(), B(), R()); break;
            case 6: case 9: segs.push(T(), B()); break;
            case 7: case 8: segs.push(L(), T()); break;
            case 10: segs.push(T(), R(), L(), B()); break;
          }
        }
      }
    }
    return segs;
  }

  function contourPath(w, h, o) {
    const s = contours(w, h, o);
    let d = '';
    for (let k = 0; k < s.length; k += 2) d += `M${f(s[k][0])} ${f(s[k][1])}L${f(s[k + 1][0])} ${f(s[k + 1][1])}`;
    return d;
  }

  function drawTopo(canvas, o) {
    const host = canvas.parentElement;
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const segs = contours(w, h, o);
    g.strokeStyle = o.color || 'rgba(0,0,0,.12)';
    g.lineWidth = o.width || 1;
    g.lineCap = 'round';
    g.beginPath();
    for (let k = 0; k < segs.length; k += 2) {
      g.moveTo(segs[k][0], segs[k][1]);
      g.lineTo(segs[k + 1][0], segs[k + 1][1]);
    }
    g.stroke();
  }

  /* ---------- smooth closed shapes ---------- */

  function smoothClosed(pts) {
    const n = pts.length;
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + 'Z';
  }

  function blobPath(cx, cy, r, seed, n = 8, wobble = 0.3) {
    const R = rng(seed);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (1 - wobble + R() * wobble * 2);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return smoothClosed(pts);
  }

  // Stylised circuit: a closed loop with random corners, fitted to a box.
  function trackPoints(seed, w, h, pad = 10) {
    const R = rng(seed * 31 + 7);
    const n = 11 + Math.floor(R() * 5);
    let pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (R() - 0.5) * 0.35;
      let r = 0.45 + R() * 0.55;
      if (R() < 0.22) r *= 0.45; // hairpin pockets
      pts.push([Math.cos(a) * r, Math.sin(a) * r * (0.6 + R() * 0.25)]);
    }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const s = Math.min((w - pad * 2) / (maxx - minx), (h - pad * 2) / (maxy - miny));
    const ox = (w - (maxx - minx) * s) / 2, oy = (h - (maxy - miny) * s) / 2;
    return pts.map((p) => [ox + (p[0] - minx) * s, oy + (p[1] - miny) * s]);
  }

  function trackPath(seed, w, h, pad) {
    return smoothClosed(trackPoints(seed, w, h, pad));
  }

  /* ---------- helmet (side view, facing right) ---------- */

  const SHELL = 'M40 132C24 112 20 78 36 54C54 26 92 14 128 20C160 26 182 48 186 78C188 92 186 104 182 114C180 124 176 132 168 138C140 146 84 146 56 142C48 140 43 137 40 132Z';
  const VISOR = 'M116 62C136 56 164 58 182 70C186 82 186 94 184 102C162 102 136 100 118 98C106 92 104 70 116 62Z';

  const LIVERIES = {
    lime(seed, id) {
      return {
        body: `<rect width="200" height="170" fill="#d2ff00"/>
        <path d="${contourPath(200, 170, { seed: seed + 3, step: 3, scale: 1 / 40, levels: 6 })}" stroke="#b5dc00" stroke-width="1.1" fill="none"/>
        <path d="M-10 118C40 96 90 104 130 74C150 60 170 40 210 36L210 64C176 70 160 92 136 108C96 134 46 128 -10 150Z" fill="#282c20"/>
        <path d="M-10 112C40 90 92 98 128 70C150 54 172 32 210 28" stroke="#f4f4ed" stroke-width="2" fill="none"/>
        <text x="66" y="104" font-family="Archivo, sans-serif" font-weight="800" font-size="24" fill="#282c20" transform="skewX(-10)">LN</text>`
      };
    },
    contour(seed) {
      return {
        body: `<rect width="200" height="170" fill="#2f3326"/>
        <path d="${contourPath(200, 170, { seed: seed + 11, step: 3, scale: 1 / 30, levels: 8 })}" stroke="#d2ff00" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
      };
    },
    mirrorball(seed) {
      const R = rng(seed + 5);
      let s = '<rect width="200" height="170" fill="#9aa0a6"/>';
      for (let y = 0; y < 170; y += 7)
        for (let x = (y / 7) % 2 ? -3 : 0; x < 200; x += 7) {
          const v = 110 + Math.floor(R() * 140);
          let c = `rgb(${v},${v + 4},${v + 10})`;
          const q = R();
          if (q > 0.97) c = '#d2ff00';
          else if (q > 0.94) c = '#bfe9ff';
          s += `<rect x="${x}" y="${y}" width="6.4" height="6.4" fill="${c}"/>`;
        }
      return { body: s };
    },
    glitter(seed) {
      const R = rng(seed + 9);
      let s = '<rect width="200" height="170" fill="#111211"/>';
      for (let i = 0; i < 520; i++) {
        const c = R() > 0.78 ? '#d2ff00' : R() > 0.5 ? '#ffffff' : '#9da3a8';
        s += `<circle cx="${f(R() * 200)}" cy="${f(R() * 170)}" r="${f(0.3 + R() * 1.1)}" fill="${c}" opacity="${f(0.3 + R() * 0.7)}"/>`;
      }
      return { body: s };
    },
    halftone() {
      let s = '<rect width="200" height="170" fill="#efeee6"/>';
      for (let y = 3; y < 170; y += 6)
        for (let x = 3; x < 200; x += 6) {
          const r = Math.max(0, 2.9 * (1 - x / 170) + Math.sin(y / 18) * 0.4);
          if (r > 0.25) s += `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="#282c20"/>`;
        }
      s += '<rect x="0" y="108" width="200" height="6" fill="#d2ff00"/>';
      return { body: s };
    },
    speedline() {
      let s = '<rect width="200" height="170" fill="#d2ff00"/>';
      for (let x = -20; x < 280; x += 34) s += `<path d="M${x} 0L${x + 16} 0L${x - 44} 170L${x - 60} 170Z" fill="#141512"/>`;
      s += '<path d="M-10 128L210 70" stroke="#f4f4ed" stroke-width="3"/>';
      return { body: s };
    },
    pixel(seed) {
      const n = makeNoise(seed + 21);
      const pal = ['#282c20', '#d2ff00', '#f4f4ed', '#7a7f6c', '#ff7a1a'];
      let s = '';
      for (let y = 0; y < 170; y += 8)
        for (let x = 0; x < 200; x += 8) {
          const v = n(x / 46, y / 46);
          const i = Math.max(0, Math.min(pal.length - 1, Math.floor((v + 0.6) * 4)));
          s += `<rect x="${x}" y="${y}" width="8" height="8" fill="${pal[i]}"/>`;
        }
      return { body: s };
    },
    ink() {
      let s = '<rect width="200" height="170" fill="#f6f4ee"/>';
      for (let k = 0; k < 16; k++) {
        let d = '';
        for (let x = 0; x <= 200; x += 5) {
          const y = 6 + k * 11 + Math.sin(x / 13 + k * 0.8) * 4 + Math.sin(x / 31 + k) * 3;
          d += (x ? 'L' : 'M') + x + ' ' + f(y);
        }
        s += `<path d="${d}" stroke="#2448a8" stroke-width="${k % 3 ? 1.6 : 3}" fill="none"/>`;
      }
      return { body: s };
    },
    midnight() {
      return {
        body: `<rect width="200" height="170" fill="#18191b"/>
        <path d="M20 120C60 112 110 112 190 120" stroke="#d2ff00" stroke-width="2.2" fill="none"/>
        <path d="M24 126C64 118 112 118 190 126" stroke="#d2ff00" stroke-width="0.8" fill="none"/>
        <path d="M40 46C70 30 110 28 150 40" stroke="#3a3c38" stroke-width="10" fill="none"/>
        <text x="62" y="108" font-family="Archivo, sans-serif" font-weight="800" font-size="22" fill="#d2ff00" transform="skewX(-10)">LN</text>`
      };
    },
    sunset(seed, id) {
      let s = `<defs><linearGradient id="${id}ss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".5" stop-color="#ff4f8b"/><stop offset="1" stop-color="#5a2cff"/></linearGradient></defs>
      <rect width="200" height="170" fill="url(#${id}ss)"/><circle cx="96" cy="78" r="30" fill="#ffe08a" opacity=".85"/>`;
      for (let i = 0; i < 9; i++) { const y = 96 + i * i * 1.1; s += `<path d="M0 ${f(y)}H200" stroke="#2a0f4f" stroke-width="1.2" opacity=".7"/>`; }
      for (let x = -200; x <= 400; x += 26) s += `<path d="M100 96L${x} 170" stroke="#2a0f4f" stroke-width="1" opacity=".6"/>`;
      return { body: s };
    },
    chrome(seed, id) {
      return {
        body: `<defs><linearGradient id="${id}cr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f4f6f8"/><stop offset=".22" stop-color="#9aa3ad"/><stop offset=".36" stop-color="#ffffff"/>
          <stop offset=".55" stop-color="#5d6670"/><stop offset=".72" stop-color="#d9dee3"/><stop offset="1" stop-color="#6b747e"/></linearGradient></defs>
          <rect width="200" height="170" fill="url(#${id}cr)"/>
          <path d="M0 112C70 100 140 104 200 96" stroke="#d2ff00" stroke-width="1.6" fill="none"/>`
      };
    },
    checker() {
      let s = '';
      for (let y = 0; y < 170; y += 10)
        for (let x = 0; x < 200; x += 10) s += `<rect x="${x}" y="${y}" width="10" height="10" fill="${(x + y) / 10 % 2 ? '#f4f4ed' : '#141512'}"/>`;
      s += '<rect width="200" height="170" fill="#d2ff00" opacity=".0"/>';
      s += '<path d="M-10 70L210 30L210 60L-10 100Z" fill="#d2ff00"/>';
      return { body: s };
    },
    origin() {
      return {
        body: `<rect width="200" height="170" fill="#f7f7f2"/>
        <path d="M-10 92C50 84 120 90 210 74L210 108C120 120 50 116 -10 124Z" fill="#1e4fd8"/>
        <path d="M-10 86C50 78 120 84 210 68" stroke="#d2ff00" stroke-width="4" fill="none"/>
        <circle cx="70" cy="60" r="10" fill="#1e4fd8"/>`
      };
    },
    gold(seed, id) {
      return {
        body: `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7a5a12"/><stop offset=".35" stop-color="#e9c45a"/><stop offset=".5" stop-color="#fff1b0"/>
          <stop offset=".7" stop-color="#b8891e"/><stop offset="1" stop-color="#5e430c"/></linearGradient></defs>
          <rect width="200" height="170" fill="url(#${id}g)"/>
          <path d="${contourPath(200, 170, { seed: seed + 4, step: 3, scale: 1 / 30, levels: 7 })}" stroke="#141512" stroke-width="1.6" fill="none"/>`
      };
    }
  };

  function helmetInner(livery, seed, id) {
    const paint = (LIVERIES[livery] || LIVERIES.contour)(seed || 1, id);
    return `<defs>
      <clipPath id="${id}c"><path d="${SHELL}"/></clipPath>
      <radialGradient id="${id}sh" cx=".38" cy=".22" r=".95">
        <stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/>
        <stop offset=".75" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
      <linearGradient id="${id}v" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#2d3443"/><stop offset=".5" stop-color="#0b0c0f"/><stop offset="1" stop-color="#1b1e26"/></linearGradient>
      <linearGradient id="${id}ir" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#d2ff00" stop-opacity="0"/><stop offset=".45" stop-color="#d2ff00" stop-opacity=".6"/>
        <stop offset=".7" stop-color="#4fd1ff" stop-opacity=".5"/><stop offset="1" stop-color="#b56cff" stop-opacity="0"/></linearGradient>
    </defs>
    <ellipse cx="106" cy="152" rx="80" ry="7" fill="#000" opacity=".22"/>
    <g clip-path="url(#${id}c)">${paint.body}
      <path d="${SHELL}" fill="url(#${id}sh)"/>
      <path d="M48 134C90 141 146 141 174 132L180 160L40 160Z" fill="#0f100e"/>
    </g>
    <path d="M64 32C80 21 104 15 126 17L125 23C105 22 85 28 70 38Z" fill="#0f100e"/>
    <path d="M33 64L23 69L27 90L36 85Z" fill="#0f100e"/>
    <path d="${VISOR}" fill="#0f100e" stroke="#0f100e" stroke-width="7" stroke-linejoin="round"/>
    <path d="${VISOR}" fill="url(#${id}v)"/>
    <path d="M122 66C142 61 164 63 178 72" stroke="url(#${id}ir)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M121 93C140 96 160 97 182 97" stroke="#fff" stroke-opacity=".12" stroke-width="2" fill="none"/>
    <circle cx="113" cy="80" r="4.6" fill="#1a1b18" stroke="#46483f" stroke-width="1.2"/>
    <path d="M154 121h18M151 126h21M149 131h19" stroke="#0f100e" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M58 40C80 26 112 20 146 28" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }

  function helmetSVG(livery, seed, cls) {
    const id = 'hm' + ++uid;
    return `<svg class="${cls || 'helmet-svg'}" viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${helmetInner(livery, seed, id)}</svg>`;
  }

  /* ---------- scene illustrations ("photos") ---------- */

  function car(x, y, s, color, accent) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M4 66H46V71H4Z" fill="${accent}"/>
      <path d="M10 62L32 58L80 54L120 46L150 44L160 34L180 32L192 40L240 42L268 40L270 20L294 20L294 52L262 58L90 65Z" fill="${color}"/>
      <path d="M150 44C160 30 178 30 188 40" stroke="#111" stroke-width="4" fill="none"/>
      <path d="M270 20H294V26H270Z" fill="${accent}"/>
      <circle cx="62" cy="62" r="17" fill="#111"/><circle cx="62" cy="62" r="7" fill="#333"/>
      <circle cx="238" cy="60" r="19" fill="#111"/><circle cx="238" cy="60" r="8" fill="#333"/>
    </g>`;
  }

  function palm(x, y, h, R, col) {
    const top = [x + (R() - 0.5) * 40, y - h];
    let s = `<path d="M${x} ${y}Q${x + (R() - 0.3) * 30} ${y - h / 2} ${f(top[0])} ${f(top[1])}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i - 3.5) * 0.42 + (R() - 0.5) * 0.2;
      const L = 55 + R() * 30;
      const ex = top[0] + Math.cos(a) * L, ey = top[1] + Math.sin(a) * L * 0.6 + L * 0.45;
      const mx = (top[0] + ex) / 2, my = (top[1] + ey) / 2 - 18;
      s += `<path d="M${f(top[0])} ${f(top[1])}Q${f(mx)} ${f(my - 10)} ${f(ex)} ${f(ey)}Q${f(mx)} ${f(my + 6)} ${f(top[0])} ${f(top[1])}Z" fill="${col}"/>`;
    }
    return s;
  }

  function cup(x, y, s, col) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}">
      <path d="M-30 -60H30C30 -20 18 0 0 6C-18 0 -30 -20 -30 -60Z"/>
      <path d="M-30 -52C-50 -52 -50 -24 -24 -20" stroke="${col}" stroke-width="5" fill="none"/>
      <path d="M30 -52C50 -52 50 -24 24 -20" stroke="${col}" stroke-width="5" fill="none"/>
      <rect x="-5" y="4" width="10" height="20"/><rect x="-20" y="24" width="40" height="9" rx="2"/></g>`;
  }

  const SCENES = {
    night(R, id) {
      let s = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0d1c"/><stop offset=".55" stop-color="#1c2340"/><stop offset="1" stop-color="#3d2b45"/></linearGradient>
        <filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>`;
      for (let i = 0; i < 22; i++) s += `<circle cx="${f(R() * 400)}" cy="${f(60 + R() * 240)}" r="${f(4 + R() * 16)}" fill="${['#d2ff00', '#ff9f43', '#ffffff', '#7fb7ff'][i % 4]}" opacity="${f(0.12 + R() * 0.25)}" filter="url(#${id}b)"/>`;
      for (let x = -10; x < 410;) {
        const w = 18 + R() * 30, h = 70 + R() * 190;
        s += `<rect x="${f(x)}" y="${f(340 - h)}" width="${f(w)}" height="${f(h)}" fill="#0b0f22"/>`;
        for (let wy = 340 - h + 8; wy < 330; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (R() > 0.55) s += `<rect x="${f(wx)}" y="${f(wy)}" width="3" height="4" fill="#ffd27a" opacity="${f(0.15 + R() * 0.6)}"/>`;
        x += w + 2;
      }
      s += `<rect y="340" width="400" height="160" fill="#07080f"/>`;
      const cols = ['#d2ff00', '#ff7a1a', '#ffffff', '#ff3b5c', '#d2ff00'];
      for (let i = 0; i < 6; i++) {
        const y1 = 360 + R() * 120, y2 = 330 + R() * 160;
        const d = `M-20 ${f(y1)}C120 ${f(y1 - 40 + R() * 80)} 260 ${f(y2 - 40 + R() * 80)} 420 ${f(y2)}`;
        s += `<path d="${d}" stroke="${cols[i % 5]}" stroke-width="${f(6 + R() * 6)}" fill="none" opacity=".45" filter="url(#${id}b)"/>`;
        s += `<path d="${d}" stroke="${cols[i % 5]}" stroke-width="${f(1 + R() * 1.8)}" fill="none"/>`;
      }
      return s;
    },
    sun(R, id) {
      let s = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b8"/><stop offset=".5" stop-color="#ff9a76"/><stop offset="1" stop-color="#c95b7a"/></linearGradient>
        <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5b8a"/><stop offset="1" stop-color="#2b2850"/></linearGradient></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>
        <circle cx="${f(180 + R() * 80)}" cy="250" r="70" fill="#fff3c4" opacity=".92"/>
        <rect y="330" width="400" height="170" fill="url(#${id}w)"/>`;
      for (let i = 0; i < 10; i++) s += `<rect x="${f(150 + R() * 80 - i * 3)}" y="${340 + i * 13}" width="${f(60 - i * 4 + R() * 20)}" height="2" fill="#fff3c4" opacity=".55"/>`;
      s += palm(70, 520, 300, R, '#2a1f2e') + palm(350, 520, 250, R, '#2a1f2e');
      return s;
    },
    podium(R, id) {
      let s = `<defs><radialGradient id="${id}r" cx=".5" cy=".1" r=".9"><stop offset="0" stop-color="#3a3d33"/><stop offset="1" stop-color="#0e0f0d"/></radialGradient></defs>
        <rect width="400" height="500" fill="url(#${id}r)"/>`;
      [[60, 0.1], [200, 0.16], [340, 0.1]].forEach(([x, o]) => (s += `<path d="M${x - 8} 0L${x + 8} 0L${x + 110} 500L${x - 110} 500Z" fill="#d2ff00" opacity="${o}"/>`));
      s += `<rect x="40" y="380" width="110" height="120" fill="#1d1e1b"/><rect x="145" y="330" width="110" height="170" fill="#262822"/><rect x="250" y="400" width="110" height="100" fill="#1d1e1b"/>
        <text x="200" y="400" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="40" fill="#d2ff00">1</text>
        ${cup(200, 300, 1.15, '#e9c45a')}`;
      for (let i = 0; i < 140; i++) s += `<rect x="${f(R() * 400)}" y="${f(R() * 470)}" width="${f(3 + R() * 5)}" height="${f(2 + R() * 3)}" fill="${['#d2ff00', '#fff', '#ff8a00', '#c7c7c7'][i % 4]}" transform="rotate(${f(R() * 180)} ${f(R() * 400)} ${f(R() * 470)})" opacity="${f(0.5 + R() * 0.5)}"/>`;
      return s;
    },
    garage(R) {
      let s = '<rect width="400" height="500" fill="#2b2e27"/>';
      for (let x = 0; x < 400; x += 40) s += `<rect x="${x}" y="0" width="38" height="300" fill="${x % 80 ? '#33362e' : '#2f322a'}"/>`;
      s += '<rect x="20" y="40" width="360" height="10" fill="#e9ead8" opacity=".8"/><rect x="20" y="40" width="360" height="40" fill="#e9ead8" opacity=".06"/>';
      s += '<path d="M0 300H400V500H0Z" fill="#1c1e19"/>';
      for (let i = -6; i <= 6; i++) s += `<path d="M200 300L${200 + i * 90} 500" stroke="#2a2c26" stroke-width="2"/>`;
      s += car(30, 330, 1.15, '#ff7a1a', '#141512');
      s += `<rect x="0" y="470" width="400" height="30" fill="#d2ff00" opacity=".1"/>`;
      return s;
    },
    portrait(R, id) {
      const bg = R() > 0.5 ? ['#d7d8cf', '#9a9b8f'] : ['#c9c4b6', '#6c6a5e'];
      return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>
        <linearGradient id="${id}j" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f211b"/><stop offset="1" stop-color="#3a3d33"/></linearGradient></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>
        <circle cx="${f(120 + R() * 160)}" cy="${f(120 + R() * 60)}" r="130" fill="#fff" opacity=".18"/>
        <path d="M60 500C70 390 130 340 200 336C270 340 330 390 340 500Z" fill="url(#${id}j)"/>
        <path d="M200 340V500" stroke="#d2ff00" stroke-width="2" opacity=".7"/>
        <rect x="178" y="270" width="44" height="76" rx="18" fill="#2b2d26"/>
        <ellipse cx="200" cy="215" rx="60" ry="74" fill="#2b2d26"/>
        <path d="${blobPath(200, 160, 66, 9 + Math.floor(R() * 9), 12, 0.18)}" fill="#1b1c18"/>
        <path d="M144 200C140 250 160 290 200 292" stroke="#d2ff00" stroke-width="2.5" fill="none" opacity=".45"/>`;
    },
    profile(R, id) {
      return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e5dc"/><stop offset="1" stop-color="#c9c8bc"/></linearGradient></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>
        <path d="M400 500V400C350 380 320 360 300 330C305 300 315 260 305 210C295 140 245 100 185 100C125 100 95 140 91 180C89 200 85 212 75 228C69 238 67 246 75 250C81 254 85 256 85 262C83 270 89 274 87 282C85 290 91 296 95 304C101 316 125 320 145 322C155 360 160 410 150 440C140 470 120 490 110 500Z" fill="#2b2d26"/>
        <path d="${blobPath(205, 125, 70, 33, 14, 0.16)}" fill="#1b1c18"/>
        <path d="M150 440C200 470 300 470 400 440V500H110Z" fill="#3a3d33"/>
        <path d="M91 180C89 200 85 212 75 228C69 238 67 246 75 250" stroke="#d2ff00" stroke-width="2" fill="none" opacity=".5"/>`;
    },
    helmet(R, id, o) {
      const dark = o && o.dark;
      return `<defs><radialGradient id="${id}s" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="${dark ? '#3a3d33' : '#f4f4ed'}"/><stop offset="1" stop-color="${dark ? '#121310' : '#cfcfc4'}"/></radialGradient></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>
        <g transform="translate(40 120) scale(1.65)">${helmetInner((o && o.livery) || 'lime', 3, id + 'h')}</g>`;
    },
    track(R, id, o) {
      const d = trackPath((o && o.seed) || 7, 360, 440, 30);
      return `<defs><filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2"/><feColorMatrix values="0 0 0 0 .17 0 0 0 0 .17 0 0 0 0 .16 0 0 0 .5 0"/></filter></defs>
        <rect width="400" height="500" fill="#2c2d2b"/><rect width="400" height="500" filter="url(#${id}n)"/>
        <path d="${blobPath(120, 130, 110, 4)}" fill="#3a4a2c" opacity=".7"/><path d="${blobPath(300, 380, 120, 8)}" fill="#3a4a2c" opacity=".6"/>
        <g transform="translate(20 30)">
          <path d="${d}" stroke="#f4f4ed" stroke-width="30" fill="none" stroke-linejoin="round"/>
          <path d="${d}" stroke="#e2342b" stroke-width="30" stroke-dasharray="7 7" fill="none" stroke-linejoin="round"/>
          <path d="${d}" stroke="#4a4b48" stroke-width="24" fill="none" stroke-linejoin="round"/>
          <path d="${d}" stroke="#d2ff00" stroke-width="1.6" stroke-dasharray="10 6" fill="none"/>
        </g>`;
    },
    crowd(R, id) {
      let s = `<rect width="400" height="500" fill="#1b1c18"/>`;
      const pal = ['#d2ff00', '#ff7a1a', '#e8e8e0', '#2d6cdf', '#c9c9be', '#6b6d61', '#d2ff00'];
      for (let y = 120; y < 520; y += 11 + y / 60) {
        const r = 2 + y / 90;
        for (let x = -10; x < 410; x += r * 2.6) s += `<circle cx="${f(x + R() * 4)}" cy="${f(y + R() * 4)}" r="${f(r)}" fill="${pal[Math.floor(R() * pal.length)]}" opacity="${f(0.55 + R() * 0.45)}"/>`;
      }
      for (let i = 0; i < 4; i++) {
        const x = 40 + R() * 320, y = 140 + R() * 160;
        s += `<path d="M${f(x)} ${f(y)}V${f(y - 90)}" stroke="#ddd" stroke-width="2"/><path d="M${f(x)} ${f(y - 90)}C${f(x + 20)} ${f(y - 100)} ${f(x + 40)} ${f(y - 80)} ${f(x + 60)} ${f(y - 90)}V${f(y - 55)}C${f(x + 40)} ${f(y - 45)} ${f(x + 20)} ${f(y - 65)} ${f(x)} ${f(y - 55)}Z" fill="${i % 2 ? '#d2ff00' : '#ff7a1a'}"/>`;
      }
      return s;
    },
    studio(R, id, o) {
      const dark = o && o.dark;
      return `<rect width="400" height="500" fill="${dark ? '#1a1b17' : '#ecebe2'}"/>
        <path d="${blobPath(120, 160, 150, 3 + Math.floor(R() * 20), 9, 0.32)}" fill="${dark ? '#282c20' : '#d2ff00'}" opacity="${dark ? 1 : 0.9}"/>
        <path d="${blobPath(300, 360, 140, 7 + Math.floor(R() * 20), 9, 0.32)}" fill="${dark ? '#33372a' : '#c9c9be'}"/>
        <path d="${blobPath(220, 260, 70, 11 + Math.floor(R() * 20), 7, 0.3)}" fill="${dark ? '#d2ff00' : '#282c20'}" opacity=".9"/>`;
    },
    sea(R, id) {
      let s = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f3"/><stop offset="1" stop-color="#f4efe4"/></linearGradient>
        <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6f95"/><stop offset="1" stop-color="#0d3b57"/></linearGradient></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>
        <path d="M0 230C60 150 140 120 220 150C290 175 340 140 400 120V300H0Z" fill="#7b8b6a"/>`;
      for (let i = 0; i < 40; i++) { const x = R() * 400, y = 190 + R() * 90; s += `<rect x="${f(x)}" y="${f(y)}" width="${f(8 + R() * 16)}" height="${f(10 + R() * 22)}" fill="${['#f2e6d0', '#e8c9a8', '#ffffff', '#d8d2c2'][i % 4]}"/>`; }
      s += `<rect y="300" width="400" height="200" fill="url(#${id}w)"/>`;
      for (let i = 0; i < 9; i++) {
        const x = 20 + R() * 340, y = 320 + R() * 150, w = 30 + R() * 40;
        s += `<path d="M${f(x)} ${f(y)}H${f(x + w)}L${f(x + w - 8)} ${f(y + 9)}H${f(x + 6)}Z" fill="#fff"/><path d="M${f(x + w / 2)} ${f(y)}V${f(y - 40 - R() * 30)}" stroke="#fff" stroke-width="1.4"/><rect x="${f(x + 2)}" y="${f(y + 14)}" width="${f(w)}" height="2" fill="#fff" opacity=".3"/>`;
      }
      return s;
    },
    golf(R, id) {
      return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe7ff"/><stop offset="1" stop-color="#f4f4ed"/></linearGradient></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>
        <path d="M0 250C100 210 200 240 400 200V500H0Z" fill="#6f9a45"/>
        <path d="M0 300C120 270 260 300 400 260V500H0Z" fill="#5a8a36"/>
        <path d="M0 380C140 340 260 380 400 350V500H0Z" fill="#477a2a"/>
        <ellipse cx="250" cy="330" rx="90" ry="20" fill="#86b65a"/>
        <path d="M262 330V230" stroke="#f4f4ed" stroke-width="3"/><path d="M262 230L300 242L262 254Z" fill="#d2ff00"/>
        <circle cx="120" cy="450" r="10" fill="#fff"/><ellipse cx="122" cy="460" rx="10" ry="3" fill="#000" opacity=".2"/>`;
    },
    padel(R, id) {
      return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3f73"/><stop offset="1" stop-color="#2a63a8"/></linearGradient></defs>
        <rect width="400" height="500" fill="#10131a"/>
        <path d="M70 140H330L400 500H0Z" fill="url(#${id}s)"/>
        <path d="M70 140H330L400 500H0Z" stroke="#fff" stroke-width="3" fill="none"/>
        <path d="M200 140V500M52 260H348M20 400H380" stroke="#fff" stroke-width="2.5" opacity=".9"/>
        <path d="M40 300H360" stroke="#e8e8e0" stroke-width="5"/><path d="M40 300V320M360 300V320" stroke="#e8e8e0" stroke-width="3"/>
        <path d="M0 60H400M0 100H400" stroke="#ffffff" opacity=".08" stroke-width="40"/>
        <circle cx="${f(120 + R() * 160)}" cy="${f(180 + R() * 60)}" r="11" fill="#d2ff00"/>
        <ellipse cx="200" cy="440" rx="16" ry="4" fill="#000" opacity=".3"/>`;
    },
    camera(R, id) {
      return `<defs><radialGradient id="${id}l" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#3b3f4a"/><stop offset=".6" stop-color="#101114"/><stop offset="1" stop-color="#050506"/></radialGradient></defs>
        <rect width="400" height="500" fill="#d9d8ce"/>
        <rect x="40" y="150" width="320" height="210" rx="22" fill="#1b1c19"/>
        <rect x="60" y="126" width="90" height="34" rx="8" fill="#1b1c19"/>
        <circle cx="200" cy="255" r="92" fill="#2a2b27"/><circle cx="200" cy="255" r="74" fill="url(#${id}l)"/>
        <circle cx="200" cy="255" r="40" fill="#08090a" stroke="#2c2f36" stroke-width="3"/>
        <path d="M168 224C180 212 196 208 212 212" stroke="#d2ff00" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>
        <path d="M222 286C230 280 236 272 238 262" stroke="#b56cff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
        <circle cx="320" cy="180" r="8" fill="#d2ff00"/>`;
    },
    bricks(R) {
      let s = '<rect width="400" height="500" fill="#ecebe2"/>';
      const pal = ['#d2ff00', '#282c20', '#ff7a1a', '#f4f4ed', '#2d6cdf', '#c9c9be'];
      for (let row = 0; row < 12; row++) {
        const y = 440 - row * 30;
        const w0 = 300 - Math.abs(row - 5) * 18;
        for (let x = 200 - w0 / 2 + (row % 2) * 15; x < 200 + w0 / 2 - 20; x += 60) {
          const c = pal[Math.floor(R() * pal.length)];
          s += `<rect x="${f(x)}" y="${y}" width="58" height="28" rx="2" fill="${c}" stroke="#00000022"/>`;
          for (let k = 0; k < 4; k++) s += `<rect x="${f(x + 6 + k * 13)}" y="${y - 4}" width="8" height="5" rx="1.5" fill="${c}" stroke="#00000022"/>`;
        }
      }
      return s;
    },
    kart(R) {
      let s = '<rect width="400" height="500" fill="#3a3b38"/>';
      for (let i = 0; i < 5; i++) s += `<path d="M${-40 + i * 30} 520C${80 + i * 20} ${300 - i * 10} ${200 + i * 10} ${260 + i * 10} 460 ${180 + i * 30}" stroke="#222" stroke-width="${f(4 + R() * 6)}" fill="none" opacity=".7"/>`;
      s += `<path d="M0 90H400" stroke="#f4f4ed" stroke-width="18" stroke-dasharray="20 20"/><path d="M0 90H400" stroke="#e2342b" stroke-width="18" stroke-dasharray="20 20" stroke-dashoffset="20"/>`;
      s += `<g transform="translate(200 300) rotate(-20)"><rect x="-55" y="-90" width="110" height="180" rx="14" fill="#d2ff00"/><rect x="-80" y="-80" width="26" height="44" rx="6" fill="#111"/><rect x="54" y="-80" width="26" height="44" rx="6" fill="#111"/><rect x="-84" y="40" width="30" height="50" rx="6" fill="#111"/><rect x="54" y="40" width="30" height="50" rx="6" fill="#111"/><circle cx="0" cy="10" r="26" fill="#282c20"/><circle cx="0" cy="10" r="14" fill="#d2ff00"/></g>`;
      return s;
    },
    hoodie(R, id) {
      return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d7b8"/><stop offset="1" stop-color="#b98b5c"/></linearGradient>
        <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a12"/><stop offset=".4" stop-color="#f3d27a"/><stop offset=".6" stop-color="#fff1b0"/><stop offset="1" stop-color="#9c741a"/></linearGradient></defs>
        <rect width="400" height="500" fill="url(#${id}s)"/>
        <rect x="0" y="0" width="120" height="500" fill="#fff" opacity=".12"/>
        <path d="M150 70C160 40 240 40 250 70L262 110C300 120 330 140 345 180L380 380L330 392L310 250L306 500H94L90 250L70 392L20 380L55 180C70 140 100 120 138 110Z" fill="#141512"/>
        <path d="M150 70C170 120 230 120 250 70" stroke="#2a2b27" stroke-width="10" fill="none"/>
        <circle cx="200" cy="245" r="56" fill="none" stroke="url(#${id}g)" stroke-width="5"/>
        <text x="200" y="262" text-anchor="middle" font-family="Instrument Serif, serif" font-size="50" fill="url(#${id}g)">N°1</text>
        <text x="200" y="335" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="24" fill="url(#${id}g)" letter-spacing="1">CHAMPION</text>`;
    },
    tee(R, id) {
      return `<rect width="400" height="500" fill="#c9c9be"/>
        <path d="M130 90L170 70C180 92 220 92 230 70L270 90L340 150L300 200L280 180V430H120V180L100 200L60 150Z" fill="#f7f7f2"/>
        <path d="M170 70C180 92 220 92 230 70" stroke="#ddd" stroke-width="5" fill="none"/>
        <rect x="160" y="150" width="80" height="100" fill="#282c20"/>
        <path d="M168 240C180 190 200 170 232 160" stroke="#d2ff00" stroke-width="3" fill="none"/>
        <text x="200" y="275" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="13" fill="#282c20">NORRIS</text>`;
    },
    foil(R, id) {
      return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6e500e"/><stop offset=".3" stop-color="#e9c45a"/><stop offset=".48" stop-color="#fff4c2"/><stop offset=".62" stop-color="#c99a2a"/><stop offset="1" stop-color="#5e430c"/></linearGradient></defs>
        <rect width="400" height="500" fill="url(#${id}g)"/>
        <path d="${contourPath(400, 500, { seed: 77, step: 10, scale: 1 / 120, levels: 10 })}" stroke="#fff6cf" stroke-width="1" fill="none" opacity=".35"/>
        <text x="200" y="285" text-anchor="middle" font-family="Instrument Serif, serif" font-style="italic" font-size="120" fill="#5e430c" opacity=".55">N°1</text>`;
    }
  };

  // Film grain baked into each scene, so it costs nothing once rasterised.
  function grain(id) {
    return `<filter id="${id}gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
      <rect width="400" height="500" filter="url(#${id}gr)" opacity=".22" style="mix-blend-mode:overlay"/>`;
  }

  function art(kind, seed, o) {
    const id = 'ar' + ++uid;
    const R = rng((seed || 1) * 97 + kind.length * 13);
    const fn = SCENES[kind] || SCENES.studio;
    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${fn(R, id, o || {})}${grain(id)}</svg>`;
  }

  // Rasterise once: an <img> backed by a blob URL is decoded and cached by the
  // browser, so scrolling/transforming it never re-renders thousands of nodes.
  const imgCache = new Map();
  function toImg(svg, key, cls) {
    let url = key && imgCache.get(key);
    if (!url) {
      url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      if (key) imgCache.set(key, url);
    }
    return `<img${cls ? ` class="${cls}"` : ''} src="${url}" alt="" decoding="async" draggable="false">`;
  }

  function artImg(kind, seed, o) {
    const key = 'a:' + kind + ':' + seed + ':' + JSON.stringify(o || {});
    return imgCache.has(key) ? toImg(null, key) : toImg(art(kind, seed, o), key);
  }

  function helmetImg(livery, seed, cls) {
    const key = 'h:' + livery + ':' + seed;
    return imgCache.has(key) ? toImg(null, key, cls || 'helmet-img') : toImg(helmetSVG(livery, seed), key, cls || 'helmet-img');
  }

  /* ---------- misc vector marks ---------- */

  function trackSVG(seed, o) {
    const opt = Object.assign({ w: 120, h: 80, stroke: 'currentColor', width: 2, pad: 8 }, o);
    return `<svg viewBox="0 0 ${opt.w} ${opt.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="${trackPath(seed, opt.w, opt.h, opt.pad)}" fill="none" stroke="${opt.stroke}" stroke-width="${opt.width}" stroke-linejoin="round"/></svg>`;
  }

  function trophySVG(kind) {
    if (kind === 'medal')
      return '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M30 0H46L60 40H44Z" fill="#d2ff00"/><path d="M70 0H54L40 40H56Z" fill="#a7c900"/><circle cx="50" cy="74" r="32" fill="none" stroke="currentColor" stroke-width="5"/><text x="50" y="88" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="36" fill="currentColor">2</text></svg>';
    if (kind === 'star')
      return '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M50 8L61 40L95 40L68 60L78 94L50 74L22 94L32 60L5 40L39 40Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M30 110H70" stroke="#d2ff00" stroke-width="6"/></svg>';
    return '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M22 10H78C78 50 66 70 50 74C34 70 22 50 22 10Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M22 18C6 18 6 46 28 50M78 18C94 18 94 46 72 50" fill="none" stroke="currentColor" stroke-width="5"/><path d="M50 74V96M30 110H70V96H30Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M40 26H60" stroke="#d2ff00" stroke-width="6"/></svg>';
  }

  Object.assign(LN, { rng, makeNoise, contours, contourPath, drawTopo, smoothClosed, blobPath, trackPath, trackPoints, trackSVG, helmetSVG, helmetInner, helmetImg, art, artImg, trophySVG, LIVERIES });
})();
