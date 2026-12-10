/* AMLAKI — Landing page */
(function () {
  const L = (...a) => A.L(...a);

  A.route('/', () => {
    const manifesto = L(
      'المالك اليوم يدير عقاراته عبر رسائل واتساب متفرّقة، عقود ورقية، وجداول إكسل لا تنتهي. أملاكي يجمع كل *مبنى* وكل *وحدة* وكل *دينار* في مساحة عمل واحدة — فخمة، دقيقة، وهادئة.',
      'Owners today run buildings through scattered WhatsApp threads, paper contracts and endless spreadsheets. Amlaki brings every *building,* every *unit* and every *dinar* into one workspace — refined, precise and calm.'
    );
    const words = manifesto.split(' ').map((w) => (w.startsWith('*') ? `<span class="w gold">${w.replace(/\*/g, '')}</span>` : `<span class="w">${w}</span>`)).join(' ');
    const panels = [
      ['building', L('المحفظة العقارية', 'Portfolio'), L('أضف المباني والوحدات، وتتبّع الإشغال لحظة بلحظة — شاغر، مؤجّر، أو قيد الصيانة.', 'Add buildings and units, and track occupancy live — vacant, occupied or under maintenance.'),
        [[L('برج السنديان', 'Sindyan Tower'), A.badge('occupied')], [L('مجمّع الياسمين', 'Yasmine Residences'), A.badge('vacant')], [L('بوليفارد الأعمال', 'Boulevard Offices'), A.badge('maintenance')]]],
      ['file', L('العقود الذكية', 'Smart leases'), L('اربط المستأجر بالوحدة بعقد واحد، فتتحوّل الوحدة إلى مؤجّرة وتُولَّد الفواتير تلقائياً.', 'Link a tenant to a unit with one lease — the unit flips to occupied and invoices generate themselves.'),
        [[L('عقد · شقة 4B', 'Lease · Apt 4B'), A.badge('active')], [L('عقد · مكتب 1204', 'Lease · Office 1204'), A.badge('active')], [L('عقد · شقة 2C', 'Lease · Apt 2C'), A.badge('expiring')]]],
      ['receipt', L('تحصيل الإيجار', 'Rent collection'), L('فواتير مجدولة، إيصالات تحويل مرفوعة، وتأكيد بنقرة. المتأخّر يظهر وحده.', 'Scheduled invoices, uploaded transfer receipts, one-tap confirmation. Overdue surfaces itself.'),
        [['INV-24090', A.badge('paid')], ['INV-24088', A.badge('pending')], ['INV-24091', A.badge('overdue')]]],
      ['wrench', L('صيانة بالصور', 'Photo maintenance'), L('المستأجر يلتقط صورة المشكلة، المالك يتابع، والحالة مشتركة للطرفين حتى الإغلاق.', 'Tenants snap the issue, owners follow up, and status is shared by both until it closes.'),
        [[L('تسرّب مياه', 'Water leak'), A.badge('new')], [L('المكيّف لا يبرّد', 'AC not cooling'), A.badge('progress')], [L('سخّان المياه', 'Water heater'), A.badge('completed')]]],
      ['chart', L('صافي الدخل', 'Net operating income'), L('الإيرادات المؤكّدة ناقص مصاريف الصيانة المكتملة — تقرير دقيق لكل فترة.', 'Confirmed rent minus completed repair costs — a precise report for every period.'),
        [[L('الإيرادات', 'Revenue'), `<b class="gold-text">${A.money(128400)}</b>`], [L('المصاريف', 'Expenses'), `<b>${A.money(13250)}</b>`], ['NOI', `<b style="color:var(--emerald)">${A.money(115150)}</b>`]]],
    ];
    const roles = [
      ['crown', L('المالك', 'Owner'), [L('إدارة العقارات والوحدات', 'Properties & units'), L('العقود والمستأجرون', 'Leases & tenants'), L('الفواتير والتقارير', 'Invoices & reports'), L('متابعة الصيانة', 'Maintenance control')]],
      ['user', L('المستأجر', 'Tenant'), [L('تفاصيل العقد والوحدة', 'Lease & unit details'), L('دفع الإيجار ورفع الإيصال', 'Pay rent, upload receipts'), L('طلب صيانة بالصور', 'Photo maintenance requests'), L('بوابة للجوال أولاً', 'Mobile-first portal')]],
      ['hammer', L('الفني', 'Staff'), [L('قائمة مهام مرتّبة', 'Prioritised task queue'), L('تحديث الحالة من الموقع', 'On-site status updates'), L('صور الإنجاز والملاحظات', 'Completion photos & notes'), L('مطالبة أتعاب الإصلاح', 'Repair fee claims')]],
      ['shield', L('مدير المنصّة', 'Admin'), [L('اعتماد الملّاك وإيقافهم', 'Approve & suspend owners'), L('باقات الاشتراك والحدود', 'Plans & unit limits'), L('تحليلات المنصّة', 'Platform analytics'), L('الأدوار والصلاحيات', 'Users & roles')]],
    ];
    const steps = [
      [L('الاشتراك والتهيئة', 'Subscribe & set up'), L('يختار المالك باقته، ويعتمده المدير، ثم يضيف مبانيه ووحداته — كل وحدة تبدأ شاغرة.', 'The owner picks a plan, gets approved, then adds buildings and units — each starts Vacant.')],
      [L('التأجير والتخصيص', 'Lease & allocate'), L('عقد واحد يربط المستأجر بالوحدة: تصبح مؤجّرة، وتُجدوَل الفواتير لكامل المدة.', 'One lease links tenant and unit: it turns Occupied and invoices are scheduled for the full term.')],
      [L('دورة التحصيل الشهرية', 'Monthly collection'), L('فاتورة معلّقة ← دفع أو إيصال ← تأكيد المالك ← مدفوعة. وإن فات الموعد: متأخرة تلقائياً.', 'Pending → payment or receipt → owner confirms → Paid. Past due? Overdue, automatically.')],
      [L('الصيانة بالصور', 'Photo maintenance loop'), L('جديد ← قيد التنفيذ ← مكتمل، مع إمكانية الإلغاء من الطرفين وتسجيل التكلفة في دفتر المصاريف.', 'New → In progress → Completed, cancellable by either side, with costs logged to the expense ledger.')],
    ];
    const plans = [
      ['Basic', 19, 190, L('حتى 10 وحدات', 'Up to 10 units'), [L('عقار واحد', '1 property'), L('فواتير تلقائية', 'Automated invoices'), L('بوابة المستأجر', 'Tenant portal'), L('دعم بالبريد', 'Email support')]],
      ['Pro', 59, 590, L('حتى 50 وحدة', 'Up to 50 units'), [L('5 عقارات', '5 properties'), L('صيانة بالصور + فنيون', 'Photo maintenance + staff'), L('تقارير صافي الدخل', 'NOI reports'), L('دعم ذو أولوية', 'Priority support')]],
      ['Unlimited', 149, 1490, L('وحدات بلا حدود', 'Unlimited units'), [L('عقارات بلا حدود', 'Unlimited properties'), L('أدوار وصلاحيات متقدّمة', 'Advanced roles'), L('تصدير وتكاملات', 'Exports & integrations'), L('مدير حساب مخصّص', 'Dedicated manager')]],
    ];
    const mq = [L('عقارات', 'Properties'), L('وحدات', 'Units'), L('عقود', 'Leases'), L('إيجارات', 'Rent'), L('صيانة', 'Maintenance'), L('تقارير', 'Reports'), L('مستأجرون', 'Tenants'), L('صافي الدخل', 'NOI')];

    return `
    <div class="landing">
      <div class="cursor-glow" id="cglow"></div>
      <nav class="l-nav" id="lnav">
        ${A.brand(false)}
        <a class="lnk" href="#features">${L('المزايا', 'Features')}</a>
        <a class="lnk" href="#roles">${L('الأدوار', 'Roles')}</a>
        <a class="lnk" href="#flow">${L('كيف يعمل', 'How it works')}</a>
        <a class="lnk" href="#pricing">${L('الأسعار', 'Pricing')}</a>
        <button class="lang" id="lLang">${A.lang === 'ar' ? 'EN' : 'عربي'}</button>
        <a class="btn btn-ghost btn-sm" href="#/login" style="color:#ddd">${L('دخول', 'Sign in')}</a>
        <a class="btn btn-primary btn-sm" href="#/signup">${L('ابدأ مجاناً', 'Start free')}</a>
      </nav>

      <section class="hero">
        <canvas id="sky"></canvas>
        <div class="hero-float f1"><span class="kpi-icon" style="width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(207,165,74,.12);color:#dcbb6c">${A.icon('building')}</span><div><b>94%</b><span>${L('نسبة الإشغال', 'Occupancy')}</span></div></div>
        <div class="hero-float f2"><span class="kpi-icon" style="width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(63,191,143,.12);color:#3fbf8f">${A.icon('check')}</span><div><b>${A.money(650)}</b><span>${L('دفعة إيجار مؤكّدة · 4B', 'Rent confirmed · 4B')}</span></div></div>
        <div class="hero-float f3"><span class="kpi-icon" style="width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(229,165,58,.12);color:#e5a53a">${A.icon('wrench')}</span><div><b>${L('قيد التنفيذ', 'In progress')}</b><span>${L('تذكرة TCK-1179', 'Ticket TCK-1179')}</span></div></div>
        <div class="hero-copy">
          <div class="eyebrow">✦ ${L('نظام تشغيل العقارات · ٢٠٢٦', 'The property operating system · 2026')}</div>
          <h1 class="hero-title">
            <span class="line"><span>${L('املك كل', 'Own every')}</span></span>
            <span class="line"><span><em class="gold-text">${L('متر مربّع.', 'square metre.')}</em></span></span>
          </h1>
          <p class="hero-sub">${L('منصّة فاخرة لإدارة العقارات والعقود والإيجارات والصيانة — للمالك والمستأجر والفني في مكان واحد.', 'A luxury platform for properties, leases, rent and maintenance — owners, tenants and staff in one place.')}</p>
          <div class="hero-cta">
            <a class="btn btn-primary btn-lg" href="#/signup">${L('ابدأ تجربتك المجانية', 'Start your free trial')} ${A.icon(A.lang === 'ar' ? 'chevL' : 'arrowR')}</a>
            <a class="btn btn-secondary btn-lg" href="#/owner" style="background:rgba(255,255,255,.04)">${A.icon('eye')} ${L('شاهد لوحة التحكم', 'View the dashboard')}</a>
          </div>
        </div>
        <div class="scroll-cue"><span>SCROLL</span><i></i></div>
      </section>

      <div class="marquee"><div class="marquee-track">${[...mq, ...mq, ...mq, ...mq].map((w) => `<span>${w}</span>`).join('')}</div></div>

      <section class="manifesto" id="manifesto"><div class="sticky"><p>${words}</p></div></section>

      <section class="hgal" id="features">
        <div class="sticky">
          <div class="hgal-head"><div><div class="eyebrow">${L('المزايا', 'Features')}</div><h2 class="big-h" style="margin-top:12px">${L('كل ما يحتاجه <em class="gold-text">المالك</em>', 'Everything an <em class="gold-text">owner</em> needs')}</h2></div><span class="count" id="hcount">01 / 05</span></div>
          <div class="hgal-track" id="htrack">
            ${panels.map(([ic, t, d, rows], i) => `<div class="panel"><div class="row"><span class="num">0${i + 1}</span><div class="spacer"></div><span style="color:#dcbb6c">${A.icon(ic, 'lg')}</span></div><h3>${t}</h3><p>${d}</p><div class="mock">${rows.map(([a, b]) => `<div class="mock-row"><span>${a}</span><span class="spacer"></span>${b}</div>`).join('')}</div></div>`).join('')}
          </div>
        </div>
      </section>

      <section class="sec showcase" id="show">
        <div class="sec-head reveal" style="text-align:center;margin-inline:auto"><div class="eyebrow">${L('لوحة التحكم', 'The dashboard')}</div><h2>${L('هدوء <em class="gold-text">التحكّم</em> الكامل', 'The calm of <em class="gold-text">total control</em>')}</h2></div>
        <div class="showcase-frame" id="sframe"><div class="bar"><i></i><i></i><i></i></div><div class="screen" id="sscreen"><iframe src="index.html?embed=1&lang=${A.lang}#/owner" title="Dashboard preview" loading="lazy" tabindex="-1"></iframe></div></div>
      </section>

      <section class="sec" id="roles">
        <div class="sec-head reveal"><div class="eyebrow">${L('أربع بوابات', 'Four portals')}</div><h2>${L('بوابة مصمّمة <em class="gold-text">لكل دور</em>', 'A portal crafted <em class="gold-text">for every role</em>')}</h2></div>
        <div class="roles">${roles.map(([ic, t, li], i) => `<div class="role-card reveal" style="transition-delay:${i * .08}s"><div class="glyph">${A.icon(ic, 'lg')}</div><h3>${t}</h3><ul>${li.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
      </section>

      <section class="sec" id="flow">
        <div class="flow">
          <div class="star-wrap reveal">
            <svg viewBox="0 0 400 400"><defs><radialGradient id="sg"><stop offset="0" stop-color="#f6e2aa"/><stop offset=".35" stop-color="#cfa54a" stop-opacity=".5"/><stop offset="1" stop-color="#cfa54a" stop-opacity="0"/></radialGradient><linearGradient id="sg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset=".5" stop-color="#dcbb6c"/><stop offset="1" stop-color="#8a6526"/></linearGradient></defs>
              <circle cx="200" cy="200" r="190" fill="url(#sg)" opacity=".35"/>
              <g class="star-glow">${Array.from({ length: 36 }, (_, i) => `<line x1="200" y1="200" x2="${200 + Math.cos(i / 36 * Math.PI * 2) * 190}" y2="${200 + Math.sin(i / 36 * Math.PI * 2) * 190}" stroke="#cfa54a" stroke-opacity="${i % 3 ? .08 : .2}"/>`).join('')}<circle cx="200" cy="200" r="150" fill="none" stroke="#cfa54a" stroke-opacity=".25" stroke-dasharray="2 8"/><circle cx="200" cy="200" r="110" fill="none" stroke="#cfa54a" stroke-opacity=".15"/></g>
              <path d="M200 60C207 150 250 193 340 200 250 207 207 250 200 340 193 250 150 207 60 200 150 193 193 150 200 60Z" fill="url(#sg2)"/>
            </svg>
          </div>
          <div>
            <div class="sec-head reveal" style="margin-bottom:30px"><div class="eyebrow">${L('كيف يعمل', 'How it works')}</div><h2>${L('أربع دورات. <em class="gold-text">نظام واحد.</em>', 'Four workflows. <em class="gold-text">One system.</em>')}</h2></div>
            <div class="flow-steps">${steps.map(([t, d], i) => `<div class="flow-step reveal"><span class="n">0${i + 1}</span><div><h4>${t}</h4><p>${d}</p></div></div>`).join('')}</div>
          </div>
        </div>
      </section>

      <section class="sec" style="padding-block:60px">
        <div class="stats">${[[12400, '+', L('وحدة مُدارة', 'Units managed')], [98, '%', L('دقّة التحصيل', 'Collection accuracy')], [3.2, 'M', L('دينار إيجارات شهرياً', 'JD rent per month')], [41, 'h', L('متوسّط إغلاق التذكرة', 'Avg. ticket close')]].map(([v, s, l]) => `<div class="stat reveal"><b><span class="gold-text" data-count="${v}">0</span><span class="gold-text">${s}</span></b><span>${l}</span></div>`).join('')}</div>
      </section>

      <section class="sec" id="pricing">
        <div class="sec-head reveal" style="text-align:center;margin-inline:auto"><div class="eyebrow">${L('الأسعار', 'Pricing')}</div><h2>${L('باقات <em class="gold-text">تكبر معك</em>', 'Plans that <em class="gold-text">grow with you</em>')}</h2></div>
        <div style="text-align:center"><div class="tabs billing-toggle" id="billing"><button class="active" data-b="m">${L('شهري', 'Monthly')}</button><button data-b="y">${L('سنوي · وفّر 17%', 'Yearly · save 17%')}</button></div></div>
        <div class="pricing">${plans.map(([n, m, y, lim, f], i) => `<div class="price-card reveal ${i === 1 ? 'featured' : ''}">${i === 1 ? `<span class="badge gold" style="position:absolute;top:24px;inset-inline-end:24px">${L('الأكثر طلباً', 'Most popular')}</span>` : ''}<div class="tier">${n}</div><div class="faint">${lim}</div><div class="amt"><span data-m="${m}" data-y="${y}">${m}</span><small> JD / <span class="per">${L('شهر', 'mo')}</span></small></div><ul>${f.map((x) => `<li>${A.icon('check', 'sm')}${x}</li>`).join('')}</ul><a href="#/signup" class="btn ${i === 1 ? 'btn-primary' : 'btn-secondary'} btn-lg btn-block">${L('اختر', 'Choose')} ${n}</a></div>`).join('')}</div>
      </section>

      <section class="cta-final">
        <div class="eyebrow">✦ ${L('ابدأ اليوم', 'Begin today')}</div>
        <h2 class="big-h" style="margin:20px auto 30px;max-width:1000px">${L('عقاراتك تستحق <em class="gold-text">واجهة بهذا المستوى.</em>', 'Your portfolio deserves <em class="gold-text">this level of craft.</em>')}</h2>
        <a class="btn btn-primary btn-lg" href="#/signup">${L('أنشئ حسابك', 'Create your account')} ${A.icon(A.lang === 'ar' ? 'chevL' : 'arrowR')}</a>
      </section>
      <footer class="footer">
        <div class="footer-word">AMLAKI</div>
        <div class="footer-row"><span>© 2026 AMLAKI · ${L('صُنع في عمّان', 'Made in Amman')}</span><div class="row" style="gap:22px"><a href="#/login">${L('دخول', 'Sign in')}</a><a href="#/signup">${L('حساب جديد', 'Sign up')}</a><a href="#/404">404</a><a href="#/500">500</a></div></div>
      </footer>
    </div>`;
  }, {
    bodyClass: 'is-landing',
    title: () => A.L('أملاكي — إدارة العقارات', 'Property management'),
    after(root) {
      document.body.style.background = '#050506';
      A.onCleanup(() => (document.body.style.background = ''));
      A.onCleanup(A.skyline(root.querySelector('#sky')));
      root.querySelector('#lLang').onclick = () => A.setLang(A.lang === 'ar' ? 'en' : 'ar');
      root.querySelectorAll('.l-nav a.lnk').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); document.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' }); }));

      const glow = root.querySelector('#cglow');
      const mv = (e) => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; };
      addEventListener('pointermove', mv); A.onCleanup(() => removeEventListener('pointermove', mv));

      const nav = root.querySelector('#lnav'), man = root.querySelector('#manifesto'), ws = [...man.querySelectorAll('.w')];
      const gal = root.querySelector('#features'), track = root.querySelector('#htrack'), cnt = root.querySelector('#hcount');
      const frame = root.querySelector('#sframe');
      const onScroll = () => {
        nav.classList.toggle('scrolled', scrollY > 40);
        // manifesto scrub
        const mr = man.getBoundingClientRect(); const mp = Math.min(1, Math.max(0, -mr.top / (mr.height - innerHeight)));
        const on = Math.floor(mp * 1.15 * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < on));
        // horizontal gallery
        const gr = gal.getBoundingClientRect(); const gp = Math.min(1, Math.max(0, -gr.top / (gr.height - innerHeight)));
        const max = track.scrollWidth - innerWidth; track.style.transform = `translateX(${-gp * max}px)`;
        cnt.textContent = `0${Math.min(5, 1 + Math.floor(gp * 5))} / 05`;
        // showcase tilt
        const fr = frame.getBoundingClientRect(); const fp = Math.min(1, Math.max(0, 1 - (fr.top / innerHeight)));
        frame.style.transform = `rotateX(${(1 - fp) * 28}deg) scale(${.86 + fp * .14})`;
      };
      addEventListener('scroll', onScroll, { passive: true }); onScroll(); A.onCleanup(() => removeEventListener('scroll', onScroll));

      // scale iframe to frame
      const scr = root.querySelector('#sscreen'), ifr = scr.querySelector('iframe');
      const fit = () => { ifr.style.transform = `scale(${scr.clientWidth / 1440})`; }; fit(); addEventListener('resize', fit); A.onCleanup(() => removeEventListener('resize', fit));

      // counters
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target, v = +el.dataset.count, dec = v % 1 ? 1 : 0, t0 = performance.now();
        const step = (n) => { const p = Math.min(1, (n - t0) / 1800), k = 1 - Math.pow(1 - p, 4); el.textContent = (v * k).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }), { threshold: .4 });
      root.querySelectorAll('[data-count]').forEach((el) => io.observe(el)); A.onCleanup(() => io.disconnect());

      // billing toggle
      root.querySelector('#billing').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return; const y = b.dataset.b === 'y';
        root.querySelectorAll('[data-m]').forEach((s) => (s.textContent = y ? s.dataset.y : s.dataset.m));
        root.querySelectorAll('.per').forEach((s) => (s.textContent = y ? A.L('سنة', 'yr') : A.L('شهر', 'mo')));
      });
    },
  });
})();
