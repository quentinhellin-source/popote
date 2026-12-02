/* Popote – moteur : état, recettes en ligne, traduction, ingrédients, liste */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/œ/g, 'oe').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const flag = cc => cc ? String.fromCodePoint(...[...cc].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '';

/* ---------- Dates ---------- */
const DAY = 864e5;
const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
const mondayOf = s => { const d = fromIso(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return iso(d); };
const DAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const dayLabel = (s, long) => { const d = fromIso(s); const n = DAYS_FR[d.getDay()]; return (long ? n : n.slice(0, 3)) + ' ' + d.getDate() + (long ? ' ' + MONTHS_FR[d.getMonth()] : ''); };
const relDay = s => { const t = today(); if (s === t) return 'Aujourd’hui'; if (s === addDays(t, 1)) return 'Demain'; if (s === addDays(t, -1)) return 'Hier'; return dayLabel(s, true); };

/* ---------- Stockage ---------- */
const STORE_KEY = 'popote_state_v1';
const idb = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('popote', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async get(k) { const db = await this.open(); return new Promise(res => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result); t.onerror = () => res(undefined); }); },
  async set(k, v) { const db = await this.open(); return new Promise(res => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); }); }
};

function defaultState() {
  return {
    v: 1,
    meals: [],
    list: [],
    favorites: {},
    mine: {},
    history: [],
    lastCriteria: null,
    settings: {
      servings: 2,
      colors: { ...COLOR_PRESETS.Popote },
      preset: 'Popote',
      texts: { ...DEFAULT_TEXTS },
      features: Object.fromEntries(FEATURES.map(f => [f[0], f[3]])),
      aisles: DEFAULT_AISLES.map(a => ({ ...a })),
      aisleOverrides: {},
      staples: [...DEFAULT_STAPLES],
      handFont: 'Caveat',
      spoonKey: ''
    }
  };
}
function loadState() {
  const d = defaultState();
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (!s) return d;
    s.settings = { ...d.settings, ...s.settings };
    s.settings.colors = { ...d.settings.colors, ...s.settings.colors };
    s.settings.texts = { ...d.settings.texts, ...s.settings.texts };
    s.settings.features = { ...d.settings.features, ...s.settings.features };
    for (const a of DEFAULT_AISLES) if (!s.settings.aisles.find(x => x.id === a.id)) s.settings.aisles.push({ ...a });
    return { ...d, ...s };
  } catch (e) { return d; }
}
let S = loadState();
let saveTimer;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => localStorage.setItem(STORE_KEY, JSON.stringify(S)), 80); }
const F = k => !!S.settings.features[k];
const T = k => S.settings.texts[k] ?? DEFAULT_TEXTS[k] ?? k;

/* Annuler (undo) */
let undoSnap = null;
function snapshot() { undoSnap = JSON.stringify({ meals: S.meals, list: S.list, history: S.history }); }
function undo() { if (!undoSnap) return false; const u = JSON.parse(undoSnap); Object.assign(S, u); undoSnap = null; save(); return true; }

/* ---------- Dictionnaire ingrédients ---------- */
const ING = {};      // alias anglais normalisé -> entrée
const ING_FR = {};   // nom français normalisé -> entrée
const ING_LIST = [];
for (const line of ING_RAW.trim().split('\n')) {
  const [keys, fr, aisle, emoji] = line.split('|');
  const aliases = keys.split(',').map(norm);
  const e = { key: aliases[0], fr, aisle, emoji, aliases };
  ING_LIST.push(e);
  for (const a of aliases) if (!ING[a]) ING[a] = e;
  ING_FR[norm(fr)] = e;
}
const ING_KEYS_BY_LEN = Object.keys(ING).sort((a, b) => b.length - a.length);
const FR_KW = [];
for (const line of FR_EXTRA.trim().split('\n')) {
  const [keys, aisle, emoji] = line.split('|');
  for (const k of keys.split(',')) FR_KW.push({ k: norm(k), aisle, emoji });
}
for (const e of ING_LIST) FR_KW.push({ k: norm(e.fr), aisle: e.aisle, emoji: e.emoji, e });
FR_KW.sort((a, b) => b.k.length - a.k.length);

const wordIn = (hay, needle) => (' ' + hay + ' ').includes(' ' + needle + ' ');
function singular(n) { return n.replace(/(ies)$/, 'y').replace(/(oes)$/, 'o').replace(/([^s])s$/, '$1'); }

/* Trouve l'entrée du dictionnaire pour un nom anglais */
const _lookupCache = {};
function lookupEn(name) {
  const n = norm(name);
  if (n in _lookupCache) return _lookupCache[n];
  let r = null;
  if (ING[n]) r = { e: ING[n], exact: true };
  else if (ING[singular(n)]) r = { e: ING[singular(n)], exact: true };
  else {
    // priorité au nom principal (dernier mot : « sugar snap peas » → peas), puis à n'importe quel mot-clé contenu
    for (const k of ING_KEYS_BY_LEN) if (k.length > 2 && (n.endsWith(' ' + k) || n.endsWith(' ' + k + 's'))) { r = { e: ING[k], exact: false }; break; }
    if (!r) for (const k of ING_KEYS_BY_LEN) if (k.length > 2 && wordIn(n, k)) { r = { e: ING[k], exact: false }; break; }
  }
  return (_lookupCache[n] = r);
}
/* Classe un article saisi en français */
function lookupFr(name) {
  const n = norm(name);
  const e0 = ING_FR[n] || ING_FR[n.replace(/[sx]$/, '')] || ING_FR[n + 's'];
  if (e0) return { aisle: e0.aisle, emoji: e0.emoji, e: e0 };
  for (const x of FR_KW) if (x.k.length > 2 && (wordIn(n, x.k) || wordIn(n, x.k + 's') || wordIn(n + 's', x.k))) return x;
  // Peut-être de l'anglais
  const en = lookupEn(name);
  if (en) return { aisle: en.e.aisle, emoji: en.e.emoji, e: en.e };
  return null;
}
function ingKey(name) { const l = lookupEn(name); return l && l.exact ? l.e.key : singular(norm(name)); }
function ingAisle(key, name) {
  if (S.settings.aisleOverrides[key]) return S.settings.aisleOverrides[key];
  const l = lookupEn(name); if (l) return l.e.aisle;
  const f = lookupFr(name); return f ? f.aisle : 'divers';
}
function ingEmoji(name, aisle) {
  const l = lookupEn(name); if (l) return l.e.emoji;
  const f = lookupFr(name); if (f) return f.emoji;
  const a = S.settings.aisles.find(x => x.id === aisle); return a ? a.emoji : '🛒';
}
function ingFr(name) {
  const l = lookupEn(name);
  if (l && l.exact) return l.e.fr;
  if (F('translate') && TR.get('i:' + norm(name))) return TR.get('i:' + norm(name));
  if (F('translate')) TR.want('i:' + norm(name), name);
  return name;
}

