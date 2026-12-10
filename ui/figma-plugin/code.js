/* =====================================================================
   AMLAKI — Figma Design System Builder
   Generates, inside the open Figma file:
     • Variables  (collection "AMLAKI Tokens", modes Dark / Light)
     • Text styles
     • Components with variants (Button, Badge, Input, Nav item, Sidebar,
       Navbar, KPI card, Table row, Avatar, Card…)
     • Every screen of the product, 100% Auto Layout (→ Flexbox/Grid)
   Run: Figma desktop → Plugins → Development → Import plugin from manifest…
   ===================================================================== */

/* ---------------- Tokens ---------------- */
const TOKENS = {
  // semantic name: [dark, light]
  'bg':            ['#07080A', '#F6F3EC'],
  'bg-elev':       ['#0C0D10', '#FBF9F4'],
  'surface':       ['#111216', '#FFFFFF'],
  'surface-2':     ['#16181D', '#F1EDE4'],
  'surface-hover': ['#FFFFFF09', '#14100809'],
  'border':        ['#FFFFFF12', '#1E180A14'],
  'border-strong': ['#FFFFFF21', '#1E180A26'],
  'border-gold':   ['#CFA54A59', '#B88C3566'],
  'text':          ['#F2EFE8', '#16130D'],
  'text-2':        ['#A9A69E', '#5F5A50'],
  'text-3':        ['#6F6C66', '#958F82'],
  'accent':        ['#CFA54A', '#96702A'],
  'on-accent':     ['#120E05', '#120E05'],
  'gold-200':      ['#E8D29A', '#E8D29A'],
  'gold-400':      ['#CFA54A', '#CFA54A'],
  'gold-600':      ['#96702A', '#96702A'],
  'emerald':       ['#3FBF8F', '#1F9C6E'],
  'sapphire':      ['#6C8CFF', '#4363DB'],
  'amber':         ['#E5A53A', '#B9791A'],
  'ruby':          ['#E5605D', '#C93F3C'],
  'violet':        ['#A283FF', '#7A59E0'],
  'neutral':       ['#8B909C', '#6B707C'],
};
const SPACE = { 'space/1': 4, 'space/2': 8, 'space/3': 12, 'space/4': 16, 'space/5': 20, 'space/6': 24, 'space/8': 32, 'space/10': 40, 'space/12': 48, 'space/16': 64 };
const RADIUS = { 'radius/sm': 8, 'radius/md': 12, 'radius/lg': 18, 'radius/xl': 24, 'radius/full': 999 };
const STATUS = {
  'Paid': 'emerald', 'Pending': 'amber', 'Overdue': 'ruby', 'Active': 'emerald', 'Expiring': 'amber', 'Expired': 'neutral', 'Terminated': 'ruby',
  'Occupied': 'emerald', 'Vacant': 'sapphire', 'Maintenance': 'amber', 'New': 'sapphire', 'Assigned': 'violet', 'In progress': 'amber',
  'Completed': 'emerald', 'Cancelled': 'ruby', 'Low': 'neutral', 'Medium': 'gold-400', 'Urgent': 'ruby', 'Trial': 'violet', 'Suspended': 'ruby', 'Awaiting': 'sapphire',
};

/* ---------------- Utils ---------------- */
function hexToRgba(h) {
  h = h.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255, a: h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
}
const VARS = {};
const FVARS = {};
function solid(hex, op) { const c = hexToRgba(hex); return { type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: op != null ? op : c.a }; }
function paint(key, op) {
  if (typeof key === 'object') return key;
  if (key.charAt(0) === '#') return solid(key, op);
  const base = solid(TOKENS[key] ? TOKENS[key][0] : '#FF00FF', op);
  const v = VARS[key];
  if (v && op == null) { try { return figma.variables.setBoundVariableForPaint(base, 'color', v); } catch (e) { return base; } }
  return base;
}
const GOLD = { type: 'GRADIENT_LINEAR', gradientTransform: [[0.7, 0.7, 0], [-0.7, 0.7, 0.5]], gradientStops: [
  { position: 0, color: { r: .953, g: .890, b: .702, a: 1 } }, { position: .38, color: { r: .831, g: .682, b: .361, a: 1 } },
  { position: .7, color: { r: .612, g: .455, b: .173, a: 1 } }, { position: 1, color: { r: .914, g: .827, b: .604, a: 1 } }] };
function glow(hex, op, r) { const c = hexToRgba(hex); return { type: 'LAYER_BLUR', radius: r || 80, visible: true }; }

/* ---------------- Fonts ---------------- */
const FONT_PREFS = {
  display: ['Cormorant Garamond', 'Cormorant', 'Playfair Display', 'Inter'],
  sans: ['Manrope', 'Inter'],
  mono: ['JetBrains Mono', 'Roboto Mono', 'Inter'],
};
const RESOLVED = {};
const STYLE_ALIASES = {
  'Light': ['Light', 'Regular'], 'Regular': ['Regular'], 'Medium': ['Medium', 'Regular'],
  'SemiBold': ['SemiBold', 'Semi Bold', 'Bold'], 'Bold': ['Bold'],
  'Light Italic': ['Light Italic', 'Italic', 'Regular'], 'Italic': ['Italic', 'Regular'], 'Medium Italic': ['Medium Italic', 'Italic', 'Regular'],
};
async function loadFonts() {
  const avail = await figma.listAvailableFontsAsync();
  const set = {}; avail.forEach(function (f) { set[f.fontName.family + '|' + f.fontName.style] = true; });
  for (const role in FONT_PREFS) {
    const fam = FONT_PREFS[role].find(function (f) { return set[f + '|Regular']; }) || 'Inter';
    RESOLVED[role] = { family: fam, styles: {} };
    for (const st in STYLE_ALIASES) {
      const pick = STYLE_ALIASES[st].find(function (s) { return set[fam + '|' + s]; }) || 'Regular';
      RESOLVED[role].styles[st] = pick;
      await figma.loadFontAsync({ family: fam, style: pick });
    }
  }
}
function F(role, style) { const r = RESOLVED[role]; return { family: r.family, style: r.styles[style || 'Regular'] || 'Regular' }; }

