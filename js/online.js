/* Popote – recherche d'un plat précis : dans l'app, en ligne (Wikilivres FR + EN), ou recette perso */
'use strict';

/* ---------- Lecture d'une ligne d'ingrédient en français ---------- */
const FR_NUM = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12, demi: .5, demie: .5, quelques: 3 };
const NA = '(?![a-zà-ÿ])';
const FR_UNIT = [
  [new RegExp('^(cuill[eè]res?|cuil\\.?|c\\.?)\\s*(à|a)\\s*(soupe|s\\.?)' + NA + '\\.?', 'i'), 'tbsp'],
  [new RegExp('^(cuill[eè]res?|cuil\\.?|c\\.?)\\s*(à|a)\\s*(caf[ée]|c\\.?)' + NA + '\\.?', 'i'), 'tsp'],
  [new RegExp('^(cs|cas|càs|tbsp)' + NA, 'i'), 'tbsp'], [new RegExp('^(cc|cac|càc|tsp)' + NA, 'i'), 'tsp'],
  [new RegExp('^(kg|kilos?|kilogrammes?)' + NA, 'i'), 'kg'], [new RegExp('^(g|gr|grammes?)' + NA + '\\.?', 'i'), 'g'],
  [new RegExp('^(cl|centilitres?)' + NA, 'i'), 'cl'], [new RegExp('^(ml|millilitres?)' + NA, 'i'), 'ml'],
  [new RegExp('^(dl|décilitres?)' + NA, 'i'), 'dl'], [new RegExp('^(l|litres?)' + NA, 'i'), 'l'],
  [new RegExp('^gousses?' + NA, 'i'), 'clove'], [new RegExp('^(bo[iî]tes?|conserves?)' + NA, 'i'), 'can'],
  [new RegExp('^pinc[ée]es?' + NA, 'i'), 'pinch'], [new RegExp('^tranches?' + NA, 'i'), 'slice'],
  [new RegExp('^(sachets?|paquets?|barquettes?|paquet)' + NA, 'i'), 'packet'], [new RegExp('^bottes?' + NA, 'i'), 'bunch'],
  [new RegExp('^(brins?|branches?)' + NA, 'i'), 'sprig'], [new RegExp('^feuilles?' + NA, 'i'), 'leaf'],
  [new RegExp('^bouteilles?' + NA, 'i'), 'bottle'], [new RegExp('^(pots?|bocal|bocaux)' + NA, 'i'), 'jar'],
  [/^[Ff]ilets?(?=\s+(de\s|d['’]|[A-ZÀ-Ý]))/, 'fillet'], [new RegExp('^b[âa]tons?' + NA, 'i'), 'stick'],
  [new RegExp('^t[êe]tes?' + NA, 'i'), 'head'], [new RegExp('^traits?' + NA, 'i'), 'dash'], [new RegExp('^poign[ée]es?' + NA, 'i'), 'handful'],
  [new RegExp('^verres?' + NA, 'i'), '*200'], [new RegExp('^(bols?|tasses?|mugs?)' + NA, 'i'), '*250'],
  [/^noix(?=\s+de\s)/i, 'knob'], [/^noisettes?(?=\s+de\s)/i, 'knob'],
  [new RegExp('^(morceaux?|pi[eè]ces?|cubes?|tablettes?|carr[ée]s?|rouleaux?|pâtons?)' + NA + '(?=\\s+(de|d[\'’]))', 'i'), '']
];
const SIZE_WORDS = /^(gros(se)?s?|petite?s?|moyen(ne)?s?|belles?|beaux?|grande?s?|bonnes?|bons?|jolie?s?)\s+/i;
const toNumFr = t => { t = t.replace(',', '.'); if (FRAC[t]) return FRAC[t]; return t.includes('/') ? (([a, b]) => +a / +b)(t.split('/').map(x => x.trim())) : +t; };
const fmtQ = q => String(Math.round(q * 100) / 100);

/* Une ligne → un ou plusieurs ingrédients { n, m, fr:1 } */
function parseFrLine(line, serv) {
  let s = (line || '').replace(/^[\s•·\-–—*#▢☐□✓✔>]+/, '').replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/[.;,:!]+$/, '').trim();
  if (!s || s.length > 140 || /^pour\s+\d|^pour (la|le|les|l['’])|^(ingr[ée]dients?|pr[ée]paration)\b/i.test(s)) return [];
  s = s.replace(/^(environ|env\.?|about|approx\.?)\s+/i, '');
  let q = null, rest = s;
  const m = rest.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|[½¼¾⅓⅔⅛])(?:\s*(?:à|-|–|ou|to)\s*(\d+(?:[.,]\d+)?))?\s*/);
  if (m) {
    q = toNumFr(m[1]); rest = rest.slice(m[0].length);
    const half = rest.match(/^([½¼¾])\s*/); if (half) { q += FRAC[half[1]]; rest = rest.slice(half[0].length); }
    if (m[2]) q = Math.max(q, toNumFr(m[2]));
  } else {
    const w = rest.match(/^(une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze|demie?|quelques)\s+/i);
    if (w) { q = FR_NUM[w[1].toLowerCase()]; rest = rest.slice(w[0].length); }
  }
  rest = rest.replace(/^x\s*/i, '');
  let unit = '';
  for (const [re, u] of FR_UNIT) { const mm = rest.match(re); if (mm) { unit = u; rest = rest.slice(mm[0].length).trim(); break; } }
  rest = rest.replace(SIZE_WORDS, '').replace(/^(de la |de l['’]|du |des |de |d['’]|of )/i, '').trim();
  let per = false;
  rest = rest.replace(/\s*(par|pour une?|per)\s+(personnes?|pers\.?|convives?|portions?|person|serving)\b/i, () => { per = true; return ''; });
  if (per && q !== null && serv) q *= serv;
  // « sel, poivre » / « sel et poivre » sans quantité → plusieurs articles
  if (q === null && !unit && /,| et /.test(rest) && rest.length < 60) {
    return rest.split(/\s*,\s*|\s+et\s+/).map(x => x.replace(/^(du |de la |des |de |d['’])/i, '').trim()).filter(x => x.length > 1 && x.length < 40).map(n => ({ n: cap1(n), m: '', fr: 1 }));
  }
  let name = rest.split(/\s*[,;:]\s*|\s+[-–]\s+|\s+ou\s+|\s+\/\s+/)[0].trim();
  name = name.replace(/\s+(bien|très|finement|grossièrement)\s.*$/i, '').trim();
  if (name.length < 2 || name.length > 70 || !/[a-zà-ÿ]/i.test(name)) return [];
  let meas = '';
  if (unit.startsWith('*')) meas = fmtQ((q || 1) * +unit.slice(1)) + ' ml';
  else if (q !== null) meas = fmtQ(q) + (unit ? ' ' + unit : '');
  else if (unit) meas = '1 ' + unit;
  return [{ n: cap1(name), m: meas, fr: 1 }];
}
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* Texte collé (ou tapé) → ingrédients. Gère « 500 g » seul sur une ligne puis le nom sur la suivante (copie Marmiton). */
function parseIngredientText(text, serv) {
  const lines = (text || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    let l = lines[i];
    if (/^(\d+(?:[.,]\d+)?|[½¼¾])\s*[a-zé.]{0,12}$/i.test(l) && lines[i + 1] && !/^\d/.test(lines[i + 1])) { l = l + ' ' + lines[++i]; }
    out.push(...parseFrLine(l, serv));
  }
  return out;
}

/* ---------- Wikilivres ---------- */
function wikiText(s) {
  let t = (s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/gi, '');
  t = t.replace(/\[\[(?:Fichier|File|Image|Media|Catégorie|Category):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]/gi, '');
  t = t.replace(/\{\{\s*(?:i|ingr[ée]dient|ingredient|ustensile|lien|w|term|nobr)\s*\|([^{}]*)\}\}/gi, (_, a) => { const p = a.split('|').filter(x => !x.includes('=')); return p[p.length - 1] || ''; });
  for (let k = 0; k < 3; k++) t = t.replace(/\{\{[^{}]*\}\}/g, '');
  t = t.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:[^\s\]]+\s*([^\]]*)\]/g, '$1');
  return t.replace(/'''?/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}
const H_ING = /ingr[ée]dients?/i;
const H_PREP = /pr[ée]paration|proc[ée]d|r[ée]alisation|instructions?|method|directions?|steps?|cuisson|d[ée]roulement|mode op[ée]ratoire|procedure/i;
const H_SKIP = /ustensiles?|equipment|mat[ée]riel|pr[ée]sentation|histoire|history|notes?|variantes?|variations?|voir aussi|see also|conseils?|tips|accompagnements?|liens|r[ée]f[ée]rences|nutrition|anecdote|origine|serving suggestions?|external links|warnings?|astuces?/i;

function parseWikibook(title, raw, lang, thumbUrl) {
  if (!raw || /^#(REDIRECT|REDIRECTION)/i.test(raw)) return null;
  const lines = raw.split('\n');
  let mode = 'neutral', prepSeen = false, serv = 0, time = 0;
  const ingL = [], neutL = [], stepL = [];
  const sv = raw.match(/servings\s*=\s*(\d+)/i) || raw.match(/pour\s+(\d+)(?:\s*(?:à|-)\s*\d+)?\s+(?:personnes|pers|convives|portions)/i) || raw.match(/\bserves\s+(\d+)/i);
  if (sv) serv = clamp(+sv[1], 1, 20);
  const tm = raw.match(/\|\s*time\s*=\s*([^|}\n]+)/i);
  const addTime = txt => { const re = /(\d+(?:[.,]\d+)?)\s*(?:(?:à|-|–|to)\s*(\d+(?:[.,]\d+)?))?\s*(h(?:eures?|ours?|rs?)?|min(?:utes?|s)?)\b/gi; let m; while ((m = re.exec(txt))) { const v = +(m[2] || m[1]).replace(',', '.'); time += /^h/i.test(m[3]) ? v * 60 : v; } };
  if (tm) addTime(tm[1]);
  for (const l0 of lines) {
    const l = l0.trim();
    const h = l.match(/^(={2,6})\s*(.*?)\s*\1\s*$/);
    if (h) {
      const lvl = h[1].length, t = wikiText(h[2]);
      if (H_ING.test(t)) mode = 'ing';
      else if (H_PREP.test(t)) { mode = 'prep'; prepSeen = true; }
      else if (H_SKIP.test(t)) mode = 'skip';
      else if (lvl <= 2) mode = prepSeen ? 'after' : 'neutral';
      else if (mode === 'skip') mode = prepSeen ? 'after' : 'neutral';
      continue;
    }
    const bullet = /^[*#:]+/.test(l);
    const txt = wikiText(l.replace(/^[*#:;]+\s*/, ''));
    if (!txt) continue;
    if (mode === 'ing' && bullet) ingL.push(txt);
    else if (mode === 'neutral' && !prepSeen && /^\*/.test(l)) neutL.push(txt);
    else if (mode === 'prep') {
      if (/^(temps|dur[ée]e|cuisson|repos|pr[ée]paration|total|time|cooking|prep)[^:]{0,40}:/i.test(txt) && txt.length < 90) { addTime(txt); continue; }
      if (bullet || txt.length > 30) stepL.push(txt);
    }
  }
  if (!stepL.length) for (const l of lines) if (/^#/.test(l.trim())) stepL.push(wikiText(l.trim().replace(/^[#:]+\s*/, '')));
  // Puces hors section « Ingrédients » : gardées si elles ressemblent à des ingrédients (quantité, ligne courte)
  const looksIng = x => /^(\d|[½¼¾]|une?\s|deux|trois|quatre|quelques|sel\b|poivre|salt|pepper)/i.test(x) || x.length < 32;
  const neutOk = neutL.length && neutL.filter(looksIng).length >= neutL.length * 0.6 ? neutL.filter(looksIng) : [];
  const src = ingL.length >= 2 ? [...neutOk, ...ingL] : neutOk;
  let ings;
  if (lang === 'fr') ings = src.flatMap(x => parseFrLine(x, serv || 4));
  else ings = src.map(x => parseEnLine(x, serv || 4)).filter(Boolean);
  ings = ings.filter((x, i, a) => a.findIndex(y => norm(y.n) === norm(x.n)) === i);
  if (ings.length < 2 || ings.length > 40) return null;
  const steps = stepL.map(s => s.trim()).filter(s => s.length > 3);
  const cats = [...raw.matchAll(/\[\[\s*(?:Catégorie|Category)\s*:\s*([^\]|]+)/gi)].map(m => m[1].trim());
  const allCats = cats.join(' | ') + ' | ' + ((raw.match(/category\s*=\s*([^|}\n]+)/i) || [])[1] || '');
  let cat = 'Plat';
  if (/dessert|g[âa]teau|p[âa]tisserie|cakes?\b|cookies?|biscuits?|confiserie|candy|sweets?|tartes? sucr|cr[èe]mes? dessert|glaces?/i.test(allCats)) cat = 'Dessert';
  else if (/boissons?|drinks?|beverages?|cocktails?/i.test(allCats)) cat = 'Drink';
  else if (/\bpains?\b|breads?\b|viennoiseries?|flatbreads?|p[âa]tes? de base|doughs?\b/i.test(allCats) && !/plat principal|main dish/i.test(allCats)) cat = 'Bread';
  else if (/sauces?\b|condiments?|dips?\b|spreads?/i.test(allCats) && !/plat/i.test(allCats)) cat = 'Sauce';
  else if (/accompagnements?|side dish/i.test(allCats)) cat = 'Side';
  else if (/petit[- ]d[ée]jeuner|breakfast/i.test(allCats)) cat = 'Breakfast';
  else if (/\bentr[ée]es?\b|appetizers?|starters?/i.test(allCats) && !/plat principal|main/i.test(allCats)) cat = 'Starter';
  let area = '';
  const cu = allCats.match(/Cuisine\s+(?:of\s+(?:the\s+)?)?([A-Za-zÀ-ÿ' -]+)/i) || raw.match(/\[\[Cookbook:Cuisine of (?:the )?([^\]|]+)/i);
  if (cu) area = cap1(cu[1].trim());
  const file = raw.match(/\[\[\s*(?:Fichier|File|Image)\s*:\s*([^|\]]+\.(?:jpe?g|png|webp))/i) || raw.match(/Image\s*=\s*\[\[\s*(?:Image|File)\s*:\s*([^|\]]+)/i);
  const img = thumbUrl || (file ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file[1].trim().replace(/ /g, '_')) + '?width=640' : '');
  const name = title.replace(/^Livre de cuisine\//, '').replace(/^Cookbook:/, '').replace(/\s*\((\d+)\)$/, ' (variante $1)').replace(/_/g, ' ');
  const instr = steps.join('\n');
  const intro = wikiText(raw.split(/\n=+[^=\n]+=+/)[0].replace(/\{\{[^{}]*\}\}/g, '')).slice(0, 400);
  const r = {
    id: 'wb' + lang + '-' + norm(name).replace(/ /g, '-').slice(0, 60), src: 'wikibooks', name, cat, area, img,
    instr, tags: 'en ligne', yt: '', link: `https://${lang}.wikibooks.org/wiki/` + encodeURIComponent(title.replace(/ /g, '_')),
    kw: (allCats + ' ' + intro).slice(0, 700), ings, serv: serv || 4, time: time ? clamp(Math.round(time / 5) * 5, 5, 600) : estimateTime(instr, ings.length), est: !time, emoji: '🌐'
  };
  if (lang === 'fr') { r.nameFr = name; r.fr = true; }
  return r;
}
/* Ligne d'ingrédient en anglais (Cookbook) → { n, m } */
function parseEnLine(line, serv) {
  let s = line.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(/[.;,:]+$/, '');
  if (!s || s.length > 160) return null;
  let per = false;
  s = s.replace(/\s*per (person|serving|portion)\b/i, () => { per = true; return ''; });
  const p = parseMeasure(s, s);
  let name = p.txt;
  if (!name) return null;
  name = name.replace(/^[-–\s]*(to-?\s*)?(large|medium|small|big)?\s+/i, '').split(/\s*[,;]\s*|\s+[-–]\s+|\s+or\s+/)[0].replace(/^(of|a|an|some|good|fresh|large|small|medium|few|little)\s+/gi, '').replace(/^(of|a|an|some|good|fresh)\s+/gi, '').trim();
  if (name.length < 2 || name.length > 60) return null;
  let m = '';
  const idx = s.toLowerCase().indexOf(p.txt);
  if (p.q !== null) m = idx > 0 ? s.slice(0, idx).trim() : String(p.q);
  if (per && p.q !== null) m = m.replace(/^(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+))?/, (_, a, b) => fmtQ(+(b || a) * serv));
  return { n: name, m };
}

async function wbSearch(lang, q) {
  const ns = lang === 'en' ? '&srnamespace=102' : '';
  const url = `https://${lang}.wikibooks.org/w/api.php?action=query&format=json&origin=*&list=search&srlimit=20${ns}&srsearch=` + encodeURIComponent(q);
  const j = await (await fetch(url)).json();
  return ((j.query && j.query.search) || []).map(s => s.title)
    .filter(t => lang === 'en' ? /^Cookbook:/.test(t) && !/Cookbook:(Cuisine|Recipes|Table|Ingredients|Equipment|Cooking techniques)/i.test(t)
      : /^Livre de cuisine\//.test(t) && !/\/(Liste|Index|Cuisine |Recettes |Intersection|Catégorie|Sommaire|Bibliographie)|, /i.test(t));
}
async function wbFetch(lang, titles) {
  if (!titles.length) return [];
  const url = `https://${lang}.wikibooks.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=revisions|pageimages&rvprop=content&rvslots=main&piprop=thumbnail&pithumbsize=640&titles=` + encodeURIComponent(titles.slice(0, 40).join('|'));
  const j = await (await fetch(url)).json();
  const out = [];
  for (const p of Object.values((j.query && j.query.pages) || {})) {
    const raw = p.revisions && p.revisions[0] && (p.revisions[0].slots ? p.revisions[0].slots.main['*'] : p.revisions[0]['*']);
    try { const r = parseWikibook(p.title, raw, lang, p.thumbnail && p.thumbnail.source); if (r) out.push(r); } catch (e) { /* page illisible : ignorée */ }
  }
  return out;
}
async function toEnglish(q) {
  try {
    const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=fr&tl=en&dt=t&q=' + encodeURIComponent(q));
    const j = await r.json(); return j[0].map(x => x[0]).join('');
  } catch (e) { return q.split(/\s+/).map(w => frToEn(w)[0] || w).join(' '); }
}

/* ---------- Pertinence ---------- */
const STOP = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'a', 'au', 'aux', 'et', 'en', 'un', 'une', 'avec', 'sans', 'sur', 'pour', 'recette', 'the', 'and', 'with', 'of', 'in', 'facon', 'maison']);
const stemW = w => w.length > 4 ? w.replace(/(es|s|x)$/, '') : w;
function queryWords(q) { return norm(q).split(' ').filter(w => w.length > 1 && !STOP.has(w)).map(stemW); }
const _alts = new Map();
const altsOf = w => { if (!_alts.has(w)) _alts.set(w, [...new Set([w, ...frToEn(w).map(norm)])].filter(a => a.length > 1)); return _alts.get(w); };
for (const w of ['plat', 'plats', 'idee', 'idees', 'envie', 'truc', 'trucs', 'bon', 'bonne', 'bons', 'mon', 'ma', 'mes', 'qui', 'que', 'soir', 'midi', 'ce', 'cette', 'genre', 'style', 'type', 'recettes', 'dish', 'recipe', 'very', 'tres']) STOP.add(w);

/* ---------- Compréhension de la recherche (déduction par concepts) ---------- */
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function analyzeQuery(q) {
  let s = ' ' + norm(q) + ' ';
  const groups = [];
  const add = (c, lit) => { let g = groups.find(x => x.c === c); if (!g) groups.push(g = { c, lit: [] }); g.lit.push(lit); };
  for (const c of CONCEPTS) for (const k of c.keys) if (k.includes(' ') && s.includes(' ' + k + ' ')) { add(c, k); s = s.replace(' ' + k + ' ', ' '); }
  for (const w of s.trim().split(' ')) {
    if (!w || w.length < 2 || STOP.has(w)) continue;
    let c = CONCEPTS.find(x => x.keys.includes(w)) || CONCEPTS.find(x => x.keys.includes(stemW(w)));
    if (!c && w.length >= 5) { // faute de frappe : « mexiquain », « lazagne »…
      let best = null, bd = 9, bk = '';
      for (const x of CONCEPTS) for (const k of x.keys) { if (k.includes(' ') || k.length < 5) continue; const d = lev(w, k); if (d < bd) { bd = d; best = x; bk = k; } }
      if (best && bd <= (w.length >= 8 ? 2 : 1)) { add(best, bk); continue; }
    }
    if (c) add(c, w); else groups.push({ c: null, lit: [w], terms: altsOf(stemW(w)), label: w });
  }
  for (const g of groups) if (g.c) { g.terms = [...new Set([...g.c.mt, ...g.lit.map(stemW)])]; g.label = g.c.l; }
  return { q, groups, hasDessert: groups.some(g => g.c && g.c.kind === 'dessert') };
}
const _hay = new WeakMap();
function hayOf(r) {
  const t = titleFr(r); let h = _hay.get(r);
  if (h && h.t === t) return h;
  const cu = cuisineOf(r);
  h = {
    t, name: ' ' + norm(t + ' ' + r.name + ' ' + (r.nameFr || '')) + ' ',
    area: ' ' + norm((r.area || '') + ' ' + (cu ? cu[0] : '')) + ' ',
    ings: ' ' + norm(r.ings.map(i => i.fr ? i.n : (((lookupEn(i.n) || {}).e || {}).fr || '') + ' ' + i.n).join(' ')) + ' ',
    kw: ' ' + norm((r.tags || '') + ' ' + (r.cat || '') + ' ' + (CATS[r.cat] || '') + ' ' + (r.kw || '')) + ' '
  };
  _hay.set(r, h); return h;
}
const WORD_ONLY = new Set(['wrap', 'taco', 'bowl', 'pie', 'tart', 'roast', 'mix', 'dip', 'nem', 'cari', 'pate', 'croque', 'club', 'toast']);
const hit = (hay, t) => t.length <= 3 || WORD_ONLY.has(t) ? hay.includes(' ' + t + ' ') || hay.includes(' ' + t + 's ') : t.length === 4 ? hay.includes(' ' + t) : hay.includes(t);
function groupScore(r, g, h) {
  if (g.c && g.c.test) { try { return g.c.test(r) ? 6 : 0; } catch (e) { return 0; } }
  const lit = g.lit.some(l => hit(h.name, stemW(l))) ? 4 : 0; // le mot exact tapé compte plus
  if (g.terms.some(t => hit(h.name, t))) return 10 + lit;
  if (g.c && g.c.kind === 'cuisine' && g.terms.some(t => hit(h.area, t))) return 8;
  if (g.terms.some(t => hit(h.ings, t))) return !g.c ? 6 : g.c.kind === 'ing' ? 7 : 3;
  if (g.terms.some(t => hit(h.kw, t))) return 4;
  return 0;
}
/* Note d'une recette pour une recherche analysée (null = hors sujet) */
function smartScore(r, A) {
  if (!r || !A.groups.length) return null;
  const h = hayOf(r);
  let total = 0, matched = 0, core = 0;
  for (const g of A.groups) { const s = groupScore(r, g, h); if (s > 0) { matched++; total += s; if (!g.c || g.c.kind !== 'style') core++; } }
  const n = A.groups.length;
  if (!matched || matched < (n <= 2 ? 1 : Math.ceil(n * 0.5))) return null;
  if (!core && A.groups.some(g => !g.c || g.c.kind !== 'style')) return null;
  if (!A.hasDessert && (/^(Dessert|Drink|Sauce|Bread)$/.test(r.cat) || NOT_DISH.test(r.name) || /\b(sauce|dressing|marinade|lemonade|seasoning|mix)$/i.test(r.name) || /^((flour |corn )?tortillas?( de (bl[ée]|ma[iï]s|farine))?|p[âa]te à .*|pain .*)$/i.test(r.name))) total -= 60;
  total += r.src === 'mine' ? 3 : r.src === 'classic' ? 2 : r.fr ? 1 : 0;
  return matched * 100 + total;
}
function rankSmart(pool, A) { return pool.map(r => [r, smartScore(r, A)]).filter(x => x[1] !== null).sort((a, b) => b[1] - a[1]).map(x => x[0]); }
/* Dans l'app : classiques, recettes perso, TheMealDB, favoris */
function searchByName(q) {
  const A = analyzeQuery(q); if (!A.groups.length) return [];
  return rankSmart([...DB.recipes, ...Object.values(S.favorites).filter(f => f && !DB.byId.has(f.id))], A);
}
/* Idées liées à la recherche (« wrap mexicain » → Burrito, Fajitas, Tacos…) */
function suggestionsFor(A) {
  const ing = A.groups.find(g => g.c && g.c.kind === 'ing');
  const base = [...A.groups.filter(g => g.c && (g.c.kind === 'dish' || g.c.kind === 'dessert')), ...A.groups.filter(g => g.c && g.c.kind === 'cuisine')];
  const out = [];
  for (const g of base) for (const s of g.c.sug) { const t = ing && !norm(s).includes(norm(ing.c.l)) ? s + ' ' + ing.c.l : s; if (!out.includes(t) && norm(t) !== norm(A.q)) out.push(t); }
  return out.slice(0, 8);
}
/* En ligne : plusieurs recherches déduites, Wikilivres français et anglais */
const uniqQ = a => [...new Map(a.filter(Boolean).map(x => [norm(x), x.trim()])).values()];
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
function interleave(lists, max) { const out = [], seen = new Set(); for (let i = 0; out.length < max && lists.some(l => l.length > i); i++) for (const l of lists) if (l[i] && !seen.has(l[i]) && out.length < max) { seen.add(l[i]); out.push(l[i]); } return out; }
const _onlineCache = new Map();
async function searchOnline(q) {
  const key = norm(q); if (_onlineCache.has(key)) return _onlineCache.get(key);
  if (!navigator.onLine) throw new Error('offline');
  const A = analyzeQuery(q);
  const of = k => A.groups.filter(g => g.c && (Array.isArray(k) ? k.includes(g.c.kind) : g.c.kind === k));
  const dish = of(['dish', 'dessert']), cui = of('cuisine'), ing = of('ing'), sty = of('style').filter(g => g.c.enq.length);
  const unk = A.groups.filter(g => !g.c).map(g => g.lit[0]);
  const qEn = await withTimeout(toEnglish(q), 2500).catch(() => q);
  const dFr = dish.flatMap(g => uniqQ([...g.lit, ...g.c.frq]).slice(0, 4)), dEn = dish.flatMap(g => g.c.enq.slice(0, 6));
  const iFr = ing.map(g => g.c.frq[0]), iEn = ing.map(g => g.c.enq[0]);
  const extraFr = unk.join(' '), extraEn = unk.length ? (await Promise.all(unk.map(w => withTimeout(toEnglish(w), 2000).catch(() => w)))).join(' ') : '';
  const frQ = uniqQ([q,
    ...dFr.map(d => [d, iFr[0], extraFr].filter(Boolean).join(' ')),
    ...(dish.length ? [] : cui.flatMap(g => [...g.c.frq.slice(0, 2), ...g.c.sug.slice(0, 2)])),
    ...(dish.length || cui.length ? [] : iFr.map(i => [i, extraFr].filter(Boolean).join(' '))),
    ...sty.map(g => [g.c.frq[0], dFr[0] || iFr[0] || extraFr].filter(Boolean).join(' '))]).slice(0, 8);
  const enQ = uniqQ([qEn,
    ...dEn.map(d => [iEn[0], d, extraEn].filter(Boolean).join(' ')),
    ...(dish.length && cui.length ? cui.map(g => g.c.enq[0] + ' ' + dEn[0]) : []),
    ...(dish.length ? [] : cui.flatMap(g => [...g.c.enq.slice(0, 2), ...g.c.sug.slice(0, 3)])),
    ...(dish.length || cui.length ? [] : iEn.map(i => [i, extraEn].filter(Boolean).join(' '))),
    ...sty.map(g => [g.c.enq[0], dEn[0] || iEn[0] || extraEn].filter(Boolean).join(' '))]).slice(0, 10);
  const run = async (lang, qs, max) => {
    const lists = await Promise.all(qs.map(x => wbSearch(lang, x).catch(() => [])));
    const titles = interleave(lists, max);
    const parts = []; for (let i = 0; i < titles.length; i += 40) parts.push(wbFetch(lang, titles.slice(i, i + 40)).catch(() => []));
    return (await Promise.all(parts)).flat();
  };
  const [fr, en] = await Promise.all([run('fr', frQ, 60), run('en', enQ, 80)]);
  const seen = new Set(); const all = [];
  for (const r of [...fr, ...en]) { const k = norm(titleFr(r)); if (seen.has(k)) continue; seen.add(k); ONLINE.set(r.id, r); all.push(r); }
  const out = rankSmart(all, A);
  if (F('translate')) for (const r of out.slice(0, 40)) if (!r.nameFr) TR.want('t:' + r.name, r.name);
  _onlineCache.set(key, out);
  return out;
}

/* ---------- Recettes perso ---------- */
function saveMine(rec) {
  S.mine = S.mine || {};
  S.mine[rec.id] = rec; save(); setRecipes(); emit('mine');
  return rec;
}
function deleteMine(id) { if (S.mine && S.mine[id]) { delete S.mine[id]; save(); setRecipes(); emit('mine'); } }
/* Une recette existante → texte d'ingrédients modifiable */
function recipeToLines(r) {
  return scaledIngredients(r, r.serv || 4).map(i => ((i.qty || '') + ' ' + cap1(i.fr)).trim()).join('\n');
}
