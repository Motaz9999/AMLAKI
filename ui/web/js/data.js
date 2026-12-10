/* AMLAKI — demo data (mirrors the 7 domain models in the spec) */
(function () {
  const T = (A.T = (o) => (typeof o === 'object' && o ? o[A.lang] : o));
  const n = (ar, en) => ({ ar, en });

  A.D = {
    me: {
      owner: { name: n('معتز الخطيب', 'Motaz Al-Khatib'), email: 'motaz@amlaki.jo', role: n('مالك عقارات', 'Property owner') },
      tenant: { name: n('ليلى حدّاد', 'Layla Haddad'), email: 'layla.h@mail.com', role: n('مستأجرة · شقة 4B', 'Tenant · Apt 4B') },
      staff: { name: n('سامر النجّار', 'Samer Najjar'), email: 'samer@amlaki.jo', role: n('فني صيانة', 'Maintenance technician') },
      admin: { name: n('رنا العلي', 'Rana Al-Ali'), email: 'rana@amlaki.io', role: n('مدير المنصّة', 'Platform admin') },
    },
    properties: [
      { id: 'p1', name: n('برج السنديان', 'Sindyan Tower'), type: n('سكني', 'Residential'), city: n('عمّان — عبدون', 'Amman — Abdoun'), floors: 12, units: 48, occ: 94, rev: 31200, hue: 36, seed: 3 },
      { id: 'p2', name: n('مجمّع الياسمين', 'Yasmine Residences'), type: n('سكني', 'Residential'), city: n('عمّان — دابوق', 'Amman — Dabouq'), floors: 6, units: 24, occ: 88, rev: 16800, hue: 24, seed: 11 },
      { id: 'p3', name: n('بوليفارد الأعمال', 'Boulevard Offices'), type: n('تجاري', 'Commercial'), city: n('عمّان — العبدلي', 'Amman — Abdali'), floors: 18, units: 36, occ: 79, rev: 42500, hue: 210, seed: 7 },
      { id: 'p4', name: n('دار الكرمة', 'Dar Al-Karma'), type: n('مختلط', 'Mixed'), city: n('إربد', 'Irbid'), floors: 5, units: 15, occ: 100, rev: 7900, hue: 18, seed: 21 },
      { id: 'p5', name: n('إطلالة البحر', 'Gulf Vista'), type: n('سكني', 'Residential'), city: n('العقبة', 'Aqaba'), floors: 9, units: 27, occ: 71, rev: 14300, hue: 200, seed: 31 },
      { id: 'p6', name: n('مخازن الشرق', 'East Logistics'), type: n('تجاري', 'Commercial'), city: n('الزرقاء', 'Zarqa'), floors: 2, units: 8, occ: 62, rev: 5200, hue: 30, seed: 41 },
    ],
    tenants: [
      { id: 't1', name: n('ليلى حدّاد', 'Layla Haddad'), unit: '4B', prop: n('برج السنديان', 'Sindyan Tower'), phone: '+962 79 555 1203', rent: 650, status: 'active', since: '2025-03-01', bal: 0 },
      { id: 't2', name: n('عمر الزعبي', 'Omar Zoubi'), unit: '7A', prop: n('برج السنديان', 'Sindyan Tower'), phone: '+962 78 444 8890', rent: 720, status: 'active', since: '2024-09-15', bal: 720 },
      { id: 't3', name: n('شركة نَسَق للتصميم', 'Nasaq Design Co.'), unit: 'Office 1204', prop: n('بوليفارد الأعمال', 'Boulevard Offices'), phone: '+962 6 590 2211', rent: 2400, status: 'active', since: '2023-01-01', bal: 0 },
      { id: 't4', name: n('هند المصري', 'Hind Masri'), unit: '2C', prop: n('مجمّع الياسمين', 'Yasmine Residences'), phone: '+962 77 210 4567', rent: 540, status: 'expiring', since: '2024-01-10', bal: 0 },
      { id: 't5', name: n('خالد عبيدات', 'Khaled Obeidat'), unit: 'G-03', prop: n('دار الكرمة', 'Dar Al-Karma'), phone: '+962 79 900 3344', rent: 380, status: 'active', since: '2025-06-01', bal: 380 },
      { id: 't6', name: n('ريم السعدي', 'Reem Saadi'), unit: '5D', prop: n('إطلالة البحر', 'Gulf Vista'), phone: '+962 78 120 7788', rent: 610, status: 'expired', since: '2023-05-01', bal: 0 },
      { id: 't7', name: n('يوسف قعوار', 'Yousef Qawar'), unit: '9B', prop: n('برج السنديان', 'Sindyan Tower'), phone: '+962 79 330 6612', rent: 980, status: 'active', since: '2025-11-01', bal: 0 },
    ],
    invoices: [
      { id: 'INV-24091', tenant: n('عمر الزعبي', 'Omar Zoubi'), unit: '7A', due: '2026-12-01', amt: 720, paid: 0, method: '—', status: 'overdue' },
      { id: 'INV-24090', tenant: n('ليلى حدّاد', 'Layla Haddad'), unit: '4B', due: '2026-12-01', amt: 650, paid: 650, method: n('تحويل بنكي', 'Bank transfer'), status: 'paid' },
      { id: 'INV-24089', tenant: n('شركة نَسَق للتصميم', 'Nasaq Design Co.'), unit: '1204', due: '2026-12-01', amt: 2400, paid: 2400, method: n('بطاقة', 'Card'), status: 'paid' },
      { id: 'INV-24088', tenant: n('خالد عبيدات', 'Khaled Obeidat'), unit: 'G-03', due: '2026-12-05', amt: 380, paid: 0, method: n('إيصال مرفوع', 'Receipt uploaded'), status: 'pending' },
      { id: 'INV-24087', tenant: n('هند المصري', 'Hind Masri'), unit: '2C', due: '2026-12-01', amt: 540, paid: 540, method: n('نقداً', 'Cash'), status: 'paid' },
      { id: 'INV-24086', tenant: n('يوسف قعوار', 'Yousef Qawar'), unit: '9B', due: '2026-12-10', amt: 980, paid: 0, method: '—', status: 'pending' },
      { id: 'INV-24062', tenant: n('عمر الزعبي', 'Omar Zoubi'), unit: '7A', due: '2026-11-01', amt: 720, paid: 720, method: n('تحويل بنكي', 'Bank transfer'), status: 'paid' },
    ],
    tickets: [
      { id: 'TCK-1182', title: n('تسرّب مياه أسفل المغسلة', 'Leak under kitchen sink'), cat: 'plumbing', pri: 'urgent', status: 'new', unit: '4B', prop: n('برج السنديان', 'Sindyan Tower'), by: n('ليلى حدّاد', 'Layla Haddad'), date: '2026-12-08', photos: 3, staff: null, cost: 0 },
      { id: 'TCK-1181', title: n('المكيّف لا يبرّد', 'AC not cooling'), cat: 'ac', pri: 'medium', status: 'assigned', unit: '7A', prop: n('برج السنديان', 'Sindyan Tower'), by: n('عمر الزعبي', 'Omar Zoubi'), date: '2026-12-07', photos: 2, staff: n('سامر النجّار', 'Samer Najjar'), cost: 0 },
      { id: 'TCK-1179', title: n('انقطاع كهرباء في الممر', 'Corridor power outage'), cat: 'electrical', pri: 'urgent', status: 'progress', unit: '1204', prop: n('بوليفارد الأعمال', 'Boulevard Offices'), by: n('شركة نَسَق', 'Nasaq Co.'), date: '2026-12-06', photos: 1, staff: n('سامر النجّار', 'Samer Najjar'), cost: 0 },
      { id: 'TCK-1174', title: n('باب الشرفة عالق', 'Balcony door stuck'), cat: 'general', pri: 'low', status: 'progress', unit: '2C', prop: n('مجمّع الياسمين', 'Yasmine Residences'), by: n('هند المصري', 'Hind Masri'), date: '2026-12-03', photos: 2, staff: n('أنس ربابعة', 'Anas Rababah'), cost: 0 },
      { id: 'TCK-1169', title: n('استبدال سخّان المياه', 'Water heater replacement'), cat: 'plumbing', pri: 'medium', status: 'completed', unit: 'G-03', prop: n('دار الكرمة', 'Dar Al-Karma'), by: n('خالد عبيدات', 'Khaled Obeidat'), date: '2026-11-28', photos: 4, staff: n('سامر النجّار', 'Samer Najjar'), cost: 185 },
      { id: 'TCK-1166', title: n('إضاءة المدخل', 'Entrance lighting'), cat: 'electrical', pri: 'low', status: 'completed', unit: '9B', prop: n('برج السنديان', 'Sindyan Tower'), by: n('يوسف قعوار', 'Yousef Qawar'), date: '2026-11-24', photos: 1, staff: n('أنس ربابعة', 'Anas Rababah'), cost: 40 },
      { id: 'TCK-1160', title: n('صوت في الثلاجة', 'Noise from fridge'), cat: 'general', pri: 'low', status: 'cancelled', unit: '4B', prop: n('برج السنديان', 'Sindyan Tower'), by: n('ليلى حدّاد', 'Layla Haddad'), date: '2026-11-20', photos: 0, staff: null, cost: 0 },
    ],
    cats: { plumbing: ['drop', n('سباكة', 'Plumbing')], electrical: ['bolt', n('كهرباء', 'Electrical')], ac: ['fan', n('تكييف', 'AC')], general: ['hammer', n('عام', 'General')] },
    owners: [
      { name: n('معتز الخطيب', 'Motaz Al-Khatib'), co: n('أملاك الخطيب', 'Khatib Estates'), plan: 'Unlimited', props: 6, units: 158, mrr: 149, status: 'active', joined: '2025-02-11' },
      { name: n('سارة الطراونة', 'Sara Tarawneh'), co: n('سكن بلس', 'Sakan Plus'), plan: 'Pro', props: 4, units: 46, mrr: 59, status: 'active', joined: '2025-07-02' },
      { name: n('فادي حجازي', 'Fadi Hijazi'), co: n('حجازي للعقار', 'Hijazi Realty'), plan: 'Basic', props: 1, units: 9, mrr: 19, status: 'review', joined: '2026-12-07' },
      { name: n('نور الكردي', 'Nour Kurdi'), co: n('بيوت نور', 'Nour Homes'), plan: 'Pro', props: 3, units: 31, mrr: 59, status: 'trial', joined: '2026-11-29' },
      { name: n('مازن الشريف', 'Mazen Sharif'), co: n('الشريف القابضة', 'Sharif Holding'), plan: 'Basic', props: 2, units: 10, mrr: 19, status: 'suspended', joined: '2024-10-18' },
      { name: n('دانة بركات', 'Dana Barakat'), co: n('دانة للاستثمار', 'Dana Invest'), plan: 'Unlimited', props: 11, units: 302, mrr: 149, status: 'active', joined: '2024-04-03' },
    ],
    notifs: [
      { icon: 'wrench', t: n('طلب صيانة عاجل جديد', 'New urgent maintenance ticket'), d: n('تسرّب مياه — شقة 4B، برج السنديان', 'Water leak — Apt 4B, Sindyan Tower'), time: n('قبل ٤ دقائق', '4 min ago'), unread: true },
      { icon: 'receipt', t: n('إيصال تحويل بانتظار التأكيد', 'Transfer receipt awaiting confirmation'), d: n('خالد عبيدات · 380 د.أ', 'Khaled Obeidat · JD 380'), time: n('قبل ساعة', '1 h ago'), unread: true },
      { icon: 'alert', t: n('فاتورة متأخرة', 'Invoice overdue'), d: n('INV-24091 · عمر الزعبي · 8 أيام', 'INV-24091 · Omar Zoubi · 8 days'), time: n('قبل ٣ ساعات', '3 h ago'), unread: true },
      { icon: 'file', t: n('عقد ينتهي خلال 30 يوماً', 'Lease expires in 30 days'), d: n('هند المصري · شقة 2C', 'Hind Masri · Apt 2C'), time: n('أمس', 'Yesterday'), unread: false },
      { icon: 'check', t: n('تم إغلاق تذكرة', 'Ticket completed'), d: n('TCK-1169 · استبدال سخّان المياه', 'TCK-1169 · Water heater replacement'), time: n('قبل يومين', '2 days ago'), unread: false },
    ],
    months: { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
    revenue: [98, 102, 104, 101, 108, 112, 115, 113, 119, 122, 125, 128].map((x) => x * 1000),
    expenses: [14, 11, 16, 12, 13, 18, 12, 15, 11, 14, 12, 13].map((x) => x * 1000),
  };
  A.months = (k = 12) => A.D.months[A.lang].slice(12 - k);
})();
