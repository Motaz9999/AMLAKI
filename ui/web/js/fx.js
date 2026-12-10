/* AMLAKI — visual FX: 3-D gold point-cloud skyline + contour field (no deps) */
(function () {
  /* Build a point cloud of three towers (edges + floor slabs + facade dust) */
  function buildSkyline() {
    const pts = [];
    const tower = (cx, cz, w, d, h, twist) => {
      const floors = Math.round(h / 0.11);
      for (let f = 0; f <= floors; f++) {
        const y = -1.1 + (f / floors) * h; const a = twist * (f / floors);
        const ca = Math.cos(a), sa = Math.sin(a);
        const per = f % 4 === 0 ? 70 : 26;
        for (let i = 0; i < per; i++) {
          const t = i / per, side = Math.floor(t * 4), u = (t * 4) % 1;
          let x, z;
          if (side === 0) { x = -w + 2 * w * u; z = -d; } else if (side === 1) { x = w; z = -d + 2 * d * u; }
          else if (side === 2) { x = w - 2 * w * u; z = d; } else { x = -w; z = d - 2 * d * u; }
          pts.push({ x: cx + x * ca - z * sa, y, z: cz + x * sa + z * ca, b: f % 4 === 0 ? 1 : 0.5 });
        }
      }
      // vertical edges
      for (let k = 0; k < 4; k++) for (let s = 0; s < 120; s++) {
        const fy = s / 120, a = twist * fy, ca = Math.cos(a), sa = Math.sin(a);
        const x = k < 2 ? -w : w, z = k % 2 ? -d : d;
        pts.push({ x: cx + x * ca - z * sa, y: -1.1 + fy * h, z: cz + x * sa + z * ca, b: 1.25 });
      }
      // spire
      for (let s = 0; s < 40; s++) pts.push({ x: cx, y: -1.1 + h + s * 0.008, z: cz, b: 1.4 });
    };
    tower(0, 0, 0.28, 0.28, 2.55, 0.7);
    tower(-0.85, 0.25, 0.22, 0.3, 1.65, 0);
    tower(0.82, -0.2, 0.24, 0.24, 1.95, -0.35);
    tower(-0.35, -0.75, 0.18, 0.18, 1.1, 0);
    tower(0.4, 0.8, 0.2, 0.16, 1.25, 0.2);
    // ground grid
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) if ((i + j) % 2 === 0) pts.push({ x: i * 0.13, y: -1.12, z: j * 0.13, b: 0.28 });
    // ambient dust
    for (let i = 0; i < 700; i++) pts.push({ x: (Math.random() - .5) * 5, y: (Math.random() - .3) * 3.4, z: (Math.random() - .5) * 5, b: 0.18, dust: true });
    pts.forEach((p) => { p.ox = p.x; p.oy = p.y; p.oz = p.z; p.r = Math.random(); p.dx = (Math.random() - .5); p.dy = (Math.random() - .5); p.dz = (Math.random() - .5); });
    return pts;
  }

  A.skyline = (canvas, { scrollEl = window, intro = true } = {}) => {
    const ctx = canvas.getContext('2d');
    const pts = buildSkyline();
    let W, H, dpr, raf, t0 = performance.now(), mx = 0, my = 0, tx = 0, ty = 0, scatter = 0;
    const resize = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
    const onMove = (e) => { tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5); };
    const onScroll = () => { scatter = Math.min(1, Math.max(0, scrollY / (H * 0.9))); };
    resize(); addEventListener('resize', resize); addEventListener('pointermove', onMove); addEventListener('scroll', onScroll, { passive: true });
    const frame = (now) => {
      const t = (now - t0) / 1000;
      mx += (tx - mx) * .04; my += (ty - my) * .04;
      const build = intro ? Math.min(1, t / 2.6) : 1; const ease = 1 - Math.pow(1 - build, 3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const rotY = t * 0.12 + mx * 0.9, rotX = -0.22 + my * 0.25;
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      const scale = Math.min(W * 0.9, H) * 0.27, cxp = W / 2, cyp = H * 0.66;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        // intro: rise from ground by height
        const lift = p.dust ? 1 : Math.min(1, Math.max(0, (ease * 3.2 - (p.oy + 1.1) * 0.9)));
        if (lift <= 0) continue;
        const s = scatter * scatter * 2.2;
        let x = p.ox + p.dx * s, y = (p.dust ? p.oy + Math.sin(t * .4 + p.r * 9) * .04 : -1.1 + (p.oy + 1.1) * lift) + p.dy * s, z = p.oz + p.dz * s;
        // rotate
        let x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        let y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const persp = 3.6 / (3.6 + z2);
        const px = cxp + x1 * scale * persp, py = cyp - y1 * scale * persp;
        if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue;
        const tw = p.dust ? .5 + .5 * Math.sin(t * 1.4 + p.r * 30) : 1;
        const a = Math.min(1, p.b * persp * 0.62 * tw * (1 - scatter * .55));
        const sz = (p.b > 1 ? 1.5 : 1.05) * persp * dpr / dpr;
        ctx.fillStyle = p.b > 1 ? `rgba(246,226,170,${a})` : `rgba(214,176,96,${a})`;
        ctx.fillRect(px, py, sz, sz);
      }
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', onMove); removeEventListener('scroll', onScroll); };
  };

  /* Topographic gold contour field (auth + error pages) */
  A.contours = (canvas) => {
    const ctx = canvas.getContext('2d'); let W, H, dpr, raf, mx = .5, my = .5;
    const resize = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
    const mv = (e) => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; };
    resize(); addEventListener('resize', resize); addEventListener('pointermove', mv);
    const f = (now) => {
      const t = now / 1000; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const lines = 46;
      for (let l = 0; l < lines; l++) {
        const base = (l / lines) * H * 1.2 - H * .1;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 8) {
          const nx = x / W;
          const d = Math.hypot(nx - mx, (base / H) - my);
          const y = base + Math.sin(nx * 5 + t * .35 + l * .22) * 18 + Math.sin(nx * 11 - t * .2 + l * .5) * 6 - Math.exp(-d * d * 18) * 60;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        const a = 0.05 + 0.22 * Math.pow(Math.sin((l / lines) * Math.PI), 2);
        ctx.strokeStyle = `rgba(214,176,96,${a})`; ctx.lineWidth = l % 6 === 0 ? 1.2 : .6; ctx.stroke();
      }
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', mv); };
  };
})();
