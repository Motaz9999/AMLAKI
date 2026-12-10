/* AMLAKI — Luxe interaction layer (preloader, cursor, magnetic, tilt, spotlight, count-up) */
(function () {
  const fine = matchMedia('(pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const embed = new URLSearchParams(location.search).has('embed');

  /* ---------- Preloader (first landing visit per session) ---------- */
  function preloader() {
    let seen = false; try { seen = sessionStorage.getItem('amlaki-intro') === '1'; sessionStorage.setItem('amlaki-intro', '1'); } catch (e) {}
    if (seen || reduce || embed) return;
    const el = document.createElement('div'); el.className = 'preloader';
    el.innerHTML = `<div class="pl-half pl-top"></div><div class="pl-half pl-bot"></div><div class="pl-inner"><div class="pl-word">${'AMLAKI'.split('').map((c, i) => `<span style="animation-delay:${.08 * i}s">${c}</span>`).join('')}</div><div class="pl-line"><i></i></div><div class="pl-meta"><span>EST. 2026</span><span class="pl-n">000</span><span>AMMAN</span></div></div>`;
    document.body.appendChild(el);
    const bar = el.querySelector('.pl-line i'), n = el.querySelector('.pl-n'), t0 = performance.now(), D = 1900;
    const step = (now) => { const p = Math.min(1, (now - t0) / D), k = 1 - Math.pow(1 - p, 3); bar.style.transform = `scaleX(${k})`; n.textContent = String(Math.round(k * 100)).padStart(3, '0'); if (p < 1) requestAnimationFrame(step); else { el.classList.add('done'); setTimeout(() => el.remove(), 1400); } };
    requestAnimationFrame(step);
  }

  /* ---------- Cursor ---------- */
  let dot, ring, cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
  function cursor() {
    if (!fine || embed) return;
    dot = document.createElement('div'); dot.className = 'cur-dot';
    ring = document.createElement('div'); ring.className = 'cur-ring';
    document.body.append(dot, ring);
    addEventListener('pointermove', (e) => { cx = e.clientX; cy = e.clientY; dot.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`; });
    const loop = () => { rx += (cx - rx) * .16; ry += (cy - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('pointerover', (e) => {
      const on = document.body.classList.contains('is-landing');
      dot.style.display = ring.style.display = on ? '' : 'none';
      if (!on) return;
      ring.classList.toggle('view', !!e.target.closest('.showcase-frame, .role-card, .panel'));
      ring.classList.toggle('hover', !ring.classList.contains('view') && !!e.target.closest('a, button, .price-card'));
    });
  }

  /* ---------- Delegated: spotlight, tilt, magnetic ---------- */
  const TILT = '.role-card, .price-card, .panel, .prop-card, .hero-float, .welcome, .doc-preview, .auth-card .role-pick label';
  const MAG = '.landing .btn-lg, .landing .l-nav .btn, .topbar .icon-btn, .btn-primary';
  let tiltEl = null, magEl = null;
  function delegated() {
    document.addEventListener('pointermove', (e) => {
      if (!fine || reduce) return;
      const card = e.target.closest('.card');
      if (card) { const r = card.getBoundingClientRect(); card.style.setProperty('--mx', e.clientX - r.left + 'px'); card.style.setProperty('--my', e.clientY - r.top + 'px'); if (!card.querySelector(':scope > .spot-border')) { const s = document.createElement('i'); s.className = 'spot-border'; card.appendChild(s); } }

      const t = e.target.closest(TILT);
      if (tiltEl && tiltEl !== t) resetTilt(tiltEl);
      if (t) {
        tiltEl = t; t.classList.add('tilt', 'tilting');
        if (!t.querySelector(':scope > .sheen')) { const s = document.createElement('i'); s.className = 'sheen'; if (getComputedStyle(t).position === 'static') t.style.position = 'relative'; t.appendChild(s); }
        const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        const amt = t.matches('.welcome') ? 2.5 : t.matches('.panel') ? 4 : 7;
        t.style.transform = `perspective(1100px) rotateX(${(-py * amt).toFixed(2)}deg) rotateY(${(px * amt).toFixed(2)}deg) translateZ(0)`;
        t.style.setProperty('--sx', (px + .5) * 100 + '%'); t.style.setProperty('--sy', (py + .5) * 100 + '%');
      }

      const m = e.target.closest(MAG);
      if (magEl && magEl !== m) { magEl.classList.remove('pulling'); magEl.style.transform = ''; }
      if (m) { magEl = m; m.classList.add('magnetic', 'pulling'); const r = m.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); m.style.transform = `translate(${dx * .22}px, ${dy * .32}px)`; }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { if (tiltEl) resetTilt(tiltEl); if (magEl) magEl.style.transform = ''; });
  }
  function resetTilt(t) { t.classList.remove('tilting'); t.style.transform = ''; tiltEl = null; }

  /* ---------- KPI count-up ---------- */
  function countUp(root) {
    root.querySelectorAll('.kpi-value, .stat b span[data-count]').forEach((el) => {
      const node = [...el.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.textContent)); if (!node) return;
      const raw = node.textContent.trim(); const target = parseFloat(raw.replace(/,/g, '')); if (isNaN(target)) return;
      const dec = (raw.split('.')[1] || '').length, comma = raw.includes(','), t0 = performance.now(), D = 1400;
      const fmt = (v) => { let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); return s; };
      const step = (now) => { const p = Math.min(1, (now - t0) / D), k = 1 - Math.pow(1 - p, 4); node.textContent = fmt(target * k); if (p < 1) requestAnimationFrame(step); else node.textContent = raw; };
      requestAnimationFrame(step);
    });
  }

  /* ---------- Landing extras ---------- */
  function landingExtras(root) {
    const land = root.querySelector('.landing'); if (!land) return;
    preloader();
    const grain = document.createElement('div'); grain.className = 'grain'; land.appendChild(grain);
    const line = document.createElement('div'); line.className = 'scroll-line'; land.appendChild(line);
    const hero = land.querySelector('.hero');
    hero.insertAdjacentHTML('afterbegin', '<div class="aurora"></div>');
    hero.insertAdjacentHTML('beforeend', `<div class="hero-frame"></div><div class="hero-coords">31.9539° N · 35.9106° E</div><div class="hero-coords r">N° 001 — ${new Date().getFullYear()}</div>`);
    // split first headline line into characters (LTR only; Arabic letters must stay joined)
    if (A.lang !== 'ar') { const s = land.querySelector('.hero-title .line:first-child > span'); if (s) { s.style.animation = 'none'; s.style.transform = 'none'; s.innerHTML = [...s.textContent].map((c, i) => `<span class="ch" style="animation-delay:${(embed ? 0 : 2.1) + i * .045}s">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); } }
    const onS = () => { const h = document.documentElement.scrollHeight - innerHeight; line.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
    addEventListener('scroll', onS, { passive: true }); A.onCleanup(() => removeEventListener('scroll', onS));
  }

  /* ---------- Hook into router ---------- */
  const orig = A.router.render;
  A.router.render = function () {
    orig.apply(this, arguments);
    const root = document.getElementById('root');
    const page = root.querySelector('.page'); if (page) { page.classList.remove('page-enter'); void page.offsetWidth; page.classList.add('page-enter'); }
    if (!reduce) countUp(root);
    landingExtras(root);
  };

  cursor(); delegated();
})();