/* ---------- Traduction en ligne (avec cache) ---------- */
const TR = {
  cache: JSON.parse(localStorage.getItem('popote_tr') || '{}'),
  queue: new Map(), busy: false, listeners: new Set(), failed: 0,
  get(k) { return this.cache[k]; },
  want(k, text) { if (this.cache[k] || this.queue.has(k) || !text) return; this.queue.set(k, text); this.kick(); },
  kick() { clearTimeout(this._t); this._t = setTimeout(() => this.flush(), 250); },
  persist() { clearTimeout(this._p); this._p = setTimeout(() => { try { localStorage.setItem('popote_tr', JSON.stringify(this.cache)); } catch (e) { this.cache = {}; } }, 500); },
  async flush() {
    if (this.busy || !this.queue.size || !F('translate') || !navigator.onLine) return;
    this.busy = true;
    const batch = []; let len = 0;
    for (const [k, t] of this.queue) { if (len + t.length > 1400 && batch.length) break; batch.push([k, t]); len += t.length + 1; }
    batch.forEach(([k]) => this.queue.delete(k));
    try {
      const out = await translateLines(batch.map(b => b[1]));
      batch.forEach(([k], i) => { if (out[i]) this.cache[k] = out[i]; });
      this.persist();
      this.listeners.forEach(fn => fn(batch.map(b => b[0])));
    } catch (e) { this.failed++; }
    this.busy = false;
    if (this.queue.size && this.failed < 4) this.kick();
  }
};
async function gtx(text) {
  const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fr&dt=t&q=' + encodeURIComponent(text);
  const r = await fetch(url); if (!r.ok) throw new Error('gtx ' + r.status);
  const j = await r.json(); return j[0].map(x => x[0]).join('');
}
async function mymemory(text) {
  const r = await fetch('https://api.mymemory.translated.net/get?langpair=en|fr&q=' + encodeURIComponent(text));
  const j = await r.json(); if (j.responseStatus !== 200 || j.quotaFinished || /MYMEMORY WARNING/i.test(j.responseData?.translatedText || '')) throw new Error('mm');
  return j.responseData.translatedText;
}
async function translateLines(lines) {
  try {
    const out = (await gtx(lines.join('\n'))).split('\n');
    if (out.length === lines.length) return out.map(s => s.trim());
  } catch (e) { /* repli */ }
  const res = [];
  for (const l of lines) { try { res.push(l.length < 480 ? await mymemory(l) : l); } catch (e) { res.push(null); } }
  return res;
}
async function translateLong(text) {
  const paras = text.split(/\n+/).map(s => s.trim()).filter(Boolean);
  const chunks = []; let cur = '';
  for (const p of paras) { if ((cur + '\n' + p).length > 1100 && cur) { chunks.push(cur); cur = p; } else cur = cur ? cur + '\n' + p : p; }
  if (cur) chunks.push(cur);
  const out = [];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (const c of chunks) {
    try { out.push(await gtx(c)); continue; } catch (e) { await wait(900); }
    try { out.push(await gtx(c)); }
    catch (e) {
      const sentences = c.match(/[^.!?\n]+[.!?]*\n?/g) || [c];
      let part = '', acc = [];
      for (const s of sentences) { if ((part + s).length > 450 && part) { acc.push(part); part = s; } else part += s; }
      if (part) acc.push(part);
      const tr = []; for (const a of acc) { try { tr.push(await mymemory(a)); } catch (e2) { tr.push(a); } }
      out.push(tr.join(' '));
    }
  }
  return out.join('\n');
}
function titleFr(r) {
  if (!r) return '';
  if (r.nameFr) return r.nameFr;
  if (!F('translate')) return r.name;
  const k = 't:' + r.name; const t = TR.get(k);
  if (t) return t; TR.want(k, r.name); return r.name;
}

