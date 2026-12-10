/* AMLAKI — Auth (Login, Sign up, Forgot, Reset) + Shared (Profile & Settings, Notifications, 404/500) */
(function () {
  const L = (...a) => A.L(...a);

  const authLayout = (inner, quoteT, quoteP) => `
    <div class="auth">
      <div class="auth-art">
        <canvas id="contour"></canvas>
        ${A.brand()}
        <div class="quote">
          <div class="eyebrow" style="margin-bottom:18px">✦ AMLAKI</div>
          <h2>${quoteT}</h2><p>${quoteP}</p>
          <div class="row" style="margin-top:34px;gap:28px">
            <div><b class="display" style="font-size:34px">12.4k</b><div style="color:#7d786d;font-size:12px">${L('وحدة مُدارة', 'Units managed')}</div></div>
            <div><b class="display" style="font-size:34px">98%</b><div style="color:#7d786d;font-size:12px">${L('دقّة التحصيل', 'Collection accuracy')}</div></div>
            <div class="avatar-stack">${['Layla Haddad', 'Omar Zoubi', 'Sara T', 'Dana B'].map((n) => A.avatar(n)).join('')}</div>
          </div>
        </div>
      </div>
      <div class="auth-form">
        <div class="auth-top"><button class="btn btn-ghost btn-sm" id="aLang">${A.icon('globe', 'sm')} ${A.lang === 'ar' ? 'English' : 'العربية'}</button><button class="btn btn-ghost btn-sm btn-icon" id="aTheme">${A.icon(A.theme === 'dark' ? 'sun' : 'moon', 'sm')}</button></div>
        <div class="auth-card stagger">${inner}</div>
      </div>
    </div>`;
  const authAfter = (root) => {
    A.onCleanup(A.contours(root.querySelector('#contour')));
    root.querySelector('#aLang').onclick = () => A.setLang(A.lang === 'ar' ? 'en' : 'ar');
    root.querySelector('#aTheme').onclick = () => A.toggleTheme();
    root.querySelectorAll('[data-pw]').forEach((b) => (b.onclick = () => { const i = b.closest('.input-wrap').querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; }));
    root.querySelectorAll('form').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const go = f.dataset.go; const msg = f.dataset.msg; if (msg) A.toast(msg); if (go) setTimeout(() => (location.hash = go), msg ? 600 : 0); }));
  };
  const pw = (label, ph, id) => `<div class="field"><label>${label}</label><div class="input-wrap">${A.icon('lock')}<input class="input" type="password" id="${id || ''}" placeholder="${ph}"><button type="button" class="btn btn-ghost btn-sm btn-icon suffix" data-pw>${A.icon('eye', 'sm')}</button></div></div>`;

  /* ---------- Login ---------- */
  A.route('/login', () => authLayout(`
    <div class="eyebrow">${L('مرحباً بعودتك', 'Welcome back')}</div>
    <h1>${L('ادخل إلى <span class="gold-text">أملاكك</span>', 'Sign in to <em class="gold-text">Amlaki</em>')}</h1>
    <p>${L('أدِر محفظتك العقارية من مكان واحد.', 'Manage your whole portfolio from one place.')}</p>
    <form class="col" style="gap:16px" data-go="#/owner">
      ${A.field({ label: L('البريد الإلكتروني', 'Email'), type: 'email', icon: 'mail', ph: 'name@company.com', value: 'motaz@amlaki.jo' })}
      ${pw(L('كلمة المرور', 'Password'), '••••••••')}
      <div class="row"><label class="check"><input type="checkbox" checked> ${L('تذكّرني', 'Remember me')}</label><div class="spacer"></div><a href="#/forgot" style="color:var(--accent);font-size:13px">${L('نسيت كلمة المرور؟', 'Forgot password?')}</a></div>
      <button class="btn btn-primary btn-lg btn-block">${L('تسجيل الدخول', 'Sign in')}</button>
    </form>
    <div class="divider">${L('أو تابع عبر', 'or continue with')}</div>
    <div class="social"><button class="btn btn-secondary">${A.icon('google')} Google</button><button class="btn btn-secondary">${A.icon('apple')} Apple</button></div>
    <div class="col" style="gap:8px"><span class="faint" style="font-size:12px">${L('دخول تجريبي حسب الدور:', 'Demo sign-in by role:')}</span><div class="row" style="flex-wrap:wrap;gap:6px">${[['owner', L('مالك', 'Owner')], ['tenant', L('مستأجر', 'Tenant')], ['staff', L('فني', 'Staff')], ['admin', L('مدير', 'Admin')]].map(([r, l]) => `<button class="chip" data-role="${r}">${l}</button>`).join('')}</div></div>
    <p class="muted" style="text-align:center;margin:0;font-size:13px">${L('ليس لديك حساب؟', 'New to Amlaki?')} <a href="#/signup" style="color:var(--accent);font-weight:600">${L('أنشئ حساباً', 'Create an account')}</a></p>
  `, L('كل مبنى.<br>كل وحدة.<br><em class="gold-text">كل دينار.</em>', 'Every building.<br>Every unit.<br><em class="gold-text">Every dinar.</em>'), L('المنصّة التي تجمع العقود والإيجارات والصيانة في مساحة عمل واحدة هادئة.', 'The platform that unites leases, rent and maintenance in one calm workspace.')), { title: () => L('تسجيل الدخول', 'Sign in'), after: authAfter });

  /* ---------- Sign up ---------- */
  A.route('/signup', () => authLayout(`
    <div class="stepper"><div class="step active"><i>1</i>${L('الحساب', 'Account')}</div><div class="step-line"></div><div class="step"><i>2</i>${L('الباقة', 'Plan')}</div><div class="step-line"></div><div class="step"><i>3</i>${L('التفعيل', 'Verify')}</div></div>
    <h1>${L('ابدأ <span class="gold-text">مجاناً</span>', 'Start <em class="gold-text">free</em>')}</h1>
    <p>${L('14 يوماً مجاناً، دون بطاقة ائتمان.', '14-day trial. No credit card required.')}</p>
    <form class="col" style="gap:16px" data-go="#/owner" data-msg="${L('تم إنشاء الحساب — بانتظار اعتماد المدير', 'Account created — awaiting admin approval')}">
      <div class="role-pick">
        <label><input type="radio" name="r" checked><span class="row" style="gap:8px">${A.icon('crown')}<b>${L('مالك عقارات', 'Property owner')}</b></span><span>${L('أدير مباني ووحدات', 'I manage buildings & units')}</span></label>
        <label><input type="radio" name="r"><span class="row" style="gap:8px">${A.icon('building')}<b>${L('شركة إدارة', 'Management co.')}</b></span><span>${L('أدير لعدّة ملّاك', 'I manage for several owners')}</span></label>
      </div>
      <div class="grid g-2" style="gap:12px">${A.field({ label: L('الاسم الكامل', 'Full name'), icon: 'user', ph: L('معتز الخطيب', 'Motaz Al-Khatib') })}${A.field({ label: L('رقم الهاتف', 'Phone'), icon: 'phone', ph: '+962 7X XXX XXXX' })}</div>
      ${A.field({ label: L('البريد الإلكتروني', 'Work email'), type: 'email', icon: 'mail', ph: 'name@company.com' })}
      ${pw(L('كلمة المرور', 'Password'), L('8 أحرف على الأقل', 'At least 8 characters'), 'supw')}
      <div class="pw-meter" id="meter"><i></i><i></i><i></i><i></i></div>
      <label class="check"><input type="checkbox"> ${L('أوافق على الشروط وسياسة الخصوصية', 'I agree to the Terms and Privacy Policy')}</label>
      <button class="btn btn-primary btn-lg btn-block">${L('إنشاء الحساب', 'Create account')}</button>
    </form>
    <p class="muted" style="text-align:center;margin:0;font-size:13px">${L('لديك حساب؟', 'Already have an account?')} <a href="#/login" style="color:var(--accent);font-weight:600">${L('سجّل الدخول', 'Sign in')}</a></p>
  `, L('ابنِ محفظتك<br><em class="gold-text">بثقة.</em>', 'Build your portfolio<br><em class="gold-text">with confidence.</em>'), L('من عقار واحد إلى مئات الوحدات — الباقة تكبر معك.', 'From one building to hundreds of units — your plan grows with you.')), {
    title: () => L('حساب جديد', 'Sign up'),
    after(root) { authAfter(root); const i = root.querySelector('#supw'); i.addEventListener('input', () => { const v = i.value; const s = [v.length >= 8, /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length; root.querySelectorAll('#meter i').forEach((m, k) => m.classList.toggle('on', k < s)); }); },
  });

  /* ---------- Forgot ---------- */
  A.route('/forgot', () => authLayout(`
    <a href="#/login" class="btn btn-ghost btn-sm" style="justify-self:start">${A.icon(A.lang === 'ar' ? 'chevR' : 'chevL', 'sm')} ${L('رجوع لتسجيل الدخول', 'Back to sign in')}</a>
    <div class="kpi-icon" style="width:58px;height:58px;border-radius:18px;display:grid;place-items:center;background:rgba(207,165,74,.1);border:1px solid var(--border-gold);color:var(--accent)">${A.icon('key', 'lg')}</div>
    <h1>${L('نسيت كلمة المرور؟', 'Forgot password?')}</h1>
    <p>${L('أدخل بريدك وسنرسل لك رمز تحقق من 6 أرقام.', 'Enter your email and we will send a 6-digit code.')}</p>
    <form class="col" style="gap:16px" data-go="#/reset" data-msg="${L('تم إرسال الرمز إلى بريدك', 'Code sent to your inbox')}">
      ${A.field({ label: L('البريد الإلكتروني', 'Email'), type: 'email', icon: 'mail', ph: 'name@company.com' })}
      <button class="btn btn-primary btn-lg btn-block">${L('إرسال الرمز', 'Send code')}</button>
    </form>
  `, L('مفاتيحك<br><em class="gold-text">بأمان.</em>', 'Your keys,<br><em class="gold-text">kept safe.</em>'), L('تشفير bcrypt، جلسات موقّعة، وعزل كامل لبيانات كل مالك.', 'bcrypt hashing, signed sessions and full per-owner data isolation.')), { title: () => L('استعادة كلمة المرور', 'Forgot password'), after: authAfter });

  /* ---------- Reset ---------- */
  A.route('/reset', () => authLayout(`
    <div class="stepper"><div class="step active"><i>${A.icon('check', 'sm')}</i>${L('البريد', 'Email')}</div><div class="step-line"></div><div class="step active"><i>2</i>${L('الرمز', 'Code')}</div><div class="step-line"></div><div class="step"><i>3</i>${L('كلمة جديدة', 'New password')}</div></div>
    <h1>${L('تعيين كلمة <span class="gold-text">جديدة</span>', 'Set a <em class="gold-text">new</em> password')}</h1>
    <p>${L('أدخل الرمز المرسل إلى m•••z@amlaki.jo', 'Enter the code sent to m•••z@amlaki.jo')}</p>
    <form class="col" style="gap:18px" data-go="#/login" data-msg="${L('تم تحديث كلمة المرور', 'Password updated')}">
      <div class="otp">${Array.from({ length: 6 }, (_, i) => `<input class="input" maxlength="1" inputmode="numeric" value="${'482913'[i] || ''}">`).join('')}</div>
      ${pw(L('كلمة المرور الجديدة', 'New password'), '••••••••')}
      ${pw(L('تأكيد كلمة المرور', 'Confirm password'), '••••••••')}
      <button class="btn btn-primary btn-lg btn-block">${L('حفظ والدخول', 'Save & sign in')}</button>
      <span class="faint" style="font-size:12.5px;text-align:center">${L('لم يصلك الرمز؟', "Didn't get it?")} <a href="#/reset" style="color:var(--accent)">${L('إعادة الإرسال بعد 0:42', 'Resend in 0:42')}</a></span>
    </form>
  `, L('بداية<br><em class="gold-text">جديدة.</em>', 'A fresh<br><em class="gold-text">start.</em>'), L('اختر كلمة مرور قوية لا تستخدمها في مكان آخر.', 'Choose a strong password you do not use anywhere else.')), {
    title: () => L('إعادة تعيين', 'Reset password'),
    after(root) { authAfter(root); const ins = [...root.querySelectorAll('.otp input')]; ins.forEach((i, k) => i.addEventListener('input', () => { if (i.value && ins[k + 1]) ins[k + 1].focus(); })); },
  });

  /* ---------- Profile & Settings ---------- */
  A.route('/settings', () => {
    const me = A.D.me[A.role];
    return `${A.pageHead([L('الحساب', 'Account'), L('الإعدادات', 'Settings')], L('الملف والإعدادات', 'Profile & settings'), L('تحكّم بمعلوماتك وأمان حسابك وتفضيلاتك.', 'Control your information, security and preferences.'))}
    <div class="grid" style="grid-template-columns:240px 1fr;align-items:start" id="setGrid">
      <div class="card" style="padding:10px;position:sticky;top:96px"><nav class="settings-nav">
        <a class="active" href="#/settings">${A.icon('user')}${L('الملف الشخصي', 'Profile')}</a><a href="#/settings">${A.icon('lock')}${L('الأمان', 'Security')}</a><a href="#/settings">${A.icon('bell')}${L('الإشعارات', 'Notifications')}</a>${A.role === 'owner' ? `<a href="#/settings">${A.icon('card')}${L('الفوترة والباقة', 'Billing & plan')}</a>` : ''}<a href="#/settings">${A.icon('globe')}${L('اللغة والمظهر', 'Language & theme')}</a>
      </nav></div>
      <div class="col" style="gap:20px">
        <div class="card stagger">
          <div class="row" style="gap:20px;flex-wrap:wrap">${A.avatar(A.T(me.name), 'xl')}<div><h2 class="display" style="margin:0;font-size:34px">${A.T(me.name)}</h2><div class="muted">${A.T(me.role)} · ${me.email}</div><div class="row" style="margin-top:12px"><button class="btn btn-secondary btn-sm">${A.icon('upload', 'sm')}${L('تغيير الصورة', 'Change photo')}</button><button class="btn btn-ghost btn-sm">${L('إزالة', 'Remove')}</button></div></div></div>
          <div class="grid g-2" style="margin-top:24px">${A.field({ label: L('الاسم الكامل', 'Full name'), value: A.T(me.name), icon: 'user' })}${A.field({ label: L('البريد الإلكتروني', 'Email'), value: me.email, icon: 'mail' })}${A.field({ label: L('الهاتف', 'Phone'), value: '+962 79 555 0100', icon: 'phone' })}${A.field({ label: L('المدينة', 'City'), opts: [L('عمّان', 'Amman'), L('إربد', 'Irbid'), L('العقبة', 'Aqaba'), L('الزرقاء', 'Zarqa')] })}</div>
          <div class="row" style="justify-content:flex-end;margin-top:20px"><button class="btn btn-ghost">${L('إلغاء', 'Cancel')}</button><button class="btn btn-primary" data-toast="${L('تم حفظ التغييرات', 'Changes saved')}">${L('حفظ التغييرات', 'Save changes')}</button></div>
        </div>
        <div class="card"><div class="card-head"><div><h3>${L('الأمان', 'Security')}</h3><p>${L('كلمة المرور والمصادقة الثنائية والجلسات', 'Password, two-factor and sessions')}</p></div></div>
          <div class="setting-row"><div><b>${L('كلمة المرور', 'Password')}</b><p>${L('آخر تغيير قبل 3 أشهر', 'Last changed 3 months ago')}</p></div><div class="spacer"></div><button class="btn btn-secondary btn-sm">${L('تغيير', 'Change')}</button></div>
          <div class="setting-row"><div><b>${L('المصادقة الثنائية', 'Two-factor authentication')}</b><p>${L('رمز عبر تطبيق المصادقة', 'Code via authenticator app')}</p></div><div class="spacer"></div><input type="checkbox" class="switch" checked></div>
          <div class="setting-row"><div><b>${L('الجلسات النشطة', 'Active sessions')}</b><p>Chrome · Windows · ${L('عمّان', 'Amman')} — ${L('الآن', 'now')}</p></div><div class="spacer"></div><button class="btn btn-danger btn-sm">${L('إنهاء الجلسات الأخرى', 'Sign out others')}</button></div>
        </div>
        <div class="card"><div class="card-head"><div><h3>${L('تفضيلات الإشعارات', 'Notification preferences')}</h3></div></div>
          ${[[L('دفعات الإيجار', 'Rent payments'), L('عند رفع إيصال أو تأكيد دفعة', 'When a receipt is uploaded or confirmed')], [L('طلبات الصيانة', 'Maintenance tickets'), L('تذاكر جديدة وتغييرات الحالة', 'New tickets and status changes')], [L('انتهاء العقود', 'Lease expiry'), L('قبل 60 و30 يوماً من الانتهاء', '60 and 30 days before expiry')], [L('رسائل SMS', 'SMS messages'), L('للتنبيهات العاجلة فقط', 'Urgent alerts only')]].map(([t, d], i) => `<div class="setting-row"><div><b>${t}</b><p>${d}</p></div><div class="spacer"></div><input type="checkbox" class="switch" ${i < 3 ? 'checked' : ''}></div>`).join('')}
        </div>
        <div class="card"><div class="card-head"><div><h3>${L('اللغة والمظهر', 'Language & theme')}</h3></div></div>
          <div class="setting-row"><div><b>${L('اللغة', 'Language')}</b></div><div class="spacer"></div><div class="tabs"><button class="${A.lang === 'ar' ? 'active' : ''}" onclick="A.setLang('ar')">العربية</button><button class="${A.lang === 'en' ? 'active' : ''}" onclick="A.setLang('en')">English</button></div></div>
          <div class="setting-row"><div><b>${L('المظهر', 'Theme')}</b></div><div class="spacer"></div><div class="tabs"><button class="${A.theme === 'dark' ? 'active' : ''}" onclick="A.theme!=='dark'&&A.toggleTheme()">${L('داكن', 'Dark')}</button><button class="${A.theme === 'light' ? 'active' : ''}" onclick="A.theme!=='light'&&A.toggleTheme()">${L('فاتح', 'Light')}</button></div></div>
        </div>
      </div>
    </div><style>@media(max-width:960px){#setGrid{grid-template-columns:1fr!important}#setGrid>.card:first-child{position:static!important}}</style>`;
  }, { shell: true, title: () => L('الإعدادات', 'Settings') });

  /* ---------- Notifications center ---------- */
  A.route('/notifications', () => {
    const all = [...A.D.notifs, ...A.D.notifs.map((x) => ({ ...x, unread: false }))];
    return `${A.pageHead([L('الحساب', 'Account'), L('الإشعارات', 'Notifications')], L('مركز الإشعارات', 'Notification center'), L('كل ما يحدث في محفظتك، لحظة بلحظة.', 'Everything happening in your portfolio, as it happens.'), `<button class="btn btn-secondary" data-toast="${L('تم تعليم الكل كمقروء', 'All marked as read')}">${A.icon('check')}${L('تعليم الكل كمقروء', 'Mark all read')}</button>`)}
    <div class="row" data-chips style="flex-wrap:wrap"><button class="chip active">${L('الكل', 'All')} <span class="count">${all.length}</span></button><button class="chip">${L('غير مقروء', 'Unread')} <span class="count">3</span></button><button class="chip">${L('الدفعات', 'Payments')}</button><button class="chip">${L('الصيانة', 'Maintenance')}</button><button class="chip">${L('العقود', 'Leases')}</button></div>
    <div class="card flush">
      <div class="nav-group" style="padding:18px 20px 6px">${L('اليوم', 'Today')}</div>${all.slice(0, 3).map(A.notifItem).join('')}
      <div class="nav-group" style="padding:18px 20px 6px">${L('هذا الأسبوع', 'This week')}</div>${all.slice(3).map(A.notifItem).join('')}
    </div>`;
  }, { shell: true, title: () => L('الإشعارات', 'Notifications') });

  /* ---------- Errors ---------- */
  const errorPage = (code, title, text) => `
    <div class="error-page"><canvas id="contour" style="position:absolute;inset:0;width:100%;height:100%;opacity:.7"></canvas>
      <div style="position:relative" class="stagger">
        <div style="display:flex;justify-content:center;margin-bottom:10px">${A.brand()}</div>
        <div class="big gold-text">${code}</div>
        <h2>${title}</h2><p class="muted" style="max-width:440px;margin:0 auto 28px">${text}</p>
        <div class="row" style="justify-content:center"><a class="btn btn-primary btn-lg" href="#/">${A.icon('home')}${L('الصفحة الرئيسية', 'Back home')}</a><a class="btn btn-secondary btn-lg" href="${A.home()}">${L('لوحة التحكم', 'Dashboard')}</a></div>
      </div></div>`;
  A.route('/404', () => errorPage('404', L('هذه الوحدة غير موجودة', 'This unit does not exist'), L('ربما نُقلت الصفحة أو أُزيلت، أو أن الرابط غير صحيح.', 'The page may have moved, been removed, or the link is wrong.')), { title: () => '404', after: (r) => A.onCleanup(A.contours(r.querySelector('#contour'))) });
  A.route('/500', () => errorPage('500', L('حدث خلل غير متوقّع', 'Something went wrong'), L('فريقنا يعمل على الإصلاح. حاول مجدداً بعد لحظات.', 'Our team is on it. Please try again in a moment.')), { title: () => '500', after: (r) => A.onCleanup(A.contours(r.querySelector('#contour'))) });
  A.route('/403', () => errorPage('403', L('لا تملك صلاحية الوصول', 'Access denied'), L('هذه الصفحة خارج نطاق صلاحيات دورك الحالي.', 'This page is outside your current role permissions.')), { title: () => '403', after: (r) => A.onCleanup(A.contours(r.querySelector('#contour'))) });
})();
