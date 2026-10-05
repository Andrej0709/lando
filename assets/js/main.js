/*
 * Site runtime: shared partials, page transitions, smooth scroll,
 * menu, data rendering and scroll choreography.
 */
(function () {
  'use strict';

  const D = window.LN_DATA;
  const LN = window.LN;
  const root = document.documentElement;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  const EASE_IO = 'cubic-bezier(.76,0,.24,1)';
  const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
  const page = document.body.dataset.page || 'home';

  clearTimeout(window.__curtainFallback);
  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const pad = (n, l = 2) => String(n).padStart(l, '0');

  const ICON = {
    bag: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 5.5h10l-.8 8.5H3.8z"/><path d="M5.6 5.5V4.4a2.4 2.4 0 0 1 4.8 0v1.1"/></svg>',
    arrow: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5"/></svg>',
    mark: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.6" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="16" y="20.6" text-anchor="middle" font-family="Instrument Serif, serif" font-style="italic" font-size="15" fill="currentColor">ln</text></svg>',
    laurel: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 33C6 28 5 18 9 10M28 33c6-5 7-15 3-23"/><path d="M9 14c-3 0-4-2-4-4 2 0 4 1 4 4zM8 20c-3 1-5-1-5-3 2-1 4 0 5 3zM9 26c-2 2-5 1-6-1 2-1 5-1 6 1zM31 14c3 0 4-2 4-4-2 0-4 1-4 4zM32 20c3 1 5-1 5-3-2-1-4 0-5 3zM31 26c2 2 5 1 6-1-2-1-5-1-6 1z"/><circle cx="20" cy="20" r="6"/></svg>'
  };

  /* =========================================================
     partials
     ========================================================= */

  function logoHTML() {
    return '<span class="t-serif">Lando</span><span class="t-sans">Norris</span>';
  }

  function headerHTML() {
    return `<header class="hdr">
      <a class="logo" href="index.html" aria-label="Lando Norris, home">${logoHTML()}</a>
      <a class="mark" href="index.html" tabindex="-1" aria-hidden="true">${ICON.mark}</a>
      <div class="hdr-r">
        <a class="btn-store" href="${page === 'home' ? '#store' : 'index.html#store'}">${ICON.bag}<span class="roll"><span data-t="Store">Store</span></span></a>
        <button class="btn-menu" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
      </div>
    </header>`;
  }

  function menuHTML() {
    const tiles = D.pages.map((p, i) => `<div class="menu-tile" data-i="${i}">${LN.artImg(p.art, p.seed, { livery: p.livery, dark: true, seed: p.seed })}<span class="lbl">${p.name}</span></div>`).join('');
    const links = D.pages.map((p, i) => `<a class="t-sans${p.key === page ? ' is-current' : ''}" data-i="${i}" href="${p.url}"><span class="w"><span class="wi">${p.name}</span></span></a>`).join('');
    const chips = D.socials.map((s) => `<a class="chip" href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join('');
    return `<div class="menu" id="menu" aria-hidden="true" data-topo="rgba(244,244,237,.06)" data-topo-seed="9">
      <div class="menu-prev">${tiles}</div>
      <nav class="menu-nav" aria-label="Main">${links}</nav>
      <div class="menu-foot">
        <span class="lbl">Unofficial fan-made design study</span>
        <div><span class="lbl" style="display:block;margin-bottom:8px;text-align:right">Follow on</span><div class="socials-row">${chips}</div></div>
      </div>
    </div>`;
  }

  function partnersMarquee(cls) {
    const one = D.partners.map((p) => `<span class="wordmark wm-${p.style}">${p.style === 'sans' ? '<i></i>' : ''}${p.name}</span>`).join('');
    return `<div class="marquee ${cls || ''}" style="--dur:46s"><div class="marquee-track">${one}${one}</div></div>`;
  }

  function socialsHTML() {
    const kinds = [['crowd', 4], ['garage', 2], ['sun', 7], ['podium', 3], ['camera', 5]];
    const phones = kinds.map(([k, s], i) => `<div class="phone" data-i="${i}"><span class="chip tag">${D.socials[i % 4].name}</span><div class="img">${LN.artImg(k, s)}</div></div>`).join('');
    const links = D.socials.map((s) => `<a class="lbl" href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join('');
    return `<section class="socials sec">
      <h2 data-anim="words"><span class="t-sans">What's up</span><span class="t-serif">on socials</span></h2>
      <div class="phones">${phones}</div>
      <p class="follow-line" data-anim="fade">Follow Lando on social media</p>
      <div class="follow-links" data-anim="fade">${links}</div>
    </section>`;
  }

  function footerHTML() {
    const pages = D.pages.map((p) => `<a class="t-sans" href="${p.url}">${p.name}</a>`).join('');
    const socials = D.socials.map((s) => `<a class="t-sans" href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join('');
    return `<footer class="foot sec">
      <div class="foot-panel" data-topo="rgba(244,244,237,.05)" data-topo-seed="31">
        <span class="foot-tab" aria-hidden="true"></span>
        <h2 class="foot-title">
          <svg class="foot-scribble" viewBox="0 0 160 70" aria-hidden="true"><path data-draw d="M8 52C22 14 44 6 52 30S70 66 86 40 108 4 122 22 136 58 152 34"/></svg>
          <span data-anim="words"><span class="t-sans">Always</span> <span class="t-serif">chasing</span></span><br>
          <span data-anim="words"><span class="t-sans">the next</span> <span class="t-serif">tenth.</span></span>
        </h2>
        <div class="foot-col foot-col--l"><span class="lbl">Pages</span>${pages}<a class="hl lbl" href="${page === 'home' ? '#store' : 'index.html#store'}">Store</a></div>
        <div class="foot-helmet" data-helmet3d="footer" aria-hidden="true"></div>
        <div class="foot-col foot-col--r"><span class="lbl">Follow on</span>${socials}<a class="hl lbl" href="#" data-demo>Sign up</a></div>
        <div class="foot-logos">${partnersMarquee('is-rev')}</div>
        <a class="btn-lime foot-biz" href="#" data-demo><span class="roll"><span data-t="Business enquiries">Business enquiries</span></span>${ICON.arrow}</a>
      </div>
      <div class="foot-bar">
        <span class="lbl">© 2026 Fan-made design study. Not affiliated with Lando Norris or McLaren.</span>
        <nav><a class="lbl" href="#" data-demo>Privacy policy</a><a class="lbl" href="#" data-demo>Terms</a></nav>
      </div>
    </footer>`;
  }

  function injectPartials() {
    document.body.insertAdjacentHTML('afterbegin', headerHTML() + menuHTML());
    $$('[data-partial]').forEach((el) => {
      const kind = el.dataset.partial;
      const html = kind === 'footer' ? footerHTML() : kind === 'socials' ? socialsHTML() : kind === 'partners' ? partnersMarquee() : '';
      el.outerHTML = html;
    });
  }

  /* =========================================================
     data rendering
     ========================================================= */

  const now = Date.now();
  const nextRace = D.races.find((r) => Date.parse(r.race) > now) || D.races[D.races.length - 1];
  const prevRace = D.races.filter((r) => Date.parse(r.race) <= now).pop() || D.races[0];

  function ordinal(v) {
    const n = parseInt(v, 10);
    if (isNaN(n)) return `<span class="dim">${v}</span>`;
    const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
    return `${n}<sup>${s}</sup>`;
  }

  function trackViz(race) {
    const pts = LN.trackPoints(race.seed || race.r, 400, 300, 34);
    const d = LN.smoothClosed(pts);
    const id = 'trk' + race.r;
    const corners = pts.map((p, i) => {
      const cx = 200, cy = 150;
      const dx = p[0] - cx, dy = p[1] - cy, len = Math.hypot(dx, dy) || 1;
      return `<text class="corner" x="${(p[0] + (dx / len) * 18).toFixed(1)}" y="${(p[1] + (dy / len) * 18 + 3).toFixed(1)}" text-anchor="middle">${pad(i + 1)}</text>`;
    }).join('');
    return `<svg viewBox="0 0 400 300" aria-label="Stylised circuit for ${race.name}">
      <path class="track-base" d="${d}"/><path id="${id}" class="track-line" d="${d}"/>
      ${corners}
      <circle class="car-dot" r="5"><animateMotion dur="9s" repeatCount="indefinite" rotate="auto"><mpath href="#${id}"/></animateMotion></circle>
    </svg><span class="lbl note">Stylised layout · not to scale</span>`;
  }

  const RENDER = {
    helmets(el) {
      const cols = [[], [], [], []];
      D.helmets.forEach((h, i) => cols[i % 4].push(h));
      el.classList.add('hgrid');
      el.innerHTML = cols.map((c, i) => `<div class="hcol" data-parallax="${[0.08, -0.12, 0.04, -0.2][i]}">${c.map((h) =>
        `<article class="hcard">${LN.helmetImg(h.livery, h.year + h.name.length)}<p class="cap lbl">${h.name}<b>${h.year}</b></p></article>`).join('')}</div>`).join('');
    },
    seasons(el) {
      el.innerHTML = `<div class="tbl-wrap"><table class="tbl ${el.dataset.light ? 'tbl--light' : ''}"><thead><tr><th>Year</th><th>Finish</th><th>Podiums</th></tr></thead><tbody>${D.seasons.map((s) =>
        `<tr><td>${s.year}</td><td>${ordinal(s.pos)}</td><td>${s.podiums}</td></tr>`).join('')}</tbody></table></div>`;
    },
    wins(el) {
      el.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Series</th><th>Grand Prix</th><th>When</th><th>Finish</th></tr></thead><tbody>${D.wins.map((w) =>
        `<tr><td>F1</td><td>${w.name}</td><td>${w.date}</td><td>${ordinal(1)}</td></tr>`).join('')}</tbody></table></div>`;
    },
    juniors(el) {
      el.innerHTML = D.juniors.map((j) => `<article class="jcard">${LN.trophySVG(j.icon)}<div><div class="yr t-sans">${j.year}</div><h3 class="t-serif">${j.name}</h3><p class="lbl" style="margin-top:8px">${j.note}</p></div></article>`).join('');
    },
    'next-race'(el) {
      const r = nextRace;
      const sched = r.sessions
        ? `<table class="sched"><tbody>${r.sessions.map((s) => `<tr><td>${s.name}</td><td>${s.day}</td><td>${s.time}</td></tr>`).join('')}</tbody></table><p class="lbl sched-note">*UK time</p>`
        : '<p class="lbl">Session times to be confirmed</p>';
      el.innerHTML = `<div class="race-panel" data-anim="fade">
        <div class="rp-name t-sans">${r.name}</div>
        <div class="rp-facts">
          <div><div class="lbl">When</div><div class="v t-sans">${r.days}<small>${r.month}</small></div></div>
          <div><div class="lbl">Length</div><div class="v t-sans">${r.len.toFixed(2)}<small>KM</small></div></div>
          <div><div class="lbl">First competed</div><div class="v t-sans">${r.first}</div></div>
          <div><div class="lbl">Distance</div><div class="v t-sans">${r.dist.toFixed(2)}<small>KM</small></div></div>
          <div><div class="lbl">Laps</div><div class="v t-sans">${r.laps}</div></div>
          <div><div class="lbl">Round</div><div class="v t-sans">${pad(r.r)}<small>/24</small></div></div>
        </div>
        <div class="rp-viz">${trackViz(r)}</div>
        <div class="rp-side">
          <div class="lbl" style="opacity:.55;margin-bottom:8px">Lando at ${r.name}</div>
          <p class="body-s">${r.note || 'Another stop on the 2026 calendar. Full weekend details will follow closer to the event.'}</p>
          <div class="lbl" style="opacity:.55;margin-bottom:6px">Schedule</div>
          ${sched}
        </div>
      </div>`;
    },
    countdown(el) {
      el.innerHTML = ['d', 'h', 'm', 's'].map((u) => `<div class="cd-unit"><span class="n t-sans" data-cd="${u}">00</span><span class="u t-sans">${u.toUpperCase()}</span></div>`).join('');
      const target = Date.parse(nextRace.race);
      const tick = () => {
        let t = Math.max(0, target - Date.now()) / 1000;
        const v = { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: Math.floor(t % 60) };
        Object.keys(v).forEach((k) => { const n = el.querySelector(`[data-cd="${k}"]`); if (n) n.textContent = pad(v[k]); });
      };
      tick();
      setInterval(tick, 1000);
    },
    upcoming(el) {
      const list = D.races.filter((r) => r.r >= nextRace.r).slice(0, parseInt(el.dataset.limit || '99', 10));
      el.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Rnd</th><th>Location</th><th>When</th><th>Laps</th><th>Distance</th><th>Circuit</th></tr></thead><tbody>${list.map((r) =>
        `<tr><td>${pad(r.r)}</td><td>${r.name}</td><td>${r.days} <span class="s">${r.month}</span></td><td>${r.laps}</td><td>${r.dist.toFixed(2)}<span class="s"> KM</span></td><td><span class="track-ico" style="display:inline-block">${LN.trackSVG(r.seed, { w: 54, h: 36, pad: 4, width: 1.6 })}</span></td></tr>`).join('')}</tbody></table></div>`;
    },
    results(el) {
      const list = D.races.filter((r) => Date.parse(r.race) <= now);
      el.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Round</th><th>Location</th><th>When</th><th>Finish</th></tr></thead><tbody>${list.map((r) =>
        `<tr class="done-row"><td>${pad(r.r)}</td><td>${r.name}</td><td>${r.when}</td><td class="${r.res === '1st' ? 'res-win' : ''}">${ordinal(r.res)}</td></tr>`).join('')}</tbody></table></div>`;
    },
    'race-strip'(el) {
      el.innerHTML = `
        <div class="rs-card"><span class="lbl" style="opacity:.55">Previous</span><span class="big t-sans">${prevRace.name}</span><span class="lbl">Finish ${prevRace.res || '—'}</span></div>
        <div class="rs-card"><span class="lbl" style="opacity:.55">Next · Rnd ${pad(nextRace.r)}</span><span class="big t-sans">${nextRace.name}</span><span class="lbl hl">${nextRace.days} ${nextRace.month}</span></div>
        <div class="rs-card"><span class="lbl" style="opacity:.55">Circuit</span><span class="map">${LN.trackSVG(nextRace.seed, { w: 120, h: 60, width: 2 })}</span></div>
        <div class="rs-card rs-card--num"><span class="big t-serif">ln</span></div>`;
    },
    partners(el) {
      el.innerHTML = partnersMarquee();
    }
  };

  function renderData() {
    $$('[data-render]').forEach((el) => {
      const fn = RENDER[el.dataset.render];
      if (fn) fn(el);
    });
    $$('[data-next-name]').forEach((el) => (el.textContent = nextRace.gp || nextRace.name));
    $$('[data-next-city]').forEach((el) => (el.textContent = nextRace.name));
    $$('[data-career]').forEach((el) => (el.dataset.count = D.career[el.dataset.career]));
    $$('[data-season-wins]').forEach((el) => (el.textContent = pad(D.races.filter((r) => r.res === '1st').length)));
    $$('[data-age]').forEach((el) => {
      const b = new Date('1999-11-13T00:00:00Z'), n = new Date();
      el.textContent = n.getUTCFullYear() - b.getUTCFullYear() - (n < new Date(Date.UTC(n.getUTCFullYear(), 10, 13)) ? 1 : 0);
    });
    $$('[data-blob]').forEach((el) => (el.innerHTML = `<path d="${LN.blobPath(200, 200, 170, +el.dataset.blob || 5, 9, 0.28)}"/>`));
    $$('[data-next-round]').forEach((el) => (el.textContent = pad(nextRace.r)));
    $$('[data-next-map]').forEach((el) => (el.innerHTML = LN.trackSVG(nextRace.seed, { w: 120, h: 60, width: 2 })));
    $$('[data-art]').forEach((el) => {
      const o = { livery: el.dataset.livery, dark: 'dark' in el.dataset, seed: +el.dataset.seed || 1 };
      el.insertAdjacentHTML('afterbegin', LN.artImg(el.dataset.art, +el.dataset.seed || 1, o));
    });
    $$('[data-helmet]').forEach((el) => el.insertAdjacentHTML('afterbegin', LN.helmetImg(el.dataset.helmet, +el.dataset.seed || 3)));
    $$('[data-laurel]').forEach((el) => el.insertAdjacentHTML('afterbegin', ICON.laurel));
    $$('[data-icon]').forEach((el) => el.insertAdjacentHTML('beforeend', ICON[el.dataset.icon] || ''));
  }

  /* =========================================================
     topographic backgrounds
     ========================================================= */

  const topoHosts = [];
  function setupTopo() {
    $$('[data-topo]').forEach((host, i) => {
      const c = document.createElement('canvas');
      c.className = 'topo';
      c.setAttribute('aria-hidden', 'true');
      host.prepend(c);
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.style.isolation = 'isolate';
      topoHosts.push({ host, c, w: 0, h: 0, seed: +host.dataset.topoSeed || i * 7 + 3, color: host.dataset.topo });
    });
  }
  function drawTopos(force) {
    topoHosts.forEach((t) => {
      const w = t.host.clientWidth, h = t.host.clientHeight;
      if (!force && Math.abs(w - t.w) < 2 && Math.abs(h - t.h) < 40) return;
      t.w = w; t.h = h;
      LN.drawTopo(t.c, { seed: t.seed, color: t.color, scale: 1 / 380, step: 9, levels: 10 });
    });
  }

  /* =========================================================
     text splitting
     ========================================================= */

  function splitInto(el, wrap) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const parts = ch.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(' '));
            else frag.appendChild(wrap(p));
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR' && ch.tagName !== 'svg' && !ch.classList.contains('w')) {
          walk(ch);
        }
      });
    };
    walk(el);
  }
  const wordMask = (t) => {
    const w = document.createElement('span');
    w.className = 'w';
    const i = document.createElement('span');
    i.className = 'wi';
    i.textContent = t;
    w.appendChild(i);
    return w;
  };
  const wordFade = (t) => {
    const s = document.createElement('span');
    s.className = 'sw';
    s.textContent = t;
    return s;
  };

  /* =========================================================
     smooth scroll
     ========================================================= */

  let lenis = null;
  function setupScroll() {
    if (window.Lenis && !REDUCED) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      if (HAS_GSAP) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
      const target = document.getElementById(url.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      if (document.body.classList.contains('menu-open')) closeMenu();
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    });
  }

  /* =========================================================
     header colour follows the section underneath
     ========================================================= */

  let hdr;
  function bgOf(el) {
    while (el && el !== document.documentElement) {
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (m && (m[3] === undefined || +m[3] > 0.5)) return m.map(Number);
      el = el.parentElement;
    }
    return [244, 244, 237];
  }
  function applyHeader() {
    if (!hdr || document.body.classList.contains('menu-open')) return;
    const stack = document.elementsFromPoint(window.innerWidth / 2, 34);
    const el = stack.find((n) => !n.closest('.hdr, .menu, .curtain, .toast'));
    const [r, g, b] = bgOf(el);
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    hdr.classList.toggle('is-dark', lum < 0.5);
  }
  let hdrQueued = false;
  function updateHeader() {
    if (hdrQueued) return;
    hdrQueued = true;
    requestAnimationFrame(() => {
      hdrQueued = false;
      applyHeader();
    });
  }

  /* =========================================================
     menu
     ========================================================= */

  let menu, menuBtn, menuOpen = false, menuAnims = [];
  function setupMenu() {
    menu = $('#menu');
    menuBtn = $('.btn-menu');
    menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) closeMenu(); });
    const prev = $('.menu-prev', menu);
    $$('.menu-nav a', menu).forEach((a) => {
      a.addEventListener('mouseenter', () => {
        prev.classList.add('has-focus');
        $$('.menu-tile', prev).forEach((t) => t.classList.toggle('is-on', t.dataset.i === a.dataset.i));
      });
      a.addEventListener('mouseleave', () => prev.classList.remove('has-focus'));
    });
  }
  function openMenu() {
    menuOpen = true;
    menuAnims.forEach((a) => a.cancel());
    document.body.classList.add('menu-open');
    menu.style.visibility = 'visible';
    menu.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    hdr.classList.add('is-dark');
    if (lenis) lenis.stop();
    const d = REDUCED ? 1 : 900;
    menuAnims = [menu.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: d, easing: EASE_IO, fill: 'forwards' })];
    $$('.menu-nav .wi', menu).forEach((w, i) => menuAnims.push(w.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: d, delay: REDUCED ? 0 : 260 + i * 70, easing: EASE_OUT, fill: 'both' })));
    $$('.menu-tile', menu).forEach((t, i) => menuAnims.push(t.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: d, delay: REDUCED ? 0 : 320 + i * 80, easing: EASE_OUT, fill: 'both' })));
  }
  function closeMenu() {
    menuOpen = false;
    menuAnims.forEach((a) => a.cancel());
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    menu.setAttribute('aria-hidden', 'true');
    const a = menu.animate([{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: REDUCED ? 1 : 750, easing: EASE_IO, fill: 'forwards' });
    menuAnims = [a];
    document.body.classList.remove('menu-open');
    updateHeader();
    a.onfinish = () => { if (!menuOpen) menu.style.visibility = 'hidden'; };
    if (lenis) lenis.start();
  }

  /* =========================================================
     curtain: first load + page transitions
     ========================================================= */

  const curtain = $('.curtain');
  function revealPage() {
    const first = !sessionStorage.getItem('ln-seen');
    sessionStorage.setItem('ln-seen', '1');
    const count = $('.curtain-count', curtain);
    const bar = $('.curtain-bar', curtain);
    const lift = () => {
      const a = curtain.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: REDUCED ? 1 : 1000, easing: EASE_IO, fill: 'forwards' });
      setTimeout(onRevealed, REDUCED ? 0 : 380);
      return a;
    };
    if (first && !REDUCED) {
      const t0 = performance.now(), dur = 1300;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        count.textContent = pad(Math.round(e * 100));
        bar.style.transform = `scaleX(${e})`;
        if (p < 1) requestAnimationFrame(step);
        else setTimeout(lift, 120);
      };
      requestAnimationFrame(step);
    } else {
      count.textContent = '';
      lift();
    }
  }

  let revealed = false;
  function onRevealed() {
    if (revealed) return;
    revealed = true;
    document.body.classList.remove('is-loading');
    window.__lnRevealed = true;
    window.dispatchEvent(new Event('ln:reveal'));
    introAnim();
    if (HAS_GSAP) ScrollTrigger.refresh();
    applyHeader();
    if (location.hash) {
      const t = document.getElementById(location.hash.slice(1));
      if (t) setTimeout(() => (lenis ? lenis.scrollTo(t, { immediate: true }) : t.scrollIntoView()), 50);
    }
  }

  function setupTransitions() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same-page anchors handled elsewhere
      if (!/\.html$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      $('.curtain-count', curtain).textContent = '';
      $('.curtain-bar', curtain).style.transform = 'scaleX(0)';
      curtain.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: REDUCED ? 1 : 750, easing: EASE_IO, fill: 'forwards' })
        .onfinish = () => { location.href = url.href; };
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) curtain.animate([{ transform: 'translateY(-100%)' }], { duration: 1, fill: 'forwards' });
    });
  }

  /* =========================================================
     small things
     ========================================================= */

  function toast(msg) {
    let t = $('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast lbl';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  function setupDemoLinks() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-demo]');
      if (!a) return;
      e.preventDefault();
      toast('Design study: this action is a placeholder');
    });
  }

  function countUp(el) {
    const end = parseFloat(el.dataset.count);
    const len = el.dataset.pad ? +el.dataset.pad : 0;
    const dur = REDUCED ? 1 : 1600;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const v = Math.round(end * (1 - Math.pow(1 - p, 4)));
      el.textContent = len ? pad(v, len) : v;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function onEnter(el, fn, margin) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { fn(en.target); io.unobserve(en.target); } }), { rootMargin: margin || '0px 0px -12% 0px' });
    io.observe(el);
  }

  /* =========================================================
     intro + scroll choreography
     ========================================================= */

  function introAnim() {
    const items = $$('[data-intro]');
    items.forEach((el, i) => {
      const delay = REDUCED ? 0 : 120 + i * 110;
      if (el.dataset.intro === 'words') {
        $$('.wi', el).forEach((w, k) => w.animate([{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }], { duration: REDUCED ? 1 : 1300, delay: delay + k * 60, easing: EASE_OUT, fill: 'both' }));
      } else {
        el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: REDUCED ? 1 : 1100, delay, easing: EASE_OUT, fill: 'both' });
      }
    });
  }

  function prepIntro() {
    // hide intro elements until the curtain lifts
    $$('[data-intro]').forEach((el) => {
      if (el.dataset.intro === 'words') {
        splitInto(el, wordMask);
        $$('.wi', el).forEach((w) => (w.style.transform = 'translateY(115%)'));
      } else el.style.opacity = '0';
    });
  }

  function drawPath(p) {
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
    return len;
  }

  function setupAnimations() {
    // count-ups and track line drawing work with or without GSAP
    $$('[data-count]').forEach((el) => onEnter(el, countUp));
    $$('.rp-viz .track-line').forEach((p) => {
      const len = drawPath(p);
      onEnter(p, () => p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: REDUCED ? 1 : 2400, easing: EASE_OUT, fill: 'forwards' }));
    });

    if (!HAS_GSAP || REDUCED) {
      $$('[data-draw]').forEach((p) => (p.style.strokeDashoffset = 0));
      $$('.mani [data-scrub] .sw').forEach((w) => (w.style.opacity = 1));
      return;
    }

    // word reveals
    $$('[data-anim="words"]').forEach((el) => {
      splitInto(el, wordMask);
      gsap.from($$('.wi', el), { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    $$('[data-anim="fade"]').forEach((el) => {
      gsap.from(el, { y: 36, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    // image reveal + inner parallax
    $$('.shot .img, .camp .img, .sc .img, .oft-media .img').forEach((img) => {
      gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: img, start: 'top 92%' } });
      const svg = img.querySelector('img, svg');
      if (svg) gsap.fromTo(svg, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // generic parallax
    $$('[data-parallax]').forEach((el) => {
      const s = parseFloat(el.dataset.parallax) || 0.1;
      gsap.fromTo(el, { y: () => s * window.innerHeight * 0.5 }, { y: () => -s * window.innerHeight * 0.5, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    });

    // manifesto: words light up while scrolling
    $$('[data-scrub]').forEach((el) => {
      splitInto(el, wordFade);
      gsap.to($$('.sw', el), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true } });
    });

    // signature-like scribbles draw on scroll
    $$('[data-draw]').forEach((p) => {
      const len = drawPath(p);
      gsap.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: p.closest('section, footer, .foot-panel') || p, start: 'top 75%', end: 'top 15%', scrub: 0.6 } });
      p.dataset.len = len;
    });

    pageScenes();
  }

  function pageScenes() {
    // HOME: pinned paddock message
    const msg = $('.msg');
    if (msg) {
      const rows = $$('.msg-row', msg);
      const scrib = $('.msg-scribble path', msg);
      const tl = gsap.timeline({ scrollTrigger: { trigger: msg, start: 'top top', end: '+=160%', pin: $('.msg-pin', msg), scrub: true } });
      tl.fromTo(rows[0], { xPercent: 0 }, { xPercent: -30, ease: 'none' }, 0)
        .fromTo(rows[1], { xPercent: -30 }, { xPercent: 0, ease: 'none' }, 0)
        .fromTo($('.msg-card', msg), { scale: 0.7, rotate: -4 }, { scale: 1, rotate: 2, ease: 'none' }, 0);
      if (scrib) {
        const len = scrib.dataset.len || drawPath(scrib);
        gsap.killTweensOf(scrib);
        tl.fromTo(scrib, { strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', duration: 0.6 }, 0.15);
      }
    }

    // HOME: journey background shifts from olive to cream
    const jr = $('.journey');
    if (jr) {
      // text colour flips in one step where the background crosses mid-grey,
      // so the copy never sits grey-on-grey
      gsap.timeline({ scrollTrigger: { trigger: jr, start: 'top 60%', end: 'bottom bottom', scrub: true } })
        .to(jr, { backgroundColor: '#55584a', ease: 'none', duration: 1 })
        .to(jr, { backgroundColor: '#a7a89c', ease: 'none', duration: 1 })
        .to(jr, { color: '#1d1f17', ease: 'steps(1)', duration: 0.5 }, 1.45)
        .to(jr, { backgroundColor: '#f4f4ed', ease: 'none', duration: 1 }, 2);
      $$('.shot', jr).forEach((s) => {
        const sp = parseFloat(s.dataset.speed) || 0;
        gsap.to(s, { y: () => -sp * window.innerHeight, ease: 'none', scrollTrigger: { trigger: jr, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      });
      const cnt = $('.journey-count', jr);
      if (cnt) ScrollTrigger.create({ trigger: jr, start: 'top top', end: 'bottom bottom', onUpdate: (st) => (cnt.textContent = pad(1 + Math.min(4, Math.floor(st.progress * 5)))) });
    }

    // HOME: socials phones fan out
    const phones = $$('.phone');
    if (phones.length) {
      const n = phones.length, mid = (n - 1) / 2;
      phones.forEach((p, i) => {
        gsap.fromTo(p, { rotate: 0, xPercent: 0, y: 60 }, {
          rotate: (i - mid) * 11, xPercent: (i - mid) * 52, y: Math.abs(i - mid) * 26, ease: 'none',
          scrollTrigger: { trigger: '.phones', start: 'top 85%', end: 'center 50%', scrub: true }
        });
      });
    }

    // HOME: store collage drift
    $$('.sc').forEach((c, i) => {
      gsap.fromTo(c, { y: 80 + i * 30 }, { y: -60 - i * 20, ease: 'none', scrollTrigger: { trigger: '.store', start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // ON TRACK: horizontal junior career rail
    const jr2 = $('.juniors');
    if (jr2) {
      const track = $('.jtrack', jr2);
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: jr2, start: 'top top', end: () => '+=' + dist(), pin: $('.juniors-pin', jr2), scrub: true, invalidateOnRefresh: true } });
    }

    // ON TRACK: helmet drifts down as the hero scrolls away
    const oth = $('.ot-helmet');
    if (oth) gsap.to(oth, { y: () => window.innerHeight * 0.35, rotate: 8, ease: 'none', scrollTrigger: { trigger: '.ot-hero', start: 'top top', end: 'bottom top', scrub: true } });

    // big stat counter scale
    const sn = $('.stats-num');
    if (sn) gsap.from(sn, { yPercent: 30, ease: 'none', scrollTrigger: { trigger: sn, start: 'top bottom', end: 'top 30%', scrub: true } });

    // footer helmet rises
    const fh = $('.foot-helmet');
    if (fh) gsap.from(fh, { yPercent: 30, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.foot-panel', start: 'top bottom', end: 'top 20%', scrub: true } });
  }

  /* =========================================================
     boot
     ========================================================= */

  function boot() {
    injectPartials();
    hdr = $('.hdr');
    renderData();
    setupTopo();
    setupScroll();
    setupMenu();
    setupTransitions();
    setupDemoLinks();
    prepIntro();
    setupAnimations();
    applyHeader();

    const onScroll = () => updateHeader();
    if (lenis) lenis.on('scroll', onScroll);
    else window.addEventListener('scroll', onScroll, { passive: true });

    let rz;
    window.addEventListener('resize', () => {
      clearTimeout(rz);
      rz = setTimeout(() => { drawTopos(false); updateHeader(); }, 200);
    });

    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const timeout = new Promise((r) => setTimeout(r, 2500));
    Promise.race([fontsReady, timeout]).then(() => {
      drawTopos(true);
      if (HAS_GSAP) ScrollTrigger.refresh();
      revealPage();
    });
    window.addEventListener('load', () => { drawTopos(false); if (HAS_GSAP) ScrollTrigger.refresh(); });
  }

  boot();
})();
