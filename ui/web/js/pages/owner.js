/* AMLAKI — Owner / Landlord portal */
(function () {
  const L = (...a) => A.L(...a);
  const D = A.D, T = A.T;
  const O = L('المالك', 'Owner');
  const chev = () => A.icon(A.lang === 'ar' ? 'chevL' : 'chevR', 'sm');
  const catCell = (c) => `<span class="row" style="gap:8px">${A.icon(D.cats[c][0], 'sm')}${T(D.cats[c][1])}</span>`;
  const linesArt = `<svg class="lines" viewBox="0 0 480 300" fill="none" stroke="url(#wl)" stroke-width="1"><defs><linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#cfa54a" stop-opacity="0"/><stop offset="1" stop-color="#e8d29a"/></linearGradient></defs>${Array.from({ length: 18 }, (_, i) => `<path d="M${40 + i * 22} 300V${120 - (i % 5) * 14 + (i % 3) * 20}h18V300"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${150 + i * 18}C120 ${120 + i * 18} 300 ${190 + i * 14} 480 ${130 + i * 20}" stroke-opacity=".5"/>`).join('')}</svg>`;

  /* ============ Dashboard ============ */
  A.route('/owner', () => {
    const due = D.invoices.filter((i) => i.status !== 'paid');
    return `
    <div class="welcome stagger">
      ${linesArt}
      <div class="eyebrow">${L('الثلاثاء، 9 ديسمبر', 'Tuesday, 9 December')}</div>
      <h2>${L('مساء الخير، <span class="gold-text">معتز</span>', 'Good evening, <em class="gold-text">Motaz</em>')}</h2>
      <p>${L('لديك 4 طلبات صيانة مفتوحة، فاتورة متأخرة واحدة، وعقد ينتهي خلال 30 يوماً.', 'You have 4 open maintenance tickets, 1 overdue invoice and 1 lease expiring within 30 days.')}</p>
      <div class="row" style="margin-top:22px;flex-wrap:wrap"><a class="btn btn-primary" href="#/owner/properties/new">${A.icon('plus')}${L('إضافة عقار', 'Add property')}</a><a class="btn btn-secondary" href="#/owner/leases" style="background:rgba(255,255,255,.06);color:#eee;border-color:rgba(255,255,255,.14)">${A.icon('file')}${L('عقد جديد', 'New lease')}</a></div>
    </div>
    <div class="grid g-4 stagger">
      ${A.kpi({ icon: 'cash', label: L('إيرادات ديسمبر', 'December revenue'), value: '128.4', unit: L('ألف د.أ', 'k JD'), delta: '+8.2%', spark: [6, 7, 6.5, 8, 7.8, 9, 9.6, 10] })}
      ${A.kpi({ icon: 'building', label: L('نسبة الإشغال', 'Occupancy'), value: '87', unit: '%', delta: '+2.1%', spark: [80, 82, 81, 84, 85, 84, 86, 87] })}
      ${A.kpi({ icon: 'alert', label: L('مستحقات متأخرة', 'Overdue balance'), value: '1,100', unit: L('د.أ', 'JD'), delta: '-12%', up: false, spark: [4, 3.4, 3.8, 2.6, 2.2, 2.8, 1.6, 1.1] })}
      ${A.kpi({ icon: 'wrench', label: L('صيانة مفتوحة', 'Open tickets'), value: '4', unit: L('تذاكر', 'tickets'), delta: '-2', up: true, spark: [9, 8, 7, 8, 6, 7, 5, 4] })}
    </div>
    <div class="grid g-main">
      <div class="card">
        <div class="card-head"><div><h3>${L('الإيرادات مقابل المصاريف', 'Revenue vs expenses')}</h3><p>${L('آخر 12 شهراً', 'Last 12 months')}</p></div><div class="spacer"></div><div class="legend"><span><i style="background:#dcbb6c"></i>${L('الإيرادات', 'Revenue')}</span><span><i style="background:#6c8cff"></i>${L('المصاريف', 'Expenses')}</span></div><div class="tabs"><button>3M</button><button>6M</button><button class="active">12M</button></div></div>
        ${A.areaChart(A.months(12), [{ data: D.revenue, color: '#dcbb6c' }, { data: D.expenses, color: '#6c8cff', fill: .12 }])}
      </div>
      <div class="card">
        <div class="card-head"><div><h3>${L('حالة الوحدات', 'Unit status')}</h3><p>158 ${L('وحدة', 'units')}</p></div></div>
        ${A.donut([{ v: 137, c: '#3fbf8f' }, { v: 15, c: '#6c8cff' }, { v: 6, c: '#e5a53a' }], '87%', L('مؤجّرة', 'occupied'))}
        <div class="col" style="margin-top:22px;gap:12px">
          ${[['#3fbf8f', L('مؤجّرة', 'Occupied'), 137], ['#6c8cff', L('شاغرة', 'Vacant'), 15], ['#e5a53a', L('قيد الصيانة', 'Under maintenance'), 6]].map(([c, l, v]) => `<div class="row"><i style="width:10px;height:10px;border-radius:3px;background:${c}"></i><span class="muted">${l}</span><div class="spacer"></div><b>${v}</b></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="grid g-main">
      <div class="card flush">
        <div class="card-head"><div><h3>${L('فواتير تحتاج انتباهك', 'Invoices needing attention')}</h3><p>${L('معلّقة ومتأخرة', 'Pending & overdue')}</p></div><div class="spacer"></div><a class="btn btn-ghost btn-sm" href="#/owner/invoices">${L('عرض الكل', 'View all')} ${chev()}</a></div>
        <div class="table-wrap" style="margin-top:14px"><table class="table"><thead><tr><th>${L('المستأجر', 'Tenant')}</th><th>${L('الفاتورة', 'Invoice')}</th><th>${L('الاستحقاق', 'Due')}</th><th>${L('المبلغ', 'Amount')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
        ${due.map((i) => `<tr><td><div class="cell-main">${A.avatar(T(i.tenant))}<div><b>${T(i.tenant)}</b><span>${L('وحدة', 'Unit')} ${i.unit}</span></div></div></td><td class="mono faint">${i.id}</td><td>${A.date(i.due)}</td><td><b>${A.money(i.amt)}</b></td><td>${A.badge(i.status)}</td><td><button class="btn btn-outline btn-sm" data-toast="${L('تم إرسال تذكير للمستأجر', 'Reminder sent to tenant')}">${L('تذكير', 'Remind')}</button></td></tr>`).join('')}
        </tbody></table></div>
      </div>
      <div class="card">
        <div class="card-head"><div><h3>${L('آخر طلبات الصيانة', 'Latest maintenance')}</h3></div><div class="spacer"></div><a class="btn btn-ghost btn-sm" href="#/owner/maintenance">${chev()}</a></div>
        <div class="col" style="gap:4px">${D.tickets.slice(0, 4).map((t) => `<a href="#/owner/maintenance" class="row" style="padding:10px;border-radius:12px;gap:12px" onmouseover="this.style.background='var(--surface-hover)'" onmouseout="this.style.background=''"><span class="n-ico">${A.icon(D.cats[t.cat][0])}</span><div style="min-width:0;flex:1"><b style="font-size:13.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T(t.title)}</b><span class="faint" style="font-size:12px">${t.unit} · ${T(t.prop)}</span></div>${A.badge(t.status)}</a>`).join('')}</div>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>${L('أداء العقارات', 'Property performance')}</h3><p>${L('الإيراد الشهري ونسبة الإشغال', 'Monthly revenue and occupancy')}</p></div></div>
      <div class="grid g-3" style="gap:28px">${D.properties.slice(0, 6).map((p) => `<div class="col" style="gap:8px"><div class="row"><b>${T(p.name)}</b><div class="spacer"></div><span class="faint" style="font-size:12px">${p.occ}%</span></div><div class="progress"><i style="width:${p.occ}%"></i></div><span class="faint" style="font-size:12px">${A.money(p.rev)} / ${L('شهر', 'mo')} · ${p.units} ${L('وحدة', 'units')}</span></div>`).join('')}</div>
    </div>`;
  }, { shell: true, role: 'owner', title: () => L('لوحة التحكم', 'Dashboard') });

  /* ============ Properties ============ */
  A.route('/owner/properties', () => `
    ${A.pageHead([O, L('العقارات', 'Properties')], L('العقارات', 'Properties'), L('6 عقارات · 158 وحدة · Unlimited', '6 properties · 158 units · Unlimited plan'), `<div class="tabs"><button class="active">${A.icon('grid', 'sm')}</button><button>${A.icon('menu', 'sm')}</button></div><a class="btn btn-primary" href="#/owner/properties/new">${A.icon('plus')}${L('إضافة عقار', 'Add property')}</a>`)}
    <div class="row" style="flex-wrap:wrap" data-chips><button class="chip active">${L('الكل', 'All')} <span class="count">6</span></button><button class="chip">${L('سكني', 'Residential')} <span class="count">3</span></button><button class="chip">${L('تجاري', 'Commercial')} <span class="count">2</span></button><button class="chip">${L('مختلط', 'Mixed')} <span class="count">1</span></button><div class="spacer"></div><div class="search" style="width:280px"><span style="position:absolute;top:12px;inset-inline-start:15px;color:var(--text-3)">${A.icon('search', 'sm')}</span><input class="input" placeholder="${L('بحث بالاسم أو المدينة', 'Search name or city')}"></div></div>
    <div class="grid g-3 stagger">${D.properties.map((p) => `
      <div class="card prop-card hoverable" onclick="location.hash='#/owner/units'">
        <div class="prop-img">${A.propArt(p.seed, p.hue)}<span class="badge gold no-dot">${T(p.type)}</span></div>
        <div class="prop-body">
          <div class="row"><h3>${T(p.name)}</h3><div class="spacer"></div><button class="btn btn-ghost btn-icon btn-sm" onclick="event.stopPropagation();location.hash='#/owner/properties/${p.id}/edit'">${A.icon('edit', 'sm')}</button></div>
          <div class="prop-meta"><span>${A.icon('pin', 'sm')}${T(p.city)}</span><span>${A.icon('layers', 'sm')}${p.floors} ${L('طابق', 'floors')}</span><span>${A.icon('door', 'sm')}${p.units}</span></div>
          <div class="row" style="margin-top:6px"><div class="col" style="gap:6px;flex:1"><div class="row"><span class="faint" style="font-size:12px">${L('الإشغال', 'Occupancy')}</span><div class="spacer"></div><b style="font-size:12px">${p.occ}%</b></div><div class="progress"><i style="width:${p.occ}%"></i></div></div></div>
          <div class="row" style="border-top:1px solid var(--border);padding-top:12px;margin-top:4px"><span class="faint" style="font-size:12px">${L('الإيراد الشهري', 'Monthly revenue')}</span><div class="spacer"></div><b class="gold-text" style="font-size:16px">${A.money(p.rev)}</b></div>
        </div>
      </div>`).join('')}
      <a class="card hoverable" href="#/owner/properties/new" style="display:grid;place-items:center;min-height:380px;border-style:dashed;text-align:center"><div><div class="kpi-icon" style="width:60px;height:60px;border-radius:50%;display:grid;place-items:center;margin:0 auto 14px;border:1px solid var(--border-gold);color:var(--accent)">${A.icon('plus', 'lg')}</div><b>${L('إضافة عقار جديد', 'Add a new property')}</b><p class="faint" style="font-size:12.5px;margin:4px 0 0">${L('باقة Unlimited: بلا حدود', 'Unlimited plan: no limit')}</p></div></a>
    </div>`, { shell: true, role: 'owner', title: () => L('العقارات', 'Properties') });

  const propForm = (p) => `
    ${A.pageHead([O, L('العقارات', 'Properties'), p ? L('تعديل', 'Edit') : L('جديد', 'New')], p ? L('تعديل ', 'Edit ') + T(p.name) : L('إضافة عقار', 'Add property'), L('المعلومات الأساسية للمبنى. ستبدأ كل الوحدات الجديدة بحالة «شاغرة».', 'Core building details. Every new unit starts as “Vacant”.'), `<a class="btn btn-ghost" href="#/owner/properties">${L('إلغاء', 'Cancel')}</a><button class="btn btn-primary" data-toast="${L('تم حفظ العقار', 'Property saved')}" onclick="setTimeout(()=>location.hash='#/owner/properties',600)">${A.icon('check')}${L('حفظ العقار', 'Save property')}</button>`)}
    <div class="grid g-side">
      <div class="col" style="gap:20px">
        <div class="card"><div class="card-head"><span class="kpi-icon" style="width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:rgba(207,165,74,.1);color:var(--accent)">${A.icon('building', 'sm')}</span><div><h3>${L('معلومات العقار', 'Property information')}</h3></div></div>
          <div class="grid g-2">${A.field({ label: L('اسم العقار', 'Property name'), value: p ? T(p.name) : '', ph: L('مثال: برج السنديان', 'e.g. Sindyan Tower') })}${A.field({ label: L('النوع', 'Type'), opts: [L('سكني', 'Residential'), L('تجاري', 'Commercial'), L('مختلط', 'Mixed')], value: p ? T(p.type) : '' })}${A.field({ label: L('المدينة', 'City'), icon: 'pin', value: p ? T(p.city) : '', ph: L('عمّان', 'Amman') })}${A.field({ label: L('عدد الطوابق', 'Total floors'), type: 'number', value: p ? p.floors : '', ph: '12' })}</div>
          <div style="margin-top:16px">${A.field({ label: L('العنوان', 'Address'), ph: L('الشارع، رقم المبنى', 'Street, building no.') })}</div>
          <div style="margin-top:16px">${A.field({ label: L('ملاحظات', 'Notes'), area: true, ph: L('أي تفاصيل إضافية…', 'Any extra details…') })}</div>
        </div>
        <div class="card"><div class="card-head"><span class="kpi-icon" style="width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:rgba(207,165,74,.1);color:var(--accent)">${A.icon('door', 'sm')}</span><div><h3>${L('توليد الوحدات', 'Generate units')}</h3><p>${L('أنشئ الوحدات دفعة واحدة، ويمكنك تعديلها لاحقاً', 'Create units in bulk — edit each later')}</p></div></div>
          <div class="grid g-3">${A.field({ label: L('وحدات لكل طابق', 'Units per floor'), type: 'number', value: '4' })}${A.field({ label: L('الإيجار الافتراضي', 'Default rent'), type: 'number', value: '650', hint: L('د.أ شهرياً', 'JD / month') })}${A.field({ label: L('نمط الترقيم', 'Numbering'), opts: ['1A, 1B…', '101, 102…', 'G-01…'] })}</div>
        </div>
        <div class="card"><div class="card-head"><div><h3>${L('صور العقار', 'Photos')}</h3></div></div><div class="dropzone">${A.icon('image')}<b>${L('اسحب الصور هنا', 'Drop photos here')}</b><div class="faint" style="font-size:12px">PNG, JPG · ${L('حتى 10MB', 'up to 10MB')}</div></div></div>
      </div>
      <div class="col" style="gap:20px">
        <div class="card prop-card"><div class="prop-img" style="height:220px">${A.propArt(p ? p.seed : 5, p ? p.hue : 38)}</div><div class="prop-body"><span class="eyebrow">${L('معاينة', 'Preview')}</span><h3>${p ? T(p.name) : L('عقار جديد', 'New property')}</h3><div class="prop-meta"><span>${A.icon('layers', 'sm')}${p ? p.floors : 12} ${L('طابق', 'floors')}</span><span>${A.icon('door', 'sm')}${p ? p.units : 48} ${L('وحدة', 'units')}</span></div></div></div>
        <div class="card"><div class="row"><span class="eyebrow">${L('حدود الباقة', 'Plan limits')}</span><div class="spacer"></div><span class="badge gold no-dot">Unlimited</span></div><div class="kv" style="margin-top:14px"><dt>${L('العقارات', 'Properties')}</dt><dd>6 / ∞</dd><dt>${L('الوحدات', 'Units')}</dt><dd>158 / ∞</dd></div></div>
      </div>
    </div>`;
  A.route('/owner/properties/new', () => propForm(null), { shell: true, role: 'owner', title: () => L('إضافة عقار', 'Add property') });
  A.route('/owner/properties/:id/edit', ({ id }) => propForm(D.properties.find((p) => p.id === id) || D.properties[0]), { shell: true, role: 'owner', title: () => L('تعديل عقار', 'Edit property') });

  /* ============ Units ============ */
  A.route('/owner/units', () => {
    const st = (f, u) => ((f * 7 + u * 3) % 11 === 0 ? 'maint' : (f * 5 + u) % 6 === 0 ? 'vacant' : 'occupied');
    const floors = [12, 11, 10, 9, 8, 7].map((f) => `<div class="floor"><span class="floor-label">${L('الطابق', 'Floor')} ${f}</span><div class="floor-units">${['A', 'B', 'C', 'D'].map((u, k) => { const s = st(f, k); return `<div class="unit-tile ${s}" data-unit="${f}${u}"><b>${f}${u}</b><span>${s === 'occupied' ? L('مؤجّرة', 'Occupied') : s === 'vacant' ? L('شاغرة', 'Vacant') : L('صيانة', 'Maint.')}</span><div class="faint" style="font-size:11px;margin-top:8px">${2 + (k % 2)} ${L('غرف', 'bd')} · ${110 + k * 15}m²</div></div>`; }).join('')}</div></div>`).join('');
    return `
    ${A.pageHead([O, L('الوحدات', 'Units')], L('إدارة الوحدات', 'Units management'), L('برج السنديان · 48 وحدة', 'Sindyan Tower · 48 units'), `<select class="select" style="width:220px">${D.properties.map((p) => `<option>${T(p.name)}</option>`).join('')}</select><button class="btn btn-primary" id="addUnit">${A.icon('plus')}${L('إضافة وحدة', 'Add unit')}</button>`)}
    <div class="grid g-4 stagger">
      ${A.kpi({ icon: 'door', label: L('إجمالي الوحدات', 'Total units'), value: '48' })}
      ${A.kpi({ icon: 'check', label: L('مؤجّرة', 'Occupied'), value: '41' })}
      ${A.kpi({ icon: 'key', label: L('شاغرة', 'Vacant'), value: '5' })}
      ${A.kpi({ icon: 'wrench', label: L('قيد الصيانة', 'Under maintenance'), value: '2' })}
    </div>
    <div class="grid g-side">
      <div class="card"><div class="card-head"><div><h3>${L('مخطط الطوابق', 'Floor plan')}</h3><p>${L('اضغط على أي وحدة لعرض التفاصيل', 'Click any unit for details')}</p></div><div class="spacer"></div><div class="legend"><span><i style="background:var(--emerald)"></i>${L('مؤجّرة', 'Occupied')}</span><span><i style="background:var(--sapphire)"></i>${L('شاغرة', 'Vacant')}</span><span><i style="background:var(--amber)"></i>${L('صيانة', 'Maint.')}</span></div></div>${floors}</div>
      <div class="card" id="unitPanel" style="align-self:start;position:sticky;top:96px">
        <div class="row"><span class="eyebrow">${L('الوحدة', 'Unit')}</span><div class="spacer"></div>${A.badge('occupied')}</div>
        <h2 class="display" style="font-size:56px;margin:8px 0 2px" id="upName">12A</h2><p class="faint" style="margin:0 0 18px">${L('برج السنديان · الطابق 12', 'Sindyan Tower · Floor 12')}</p>
        <div class="grid g-3" style="gap:10px;margin-bottom:18px">${[['bed', '3', L('غرف', 'Rooms')], ['ruler', '140', 'm²'], ['cash', '980', L('د.أ', 'JD')]].map(([i, v, l]) => `<div style="padding:12px;border-radius:12px;background:var(--surface-2);text-align:center"><span style="color:var(--accent)">${A.icon(i, 'sm')}</span><b style="display:block;font-size:18px">${v}</b><span class="faint" style="font-size:11px">${l}</span></div>`).join('')}</div>
        <div class="row" style="padding:12px;border-radius:14px;border:1px solid var(--border)">${A.avatar('Yousef Qawar')}<div><b style="font-size:13.5px">${L('يوسف قعوار', 'Yousef Qawar')}</b><div class="faint" style="font-size:12px">${L('عقد حتى أكتوبر 2027', 'Lease until Oct 2027')}</div></div></div>
        <div class="row" style="margin-top:16px"><button class="btn btn-secondary btn-block" id="editUnit">${A.icon('edit', 'sm')}${L('تعديل', 'Edit')}</button><a class="btn btn-outline btn-block" href="#/owner/leases">${A.icon('file', 'sm')}${L('العقد', 'Lease')}</a></div>
      </div>
    </div>`;
  }, {
    shell: true, role: 'owner', title: () => L('الوحدات', 'Units'),
    after(root) {
      const unitModal = () => A.modal(L('إضافة / تعديل وحدة', 'Add / edit unit'), `<div class="grid g-2">${A.field({ label: L('رقم الوحدة', 'Unit number'), value: '12A' })}${A.field({ label: L('الطابق', 'Floor'), type: 'number', value: '12' })}${A.field({ label: L('الغرف', 'Rooms'), type: 'number', value: '3' })}${A.field({ label: L('المساحة م²', 'Area m²'), type: 'number', value: '140' })}${A.field({ label: L('الإيجار الشهري', 'Monthly rent'), type: 'number', value: '980' })}${A.field({ label: L('الحالة', 'Status'), opts: [L('شاغرة', 'Vacant'), L('مؤجّرة', 'Occupied'), L('قيد الصيانة', 'Under maintenance')] })}</div>`, `<button class="btn btn-ghost" data-close>${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-ok="${L('تم حفظ الوحدة', 'Unit saved')}">${L('حفظ', 'Save')}</button>`);
      root.querySelector('#addUnit').onclick = unitModal; root.querySelector('#editUnit').onclick = unitModal;
      root.querySelectorAll('.unit-tile').forEach((t) => t.addEventListener('click', () => { root.querySelector('#upName').textContent = t.dataset.unit; const b = root.querySelector('#unitPanel .badge'); const s = t.classList.contains('vacant') ? 'vacant' : t.classList.contains('maint') ? 'maintenance' : 'occupied'; b.outerHTML = A.badge(s); }));
    },
  });

  /* ============ Tenants ============ */
  A.route('/owner/tenants', () => `
    ${A.pageHead([O, L('المستأجرون', 'Tenants')], L('دليل المستأجرين', 'Tenants directory'), `${D.tenants.length} ${L('مستأجرين في 6 عقارات', 'tenants across 6 properties')}`, `<button class="btn btn-secondary">${A.icon('download')}${L('تصدير', 'Export')}</button><button class="btn btn-primary" id="addTenant">${A.icon('plus')}${L('إضافة مستأجر', 'Add tenant')}</button>`)}
    <div class="card flush">
      <div class="table-toolbar"><div class="search" style="width:300px"><span style="position:absolute;top:12px;inset-inline-start:15px;color:var(--text-3)">${A.icon('search', 'sm')}</span><input class="input" placeholder="${L('ابحث عن مستأجر…', 'Search tenants…')}"></div><div class="spacer"></div><div class="tabs" data-filter="#tTable tbody tr"><button class="active" data-v="all">${L('الكل', 'All')}</button><button data-v="active">${L('نشط', 'Active')}</button><button data-v="expiring">${L('ينتهي قريباً', 'Expiring')}</button><button data-v="expired">${L('منتهي', 'Expired')}</button></div><button class="btn btn-secondary btn-sm">${A.icon('filter', 'sm')}${L('تصفية', 'Filter')}</button></div>
      <div class="table-wrap"><table class="table" id="tTable"><thead><tr><th><label class="check"><input type="checkbox"></label></th><th>${L('المستأجر', 'Tenant')}</th><th>${L('الوحدة', 'Unit')}</th><th>${L('الهاتف', 'Phone')}</th><th>${L('الإيجار', 'Rent')}</th><th>${L('الرصيد', 'Balance')}</th><th>${L('العقد', 'Lease')}</th><th></th></tr></thead><tbody>
      ${D.tenants.map((t) => `<tr data-s="${t.status}" style="cursor:pointer" onclick="location.hash='#/owner/tenants/${t.id}'"><td onclick="event.stopPropagation()"><label class="check"><input type="checkbox"></label></td><td><div class="cell-main">${A.avatar(T(t.name))}<div><b>${T(t.name)}</b><span>${L('منذ', 'Since')} ${A.date(t.since)}</span></div></div></td><td><b>${t.unit}</b><div class="faint" style="font-size:12px">${T(t.prop)}</div></td><td class="mono" dir="ltr" style="text-align:start">${t.phone}</td><td>${A.money(t.rent)}</td><td>${t.bal ? `<b style="color:var(--ruby)">${A.money(t.bal)}</b>` : `<span class="faint">—</span>`}</td><td>${A.badge(t.status)}</td><td><button class="btn btn-ghost btn-icon btn-sm">${A.icon('dots')}</button></td></tr>`).join('')}
      </tbody></table></div>
      <div class="table-foot"><span>${L('عرض 1–7 من 7', 'Showing 1–7 of 7')}</span><div class="pager"><button>${A.icon(A.lang === 'ar' ? 'chevR' : 'chevL', 'sm')}</button><button class="active">1</button><button>${chev()}</button></div></div>
    </div>`, {
    shell: true, role: 'owner', title: () => L('المستأجرون', 'Tenants'),
    after(root) { root.querySelector('#addTenant').onclick = () => A.modal(L('مستأجر جديد', 'New tenant'), `<div class="grid g-2">${A.field({ label: L('الاسم الكامل', 'Full name'), icon: 'user' })}${A.field({ label: L('الهاتف', 'Phone'), icon: 'phone' })}${A.field({ label: L('البريد الإلكتروني', 'Email'), icon: 'mail' })}${A.field({ label: L('الرقم الوطني', 'National ID'), icon: 'shield' })}</div><label class="check"><input type="checkbox" checked> ${L('إرسال دعوة لبوابة المستأجر', 'Send tenant-portal invitation')}</label>`, `<button class="btn btn-ghost" data-close>${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-ok="${L('تمت إضافة المستأجر وإرسال الدعوة', 'Tenant added and invited')}">${L('إضافة', 'Add tenant')}</button>`); },
  });

  A.route('/owner/tenants/:id', ({ id }) => {
    const t = D.tenants.find((x) => x.id === id) || D.tenants[0];
    const inv = D.invoices.filter((i) => T(i.tenant) === T(t.name));
    return `
    ${A.pageHead([O, `<a href="#/owner/tenants">${L('المستأجرون', 'Tenants')}</a>`, T(t.name)], '', '', '')}
    <div class="card gold-edge" style="padding:28px;margin-top:-28px">
      <div class="row" style="gap:22px;flex-wrap:wrap">${A.avatar(T(t.name), 'xl')}<div><div class="row">${A.badge(t.status)}<span class="faint" style="font-size:12px">ID · ${t.id.toUpperCase()}</span></div><h1 class="display" style="margin:6px 0 4px;font-size:44px">${T(t.name)}</h1><div class="row muted" style="gap:18px;font-size:13px;flex-wrap:wrap"><span class="row" style="gap:6px">${A.icon('door', 'sm')}${t.unit} · ${T(t.prop)}</span><span class="row" style="gap:6px" dir="ltr">${A.icon('phone', 'sm')}${t.phone}</span></div></div><div class="spacer"></div><div class="row"><button class="btn btn-secondary">${A.icon('message')}${L('مراسلة', 'Message')}</button><button class="btn btn-secondary">${A.icon('edit')}${L('تعديل', 'Edit')}</button><button class="btn btn-danger" data-toast="${L('تم إيقاف حساب المستأجر', 'Tenant suspended')}">${L('إيقاف', 'Suspend')}</button></div></div>
    </div>
    <div class="grid g-4 stagger">${A.kpi({ icon: 'cash', label: L('الإيجار الشهري', 'Monthly rent'), value: A.num(t.rent), unit: L('د.أ', 'JD') })}${A.kpi({ icon: 'alert', label: L('الرصيد المستحق', 'Outstanding'), value: A.num(t.bal), unit: L('د.أ', 'JD') })}${A.kpi({ icon: 'check', label: L('دفعات في الموعد', 'On-time payments'), value: '96', unit: '%' })}${A.kpi({ icon: 'wrench', label: L('طلبات صيانة', 'Tickets raised'), value: '3' })}</div>
    <div class="grid g-main">
      <div class="card flush"><div class="card-head"><div><h3>${L('سجل الفواتير', 'Invoice history')}</h3></div></div><div class="table-wrap" style="margin-top:14px"><table class="table"><thead><tr><th>#</th><th>${L('الاستحقاق', 'Due')}</th><th>${L('المبلغ', 'Amount')}</th><th>${L('الطريقة', 'Method')}</th><th>${L('الحالة', 'Status')}</th></tr></thead><tbody>${(inv.length ? inv : D.invoices.slice(1, 4)).map((i) => `<tr><td class="mono">${i.id}</td><td>${A.date(i.due)}</td><td><b>${A.money(i.amt)}</b></td><td>${T(i.method)}</td><td>${A.badge(i.status)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><div class="card-head"><h3>${L('العقد الحالي', 'Current lease')}</h3><div class="spacer"></div>${A.badge(t.status === 'expired' ? 'expired' : 'active')}</div><dl class="kv"><dt>${L('البداية', 'Start')}</dt><dd>${A.date(t.since)}</dd><dt>${L('النهاية', 'End')}</dt><dd>${A.date('2027-02-28')}</dd><dt>${L('الإيجار', 'Rent')}</dt><dd>${A.money(t.rent)}</dd><dt>${L('الدفع', 'Frequency')}</dt><dd>${L('شهري', 'Monthly')}</dd><dt>${L('التأمين', 'Deposit')}</dt><dd>${A.money(t.rent)}</dd></dl><a class="btn btn-outline btn-block" style="margin-top:20px" href="#/owner/leases">${A.icon('file', 'sm')}${L('عرض العقد', 'View lease')}</a></div>
    </div>`;
  }, { shell: true, role: 'owner', title: () => L('تفاصيل المستأجر', 'Tenant details') });

  /* ============ Leases ============ */
  A.route('/owner/leases', () => {
    const leases = D.tenants.map((t, i) => ({ ...t, id: 'LS-' + (3021 + i), end: ['2027-02-28', '2027-09-14', '2027-12-31', '2027-01-09', '2027-05-31', '2026-04-30', '2027-10-31'][i] }));
    return `
    ${A.pageHead([O, L('العقود', 'Leases')], L('العقود', 'Leases & contracts'), L('6 عقود سارية · 1 ينتهي خلال 30 يوماً', '6 active · 1 expiring within 30 days'), `<button class="btn btn-primary" id="newLease">${A.icon('plus')}${L('عقد جديد', 'New lease')}</button>`)}
    <div class="grid g-3 stagger">
      <div class="card" style="border-color:rgba(229,165,58,.35)"><div class="row">${A.icon('clock')}<b>${L('ينتهي قريباً', 'Expiring soon')}</b><div class="spacer"></div>${A.badge('expiring')}</div><h3 class="display" style="font-size:28px;margin:14px 0 4px">${L('هند المصري', 'Hind Masri')} · 2C</h3><p class="faint" style="margin:0 0 14px">${L('ينتهي 9 يناير 2027 — بعد 31 يوماً', 'Ends 9 Jan 2027 — in 31 days')}</p><div class="row"><button class="btn btn-primary btn-sm" data-toast="${L('تم إرسال عرض التجديد', 'Renewal offer sent')}">${L('تجديد', 'Renew')}</button><button class="btn btn-ghost btn-sm">${L('إنهاء', 'Terminate')}</button></div></div>
      ${A.kpi({ icon: 'file', label: L('عقود سارية', 'Active leases'), value: '6', delta: '+1' })}
      ${A.kpi({ icon: 'cash', label: L('إجمالي الإيجار التعاقدي', 'Contracted monthly rent'), value: '6,280', unit: L('د.أ', 'JD') })}
    </div>
    <div class="card flush">
      <div class="table-toolbar"><div class="tabs" data-filter="#lTable tbody tr"><button class="active" data-v="all">${L('الكل', 'All')}</button><button data-v="active">${L('سارية', 'Active')}</button><button data-v="expiring">${L('تنتهي قريباً', 'Expiring')}</button><button data-v="expired">${L('منتهية', 'Expired')}</button></div></div>
      <div class="table-wrap"><table class="table" id="lTable"><thead><tr><th>${L('العقد', 'Lease')}</th><th>${L('المستأجر', 'Tenant')}</th><th>${L('الوحدة', 'Unit')}</th><th>${L('المدة', 'Term')}</th><th>${L('الإيجار', 'Rent')}</th><th>${L('التأمين', 'Deposit')}</th><th>PDF</th><th>${L('الحالة', 'Status')}</th></tr></thead><tbody>
      ${leases.map((l) => `<tr data-s="${l.status}"><td class="mono">${l.id}</td><td><div class="cell-main">${A.avatar(T(l.name))}<b>${T(l.name)}</b></div></td><td>${l.unit}<div class="faint" style="font-size:12px">${T(l.prop)}</div></td><td>${A.date(l.since)} → ${A.date(l.end)}</td><td><b>${A.money(l.rent)}</b> <span class="faint">/ ${L('شهر', 'mo')}</span></td><td>${A.money(l.rent)}</td><td><button class="btn btn-ghost btn-icon btn-sm">${A.icon('download', 'sm')}</button></td><td>${A.badge(l.status)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>`;
  }, {
    shell: true, role: 'owner', title: () => L('العقود', 'Leases'),
    after(root) {
      root.querySelector('#newLease').onclick = () => A.modal(L('عقد إيجار جديد', 'New lease'), `
        <div class="stepper"><div class="step active"><i>1</i>${L('الأطراف', 'Parties')}</div><div class="step-line"></div><div class="step"><i>2</i>${L('الشروط', 'Terms')}</div><div class="step-line"></div><div class="step"><i>3</i>${L('التوقيع', 'Sign')}</div></div>
        <div class="grid g-2">${A.field({ label: L('المستأجر', 'Tenant'), opts: D.tenants.map((t) => T(t.name)) })}${A.field({ label: L('الوحدة الشاغرة', 'Vacant unit'), opts: ['Sindyan · 3C', 'Sindyan · 10B', 'Yasmine · 1A', 'Gulf Vista · 7D'], hint: L('فقط الوحدات الشاغرة (قاعدة منع التأجير المزدوج)', 'Vacant units only (no double-leasing rule)') })}${A.field({ label: L('تاريخ البداية', 'Start date'), type: 'date', value: '2027-01-01' })}${A.field({ label: L('تاريخ النهاية', 'End date'), type: 'date', value: '2027-12-31' })}${A.field({ label: L('الإيجار المتفق عليه', 'Agreed rent'), type: 'number', value: '650' })}${A.field({ label: L('دورية الدفع', 'Payment frequency'), opts: [L('شهري', 'Monthly'), L('سنوي', 'Yearly')] })}${A.field({ label: L('التأمين', 'Security deposit'), type: 'number', value: '650' })}</div>
        <div class="dropzone" style="padding:20px">${A.icon('upload')}<b>${L('ارفع العقد الموقّع (PDF)', 'Upload signed contract (PDF)')}</b></div>
        <div class="row" style="padding:12px 14px;border-radius:12px;background:rgba(207,165,74,.07);border:1px solid var(--border-gold);font-size:12.5px">${A.icon('sparkle', 'sm')}<span>${L('عند التفعيل: تتحوّل الوحدة إلى «مؤجّرة» ويتم توليد 12 فاتورة تلقائياً.', 'On activation: the unit becomes “Occupied” and 12 invoices are generated.')}</span></div>`,
      `<button class="btn btn-ghost" data-close>${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-ok="${L('تم تفعيل العقد وتوليد الفواتير', 'Lease activated & invoices generated')}">${L('تفعيل العقد', 'Activate lease')}</button>`);
    },
  });

  /* ============ Invoices ============ */
  A.route('/owner/invoices', () => `
    ${A.pageHead([O, L('الفواتير', 'Invoices')], L('الفواتير والدفعات', 'Invoices & payments'), L('ديسمبر 2026', 'December 2026'), `<button class="btn btn-secondary">${A.icon('download')}${L('تصدير CSV', 'Export CSV')}</button><button class="btn btn-primary" id="manualInv">${A.icon('plus')}${L('فاتورة يدوية', 'Manual invoice')}</button>`)}
    <div class="grid g-4 stagger">
      ${A.kpi({ icon: 'check', label: L('محصّل هذا الشهر', 'Collected this month'), value: '3,590', unit: L('د.أ', 'JD'), delta: '+6%', spark: [2, 2.4, 2.2, 3, 3.1, 3.4, 3.59] })}
      ${A.kpi({ icon: 'clock', label: L('معلّق', 'Pending'), value: '1,360', unit: L('د.أ', 'JD') })}
      ${A.kpi({ icon: 'alert', label: L('متأخر', 'Overdue'), value: '720', unit: L('د.أ', 'JD'), delta: '1', up: false })}
      ${A.kpi({ icon: 'upload', label: L('إيصالات بانتظار التأكيد', 'Receipts to confirm'), value: '1' })}
    </div>
    <div class="card flush">
      <div class="table-toolbar"><div class="tabs" data-filter="#iTable tbody tr"><button class="active" data-v="all">${L('الكل', 'All')}</button><button data-v="paid">${L('مدفوعة', 'Paid')}</button><button data-v="pending">${L('معلّقة', 'Pending')}</button><button data-v="overdue">${L('متأخرة', 'Overdue')}</button></div><div class="spacer"></div><input class="input" type="month" value="2026-12" style="width:180px;height:38px"></div>
      <div class="table-wrap"><table class="table" id="iTable"><thead><tr><th>${L('الفاتورة', 'Invoice')}</th><th>${L('المستأجر', 'Tenant')}</th><th>${L('الاستحقاق', 'Due date')}</th><th>${L('المستحق', 'Amount due')}</th><th>${L('المدفوع', 'Paid')}</th><th>${L('الطريقة', 'Method')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
      ${D.invoices.map((i) => `<tr data-s="${i.status}"><td class="mono">${i.id}</td><td><div class="cell-main">${A.avatar(T(i.tenant))}<div><b>${T(i.tenant)}</b><span>${L('وحدة', 'Unit')} ${i.unit}</span></div></div></td><td>${A.date(i.due)}</td><td><b>${A.money(i.amt)}</b></td><td>${i.paid ? A.money(i.paid) : '<span class="faint">—</span>'}</td><td>${T(i.method)}</td><td>${A.badge(i.status)}</td><td>${i.status === 'pending' ? `<button class="btn btn-primary btn-sm" data-confirm="${i.id}">${L('تأكيد الدفع', 'Confirm')}</button>` : i.status === 'overdue' ? `<button class="btn btn-outline btn-sm" data-toast="${L('تم إرسال تذكير', 'Reminder sent')}">${L('تذكير', 'Remind')}</button>` : `<button class="btn btn-ghost btn-icon btn-sm">${A.icon('download', 'sm')}</button>`}</td></tr>`).join('')}
      </tbody></table></div>
    </div>`, {
    shell: true, role: 'owner', title: () => L('الفواتير', 'Invoices'),
    after(root) {
      root.querySelectorAll('[data-confirm]').forEach((b) => (b.onclick = () => A.modal(L('تأكيد الدفعة', 'Confirm payment'), `
        <div class="row" style="gap:16px;align-items:stretch;flex-wrap:wrap"><div style="flex:1;min-width:200px;border-radius:16px;background:linear-gradient(160deg,#fbf8f1,#ece4d2);color:#1e1a12;padding:20px;font-size:12px;display:grid;gap:8px"><b style="font-size:14px">${L('إيصال تحويل بنكي', 'Bank transfer receipt')}</b><span>Arab Bank · CliQ</span><span style="font:600 24px var(--font-display)">JD 380.000</span><span>REF 88123-4471</span><span>${A.date('2026-12-04')}</span></div>
        <dl class="kv" style="flex:1;min-width:200px;align-content:start"><dt>${L('الفاتورة', 'Invoice')}</dt><dd class="mono">${b.dataset.confirm}</dd><dt>${L('المستأجر', 'Tenant')}</dt><dd>${L('خالد عبيدات', 'Khaled Obeidat')}</dd><dt>${L('المستحق', 'Due')}</dt><dd>${A.money(380)}</dd><dt>${L('الطريقة', 'Method')}</dt><dd>${L('تحويل بنكي', 'Bank transfer')}</dd></dl></div>
        ${A.field({ label: L('ملاحظة (اختياري)', 'Note (optional)'), ph: L('مثال: تم التحقق من الحساب', 'e.g. verified with bank') })}`,
        `<button class="btn btn-danger" data-ok="${L('تم رفض الإيصال وإبلاغ المستأجر', 'Receipt rejected, tenant notified')}">${L('رفض', 'Reject')}</button><div class="spacer"></div><button class="btn btn-ghost" data-close>${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-ok="${L('تم تأكيد الدفعة — الفاتورة مدفوعة', 'Payment confirmed — invoice paid')}">${A.icon('check', 'sm')}${L('تأكيد', 'Confirm')}</button>`)));
      root.querySelector('#manualInv').onclick = () => A.modal(L('فاتورة يدوية', 'Manual invoice'), `<div class="grid g-2">${A.field({ label: L('العقد', 'Lease'), opts: D.tenants.map((t) => t.unit + ' · ' + T(t.name)) })}${A.field({ label: L('المبلغ', 'Amount'), type: 'number' })}${A.field({ label: L('تاريخ الاستحقاق', 'Due date'), type: 'date' })}${A.field({ label: L('طريقة الدفع', 'Method'), opts: [L('نقداً', 'Cash'), L('تحويل بنكي', 'Bank transfer'), L('بطاقة', 'Card')] })}</div>`, `<button class="btn btn-ghost" data-close>${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-ok="${L('تم إنشاء الفاتورة', 'Invoice created')}">${L('إنشاء', 'Create')}</button>`);
    },
  });

  /* ============ Maintenance (kanban) ============ */
  A.ticketDrawer = (t, who = 'owner') => A.modal(`<span class="mono faint" style="font-size:14px;display:block;font-family:var(--font-mono)">${t.id}</span>${T(t.title)}`, `
    <div class="row" style="flex-wrap:wrap">${A.badge(t.status)}${A.badge(t.pri)}<span class="badge neutral no-dot">${T(D.cats[t.cat][1])}</span></div>
    <div class="grid g-3" style="gap:10px">${Array.from({ length: Math.max(t.photos, 1) }, (_, i) => `<div style="aspect-ratio:4/3;border-radius:12px;background:linear-gradient(${120 + i * 40}deg,var(--ink-600),var(--ink-800));display:grid;place-items:center;color:var(--text-3)">${A.icon('image')}</div>`).slice(0, 3).join('')}</div>
    <dl class="kv"><dt>${L('الوحدة', 'Unit')}</dt><dd>${t.unit} · ${T(t.prop)}</dd><dt>${L('مقدّم الطلب', 'Requested by')}</dt><dd>${T(t.by)}</dd><dt>${L('التاريخ', 'Date')}</dt><dd>${A.date(t.date)}</dd><dt>${L('الفني', 'Technician')}</dt><dd>${t.staff ? T(t.staff) : '—'}</dd></dl>
    <div class="timeline">${[['new', L('تم إنشاء الطلب مع الصور', 'Ticket created with photos')], ['assigned', L('أُسند إلى فني', 'Assigned to technician')], ['progress', L('قيد التنفيذ', 'In progress')], ['completed', L('مكتمل', 'Completed')]].map(([s, l], i, arr) => { const idx = ['new', 'assigned', 'progress', 'completed'].indexOf(t.status); return `<div class="tl-item ${i < idx ? 'done' : i === idx ? 'current' : ''}"><span class="tl-dot">${A.icon(i < idx ? 'check' : 'clock', 'sm')}</span><div><b>${l}</b><p>${i <= idx ? A.date(t.date) : L('بالانتظار', 'Pending')}</p></div></div>`; }).join('')}</div>
    ${who === 'owner' ? `<div class="grid g-2">${A.field({ label: L('تحديث الحالة', 'Update status'), opts: [A.statusLabel('new'), A.statusLabel('assigned'), A.statusLabel('progress'), A.statusLabel('completed')] })}${A.field({ label: L('إسناد إلى', 'Assign to'), opts: [L('سامر النجّار', 'Samer Najjar'), L('أنس ربابعة', 'Anas Rababah')] })}${A.field({ label: L('تكلفة الإصلاح (د.أ)', 'Repair cost (JD)'), type: 'number', hint: L('تُسجَّل في دفتر المصاريف عند الإكمال', 'Logged to expense ledger on completion') })}${A.field({ label: L('ملاحظات الحل', 'Resolution notes'), ph: '…' })}</div>` : ''}`,
    `${t.status !== 'completed' && t.status !== 'cancelled' ? `<button class="btn btn-danger" data-ok="${L('تم إلغاء التذكرة — الحالة: ملغي', 'Ticket cancelled')}">${L('إلغاء التذكرة', 'Cancel ticket')}</button>` : ''}<div class="spacer"></div><button class="btn btn-ghost" data-close>${L('إغلاق', 'Close')}</button>${who === 'owner' ? `<button class="btn btn-primary" data-ok="${L('تم تحديث التذكرة', 'Ticket updated')}">${L('حفظ التحديث', 'Save update')}</button>` : ''}`);

  A.route('/owner/maintenance', () => {
    const cols = [['new', 'info'], ['progress', 'warning'], ['completed', 'success'], ['cancelled', 'danger']];
    const inCol = (s) => D.tickets.filter((t) => (s === 'progress' ? t.status === 'progress' || t.status === 'assigned' : t.status === s));
    return `
    ${A.pageHead([O, L('الصيانة', 'Maintenance')], L('تذاكر الصيانة', 'Maintenance tickets'), L('الحالة مرئية للمالك والمستأجر في الوقت الفعلي', 'Status is shared with tenants in real time'), `<div class="tabs"><button class="active">${L('لوحة', 'Board')}</button><button>${L('جدول', 'Table')}</button></div>`)}
    <div class="row" style="flex-wrap:wrap" data-chips><button class="chip active">${L('كل العقارات', 'All properties')}</button>${Object.entries(D.cats).map(([k, [ic, l]]) => `<button class="chip">${A.icon(ic, 'sm')}${T(l)}</button>`).join('')}<div class="spacer"></div><span class="faint" style="font-size:12.5px">${L('إجمالي تكلفة الإصلاح هذا الشهر:', 'Repair spend this month:')} <b style="color:var(--text)">${A.money(225)}</b></span></div>
    <div class="kanban">${cols.map(([s, c]) => `<div class="k-col"><div class="k-col-head"><span class="badge ${c}">${A.statusLabel(s)}</span><span class="faint">${inCol(s).length}</span><div class="spacer"></div><button class="btn btn-ghost btn-icon btn-sm">${A.icon('dots', 'sm')}</button></div>
      ${inCol(s).map((t) => `<div class="k-card" data-t="${t.id}"><div class="row"><span class="mono faint" style="font-size:11px">${t.id}</span><div class="spacer"></div>${A.badge(t.pri)}</div><b>${T(t.title)}</b>${t.photos ? `<div class="photos">${'<i></i>'.repeat(Math.min(t.photos, 3))}</div>` : ''}<div class="row faint" style="font-size:12px">${A.icon(D.cats[t.cat][0], 'sm')}<span>${t.unit} · ${T(t.prop)}</span></div><div class="row" style="border-top:1px solid var(--border);padding-top:10px">${A.avatar(T(t.by))}<span style="font-size:12px" class="muted">${T(t.by)}</span><div class="spacer"></div>${t.cost ? `<b style="font-size:12px">${A.money(t.cost)}</b>` : `<span class="faint" style="font-size:11px">${A.date(t.date)}</span>`}</div></div>`).join('')}
    </div>`).join('')}</div>`;
  }, {
    shell: true, role: 'owner', title: () => L('الصيانة', 'Maintenance'),
    after(root) { root.querySelectorAll('[data-t]').forEach((c) => (c.onclick = () => A.ticketDrawer(D.tickets.find((t) => t.id === c.dataset.t)))); },
  });

  /* ============ Finance ============ */
  A.route('/owner/finance', () => {
    const rev = D.revenue.slice(-6), exp = D.expenses.slice(-6);
    return `
    ${A.pageHead([O, L('التقارير', 'Reports')], L('المصاريف والتقارير المالية', 'Expenses & financial reports'), L('صافي الدخل التشغيلي = الإيجارات المدفوعة − مصاريف الصيانة المكتملة', 'NOI = Σ paid rent − Σ completed maintenance expenses'), `<div class="tabs"><button>${L('ربع', 'Quarter')}</button><button class="active">${L('6 أشهر', '6 months')}</button><button>${L('سنة', 'Year')}</button></div><button class="btn btn-primary">${A.icon('download')}${L('تقرير PDF', 'PDF report')}</button>`)}
    <div class="grid g-3 stagger">
      <div class="card gold-edge" style="background:radial-gradient(100% 120% at 100% 0%,rgba(207,165,74,.18),transparent 60%),var(--surface)"><span class="kpi-label muted">${L('صافي الدخل التشغيلي (NOI)', 'Net operating income')}</span><div class="display gold-text" style="font-size:58px;margin:10px 0">${A.money(rev.reduce((a, b) => a + b) - exp.reduce((a, b) => a + b))}</div><span class="delta up">${A.icon('arrowUR', 'sm')} +11.4%</span></div>
      ${A.kpi({ icon: 'cash', label: L('إيرادات مؤكّدة', 'Confirmed revenue'), value: A.num(rev.reduce((a, b) => a + b)), unit: L('د.أ', 'JD'), spark: rev })}
      ${A.kpi({ icon: 'wrench', label: L('مصاريف صيانة', 'Repair expenses'), value: A.num(exp.reduce((a, b) => a + b)), unit: L('د.أ', 'JD'), spark: exp, up: false, delta: '-4%' })}
    </div>
    <div class="grid g-main">
      <div class="card"><div class="card-head"><div><h3>${L('صافي الدخل الشهري', 'Monthly NOI')}</h3></div></div><div class="bars">${rev.map((r, i) => `<div><i style="height:${((r - exp[i]) / 120000) * 100}%;animation-delay:${i * .07}s"></i>${A.months(6)[i]}</div>`).join('')}</div></div>
      <div class="card"><div class="card-head"><div><h3>${L('المصاريف حسب الفئة', 'Expenses by category')}</h3></div></div>${A.donut([{ v: 42, c: '#6c8cff' }, { v: 27, c: '#e5a53a' }, { v: 19, c: '#3fbf8f' }, { v: 12, c: '#a283ff' }], A.money(13250).replace(/\s?د\.أ|JD\s?/, ''), L('د.أ', 'JD'))}<div class="col" style="margin-top:18px;gap:10px">${[['#6c8cff', 'plumbing', 42], ['#e5a53a', 'electrical', 27], ['#3fbf8f', 'ac', 19], ['#a283ff', 'general', 12]].map(([c, k, v]) => `<div class="row"><i style="width:10px;height:10px;border-radius:3px;background:${c}"></i><span class="muted">${T(D.cats[k][1])}</span><div class="spacer"></div><b>${v}%</b></div>`).join('')}</div></div>
    </div>
    <div class="card flush"><div class="card-head"><div><h3>${L('دفتر المصاريف', 'Expense ledger')}</h3><p>${L('من تذاكر الصيانة المكتملة فقط (الملغاة مستثناة)', 'Completed tickets only (cancelled excluded)')}</p></div><div class="spacer"></div><button class="btn btn-secondary btn-sm" id="addExp">${A.icon('plus', 'sm')}${L('مصروف', 'Expense')}</button></div>
      <div class="table-wrap" style="margin-top:14px"><table class="table"><thead><tr><th>${L('التذكرة', 'Ticket')}</th><th>${L('الوصف', 'Description')}</th><th>${L('الفئة', 'Category')}</th><th>${L('العقار', 'Property')}</th><th>${L('الفني', 'Technician')}</th><th>${L('التكلفة', 'Cost')}</th><th>${L('التسوية', 'Payout')}</th></tr></thead><tbody>
      ${[...D.tickets.filter((t) => t.status === 'completed'), { ...D.tickets[2], id: 'TCK-1150', cost: 320, status: 'completed' }, { ...D.tickets[1], id: 'TCK-1141', cost: 95 }].map((t, i) => `<tr><td class="mono">${t.id}</td><td><b>${T(t.title)}</b></td><td>${catCell(t.cat)}</td><td>${T(t.prop)}</td><td>${t.staff ? T(t.staff) : '—'}</td><td><b>${A.money(t.cost)}</b></td><td>${A.badge(i === 1 ? 'unsettled' : 'settled')}</td></tr>`).join('')}
      </tbody></table></div></div>`;
  }, {
    shell: true, role: 'owner', title: () => L('التقارير', 'Reports'),
    after(root) { root.querySelector('#addExp').onclick = () => A.modal(L('تسجيل مصروف', 'Log expense'), `<div class="grid g-2">${A.field({ label: L('التذكرة المكتملة', 'Completed ticket'), opts: D.tickets.filter((t) => t.status === 'completed').map((t) => t.id + ' · ' + T(t.title)) })}${A.field({ label: L('المبلغ', 'Amount'), type: 'number' })}</div>${A.field({ label: L('ملاحظات', 'Notes'), area: true })}`, `<button class="btn btn-ghost" data-close>${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-ok="${L('تم تسجيل المصروف', 'Expense logged')}">${L('حفظ', 'Save')}</button>`); },
  });
})();
