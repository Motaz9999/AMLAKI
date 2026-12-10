/* AMLAKI — App shell: Sidebar + Navbar + Notifications dropdown */
(function () {
  const L = (...a) => A.L(...a);
  const NAV = {
    owner: () => [
      [L('الرئيسية', 'Overview'), [['#/owner', 'grid', L('لوحة التحكم', 'Dashboard')]]],
      [L('المحفظة', 'Portfolio'), [
        ['#/owner/properties', 'building', L('العقارات', 'Properties')],
        ['#/owner/units', 'door', L('الوحدات', 'Units')],
        ['#/owner/tenants', 'users', L('المستأجرون', 'Tenants')],
        ['#/owner/leases', 'file', L('العقود', 'Leases'), 2],
      ]],
      [L('العمليات', 'Operations'), [
        ['#/owner/invoices', 'receipt', L('الفواتير والدفعات', 'Invoices & payments'), 3],
        ['#/owner/maintenance', 'wrench', L('الصيانة', 'Maintenance'), 4],
        ['#/owner/finance', 'chart', L('المصاريف والتقارير', 'Expenses & reports')],
      ]],
    ],
    tenant: () => [
      [L('بوابتي', 'My portal'), [
        ['#/tenant', 'home', L('الرئيسية', 'Home')],
        ['#/tenant/lease', 'file', L('عقدي', 'My lease')],
        ['#/tenant/invoices', 'receipt', L('فواتيري ودفعاتي', 'Invoices & payments'), 1],
        ['#/tenant/maintenance', 'wrench', L('طلبات الصيانة', 'Maintenance')],
      ]],
    ],
    staff: () => [
      [L('العمل الميداني', 'Field work'), [
        ['#/staff', 'layers', L('المهام المُسندة', 'Assigned tasks'), 3],
        ['#/staff/ticket/TCK-1179', 'wrench', L('تفاصيل التذكرة', 'Ticket details')],
      ]],
    ],
    admin: () => [
      [L('المنصّة', 'Platform'), [
        ['#/admin', 'pie', L('نظرة عامة', 'System overview')],
        ['#/admin/users', 'shield', L('المستخدمون والصلاحيات', 'Users & roles'), 1],
      ]],
    ],
  };
  const ROLES = () => [['owner', L('مالك', 'Owner')], ['tenant', L('مستأجر', 'Tenant')], ['staff', L('فني', 'Staff')], ['admin', L('مدير', 'Admin')]];

  A.shell = (content, path) => {
    const me = A.D.me[A.role];
    const groups = NAV[A.role]();
    const navHtml = groups.map(([g, items]) => `<div class="nav-group">${g}</div>` + items.map(([href, ic, label, count]) => {
      const active = path === href.slice(1) || (href.split('/').length > 2 && path.startsWith(href.slice(1)) && href !== '#/' + A.role);
      return `<a class="nav-link ${active ? 'active' : ''}" href="${href}">${A.icon(ic)}<span>${label}</span>${count ? `<span class="count">${count}</span>` : ''}</a>`;
    }).join('')).join('');
    const unread = A.D.notifs.filter((x) => x.unread).length;
    return `
    <div class="app-bg"></div>
    <div class="app">
      <aside class="sidebar">
        ${A.brand()}
        <div class="role-switch" title="${L('تبديل الدور للعرض التجريبي', 'Demo: switch role')}">${ROLES().map(([r, l]) => `<button class="${A.role === r ? 'active' : ''}" data-role="${r}">${l}</button>`).join('')}</div>
        <nav class="nav">${navHtml}
          <div class="nav-group">${L('الحساب', 'Account')}</div>
          <a class="nav-link ${path === '/notifications' ? 'active' : ''}" href="#/notifications">${A.icon('bell')}<span>${L('الإشعارات', 'Notifications')}</span><span class="count">${unread}</span></a>
          <a class="nav-link ${path === '/settings' ? 'active' : ''}" href="#/settings">${A.icon('settings')}<span>${L('الملف والإعدادات', 'Profile & settings')}</span></a>
        </nav>
        ${A.role === 'owner' ? `<div class="plan-card"><div class="row"><span class="eyebrow">${L('باقتك', 'Your plan')}</span><div class="spacer"></div>${A.icon('crown', 'sm')}</div><b>Unlimited</b><p>${L('158 وحدة نشطة · التجديد 12 يناير', '158 active units · renews Jan 12')}</p><div class="progress"><i style="width:72%"></i></div></div>` : ''}
        <a class="nav-link" href="#/login" style="margin-top:8px">${A.icon('logout')}<span>${L('تسجيل الخروج', 'Sign out')}</span></a>
      </aside>
      <div class="main">
        <header class="topbar">
          <button class="icon-btn menu-toggle" id="menuBtn" aria-label="Menu">${A.icon('menu')}</button>
          <div class="search">${A.icon('search', 'sm')}<input class="input" placeholder="${L('ابحث عن عقار، مستأجر، فاتورة…', 'Search properties, tenants, invoices…')}"><kbd>⌘K</kbd></div>
          <div class="spacer"></div>
          <button class="icon-btn" id="langBtn" title="Language" style="font:600 12px var(--font-mono)">${A.lang === 'ar' ? 'EN' : 'ع'}</button>
          <button class="icon-btn" id="themeBtn" title="Theme">${A.icon(A.theme === 'dark' ? 'sun' : 'moon')}</button>
          <div style="position:relative">
            <button class="icon-btn" data-pop="notifPop" aria-label="Notifications">${A.icon('bell')}<span class="dot"></span></button>
            <div class="popover notif-pop" id="notifPop">
              <div class="notif-head"><b>${L('الإشعارات', 'Notifications')}</b><span class="badge gold no-dot" style="margin-inline-start:10px">${unread} ${L('جديدة', 'new')}</span><div class="spacer"></div><button class="btn btn-ghost btn-sm" data-toast="${L('تم تعليم الكل كمقروء', 'All marked as read')}">${L('تعليم الكل كمقروء', 'Mark all read')}</button></div>
              ${A.D.notifs.slice(0, 4).map(notifItem).join('')}
              <a href="#/notifications" class="menu-item" style="justify-content:center;margin:6px;color:var(--accent)">${L('عرض كل الإشعارات', 'View all notifications')} ${A.icon(A.lang === 'ar' ? 'chevL' : 'chevR', 'sm')}</a>
            </div>
          </div>
          <div style="position:relative">
            <div class="user-pill" data-pop="userPop">${A.avatar(A.T(me.name))}<div><b>${A.T(me.name)}</b><span>${A.T(me.role)}</span></div>${A.icon('chevD', 'sm')}</div>
            <div class="popover" id="userPop">
              <div style="padding:12px;display:flex;gap:12px;align-items:center">${A.avatar(A.T(me.name), 'lg')}<div><b>${A.T(me.name)}</b><div class="faint" style="font-size:12px">${me.email}</div></div></div>
              <div class="menu-sep"></div>
              <a class="menu-item" href="#/settings">${A.icon('user')}${L('ملفي الشخصي', 'My profile')}</a>
              <a class="menu-item" href="#/settings">${A.icon('settings')}${L('الإعدادات', 'Settings')}</a>
              <a class="menu-item" href="#/notifications">${A.icon('bell')}${L('الإشعارات', 'Notifications')}</a>
              <div class="menu-sep"></div>
              <a class="menu-item" href="#/login">${A.icon('logout')}${L('تسجيل الخروج', 'Sign out')}</a>
            </div>
          </div>
        </header>
        <main class="page">${content}</main>
      </div>
    </div>`;
  };
  const notifItem = (x) => `<div class="notif-item ${x.unread ? 'unread' : ''}"><span class="n-ico">${A.icon(x.icon)}</span><div><b>${A.T(x.t)}</b><p>${A.T(x.d)}</p><p style="font-size:11px">${A.T(x.time)}</p></div><span class="ndot"></span></div>`;
  A.notifItem = notifItem;

  // delegated shell events
  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-role]'); if (r) { A.setRole(r.dataset.role); return; }
    if (e.target.closest('#langBtn')) A.setLang(A.lang === 'ar' ? 'en' : 'ar');
    if (e.target.closest('#themeBtn')) A.toggleTheme();
    if (e.target.closest('#menuBtn')) { e.stopPropagation(); document.body.classList.toggle('nav-open'); return; }
    if (document.body.classList.contains('nav-open') && !e.target.closest('.sidebar')) document.body.classList.remove('nav-open');
  });
})();
