/* AMLAKI — Tenant portal, Staff (technician) portal, Admin console */
(function () {
  const L = (...a) => A.L(...a);
  const D = A.D, T = A.T;

  /* =================== TENANT =================== */
  const TN = () => L('المستأجر', 'Tenant');
  A.route('/tenant', () => {
    const mine = D.tickets.filter((t) => t.unit === '4B');
    return `
    <div class="welcome stagger" style="padding:30px">
      <div class="row" style="flex-wrap:wrap;gap:24px;align-items:flex-end;position:relative">
        <div style="flex:1;min-width:260px"><div class="eyebrow">${L('شقة 4B · برج السنديان', 'Apt 4B · Sindyan Tower')}</div><h2>${L('أهلاً <span class="gold-text">ليلى</span>', 'Hello, <em class="gold-text">Layla</em>')}</h2><p>${L('إيجار يناير مستحق خلال 23 يوماً. كل شيء آخر على ما يرام.', 'January rent is due in 23 days. Everything else is in order.')}</p></div>
        <div style="padding:20px 22px;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);min-width:260px">
          <div class="row"><span style="color:#b6b1a5;font-size:12.5px">${L('الدفعة القادمة', 'Next payment')}</span><div class="spacer"></div>${A.badge('pending')}</div>
          <div class="display gold-text" style="font-size:44px;margin:8px 0 2px">${A.money(650)}</div><span style="color:#8f8a80;font-size:12px">${L('تستحق في 1 يناير 2027', 'Due 1 January 2027')}</span>
          <div class="row" style="margin-top:16px"><a class="btn btn-primary btn-sm btn-block" href="#/tenant/invoices">${A.icon('card', 'sm')}${L('ادفع الآن', 'Pay now')}</a><a class="btn btn-sm btn-block" href="#/tenant/invoices" style="background:rgba(255,255,255,.06);color:#ddd">${A.icon('upload', 'sm')}${L('رفع إيصال', 'Upload receipt')}</a></div>
        </div>
      </div>
    </div>
    <div class="grid g-3 stagger">
      <a class="card hoverable" href="#/tenant/maintenance/new"><span class="kpi-icon" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(207,165,74,.1);color:var(--accent);border:1px solid var(--border-gold)">${A.icon('wrench')}</span><h3 style="margin:16px 0 4px">${L('طلب صيانة', 'Request maintenance')}</h3><p class="faint" style="margin:0;font-size:13px">${L('التقط صورة وأرسلها للمالك مباشرة', 'Snap a photo, send it straight to your landlord')}</p></a>
      <a class="card hoverable" href="#/tenant/lease"><span class="kpi-icon" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(108,140,255,.1);color:var(--sapphire);border:1px solid rgba(108,140,255,.25)">${A.icon('file')}</span><h3 style="margin:16px 0 4px">${L('عقدي', 'My lease')}</h3><p class="faint" style="margin:0;font-size:13px">${L('ينتهي 28 فبراير 2027 · تحميل PDF', 'Ends 28 Feb 2027 · download PDF')}</p></a>
      <a class="card hoverable" href="#/tenant/invoices"><span class="kpi-icon" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(63,191,143,.1);color:var(--emerald);border:1px solid rgba(63,191,143,.25)">${A.icon('receipt')}</span><h3 style="margin:16px 0 4px">${L('سجل الدفعات', 'Payment history')}</h3><p class="faint" style="margin:0;font-size:13px">${L('21 دفعة في الموعد · لا مستحقات', '21 on-time payments · nothing owed')}</p></a>
    </div>
    <div class="grid g-main">
      <div class="card"><div class="card-head"><div><h3>${L('طلباتي', 'My requests')}</h3></div><div class="spacer"></div><a class="btn btn-ghost btn-sm" href="#/tenant/maintenance">${L('الكل', 'All')}</a></div>
        <div class="col" style="gap:10px">${mine.map((t) => `<div class="row" style="padding:14px;border-radius:14px;border:1px solid var(--border);gap:14px"><span class="n-ico">${A.icon(D.cats[t.cat][0])}</span><div style="flex:1"><b style="font-size:14px">${T(t.title)}</b><div class="faint" style="font-size:12px">${t.id} · ${A.date(t.date)}</div></div>${A.badge(t.status)}</div>`).join('')}</div></div>
      <div class="card"><div class="card-head"><h3>${L('المالك', 'Landlord')}</h3></div><div class="row" style="gap:14px">${A.avatar('Motaz Khatib', 'lg')}<div><b>${L('معتز الخطيب', 'Motaz Al-Khatib')}</b><div class="faint" style="font-size:12.5px">${L('أملاك الخطيب', 'Khatib Estates')}</div></div></div><div class="col" style="margin-top:18px;gap:8px"><a class="btn btn-secondary btn-block" href="tel:+962795550100">${A.icon('phone', 'sm')}+962 79 555 0100</a><button class="btn btn-ghost btn-block">${A.icon('mail', 'sm')}motaz@amlaki.jo</button></div></div>
    </div>`;
  }, { shell: true, role: 'tenant', title: () => L('بوابة المستأجر', 'Tenant home') });

  A.route('/tenant/lease', () => `
    ${A.pageHead([TN(), L('عقدي', 'My lease')], L('عقد الإيجار', 'Lease contract'), 'LS-3021 · ' + L('شقة 4B، برج السنديان', 'Apt 4B, Sindyan Tower'), `<button class="btn btn-primary" data-toast="${L('جارٍ تحميل العقد…', 'Downloading lease…')}">${A.icon('download')}${L('تحميل PDF', 'Download PDF')}</button>`)}
    <div class="grid g-side">
      <div class="col" style="gap:20px">
        <div class="card gold-edge"><div class="row" style="flex-wrap:wrap;gap:30px">
          <div class="ring" style="--p:72"><div><b class="display" style="font-size:32px">72%</b><div class="faint" style="font-size:11px">${L('من المدة', 'elapsed')}</div></div></div>
          <div style="flex:1;min-width:240px"><span class="eyebrow">${L('مدة العقد', 'Lease term')}</span><div class="display" style="font-size:30px;margin:8px 0">${A.date('2025-03-01')} → ${A.date('2027-02-28')}</div>${A.badge('active')}<p class="faint" style="margin:12px 0 0;font-size:13px">${L('متبقٍ 81 يوماً. سيتواصل المالك معك بشأن التجديد قبل 60 يوماً من الانتهاء.', '81 days left. Your landlord will reach out about renewal 60 days before it ends.')}</p></div>
        </div></div>
        <div class="grid g-2">
          <div class="card"><div class="card-head"><h3>${L('الشروط المالية', 'Financial terms')}</h3></div><dl class="kv"><dt>${L('الإيجار الشهري', 'Monthly rent')}</dt><dd>${A.money(650)}</dd><dt>${L('دورية الدفع', 'Frequency')}</dt><dd>${L('شهري', 'Monthly')}</dd><dt>${L('يوم الاستحقاق', 'Due day')}</dt><dd>${L('الأول من كل شهر', '1st of each month')}</dd><dt>${L('التأمين', 'Security deposit')}</dt><dd>${A.money(650)} ${A.badge('paid')}</dd></dl></div>
          <div class="card"><div class="card-head"><h3>${L('تفاصيل الوحدة', 'Unit details')}</h3></div><dl class="kv"><dt>${L('الوحدة', 'Unit')}</dt><dd>4B</dd><dt>${L('الطابق', 'Floor')}</dt><dd>4</dd><dt>${L('الغرف', 'Rooms')}</dt><dd>3</dd><dt>${L('المساحة', 'Area')}</dt><dd>140 m²</dd></dl></div>
        </div>
        <div class="card"><div class="card-head"><h3>${L('العقود السابقة', 'Past leases')}</h3></div><div class="row" style="padding:12px;border-radius:12px;border:1px solid var(--border)">${A.icon('file')}<div><b style="font-size:13.5px">LS-2207 · ${L('شقة 4B', 'Apt 4B')}</b><div class="faint" style="font-size:12px">${A.date('2024-03-01')} → ${A.date('2025-02-28')}</div></div><div class="spacer"></div>${A.badge('expired')}<button class="btn btn-ghost btn-icon btn-sm">${A.icon('download', 'sm')}</button></div></div>
      </div>
      <div class="col" style="gap:20px">
        <div class="doc-preview"><h4>LEASE AGREEMENT</h4><div style="text-align:center;font-size:8px;letter-spacing:.2em;color:#96702a;margin-bottom:16px">AMLAKI · LS-3021</div>${Array.from({ length: 16 }, (_, i) => `<div class="ln" style="width:${60 + ((i * 37) % 40)}%"></div>`).join('')}<div class="seal">SIGNED</div></div>
        <div class="card"><div class="card-head"><h3>${L('المالك', 'Landlord')}</h3></div><div class="row">${A.avatar('Motaz Khatib')}<div><b>${L('معتز الخطيب', 'Motaz Al-Khatib')}</b><div class="faint mono" style="font-size:12px" dir="ltr">+962 79 555 0100</div></div></div></div>
      </div>
    </div>`, { shell: true, role: 'tenant', title: () => L('عقدي', 'My lease') });

  A.route('/tenant/invoices', () => {
    const hist = [['INV-24090', '2026-12-01', 'paid', n2('تحويل بنكي', 'Bank transfer')], ['INV-23991', '2026-11-01', 'paid', n2('بطاقة', 'Card')], ['INV-23902', '2026-10-01', 'paid', n2('بطاقة', 'Card')], ['INV-23811', '2026-09-01', 'paid', n2('نقداً', 'Cash')], ['INV-23730', '2026-08-01', 'paid', n2('تحويل بنكي', 'Bank transfer')]];
    return `
    ${A.pageHead([TN(), L('الفواتير', 'Invoices')], L('فواتيري ودفعاتي', 'My invoices & payments'), L('ادفع إلكترونياً أو ارفع إيصال التحويل ليؤكّده المالك', 'Pay online or upload a transfer receipt for your landlord to confirm'))}
    <div class="grid g-side">
      <div class="card gold-edge">
        <div class="row"><span class="eyebrow">${L('الفاتورة القادمة', 'Upcoming invoice')}</span><div class="spacer"></div>${A.badge('pending')}</div>
        <div class="row" style="align-items:flex-end;margin:12px 0 22px;flex-wrap:wrap"><div class="display gold-text" style="font-size:64px;line-height:1">${A.money(650)}</div><span class="faint" style="margin-inline-start:12px">INV-24187 · ${L('تستحق', 'due')} ${A.date('2027-01-01')}</span></div>
        <div class="underline-tabs" id="payTabs"><button class="active" data-p="card">${A.icon('card', 'sm')} ${L('بطاقة', 'Card')}</button><button data-p="upload">${A.icon('upload', 'sm')} ${L('رفع إيصال', 'Upload receipt')}</button></div>
        <div id="pay-card" class="grid g-2" style="margin-top:20px">${A.field({ label: L('رقم البطاقة', 'Card number'), icon: 'card', ph: '•••• •••• •••• ••••' })}${A.field({ label: L('الاسم على البطاقة', 'Name on card'), ph: 'LAYLA HADDAD' })}${A.field({ label: L('الانتهاء', 'Expiry'), ph: 'MM / YY' })}${A.field({ label: 'CVV', ph: '•••' })}<button class="btn btn-primary btn-lg span-2" data-toast="${L('تمت عملية الدفع بنجاح', 'Payment successful')}">${A.icon('lock', 'sm')}${L('ادفع', 'Pay')} ${A.money(650)}</button></div>
        <div id="pay-upload" class="hide" style="margin-top:20px;display:grid;gap:16px"><div class="dropzone">${A.icon('upload')}<b>${L('اسحب صورة الإيصال هنا أو التقطها بالكاميرا', 'Drop the receipt here or take a photo')}</b><div class="faint" style="font-size:12px">CliQ · ${L('تحويل بنكي', 'bank transfer')} · JPG/PDF</div></div>${A.field({ label: L('رقم المرجع', 'Reference no.'), ph: 'REF-…' })}<button class="btn btn-primary btn-lg" data-toast="${L('تم إرسال الإيصال — بانتظار تأكيد المالك', 'Receipt sent — awaiting landlord confirmation')}">${L('إرسال للتأكيد', 'Send for confirmation')}</button></div>
      </div>
      <div class="card"><div class="card-head"><h3>${L('ملخّص', 'Summary')}</h3></div><dl class="kv"><dt>${L('مدفوع هذا العام', 'Paid this year')}</dt><dd>${A.money(7800)}</dd><dt>${L('دفعات في الموعد', 'On time')}</dt><dd>21 / 21</dd><dt>${L('المستحق الآن', 'Owed now')}</dt><dd style="color:var(--emerald)">${A.money(0)}</dd></dl><div class="progress" style="margin-top:20px"><i style="width:100%"></i></div><p class="faint" style="font-size:12px;margin:10px 0 0">${L('سجل دفع ممتاز ✦', 'Excellent payment record ✦')}</p></div>
    </div>
    <div class="card flush"><div class="card-head"><div><h3>${L('سجل الدفعات', 'Payment history')}</h3></div></div><div class="table-wrap" style="margin-top:14px"><table class="table"><thead><tr><th>${L('الفاتورة', 'Invoice')}</th><th>${L('الاستحقاق', 'Due')}</th><th>${L('المبلغ', 'Amount')}</th><th>${L('الطريقة', 'Method')}</th><th>${L('الحالة', 'Status')}</th><th>${L('الإيصال', 'Receipt')}</th></tr></thead><tbody>${hist.map(([id, d, s, m]) => `<tr><td class="mono">${id}</td><td>${A.date(d)}</td><td><b>${A.money(650)}</b></td><td>${T(m)}</td><td>${A.badge(s)}</td><td><button class="btn btn-ghost btn-icon btn-sm">${A.icon('download', 'sm')}</button></td></tr>`).join('')}</tbody></table></div></div>`;
  }, {
    shell: true, role: 'tenant', title: () => L('فواتيري', 'My invoices'),
    after(root) { root.querySelector('#payTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; root.querySelector('#pay-card').classList.toggle('hide', b.dataset.p !== 'card'); root.querySelector('#pay-upload').classList.toggle('hide', b.dataset.p !== 'upload'); }); },
  });
  function n2(ar, en) { return { ar, en }; }

  A.route('/tenant/maintenance', () => {
    const mine = D.tickets.filter((t) => ['4B'].includes(t.unit)).concat([{ ...D.tickets[4], unit: '4B', id: 'TCK-1102' }]);
    return `
    ${A.pageHead([TN(), L('الصيانة', 'Maintenance')], L('طلبات الصيانة', 'Maintenance requests'), L('تتبّع حالة طلباتك مع المالك لحظة بلحظة', 'Track your requests with your landlord in real time'), `<a class="btn btn-primary" href="#/tenant/maintenance/new">${A.icon('plus')}${L('طلب جديد', 'New request')}</a>`)}
    <div class="tabs" data-filter=".tk"><button class="active" data-v="all">${L('الكل', 'All')}</button><button data-v="new">${A.statusLabel('new')}</button><button data-v="completed">${A.statusLabel('completed')}</button><button data-v="cancelled">${A.statusLabel('cancelled')}</button></div>
    <div class="grid g-2 stagger">${mine.map((t) => `<div class="card tk hoverable" data-s="${t.status}" data-t="${t.id}">
      <div class="row"><span class="n-ico">${A.icon(D.cats[t.cat][0])}</span><div><b>${T(t.title)}</b><div class="faint" style="font-size:12px">${t.id} · ${A.date(t.date)}</div></div><div class="spacer"></div>${A.badge(t.status)}</div>
      <div class="stepper" style="margin-top:20px">${['new', 'progress', 'completed'].map((s, i, a) => { const idx = t.status === 'cancelled' ? -1 : ['new', 'assigned', 'progress', 'completed'].indexOf(t.status); const si = [0, 2, 3][i]; return `<div class="step ${idx >= si ? 'active' : ''}"><i>${idx > si ? A.icon('check', 'sm') : i + 1}</i>${A.statusLabel(s)}</div>${i < a.length - 1 ? '<div class="step-line"></div>' : ''}`; }).join('')}</div>
      ${t.status === 'new' ? `<div class="row" style="margin-top:18px"><div class="spacer"></div><button class="btn btn-danger btn-sm" onclick="event.stopPropagation();A.toast(A.L('تم إلغاء الطلب','Request cancelled'))">${L('إلغاء الطلب', 'Cancel request')}</button></div>` : ''}
    </div>`).join('')}</div>`;
  }, {
    shell: true, role: 'tenant', title: () => L('الصيانة', 'Maintenance'),
    after(root) { root.querySelectorAll('[data-t]').forEach((c) => (c.onclick = () => A.ticketDrawer(D.tickets.find((t) => t.id === c.dataset.t) || D.tickets[4], 'tenant'))); },
  });

  A.route('/tenant/maintenance/new', () => `
    ${A.pageHead([TN(), `<a href="#/tenant/maintenance">${L('الصيانة', 'Maintenance')}</a>`, L('جديد', 'New')], L('طلب صيانة جديد', 'New maintenance request'), L('يُرسل مباشرة إلى المالك مع الصور', 'Sent straight to your landlord with photos'))}
    <div class="grid g-side">
      <div class="card col" style="gap:20px">
        <div class="field"><label>${L('الفئة', 'Category')}</label><div class="grid g-4" style="gap:10px" id="catPick">${Object.entries(D.cats).map(([k, [ic, l]], i) => `<button type="button" class="card ${i === 0 ? 'gold-edge' : ''}" style="padding:16px;text-align:center;cursor:pointer;${i === 0 ? 'box-shadow:var(--glow)' : ''}"><span style="color:var(--accent)">${A.icon(ic, 'lg')}</span><div style="margin-top:8px;font-weight:600;font-size:13px">${T(l)}</div></button>`).join('')}</div></div>
        ${A.field({ label: L('عنوان المشكلة', 'Issue title'), ph: L('مثال: تسرّب مياه أسفل المغسلة', 'e.g. Leak under the kitchen sink') })}
        <div class="field"><label>${L('الأولوية', 'Priority')}</label><div class="tabs" style="width:max-content"><button>${A.statusLabel('low')}</button><button class="active">${A.statusLabel('medium')}</button><button>${A.statusLabel('urgent')}</button></div></div>
        ${A.field({ label: L('الوصف', 'Description'), area: true, ph: L('صف المشكلة ومتى بدأت…', 'Describe the issue and when it started…') })}
        <div class="field"><label>${L('الصور', 'Photos')}</label><div class="dropzone">${A.icon('image')}<b>${L('التقط صورة أو اختر من المعرض', 'Take a photo or choose from gallery')}</b><div class="faint" style="font-size:12px">${L('حتى 5 صور', 'Up to 5 photos')}</div></div></div>
        <div class="row"><div class="spacer"></div><a class="btn btn-ghost" href="#/tenant/maintenance">${L('إلغاء', 'Cancel')}</a><button class="btn btn-primary btn-lg" data-toast="${L('تم إرسال الطلب إلى المالك', 'Request sent to your landlord')}" onclick="setTimeout(()=>location.hash='#/tenant/maintenance',700)">${A.icon('send', 'sm')}${L('إرسال الطلب', 'Submit request')}</button></div>
      </div>
      <div class="card" style="align-self:start"><span class="eyebrow">${L('ماذا يحدث بعد ذلك؟', 'What happens next?')}</span><div class="timeline" style="margin-top:18px">${[[L('جديد', 'New'), L('يصل الطلب للمالك فوراً', 'Your landlord is notified instantly')], [L('قيد التنفيذ', 'In progress'), L('يُسند لفني ويُحدَّد موعد', 'A technician is assigned and scheduled')], [L('مكتمل', 'Completed'), L('تتأكد من الإصلاح', 'You confirm the fix')]].map(([b, p], i) => `<div class="tl-item ${i === 0 ? 'current' : ''}"><span class="tl-dot">${i + 1}</span><div><b>${b}</b><p>${p}</p></div></div>`).join('')}</div></div>
    </div>`, {
    shell: true, role: 'tenant', title: () => L('طلب جديد', 'New request'),
    after(root) { root.querySelectorAll('#catPick button').forEach((b) => (b.onclick = () => root.querySelectorAll('#catPick button').forEach((x) => { x.classList.toggle('gold-edge', x === b); x.style.boxShadow = x === b ? 'var(--glow)' : ''; }))); },
  });

  /* =================== STAFF =================== */
  const ST = () => L('الفني', 'Staff');
  A.route('/staff', () => {
    const mine = D.tickets.filter((t) => t.staff && T(t.staff) === L('سامر النجّار', 'Samer Najjar'));
    return `
    ${A.pageHead([ST(), L('المهام', 'Tasks')], L('المهام المُسندة', 'Assigned tasks'), L('مرتّبة حسب الأولوية · الثلاثاء 9 ديسمبر', 'Sorted by priority · Tuesday 9 December'))}
    <div class="grid g-4 stagger">${A.kpi({ icon: 'layers', label: L('مهام اليوم', "Today's tasks"), value: '3' })}${A.kpi({ icon: 'clock', label: L('قيد التنفيذ', 'In progress'), value: '1' })}${A.kpi({ icon: 'check', label: L('مكتملة هذا الشهر', 'Completed this month'), value: '14' })}${A.kpi({ icon: 'cash', label: L('أتعاب بانتظار الدفع', 'Fees awaiting payout'), value: '320', unit: L('د.أ', 'JD') })}</div>
    <div class="tabs" data-filter=".task"><button class="active" data-v="all">${L('الكل', 'All')}</button><button data-v="assigned">${A.statusLabel('assigned')}</button><button data-v="progress">${A.statusLabel('progress')}</button><button data-v="completed">${A.statusLabel('completed')}</button></div>
    <div class="col stagger" style="gap:12px">${mine.map((t) => `<a class="card hoverable task" data-s="${t.status}" href="#/staff/ticket/${t.id}" style="padding:18px 22px"><div class="row" style="gap:18px;flex-wrap:wrap">
      <span class="n-ico" style="width:48px;height:48px">${A.icon(D.cats[t.cat][0], 'lg')}</span>
      <div style="flex:1;min-width:200px"><div class="row" style="gap:8px"><span class="mono faint" style="font-size:11px">${t.id}</span>${A.badge(t.pri)}</div><b style="font-size:16px;display:block;margin-top:4px">${T(t.title)}</b><div class="row faint" style="font-size:12.5px;margin-top:4px;gap:14px;flex-wrap:wrap"><span class="row" style="gap:5px">${A.icon('pin', 'sm')}${T(t.prop)} · ${t.unit}</span><span class="row" style="gap:5px">${A.icon('user', 'sm')}${T(t.by)}</span></div></div>
      ${A.badge(t.status)}<span class="btn btn-ghost btn-icon">${A.icon(A.lang === 'ar' ? 'chevL' : 'chevR')}</span></div></a>`).join('')}</div>`;
  }, { shell: true, role: 'staff', title: () => L('المهام', 'Tasks') });

  A.route('/staff/ticket/:id', ({ id }) => {
    const t = D.tickets.find((x) => x.id === id) || D.tickets[2];
    const steps = ['assigned', 'progress', 'completed']; const idx = steps.indexOf(t.status);
    return `
    ${A.pageHead([ST(), `<a href="#/staff">${L('المهام', 'Tasks')}</a>`, t.id], T(t.title), `${T(t.prop)} · ${L('وحدة', 'Unit')} ${t.unit}`, `${A.badge(t.pri)}${A.badge(t.status)}`)}
    <div class="card"><div class="stepper">${steps.map((s, i) => `<div class="step ${i <= idx ? 'active' : ''}"><i>${i < idx ? A.icon('check', 'sm') : i + 1}</i>${A.statusLabel(s)}</div>${i < 2 ? '<div class="step-line"></div>' : ''}`).join('')}</div></div>
    <div class="grid g-side">
      <div class="col" style="gap:20px">
        <div class="card"><div class="card-head"><h3>${L('صور المشكلة', 'Issue photos')}</h3><p style="margin-inline-start:auto">${L('من المستأجر', 'From tenant')}</p></div><div class="grid g-3" style="gap:10px">${[0, 1, 2].map((i) => `<div style="aspect-ratio:4/3;border-radius:14px;background:linear-gradient(${130 + i * 50}deg,var(--ink-600),var(--ink-800));display:grid;place-items:center;color:var(--text-3)">${A.icon('image', 'lg')}</div>`).join('')}</div><p class="muted" style="margin:16px 0 0">${L('انقطاع الكهرباء عن ممر الطابق 12 منذ صباح اليوم، والقاطع الرئيسي يفصل عند إعادة تشغيله.', 'Power is out in the floor-12 corridor since this morning; the main breaker trips when reset.')}</p></div>
        <div class="card col" style="gap:18px"><div class="card-head" style="margin:0"><h3>${L('تحديث الحالة', 'Update status')}</h3></div>
          <div class="tabs" style="width:max-content"><button>${A.statusLabel('assigned')}</button><button class="active">${A.statusLabel('progress')}</button><button>${A.statusLabel('completed')}</button></div>
          ${A.field({ label: L('ملاحظات فنية', 'Technical notes'), area: true, ph: L('ما الذي تم فحصه أو إصلاحه…', 'What was checked or fixed…') })}
          <div class="field"><label>${L('صور الإنجاز', 'Completion photos')}</label><div class="dropzone" style="padding:22px">${A.icon('image')}<b>${L('أضف صور بعد الإصلاح', 'Add after-repair photos')}</b></div></div>
          <div class="grid g-2">${A.field({ label: L('أجرة العمل', 'Labour fee'), type: 'number', value: '60', hint: L('د.أ', 'JD') })}${A.field({ label: L('قطع الغيار', 'Spare parts'), type: 'number', value: '35', hint: L('د.أ', 'JD') })}</div>
          <div class="row" style="padding:14px;border-radius:14px;background:var(--surface-2)"><span class="muted">${L('إجمالي المطالبة للمالك', 'Total claim to owner')}</span><div class="spacer"></div><b class="gold-text display" style="font-size:28px">${A.money(95)}</b></div>
          <div class="row"><div class="spacer"></div><button class="btn btn-secondary" data-toast="${L('تم حفظ التقدّم', 'Progress saved')}">${L('حفظ', 'Save')}</button><button class="btn btn-primary" data-toast="${L('تم إكمال التذكرة وإرسال المطالبة للمالك', 'Completed & fee claim sent to owner')}">${A.icon('check', 'sm')}${L('إكمال وإرسال المطالبة', 'Complete & send claim')}</button></div>
        </div>
      </div>
      <div class="col" style="gap:20px">
        <div class="card"><div class="card-head"><h3>${L('الموقع', 'Location')}</h3></div><div style="height:150px;border-radius:14px;background:repeating-linear-gradient(45deg,var(--surface-2) 0 10px,transparent 10px 20px),var(--surface-hover);display:grid;place-items:center;border:1px solid var(--border)"><span style="color:var(--accent)">${A.icon('pin', 'lg')}</span></div><dl class="kv" style="margin-top:16px"><dt>${L('العقار', 'Property')}</dt><dd>${T(t.prop)}</dd><dt>${L('الوحدة', 'Unit')}</dt><dd>${t.unit}</dd><dt>${L('الطابق', 'Floor')}</dt><dd>12</dd></dl></div>
        <div class="card"><div class="card-head"><h3>${L('المستأجر', 'Tenant contact')}</h3></div><div class="row">${A.avatar(T(t.by))}<div><b>${T(t.by)}</b><div class="faint mono" style="font-size:12px" dir="ltr">+962 6 590 2211</div></div><div class="spacer"></div><a class="btn btn-secondary btn-icon btn-sm" href="tel:+96265902211">${A.icon('phone', 'sm')}</a></div></div>
        <div class="card"><div class="card-head"><h3>${L('السجل', 'Activity')}</h3></div><div class="timeline">${[[L('أنشأ المستأجر التذكرة', 'Tenant created ticket'), '08:12'], [L('أسندها المالك إليك', 'Owner assigned it to you'), '08:40'], [L('بدأت العمل', 'You started work'), '10:05']].map(([b, p], i) => `<div class="tl-item ${i < 2 ? 'done' : 'current'}"><span class="tl-dot">${A.icon(i < 2 ? 'check' : 'clock', 'sm')}</span><div><b>${b}</b><p>${p}</p></div></div>`).join('')}</div></div>
      </div>
    </div>`;
  }, { shell: true, role: 'staff', title: () => L('تفاصيل التذكرة', 'Ticket details') });

  /* =================== ADMIN =================== */
  const AD = () => L('المدير', 'Admin');
  A.route('/admin', () => `
    ${A.pageHead([AD(), L('نظرة عامة', 'Overview')], L('نظرة عامة على المنصّة', 'System overview'), L('مقاييس SaaS الحيّة لكل الملّاك', 'Live SaaS metrics across all owners'), `<div class="tabs"><button>7D</button><button class="active">30D</button><button>12M</button></div>`)}
    <div class="grid g-4 stagger">
      ${A.kpi({ icon: 'cash', label: L('الإيراد الشهري المتكرر', 'MRR'), value: '48.2', unit: L('ألف د.أ', 'k JD'), delta: '+14%', spark: [28, 31, 33, 36, 39, 42, 45, 48] })}
      ${A.kpi({ icon: 'crown', label: L('ملّاك نشطون', 'Active owners'), value: '1,284', delta: '+62', spark: [900, 960, 1010, 1080, 1130, 1190, 1240, 1284] })}
      ${A.kpi({ icon: 'door', label: L('وحدات مستضافة', 'Hosted units'), value: '12.4k', delta: '+8%', spark: [8, 8.6, 9.1, 9.9, 10.4, 11, 11.8, 12.4] })}
      ${A.kpi({ icon: 'refresh', label: L('معدّل التجديد', 'Renewal rate'), value: '94', unit: '%', delta: '+1.2%', spark: [90, 91, 91, 92, 93, 92, 93, 94] })}
    </div>
    <div class="grid g-main">
      <div class="card"><div class="card-head"><div><h3>${L('نمو الإيراد المتكرر', 'MRR growth')}</h3><p>${L('آخر 12 شهراً', 'Last 12 months')}</p></div></div>${A.areaChart(A.months(12), [{ data: [21, 23, 26, 28, 30, 31, 33, 36, 39, 42, 45, 48].map((x) => x * 1000), color: '#dcbb6c' }, { data: [18, 19, 21, 22, 24, 26, 27, 29, 31, 33, 35, 37].map((x) => x * 1000), color: '#a283ff', fill: .08, dash: true }])}</div>
      <div class="card"><div class="card-head"><div><h3>${L('توزيع الباقات', 'Plan distribution')}</h3></div></div>${A.donut([{ v: 612, c: '#8b909c' }, { v: 486, c: '#dcbb6c' }, { v: 186, c: '#a283ff' }], '1,284', L('مالك', 'owners'))}<div class="col" style="margin-top:18px;gap:10px">${[['#8b909c', 'Basic', 612, 19], ['#dcbb6c', 'Pro', 486, 59], ['#a283ff', 'Unlimited', 186, 149]].map(([c, p, v, pr]) => `<div class="row"><i style="width:10px;height:10px;border-radius:3px;background:${c}"></i><span class="muted">${p} <span class="faint">· ${pr} JD</span></span><div class="spacer"></div><b>${v}</b></div>`).join('')}</div></div>
    </div>
    <div class="grid g-main">
      <div class="card flush"><div class="card-head"><div><h3>${L('طلبات تسجيل بانتظار الاعتماد', 'Owner registrations awaiting approval')}</h3></div><div class="spacer"></div><a class="btn btn-ghost btn-sm" href="#/admin/users">${L('الكل', 'All')}</a></div><div class="table-wrap" style="margin-top:14px"><table class="table"><tbody>${D.owners.filter((o) => ['review', 'trial'].includes(o.status)).concat([D.owners[1]]).map((o) => `<tr><td><div class="cell-main">${A.avatar(T(o.name))}<div><b>${T(o.name)}</b><span>${T(o.co)}</span></div></div></td><td><span class="badge gold no-dot">${o.plan}</span></td><td>${o.units} ${L('وحدة', 'units')}</td><td>${A.badge(o.status)}</td><td style="text-align:end"><button class="btn btn-ghost btn-sm" data-toast="${L('تم رفض الطلب', 'Rejected')}">${L('رفض', 'Reject')}</button><button class="btn btn-primary btn-sm" data-toast="${L('تم اعتماد المالك', 'Owner approved')}">${L('اعتماد', 'Approve')}</button></td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><div class="card-head"><h3>${L('صحة النظام', 'System health')}</h3><div class="spacer"></div><span class="badge success">${L('تعمل', 'Operational')}</span></div>${[['API', 99.99], [L('قاعدة البيانات', 'Database'), 99.97], [L('المدفوعات', 'Payments'), 99.9], [L('رفع الملفات', 'File uploads'), 99.95]].map(([n, v]) => `<div class="col" style="gap:6px;margin-bottom:14px"><div class="row"><span class="muted" style="font-size:13px">${n}</span><div class="spacer"></div><b style="font-size:12px">${v}%</b></div><div style="display:flex;gap:3px">${Array.from({ length: 30 }, (_, i) => `<i style="flex:1;height:22px;border-radius:3px;background:${i === 17 && v < 99.95 ? 'var(--amber)' : 'var(--emerald)'};opacity:${.45 + (i / 30) * .55}"></i>`).join('')}</div></div>`).join('')}</div>
    </div>`, { shell: true, role: 'admin', title: () => L('نظرة عامة', 'System overview') });

  A.route('/admin/users', () => {
    const perms = [[L('باقات الاشتراك', 'Subscription plans'), 'CRUD', 'R', '—', '—'], [L('حسابات الملّاك', 'Owner accounts'), 'CRUD', 'RU', '—', '—'], [L('العقارات والوحدات', 'Properties & units'), 'R*', 'CRUD', 'R', 'R'], [L('المستأجرون', 'Tenants'), '—', 'CRUD', 'RU', 'R'], [L('العقود', 'Leases'), '—', 'CRU', 'R', '—'], [L('الفواتير', 'Invoices'), '—', 'CRU', 'RU', '—'], [L('تذاكر الصيانة', 'Maintenance tickets'), '—', 'RU·X', 'CR·X', 'RU'], [L('المصاريف', 'Expenses'), '—', 'CRU', '—', 'C']];
    return `
    ${A.pageHead([AD(), L('المستخدمون', 'Users')], L('المستخدمون والصلاحيات', 'Users & roles'), L('اعتماد الملّاك، إيقاف الحسابات، ومصفوفة الصلاحيات', 'Approve owners, suspend accounts, and the permission matrix'), `<button class="btn btn-secondary">${A.icon('download')}${L('تصدير', 'Export')}</button><button class="btn btn-primary" id="invite">${A.icon('plus')}${L('دعوة مستخدم', 'Invite user')}</button>`)}
    <div class="underline-tabs"><button class="active">${L('الملّاك', 'Owners')} (1,284)</button><button>${L('المستأجرون', 'Tenants')} (9,912)</button><button>${L('الفنيون', 'Staff')} (418)</button><button>${L('المدراء', 'Admins')} (6)</button></div>
    <div class="card flush">
      <div class="table-toolbar"><div class="search" style="width:300px"><span style="position:absolute;top:12px;inset-inline-start:15px;color:var(--text-3)">${A.icon('search', 'sm')}</span><input class="input" placeholder="${L('ابحث بالاسم أو الشركة…', 'Search by name or company…')}"></div><div class="spacer"></div><div class="tabs" data-filter="#uTable tbody tr"><button class="active" data-v="all">${L('الكل', 'All')}</button><button data-v="active">${A.statusLabel('active')}</button><button data-v="review">${L('بانتظار', 'Pending')}</button><button data-v="trial">${A.statusLabel('trial')}</button><button data-v="suspended">${A.statusLabel('suspended')}</button></div></div>
      <div class="table-wrap"><table class="table" id="uTable"><thead><tr><th>${L('المالك', 'Owner')}</th><th>${L('الباقة', 'Plan')}</th><th>${L('العقارات', 'Properties')}</th><th>${L('الوحدات', 'Units')}</th><th>MRR</th><th>${L('الانضمام', 'Joined')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
      ${D.owners.map((o) => `<tr data-s="${o.status}"><td><div class="cell-main">${A.avatar(T(o.name))}<div><b>${T(o.name)}</b><span>${T(o.co)}</span></div></div></td><td><span class="badge gold no-dot">${o.plan}</span></td><td>${o.props}</td><td>${o.units}</td><td><b>${A.money(o.mrr)}</b></td><td>${A.date(o.joined)}</td><td>${A.badge(o.status)}</td><td>${o.status === 'review' ? `<button class="btn btn-primary btn-sm" data-toast="${L('تم الاعتماد', 'Approved')}">${L('اعتماد', 'Approve')}</button>` : o.status === 'suspended' ? `<button class="btn btn-outline btn-sm" data-toast="${L('تمت إعادة التفعيل', 'Reactivated')}">${L('تفعيل', 'Reactivate')}</button>` : `<button class="btn btn-ghost btn-sm" data-toast="${L('تم إيقاف الحساب', 'Account suspended')}">${L('إيقاف', 'Suspend')}</button>`}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
    <div class="card flush"><div class="card-head"><div><h3>${L('مصفوفة الصلاحيات', 'Permission matrix')}</h3><p>C ${L('إضافة', 'create')} · R ${L('عرض', 'read')} · U ${L('تعديل', 'update')} · D ${L('حذف', 'delete')} · X ${L('إلغاء', 'cancel')} · * ${L('إحصائيات فقط', 'aggregates only')}</p></div></div>
      <div class="table-wrap" style="margin-top:14px"><table class="table"><thead><tr><th>${L('الكيان', 'Entity')}</th><th>${A.icon('shield', 'sm')} ${L('مدير', 'Admin')}</th><th>${A.icon('crown', 'sm')} ${L('مالك', 'Owner')}</th><th>${A.icon('user', 'sm')} ${L('مستأجر', 'Tenant')}</th><th>${A.icon('hammer', 'sm')} ${L('فني', 'Staff')}</th></tr></thead><tbody>
      ${perms.map(([e, ...r]) => `<tr><td><b>${e}</b></td>${r.map((v) => `<td>${v === '—' ? '<span class="faint">—</span>' : `<span class="badge ${v.includes('D') || v === 'CRUD' ? 'gold' : v.includes('C') || v.includes('U') ? 'info' : 'neutral'} no-dot mono">${v}</span>`}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div></div>`;
  }, {
    shell: true, role: 'admin', title: () => L('المستخدمون', 'Users'),
    after(root) { root.querySelector('#invite').onclick = () => A.modal(L('دعوة مستخدم', 'Invite user'), `${A.field({ label: L('البريد الإلكتروني', 'Email'), icon: 'mail' })}<div class="grid g-2">${A.field({ label: L('الدور', 'Role'), opts: [L('مالك', 'Owner'), L('مدير', 'Admin')] })}${A.field({ label: L('الباقة', 'Plan'), opts: ['Basic', 'Pro', 'Unlimited'] })}</div>`, `<button class="btn btn-ghost" data-close>${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-ok="${L('تم إرسال الدعوة', 'Invitation sent')}">${L('إرسال', 'Send invite')}</button>`); },
  });
})();