/* ---------------- Primitives (Auto Layout) ---------------- */
function al(node, o) {
  o = o || {};
  node.layoutMode = o.dir === 'H' ? 'HORIZONTAL' : 'VERTICAL';
  node.itemSpacing = o.gap || 0;
  if (o.gap && FVARS['gap' + o.gap]) try { node.setBoundVariable('itemSpacing', FVARS['gap' + o.gap]); } catch (e) {}
  let p = o.pad == null ? 0 : o.pad; if (!Array.isArray(p)) p = [p, p, p, p]; else if (p.length === 2) p = [p[0], p[1], p[0], p[1]];
  node.paddingTop = p[0]; node.paddingRight = p[1]; node.paddingBottom = p[2]; node.paddingLeft = p[3];
  node.primaryAxisAlignItems = o.justify || 'MIN';
  node.counterAxisAlignItems = o.align || (o.dir === 'H' ? 'CENTER' : 'MIN');
  node.fills = o.fill ? (Array.isArray(o.fill) ? o.fill : [o.fill === 'gold' ? GOLD : paint(o.fill)]) : [];
  if (o.stroke) { node.strokes = [paint(o.stroke)]; node.strokeWeight = o.sw || 1; node.strokeAlign = 'INSIDE'; }
  if (o.radius != null) { node.cornerRadius = o.radius; const rv = FVARS['r' + o.radius]; if (rv) ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'].forEach(function (k) { try { node.setBoundVariable(k, rv); } catch (e) {} }); }
  if (o.wrap) node.layoutWrap = 'WRAP';
  if (o.w) { node.resize(o.w, o.h || 100); node.layoutSizingHorizontal = 'FIXED'; } else node.layoutSizingHorizontal = 'HUG';
  if (o.h) { if (!o.w) node.resize(100, o.h); node.layoutSizingVertical = 'FIXED'; } else node.layoutSizingVertical = 'HUG';
  if (o.clip != null) node.clipsContent = o.clip; else node.clipsContent = false;
  if (o.effects) node.effects = o.effects;
  if (o.name) node.name = o.name;
  return node;
}
function frame(name, o) { o = o || {}; o.name = name; return al(figma.createFrame(), o); }
const GROW = new Set();
function add(parent, kids) { (Array.isArray(kids) ? kids : [kids]).forEach(function (k) { if (!k) return; parent.appendChild(k); if (GROW.has(k.id) && parent.layoutMode && parent.layoutMode !== 'NONE') k.layoutGrow = 1; }); return parent; }
function fillW(n) { try { n.layoutSizingHorizontal = 'FILL'; } catch (e) { try { if (n.parent && n.parent.layoutSizingHorizontal === 'HUG') { n.parent.layoutSizingHorizontal = 'FIXED'; n.layoutSizingHorizontal = 'FILL'; } } catch (e2) {} } return n; }
function fillH(n) { try { n.layoutSizingVertical = 'FILL'; } catch (e) { try { if (n.parent && n.parent.layoutSizingVertical === 'HUG') { n.parent.layoutSizingVertical = 'FIXED'; n.layoutSizingVertical = 'FILL'; } } catch (e2) {} } return n; }
function grow(n) { if (n.parent && n.parent.layoutMode && n.parent.layoutMode !== 'NONE') n.layoutGrow = 1; else GROW.add(n.id); return n; }
function txt(str, o) {
  o = o || {};
  const t = figma.createText();
  t.fontName = F(o.font || 'sans', o.style || 'Regular');
  t.characters = String(str);
  t.fontSize = o.size || 14;
  t.fills = [o.color === 'gold' ? GOLD : paint(o.color || 'text')];
  if (o.ls != null) t.letterSpacing = { unit: 'PERCENT', value: o.ls };
  if (o.lh) t.lineHeight = { unit: 'PERCENT', value: o.lh };
  if (o.upper) t.textCase = 'UPPER';
  if (o.width) { t.textAutoResize = 'HEIGHT'; t.resize(o.width, t.height); }
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || String(str).slice(0, 30);
  return t;
}
function spacer() { const s = frame('Spacer', { dir: 'H' }); s.resize(1, 1); GROW.add(s.id); return s; }
function rect(w, h, fill, r) { const n = figma.createRectangle(); n.resize(w, h); n.fills = [fill === 'gold' ? GOLD : paint(fill)]; if (r) n.cornerRadius = r; return n; }
function setText(node, name, value) { const t = node.findOne(function (n) { return n.type === 'TEXT' && n.name === name; }); if (t) t.characters = String(value); return node; }

/* simple line icon (stroke vector) */
const ICONS = {
  grid: 'M 4 4 L 11 4 L 11 11 L 4 11 Z M 13 4 L 20 4 L 20 11 L 13 11 Z M 4 13 L 11 13 L 11 20 L 4 20 Z M 13 13 L 20 13 L 20 20 L 13 20 Z',
  building: 'M 4 21 L 4 4 L 15 4 L 15 21 M 15 9 L 20 9 L 20 21 M 3 21 L 21 21 M 8 8 L 11 8 M 8 12 L 11 12 M 8 16 L 11 16',
  door: 'M 5 21 L 5 3 L 19 3 L 19 21 M 3 21 L 21 21 M 15 12 L 15.5 12',
  users: 'M 2 20 L 2 19 C 2 16 4 15 6 15 L 12 15 C 14 15 16 16 16 19 L 16 20 M 9 3 C 6 3 5 5 5 7 C 5 9 6 11 9 11 C 12 11 13 9 13 7 C 13 5 12 3 9 3',
  file: 'M 14 3 L 5 3 L 5 21 L 19 21 L 19 8 Z M 14 3 L 14 8 L 19 8 M 9 13 L 15 13 M 9 17 L 15 17',
  receipt: 'M 5 3 L 5 21 L 8 19 L 10 21 L 12 19 L 14 21 L 16 19 L 19 21 L 19 3 L 16 5 L 14 3 L 12 5 L 10 3 L 8 5 Z M 9 9 L 15 9 M 9 13 L 15 13',
  wrench: 'M 15 6 C 13 4 10 4 9 6 C 8 8 8 10 9 12 L 3 18 L 6 21 L 12 15 C 14 16 16 16 18 15 C 20 13 20 11 18 9 L 16 11 L 14 10 L 13 8 Z',
  chart: 'M 3 3 L 3 21 L 21 21 M 7 15 L 11 11 L 14 14 L 20 8',
  bell: 'M 6 8 C 6 4 9 2 12 2 C 15 2 18 4 18 8 C 18 15 21 17 21 17 L 3 17 C 3 17 6 15 6 8 M 10 21 L 14 21',
  settings: 'M 12 15 C 14 15 15 14 15 12 C 15 10 14 9 12 9 C 10 9 9 10 9 12 C 9 14 10 15 12 15 M 12 2 L 12 5 M 12 19 L 12 22 M 2 12 L 5 12 M 19 12 L 22 12 M 5 5 L 7 7 M 17 17 L 19 19 M 5 19 L 7 17 M 17 7 L 19 5',
  search: 'M 11 19 C 15 19 19 15 19 11 C 19 7 15 3 11 3 C 7 3 3 7 3 11 C 3 15 7 19 11 19 M 21 21 L 16.5 16.5',
  plus: 'M 12 5 L 12 19 M 5 12 L 19 12', check: 'M 5 12.5 L 9.5 17 L 19 7.5', home: 'M 3 10.5 L 12 3 L 21 10.5 L 21 21 L 15 21 L 15 15 L 9 15 L 9 21 L 3 21 Z',
  cash: 'M 2 7 L 22 7 L 22 17 L 2 17 Z M 12 15 C 14 15 15 13.5 15 12 C 15 10.5 14 9 12 9 C 10 9 9 10.5 9 12 C 9 13.5 10 15 12 15',
  alert: 'M 12 3 L 2 20 L 22 20 Z M 12 10 L 12 14 M 12 17 L 12 17.5', shield: 'M 12 3 L 4 6 L 4 12 C 4 17 7.5 20 12 21 C 16.5 20 20 17 20 12 L 20 6 Z',
  pie: 'M 21 12 C 21 17 17 21 12 21 C 7 21 3 17 3 12 C 3 7 7 3 12 3 L 12 12 Z', mail: 'M 3 6 L 21 6 L 21 18 L 3 18 Z M 3 7 L 12 13 L 21 7', lock: 'M 5 11 L 19 11 L 19 21 L 5 21 Z M 8 11 L 8 7 C 8 4.5 10 3 12 3 C 14 3 16 4.5 16 7 L 16 11',
  layers: 'M 12 3 L 2 8 L 12 13 L 22 8 Z M 2 13 L 12 18 L 22 13', crown: 'M 3 7 L 7.5 11 L 12 4 L 16.5 11 L 21 7 L 19 19 L 5 19 Z', user: 'M 20 21 C 20 17 17 14 14 14 L 10 14 C 7 14 4 17 4 21 M 12 11 C 14 11 16 9 16 7 C 16 5 14 3 12 3 C 10 3 8 5 8 7 C 8 9 10 11 12 11',
  logout: 'M 9 21 L 4 21 L 4 3 L 9 3 M 16 17 L 21 12 L 16 7 M 21 12 L 9 12', arrow: 'M 5 12 L 19 12 M 13 6 L 19 12 L 13 18', download: 'M 12 3 L 12 15 M 7 10 L 12 15 L 17 10 M 5 21 L 19 21',
  upload: 'M 12 21 L 12 9 M 7 14 L 12 9 L 17 14 M 5 3 L 19 3', image: 'M 3 5 L 21 5 L 21 19 L 3 19 Z M 3 16 L 8 11 L 12 15 L 15 12 L 21 18', clock: 'M 12 21 C 17 21 21 17 21 12 C 21 7 17 3 12 3 C 7 3 3 7 3 12 C 3 17 7 21 12 21 M 12 7 L 12 12 L 15 14',
  pin: 'M 12 21 C 12 21 5 15 5 9.5 C 5 5.5 8 3 12 3 C 16 3 19 5.5 19 9.5 C 19 15 12 21 12 21', filter: 'M 3 5 L 21 5 L 14 13.5 L 14 20 L 10 18 L 10 13.5 Z', dots: 'M 5 12 L 5.5 12 M 12 12 L 12.5 12 M 19 12 L 19.5 12',
  sun: 'M 12 17 C 15 17 17 15 17 12 C 17 9 15 7 12 7 C 9 7 7 9 7 12 C 7 15 9 17 12 17 M 12 1 L 12 3 M 12 21 L 12 23 M 1 12 L 3 12 M 21 12 L 23 12', key: 'M 15 7 C 17 7 19 9 19 11 C 19 13 17 15 15 15 C 13 15 11.5 13.5 11.5 13 L 4 20.5 L 4 17 L 7 17 L 7 14 L 10 14 L 11.5 12.5 C 11 10 12.5 7 15 7',
};
function icon(name, size, color) {
  const v = figma.createVector();
  v.vectorPaths = [{ windingRule: 'NONE', data: ICONS[name] || ICONS.dots }];
  v.strokes = [paint(color || 'text-2')]; v.strokeWeight = 1.6; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND'; v.fills = [];
  const box = frame('Icon/' + name, { dir: 'H', w: size || 20, h: size || 20, justify: 'CENTER', align: 'CENTER' });
  v.rescale((size || 20) / 24); box.layoutMode = 'NONE'; box.appendChild(v); v.x = 0; v.y = 0;
  return box;
}

/* ---------------- Variables + styles ---------------- */
async function buildVariables() {
  const col = figma.variables.createVariableCollection('AMLAKI Tokens');
  const dark = col.modes[0].modeId; col.renameMode(dark, 'Dark');
  const light = col.addMode('Light');
  for (const k in TOKENS) {
    const v = figma.variables.createVariable('color/' + k, col, 'COLOR');
    v.setValueForMode(dark, hexToRgba(TOKENS[k][0])); v.setValueForMode(light, hexToRgba(TOKENS[k][1]));
    v.scopes = ['ALL_SCOPES']; VARS[k] = v;
  }
  for (const k in SPACE) { const v = figma.variables.createVariable(k, col, 'FLOAT'); v.setValueForMode(dark, SPACE[k]); v.setValueForMode(light, SPACE[k]); v.scopes = ['GAP', 'WIDTH_HEIGHT']; FVARS['gap' + SPACE[k]] = v; }
  for (const k in RADIUS) { const v = figma.variables.createVariable(k, col, 'FLOAT'); v.setValueForMode(dark, RADIUS[k]); v.setValueForMode(light, RADIUS[k]); v.scopes = ['CORNER_RADIUS']; FVARS['r' + RADIUS[k]] = v; }
  return { col: col, dark: dark, light: light };
}
function buildTextStyles() {
  const list = [
    ['Display/XL', 'display', 'Light', 120, -3, 90], ['Display/L', 'display', 'Light', 72, -2, 95], ['Display/M', 'display', 'Medium', 46, -1.5, 105],
    ['Heading/H2', 'display', 'Medium', 32, -1, 110], ['Heading/H3', 'sans', 'SemiBold', 16, 0, 140], ['Body/M', 'sans', 'Regular', 14, 0, 155],
    ['Body/S', 'sans', 'Regular', 13, 0, 150], ['Caption', 'sans', 'Medium', 12, 0, 140], ['Eyebrow', 'sans', 'SemiBold', 11, 22, 130], ['Mono', 'mono', 'Regular', 12, 0, 140],
  ];
  list.forEach(function (s) { const st = figma.createTextStyle(); st.name = s[0]; st.fontName = F(s[1], s[2]); st.fontSize = s[3]; st.letterSpacing = { unit: 'PERCENT', value: s[4] }; st.lineHeight = { unit: 'PERCENT', value: s[5] }; });
}

/* ---------------- Components ---------------- */
const C = {}; // component sets / components
function comp(name, o) { o = o || {}; o.name = name; return al(figma.createComponent(), o); }

function buildButtons(page) {
  const types = ['Primary', 'Secondary', 'Outline', 'Ghost', 'Danger'], sizes = { sm: [34, 14, 13], md: [42, 20, 14], lg: [54, 32, 16] };
  const nodes = [];
  types.forEach(function (t) {
    for (const s in sizes) {
      const z = sizes[s];
      const fill = t === 'Primary' ? 'gold' : t === 'Secondary' ? 'surface-2' : t === 'Danger' ? '#E5605D1F' : null;
      const c = comp('Type=' + t + ', Size=' + s, { dir: 'H', gap: 8, pad: [0, z[1]], h: z[0], radius: 999, fill: fill, justify: 'CENTER', align: 'CENTER',
        stroke: t === 'Secondary' ? 'border-strong' : t === 'Outline' ? 'border-gold' : t === 'Danger' ? '#E5605D4D' : null,
        effects: t === 'Primary' ? [{ type: 'DROP_SHADOW', color: { r: .81, g: .65, b: .29, a: .45 }, offset: { x: 0, y: 8 }, radius: 30, spread: -10, visible: true, blendMode: 'NORMAL' }] : [] });
      const col = t === 'Primary' ? 'on-accent' : t === 'Outline' ? 'accent' : t === 'Danger' ? 'ruby' : t === 'Ghost' ? 'text-2' : 'text';
      add(c, txt('Button', { style: 'SemiBold', size: z[2], color: col, name: 'Label' }));
      nodes.push(c);
    }
  });
  nodes.forEach(function (n) { page.appendChild(n); });
  C.button = figma.combineAsVariants(nodes, page); C.button.name = 'Button';
  al(C.button, { dir: 'H', gap: 16, pad: 32, wrap: true, w: 760, fill: 'bg', radius: 24, stroke: 'border', name: 'Button' });
  C.button.layoutSizingVertical = 'HUG';
}
function btn(label, type, size) { const i = C.button.defaultVariant.createInstance(); i.setProperties({ Type: type || 'Primary', Size: size || 'md' }); setText(i, 'Label', label); return i; }

function buildBadges(page) {
  const nodes = Object.keys(STATUS).map(function (s) {
    const tone = STATUS[s], hex = TOKENS[tone][0];
    const c = comp('Status=' + s, { dir: 'H', gap: 6, pad: [0, 10], h: 24, radius: 999, fill: hex + '22', stroke: hex + '47', align: 'CENTER' });
    const dot = figma.createEllipse(); dot.resize(6, 6); dot.fills = [paint(tone)]; dot.name = 'Dot';
    add(c, [dot, txt(s, { style: 'SemiBold', size: 11.5, color: tone, name: 'Label' })]);
    return c;
  });
  nodes.forEach(function (n) { page.appendChild(n); });
  C.badge = figma.combineAsVariants(nodes, page); C.badge.name = 'Badge';
  al(C.badge, { dir: 'H', gap: 10, pad: 32, wrap: true, w: 760, fill: 'bg', radius: 24, stroke: 'border', name: 'Badge' }); C.badge.layoutSizingVertical = 'HUG';
}
function badge(s) { const i = C.badge.defaultVariant.createInstance(); i.setProperties({ Status: s }); return i; }

function buildInputs(page) {
  const nodes = ['Default', 'Focus', 'Error'].map(function (s) {
    const c = comp('State=' + s, { gap: 7, w: 320 });
    const box = frame('Field', { dir: 'H', gap: 10, pad: [0, 14], h: 46, radius: 12, fill: s === 'Focus' ? 'surface' : 'surface-2', stroke: s === 'Focus' ? 'gold-400' : s === 'Error' ? 'ruby' : 'border' });
    if (s === 'Focus') box.effects = [{ type: 'DROP_SHADOW', color: { r: .81, g: .65, b: .29, a: .18 }, offset: { x: 0, y: 0 }, radius: 0, spread: 4, visible: true, blendMode: 'NORMAL' }];
    add(box, [icon('mail', 18, 'text-3'), txt(s === 'Default' ? 'name@company.com' : s === 'Focus' ? 'motaz@amlaki.jo' : 'abc@', { color: s === 'Default' ? 'text-3' : 'text', name: 'Value' })]);
    add(c, [txt('Label', { size: 13, style: 'Medium', color: 'text-2', name: 'Label' }), box]); fillW(box);
    if (s === 'Error') add(c, txt('Enter a valid email', { size: 12, color: 'ruby', name: 'Helper' }));
    return c;
  });
  nodes.forEach(function (n) { page.appendChild(n); });
  C.input = figma.combineAsVariants(nodes, page); C.input.name = 'Input';
  al(C.input, { dir: 'H', gap: 24, pad: 32, fill: 'bg', radius: 24, stroke: 'border', align: 'MIN', name: 'Input' });
}
function input(label, value, w) { const i = C.input.defaultVariant.createInstance(); setText(i, 'Label', label); setText(i, 'Value', value); if (w === 'fill') {} return i; }

function buildAvatar(page) {
  C.avatar = comp('Avatar', { dir: 'H', w: 36, h: 36, radius: 999, fill: 'gold', justify: 'CENTER', align: 'CENTER' });
  add(C.avatar, txt('MK', { style: 'SemiBold', size: 13, color: 'on-accent', name: 'Initials' })); page.appendChild(C.avatar);
}
function avatar(ini, size) { const a = C.avatar.createInstance(); setText(a, 'Initials', ini); if (size) { a.resize(size, size); } return a; }

function buildNavItem(page) {
  const nodes = ['Default', 'Active'].map(function (s) {
    const c = comp('State=' + s, { dir: 'H', gap: 12, pad: [0, 12], h: 42, w: 240, radius: 12, fill: s === 'Active' ? '#CFA54A1F' : null });
    add(c, [icon('grid', 18, s === 'Active' ? 'accent' : 'text-2'), txt('Nav item', { style: 'Medium', color: s === 'Active' ? 'text' : 'text-2', name: 'Label' })]);
    const sp = spacer(); add(c, sp);
    const cnt = frame('Count', { dir: 'H', pad: [2, 7], radius: 999, fill: '#CFA54A24' }); add(cnt, txt('3', { size: 11, style: 'SemiBold', color: 'accent', name: 'Count' })); add(c, cnt);
    return c;
  });
  nodes.forEach(function (n) { page.appendChild(n); });
  C.nav = figma.combineAsVariants(nodes, page); C.nav.name = 'Nav item';
  al(C.nav, { gap: 8, pad: 24, fill: 'bg-elev', radius: 24, stroke: 'border', name: 'Nav item' });
}

const NAVS = {
  Owner: [['OVERVIEW', [['grid', 'Dashboard']]], ['PORTFOLIO', [['building', 'Properties'], ['door', 'Units'], ['users', 'Tenants'], ['file', 'Leases', '2']]], ['OPERATIONS', [['receipt', 'Invoices & payments', '3'], ['wrench', 'Maintenance', '4'], ['chart', 'Expenses & reports']]]],
  Tenant: [['MY PORTAL', [['home', 'Home'], ['file', 'My lease'], ['receipt', 'Invoices & payments', '1'], ['wrench', 'Maintenance']]]],
  Staff: [['FIELD WORK', [['layers', 'Assigned tasks', '3'], ['wrench', 'Ticket details']]]],
  Admin: [['PLATFORM', [['pie', 'System overview'], ['shield', 'Users & roles', '1']]]],
};
function brand(size) {
  const b = frame('Brand', { dir: 'H', gap: 12 });
  const mark = frame('Mark', { dir: 'H', w: size || 36, h: size || 36, radius: 10, stroke: 'gold-400', sw: 1.6, justify: 'CENTER', align: 'CENTER' });
  add(mark, icon('home', (size || 36) * .6, 'gold-400'));
  const name = frame('Wordmark', { gap: 2 });
  add(name, [txt('AMLAKI', { font: 'display', style: 'Medium', size: size ? size * .6 : 24, ls: 14 }), size ? null : txt('PROPERTY OS', { size: 9, ls: 28, color: 'text-3', style: 'Medium' })]);
  return add(b, [mark, name]);
}
function navItem(ic, label, count, active) {
  const i = C.nav.defaultVariant.createInstance(); i.setProperties({ State: active ? 'Active' : 'Default' });
  setText(i, 'Label', label); i.name = 'Nav/' + label;
  const old = i.findOne(function (n) { return n.name.indexOf('Icon/') === 0; });
  const cnt = i.findOne(function (n) { return n.name === 'Count' && n.type === 'FRAME'; });
  if (cnt) { if (count) setText(cnt, 'Count', count); else cnt.visible = false; }
  if (old) { try { const v = old.findOne(function (n) { return n.type === 'VECTOR'; }); if (v) v.vectorPaths = [{ windingRule: 'NONE', data: ICONS[ic] }]; } catch (e) {} }
  return i;
}
function buildSidebars(page) {
  const nodes = Object.keys(NAVS).map(function (role) {
    const c = comp('Role=' + role, { gap: 4, pad: [20, 16], w: 272, h: 900, fill: 'bg-elev', stroke: 'border' });
    add(c, brand());
    const sw = frame('Role switch', { dir: 'H', gap: 2, pad: 3, radius: 12, fill: 'surface-2', stroke: 'border' });
    ['Owner', 'Tenant', 'Staff', 'Admin'].forEach(function (r) { const b = frame(r, { dir: 'H', pad: [7, 0], radius: 9, justify: 'CENTER', fill: r === role ? 'surface' : null, stroke: r === role ? 'border-gold' : null }); add(b, txt(r, { size: 11, style: 'SemiBold', color: r === role ? 'accent' : 'text-3' })); add(sw, b); grow(b); });
    add(c, sw); fillW(sw);
    NAVS[role].forEach(function (g) { add(c, txt(g[0], { size: 10.5, ls: 20, style: 'SemiBold', color: 'text-3', name: 'Group' })); g[1].forEach(function (it) { const n = navItem(it[0], it[1], it[2], false); add(c, n); fillW(n); }); });
    add(c, txt('ACCOUNT', { size: 10.5, ls: 20, style: 'SemiBold', color: 'text-3' }));
    [['bell', 'Notifications', '3'], ['settings', 'Profile & settings']].forEach(function (it) { const n = navItem(it[0], it[1], it[2]); add(c, n); fillW(n); });
    add(c, grow(spacer()));
    if (role === 'Owner') {
      const plan = frame('Plan card', { gap: 6, pad: 16, radius: 18, fill: 'surface-2', stroke: 'border-gold' });
      add(plan, [txt('YOUR PLAN', { size: 10.5, ls: 20, style: 'SemiBold', color: 'accent' }), txt('Unlimited', { font: 'display', style: 'Medium', size: 22 }), txt('158 active units · renews Jan 12', { size: 12, color: 'text-2' })]);
      const bar = frame('Progress', { dir: 'H', h: 6, radius: 999, fill: 'surface' }); add(bar, rect(150, 6, 'gold', 99)); add(plan, bar); fillW(bar);
      add(c, plan); fillW(plan);
    }
    const lo = navItem('logout', 'Sign out'); add(c, lo); fillW(lo);
    // fix group label spacing
    c.children.forEach(function (n) { if (n.type === 'TEXT' && n.name === 'Group') { n.name = 'Group label'; } });
    return c;
  });
  nodes.forEach(function (n) { page.appendChild(n); });
  C.sidebar = figma.combineAsVariants(nodes, page); C.sidebar.name = 'Sidebar';
  al(C.sidebar, { dir: 'H', gap: 32, pad: 32, fill: 'bg', radius: 24, stroke: 'border', align: 'MIN', name: 'Sidebar' });
}
function sidebar(role, active) {
  const s = C.sidebar.defaultVariant.createInstance(); s.setProperties({ Role: role });
  if (active) { const n = s.findOne(function (x) { return x.type === 'INSTANCE' && x.name === 'Nav/' + active; }); if (n) n.setProperties({ State: 'Active' }); }
  return s;
}

function buildNavbar(page) {
  const c = comp('Navbar', { dir: 'H', gap: 12, pad: [0, 32], w: 1168, h: 72, fill: 'bg', stroke: 'border' });
  c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0; c.strokeBottomWeight = 1;
  const search = frame('Search', { dir: 'H', gap: 10, pad: [0, 16], w: 420, h: 42, radius: 999, fill: 'surface-2', stroke: 'border' });
  add(search, [icon('search', 16, 'text-3'), grow(txt('Search properties, tenants, invoices…', { color: 'text-3', size: 13 })), txt('⌘K', { font: 'mono', size: 11, color: 'text-3' })]);
  const ib = function (ic, dot) { const b = frame('Icon button', { dir: 'H', w: 42, h: 42, radius: 999, fill: 'surface-2', stroke: 'border', justify: 'CENTER', align: 'CENTER' }); add(b, icon(ic, 18, 'text-2')); return b; };
  const pill = frame('User pill', { dir: 'H', gap: 10, pad: [4, 14, 4, 4], radius: 999, fill: 'surface-2', stroke: 'border' });
  const who = frame('Who', { gap: 0 }); add(who, [txt('Motaz Al-Khatib', { size: 13, style: 'SemiBold', name: 'User name' }), txt('Property owner', { size: 11, color: 'text-3', name: 'User role' })]);
  add(pill, [avatar('MK'), who]);
  add(c, [search, spacer(), ib('sun'), ib('bell'), pill]);
  page.appendChild(c); C.navbar = c;
}
function navbar(name, roleLabel, ini) { const n = C.navbar.createInstance(); setText(n, 'User name', name); setText(n, 'User role', roleLabel); const a = n.findOne(function (x) { return x.name === 'Avatar'; }); if (a) setText(a, 'Initials', ini); return n; }

function buildKpi(page) {
  const c = comp('KPI card', { gap: 16, pad: 24, w: 270, radius: 24, fill: 'surface', stroke: 'border', clip: true });
  const top = frame('Top', { dir: 'H' }); const ic = frame('Icon tile', { dir: 'H', w: 40, h: 40, radius: 12, fill: '#CFA54A1A', stroke: '#CFA54A30', justify: 'CENTER', align: 'CENTER' }); add(ic, icon('cash', 18, 'accent'));
  add(top, [txt('KPI label', { size: 13, color: 'text-2', name: 'Label' }), spacer(), ic]); add(c, top); fillW(top);
  const val = frame('Value', { dir: 'H', gap: 4, align: 'MAX' }); add(val, [txt('128.4', { font: 'display', style: 'Medium', size: 40, name: 'Value' }), txt('k JD', { size: 14, color: 'text-3', name: 'Unit' })]); add(c, val);
  add(c, txt('↑ +8.2%  vs last month', { size: 12, style: 'SemiBold', color: 'emerald', name: 'Delta' }));
  page.appendChild(c); C.kpi = c;
}
function kpi(label, value, unit, delta, down) { const k = C.kpi.createInstance(); setText(k, 'Label', label); setText(k, 'Value', value); setText(k, 'Unit', unit || ''); if (delta) { setText(k, 'Delta', (down ? '↓ ' : '↑ ') + delta + '  vs last month'); const d = k.findOne(function (n) { return n.name === 'Delta'; }); if (down) d.fills = [paint('ruby')]; } else k.findOne(function (n) { return n.name === 'Delta'; }).visible = false; return k; }

function buildTableRow(page) {
  const c = comp('Table row', { dir: 'H', gap: 0, pad: [0, 20], w: 900, h: 60, stroke: 'border' });
  c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0; c.strokeBottomWeight = 1;
  page.appendChild(c); C.row = c;
}
function card(title, sub, o) {
  o = o || {};
  const c = frame(o.name || ('Card/' + title), { gap: o.gap != null ? o.gap : 16, pad: o.flush ? 0 : 24, radius: 24, fill: 'surface', stroke: o.gold ? 'border-gold' : 'border', clip: true });
  if (title) {
    const h = frame('Card head', { dir: 'H', gap: 12, pad: o.flush ? [24, 24, 8, 24] : 0 });
    const t = frame('Titles', { gap: 2 }); add(t, txt(title, { size: 16, style: 'SemiBold' })); if (sub) add(t, txt(sub, { size: 13, color: 'text-3' }));
    add(h, [t, spacer()]); if (o.action) add(h, o.action);
    add(c, h); fillW(h);
  }
  return c;
}
function table(cols, rows, widths) {
  const t = frame('Table', { gap: 0 });
  const head = frame('Thead', { dir: 'H', pad: [12, 20], fill: 'surface-hover', stroke: 'border' }); head.strokeTopWeight = 1; head.strokeLeftWeight = 0; head.strokeRightWeight = 0; head.strokeBottomWeight = 1;
  cols.forEach(function (cname, i) { const cell = frame('Th', { dir: 'H', w: widths[i] }); add(cell, txt(cname, { size: 11, ls: 8, upper: true, style: 'Medium', color: 'text-3' })); add(head, cell); if (!widths[i]) grow(cell); });
  add(t, head); fillW(head);
  rows.forEach(function (r) {
    const fr = frame('Row', { dir: 'H', pad: [0, 20], h: 62, stroke: 'border' }); fr.strokeTopWeight = 0; fr.strokeLeftWeight = 0; fr.strokeRightWeight = 0; fr.strokeBottomWeight = 1;
    r.forEach(function (v, i) {
      const cell = frame('Td', { dir: 'H', gap: 10, w: widths[i] });
      if (typeof v === 'string') add(cell, txt(v, { size: 13, color: i === 0 ? 'text' : 'text-2' }));
      else if (Array.isArray(v)) { // [initials, title, sub]
        const s = frame('Stack', { gap: 1 }); add(s, txt(v[1], { size: 13, style: 'SemiBold' })); if (v[2]) add(s, txt(v[2], { size: 12, color: 'text-3' }));
        add(cell, [avatar(v[0], 34), s]);
      } else add(cell, v);
      add(fr, cell); if (!widths[i]) grow(cell);
    });
    add(t, fr); fillW(fr);
  });
  return t;
}

/* chart vectors */
function areaChart(w, h, series) {
  const f = frame('Chart', { dir: 'H', w: w, h: h }); f.layoutMode = 'NONE';
  for (let i = 0; i <= 4; i++) { const l = rect(w, 1, 'border'); l.y = (h - 20) * i / 4; f.appendChild(l); }
  series.forEach(function (s) {
    const max = 140000; const pts = s.data.map(function (v, i) { return [i * (w / (s.data.length - 1)), (h - 20) * (1 - v / max)]; });
    let d = 'M ' + pts[0][0] + ' ' + pts[0][1]; for (let i = 1; i < pts.length; i++) { const cx = (pts[i - 1][0] + pts[i][0]) / 2; d += ' C ' + cx + ' ' + pts[i - 1][1] + ' ' + cx + ' ' + pts[i][1] + ' ' + pts[i][0] + ' ' + pts[i][1]; }
    const area = figma.createVector(); area.vectorPaths = [{ windingRule: 'NONZERO', data: d + ' L ' + w + ' ' + (h - 20) + ' L 0 ' + (h - 20) + ' Z' }];
    const c = hexToRgba(s.color); area.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: c.r, g: c.g, b: c.b, a: s.fill || .25 } }, { position: 1, color: { r: c.r, g: c.g, b: c.b, a: 0 } }] }]; area.strokes = [];
    const line = figma.createVector(); line.vectorPaths = [{ windingRule: 'NONE', data: d }]; line.strokes = [solid(s.color)]; line.strokeWeight = 2.2; line.fills = [];
    f.appendChild(area); f.appendChild(line); area.x = 0; area.y = 0; line.x = 0; line.y = 0;
    const minY = Math.min.apply(null, pts.map(function (p) { return p[1]; })); area.y = minY; line.y = minY;
  });
  return f;
}
function donut(pct, label) {
  const f = frame('Donut', { dir: 'H', w: 180, h: 180 }); f.layoutMode = 'NONE';
  const bg = figma.createEllipse(); bg.resize(180, 180); bg.fills = [paint('surface-2')]; bg.arcData = { startingAngle: 0, endingAngle: Math.PI * 2, innerRadius: .82 }; f.appendChild(bg);
  const fg = figma.createEllipse(); fg.resize(180, 180); fg.fills = [GOLD]; fg.arcData = { startingAngle: -Math.PI / 2, endingAngle: -Math.PI / 2 + Math.PI * 2 * pct, innerRadius: .82 }; f.appendChild(fg);
  const t = txt(Math.round(pct * 100) + '%', { font: 'display', style: 'Medium', size: 38 }); f.appendChild(t); t.x = 90 - t.width / 2; t.y = 62;
  const s = txt(label, { size: 12, color: 'text-3' }); f.appendChild(s); s.x = 90 - s.width / 2; s.y = 110;
  return f;
}
function progress(p, w) { const b = frame('Progress', { dir: 'H', h: 6, radius: 999, fill: 'surface-2', w: w || 200, clip: true }); add(b, rect(Math.max(4, (w || 200) * p), 6, 'gold', 99)); return b; }
function propArt(w, h, hue) {
  const f = frame('Property art', { dir: 'H', w: w, h: h, clip: true }); f.layoutMode = 'NONE';
  f.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: .09, g: .08, b: .06, a: 1 } }, { position: .7, color: hue }, { position: 1, color: { r: hue.r * 1.4, g: hue.g * 1.3, b: hue.b * 1.2, a: 1 } }] }];
  const sun = figma.createEllipse(); sun.resize(52, 52); sun.fills = [solid('#F3E3B3', .5)]; f.appendChild(sun); sun.x = w * .62; sun.y = 40;
  const ws = [60, 46, 70, 52, 40]; let x = 18;
  ws.forEach(function (tw, i) { const th = 70 + ((i * 53) % 90); const r = rect(tw, th, '#121110'); r.strokes = [solid('#E8D29A', .25)]; f.appendChild(r); r.x = x; r.y = h - th; x += tw + 14;
    for (let yy = h - th + 10; yy < h - 8; yy += 12) for (let xx = r.x + 6; xx < r.x + tw - 6; xx += 10) if ((xx * 7 + yy * 3) % 5 > 1) { const win = rect(4, 5, '#F3E3B3'); win.opacity = .35 + ((xx + yy) % 4) * .12; f.appendChild(win); win.x = xx; win.y = yy; } });
  return f;
}