/* ---------- Mesures & quantités ---------- */
const UNIT_RULES = [
  [/^(kilograms?|kilos?|kgs?)\b/, 'g', 1000], [/^(grams?|grammes?|gms?|gr|g)\b/, 'g', 1], [/^mg\b/, 'g', 0.001],
  [/^(millilit(re|er)s?|ml)\b/, 'ml', 1], [/^cl\b/, 'ml', 10], [/^dl\b/, 'ml', 100], [/^(lit(re|er)s?|l)\b/, 'ml', 1000],
  [/^(fl\.? ?oz|fluid ounces?)\b/, 'ml', 29.6],
  [/^(tablespoons?|tbsp?s?\.?|tblsp|tbls|tbl|tbs)\b/, 'cas', 1], [/^(teaspoons?|tsps?\.?|tspn)\b/, 'cac', 1],
  [/^cups?\b/, 'cup', 1], [/^(pounds?|lbs?)\b/, 'g', 453.6], [/^(ounces?|oz)\b/, 'g', 28.35], [/^pints?\b/, 'ml', 568],
  [/^(cloves?)\b/, 'gousse', 1], [/^(cans?|tins?)\b/, 'boite', 1], [/^pinch(es)?\b/, 'pincee', 1], [/^dash(es)?\b/, 'trait', 1],
  [/^handfuls?\b/, 'poignee', 1], [/^slices?\b/, 'tranche', 1], [/^bunch(es)?\b/, 'botte', 1], [/^sprigs?\b/, 'brin', 1],
  [/^sticks?\b/, 'baton', 1], [/^(leaves|leaf)\b/, 'feuille', 1], [/^(packets?|packs?|packages?|sachets?|bags?)\b/, 'paquet', 1],
  [/^jars?\b/, 'bocal', 1], [/^bottles?\b/, 'bouteille', 1], [/^(pieces?|pcs)\b/, 'piece', 1], [/^fillets?\b/, 'filet', 1],
  [/^cm\b/, 'cm', 1], [/^inch(es)?\b/, 'cm', 2.5], [/^heads?\b/, 'tete', 1], [/^stalks?\b/, 'branche', 1], [/^sheets?\b/, 'feuille', 1],
  [/^knobs?\b/, 'g', 15], [/^(large|medium|small|whole|big|lge|med)\b/, 'piece', 1]
];
const UNIT_FR = {
  g: ['g', 'g'], ml: ['ml', 'ml'], cas: ['c. à s.', 'c. à s.'], cac: ['c. à c.', 'c. à c.'], cup: ['tasse', 'tasses'],
  gousse: ['gousse', 'gousses'], boite: ['boîte', 'boîtes'], pincee: ['pincée', 'pincées'], trait: ['trait', 'traits'],
  poignee: ['poignée', 'poignées'], tranche: ['tranche', 'tranches'], botte: ['botte', 'bottes'], brin: ['brin', 'brins'],
  baton: ['bâton', 'bâtons'], feuille: ['feuille', 'feuilles'], paquet: ['paquet', 'paquets'], bocal: ['bocal', 'bocaux'],
  bouteille: ['bouteille', 'bouteilles'], piece: ['', ''], filet: ['filet', 'filets'], cm: ['cm', 'cm'], tete: ['tête', 'têtes'],
  branche: ['branche', 'branches']
};
const CUP_G = [['icing sugar', 120], ['brown sugar', 200], ['sugar', 200], ['flour', 125], ['rice', 185], ['butter', 225], ['oats', 90],
  ['cheese', 100], ['parmesan', 100], ['nuts', 140], ['almond', 140], ['chocolate', 170], ['breadcrumb', 60], ['cocoa', 100], ['coconut', 80], ['raisins', 150], ['spinach', 30], ['peas', 145], ['lentil', 190], ['quinoa', 170], ['couscous', 180], ['berries', 150]];
const CUP_PIECE = /\b(onions?|tomato(es)?|peppers?|carrots?|potato(es)?|apples?|courgettes?|zucchini|cucumbers?|aubergines?|eggplants?|leeks?|shallots?|celery)\b/;
const CUP_BUNCH = /\b(parsley|coriander|cilantro|basil|mint|dill|chives|spring onions?|scallions?|green onions?)\b/;
CUP_G.push(['mushroom', 70], ['cabbage', 90], ['kale', 70], ['lettuce', 50], ['broccoli', 90], ['cauliflower', 100], ['corn', 160], ['beans', 180], ['chickpea', 165], ['chicken', 140], ['beef', 150], ['prawn', 150], ['pasta', 100], ['macaroni', 100], ['noodle', 100]);
const FRAC = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125, '⅜': .375 };

