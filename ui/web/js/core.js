/* AMLAKI — core helpers: i18n, icons, theme, router, UI primitives */
(function () {
  const A = (window.A = {});

  /* ---------- i18n ---------- */
  const safeGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const q = new URLSearchParams(location.search);
  A.lang = q.get('lang') || safeGet('amlaki-lang') || 'ar';
  A.L = (ar, en) => (A.lang === 'ar' ? ar : en);
  A.setLang = (l) => { A.lang = l; safeSet('amlaki-lang', l); A.applyLang(); A.router.render(); };
  A.applyLang = () => {
    document.documentElement.lang = A.lang;
    document.documentElement.dir = A.lang === 'ar' ? 'rtl' : 'ltr';
  };

  /* ---------- theme ---------- */
  A.theme = safeGet('amlaki-theme') || 'dark';
  A.applyTheme = () => document.documentElement.setAttribute('data-theme', A.theme);
  A.toggleTheme = () => { A.theme = A.theme === 'dark' ? 'light' : 'dark'; safeSet('amlaki-theme', A.theme); A.applyTheme(); A.router.render(); };

  /* ---------- role ---------- */
  A.role = safeGet('amlaki-role') || 'owner';
  A.setRole = (r) => { A.role = r; safeSet('amlaki-role', r); location.hash = A.home(r); };
  A.home = (r = A.role) => ({ owner: '#/owner', tenant: '#/tenant', staff: '#/staff', admin: '#/admin' })[r];

  /* ---------- formatting ---------- */
  A.money = (n, d = 0) => {
    const s = Number(n).toLocaleString(A.lang === 'ar' ? 'ar-JO' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    return A.lang === 'ar' ? `${s} د.أ` : `JD ${s}`;
  };
  A.num = (n) => Number(n).toLocaleString(A.lang === 'ar' ? 'ar-JO' : 'en-US');
  A.date = (iso) => new Date(iso).toLocaleDateString(A.lang === 'ar' ? 'ar-JO' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  A.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- icons (1.6 stroke, 24 grid) ---------- */
  const P = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    building: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3',
    door: 'M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M15 12h.01',
    users: 'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-1a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    user: 'M20 21v-1a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6',
    receipt: 'M5 3v18l2.5-1.5L10 21l2-1.5 2 1.5 2.5-1.5L19 21V3l-2.5 1.5L14 3l-2 1.5L10 3 7.5 4.5zM9 9h6M9 13h6',
    wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
    chart: 'M3 3v18h18M7 15l4-4 3 3 6-6',
    pie: 'M21 12a9 9 0 1 1-9-9v9zM15 3.5A9 9 0 0 1 20.5 9H15z',
    bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3',
    plus: 'M12 5v14M5 12h14',
    filter: 'M3 5h18l-7 8.5V20l-4-2v-4.5z',
    download: 'M12 3v12M7 10l5 5 5-5M5 21h14',
    upload: 'M12 21V9M7 14l5-5 5 5M5 3h14',
    chevR: 'M9 6l6 6-6 6', chevL: 'M15 6l-6 6 6 6', chevD: 'M6 9l6 6 6-6',
    arrowR: 'M5 12h14M13 6l6 6-6 6', arrowUR: 'M7 17 17 7M8 7h9v9',
    check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6 6 18',
    dots: 'M12 12h.01M19 12h.01M5 12h.01',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 1 1 8 0v4', eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
    calendar: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4',
    card: 'M2 6h20v12H2zM2 10h20M6 15h4',
    bank: 'M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18',
    cash: 'M2 7h20v10H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 12h.01M18 12h.01',
    shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z', crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
    logout: 'M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9',
    menu: 'M4 6h16M4 12h16M4 18h16', image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01',
    drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11', bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', fan: 'M12 12c0-4 1-8 4-8s3 4-4 8M12 12c4 0 8 1 8 4s-4 3-8-4M12 12c0 4-1 8-4 8s-3-4 4-8M12 12c-4 0-8-1-8-4s4-3 8 4',
    hammer: 'M15 12 6 21l-3-3 9-9M13 4l7 7-2 2-7-7zM17.5 2.5 21.5 6.5',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2', alert: 'M12 3 2 20h20zM12 10v4M12 17h.01',
    star: 'M12 2c.6 5.5 4.5 9.4 10 10-5.5.6-9.4 4.5-10 10-.6-5.5-4.5-9.4-10-10 5.5-.6 9.4-4.5 10-10',
    sparkle: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
    layers: 'M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 18l10 5 10-5', key: 'M15 7a4 4 0 1 1-3.5 6L4 20.5V17h3v-3h3l1.5-1.5A4 4 0 0 1 15 7M16 10h.01',
    trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4h6v3',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
    message: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
    ruler: 'M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2', bed: 'M3 18V6M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3M7 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
    google: 'M21 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h5a4.4 4.4 0 0 1-1.9 2.8v2.3h3A9 9 0 0 0 21 12.2M12 21c2.5 0 4.6-.8 6.1-2.2l-3-2.3a5.5 5.5 0 0 1-8.2-2.9H3.8v2.4A9 9 0 0 0 12 21M6.9 13.6a5.4 5.4 0 0 1 0-3.4V7.8H3.8a9 9 0 0 0 0 8.2zM12 6.6c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9 9 0 0 0 3.8 7.8l3.1 2.4A5.4 5.4 0 0 1 12 6.6',
    apple: 'M16.5 12.6c0-2.5 2-3.7 2.1-3.8a4.6 4.6 0 0 0-3.6-2c-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.3-.9a4.9 4.9 0 0 0-4.1 2.5c-1.8 3-.5 7.6 1.3 10 .8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4a10 10 0 0 0 1.4-2.8 4.3 4.3 0 0 1-2.6-4M14.1 5.2A4.4 4.4 0 0 0 15.1 2a4.5 4.5 0 0 0-2.9 1.5 4.2 4.2 0 0 0-1 3.1 3.7 3.7 0 0 0 2.9-1.4',
  };
  A.icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.dots}"/></svg>`;

  /* brand mark: gold keystone / arch */
  A.mark = (id = 'mk') => `<svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e3b3"/><stop offset=".45" stop-color="#cfa54a"/><stop offset="1" stop-color="#8a6526"/></linearGradient></defs><path d="M24 3 44 15v30H31V30a7 7 0 0 0-14 0v15H4V15z" fill="none" stroke="url(#${id})" stroke-width="2.2"/><path d="M24 11 37 19v22M24 11 11 19v22" fill="none" stroke="url(#${id})" stroke-width="1.2" opacity=".55"/><circle cx="24" cy="20" r="2.6" fill="url(#${id})"/></svg>`;
  A.brand = (sub = true) => `<a class="brand" href="#/">${A.mark()}<div class="brand-name">AMLAKI${sub ? `<small>${A.L('أملاكي', 'PROPERTY OS')}</small>` : ''}</div></a>`;

  /* ---------- primitives ---------- */
  const STATUS = {
    paid: ['success', 'مدفوع', 'Paid'], pending: ['warning', 'معلّق', 'Pending'], overdue: ['danger', 'متأخر', 'Overdue'],
    active: ['success', 'ساري', 'Active'], expired: ['neutral', 'منتهي', 'Expired'], terminated: ['danger', 'مُنهى', 'Terminated'], expiring: ['warning', 'ينتهي قريباً', 'Expiring'],
    occupied: ['success', 'مؤجّر', 'Occupied'], vacant: ['info', 'شاغر', 'Vacant'], maintenance: ['warning', 'قيد الصيانة', 'Under maintenance'],
    new: ['info', 'جديد', 'New'], assigned: ['violet', 'مُسند', 'Assigned'], progress: ['warning', 'قيد التنفيذ', 'In progress'], completed: ['success', 'مكتمل', 'Completed'], cancelled: ['danger', 'ملغي', 'Cancelled'],
    low: ['neutral', 'منخفضة', 'Low'], medium: ['gold', 'متوسطة', 'Medium'], urgent: ['danger', 'عاجلة', 'Urgent'],
    suspended: ['danger', 'موقوف', 'Suspended'], trial: ['violet', 'تجريبي', 'Trial'], review: ['info', 'بانتظار الموافقة', 'Awaiting approval'],
    settled: ['success', 'تمت التسوية', 'Settled'], unsettled: ['warning', 'بانتظار الدفع', 'Awaiting payout'],
  };
  A.statusLabel = (k) => (STATUS[k] ? A.L(STATUS[k][1], STATUS[k][2]) : k);
  A.badge = (k, extra = '') => { const s = STATUS[k] || ['neutral', k, k]; return `<span class="badge ${s[0]} ${extra}">${A.L(s[1], s[2])}</span>`; };
  const AV = ['', 'alt1', 'alt2', 'alt3', 'alt4'];
  A.avatar = (name, cls = '') => {
    const ini = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
    const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length;
    return `<span class="avatar ${AV[h]} ${cls}">${A.esc(ini)}</span>`;
  };
  A.field = ({ label, type = 'text', ph = '', icon, value = '', hint, id, opts, area }) => {
    const fid = id || 'f' + Math.random().toString(36).slice(2, 8);
    let ctl;
    if (opts) ctl = `<select class="select" id="${fid}">${opts.map((o) => `<option ${o === value ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    else if (area) ctl = `<textarea class="textarea" id="${fid}" placeholder="${ph}">${value}</textarea>`;
    else ctl = `<input class="input" id="${fid}" type="${type}" placeholder="${ph}" value="${value}">`;
    if (icon && !opts && !area) ctl = `<div class="input-wrap">${A.icon(icon)}${ctl}</div>`;
    return `<div class="field">${label ? `<label for="${fid}">${label}</label>` : ''}${ctl}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
  };
  A.pageHead = (crumbs, title, sub, actions = '') => `
    <div class="page-head stagger">
      <div>
        <div class="crumbs">${crumbs.map((c, i) => (i < crumbs.length - 1 ? `<span>${c}</span>${A.icon(A.lang === 'ar' ? 'chevL' : 'chevR', 'sm')}` : `<span style="color:var(--text-2)">${c}</span>`)).join('')}</div>
        <h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}
      </div><div class="spacer"></div><div class="row" style="flex-wrap:wrap">${actions}</div>
    </div>`;
  A.kpi = ({ icon, label, value, unit = '', delta, up = true, spark }) => `
    <div class="card kpi gold-edge">
      <div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-icon">${A.icon(icon)}</span></div>
      <div class="kpi-value">${value}${unit ? `<small>${unit}</small>` : ''}</div>
      ${delta ? `<span class="delta ${up ? 'up' : 'down'}">${A.icon(up ? 'arrowUR' : 'chevD', 'sm')} ${delta} <span class="faint" style="font-weight:400">${A.L('عن الشهر الماضي', 'vs last month')}</span></span>` : ''}
      ${spark ? A.spark(spark) : ''}
    </div>`;
  A.spark = (pts) => {
    const w = 200, h = 60, max = Math.max(...pts), min = Math.min(...pts);
    const xy = pts.map((p, i) => [(i / (pts.length - 1)) * w, h - 6 - ((p - min) / (max - min || 1)) * (h - 16)]);
    const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const id = 'sg' + Math.random().toString(36).slice(2, 7);
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#cfa54a" stop-opacity=".28"/><stop offset="1" stop-color="#cfa54a" stop-opacity="0"/></linearGradient></defs><path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="#dcbb6c" stroke-width="1.6"/></svg>`;
  };
  /* smooth area/line chart (two series) */
  A.areaChart = (labels, series, { h = 260, money = true } = {}) => {
    const W = 760, H = h, pl = 46, pb = 28, pt = 10;
    const all = series.flatMap((s) => s.data); const max = Math.ceil(Math.max(...all) / 1000) * 1000 || 1;
    const X = (i) => pl + (i / (labels.length - 1)) * (W - pl - 10);
    const Y = (v) => pt + (1 - v / max) * (H - pb - pt);
    const curve = (d) => d.map((v, i) => [X(i), Y(v)]).reduce((acc, p, i, a) => {
      if (!i) return `M${p[0]} ${p[1]}`; const q0 = a[i - 1]; const cx = (q0[0] + p[0]) / 2;
      return acc + ` C${cx} ${q0[1]} ${cx} ${p[1]} ${p[0]} ${p[1]}`; }, '');
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i; g += `<line class="grid-line" x1="${pl}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${pl - 10}" y="${Y(v) + 4}" text-anchor="end">${v >= 1000 ? v / 1000 + 'k' : v}</text>`; }
    labels.forEach((l, i) => { g += `<text class="axis" x="${X(i)}" y="${H - 6}" text-anchor="middle">${l}</text>`; });
    const paths = series.map((s, k) => {
      const id = 'ac' + k + Math.random().toString(36).slice(2, 6); const c = curve(s.data);
      return `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity="${s.fill ?? .25}"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs>
        <path d="${c} L${X(s.data.length - 1)} ${H - pb} L${pl} ${H - pb}Z" fill="url(#${id})"/>
        <path d="${c}" fill="none" stroke="${s.color}" stroke-width="2.2" ${s.dash ? 'stroke-dasharray="5 6"' : ''} style="stroke-dasharray:${s.dash ? '5 6' : '2000'};stroke-dashoffset:${s.dash ? 0 : 2000};animation:${s.dash ? 'none' : 'draw 2s var(--ease) forwards'}"/>
        ${s.dash ? '' : `<circle cx="${X(s.data.length - 1)}" cy="${Y(s.data.at(-1))}" r="5" fill="${s.color}" stroke="var(--surface-solid)" stroke-width="3"/>`}`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${h}px" ${A.lang === 'ar' ? 'direction="ltr"' : ''}>${g}${paths}</svg><style>@keyframes draw{to{stroke-dashoffset:0}}</style>`;
  };
  A.donut = (parts, center = '', sub = '') => {
    const r = 70, C = 2 * Math.PI * r; let off = 0; const tot = parts.reduce((a, p) => a + p.v, 0);
    const segs = parts.map((p) => { const len = (p.v / tot) * C; const s = `<circle r="${r}" cx="90" cy="90" fill="none" stroke="${p.c}" stroke-width="16" stroke-dasharray="${Math.max(len - 4, 0)} ${C}" stroke-dashoffset="${-off}" stroke-linecap="round" transform="rotate(-90 90 90)"/>`; off += len; return s; }).join('');
    return `<div style="position:relative;width:180px;height:180px;margin:auto"><svg viewBox="0 0 180 180" width="180" height="180"><circle r="${r}" cx="90" cy="90" fill="none" stroke="var(--surface-2)" stroke-width="16"/>${segs}</svg><div style="position:absolute;inset:0;display:grid;place-content:center;text-align:center"><b class="display" style="font-size:38px">${center}</b><span class="faint" style="font-size:12px">${sub}</span></div></div>`;
  };

  /* property art (generated architectural illustrations) */
  A.propArt = (seed = 1, hue = 38) => {
    const r = (n) => { seed = (seed * 9301 + 49297) % 233280; return (seed / 233280) * n; };
    let towers = '';
    const n = 3 + Math.floor(r(3));
    for (let i = 0; i < n; i++) {
      const w = 40 + r(50), x = 20 + i * (360 / n) + r(20), h = 90 + r(110), y = 220 - h;
      towers += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#tw${hue})" stroke="rgba(232,210,154,.25)"/>`;
      for (let fy = y + 10; fy < 214; fy += 11) for (let fx = x + 6; fx < x + w - 6; fx += 9) if (r(1) > .45) towers += `<rect x="${fx}" y="${fy}" width="4" height="5" fill="rgba(243,227,179,${(.25 + r(.6)).toFixed(2)})"/>`;
    }
    return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice"><defs>
      <linearGradient id="sky${hue}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue} 30% 14%)"/><stop offset=".7" stop-color="hsl(${hue} 45% 28%)"/><stop offset="1" stop-color="hsl(${hue + 6} 60% 45%)"/></linearGradient>
      <linearGradient id="tw${hue}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1a17"/><stop offset="1" stop-color="#0a0a0b"/></linearGradient></defs>
      <rect width="400" height="220" fill="url(#sky${hue})"/><circle cx="${300 - r(200)}" cy="70" r="26" fill="rgba(243,227,179,.5)"/>${towers}<rect y="214" width="400" height="6" fill="#050506"/></svg>`;
  };

  /* ---------- toast / modal ---------- */
  A.toast = (msg, icon = 'check') => {
    let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `${A.icon(icon)}<span>${msg}</span>`; box.appendChild(t);
    setTimeout(() => { t.style.transition = '.4s'; t.style.opacity = 0; t.style.transform = 'translateY(10px)'; setTimeout(() => t.remove(), 400); }, 2800);
  };
  A.modal = (title, body, foot) => {
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h3>${title}</h3><div class="spacer"></div><button class="btn btn-ghost btn-icon btn-sm" data-close>${A.icon('x')}</button></div><div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
    document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('open'));
    const close = () => { o.classList.remove('open'); setTimeout(() => o.remove(), 300); };
    o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-close]')) close(); });
    o.querySelectorAll('[data-ok]').forEach((b) => b.addEventListener('click', () => { close(); A.toast(b.dataset.ok); }));
    return o;
  };

  /* ---------- router ---------- */
  A.routes = {};
  A.route = (path, fn, opts = {}) => { A.routes[path] = { fn, ...opts }; };
  A.router = {
    cleanup: [],
    render() {
      A.router.cleanup.forEach((f) => f()); A.router.cleanup = [];
      const path = (location.hash.slice(1) || '/').split('?')[0];
      let match = A.routes[path], params = {};
      if (!match) for (const k in A.routes) {
        const re = new RegExp('^' + k.replace(/:(\w+)/g, '([^/]+)') + '$'); const m = path.match(re);
        if (m) { match = A.routes[k]; const keys = [...k.matchAll(/:(\w+)/g)].map((x) => x[1]); keys.forEach((kk, i) => (params[kk] = m[i + 1])); break; }
      }
      if (!match) match = A.routes['/404'];
      if (match.role && match.role !== A.role) { A.role = match.role; safeSet('amlaki-role', A.role); }
      const root = document.getElementById('root');
      document.body.className = match.bodyClass || '';
      const html = match.fn(params);
      root.innerHTML = match.shell ? A.shell(html, path) : html;
      document.title = (match.title ? match.title() + ' · ' : '') + 'AMLAKI';
      window.scrollTo(0, 0);
      A.bind(root); (match.after || (() => {}))(root, params);
    },
  };
  A.onCleanup = (f) => A.router.cleanup.push(f);

  /* generic bindings (tabs, chips, dropdowns, data-modal, data-toast) */
  A.bind = (root) => {
    root.querySelectorAll('.tabs, .underline-tabs, [data-chips]').forEach((g) => g.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !g.contains(b)) return;
      g.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
      if (g.dataset.filter) {
        const v = b.dataset.v; document.querySelectorAll(g.dataset.filter).forEach((row) => row.classList.toggle('hide', v !== 'all' && row.dataset.s !== v));
      }
    }));
    root.querySelectorAll('[data-toast]').forEach((b) => b.addEventListener('click', () => A.toast(b.dataset.toast)));
    root.querySelectorAll('[data-pop]').forEach((b) => {
      const pop = document.getElementById(b.dataset.pop);
      b.addEventListener('click', (e) => { e.stopPropagation(); document.querySelectorAll('.popover.open').forEach((p) => p !== pop && p.classList.remove('open')); pop.classList.toggle('open'); });
    });
    const closeAll = () => document.querySelectorAll('.popover.open').forEach((p) => p.classList.remove('open'));
    document.addEventListener('click', closeAll); A.onCleanup(() => document.removeEventListener('click', closeAll));
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: .12 });
    root.querySelectorAll('.reveal').forEach((el) => io.observe(el)); A.onCleanup(() => io.disconnect());
  };

  A.applyLang(); A.applyTheme();
})();