/* ---------------- Screens ---------------- */
const W = 1440;
function shell(role, active, title, crumbs, sub, actions, body) {
  const users = { Owner: ['Motaz Al-Khatib', 'Property owner', 'MK'], Tenant: ['Layla Haddad', 'Tenant · Apt 4B', 'LH'], Staff: ['Samer Najjar', 'Technician', 'SN'], Admin: ['Rana Al-Ali', 'Platform admin', 'RA'] };
  const s = frame(role + ' / ' + title, { dir: 'H', gap: 0, w: W, fill: 'bg', align: 'MIN' });
  const sb = sidebar(role, active); add(s, sb); fillH(sb);
  const main = frame('Main', { gap: 0 }); add(s, main); grow(main);
  const nb = navbar(users[role][0], users[role][1], users[role][2]); add(main, nb); fillW(nb);
  const page = frame('Page', { gap: 24, pad: 32 }); add(main, page); fillW(page);
  const head = frame('Page head', { dir: 'H', gap: 16, align: 'MAX' });
  const tt = frame('Titles', { gap: 6 }); add(tt, [txt(crumbs, { size: 12.5, color: 'text-3' }), txt(title, { font: 'display', style: 'Medium', size: 46, ls: -1.5 })]); if (sub) add(tt, txt(sub, { color: 'text-2' }));
  add(head, [tt, spacer()]); (actions || []).forEach(function (a) { add(head, a); });
  add(page, head); fillW(head);
  (body || []).forEach(function (b) { add(page, b); fillW(b); });
  return s;
}
function row(gap, kids, name) { const r = frame(name || 'Row', { dir: 'H', gap: gap == null ? 20 : gap, align: 'MIN' }); kids.forEach(function (k) { add(r, k); grow(k); }); return r; }
function rowRatio(kids, ratios) { const r = frame('Row', { dir: 'H', gap: 20, align: 'MIN' }); kids.forEach(function (k, i) { add(r, k); k.layoutGrow = ratios[i]; }); return r; }