function parseMeasure(measure, ingName) {
  let s = (measure || '').toLowerCase().replace(/[½¼¾⅓⅔⅛⅜]/g, c => ' ' + FRAC[c] + ' ').replace(/,(\d)/g, '.$1').trim();
  if (!s) return { q: null, u: '', txt: '' };
  let q = null;
  const numRe = /^\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/;
  const toNum = t => t.includes('/') ? (([a, b]) => +a / +b)(t.split('/').map(x => x.trim())) : +t;
  let m = s.match(numRe);
  if (m) {
    q = toNum(m[1]); s = s.slice(m[0].length);
    const m2 = s.match(/^\s+(\d+(?:\.\d+)?\s*\/\s*\d+|0?\.\d+)/); // "1 1/2"
    if (m2 && toNum(m2[1]) < 1) { q += toNum(m2[1]); s = s.slice(m2[0].length); }
    const m3 = s.match(/^\s*(?:-|–|to|or)\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/); // plage 2-3
    if (m3) { q = Math.max(q, toNum(m3[1])); s = s.slice(m3[0].length); }
  }
  s = s.trim().replace(/^of\s+/, '');
  let u = q !== null ? 'piece' : '';
  for (const [re, unit, mul] of UNIT_RULES) {
    const mm = s.match(re);
    if (mm) {
      if (q === null) q = unit === 'pincee' || unit === 'trait' || unit === 'poignee' || unit === 'g' ? 1 : null;
      if (q !== null) q *= mul;
      u = unit; s = s.slice(mm[0].length).trim().replace(/^(of|\/)\s*/, '');
      if (unit === 'g' && mul === 15) u = 'g';
      break;
    }
  }
  if (q !== null && u === 'cup' && F('metric')) {
    const n = norm(ingName); const c = CUP_G.find(([k]) => n.includes(k));
    const l = lookupEn(ingName);
    if (/stock|broth|milk|water|juice|cream|wine|oil|sauce|vinegar|syrup|beer|yogh?urt/.test(n)) { q *= 240; u = 'ml'; }
    else if (c) { q *= c[1]; u = 'g'; }
    else if (CUP_PIECE.test(n)) { u = 'piece'; }
    else if (CUP_BUNCH.test(n)) { u = 'botte'; q = Math.max(q, 0.5); }
    else if (l && ['leg', 'viande', 'poisson', 'fromage', 'charc', 'apero'].includes(l.e.aisle)) { q *= 130; u = 'g'; }
    else { q *= 240; u = 'ml'; }
  }
  // "400g can" → la boîte de 400 g : on garde le poids
  s = s.replace(/^(can|tin|jar|tins|cans)\b/, '').trim();
  return { q, u, txt: s };
}
function descFr(txt) {
  const n = (txt || '').toLowerCase().trim().replace(/[()]/g, '');
  if (!n) return '';
  if (DESCRIPTORS[n]) return DESCRIPTORS[n];
  if (!F('translate')) return n;
  const k = 'd:' + n; if (TR.get(k)) return TR.get(k); TR.want(k, n); return n;
}
function niceNum(q, u) {
  if (q === null || q === undefined || isNaN(q)) return '';
  if (u === 'g' || u === 'ml') {
    if (q >= 1000) return (Math.round(q / 100) / 10).toString().replace('.', ',') + (u === 'g' ? ' kg' : ' l');
    if (u === 'ml' && q >= 100) return (Math.round(q / 10)) + ' cl';
    const r = q < 10 ? Math.round(q * 2) / 2 : q < 100 ? Math.round(q / 5) * 5 : Math.round(q / 10) * 10;
    return String(r).replace('.', ',') + ' ' + u;
  }
  const whole = Math.floor(q + 1e-6), frac = q - whole;
  const fr = frac < 0.13 ? '' : frac < 0.38 ? '¼' : frac < 0.63 ? '½' : frac < 0.88 ? '¾' : '';
  const w = frac >= 0.88 ? whole + 1 : whole;
  const num = (w ? w : '') + fr || (q > 0 ? '¼' : '0');
  const lab = UNIT_FR[u] ? UNIT_FR[u][q > 1 ? 1 : 0] : u;
  return lab ? num + ' ' + lab : num;
}
function scaledIngredients(recipe, servings) {
  const f = servings / (recipe.serv || 4);
  return recipe.ings.map(i => {
    const p = parseMeasure(i.m, i.n);
    if (i.fr) { // ingrédient écrit en français (recettes en ligne FR, recettes perso)
      const q = p.q !== null ? p.q * f : null;
      const qty = q !== null ? niceNum(p.u === 'piece' || p.u === '' ? Math.round(q * 4) / 4 : q, p.u) : '';
      const l = lookupFr(i.n);
      const key = l && l.e ? l.e.key : 'fr:' + singular(norm(i.n));
      const aisle = S.settings.aisleOverrides[key] || (l ? l.aisle : 'divers');
      const emoji = l ? l.emoji : (S.settings.aisles.find(a => a.id === aisle) || {}).emoji || '🛒';
      return { en: l && l.e ? l.e.key : '', key, fr: i.n, q, u: p.u, qty, desc: '', aisle, emoji, raw: i.m };
    }
    const q = p.q !== null ? p.q * f : null;
    let qty = q !== null ? niceNum(p.u === 'piece' || p.u === '' ? Math.round(q * 4) / 4 : q, p.u) : '';
    const desc = descFr(p.txt);
    const key = ingKey(i.n);
    return { en: i.n, key, fr: ingFr(i.n), q, u: p.u, qty, desc, aisle: ingAisle(key, i.n), emoji: ingEmoji(i.n), raw: i.m };
  });
}

/* ---------- Base de recettes (TheMealDB + Spoonacular) ---------- */
const DB = { recipes: [], byId: new Map(), loaded: false, loading: false, progress: 0, error: null, updated: 0 };
function estimateTime(instr, n) {
  let sum = 0; const re = /(\d+(?:\.\d+)?)\s*(?:-|–|to|à)?\s*(\d+)?\s*(hours?|hrs?|heures?|minutes?|mins?)\b/gi; let m;
  while ((m = re.exec(instr || ''))) { const v = +(m[2] || m[1]); sum += /^h/i.test(m[3]) ? v * 60 : v; }
  const prep = 8 + n * 1.2;
  let t = sum ? sum * 0.85 + prep : 20 + n * 2;
  if (/overnight|marinate for \d+ hours|over night/i.test(instr || '')) t = Math.max(t, 60);
  return clamp(Math.round(t / 5) * 5, 10, 300);
}
function fromMealDB(m) {
  const ings = [];
  for (let i = 1; i <= 20; i++) { const n = (m['strIngredient' + i] || '').trim(); if (n) ings.push({ n, m: (m['strMeasure' + i] || '').trim() }); }
  return {
    id: 'm' + m.idMeal, src: 'mealdb', name: m.strMeal.trim(), cat: m.strCategory || '', area: m.strArea || m.strCountry || '',
    img: m.strMealThumb, instr: (m.strInstructions || '').replace(/\r/g, ''), tags: m.strTags || '', yt: m.strYoutube || '',
    link: m.strSource || '', ings, serv: 4, time: estimateTime(m.strInstructions, ings.length), est: true
  };
}
async function loadRecipes(force) {
  if (DB.loading) return;
  DB.loading = true; DB.error = null;
  const cached = await idb.get('mealdb').catch(() => null);
  if (cached && cached.recipes) { setRecipes(cached.recipes); DB.updated = cached.time; }
  const stale = !cached || Date.now() - cached.time > 7 * DAY;
  if ((force || stale) && navigator.onLine) {
    try {
      const letters = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');
      const all = []; let done = 0;
      const worker = async () => {
        while (letters.length) {
          const l = letters.shift();
          const r = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?f=' + l);
          const j = await r.json(); if (j.meals) all.push(...j.meals.map(fromMealDB));
          DB.progress = ++done / 36; emit('dbprogress');
        }
      };
      await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
      const uniq = [...new Map(all.map(r => [r.id, r])).values()];
      if (uniq.length > 50) { setRecipes(uniq); DB.updated = Date.now(); await idb.set('mealdb', { time: DB.updated, recipes: uniq }); }
    } catch (e) { DB.error = 'Connexion impossible – recettes en cache utilisées.'; }
  } else if (!cached && !navigator.onLine) DB.error = 'Hors ligne : connectez-vous une première fois pour charger les recettes.';
  DB.loading = false; DB.loaded = true; emit('db');
}
const CLASSICS = buildClassics();
const ONLINE = new Map(); // recettes trouvées en ligne pendant la session
function setRecipes(list) {
  if (list) DB.base = list;
  DB.recipes = [...Object.values(S.mine || {}), ...CLASSICS, ...(DB.base || [])]; DB.byId = new Map(DB.recipes.map(r => [r.id, r]));
  for (const f of Object.values(S.favorites)) if (f && !DB.byId.has(f.id)) DB.byId.set(f.id, f);
}
setRecipes([]);

/* Photos des classiques : récupérées une fois sur Wikipédia depuis le téléphone, puis gardées */
async function loadClassicImages() {
  let cache = {};
  try { cache = JSON.parse(localStorage.getItem('popote_cimg') || '{}'); } catch (e) { }
  const apply = () => { for (const r of CLASSICS) if (cache[r.wiki]) r.img = cache[r.wiki]; };
  apply();
  const todo = [...new Set(CLASSICS.filter(r => !(r.wiki in cache)).map(r => r.wiki))];
  if (!todo.length || !navigator.onLine) return;
  for (const lang of ['fr', 'en']) {
    const titles = todo.filter(t => lang === 'en' ? t.startsWith('en:') : !t.startsWith('en:')).map(t => t.replace(/^en:/, ''));
    for (let i = 0; i < titles.length; i += 40) {
      const chunk = titles.slice(i, i + 40);
      try {
        const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=640&titles=` + encodeURIComponent(chunk.join('|'));
        const j = await (await fetch(url)).json();
        const back = {};
        for (const n of [...(j.query.normalized || []), ...(j.query.redirects || [])]) back[n.to] = back[n.from] || n.from;
        const found = {};
        for (const p of Object.values(j.query.pages || {})) if (p.thumbnail) { let t = p.title; let k = 0; while (back[t] && k++ < 3) t = back[t]; found[t] = p.thumbnail.source; found[p.title] = p.thumbnail.source; }
        for (const t of chunk) cache[(lang === 'en' ? 'en:' : '') + t] = found[t] || '';
      } catch (e) { /* on réessaiera au prochain lancement */ }
    }
  }
  try { localStorage.setItem('popote_cimg', JSON.stringify(cache)); } catch (e) { }
  apply(); emit('cimg');
}

/* Styles : plat complet, healthy, réconfortant, classique, ingrédients faciles */
const AROMATIC = /\b(onions?|garlic|ginger|parsley|coriander|cilantro|basil|mint|thyme|rosemary|bay|dill|chives|lemons?|limes?|chill?i(es)?|shallots?|scallions?|sage|tarragon|lemongrass|spring onions?)\b/;
const EURO = new Set(['Française', 'Belge', 'Italienne', 'Espagnole', 'Britannique', 'Irlandaise', 'Néerlandaise', 'Allemande', 'Suisse', 'Autrichienne', 'Portugaise', 'Grecque', 'Polonaise', 'Américaine', 'Canadienne']);
const _styles = new WeakMap();
function styleSet(r) {
  if (_styles.has(r)) return _styles.get(r);
  const s = new Set(r.styles || []);
  if (r.src === 'classic') s.add('easy');
  else {
    const rows = r.ings.map(i => ({ n: norm(i.n), l: lookupEn(i.n) }));
    const aisle = x => x.l ? x.l.e.aisle : null;
    const protein = rows.some(x => ['viande', 'poisson', 'charc'].includes(aisle(x)) || /\b(eggs?|tofu|chickpeas|lentils|beans|paneer|halloumi)\b/.test(x.n));
    const starch = rows.some(x => (aisle(x) === 'pates' && !/sauce|passata|tomato|pesto|puree/.test(x.n)) || /\b(potato(es)?|bread|baguette|tortillas?|noodles|gnocchi|couscous|quinoa|rice|pasta|spaghetti|naan|pitta)\b/.test(x.n));
    const veg = rows.filter(x => (aisle(x) === 'leg' && !AROMATIC.test(x.n)) || /\b(peas|spinach|sweetcorn|green beans|broccoli)\b/.test(x.n)).length;
    const unknown = rows.filter(x => !x.l).length, monde = rows.filter(x => aisle(x) === 'monde').length;
    const heavy = rows.filter(x => /\b(double cream|heavy cream|cream|butter|cheese|cheddar|parmesan|mozzarella|bacon|sausages?|pastry|sugar|mayonnaise|lard|suet|chips|condensed)\b/.test(x.n)).length + (/deep[- ]?fr|deep fat/i.test(r.instr) ? 2 : 0);
    const main = TYPE_TEST.main(r);
    if (main && protein && starch && veg >= 1) s.add('complete');
    if (main && veg >= 2 && heavy <= 1) s.add('healthy');
    if (main && /stew|casserole|gratin|bake|pie\b|lasagn|mash|pur[ée]e|soup|chili|risotto|macaroni|bourguignon|hotpot|roast|braise|meatball|sausage|shepherd|cottage|goulash|parmentier|curry|pot\b/i.test(r.name)) s.add('comfort');
    if (unknown === 0 && monde === 0) s.add('easy');
    if (main && s.has('easy') && r.ings.length <= 11 && EURO.has((cuisineOf(r) || [])[0])) s.add('classic');
  }
  _styles.set(r, s); return s;
}
function getRecipe(id) {
  return DB.byId.get(id) || (S.mine || {})[id] || ONLINE.get(id) || S.favorites[id] || (S.meals.find(m => m.recipe.id === id) || {}).recipe || SPOON.cache.get(id);
}
const cuisineOf = r => CUISINES[r.area] || (r.area ? [r.area, ''] : null);
function cuisineList() {
  const seen = new Map();
  for (const r of DB.recipes) { const c = cuisineOf(r); if (c) seen.set(c[0], { label: c[0], cc: c[1], n: (seen.get(c[0])?.n || 0) + 1 }); }
  return [...seen.values()].sort((a, b) => b.n - a.n);
}

/* Spoonacular (optionnel) */
const SPOON = {
  cache: new Map(),
  typeMap: { main: 'main course', starter: 'appetizer', side: 'side dish', dessert: 'dessert', breakfast: 'breakfast', soup: 'soup' },
  async search(c) {
    const key = S.settings.spoonKey; if (!key || !F('spoon') || !navigator.onLine) return [];
    const p = new URLSearchParams({ apiKey: key, number: '60', addRecipeInformation: 'true', fillIngredients: 'true', instructionsRequired: 'true', sort: 'popularity' });
    const enTerms = t => t.map(x => frToEn(x)[0] || x).join(',');
    if (c.keyword) p.set('query', c.keyword);
    const type = c.types.find(t => this.typeMap[t]); if (type) p.set('type', this.typeMap[type]);
    if (c.types.includes('vegan')) p.set('diet', 'vegan'); else if (c.types.includes('veggie')) p.set('diet', 'vegetarian');
    const meat = { chicken: 'chicken', beef: 'beef', pork: 'pork', lamb: 'lamb', fish: 'fish', pasta: 'pasta', rice: 'rice' };
    const inc = [...c.include.map(x => frToEn(x)[0] || x), ...c.types.filter(t => meat[t]).map(t => meat[t])];
    if (inc.length) p.set('includeIngredients', inc.join(','));
    if (c.exclude.length) p.set('excludeIngredients', enTerms(c.exclude));
    if (c.maxTime) p.set('maxReadyTime', c.maxTime);
    if (c.cuisines.length) {
      const back = Object.entries(CUISINES).filter(([k, v]) => c.cuisines.includes(v[0])).map(([k]) => k);
      p.set('cuisine', back.join(','));
    }
    const r = await fetch('https://api.spoonacular.com/recipes/complexSearch?' + p);
    if (!r.ok) throw new Error('Spoonacular ' + r.status);
    const j = await r.json();
    return (j.results || []).map(x => {
      const rec = {
        id: 's' + x.id, src: 'spoon', name: x.title, cat: (x.dishTypes || [])[0] || '', area: (x.cuisines || [])[0] || '',
        img: x.image, serv: x.servings || 4, time: x.readyInMinutes || 30, est: false, link: x.sourceUrl || '', yt: '', tags: (x.diets || []).join(','),
        instr: (x.analyzedInstructions?.[0]?.steps || []).map(s => s.step).join('\n') || (x.instructions || '').replace(/<[^>]+>/g, ''),
        ings: (x.extendedIngredients || []).map(i => ({ n: i.nameClean || i.name, m: i.measures?.metric ? `${+i.measures.metric.amount.toFixed(2)} ${i.measures.metric.unitShort}` : `${i.amount} ${i.unit}` })),
        veg: x.vegetarian, vegan: x.vegan
      };
      this.cache.set(rec.id, rec); return rec;
    });
  }
};

/* ---------- Recherche ---------- */
function frToEn(term) {
  const n = norm(term); const out = new Set();
  if (ING_FR[n]) ING_FR[n].aliases.forEach(a => out.add(a));
  for (const e of ING_LIST) if (norm(e.fr).includes(n) && n.length > 2) e.aliases.slice(0, 3).forEach(a => out.add(a));
  if (ING[n] || !out.size) out.add(n);
  for (const [k, v] of Object.entries(TR.cache)) if (k.startsWith('i:') && norm(v).includes(n) && n.length > 2) out.add(k.slice(2));
  return [...out];
}
const MEAT_AISLES = new Set(['viande', 'poisson', 'charc']);
/* Ce qui n'est pas un vrai plat : pains, sauces, boissons, biscuits… */
const NOT_DISH = /\b(breads?|naan|pitta|pita|flatbreads?|chapati|paratha|dough|simit|bagels?|pretzels?|chutney|jam|marmalade|pickles?|syrup|smoothie|drink|juice|lemonade|punch|tea|coffee|biscuits?|cookies?|cakes?|muffins?|scones?|cupcakes?|brownies?|fudge|toffee|candy|sweets|crackers?|dip|spread|seasoning|spice mix|porridge|bread pudding)\s*$/i;
function isVeg(r) {
  if (r.veg !== undefined) return r.veg;
  if (r.cat === 'Vegetarian' || r.cat === 'Vegan') return true;
  if (['Beef', 'Chicken', 'Lamb', 'Pork', 'Seafood', 'Goat'].includes(r.cat)) return false;
  return !r.ings.some(i => { const l = lookupEn(i.n); return (l && MEAT_AISLES.has(l.e.aisle)) || /stock|gelatin|anchov|fish sauce|worcestershire/i.test(i.n) && !/vegetable stock/i.test(i.n); });
}
function hasIng(r, terms) { return r.ings.some(i => { const n = norm(i.n); return terms.some(t => n.includes(t)); }); }
const TYPE_TEST = {
  main: r => !['Dessert', 'Breakfast', 'Side', 'Starter'].includes(r.cat) && !/dessert|breakfast|side dish|appetizer|snack|drink|sauce/i.test(r.cat) && (r.src === 'classic' || !NOT_DISH.test(r.name)),
  chicken: r => r.cat === 'Chicken' || hasIng(r, ['chicken']),
  beef: r => r.cat === 'Beef' || hasIng(r, ['beef', 'steak', 'brisket', 'oxtail']),
  pork: r => r.cat === 'Pork' || hasIng(r, ['pork', 'bacon', 'ham', 'sausage', 'chorizo', 'pancetta']),
  lamb: r => r.cat === 'Lamb' || r.cat === 'Goat' || hasIng(r, ['lamb']),
  fish: r => r.cat === 'Seafood' || hasIng(r, ['salmon', 'cod', 'prawn', 'shrimp', 'tuna', 'fish', 'haddock', 'mussel', 'squid', 'mackerel', 'crab', 'scallop', 'sea bass', 'trout']),
  pasta: r => r.cat === 'Pasta' || hasIng(r, ['spaghetti', 'penne', 'pasta', 'linguine', 'tagliatelle', 'fusilli', 'lasagne', 'macaroni', 'farfalle', 'rigatoni', 'noodle', 'orzo', 'gnocchi']),
  rice: r => hasIng(r, ['rice']) && !hasIng(r, ['rice vinegar', 'rice noodle', 'rice wine']) || /risotto|paella|biryani/i.test(r.name),
  veggie: r => isVeg(r),
  vegan: r => r.vegan !== undefined ? r.vegan : (r.cat === 'Vegan' || (isVeg(r) && !hasIng(r, ['egg', 'milk', 'butter', 'cream', 'cheese', 'yogurt', 'yoghurt', 'honey', 'parmesan', 'mozzarella', 'feta', 'ghee']))),
  soup: r => /soup|broth|chowder|bisque|ramen|pho|stew|velout|potage/i.test(r.name + ' ' + r.cat),
  starter: r => r.cat === 'Starter' || /appetizer|starter|salad/i.test(r.cat),
  side: r => r.cat === 'Side' || /side dish/i.test(r.cat),
  breakfast: r => r.cat === 'Breakfast' || /breakfast/i.test(r.cat),
  dessert: r => r.cat === 'Dessert' || /dessert/i.test(r.cat)
};
function difficulty(r) { const n = r.ings.length; return n <= 8 && r.time <= 35 ? 1 : n >= 14 || r.time > 90 ? 3 : 2; }
const DIFF_LABEL = ['', 'Facile', 'Moyen', 'Élaboré'];

function newCriteria() { return { types: ['main'], styles: [], cuisines: [], maxTime: 0, easy: false, include: [], exclude: [], keyword: '', favOnly: false, sort: 'mix' }; }

function searchLocal(c, pool) {
  const recent = F('avoidRecent') ? new Set(S.history.filter(h => Date.now() - h.t < 21 * DAY).map(h => h.id)) : new Set();
  const inc = c.include.map(t => ({ t: norm(t), en: frToEn(t) }));
  const exc = c.exclude.map(t => ({ t: norm(t), en: frToEn(t) }));
  const kw = norm(c.keyword); const kwEn = kw ? frToEn(c.keyword) : [];
  const src = pool || (c.favOnly ? Object.values(S.favorites) : DB.recipes);
  const matchIng = (r, x) => r.ings.some(i => { const n = norm(i.n); return x.en.some(e => n.includes(e)) || norm(i.fr ? i.n : ingFr(i.n)).includes(x.t); });
  let res = src.filter(r => {
    if (!r) return false;
    if (c.types.length) {
      const main = c.types.includes('main'); const others = c.types.filter(t => t !== 'main');
      if (main && !TYPE_TEST.main(r) && !others.some(t => ['dessert', 'breakfast', 'side', 'starter'].includes(t) && TYPE_TEST[t](r))) return false;
      if (others.length && !others.some(t => TYPE_TEST[t] && TYPE_TEST[t](r))) return false;
    }
    if (c.styles && c.styles.length) { const st = styleSet(r); if (!c.styles.every(s => st.has(s))) return false; }
    if (c.cuisines.length) { const cu = cuisineOf(r); if (!cu || !c.cuisines.includes(cu[0])) return false; }
    if (c.maxTime && r.time > c.maxTime) return false;
    if (c.easy && difficulty(r) > 1) return false;
    for (const x of inc) if (!matchIng(r, x)) return false;
    for (const x of exc) if (matchIng(r, x)) return false;
    if (kw) {
      const hay = norm(r.name + ' ' + titleFr(r) + ' ' + r.tags + ' ' + r.cat + ' ' + (CATS[r.cat] || '') + ' ' + ((cuisineOf(r) || [])[0] || '') + ' ' + r.area);
      if (!hay.includes(kw) && !kwEn.some(k => hay.includes(k)) && !r.ings.some(i => kwEn.some(k => norm(i.n).includes(k)))) return false;
    }
    return true;
  });
  const fresh = res.filter(r => !recent.has(r.id)); if (fresh.length >= 6) res = fresh;
  if (c.sort === 'fast') res.sort((a, b) => a.time - b.time);
  else if (c.sort === 'few') res.sort((a, b) => a.ings.length - b.ings.length);
  else if (c.sort === 'az') res.sort((a, b) => titleFr(a).localeCompare(titleFr(b), 'fr'));
  else {
    // Mélangé, mais favoris puis classiques d'abord (tri stable : le mélange est gardé dans chaque groupe)
    const cf = F('classicsFirst');
    const rank = r => (S.favorites[r.id] ? 4 : 0) + (cf && r.src === 'classic' ? 2 : 0) + (cf && styleSet(r).has('classic') ? 1 : 0);
    shuffle(res); res.sort((a, b) => rank(b) - rank(a));
  }
  return res;
}

/* ---------- Planning ---------- */
function snapshotRecipe(r) { const { id, src, name, nameFr, fr, emoji, cat, area, img, instr, tags, yt, link, ings, serv, time, est, veg, vegan } = r; return { id, src, name, nameFr: nameFr || TR.get('t:' + name), fr, emoji, cat, area, img, instr, tags, yt, link, ings, serv, time, est, veg, vegan }; }
function addMeal(recipe, { date = null, servings = S.settings.servings, slot = null } = {}) {
  const meal = { id: uid(), recipe: snapshotRecipe(recipe), servings, date, slot, cooked: false, inList: false, created: Date.now() };
  S.meals.push(meal);
  S.history.push({ id: recipe.id, t: Date.now() }); S.history = S.history.slice(-200);
  save(); return meal;
}
function removeMeal(id) {
  snapshot();
  removeMealFromList(id);
  S.meals = S.meals.filter(m => m.id !== id); save();
}
function moveMeal(id, date) { const m = S.meals.find(x => x.id === id); if (m) { m.date = date; save(); } }
function setMealServings(id, n) {
  const m = S.meals.find(x => x.id === id); if (!m) return;
  m.servings = n;
  if (m.inList) { const keys = m.listKeys ? new Set(m.listKeys) : null; removeMealFromList(id, true); addMealToList(m, keys); }
  save();
}

/* ---------- Liste de courses ---------- */
function isStaple(key, fr) { const s = S.settings.staples.map(norm); return s.includes(key) || s.includes(norm(fr)); }
function mealIngredientRows(meal) {
  return scaledIngredients(meal.recipe, meal.servings).map(i => ({ ...i, staple: isStaple(i.key, i.fr) }));
}
function addMealToList(meal, onlyKeys) {
  const rows = mealIngredientRows(meal);
  let n = 0; const keys = [];
  for (const r of rows) {
    if (onlyKeys ? !onlyKeys.has(r.key) : (F('staples') && r.staple)) continue;
    addContribution(r.key, r.fr, r.en, { mealId: meal.id, label: titleFr(meal.recipe), q: r.q, u: r.u, txt: r.q === null ? (r.desc || r.raw) : '' }, { aisle: r.aisle, emoji: r.emoji });
    n++; keys.push(r.key);
  }
  meal.inList = true; meal.listKeys = keys; save();
  return n;
}
function addRecipeToList(recipe, servings, onlyKeys) {
  const pseudo = { id: 'r' + uid(), recipe: snapshotRecipe(recipe), servings };
  return addMealToList(pseudo, onlyKeys);
}
function addContribution(key, fr, en, contrib, meta) {
  let item = S.list.find(i => i.key === key && !i.checked) || S.list.find(i => i.key === key);
  if (item && item.checked) { item.checked = false; item.contribs = item.contribs.filter(c => !c.done); }
  if (!item) {
    const aisle = (meta && meta.aisle) || ingAisle(key, en || fr);
    item = { id: uid(), key, name: fr, en, aisle, emoji: (meta && meta.emoji) || ingEmoji(en || fr, aisle), contribs: [], checked: false, manual: false, added: Date.now() };
    S.list.push(item);
  }
  item.contribs.push(contrib);
}
function addManualItem(text) {
  text = text.trim(); if (!text) return null;
  // "2 kg pommes" / "pommes x3"
  let qtyTxt = '';
  const m = text.match(/^(\d+(?:[.,]\d+)?\s*(?:kg|g|l|cl|ml|x|×|pcs?|paquets?|boîtes?|bouteilles?)?)\s+(.+)$/i) || text.match(/^(.+?)\s+(x\s*\d+|×\s*\d+)$/i);
  let name = text;
  if (m) { if (/^\d/.test(m[1])) { qtyTxt = m[1]; name = m[2]; } else { name = m[1]; qtyTxt = m[2]; } }
  const key = 'fr:' + norm(name);
  const f = lookupFr(name);
  const aisle = S.settings.aisleOverrides[key] || (f ? f.aisle : 'divers');
  const emoji = f ? f.emoji : (S.settings.aisles.find(a => a.id === aisle) || {}).emoji || '🛒';
  const nice = name.charAt(0).toUpperCase() + name.slice(1);
  let item = S.list.find(i => !i.checked && (i.key === key || norm(i.name) === norm(name)));
  if (item) { if (qtyTxt) item.contribs.push({ mealId: null, label: '', q: null, u: '', txt: qtyTxt }); }
  else { item = { id: uid(), key, name: nice, en: '', aisle, emoji, contribs: qtyTxt ? [{ mealId: null, label: '', q: null, u: '', txt: qtyTxt }] : [], checked: false, manual: true, added: Date.now() }; S.list.push(item); }
  save(); return item;
}
function removeMealFromList(mealId, all) {
  for (const it of S.list) it.contribs = it.contribs.filter(c => c.mealId !== mealId || (it.checked && !all));
  S.list = S.list.filter(it => it.manual || it.contribs.length || it.checked);
  const m = S.meals.find(x => x.id === mealId); if (m) m.inList = false;
}
function itemQty(item) {
  const sums = {}; const txts = [];
  for (const c of item.contribs) {
    if (c.q !== null && c.q !== undefined && c.u !== undefined) sums[c.u] = (sums[c.u] || 0) + c.q;
    else if (c.txt) txts.push(c.txt);
  }
  const parts = Object.entries(sums).map(([u, q]) => niceNum(u === 'piece' || u === '' ? Math.ceil(q * 2) / 2 : q, u));
  if (!parts.length) return [...new Set(txts.filter(t => /\d/.test(t)))].slice(0, 2).join(', ');
  return parts.join(' + ');
}
function itemSources(item) { return [...new Set(item.contribs.map(c => c.label).filter(Boolean))]; }

/* ---------- Bus d'événements ---------- */
const listeners = {};
function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); }
function emit(ev, d) { (listeners[ev] || []).forEach(fn => fn(d)); }