function S_ownerDashboard() {
  const welcome = frame('Welcome hero', { gap: 8, pad: 32, radius: 24, stroke: 'border-gold', fill: [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0.8, 0.6, 0], [-0.6, 0.8, 0.3]], gradientStops: [{ position: 0, color: { r: .09, g: .094, b: .114, a: 1 } }, { position: .7, color: { r: .03, g: .03, b: .04, a: 1 } }, { position: 1, color: { r: .28, g: .21, b: .09, a: 1 } }] }] });
  add(welcome, [txt('TUESDAY, 9 DECEMBER', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('Good evening, Motaz', { font: 'display', style: 'Medium', size: 40, color: '#F2EFE8' }), txt('You have 4 open maintenance tickets, 1 overdue invoice and 1 lease expiring within 30 days.', { color: '#B6B1A5', width: 560 })]);
  const acts = frame('Actions', { dir: 'H', gap: 12 }); add(acts, [btn('+  Add property'), btn('New lease', 'Secondary')]); acts.paddingTop = 14; add(welcome, acts);
  const kpis = row(20, [kpi('December revenue', '128.4', 'k JD', '+8.2%'), kpi('Occupancy', '87', '%', '+2.1%'), kpi('Overdue balance', '1,100', 'JD', '-12%', true), kpi('Open tickets', '4', 'tickets', '-2')], 'KPI row');
  const ch = card('Revenue vs expenses', 'Last 12 months'); add(ch, areaChart(640, 240, [{ data: [98, 102, 104, 101, 108, 112, 115, 113, 119, 122, 125, 128].map(function (x) { return x * 1000; }), color: '#DCBB6C' }, { data: [14, 11, 16, 12, 13, 18, 12, 15, 11, 14, 12, 13].map(function (x) { return x * 1000; }), color: '#6C8CFF', fill: .12 }]));
  const dn = card('Unit status', '158 units'); const dw = frame('Donut wrap', { dir: 'H', justify: 'CENTER' }); add(dw, donut(.87, 'occupied')); add(dn, dw); fillW(dw);
  [['Occupied', '137', 'emerald'], ['Vacant', '15', 'sapphire'], ['Under maintenance', '6', 'amber']].forEach(function (l) { const r = frame('Legend', { dir: 'H', gap: 10 }); add(r, [rect(10, 10, l[2], 3), txt(l[0], { color: 'text-2' }), spacer(), txt(l[1], { style: 'SemiBold' })]); add(dn, r); fillW(r); });
  const inv = card('Invoices needing attention', 'Pending & overdue', { flush: true, action: btn('View all  →', 'Ghost', 'sm') });
  const tb = table(['Tenant', 'Invoice', 'Due', 'Amount', 'Status'], [[['OZ', 'Omar Zoubi', 'Unit 7A'], 'INV-24091', '1 Dec 2026', 'JD 720', badge('Overdue')], [['KO', 'Khaled Obeidat', 'Unit G-03'], 'INV-24088', '5 Dec 2026', 'JD 380', badge('Pending')], [['YQ', 'Yousef Qawar', 'Unit 9B'], 'INV-24086', '10 Dec 2026', 'JD 980', badge('Pending')]], [0, 120, 120, 100, 110]);
  add(inv, tb); fillW(tb);
  const mt = card('Latest maintenance', null, { gap: 8 });
  [['Leak under kitchen sink', '4B · Sindyan Tower', 'New'], ['AC not cooling', '7A · Sindyan Tower', 'Assigned'], ['Corridor power outage', '1204 · Boulevard', 'In progress'], ['Balcony door stuck', '2C · Yasmine', 'In progress']].forEach(function (m) { const r = frame('Ticket', { dir: 'H', gap: 12, pad: 10, radius: 12 }); const ic = frame('Icon tile', { dir: 'H', w: 38, h: 38, radius: 12, fill: 'surface-2', stroke: 'border', justify: 'CENTER', align: 'CENTER' }); add(ic, icon('wrench', 18, 'accent')); const s = frame('Text', { gap: 1 }); add(s, [txt(m[0], { size: 13.5, style: 'SemiBold' }), txt(m[1], { size: 12, color: 'text-3' })]); add(r, [ic, s, spacer(), badge(m[2])]); add(mt, r); fillW(r); });
  return shell('Owner', 'Dashboard', 'Dashboard', 'Owner  /  Overview', null, [], [welcome, kpis, rowRatio([ch, dn], [1.75, 1]), rowRatio([inv, mt], [1.75, 1])]);
}
function S_properties() {
  const props = [['Sindyan Tower', 'Amman — Abdoun', '12', '48', 94, 'JD 31,200', { r: .45, g: .33, b: .14, a: 1 }], ['Yasmine Residences', 'Amman — Dabouq', '6', '24', 88, 'JD 16,800', { r: .42, g: .25, b: .12, a: 1 }], ['Boulevard Offices', 'Amman — Abdali', '18', '36', 79, 'JD 42,500', { r: .12, g: .24, b: .42, a: 1 }], ['Dar Al-Karma', 'Irbid', '5', '15', 100, 'JD 7,900', { r: .45, g: .22, b: .12, a: 1 }], ['Gulf Vista', 'Aqaba', '9', '27', 71, 'JD 14,300', { r: .1, g: .28, b: .4, a: 1 }], ['East Logistics', 'Zarqa', '2', '8', 62, 'JD 5,200', { r: .4, g: .3, b: .15, a: 1 }]];
  const cards = props.map(function (p) {
    const c = card(null, null, { flush: true, gap: 0, name: 'Property card' });
    const art = propArt(360, 190, p[6]); add(c, art); fillW(art);
    const b = frame('Body', { gap: 12, pad: 20 }); add(c, b); fillW(b);
    add(b, [txt(p[0], { font: 'display', style: 'Medium', size: 26 }), txt('◎ ' + p[1] + '   ·   ' + p[2] + ' floors   ·   ' + p[3] + ' units', { size: 12.5, color: 'text-2' })]);
    const pr = frame('Occ', { dir: 'H' }); add(pr, [txt('Occupancy', { size: 12, color: 'text-3' }), spacer(), txt(p[4] + '%', { size: 12, style: 'SemiBold' })]); add(b, pr); fillW(pr);
    const pg = progress(p[4] / 100, 320); add(b, pg); fillW(pg);
    const rv = frame('Revenue', { dir: 'H', pad: [12, 0, 0, 0] }); add(rv, [txt('Monthly revenue', { size: 12, color: 'text-3' }), spacer(), txt(p[5], { size: 16, style: 'Bold', color: 'gold' })]); add(b, rv); fillW(rv);
    return c;
  });
  const grid = frame('Property grid', { dir: 'H', gap: 20, wrap: true }); grid.counterAxisSpacing = 20;
  cards.forEach(function (c) { add(grid, c); c.resize(352, c.height); c.layoutSizingHorizontal = 'FIXED'; });
  const chips = frame('Filters', { dir: 'H', gap: 8 }); ['All 6', 'Residential 3', 'Commercial 2', 'Mixed 1'].forEach(function (t, i) { const ch = frame('Chip', { dir: 'H', pad: [7, 14], radius: 999, fill: i === 0 ? 'text' : null, stroke: i === 0 ? null : 'border' }); add(ch, txt(t, { size: 13, color: i === 0 ? 'bg' : 'text-2' })); add(chips, ch); });
  return shell('Owner', 'Properties', 'Properties', 'Owner  /  Portfolio', '6 properties · 158 units · Unlimited plan', [btn('+  Add property')], [chips, grid]);
}
function S_propertyForm() {
  const info = card('Property information'); const g = frame('Grid', { dir: 'H', gap: 16, wrap: true }); g.counterAxisSpacing = 16;
  [['Property name', 'Sindyan Tower'], ['Type', 'Residential  ▾'], ['City', 'Amman'], ['Total floors', '12'], ['Address', 'Abdoun, Building 14'], ['Notes', 'Any extra details…']].forEach(function (f) { const i = input(f[0], f[1]); i.resize(360, i.height); add(g, i); });
  add(info, g); fillW(g);
  const gen = card('Generate units', 'Create units in bulk — edit each later'); add(gen, row(16, [input('Units per floor', '4'), input('Default rent (JD)', '650'), input('Numbering', '1A, 1B…')]));
  const up = card('Photos'); const dz = frame('Dropzone', { gap: 6, pad: 32, radius: 18, stroke: 'border-strong', align: 'CENTER' }); dz.dashPattern = [6, 6]; add(dz, [icon('image', 28, 'accent'), txt('Drop photos here', { style: 'SemiBold' }), txt('PNG, JPG · up to 10MB', { size: 12, color: 'text-3' })]); add(up, dz); fillW(dz);
  const left = frame('Form', { gap: 20 }); add(left, [info, gen, up]); [info, gen, up].forEach(fillW);
  const prev = card(null, null, { flush: true, gap: 0, name: 'Preview' }); const art = propArt(360, 220, { r: .45, g: .33, b: .14, a: 1 }); add(prev, art); fillW(art);
  const pb = frame('Body', { gap: 6, pad: 20 }); add(pb, [txt('PREVIEW', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('Sindyan Tower', { font: 'display', style: 'Medium', size: 26 })]); add(prev, pb); fillW(pb);
  const right = frame('Side', { gap: 20, w: 360 }); add(right, prev); fillW(prev);
  const r = frame('Row', { dir: 'H', gap: 20, align: 'MIN' }); add(r, [left, right]); grow(left);
  return shell('Owner', 'Properties', 'Add property', 'Owner  /  Properties  /  New', 'Every new unit starts as “Vacant”.', [btn('Cancel', 'Ghost'), btn('✓  Save property')], [r]);
}
function S_units() {
  const kp = row(20, [kpi('Total units', '48'), kpi('Occupied', '41'), kpi('Vacant', '5'), kpi('Under maintenance', '2')]);
  const plan = card('Floor plan', 'Click any unit for details');
  [12, 11, 10, 9, 8, 7].forEach(function (f) {
    const fl = frame('Floor ' + f, { dir: 'H', gap: 12 }); add(fl, txt('Floor ' + f, { size: 12, color: 'text-3' })); fl.children[0].resize(64, fl.children[0].height);
    ['A', 'B', 'C', 'D'].forEach(function (u, k) { const st = ((f * 7 + k * 3) % 11 === 0) ? 'amber' : ((f * 5 + k) % 6 === 0) ? 'sapphire' : 'emerald'; const t = frame('Unit ' + f + u, { gap: 4, pad: 12, radius: 14, fill: 'surface-2', stroke: 'border' }); const h = frame('Top', { dir: 'H' }); const dot = figma.createEllipse(); dot.resize(8, 8); dot.fills = [paint(st)]; add(h, [txt(f + u, { font: 'display', style: 'Medium', size: 22 }), spacer(), dot]); add(t, h); fillW(h); add(t, txt(st === 'emerald' ? 'Occupied' : st === 'sapphire' ? 'Vacant' : 'Maint.', { size: 11, color: 'text-3' })); add(fl, t); grow(t); });
    add(plan, fl); fillW(fl);
  });
  const side = card('Unit 12A', 'Sindyan Tower · Floor 12', { gold: true }); add(side, [badge('Occupied'), txt('12A', { font: 'display', style: 'Medium', size: 56 })]);
  const kv = frame('Specs', { dir: 'H', gap: 10 }); [['3', 'Rooms'], ['140', 'm²'], ['980', 'JD']].forEach(function (s) { const b = frame('Spec', { gap: 2, pad: 12, radius: 12, fill: 'surface-2', align: 'CENTER' }); add(b, [txt(s[0], { size: 18, style: 'Bold' }), txt(s[1], { size: 11, color: 'text-3' })]); add(kv, b); grow(b); }); add(side, kv); fillW(kv);
  add(side, row(10, [btn('Edit', 'Secondary'), btn('Lease', 'Outline')]));
  const r = frame('Row', { dir: 'H', gap: 20, align: 'MIN' }); add(r, [plan, side]); grow(plan); side.resize(360, side.height); side.layoutSizingHorizontal = 'FIXED';
  return shell('Owner', 'Units', 'Units management', 'Owner  /  Portfolio', 'Sindyan Tower · 48 units', [btn('+  Add unit')], [kp, r]);
}
function S_tenants() {
  const c = card(null, null, { flush: true, gap: 0, name: 'Tenants table' });
  const tb = table(['Tenant', 'Unit', 'Phone', 'Rent', 'Balance', 'Lease'], [[['LH', 'Layla Haddad', 'Since Mar 2025'], '4B · Sindyan', '+962 79 555 1203', 'JD 650', '—', badge('Active')], [['OZ', 'Omar Zoubi', 'Since Sep 2024'], '7A · Sindyan', '+962 78 444 8890', 'JD 720', 'JD 720', badge('Active')], [['NC', 'Nasaq Design Co.', 'Since Jan 2023'], '1204 · Boulevard', '+962 6 590 2211', 'JD 2,400', '—', badge('Active')], [['HM', 'Hind Masri', 'Since Jan 2024'], '2C · Yasmine', '+962 77 210 4567', 'JD 540', '—', badge('Expiring')], [['KO', 'Khaled Obeidat', 'Since Jun 2025'], 'G-03 · Karma', '+962 79 900 3344', 'JD 380', 'JD 380', badge('Active')], [['RS', 'Reem Saadi', 'Since May 2023'], '5D · Gulf Vista', '+962 78 120 7788', 'JD 610', '—', badge('Expired')]], [0, 160, 170, 110, 110, 110]);
  add(c, tb); fillW(tb);
  return shell('Owner', 'Tenants', 'Tenants directory', 'Owner  /  Portfolio', '7 tenants across 6 properties', [btn('Export', 'Secondary'), btn('+  Add tenant')], [c]);
}
function S_tenantDetail() {
  const hero = card(null, null, { gold: true, name: 'Tenant hero' }); const hr = frame('Row', { dir: 'H', gap: 20 }); const s = frame('Text', { gap: 4 });
  add(s, [badge('Active'), txt('Omar Zoubi', { font: 'display', style: 'Medium', size: 44 }), txt('7A · Sindyan Tower   ·   +962 78 444 8890', { color: 'text-2', size: 13 })]);
  add(hr, [avatar('OZ', 96), s, spacer(), btn('Message', 'Secondary'), btn('Edit', 'Secondary'), btn('Suspend', 'Danger')]); add(hero, hr); fillW(hr);
  const kp = row(20, [kpi('Monthly rent', '720', 'JD'), kpi('Outstanding', '720', 'JD'), kpi('On-time payments', '96', '%'), kpi('Tickets raised', '3')]);
  const hist = card('Invoice history', null, { flush: true }); const tb = table(['#', 'Due', 'Amount', 'Method', 'Status'], [['INV-24091', '1 Dec 2026', 'JD 720', '—', badge('Overdue')], ['INV-24062', '1 Nov 2026', 'JD 720', 'Bank transfer', badge('Paid')]], [140, 130, 110, 0, 110]); add(hist, tb); fillW(tb);
  const lease = card('Current lease'); [['Start', '15 Sep 2024'], ['End', '14 Sep 2027'], ['Rent', 'JD 720'], ['Frequency', 'Monthly'], ['Deposit', 'JD 720']].forEach(function (k) { const r = frame('KV', { dir: 'H' }); add(r, [txt(k[0], { size: 13, color: 'text-3' }), spacer(), txt(k[1], { size: 13, style: 'Medium' })]); add(lease, r); fillW(r); });
  return shell('Owner', 'Tenants', 'Tenant details', 'Owner  /  Tenants  /  Omar Zoubi', null, [], [hero, kp, rowRatio([hist, lease], [1.75, 1])]);
}
function S_leases() {
  const exp = card('Expiring soon', 'Hind Masri · 2C — ends 9 Jan 2027', { gold: true }); add(exp, row(10, [btn('Renew', 'Primary', 'sm'), btn('Terminate', 'Ghost', 'sm')]));
  const kp = row(20, [exp, kpi('Active leases', '6', '', '+1'), kpi('Contracted monthly rent', '6,280', 'JD')]);
  const c = card(null, null, { flush: true, gap: 0, name: 'Leases table' });
  const tb = table(['Lease', 'Tenant', 'Unit', 'Term', 'Rent', 'Status'], [['LS-3021', [ 'LH', 'Layla Haddad'], '4B', 'Mar 2025 → Feb 2027', 'JD 650 / mo', badge('Active')], ['LS-3022', ['OZ', 'Omar Zoubi'], '7A', 'Sep 2024 → Sep 2027', 'JD 720 / mo', badge('Active')], ['LS-3023', ['NC', 'Nasaq Design Co.'], '1204', 'Jan 2023 → Dec 2027', 'JD 2,400 / mo', badge('Active')], ['LS-3024', ['HM', 'Hind Masri'], '2C', 'Jan 2024 → Jan 2027', 'JD 540 / mo', badge('Expiring')], ['LS-3026', ['RS', 'Reem Saadi'], '5D', 'May 2023 → Apr 2026', 'JD 610 / mo', badge('Expired')]], [110, 0, 80, 220, 140, 110]);
  add(c, tb); fillW(tb);
  return shell('Owner', 'Leases', 'Leases & contracts', 'Owner  /  Portfolio', '6 active · 1 expiring within 30 days', [btn('+  New lease')], [kp, c]);
}
function S_invoices() {
  const kp = row(20, [kpi('Collected this month', '3,590', 'JD', '+6%'), kpi('Pending', '1,360', 'JD'), kpi('Overdue', '720', 'JD', '1', true), kpi('Receipts to confirm', '1')]);
  const c = card(null, null, { flush: true, gap: 0, name: 'Invoices table' });
  const tabs = frame('Tabs', { dir: 'H', gap: 4, pad: 4, radius: 999, fill: 'surface-2', stroke: 'border' }); ['All', 'Paid', 'Pending', 'Overdue'].forEach(function (t, i) { const b = frame('Tab', { dir: 'H', pad: [8, 16], radius: 999, fill: i === 0 ? 'surface' : null }); add(b, txt(t, { size: 13, style: 'Medium', color: i === 0 ? 'text' : 'text-2' })); add(tabs, b); });
  const tbar = frame('Toolbar', { dir: 'H', pad: [16, 20] }); add(tbar, tabs); add(c, tbar); fillW(tbar);
  const tb = table(['Invoice', 'Tenant', 'Due date', 'Amount', 'Method', 'Status', ''], [['INV-24091', ['OZ', 'Omar Zoubi', 'Unit 7A'], '1 Dec 2026', 'JD 720', '—', badge('Overdue'), btn('Remind', 'Outline', 'sm')], ['INV-24090', ['LH', 'Layla Haddad', 'Unit 4B'], '1 Dec 2026', 'JD 650', 'Bank transfer', badge('Paid'), txt('')], ['INV-24089', ['NC', 'Nasaq Design Co.', 'Unit 1204'], '1 Dec 2026', 'JD 2,400', 'Card', badge('Paid'), txt('')], ['INV-24088', ['KO', 'Khaled Obeidat', 'Unit G-03'], '5 Dec 2026', 'JD 380', 'Receipt uploaded', badge('Pending'), btn('Confirm', 'Primary', 'sm')], ['INV-24087', ['HM', 'Hind Masri', 'Unit 2C'], '1 Dec 2026', 'JD 540', 'Cash', badge('Paid'), txt('')]], [110, 0, 120, 100, 140, 100, 100]);
  add(c, tb); fillW(tb);
  return shell('Owner', 'Invoices & payments', 'Invoices & payments', 'Owner  /  Operations', 'December 2026', [btn('Export CSV', 'Secondary'), btn('+  Manual invoice')], [kp, c]);
}
function kcard(id, title, pri, where, by) {
  const k = frame('Ticket card', { gap: 10, pad: 14, radius: 16, fill: 'surface', stroke: 'border' });
  const t = frame('Top', { dir: 'H' }); add(t, [txt(id, { font: 'mono', size: 11, color: 'text-3' }), spacer(), badge(pri)]); add(k, t); fillW(t);
  add(k, txt(title, { size: 13.5, style: 'SemiBold' }));
  const ph = frame('Photos', { dir: 'H', gap: 6 }); for (let i = 0; i < 3; i++) add(ph, rect(44, 34, 'surface-2', 8)); add(k, ph);
  add(k, txt(where, { size: 12, color: 'text-3' }));
  const f = frame('Footer', { dir: 'H', gap: 8 }); add(f, [avatar(by.split(' ').map(function (w) { return w[0]; }).join(''), 26), txt(by, { size: 12, color: 'text-2' })]); add(k, f);
  return k;
}
function S_maintenance() {
  const cols = [['New', [['TCK-1182', 'Leak under kitchen sink', 'Urgent', '4B · Sindyan Tower', 'Layla Haddad']]], ['In progress', [['TCK-1181', 'AC not cooling', 'Medium', '7A · Sindyan Tower', 'Omar Zoubi'], ['TCK-1179', 'Corridor power outage', 'Urgent', '1204 · Boulevard', 'Nasaq Co'], ['TCK-1174', 'Balcony door stuck', 'Low', '2C · Yasmine', 'Hind Masri']]], ['Completed', [['TCK-1169', 'Water heater replacement', 'Medium', 'G-03 · Karma', 'Khaled Obeidat'], ['TCK-1166', 'Entrance lighting', 'Low', '9B · Sindyan Tower', 'Yousef Qawar']]], ['Cancelled', [['TCK-1160', 'Noise from fridge', 'Low', '4B · Sindyan Tower', 'Layla Haddad']]]];
  const board = frame('Kanban', { dir: 'H', gap: 16, align: 'MIN' });
  cols.forEach(function (c) { const col = frame('Column/' + c[0], { gap: 12, pad: 12, radius: 24, fill: 'surface-hover', stroke: 'border' }); const h = frame('Head', { dir: 'H', gap: 8, pad: [6, 8] }); add(h, [badge(c[0]), txt(String(c[1].length), { color: 'text-3' })]); add(col, h); c[1].forEach(function (t) { const k = kcard(t[0], t[1], t[2], t[3], t[4]); add(col, k); fillW(k); }); add(board, col); grow(col); col.minHeight = 460; });
  return shell('Owner', 'Maintenance', 'Maintenance tickets', 'Owner  /  Operations', 'Status is shared with tenants in real time', [], [board]);
}
function S_finance() {
  const noi = card(null, null, { gold: true, name: 'NOI' }); add(noi, [txt('Net operating income', { size: 13, color: 'text-2' }), txt('JD 663,850', { font: 'display', style: 'Medium', size: 58, color: 'gold' }), txt('↑ +11.4%', { size: 12, style: 'SemiBold', color: 'emerald' })]);
  const kp = row(20, [noi, kpi('Confirmed revenue', '739,000', 'JD'), kpi('Repair expenses', '75,150', 'JD', '-4%', true)]);
  const bars = card('Monthly NOI'); const bw = frame('Bars', { dir: 'H', gap: 14, align: 'MAX', h: 200 }); [96, 99, 100, 108, 111, 115].forEach(function (v, i) { const b = frame('Bar', { gap: 8, align: 'CENTER' }); add(b, [rect(30, v * 1.5, 'gold', 8), txt(['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i], { size: 11, color: 'text-3' })]); add(bw, b); grow(b); }); add(bars, bw); fillW(bw);
  const cat = card('Expenses by category'); const dw = frame('D', { dir: 'H', justify: 'CENTER' }); add(dw, donut(.42, 'plumbing')); add(cat, dw); fillW(dw);
  const led = card('Expense ledger', 'Completed tickets only (cancelled excluded)', { flush: true }); const tb = table(['Ticket', 'Description', 'Property', 'Technician', 'Cost', 'Payout'], [['TCK-1169', 'Water heater replacement', 'Dar Al-Karma', 'Samer Najjar', 'JD 185', badge('Completed')], ['TCK-1166', 'Entrance lighting', 'Sindyan Tower', 'Anas Rababah', 'JD 40', badge('Pending')], ['TCK-1150', 'Corridor power outage', 'Boulevard Offices', 'Samer Najjar', 'JD 320', badge('Completed')]], [110, 0, 170, 150, 100, 120]); add(led, tb); fillW(tb);
  return shell('Owner', 'Expenses & reports', 'Expenses & financial reports', 'Owner  /  Reports', 'NOI = Σ paid rent − Σ completed maintenance expenses', [btn('PDF report')], [kp, rowRatio([bars, cat], [1.75, 1]), led]);
}
function S_tenantHome() {
  const hero = frame('Tenant hero', { dir: 'H', gap: 24, pad: 30, radius: 24, stroke: 'border-gold', align: 'MAX', fill: [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0.8, 0.6, 0], [-0.6, 0.8, 0.3]], gradientStops: [{ position: 0, color: { r: .09, g: .094, b: .114, a: 1 } }, { position: 1, color: { r: .28, g: .21, b: .09, a: 1 } }] }] });
  const l = frame('Greeting', { gap: 8 }); add(l, [txt('APT 4B · SINDYAN TOWER', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('Hello, Layla', { font: 'display', style: 'Medium', size: 40, color: '#F2EFE8' }), txt('January rent is due in 23 days. Everything else is in order.', { color: '#B6B1A5' })]);
  const pay = frame('Next payment', { gap: 8, pad: 22, radius: 20, fill: '#FFFFFF0D', stroke: '#FFFFFF1A', w: 320 }); const ph = frame('H', { dir: 'H' }); add(ph, [txt('Next payment', { size: 12.5, color: '#B6B1A5' }), spacer(), badge('Pending')]); add(pay, ph); fillW(ph);
  add(pay, [txt('JD 650', { font: 'display', style: 'Medium', size: 44, color: 'gold' }), txt('Due 1 January 2027', { size: 12, color: '#8F8A80' })]); add(pay, row(10, [btn('Pay now', 'Primary', 'sm'), btn('Upload receipt', 'Secondary', 'sm')]));
  add(hero, [l, spacer(), pay]); grow(l);
  const tiles = row(20, [['wrench', 'Request maintenance', 'Snap a photo, send it straight to your landlord'], ['file', 'My lease', 'Ends 28 Feb 2027 · download PDF'], ['receipt', 'Payment history', '21 on-time payments · nothing owed']].map(function (t) { const c = card(null, null, { name: 'Tile' }); const ic = frame('Icon tile', { dir: 'H', w: 46, h: 46, radius: 14, fill: '#CFA54A1A', stroke: 'border-gold', justify: 'CENTER', align: 'CENTER' }); add(ic, icon(t[0], 20, 'accent')); add(c, [ic, txt(t[1], { size: 16, style: 'SemiBold' }), txt(t[2], { size: 13, color: 'text-3' })]); return c; }));
  const req = card('My requests'); [['Leak under kitchen sink', 'TCK-1182 · 8 Dec 2026', 'New'], ['Noise from fridge', 'TCK-1160 · 20 Nov 2026', 'Cancelled']].forEach(function (m) { const r = frame('Req', { dir: 'H', gap: 14, pad: 14, radius: 14, stroke: 'border' }); const s = frame('T', { gap: 1 }); add(s, [txt(m[0], { style: 'SemiBold' }), txt(m[1], { size: 12, color: 'text-3' })]); add(r, [icon('wrench', 20, 'accent'), s, spacer(), badge(m[2])]); add(req, r); fillW(r); });
  const ll = card('Landlord'); const lr = frame('R', { dir: 'H', gap: 14 }); const ls = frame('T', { gap: 1 }); add(ls, [txt('Motaz Al-Khatib', { style: 'SemiBold' }), txt('Khatib Estates', { size: 12.5, color: 'text-3' })]); add(lr, [avatar('MK', 56), ls]); add(ll, [lr, btn('+962 79 555 0100', 'Secondary')]);
  return shell('Tenant', 'Home', 'Tenant home', 'Tenant  /  Home', null, [], [hero, tiles, rowRatio([req, ll], [1.75, 1])]);
}
function S_tenantLease() {
  const top = card(null, null, { gold: true, name: 'Lease term' }); add(top, [txt('LEASE TERM', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('1 Mar 2025 → 28 Feb 2027', { font: 'display', style: 'Medium', size: 32 }), badge('Active'), progress(.72, 600), txt('72% elapsed · 81 days left', { size: 12.5, color: 'text-3' })]);
  const fin = card('Financial terms'); const unit = card('Unit details');
  [['Monthly rent', 'JD 650'], ['Frequency', 'Monthly'], ['Due day', '1st of each month'], ['Security deposit', 'JD 650']].forEach(function (k) { const r = frame('KV', { dir: 'H' }); add(r, [txt(k[0], { size: 13, color: 'text-3' }), spacer(), txt(k[1], { size: 13, style: 'Medium' })]); add(fin, r); fillW(r); });
  [['Unit', '4B'], ['Floor', '4'], ['Rooms', '3'], ['Area', '140 m²']].forEach(function (k) { const r = frame('KV', { dir: 'H' }); add(r, [txt(k[0], { size: 13, color: 'text-3' }), spacer(), txt(k[1], { size: 13, style: 'Medium' })]); add(unit, r); fillW(r); });
  const doc = frame('Contract preview', { gap: 8, pad: 28, radius: 16, fill: '#FBF8F1', w: 360, h: 460 }); add(doc, txt('LEASE AGREEMENT', { font: 'display', style: 'SemiBold', size: 22, color: '#1E1A12' })); for (let i = 0; i < 16; i++) add(doc, rect(180 + (i * 37) % 120, 5, '#E4DCCB', 3));
  const left = frame('L', { gap: 20 }); add(left, [top, row(20, [fin, unit])]); fillW(top); fillW(left.children[1]);
  const r = frame('Row', { dir: 'H', gap: 20, align: 'MIN' }); add(r, [left, doc]); grow(left);
  return shell('Tenant', 'My lease', 'Lease contract', 'Tenant  /  My lease', 'LS-3021 · Apt 4B, Sindyan Tower', [btn('Download PDF')], [r]);
}
function S_tenantInvoices() {
  const up = card(null, null, { gold: true, name: 'Upcoming invoice' }); add(up, [txt('UPCOMING INVOICE', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('JD 650', { font: 'display', style: 'Medium', size: 64, color: 'gold' }), txt('INV-24187 · due 1 Jan 2027', { color: 'text-3' })]);
  const g = frame('Card form', { dir: 'H', gap: 16, wrap: true }); g.counterAxisSpacing = 16; [['Card number', '•••• •••• •••• ••••'], ['Name on card', 'LAYLA HADDAD'], ['Expiry', 'MM / YY'], ['CVV', '•••']].forEach(function (f) { const i = input(f[0], f[1]); i.resize(330, i.height); add(g, i); }); add(up, g); fillW(g);
  add(up, btn('Pay JD 650', 'Primary', 'lg'));
  const sum = card('Summary'); [['Paid this year', 'JD 7,800'], ['On time', '21 / 21'], ['Owed now', 'JD 0']].forEach(function (k) { const r = frame('KV', { dir: 'H' }); add(r, [txt(k[0], { size: 13, color: 'text-3' }), spacer(), txt(k[1], { size: 13, style: 'Medium' })]); add(sum, r); fillW(r); });
  const hist = card('Payment history', null, { flush: true }); const tb = table(['Invoice', 'Due', 'Amount', 'Method', 'Status'], [['INV-24090', '1 Dec 2026', 'JD 650', 'Bank transfer', badge('Paid')], ['INV-23991', '1 Nov 2026', 'JD 650', 'Card', badge('Paid')], ['INV-23902', '1 Oct 2026', 'JD 650', 'Card', badge('Paid')]], [140, 140, 120, 0, 110]); add(hist, tb); fillW(tb);
  return shell('Tenant', 'Invoices & payments', 'My invoices & payments', 'Tenant  /  Invoices', 'Pay online or upload a transfer receipt', [], [rowRatio([up, sum], [1.75, 1]), hist]);
}
function S_tenantMaint() {
  const f = card('New maintenance request', 'Sent straight to your landlord with photos');
  const cats = frame('Categories', { dir: 'H', gap: 10 }); [['wrench', 'Plumbing'], ['alert', 'Electrical'], ['sun', 'AC'], ['settings', 'General']].forEach(function (c, i) { const b = frame('Cat', { gap: 8, pad: 16, radius: 18, fill: 'surface-2', stroke: i === 0 ? 'gold-400' : 'border', align: 'CENTER' }); add(b, [icon(c[0], 22, 'accent'), txt(c[1], { size: 13, style: 'SemiBold' })]); add(cats, b); grow(b); }); add(f, cats); fillW(cats);
  const t = input('Issue title', 'Leak under the kitchen sink'); add(f, t); fillW(t);
  const pri = frame('Priority', { dir: 'H', gap: 8 }); [['Low', 0], ['Medium', 1], ['Urgent', 0]].forEach(function (p) { const b = frame('Tab', { dir: 'H', pad: [8, 16], radius: 999, fill: p[1] ? 'surface' : 'surface-2', stroke: p[1] ? 'border-gold' : 'border' }); add(b, txt(p[0], { size: 13 })); add(pri, b); }); add(f, pri);
  const dz = frame('Dropzone', { gap: 6, pad: 32, radius: 18, stroke: 'border-strong', align: 'CENTER' }); dz.dashPattern = [6, 6]; add(dz, [icon('image', 28, 'accent'), txt('Take a photo or choose from gallery', { style: 'SemiBold' }), txt('Up to 5 photos', { size: 12, color: 'text-3' })]); add(f, dz); fillW(dz);
  add(f, btn('Submit request', 'Primary', 'lg'));
  const list = card('My requests'); [['Leak under kitchen sink', 'New'], ['Water heater replacement', 'Completed'], ['Noise from fridge', 'Cancelled']].forEach(function (m) { const r = frame('Req', { dir: 'H', gap: 12, pad: 14, radius: 14, stroke: 'border' }); add(r, [txt(m[0], { style: 'SemiBold', size: 13.5 }), spacer(), badge(m[1])]); add(list, r); fillW(r); });
  return shell('Tenant', 'Maintenance', 'Maintenance requests', 'Tenant  /  Maintenance', 'Track your requests in real time', [], [rowRatio([f, list], [1.6, 1])]);
}
function S_staffTasks() {
  const kp = row(20, [kpi("Today's tasks", '3'), kpi('In progress', '1'), kpi('Completed this month', '14'), kpi('Fees awaiting payout', '320', 'JD')]);
  const list = frame('Tasks', { gap: 12 });
  [['TCK-1179', 'Corridor power outage', 'Urgent', 'Boulevard Offices · 1204', 'In progress'], ['TCK-1181', 'AC not cooling', 'Medium', 'Sindyan Tower · 7A', 'Assigned'], ['TCK-1169', 'Water heater replacement', 'Medium', 'Dar Al-Karma · G-03', 'Completed']].forEach(function (t) {
    const c = frame('Task', { dir: 'H', gap: 18, pad: [18, 22], radius: 24, fill: 'surface', stroke: 'border' });
    const ic = frame('Icon tile', { dir: 'H', w: 48, h: 48, radius: 14, fill: 'surface-2', stroke: 'border', justify: 'CENTER', align: 'CENTER' }); add(ic, icon('wrench', 22, 'accent'));
    const s = frame('Text', { gap: 4 }); const tp = frame('Top', { dir: 'H', gap: 8 }); add(tp, [txt(t[0], { font: 'mono', size: 11, color: 'text-3' }), badge(t[2])]); add(s, [tp, txt(t[1], { size: 16, style: 'SemiBold' }), txt('◎ ' + t[3], { size: 12.5, color: 'text-3' })]);
    add(c, [ic, s, spacer(), badge(t[4])]); add(list, c); fillW(c);
  });
  return shell('Staff', 'Assigned tasks', 'Assigned tasks', 'Staff  /  Tasks', 'Sorted by priority · Tuesday 9 December', [], [kp, list]);
}
function S_staffTicket() {
  const steps = card(null, null, { name: 'Stepper' }); const st = frame('Steps', { dir: 'H', gap: 12 }); ['Assigned', 'In progress', 'Completed'].forEach(function (s, i) { const p = frame('Step', { dir: 'H', gap: 8 }); const d = frame('Dot', { dir: 'H', w: 26, h: 26, radius: 999, fill: i < 2 ? 'gold' : null, stroke: i < 2 ? null : 'border-strong', justify: 'CENTER', align: 'CENTER' }); add(d, txt(String(i + 1), { size: 12, color: i < 2 ? 'on-accent' : 'text-3' })); add(p, [d, txt(s, { size: 13, color: i < 2 ? 'text' : 'text-3' })]); add(st, p); if (i < 2) { const l = rect(120, 1, 'border-strong'); add(st, l); l.layoutGrow = 1; } }); add(steps, st); fillW(st);
  const ph = card('Issue photos', 'From tenant'); add(ph, row(10, [rect(200, 150, 'surface-2', 14), rect(200, 150, 'surface-2', 14), rect(200, 150, 'surface-2', 14)])); add(ph, txt('Power is out in the floor-12 corridor since this morning; the main breaker trips when reset.', { color: 'text-2', width: 640 }));
  const up = card('Update status'); const n = input('Technical notes', 'What was checked or fixed…'); add(up, n); fillW(n); add(up, row(16, [input('Labour fee (JD)', '60'), input('Spare parts (JD)', '35')]));
  const tot = frame('Total', { dir: 'H', pad: 14, radius: 14, fill: 'surface-2' }); add(tot, [txt('Total claim to owner', { color: 'text-2' }), spacer(), txt('JD 95', { font: 'display', style: 'Medium', size: 28, color: 'gold' })]); add(up, tot); fillW(tot);
  const acts = frame('Actions', { dir: 'H', gap: 10 }); add(acts, [spacer(), btn('Save', 'Secondary'), btn('✓  Complete & send claim')]); add(up, acts); fillW(acts);
  const left = frame('L', { gap: 20 }); add(left, [ph, up]); fillW(ph); fillW(up);
  const loc = card('Location'); add(loc, rect(320, 150, 'surface-2', 14)); [['Property', 'Boulevard Offices'], ['Unit', '1204'], ['Floor', '12']].forEach(function (k) { const r = frame('KV', { dir: 'H' }); add(r, [txt(k[0], { size: 13, color: 'text-3' }), spacer(), txt(k[1], { size: 13, style: 'Medium' })]); add(loc, r); fillW(r); });
  const ten = card('Tenant contact'); const tr = frame('R', { dir: 'H', gap: 12 }); add(tr, [avatar('NC'), txt('Nasaq Design Co.', { style: 'SemiBold' })]); add(ten, tr);
  const right = frame('R', { gap: 20, w: 360 }); add(right, [loc, ten]); fillW(loc); fillW(ten);
  const r = frame('Row', { dir: 'H', gap: 20, align: 'MIN' }); add(r, [left, right]); grow(left);
  return shell('Staff', 'Ticket details', 'Corridor power outage', 'Staff  /  Tasks  /  TCK-1179', 'Boulevard Offices · Unit 1204', [badge('Urgent'), badge('In progress')], [steps, r]);
}
function S_admin() {
  const kp = row(20, [kpi('MRR', '48.2', 'k JD', '+14%'), kpi('Active owners', '1,284', '', '+62'), kpi('Hosted units', '12.4k', '', '+8%'), kpi('Renewal rate', '94', '%', '+1.2%')]);
  const ch = card('MRR growth', 'Last 12 months'); add(ch, areaChart(640, 240, [{ data: [21, 23, 26, 28, 30, 31, 33, 36, 39, 42, 45, 48].map(function (x) { return x * 2600; }), color: '#DCBB6C' }, { data: [18, 19, 21, 22, 24, 26, 27, 29, 31, 33, 35, 37].map(function (x) { return x * 2600; }), color: '#A283FF', fill: .08 }]));
  const pl = card('Plan distribution'); const dw = frame('D', { dir: 'H', justify: 'CENTER' }); add(dw, donut(.38, 'Pro')); add(pl, dw); fillW(dw);
  [['Basic · 19 JD', '612', 'neutral'], ['Pro · 59 JD', '486', 'gold-400'], ['Unlimited · 149 JD', '186', 'violet']].forEach(function (l) { const r = frame('Legend', { dir: 'H', gap: 10 }); add(r, [rect(10, 10, l[2], 3), txt(l[0], { color: 'text-2' }), spacer(), txt(l[1], { style: 'SemiBold' })]); add(pl, r); fillW(r); });
  const ap = card('Owner registrations awaiting approval', null, { flush: true }); const tb = table(['Owner', 'Plan', 'Units', 'Status', ''], [[['FH', 'Fadi Hijazi', 'Hijazi Realty'], 'Basic', '9', badge('Awaiting'), btn('Approve', 'Primary', 'sm')], [['NK', 'Nour Kurdi', 'Nour Homes'], 'Pro', '31', badge('Trial'), btn('Approve', 'Primary', 'sm')]], [0, 100, 80, 160, 110]); add(ap, tb); fillW(tb);
  const hl = card('System health', null, { action: badge('Active') }); ['API  99.99%', 'Database  99.97%', 'Payments  99.90%', 'File uploads  99.95%'].forEach(function (s) { add(hl, txt(s, { size: 13, color: 'text-2' })); const b = frame('Bars', { dir: 'H', gap: 3 }); for (let i = 0; i < 30; i++) { const r = rect(8, 22, i === 17 && s.indexOf('Pay') === 0 ? 'amber' : 'emerald', 3); r.opacity = .45 + (i / 30) * .55; add(b, r); r.layoutGrow = 1; } add(hl, b); fillW(b); });
  return shell('Admin', 'System overview', 'System overview', 'Admin  /  Platform', 'Live SaaS metrics across all owners', [], [kp, rowRatio([ch, pl], [1.75, 1]), rowRatio([ap, hl], [1.75, 1])]);
}
function S_users() {
  const c = card(null, null, { flush: true, gap: 0, name: 'Owners table' }); const tb = table(['Owner', 'Plan', 'Properties', 'Units', 'MRR', 'Status', ''], [[['MK', 'Motaz Al-Khatib', 'Khatib Estates'], 'Unlimited', '6', '158', 'JD 149', badge('Active'), btn('Suspend', 'Ghost', 'sm')], [['ST', 'Sara Tarawneh', 'Sakan Plus'], 'Pro', '4', '46', 'JD 59', badge('Active'), btn('Suspend', 'Ghost', 'sm')], [['FH', 'Fadi Hijazi', 'Hijazi Realty'], 'Basic', '1', '9', 'JD 19', badge('Awaiting'), btn('Approve', 'Primary', 'sm')], [['NK', 'Nour Kurdi', 'Nour Homes'], 'Pro', '3', '31', 'JD 59', badge('Trial'), btn('Suspend', 'Ghost', 'sm')], [['MS', 'Mazen Sharif', 'Sharif Holding'], 'Basic', '2', '10', 'JD 19', badge('Suspended'), btn('Reactivate', 'Outline', 'sm')]], [0, 110, 100, 80, 90, 120, 120]); add(c, tb); fillW(tb);
  const pm = card('Permission matrix', 'C create · R read · U update · D delete · X cancel', { flush: true }); const t2 = table(['Entity', 'Admin', 'Owner', 'Tenant', 'Staff'], [['Subscription plans', 'CRUD', 'R', '—', '—'], ['Owner accounts', 'CRUD', 'RU', '—', '—'], ['Properties & units', 'R*', 'CRUD', 'R', 'R'], ['Leases', '—', 'CRU', 'R', '—'], ['Invoices', '—', 'CRU', 'RU', '—'], ['Maintenance tickets', '—', 'RU·X', 'CR·X', 'RU']], [0, 120, 120, 120, 120]); add(pm, t2); fillW(t2);
  return shell('Admin', 'Users & roles', 'Users & roles', 'Admin  /  Users', 'Approve owners, suspend accounts, and the permission matrix', [btn('Export', 'Secondary'), btn('+  Invite user')], [c, pm]);
}
function S_settings() {
  const prof = card(null, null, { name: 'Profile' }); const pr = frame('R', { dir: 'H', gap: 20 }); const ps = frame('T', { gap: 4 }); add(ps, [txt('Motaz Al-Khatib', { font: 'display', style: 'Medium', size: 34 }), txt('Property owner · motaz@amlaki.jo', { color: 'text-2' }), row(10, [btn('Change photo', 'Secondary', 'sm'), btn('Remove', 'Ghost', 'sm')])]); add(pr, [avatar('MK', 104), ps]); add(prof, pr);
  const g = frame('Grid', { dir: 'H', gap: 16, wrap: true }); g.counterAxisSpacing = 16; [['Full name', 'Motaz Al-Khatib'], ['Email', 'motaz@amlaki.jo'], ['Phone', '+962 79 555 0100'], ['City', 'Amman  ▾']].forEach(function (f) { const i = input(f[0], f[1]); i.resize(400, i.height); add(g, i); }); add(prof, g); fillW(g);
  const sec = card('Security', 'Password, two-factor and sessions');
  [['Password', 'Last changed 3 months ago', btn('Change', 'Secondary', 'sm')], ['Two-factor authentication', 'Code via authenticator app', null], ['Active sessions', 'Chrome · Windows · Amman — now', btn('Sign out others', 'Danger', 'sm')]].forEach(function (r) { const fr = frame('Setting', { dir: 'H', gap: 16, pad: [14, 0] }); const t = frame('T', { gap: 2 }); add(t, [txt(r[0], { style: 'SemiBold' }), txt(r[1], { size: 12.5, color: 'text-3' })]); let ctl = r[2]; if (!ctl) { ctl = frame('Switch', { dir: 'H', w: 40, h: 22, radius: 999, fill: 'gold-400', pad: 3, justify: 'MAX' }); const k = figma.createEllipse(); k.resize(16, 16); k.fills = [solid('#FFFFFF')]; add(ctl, k); } add(fr, [t, spacer(), ctl]); add(sec, fr); fillW(fr); });
  const nav = card(null, null, { name: 'Settings nav', gap: 2 }); ['Profile', 'Security', 'Notifications', 'Billing & plan', 'Language & theme'].forEach(function (n, i) { const it = frame('Item', { dir: 'H', pad: [10, 14], radius: 10, fill: i === 0 ? 'surface-hover' : null }); add(it, txt(n, { size: 13, color: i === 0 ? 'text' : 'text-2' })); add(nav, it); fillW(it); }); nav.resize(240, nav.height); nav.layoutSizingHorizontal = 'FIXED';
  const right = frame('R', { gap: 20 }); add(right, [prof, sec]); fillW(prof); fillW(sec);
  const r = frame('Row', { dir: 'H', gap: 20, align: 'MIN' }); add(r, [nav, right]); grow(right);
  return shell('Owner', 'Profile & settings', 'Profile & settings', 'Account  /  Settings', 'Control your information, security and preferences.', [], [r]);
}
function notifRow(t, d, time, unread) { const r = frame('Notification', { dir: 'H', gap: 12, pad: [14, 18], fill: unread ? '#CFA54A0A' : null, stroke: 'border', align: 'MIN' }); r.strokeTopWeight = 0; r.strokeLeftWeight = 0; r.strokeRightWeight = 0; r.strokeBottomWeight = 1; const ic = frame('Icon tile', { dir: 'H', w: 38, h: 38, radius: 12, fill: 'surface-2', stroke: 'border', justify: 'CENTER', align: 'CENTER' }); add(ic, icon('bell', 18, 'accent')); const s = frame('T', { gap: 2 }); add(s, [txt(t, { size: 13, style: 'SemiBold' }), txt(d, { size: 12, color: 'text-3' }), txt(time, { size: 11, color: 'text-3' })]); add(r, [ic, s, spacer()]); if (unread) { const dot = figma.createEllipse(); dot.resize(8, 8); dot.fills = [paint('gold-400')]; add(r, dot); } return r; }
const NOTIFS = [['New urgent maintenance ticket', 'Water leak — Apt 4B, Sindyan Tower', '4 min ago', 1], ['Transfer receipt awaiting confirmation', 'Khaled Obeidat · JD 380', '1 h ago', 1], ['Invoice overdue', 'INV-24091 · Omar Zoubi · 8 days', '3 h ago', 1], ['Lease expires in 30 days', 'Hind Masri · Apt 2C', 'Yesterday', 0], ['Ticket completed', 'TCK-1169 · Water heater replacement', '2 days ago', 0]];
function S_notifications() {
  const c = card(null, null, { flush: true, gap: 0, name: 'Notifications' }); NOTIFS.concat(NOTIFS.map(function (n) { return [n[0], n[1], n[2], 0]; })).forEach(function (n) { const r = notifRow(n[0], n[1], n[2], n[3]); add(c, r); fillW(r); });
  return shell('Owner', 'Notifications', 'Notification center', 'Account  /  Notifications', 'Everything happening in your portfolio, as it happens.', [btn('Mark all read', 'Secondary')], [c]);
}
function S_notifDropdown() {
  const d = frame('Notifications dropdown', { gap: 0, w: 390, radius: 18, fill: 'surface', stroke: 'border-strong', clip: true, effects: [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .6 }, offset: { x: 0, y: 30 }, radius: 80, spread: -20, visible: true, blendMode: 'NORMAL' }] });
  const h = frame('Head', { dir: 'H', gap: 10, pad: [16, 18], stroke: 'border' }); add(h, [txt('Notifications', { font: 'display', style: 'Medium', size: 21 }), badge('New'), spacer(), btn('Mark all read', 'Ghost', 'sm')]); add(d, h); fillW(h);
  NOTIFS.slice(0, 4).forEach(function (n) { const r = notifRow(n[0], n[1], n[2], n[3]); add(d, r); fillW(r); });
  const f = frame('Footer', { dir: 'H', pad: 14, justify: 'CENTER' }); add(f, txt('View all notifications  →', { size: 13, color: 'accent' })); add(d, f); fillW(f);
  return d;
}

/* ---- Auth ---- */
function authArt(title, sub) {
  const a = frame('Auth art', { gap: 0, pad: 40, fill: '#050506', clip: true });
  add(a, brand());
  const lines = frame('Contours', { dir: 'H', w: 760, h: 520 }); lines.layoutMode = 'NONE'; lines.fills = [];
  for (let l = 0; l < 26; l++) { const v = figma.createVector(); let d = 'M 0 ' + (l * 20); for (let x = 40; x <= 760; x += 40) d += ' L ' + x + ' ' + (l * 20 + Math.sin(x / 90 + l * .3) * 14 - Math.exp(-Math.pow((x - 420) / 160, 2)) * 40 * Math.sin(l / 26 * Math.PI)); v.vectorPaths = [{ windingRule: 'NONE', data: d }]; v.strokes = [solid('#D6B060', .06 + .2 * Math.pow(Math.sin(l / 26 * Math.PI), 2))]; v.strokeWeight = l % 6 === 0 ? 1.2 : .6; v.fills = []; lines.appendChild(v); }
  add(a, lines);
  const q = frame('Quote', { gap: 14 }); add(q, [txt('✦ AMLAKI', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt(title, { font: 'display', style: 'Light', size: 54, color: '#F2EFE8', lh: 100, width: 520 }), txt(sub, { color: '#9D988C', width: 460 })]); add(a, q);
  return a;
}
function authScreen(name, title, sub, artT, artS, body) {
  const s = frame('Auth / ' + name, { dir: 'H', gap: 0, w: W, h: 900, fill: 'bg', align: 'MIN' });
  const art = authArt(artT, artS); add(s, art); fillH(art); art.resize(760, 900); art.layoutSizingHorizontal = 'FIXED';
  const right = frame('Form side', { dir: 'H', justify: 'CENTER', align: 'CENTER' }); add(s, right); grow(right); fillH(right);
  const f = frame('Form', { gap: 20, w: 440 }); add(right, f);
  add(f, [txt(sub[0], { size: 11, ls: 22, style: 'SemiBold', color: 'accent', name: 'Eyebrow' }), txt(title, { font: 'display', style: 'Medium', size: 48 }), txt(sub[1], { color: 'text-2' })]);
  body.forEach(function (b) { add(f, b); fillW(b); });
  return s;
}
function S_login() { return authScreen('Login', 'Sign in to Amlaki', ['WELCOME BACK', 'Manage your whole portfolio from one place.'], 'Every building.\nEvery unit.\nEvery dinar.', 'The platform that unites leases, rent and maintenance in one calm workspace.', [input('Email', 'motaz@amlaki.jo'), input('Password', '••••••••'), (function () { const r = frame('Row', { dir: 'H' }); add(r, [txt('☑  Remember me', { size: 13, color: 'text-2' }), spacer(), txt('Forgot password?', { size: 13, color: 'accent' })]); return r; })(), btn('Sign in', 'Primary', 'lg'), txt('—————————  or continue with  —————————', { size: 12, color: 'text-3', align: 'CENTER' }), row(12, [btn('Google', 'Secondary'), btn('Apple', 'Secondary')]), txt('New to Amlaki?  Create an account', { size: 13, color: 'text-2', align: 'CENTER' })]); }
function S_signup() { return authScreen('Sign up', 'Start free', ['STEP 1 OF 3 · ACCOUNT', '14-day trial. No credit card required.'], 'Build your portfolio\nwith confidence.', 'From one building to hundreds of units — your plan grows with you.', [row(16, [input('Full name', 'Motaz Al-Khatib'), input('Phone', '+962 7X XXX XXXX')]), input('Work email', 'name@company.com'), input('Password', 'At least 8 characters'), (function () { const m = frame('Strength', { dir: 'H', gap: 6 }); for (let i = 0; i < 4; i++) { const r = rect(100, 4, i < 3 ? 'gold-400' : 'surface-2', 3); add(m, r); r.layoutGrow = 1; } return m; })(), txt('☐  I agree to the Terms and Privacy Policy', { size: 13, color: 'text-2' }), btn('Create account', 'Primary', 'lg'), txt('Already have an account?  Sign in', { size: 13, color: 'text-2', align: 'CENTER' })]); }
function S_forgot() { return authScreen('Forgot password', 'Forgot password?', ['RECOVERY', 'Enter your email and we will send a 6-digit code.'], 'Your keys,\nkept safe.', 'bcrypt hashing, signed sessions and full per-owner data isolation.', [input('Email', 'name@company.com'), btn('Send code', 'Primary', 'lg'), txt('←  Back to sign in', { size: 13, color: 'accent' })]); }
function S_reset() { const otp = frame('OTP', { dir: 'H', gap: 10 }); '482913'.split('').forEach(function (d) { const b = frame('Digit', { dir: 'H', w: 58, h: 64, radius: 12, fill: 'surface-2', stroke: 'border', justify: 'CENTER', align: 'CENTER' }); add(b, txt(d, { font: 'display', style: 'Medium', size: 26 })); add(otp, b); }); return authScreen('Reset password', 'Set a new password', ['STEP 2 OF 3 · CODE', 'Enter the code sent to m•••z@amlaki.jo'], 'A fresh\nstart.', 'Choose a strong password you do not use anywhere else.', [otp, input('New password', '••••••••'), input('Confirm password', '••••••••'), btn('Save & sign in', 'Primary', 'lg')]); }
function S_404() {
  const s = frame('Error / 404', { gap: 12, w: W, h: 900, fill: 'bg', justify: 'CENTER', align: 'CENTER' });
  add(s, [brand(), txt('404', { font: 'display', style: 'Light', size: 320, color: 'gold', lh: 80 }), txt('This unit does not exist', { font: 'display', style: 'Medium', size: 36 }), txt('The page may have moved, been removed, or the link is wrong.', { color: 'text-2' }), row(12, [btn('Back home', 'Primary', 'lg'), btn('Dashboard', 'Secondary', 'lg')])]);
  return s;
}

/* ---- Landing ---- */
function S_landing() {
  const L = frame('Landing', { gap: 0, w: W, fill: '#050506', align: 'CENTER' });
  // hero
  const hero = frame('Hero', { gap: 24, pad: [40, 80, 120, 80], align: 'CENTER', h: 900 }); add(L, hero); fillW(hero);
  const nav = frame('Nav pill', { dir: 'H', gap: 6, pad: [7, 7, 7, 20], radius: 999, fill: '#0E0F128C', stroke: '#FFFFFF17' });
  add(nav, [brand(28), frame('Gap', { dir: 'H', w: 18, h: 1 })]); ['Features', 'Roles', 'How it works', 'Pricing'].forEach(function (l) { const a = frame('Link', { dir: 'H', pad: [9, 14] }); add(a, txt(l, { size: 13.5, color: '#B5B1A7' })); add(nav, a); }); add(nav, [btn('Sign in', 'Ghost', 'sm'), btn('Start free', 'Primary', 'sm')]);
  add(hero, nav);
  const sky = frame('Skyline (point cloud)', { dir: 'H', w: 1100, h: 340 }); sky.layoutMode = 'NONE';
  [[480, 0, 120, 340], [330, 110, 90, 230], [640, 70, 100, 270], [230, 190, 70, 150], [770, 170, 80, 170]].forEach(function (t) { for (let y = t[1]; y < 340; y += 11) { const r = rect(t[2], 1, '#D6B060'); r.opacity = (y - t[1]) % 44 === 0 ? .55 : .14; sky.appendChild(r); r.x = t[0]; r.y = y; } [0, 1].forEach(function (k) { const e = rect(1, 340 - t[1], '#F6E2AA'); e.opacity = .6; sky.appendChild(e); e.x = t[0] + k * t[2]; e.y = t[1]; }); });
  add(hero, [txt('✦ THE PROPERTY OPERATING SYSTEM · 2026', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('Own every', { font: 'display', style: 'Light', size: 168, lh: 86, ls: -3.5, color: '#F2EFE8', align: 'CENTER' }), txt('square metre.', { font: 'display', style: 'Light Italic', size: 168, lh: 86, ls: -3.5, color: 'gold', align: 'CENTER' }), txt('A luxury platform for properties, leases, rent and maintenance — owners, tenants and staff in one place.', { size: 17, color: '#A9A69E', width: 560, align: 'CENTER' }), row(12, [btn('Start your free trial  →', 'Primary', 'lg'), btn('View the dashboard', 'Secondary', 'lg')]), sky]);
  hero.layoutSizingVertical = 'HUG';
  // marquee
  const mq = frame('Marquee', { dir: 'H', gap: 60, pad: [26, 0], stroke: '#FFFFFF12', justify: 'CENTER' }); ['Properties', 'Units', 'Leases', 'Rent', 'Maintenance', 'Reports'].forEach(function (w) { add(mq, [txt(w, { font: 'display', style: 'Light Italic', size: 54, color: '#3B3A37' }), txt('✦', { size: 22, color: 'gold-400' })]); }); add(L, mq); fillW(mq); mq.clipsContent = true;
  // manifesto
  const man = frame('Manifesto', { pad: [160, 120] }); add(man, txt('Owners today run buildings through scattered WhatsApp threads, paper contracts and endless spreadsheets. Amlaki brings every building, every unit and every dinar into one workspace — refined, precise and calm.', { font: 'display', style: 'Light', size: 64, lh: 112, color: '#F2EFE8', width: 1200 })); add(L, man); fillW(man);
  // features
  const fe = frame('Features', { gap: 40, pad: [80, 80] }); add(fe, [txt('FEATURES', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('Everything an owner needs', { font: 'display', style: 'Light', size: 96, lh: 95, ls: -2.5, color: '#F2EFE8', width: 900 })]);
  const fr = frame('Panels', { dir: 'H', gap: 24, align: 'MIN' });
  [['01', 'Portfolio', 'Add buildings and units, and track occupancy live.', [['Sindyan Tower', 'Occupied'], ['Yasmine Residences', 'Vacant'], ['Boulevard Offices', 'Maintenance']]], ['02', 'Smart leases', 'One lease flips the unit to occupied and schedules invoices.', [['Lease · Apt 4B', 'Active'], ['Lease · Office 1204', 'Active'], ['Lease · Apt 2C', 'Expiring']]], ['03', 'Rent collection', 'Scheduled invoices, uploaded receipts, one-tap confirmation.', [['INV-24090', 'Paid'], ['INV-24088', 'Pending'], ['INV-24091', 'Overdue']]]].forEach(function (p) { const c = frame('Panel', { gap: 12, pad: 34, radius: 28, fill: '#0E0F12', stroke: '#FFFFFF14', h: 520 }); add(c, [txt(p[0], { font: 'mono', size: 12, ls: 20, color: 'gold-400' }), txt(p[1], { font: 'display', style: 'Regular', size: 46, color: '#F2EFE8' }), txt(p[2], { color: '#8F8A80', width: 360 }), grow(spacer())]); c.children[3].layoutSizingVertical = 'FILL'; const m = frame('Mock', { gap: 10, pad: 18, radius: 18, fill: '#FFFFFF06', stroke: '#FFFFFF14' }); p[3].forEach(function (r) { const rr = frame('Mock row', { dir: 'H', pad: [10, 12], radius: 12, fill: '#FFFFFF08' }); add(rr, [txt(r[0], { size: 12.5, color: '#F2EFE8' }), spacer(), badge(r[1])]); add(m, rr); fillW(rr); }); add(c, m); fillW(m); add(fr, c); grow(c); });
  add(fe, fr); fillW(fr); add(L, fe); fillW(fe);
  // roles
  const ro = frame('Roles', { gap: 40, pad: [120, 80] }); add(ro, [txt('FOUR PORTALS', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('A portal crafted for every role', { font: 'display', style: 'Light', size: 96, lh: 95, ls: -2.5, color: '#F2EFE8', width: 1000 })]);
  const rr = frame('Role cards', { dir: 'H', gap: 18, align: 'MIN' }); [['crown', 'Owner', 'Properties & units · Leases & tenants · Invoices & reports'], ['user', 'Tenant', 'Lease details · Pay rent · Photo maintenance requests'], ['wrench', 'Staff', 'Prioritised queue · On-site updates · Fee claims'], ['shield', 'Admin', 'Approve owners · Plans & limits · Analytics']].forEach(function (r) { const c = frame('Role card', { gap: 14, pad: 28, radius: 26, stroke: '#FFFFFF14', h: 380, fill: '#FFFFFF05' }); const g = frame('Glyph', { dir: 'H', w: 54, h: 54, radius: 16, stroke: 'border-gold', justify: 'CENTER', align: 'CENTER' }); add(g, icon(r[0], 24, 'gold-200')); const sp = spacer(); add(c, [g, sp, txt(r[1], { font: 'display', size: 38, color: '#F2EFE8' }), txt(r[2], { size: 13.5, color: '#8F8A80', width: 260 })]); sp.layoutSizingVertical = 'FILL'; add(rr, c); grow(c); }); add(ro, rr); fillW(rr); add(L, ro); fillW(ro);
  // stats
  const st = frame('Stats', { dir: 'H', stroke: '#FFFFFF14' }); [['12,400+', 'Units managed'], ['98%', 'Collection accuracy'], ['3.2M', 'JD rent per month'], ['41h', 'Avg. ticket close']].forEach(function (s) { const c = frame('Stat', { gap: 6, pad: [50, 30] }); add(c, [txt(s[0], { font: 'display', style: 'Light', size: 88, color: 'gold' }), txt(s[1], { color: '#8F8A80' })]); add(st, c); grow(c); }); const stw = frame('Stats wrap', { pad: [40, 80] }); add(stw, st); fillW(st); add(L, stw); fillW(stw);
  // pricing
  const pr = frame('Pricing', { gap: 40, pad: [120, 80], align: 'CENTER' }); add(pr, [txt('PRICING', { size: 11, ls: 22, style: 'SemiBold', color: 'accent' }), txt('Plans that grow with you', { font: 'display', style: 'Light', size: 96, lh: 95, ls: -2.5, color: '#F2EFE8' })]);
  const pc = frame('Plans', { dir: 'H', gap: 18, align: 'MIN' }); [['Basic', '19', 'Up to 10 units', ['1 property', 'Automated invoices', 'Tenant portal', 'Email support'], 0], ['Pro', '59', 'Up to 50 units', ['5 properties', 'Photo maintenance + staff', 'NOI reports', 'Priority support'], 1], ['Unlimited', '149', 'Unlimited units', ['Unlimited properties', 'Advanced roles', 'Exports & integrations', 'Dedicated manager'], 0]].forEach(function (p) { const c = frame('Plan/' + p[0], { gap: 20, pad: 34, radius: 28, stroke: p[4] ? 'border-gold' : '#FFFFFF14', fill: p[4] ? '#15120B' : '#FFFFFF05' }); add(c, [txt(p[0], { font: 'display', size: 34, color: '#F2EFE8' }), txt(p[2], { color: '#6F6C66' })]); const a = frame('Amount', { dir: 'H', gap: 6, align: 'MAX' }); add(a, [txt(p[1], { font: 'display', style: 'Light', size: 76, color: '#F2EFE8' }), txt('JD / mo', { size: 14, color: '#8F8A80' })]); add(c, a); p[3].forEach(function (f) { add(c, txt('✓  ' + f, { size: 14, color: '#B5B1A7' })); }); const b = btn('Choose ' + p[0], p[4] ? 'Primary' : 'Secondary', 'lg'); add(c, b); fillW(b); add(pc, c); grow(c); }); add(pr, pc); fillW(pc); add(L, pr); fillW(pr);
  // footer
  const ft = frame('Footer', { gap: 20, pad: [80, 80, 40, 80], align: 'CENTER' }); add(ft, [txt('Your portfolio deserves this level of craft.', { font: 'display', style: 'Light Italic', size: 80, color: 'gold', width: 1000, align: 'CENTER' }), btn('Create your account  →', 'Primary', 'lg'), txt('AMLAKI', { font: 'display', style: 'Light', size: 300, color: '#2A2925', ls: -4 })]); const fl = frame('Footer row', { dir: 'H', pad: [26, 0, 0, 0], stroke: '#FFFFFF14' }); add(fl, [txt('© 2026 AMLAKI · Made in Amman', { size: 13, color: '#6F6C66' }), spacer(), txt('Sign in    Sign up    404', { size: 13, color: '#6F6C66' })]); add(ft, fl); fillW(fl); add(L, ft); fillW(ft);
  return L;
}

/* ---------------- Kit page sections ---------------- */
function swatches() {
  const f = frame('Color tokens', { dir: 'H', gap: 16, pad: 32, wrap: true, w: 1200, radius: 24, fill: 'bg', stroke: 'border' }); f.counterAxisSpacing = 20;
  Object.keys(TOKENS).forEach(function (k) { const s = frame('Swatch/' + k, { gap: 8, w: 120 }); const r = rect(120, 72, k, 14); r.strokes = [paint('border')]; add(s, [r, txt(k, { size: 12.5, style: 'SemiBold' }), txt(TOKENS[k][0], { font: 'mono', size: 11, color: 'text-3' })]); add(f, s); });
  const g = frame('Swatch/gold-gradient', { gap: 8, w: 120 }); add(g, [rect(120, 72, 'gold', 14), txt('gold-gradient', { size: 12.5, style: 'SemiBold' }), txt('135° 4 stops', { font: 'mono', size: 11, color: 'text-3' })]); add(f, g);
  f.layoutSizingVertical = 'HUG'; return f;
}
function typeScale() {
  const f = frame('Typography', { gap: 18, pad: 32, w: 1200, radius: 24, fill: 'bg', stroke: 'border' });
  [['Display XL · Cormorant Light 120', 'display', 'Light', 120, 'Own every'], ['Display L · Italic 72', 'display', 'Light Italic', 72, 'square metre.'], ['Display M · Medium 46', 'display', 'Medium', 46, 'Properties'], ['H3 · Manrope SemiBold 16', 'sans', 'SemiBold', 16, 'Revenue vs expenses'], ['Body · Manrope 14', 'sans', 'Regular', 14, 'A centralized SaaS where owners manage buildings, units, tenants and maintenance.'], ['Eyebrow · SemiBold 11 +22%', 'sans', 'SemiBold', 11, 'THE PROPERTY OPERATING SYSTEM'], ['Mono · JetBrains 12', 'mono', 'Regular', 12, 'INV-24091  ·  TCK-1182']].forEach(function (t) { const r = frame('Type row', { dir: 'H', gap: 24, align: 'CENTER' }); const lab = txt(t[0], { font: 'mono', size: 11, color: 'text-3', width: 220 }); add(r, [lab, txt(t[4], { font: t[1], style: t[2], size: t[3], color: t[4] === 'square metre.' ? 'gold' : 'text', lh: t[3] > 40 ? 100 : 150 })]); add(f, r); });
  return f;
}
function kitHeader(title, sub) { const h = frame('Section header', { gap: 6, w: 1200 }); add(h, [txt(title, { font: 'display', style: 'Medium', size: 40 }), txt(sub, { color: 'text-2' })]); return h; }

/* ---------------- Main ---------------- */
async function newPage(name) { const p = figma.createPage(); p.name = name; return p; }
function stack(page, nodes, gap) {
  const board = frame(page.name + ' board', { gap: gap || 80, pad: 80, fill: '#030304' });
  page.appendChild(board); nodes.forEach(function (n) { if (n) add(board, n); }); return board;
}
function gridPlace(page, nodes, cols) {
  let x = 0, y = 0, rowH = 0; nodes.forEach(function (n, i) { if (!n) return; page.appendChild(n); n.x = x; n.y = y; rowH = Math.max(rowH, n.height); x += n.width + 120; if ((i + 1) % cols === 0) { x = 0; y += rowH + 160; rowH = 0; } });
}
function label(page, text, x, y) { const t = txt(text, { font: 'display', style: 'Medium', size: 48, color: '#CFA54A' }); page.appendChild(t); t.x = x; t.y = y; return t; }
function safe(name, fn, errs) { try { const n = fn(); n.name = name; return n; } catch (e) { errs.push(name + ': ' + (e && e.message)); return null; } }

async function main() {
  figma.notify('AMLAKI: loading fonts…');
  await loadFonts();
  figma.notify('AMLAKI: creating variables & styles…');
  const v = await buildVariables();
  buildTextStyles();

  const cover = await newPage('✦ Cover');
  const kit = await newPage('01 · UI Kit (Components)');
  const auth = await newPage('02 · Auth & Shared');
  const own = await newPage('03 · Owner / Landlord');
  const ten = await newPage('04 · Tenant');
  const stf = await newPage('05 · Staff');
  const adm = await newPage('06 · Admin');
  const land = await newPage('00 · Landing');

  await figma.setCurrentPageAsync(kit);
  const errs = [];
  // components
  const compsBoard = frame('Components', { gap: 48, pad: 80, fill: '#030304' }); kit.appendChild(compsBoard);
  add(compsBoard, kitHeader('Foundations', 'Variables (Dark / Light modes) · Text styles · 4-pt spacing · Radius'));
  add(compsBoard, [swatches(), typeScale()]);
  add(compsBoard, kitHeader('Components', 'Every component uses Auto Layout — maps 1:1 to Flexbox in CSS/React'));
  buildAvatar(kit); buildButtons(kit); buildBadges(kit); buildInputs(kit); buildNavItem(kit); buildSidebars(kit); buildNavbar(kit); buildKpi(kit); buildTableRow(kit);
  [C.button, C.badge, C.input, C.nav].forEach(function (n) { add(compsBoard, n); });
  const misc = frame('Misc components', { dir: 'H', gap: 24, pad: 32, radius: 24, fill: 'bg', stroke: 'border', align: 'MIN' }); add(misc, [C.avatar, C.kpi]); add(compsBoard, misc);
  add(compsBoard, C.navbar); add(compsBoard, C.sidebar);
  C.row.visible = true; add(compsBoard, C.row);
  const dd = safe('Notifications dropdown', S_notifDropdown, errs); if (dd) add(compsBoard, dd);

  // screens
  figma.notify('AMLAKI: building screens…');
  await figma.setCurrentPageAsync(land);
  gridPlace(land, [safe('Landing — Desktop 1440', S_landing, errs)], 1);
  await figma.setCurrentPageAsync(auth);
  gridPlace(auth, [safe('Login', S_login, errs), safe('Sign up', S_signup, errs), safe('Forgot password', S_forgot, errs), safe('Reset password', S_reset, errs), safe('Profile & Settings', S_settings, errs), safe('Notifications Center', S_notifications, errs), safe('404', S_404, errs)], 2);
  await figma.setCurrentPageAsync(own);
  gridPlace(own, [safe('Dashboard Overview', S_ownerDashboard, errs), safe('Properties List', S_properties, errs), safe('Add / Edit Property', S_propertyForm, errs), safe('Units Management', S_units, errs), safe('Tenants Directory', S_tenants, errs), safe('Tenant Details', S_tenantDetail, errs), safe('Leases Management', S_leases, errs), safe('Invoices & Payments', S_invoices, errs), safe('Maintenance Tickets', S_maintenance, errs), safe('Expenses & Reports', S_finance, errs)], 2);
  await figma.setCurrentPageAsync(ten);
  gridPlace(ten, [safe('Tenant Dashboard', S_tenantHome, errs), safe('My Lease', S_tenantLease, errs), safe('My Invoices & Payments', S_tenantInvoices, errs), safe('Maintenance Requests & Create', S_tenantMaint, errs)], 2);
  await figma.setCurrentPageAsync(stf);
  gridPlace(stf, [safe('Assigned Tasks', S_staffTasks, errs), safe('Ticket Details & Status Update', S_staffTicket, errs)], 2);
  await figma.setCurrentPageAsync(adm);
  gridPlace(adm, [safe('System Overview', S_admin, errs), safe('Users & Roles', S_users, errs)], 2);

  // light-mode sample: duplicate dashboard and switch variable mode
  try { const d = own.findOne(function (n) { return n.name === 'Dashboard Overview'; }); if (d) { const l = d.clone(); l.name = 'Dashboard Overview — Light mode'; own.appendChild(l); l.x = d.x; l.y = -1100; l.setExplicitVariableModeForCollection(v.col, v.light); } } catch (e) { errs.push('light: ' + e.message); }

  // cover
  await figma.setCurrentPageAsync(cover);
  const cv = frame('Cover', { gap: 20, pad: 120, w: 1920, h: 1080, fill: '#050506', justify: 'CENTER' }); cover.appendChild(cv);
  add(cv, [brand(), txt('✦ DESIGN SYSTEM & PRODUCT UI · v1.0', { size: 14, ls: 22, style: 'SemiBold', color: 'accent' }), txt('Own every', { font: 'display', style: 'Light', size: 180, lh: 86, color: '#F2EFE8' }), txt('square metre.', { font: 'display', style: 'Light Italic', size: 180, lh: 86, color: 'gold' }), txt('Property, lease & maintenance SaaS — Landing · Auth · Owner · Tenant · Staff · Admin', { size: 20, color: '#8F8A80' })]);
  figma.viewport.scrollAndZoomIntoView([cv]);

  figma.closePlugin(errs.length ? ('AMLAKI built with ' + errs.length + ' warning(s): ' + errs.slice(0, 3).join(' | ')) : 'AMLAKI design system built ✦ 8 pages, 30+ components, 26 screens');
}

main().catch(function (e) { figma.closePlugin('AMLAKI error: ' + (e && e.message ? e.message : e)); });
