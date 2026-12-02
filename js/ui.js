/* Popote – interface */
'use strict';

const I = {
  week: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 13.5h3M13.5 13.5h3M7.5 17h3"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M12 6.5c-2-1.6-4.8-2-8-1.5v13.5c3.2-.5 6 0 8 1.5 2-1.5 4.8-2 8-1.5V5c-3.2-.5-6-.1-8 1.5zM12 6.5V20"/></svg>',
  cart: '<svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.2 11h10.4l2.2-8H6.3"/><circle cx="9.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  filter: '<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  tick: '<svg viewBox="0 0 32 30"><path d="M4 16 l7 8 L29 3"/></svg>'
};

let view = 'week';
let weekStart = mondayOf(today());
const recState = { c: newCriteria(), mode: 'explore', results: null, showFilters: false };
recState.c.types = [];
let wakeLock = null;

/* ---------- Thème ---------- */
function lum(hex) { const n = parseInt(hex.slice(1), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }
function applyTheme() {
  const root = document.documentElement.style;
  for (const [k, v] of Object.entries(S.settings.colors)) root.setProperty('--' + k, v);
  root.setProperty('--on-accent', lum(S.settings.colors.accent) > .55 ? '#1d1d1d' : '#fff');
  const font = S.settings.handFont;
  root.setProperty('--hand', `'${font}', cursive`);
  const fam = font.replace(/ /g, '+') + (font === 'Caveat' ? ':wght@500;700' : '');
  const href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`;
  const link = $('#handFontLink'); if (link.href !== href) link.href = href;
  document.querySelector('meta[name=theme-color]').content = S.settings.colors.bg;
  document.querySelector('meta[name=apple-mobile-web-app-status-bar-style]').content = lum(S.settings.colors.bg) < .2 ? 'black-translucent' : 'default';
  document.title = T('appName');
}

/* ---------- Navigation ---------- */
function renderTabs() {
  const left = S.list.filter(i => !i.checked).length;
  const tabs = [['week', I.week, T('tabWeek')], ['recipes', I.book, T('tabRecipes')], ['list', I.cart, T('tabList')], ['settings', I.gear, T('tabSettings')]];
  $('#tabbar').innerHTML = tabs.map(([id, ic, lab]) => `<button data-tab="${id}" class="${view === id ? 'on' : ''}">${ic}<span>${esc(lab)}</span>${id === 'list' && left ? `<i class="badge">${left}</i>` : ''}</button>`).join('');
}
$('#tabbar').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
function go(v) { if (view === v) { $('#view').scrollTo({ top: 0, behavior: 'smooth' }); return; } view = v; render(); $('#view').scrollTop = 0; }
function render() {
  renderTabs();
  ({ week: renderWeek, recipes: renderRecipes, list: renderList, settings: renderSettings })[view]();
  handleWakeLock();
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, action, fn) {
  const t = $('#toast');
  t.innerHTML = `<span>${msg}</span>${action ? `<button>${esc(action)}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { t.classList.remove('in'); fn(); };
  t.classList.add('in'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('in'), action ? 5000 : 2400);
}

/* ---------- Sheets ---------- */
const sheetStack = [];
function openSheet({ title = '', full = false, cls = '', onClose } = {}) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  const el = document.createElement('div'); el.className = 'sheet ' + (full ? 'full ' : '') + cls;
  el.innerHTML = `<div class="grab"></div><div class="sh"><h3>${title}</h3><button class="close" aria-label="Fermer">✕</button></div><div class="sb"></div><div class="sf hide"></div>`;
  $('#sheets').append(bg, el);
  requestAnimationFrame(() => { bg.classList.add('in'); el.classList.add('in'); });
  const api = {
    el, body: el.querySelector('.sb'), foot: el.querySelector('.sf'), head: el.querySelector('.sh h3'),
    close() {
      el.classList.remove('in'); bg.classList.remove('in');
      setTimeout(() => { el.remove(); bg.remove(); }, 320);
      const i = sheetStack.indexOf(api); if (i >= 0) sheetStack.splice(i, 1);
      onClose && onClose();
    },
    setFoot(html) { api.foot.innerHTML = html; api.foot.classList.toggle('hide', !html); }
  };
  bg.onclick = api.close; el.querySelector('.close').onclick = api.close;
  // glisser vers le bas pour fermer
  let y0 = null;
  el.querySelector('.grab').parentElement.addEventListener('touchstart', e => { if (e.target.closest('.sb') && api.body.scrollTop > 0) return; if (e.target.closest('.sb')) return; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchmove', e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) { el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  el.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; el.style.transition = ''; el.style.transform = ''; y0 = null; if (dy > 110) api.close(); });
  sheetStack.push(api);
  return api;
}
function menuSheet(title, items) {
  const sh = openSheet({ title });
  sh.body.innerHTML = `<div class="group menu" style="margin:0 0 8px">${items.filter(Boolean).map((it, i) => `<button data-i="${i}" class="${it.danger ? 'danger' : ''}"><span class="mi">${it.icon}</span>${esc(it.label)}</button>`).join('')}</div>`;
  const list = items.filter(Boolean);
  sh.body.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { sh.close(); setTimeout(() => list[+b.dataset.i].fn(), 60); } };
  return sh;
}
function confirmSheet(msg, okLabel, fn, danger) {
  const sh = openSheet({ title: msg });
  sh.body.innerHTML = `<div class="row" style="gap:10px;margin:6px 0 10px"><button class="btn ghost" style="flex:1" data-a="no">Annuler</button><button class="btn" style="flex:1;${danger ? 'background:#D23B3B' : ''}" data-a="ok">${esc(okLabel)}</button></div>`;
  sh.body.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; sh.close(); if (b.dataset.a === 'ok') fn(); };
}

/* ---------- Composants recettes ---------- */
function metaChips(r) {
  const cu = cuisineOf(r); const out = [];
  if (F('times') && r.time) out.push(`⏱ ${r.est ? '~' : ''}${r.time} min`);
  if (cu) out.push(`${flag(cu[1])} ${esc(cu[0])}`);
  return out;
}
/* Image d'une recette, avec vignette emoji si pas de photo */
const imgOf = r => r.img || (DB.byId.get(r.id) || {}).img || '';
function thumb(r, cls, size) {
  const src = imgOf(r);
  const emo = r.emoji || (DB.byId.get(r.id) || {}).emoji || '🍽️';
  const s = src && r.src === 'mealdb' && size ? src + '/' + size : src;
  return `<div class="phw ${cls}" data-emo="${esc(emo)}">${src ? `<img loading="lazy" src="${esc(s)}" alt="" onerror="if(this.dataset.f){this.remove()}else{this.dataset.f=1;this.src='${esc(src)}'}">` : ''}</div>`;
}
function cardHTML(r, extra = '') {
  const fav = F('favorites') ? `<span class="heart" data-fav="${r.id}">${S.favorites[r.id] ? '❤️' : '🤍'}</span>` : '';
  const star = r.src === 'classic' ? '<span class="classic-badge">⭐ Classique</span>' : r.src === 'mine' ? '<span class="classic-badge mine">📝 Ma recette</span>' : r.src === 'wikibooks' ? '<span class="classic-badge web">🌐 En ligne</span>' : '';
  return `<button class="rc" data-open="${r.id}">${extra}${thumb(r, 'ph', 'medium')}${star}${fav}<div class="rt" data-rid="${r.id}">${esc(titleFr(r))}</div><div class="rm">${metaChips(r).map(x => `<span>${x}</span>`).join('')}</div></button>`;
}
function mountGrid(container, list, { onOpen, badge } = {}) {
  let shown = 0; const STEP = 30;
  container.innerHTML = '<div class="grid"></div><div class="sentinel" style="height:40px"></div>';
  const grid = container.querySelector('.grid');
  const more = () => { const chunk = list.slice(shown, shown + STEP); grid.insertAdjacentHTML('beforeend', chunk.map(r => cardHTML(r, badge ? badge(r) : '')).join('')); shown += chunk.length; };
  more();
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting && shown < list.length) more(); }, { root: container.closest('.sb') || $('#view'), rootMargin: '600px' });
  io.observe(container.querySelector('.sentinel'));
  container.onclick = e => {
    const f = e.target.closest('[data-fav]');
    if (f) { e.stopPropagation(); toggleFav(f.dataset.fav); f.textContent = S.favorites[f.dataset.fav] ? '❤️' : '🤍'; return; }
    const c = e.target.closest('[data-open]'); if (c) onOpen(getRecipe(c.dataset.open) || list.find(r => r.id === c.dataset.open));
  };
}
function toggleFav(id) {
  const r = getRecipe(id); if (!r) return;
  if (S.favorites[id]) delete S.favorites[id]; else S.favorites[id] = snapshotRecipe(r);
  save();
}
TR.listeners.add(keys => {
  if (keys.some(k => k.startsWith('t:'))) $$('[data-rid]').forEach(el => { const r = getRecipe(el.dataset.rid); if (r) el.textContent = titleFr(r); });
  if (keys.some(k => k.startsWith('i:') || k.startsWith('d:'))) emit('tr-ing');
});

/* Critères */
const MAX_TIMES = [[0, 'Peu importe'], [20, '≤ 20 min'], [30, '≤ 30 min'], [45, '≤ 45 min'], [60, '≤ 1 h'], [90, '≤ 1 h 30']];
function criteriaHTML(c, showAllCuisines) {
  const cuis = cuisineList(); const top = showAllCuisines ? cuis : cuis.slice(0, 14);
  const tag = (arr, name) => arr.map((t, i) => `<button class="chip on" data-rm="${name}" data-i="${i}">${esc(t)} <span class="x">✕</span></button>`).join('');
  return `
  <div class="label">Style de plat</div>
  <div class="chips">${DISH_STYLES.map(s => `<button class="chip ${c.styles.includes(s.id) ? 'on' : ''}" data-style="${s.id}">${s.emoji} ${s.label}</button>`).join('')}</div>
  <div class="label">J’ai envie de…</div>
  <div class="chips">${DISH_TYPES.map(t => `<button class="chip ${c.types.includes(t.id) ? 'on' : ''}" data-type="${t.id}">${t.emoji} ${t.label}</button>`).join('')}</div>
  <div class="label">Cuisine</div>
  <div class="chips">${top.map(x => `<button class="chip ${c.cuisines.includes(x.label) ? 'on' : ''}" data-cui="${esc(x.label)}">${flag(x.cc)} ${esc(x.label)}</button>`).join('')}${cuis.length > 14 && !showAllCuisines ? `<button class="chip" data-morecui="1">+ ${cuis.length - 14} autres</button>` : ''}</div>
  ${F('times') ? `<div class="label">Temps max</div><div class="chips">${MAX_TIMES.map(([v, l]) => `<button class="chip ${c.maxTime === v ? 'on' : ''}" data-time="${v}">${l}</button>`).join('')}<button class="chip ${c.easy ? 'on' : ''}" data-easy="1">👌 Facile</button></div>` : ''}
  <div class="label">Avec ces ingrédients</div>
  <div class="chips" style="margin-bottom:8px">${tag(c.include, 'include')}</div>
  <input class="field" list="ingdl" data-add="include" placeholder="ex : poulet, courgette… puis ↵" enterkeyhint="done">
  <div class="label">Sans ces ingrédients</div>
  <div class="chips" style="margin-bottom:8px">${tag(c.exclude, 'exclude')}</div>
  <input class="field" list="ingdl" data-add="exclude" placeholder="ex : champignons, coriandre… puis ↵" enterkeyhint="done">
  <div class="label">Mot-clé</div>
  <input class="field" data-kw="1" value="${esc(c.keyword)}" placeholder="ex : curry, lasagne, burger…" enterkeyhint="search">
  ${F('favorites') && Object.keys(S.favorites).length ? `<div class="chips" style="margin-top:14px"><button class="chip ${c.favOnly ? 'on' : ''}" data-favonly="1">❤️ Seulement mes favoris</button></div>` : ''}
  <datalist id="ingdl">${[...new Set(ING_LIST.map(e => e.fr))].sort().map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
}
function bindCriteria(box, c, onChange) {
  let allCui = false;
  if (!c.styles) c.styles = [];
  const draw = () => { box.innerHTML = criteriaHTML(c, allCui); };
  draw();
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.type) { const i = c.types.indexOf(d.type); i >= 0 ? c.types.splice(i, 1) : c.types.push(d.type); if (d.type !== 'main' && ['dessert', 'breakfast', 'starter', 'side'].includes(d.type)) c.types = c.types.filter(t => t !== 'main'); }
    else if (d.style) { const i = c.styles.indexOf(d.style); i >= 0 ? c.styles.splice(i, 1) : c.styles.push(d.style); }
    else if (d.cui) { const i = c.cuisines.indexOf(d.cui); i >= 0 ? c.cuisines.splice(i, 1) : c.cuisines.push(d.cui); }
    else if (d.morecui) allCui = true;
    else if (d.time !== undefined) c.maxTime = +d.time;
    else if (d.easy) c.easy = !c.easy;
    else if (d.rm) c[d.rm].splice(+d.i, 1);
    else if (d.favonly) c.favOnly = !c.favOnly;
    else return;
    draw(); onChange();
  };
  box.addEventListener('keydown', e => {
    const inp = e.target; if (e.key !== 'Enter') return;
    if (inp.dataset.add) { e.preventDefault(); inp.value.split(/[,;]/).map(s => s.trim()).filter(Boolean).forEach(v => c[inp.dataset.add].push(v)); draw(); onChange(); box.querySelector(`[data-add="${inp.dataset.add}"]`).focus(); }
    if (inp.dataset.kw) { inp.blur(); }
  });
  box.addEventListener('change', e => { const inp = e.target; if (inp.dataset.add && inp.value.trim() && ING_FR[norm(inp.value)]) { c[inp.dataset.add].push(inp.value.trim()); draw(); onChange(); } });
  box.addEventListener('input', e => { if (e.target.dataset.kw) { c.keyword = e.target.value; onChange(); } });
}

/* ---------- Fiche recette ---------- */
function splitSteps(text) {
  let lines = (text || '').split(/\n+/).map(s => s.trim()).filter(s => s && !/^(step|étape|etape)\s*\d+[:.]?$/i.test(s) && !/^\d+[.)]?$/.test(s));
  lines = lines.map(s => s.replace(/^(step|étape|etape)\s*\d+\s*[:.\-–]?\s*/i, '').replace(/^\d+[.)]\s+/, ''));
  if (lines.length <= 2 && (text || '').length > 400) {
    const sent = lines.join(' ').match(/[^.!?]+[.!?]+(\s|$)/g) || lines; const out = [];
    for (let i = 0; i < sent.length; i += 2) out.push(sent.slice(i, i + 2).join(' ').trim());
    return out;
  }
  return lines;
}
async function stepsFr(r) {
  if (!F('translate') || r.fr) return null;
  const k = 'ins:' + r.id;
  const c = await idb.get(k).catch(() => null); if (c) return c;
  if (!navigator.onLine) return null;
  const tr = await translateLong(r.instr);
  if (tr && tr !== r.instr) idb.set(k, tr);
  if (!TR.get('t:' + r.name)) { try { const [t] = await translateLines([r.name]); if (t) { TR.cache['t:' + r.name] = t; TR.persist(); } } catch (e) { } }
  return tr;
}

function openRecipe(r, opts = {}) {
  if (!r) return;
  const mode = opts.mode || 'browse';
  const meal = opts.meal;
  let servings = meal ? meal.servings : (opts.servings || S.settings.servings);
  let showVO = false, frSteps = null;
  const sh = openSheet({ full: true, title: '' });
  const drawIngs = () => {
    const rows = scaledIngredients(r, servings);
    return rows.map(i => { const st = isStaple(i.key, i.fr); return `<div class="ing ${st ? 'st' : ''}"><span class="e">${F('emojis') ? i.emoji : '•'}</span><span class="n">${esc(cap(i.fr))}${i.desc ? `<small>${esc(i.desc)}</small>` : ''}</span><span class="q">${esc(i.qty)}</span></div>`; }).join('');
  };
  const drawSteps = () => splitSteps(showVO || !frSteps ? r.instr : frSteps).map(s => `<li>${esc(s)}</li>`).join('');
  const cu = cuisineOf(r); const fr = titleFr(r);
  sh.body.innerHTML = `
    <div class="rhero">${thumb(r, 'rimg')}${F('favorites') ? `<button class="heart" data-fav="1">${S.favorites[r.id] ? '❤️' : '🤍'}</button>` : ''}</div>
    <div class="rtitle" data-rt>${esc(fr)}</div>
    ${fr !== r.name ? `<div style="color:var(--muted);font-size:13px" data-rto>${esc(r.name)}</div>` : '<div style="color:var(--muted);font-size:13px" data-rto></div>'}
    <div class="rmeta">
      ${cu ? `<span>${flag(cu[1])} ${esc(cu[0])}</span>` : ''}${r.cat ? `<span>${esc(CATS[r.cat] || r.cat)}</span>` : ''}
      ${F('times') ? `<span>⏱ ${r.est ? '~' : ''}${r.time} min</span>` : ''}<span>${['', '🟢', '🟡', '🔴'][difficulty(r)]} ${DIFF_LABEL[difficulty(r)]}</span><span>🧺 ${r.ings.length} ingrédients</span>
    </div>
    <div class="serv"><div><b>Pour combien ?</b><div style="font-size:12px;color:var(--muted)">Quantités ajustées automatiquement</div></div>
      <div class="stepper"><button data-s="-1">−</button><b data-sv>${servings}</b><button data-s="1">+</button></div></div>
    <div class="label" style="margin-top:6px">Ingrédients</div>
    <div class="ings" data-ings>${drawIngs()}</div>
    <div class="row" style="justify-content:space-between;margin:22px 0 10px"><div class="label" style="margin:0">Préparation</div>
      ${F('translate') && !r.fr ? `<div class="seg" style="width:150px"><button data-vo="0" class="on">FR</button><button data-vo="1">VO</button></div>` : ''}</div>
    <ol class="steps" data-steps>${drawSteps()}</ol>
    ${F('video') && r.yt ? `<a class="btn ghost block" style="margin-top:8px;text-decoration:none" href="${esc(r.yt)}" target="_blank" rel="noopener">▶︎ Voir la vidéo</a>` : ''}
    <div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap">
      <button class="btn ghost sm" data-edit>✏️ ${r.src === 'mine' ? 'Modifier la recette' : 'Modifier / garder dans mes recettes'}</button>
      ${r.src === 'mine' ? '<button class="btn ghost sm" data-del style="color:#D23B3B">🗑 Supprimer</button>' : ''}</div>
    ${r.src === 'wikibooks' && r.link ? `<p style="font-size:12px;color:var(--muted);margin-top:12px">Recette trouvée sur <a href="${esc(r.link)}" target="_blank" rel="noopener" style="color:inherit">Wikilivres</a> (licence CC BY-SA).</p>` : ''}
    <div style="height:20px"></div>`;
  const ingBox = sh.body.querySelector('[data-ings]'), stepBox = sh.body.querySelector('[data-steps]');
  const refreshIngs = () => { ingBox.innerHTML = drawIngs(); };
  on('tr-ing', () => { if (document.body.contains(ingBox)) refreshIngs(); });
  if (F('translate')) stepsFr(r).then(t => {
    if (!t) return; frSteps = t; if (!showVO) stepBox.innerHTML = drawSteps();
    const ft = titleFr(r); sh.body.querySelector('[data-rt]').textContent = ft; if (ft !== r.name) sh.body.querySelector('[data-rto]').textContent = r.name;
    $$('[data-rid="' + r.id + '"]').forEach(el => el.textContent = ft);
  });
  sh.body.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) {
      servings = clamp(servings + +b.dataset.s, 1, 20); sh.body.querySelector('[data-sv]').textContent = servings; refreshIngs();
      if (meal) { setMealServings(meal.id, servings); if (view === 'week') render(); }
    } else if (b.dataset.fav) { toggleFav(r.id); b.textContent = S.favorites[r.id] ? '❤️' : '🤍'; }
    else if (b.dataset.vo !== undefined) { showVO = b.dataset.vo === '1'; $$('[data-vo]', sh.body).forEach(x => x.classList.toggle('on', x === b)); stepBox.innerHTML = drawSteps(); }
    else if (b.dataset.edit !== undefined) {
      openRecipeEditor({ ...r, _steps: frSteps }, rec => {
        sh.close();
        if (meal) { // le plat prévu suit la recette modifiée (et la liste de courses aussi)
          const was = meal.inList; if (was) removeMealFromList(meal.id, true);
          meal.recipe = snapshotRecipe(rec); if (was) addMealToList(meal); save(); render();
        }
        openRecipe(rec, { ...opts, meal });
      });
    } else if (b.dataset.del !== undefined) confirmSheet('Supprimer « ' + titleFr(r) + ' » de vos recettes ?', 'Supprimer', () => { deleteMine(r.id); sh.close(); render(); toast('Recette supprimée'); }, true);
  };
  // Pied selon le mode
  if (mode === 'pick') {
    sh.setFoot(`<button class="btn block green" data-pick>✓ Choisir ce plat</button>`);
    sh.foot.querySelector('[data-pick]').onclick = () => { sh.close(); opts.onPick(r, servings); };
  } else if (mode === 'meal') {
    const drawFoot = () => {
      sh.setFoot(`<button class="btn ${meal.inList ? 'ghost' : ''}" style="flex:1" data-l>${meal.inList ? '✓ Dans la liste' : '🛒 Aux courses'}</button><button class="btn ${meal.cooked ? 'ghost' : 'green'}" style="flex:1" data-c>${meal.cooked ? '↺ Pas cuisiné' : '✓ Cuisiné'}</button>`);
      sh.foot.querySelector('[data-l]').onclick = () => { if (meal.inList) { removeMealFromList(meal.id); save(); toast('Ingrédients retirés de la liste'); drawFoot(); render(); } else addToListFlow([meal], () => { drawFoot(); render(); }); };
      sh.foot.querySelector('[data-c]').onclick = () => { meal.cooked = !meal.cooked; save(); drawFoot(); render(); if (meal.cooked) toast('Bon appétit ! 😋'); };
    };
    drawFoot();
  } else {
    sh.setFoot(`<button class="btn" style="flex:1" data-p>📅 Planifier</button><button class="btn ghost" style="flex:1" data-l>🛒 Aux courses</button>`);
    sh.foot.querySelector('[data-p]').onclick = () => dayPicker('Quel jour ?', d => { const m = addMeal(r, { date: d, servings }); toast(`Ajouté ${d ? 'à ' + relDay(d).toLowerCase() : 'aux repas à caser'}`, 'Voir', () => { sh.close(); weekStart = mondayOf(d || today()); go('week'); }); if (view === 'week') render(); });
    sh.foot.querySelector('[data-l]').onclick = () => addToListFlow([{ id: 'r' + uid(), recipe: snapshotRecipe(r), servings }], () => renderTabs());
  }
  return sh;
}
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* ---------- Chercher un plat précis (app + en ligne + création) ---------- */
const findBar = (q, attr = 'data-findq') => `<div class="search" style="margin:0"><input class="field" ${attr} value="${esc(q || '')}" placeholder="Nom d’un plat : croque-monsieur, couscous…" enterkeyhint="search" autocomplete="off">${I.search}</div>`;
function mountFinder(box, q, { onOpen, bleed, onRefine }) {
  const local = searchByName(q).slice(0, 60);
  const g = bleed ? 'style="margin:0 -16px"' : '';
  const A = analyzeQuery(q); const sug = suggestionsFor(A);
  const known = A.groups.filter(x => x.c);
  box.innerHTML = `${known.length ? `<div style="font-size:13px;color:var(--muted);margin:12px 2px 0">🧠 Compris : ${A.groups.map(x => x.c ? `<b style="color:var(--text)">${x.c.e} ${esc(x.c.l)}</b>` : `« ${esc(x.label)} »`).join(' + ')}</div>` : ''}
    ${sug.length && onRefine ? `<div class="chips scroll" style="margin:10px -16px 0;padding:0 16px">${sug.map(s => `<button class="chip" data-sug="${esc(s)}">💡 ${esc(s)}</button>`).join('')}</div>` : ''}
    ${local.length ?`<div class="sec-title">📱 Dans l’app <small style="font-weight:600;color:var(--muted)">${local.length}</small></div><div data-loc ${g}></div>` : ''}
    <div class="sec-title">🌐 Trouvé en ligne</div><div data-onl ${g}><div class="loader">Recherche de « ${esc(q)} » en ligne…</div></div>
    <div class="finder-box" style="text-align:center;margin-top:18px"><b>Pas ce que vous cherchez ?</b><p>Créez la recette en 30 secondes : tapez ou collez la liste d’ingrédients (depuis n’importe quel site ou livre). Elle sera rangée par rayon dans la liste de courses.</p>
      <button class="btn block" data-create style="margin-top:10px">✍️ Créer ma recette « ${esc(q)} »</button></div><div style="height:16px"></div>`;
  if (local.length) mountGrid(box.querySelector('[data-loc]'), local, { onOpen });
  box.querySelector('[data-create]').onclick = () => openRecipeEditor({ name: q, nameFr: q, ings: [] }, onOpen);
  $$('[data-sug]', box).forEach(b => b.onclick = () => onRefine(b.dataset.sug));
  const ob = box.querySelector('[data-onl]');
  searchOnline(q).then(list => {
    if (!document.body.contains(ob)) return;
    const seen = new Set(local.map(r => norm(titleFr(r))));
    list = list.filter(r => !seen.has(norm(titleFr(r))));
    if (!list.length) ob.innerHTML = `<div class="loader" style="padding:12px">Rien trouvé en ligne pour « ${esc(q)} ». Essayez un autre nom, ou créez la recette ci-dessous.</div>`;
    else mountGrid(ob, list, { onOpen });
  }).catch(() => { ob.innerHTML = '<div class="loader" style="padding:12px">Pas de connexion : la recherche en ligne est indisponible pour le moment.</div>'; });
}
function openFinderSheet(q, onOpen) {
  const sh = openSheet({ full: true, title: '🔎 Chercher un plat' });
  sh.body.innerHTML = `${findBar(q)}<div data-fres></div>`;
  const inp = sh.body.querySelector('[data-findq]');
  const run = () => {
    const v = inp.value.trim(); if (v.length < 2) return; inp.blur();
    mountFinder(sh.body.querySelector('[data-fres]'), v, { onOpen: r => onOpen(r, sh), bleed: true, onRefine: t => { inp.value = t; run(); sh.body.scrollTop = 0; } });
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
  if (q && q.trim().length >= 2) run(); else setTimeout(() => inp.focus(), 350);
  return sh;
}

/* ---------- Créer / modifier une recette ---------- */
function openRecipeEditor(init, onSaved) {
  init = init || {};
  const isMine = init.src === 'mine';
  let serv = init.serv || S.settings.servings;
  const sh = openSheet({ full: true, title: isMine ? 'Modifier la recette' : init.id ? 'Modifier la recette' : 'Nouvelle recette' });
  const ingText = init.ings && init.ings.length ? recipeToLines(init) : '';
  const stepsText = init._steps || init.instr || '';
  sh.body.innerHTML = `
    <div class="label" style="margin-top:2px">Nom du plat</div>
    <input class="field" data-en value="${esc(init.id || init.name ? titleFr(init) || init.name : '')}" placeholder="ex : Saucisses, purée et compote">
    <div class="serv"><div><b>Pour combien de personnes ?</b><div style="font-size:12px;color:var(--muted)">Les quantités ci-dessous sont pour ce nombre</div></div>
      <div class="stepper"><button data-s="-1">−</button><b data-sv>${serv}</b><button data-s="1">+</button></div></div>
    <div class="label">Ingrédients <span style="font-weight:500;text-transform:none;letter-spacing:0">— un par ligne</span></div>
    <textarea class="field" data-ei rows="8" placeholder="500 g de pommes de terre&#10;4 saucisses&#10;1 pot de compote&#10;20 cl de lait&#10;sel, poivre">${esc(ingText)}</textarea>
    <p style="font-size:12.5px;color:var(--muted);margin:6px 2px 0">💡 Vous pouvez copier-coller la liste d’ingrédients d’un site de recettes.</p>
    <div data-prev style="margin-top:8px"></div>
    <div class="label">Préparation <span style="font-weight:500;text-transform:none;letter-spacing:0">— facultatif, une étape par ligne</span></div>
    <textarea class="field" data-es rows="6" placeholder="Cuire les pommes de terre…">${esc(stepsText)}</textarea>
    <div style="height:16px"></div>`;
  const ta = sh.body.querySelector('[data-ei]'), prev = sh.body.querySelector('[data-prev]');
  const aisleName = id => { const a = S.settings.aisles.find(x => x.id === id); return a ? a.emoji + ' ' + a.name : '🛒 Divers'; };
  const drawPrev = () => {
    const ings = parseIngredientText(ta.value, serv);
    if (!ings.length) { prev.innerHTML = ''; return ings; }
    const rows = scaledIngredients({ ings, serv }, serv);
    prev.innerHTML = `<div style="font-size:12.5px;font-weight:700;color:var(--muted);margin:4px 2px">Aperçu — ${rows.length} ingrédient${rows.length > 1 ? 's' : ''} reconnu${rows.length > 1 ? 's' : ''}</div>` +
      rows.map(i => `<div class="prev-ing"><span>${i.emoji}</span><b style="font-weight:600">${esc(cap(i.fr))}</b><span class="q">${esc(i.qty)}</span><span class="a">${esc(aisleName(i.aisle))}</span></div>`).join('');
    return ings;
  };
  drawPrev();
  let pt; ta.addEventListener('input', () => { clearTimeout(pt); pt = setTimeout(drawPrev, 250); });
  sh.body.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; serv = clamp(serv + +b.dataset.s, 1, 20); sh.body.querySelector('[data-sv]').textContent = serv; drawPrev(); });
  if (!init._steps && init.id && !init.fr && F('translate')) idb.get('ins:' + init.id).then(t => { const st = sh.body.querySelector('[data-es]'); if (t && st && st.value === stepsText) st.value = t; }).catch(() => { });
  sh.setFoot(`<button class="btn block green" data-save>✓ Enregistrer dans mes recettes</button>`);
  sh.foot.querySelector('[data-save]').onclick = () => {
    const name = sh.body.querySelector('[data-en]').value.trim();
    const ings = parseIngredientText(ta.value, serv);
    if (!name) { toast('Donnez un nom au plat'); sh.body.querySelector('[data-en]').focus(); return; }
    if (!ings.length) { toast('Ajoutez au moins un ingrédient'); ta.focus(); return; }
    const instr = sh.body.querySelector('[data-es]').value.trim();
    const rec = saveMine({
      id: isMine ? init.id : 'u' + uid(), src: 'mine', name, nameFr: name, fr: true, cat: init.cat || 'Plat', area: init.area || '',
      img: init.id ? imgOf(init) : '', emoji: init.emoji && init.emoji !== '🌐' ? init.emoji : '📝', instr, tags: 'perso', yt: init.yt || '', link: init.link || '',
      ings, serv, time: init.time || estimateTime(instr, ings.length), est: init.time ? !!init.est : true
    });
    sh.close(); toast('📝 Recette enregistrée dans « Mes recettes »');
    onSaved && setTimeout(() => onSaved(rec), 60);
  };
  if (!init.id && !init.name) setTimeout(() => sh.body.querySelector('[data-en]').focus(), 350);
  else if (!ingText) setTimeout(() => ta.focus(), 350);
}

/* Choix d'un jour */
function dayPicker(title, cb, current) {
  const sh = openSheet({ title });
  const start = mondayOf(today()); const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
  const t = today();
  sh.body.innerHTML = `<div class="daypick">${days.map(d => { const x = fromIso(d); return `<button data-d="${d}" class="${d === current ? 'on' : ''}" style="${d < t ? 'opacity:.45' : ''}">${DAYS_FR[x.getDay()].slice(0, 3)}<b>${x.getDate()}</b>${d === t ? 'auj.' : MONTHS_FR[x.getMonth()]}</button>`; }).join('')}</div>
    <div class="row" style="margin:14px 0 8px;gap:8px"><input type="date" class="field" style="flex:1" value="${current || t}"><button class="btn sm" data-ok>OK</button></div>
    <button class="btn ghost block" data-none style="margin-bottom:6px">📌 Sans jour précis (${esc(T('unscheduled'))})</button>`;
  sh.body.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.d) { sh.close(); cb(b.dataset.d); }
    else if (b.dataset.none !== undefined) { sh.close(); cb(null); }
    else if (b.dataset.ok !== undefined) { const v = sh.body.querySelector('input[type=date]').value; if (v) { sh.close(); cb(v); } }
  };
}

/* ---------- Ajout aux courses (avec vérification) ---------- */
function addToListFlow(meals, after) {
  const doAdd = sel => {
    snapshot(); const keys = new Set();
    for (const m of meals) { const real = S.meals.find(x => x.id === m.id) || m; addMealToList(real, sel); (real.listKeys || []).forEach(k => keys.add(k)); }
    const n = keys.size;
    save(); renderTabs();
    toast(`🛒 ${n} ingrédient${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''}`, 'Annuler', () => { undo(); render(); });
    after && after();
  };
  if (!F('confirmAdd')) return doAdd(null);
  const rows = new Map();
  for (const m of meals) for (const r of mealIngredientRows(m)) {
    const x = rows.get(r.key) || { ...r, contribs: [] }; x.contribs.push({ q: r.q, u: r.u, txt: r.q === null ? r.desc : '', label: titleFr(m.recipe) }); rows.set(r.key, x);
  }
  const inList = new Set(S.list.filter(i => !i.checked).map(i => i.key));
  const sel = new Set([...rows.values()].filter(r => !(F('staples') && r.staple)).map(r => r.key));
  const sh = openSheet({ title: 'Ajouter aux courses', full: rows.size > 8 });
  const aisles = S.settings.aisles;
  const draw = () => {
    const groups = aisles.map(a => [a, [...rows.values()].filter(r => (aisles.some(x => x.id === r.aisle) ? r.aisle : 'divers') === a.id)]).filter(g => g[1].length);
    sh.body.innerHTML = `<p style="margin:0 0 10px;color:var(--muted);font-size:14px">Décochez ce que vous avez déjà à la maison.</p>
      <div class="row" style="gap:8px;margin-bottom:10px"><button class="chip" data-all="1">Tout cocher</button><button class="chip" data-all="0">Tout décocher</button></div>
      ${groups.map(([a, list]) => `<div class="label">${a.emoji} ${esc(a.name)}</div><div class="ings">${list.map(r => `
        <label class="ing" style="cursor:pointer"><span class="toggle" style="transform:scale(.8);margin:-4px"><input type="checkbox" data-k="${esc(r.key)}" ${sel.has(r.key) ? 'checked' : ''}><span></span></span>
        <span class="e">${F('emojis') ? r.emoji : ''}</span><span class="n">${esc(cap(r.fr))}<small>${r.staple ? 'Basique · ' : ''}${inList.has(r.key) ? 'Déjà sur la liste · ' : ''}${esc(itemQty({ contribs: r.contribs }))}</small></span></label>`).join('')}</div>`).join('')}`;
    sh.setFoot(`<button class="btn block" data-go>Ajouter ${sel.size} article${sel.size > 1 ? 's' : ''}</button>`);
    sh.foot.querySelector('[data-go]').onclick = () => { sh.close(); doAdd(sel); };
  };
  draw();
  sh.body.onchange = e => { const k = e.target.dataset.k; if (k === undefined) return; e.target.checked ? sel.add(k) : sel.delete(k); sh.foot.querySelector('[data-go]').textContent = `Ajouter ${sel.size} article${sel.size > 1 ? 's' : ''}`; };
  sh.body.onclick = e => { const b = e.target.closest('[data-all]'); if (!b) return; if (b.dataset.all === '1') rows.forEach((r, k) => sel.add(k)); else sel.clear(); draw(); };
}

/* ---------- Vue Semaine ---------- */
function mealRow(m) {
  const r = m.recipe;
  return `<div class="meal ${m.cooked ? 'cooked' : ''}" data-meal="${m.id}">
    ${thumb(r, 'mthumb', 'small')}
    <div class="mi"><div class="mt" data-rid="${r.id}">${esc(titleFr(r))}</div>
      <div class="mm"><span>👥 ${m.servings}</span>${F('times') ? `<span>⏱ ${r.est ? '~' : ''}${r.time} min</span>` : ''}${F('slots') && m.slot ? `<span>${m.slot === 'midi' ? '☀️ ' + esc(T('lunch')) : '🌙 ' + esc(T('dinner'))}</span>` : ''}${m.inList ? '<span>🛒 sur la liste</span>' : ''}${m.cooked ? '<span>✓ cuisiné</span>' : ''}</div></div>
    <div class="acts">${m.date && !m.cooked ? `<button class="pill" data-post="${m.id}" title="Reporter au lendemain">${I.next}</button>` : ''}<button class="pill" data-menu="${m.id}">${I.dots}</button></div></div>`;
}
function renderWeek() {
  const t = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const unsched = S.meals.filter(m => !m.date && !m.cooked);
  const late = S.meals.filter(m => m.date && m.date < t && !m.cooked && m.date >= addDays(t, -14));
  const weekMeals = S.meals.filter(m => m.date >= days[0] && m.date <= days[6]);
  const notInList = [...weekMeals, ...unsched].filter(m => !m.inList && !m.cooked);
  const end = fromIso(days[6]); const st = fromIso(days[0]);
  const isCur = weekStart === mondayOf(t);
  const sortSlot = (a, b) => (a.slot === 'midi' ? 0 : 1) - (b.slot === 'midi' ? 0 : 1) || a.created - b.created;
  $('#view').innerHTML = `
    <div class="hdr"><div><div class="sub">${esc(T('appName'))}</div><h1>${esc(T('weekTitle'))}</h1></div><button class="iconbtn" data-plan>${I.plus}</button></div>
    ${!weekMeals.length && !unsched.length ? `<div class="hero"><div class="deco">🍲</div><h2>Qu’est-ce qu’on mange ?</h2><p>Choisissez le nombre de plats, vos envies pour chacun, et on vous propose des recettes.</p><button class="btn" data-plan>✨ ${esc(T('planBtn'))}</button></div>` :
      `<div class="wrap row" style="margin-bottom:12px;gap:8px"><button class="btn" style="flex:1" data-plan>✨ ${esc(T('planBtn'))}</button>${notInList.length ? `<button class="btn ghost" style="flex:1" data-alllist>🛒 Tout aux courses (${notInList.length})</button>` : ''}</div>`}
    ${F('lateBanner') && late.length ? `<div class="banner"><span style="flex:1">⏰ <b>${late.length} repas</b> pas encore cuisiné${late.length > 1 ? 's' : ''}. On décale ?</span><button class="btn sm" data-late>Reporter</button><button class="pill" data-lateok title="Marquer cuisinés">✓</button></div>` : ''}
    ${unsched.length ? `<div class="unsched"><div class="dayh"><b>📌 ${esc(T('unscheduled'))}</b><span style="font-size:12px;color:var(--muted)">${unsched.length} plat${unsched.length > 1 ? 's' : ''}</span></div>${unsched.map(mealRow).join('')}</div>` : ''}
    <div class="weeknav"><button data-wk="-1">‹</button><div style="text-align:center"><b>${isCur ? 'Cette semaine' : weekStart === mondayOf(addDays(t, 7)) ? 'Semaine prochaine' : 'Semaine'}</b><div style="font-size:12.5px;color:var(--muted)">${st.getDate()} ${MONTHS_FR[st.getMonth()]} – ${end.getDate()} ${MONTHS_FR[end.getMonth()]}</div></div><button data-wk="1">›</button></div>
    ${days.map(d => { const ms = S.meals.filter(m => m.date === d).sort(sortSlot); return `<div class="day ${d === t ? 'today' : ''} ${d < t ? 'past' : ''}"><div class="dayh"><b>${dayLabel(d, true)}${d === t ? '<span class="tag">Auj.</span>' : ''}</b><button class="add" data-addday="${d}">+</button></div>${ms.length ? ms.map(mealRow).join('') : `<div class="empty">${esc(T('emptyWeek'))}</div>`}</div>`; }).join('')}
    ${!isCur ? `<div class="wrap" style="text-align:center;margin-top:6px"><button class="link" data-wk="0">Revenir à cette semaine</button></div>` : ''}`;
}
$('#view').addEventListener('click', e => {
  if (view !== 'week') return;
  const b = e.target.closest('[data-plan],[data-wk],[data-addday],[data-post],[data-menu],[data-meal],[data-late],[data-lateok],[data-alllist]');
  if (!b) return; const d = b.dataset;
  if (d.plan !== undefined) startWizard({});
  else if (d.wk !== undefined) { weekStart = d.wk === '0' ? mondayOf(today()) : addDays(weekStart, 7 * +d.wk); renderWeek(); }
  else if (d.addday) startWizard({ count: 1, date: d.addday });
  else if (d.post) { snapshot(); const m = S.meals.find(x => x.id === d.post); moveMeal(m.id, addDays(m.date < today() ? today() : m.date, m.date < today() ? 0 : 1)); toast(`➡️ Reporté à ${relDay(m.date).toLowerCase()}`, 'Annuler', () => { undo(); render(); }); render(); }
  else if (d.menu) mealMenu(S.meals.find(x => x.id === d.menu));
  else if (d.late !== undefined) postponeLate();
  else if (d.lateok !== undefined) { snapshot(); S.meals.filter(m => m.date && m.date < today() && !m.cooked).forEach(m => m.cooked = true); save(); render(); toast('Marqués comme cuisinés', 'Annuler', () => { undo(); render(); }); }
  else if (d.alllist !== undefined) { const t = today(); const days0 = addDays(weekStart, 0), days6 = addDays(weekStart, 6); addToListFlow(S.meals.filter(m => !m.inList && !m.cooked && (!m.date || (m.date >= days0 && m.date <= days6))), render); }
  else if (d.meal) { const m = S.meals.find(x => x.id === d.meal); openRecipe(m.recipe, { mode: 'meal', meal: m }); }
});
function postponeLate() {
  snapshot();
  const t = today(); const late = S.meals.filter(m => m.date && m.date < t && !m.cooked).sort((a, b) => a.date.localeCompare(b.date));
  // On décale tout le planning à venir pour garder l'ordre des plats
  const shift = Math.round((fromIso(t) - fromIso(late[0].date)) / DAY);
  S.meals.filter(m => m.date && m.date >= late[0].date && !m.cooked).forEach(m => m.date = addDays(m.date, shift));
  save(); render(); toast(`📅 Planning décalé de ${shift} jour${shift > 1 ? 's' : ''}`, 'Annuler', () => { undo(); render(); });
}
function mealMenu(m) {
  menuSheet(esc(titleFr(m.recipe)), [
    { icon: '📖', label: 'Voir la recette', fn: () => openRecipe(m.recipe, { mode: 'meal', meal: m }) },
    m.date && { icon: '➡️', label: 'Reporter au lendemain', fn: () => { snapshot(); moveMeal(m.id, addDays(m.date, 1)); render(); toast('Reporté à ' + relDay(m.date).toLowerCase(), 'Annuler', () => { undo(); render(); }); } },
    { icon: '📅', label: 'Changer de jour…', fn: () => dayPicker('Déplacer au…', d => { moveMeal(m.id, d); render(); toast(d ? 'Déplacé à ' + relDay(d).toLowerCase() : 'Déplacé dans « ' + T('unscheduled') + ' »'); }, m.date) },
    F('slots') && { icon: m.slot === 'midi' ? '🌙' : '☀️', label: m.slot === 'midi' ? 'Passer au ' + T('dinner').toLowerCase() : 'Passer au ' + T('lunch').toLowerCase(), fn: () => { m.slot = m.slot === 'midi' ? 'soir' : 'midi'; save(); render(); } },
    { icon: '🔄', label: 'Remplacer par une autre recette', fn: () => startWizard({ replace: m }) },
    { icon: '🛒', label: m.inList ? 'Retirer ses ingrédients des courses' : 'Ajouter ses ingrédients aux courses', fn: () => { if (m.inList) { removeMealFromList(m.id); save(); render(); toast('Retiré de la liste'); } else addToListFlow([m], render); } },
    { icon: '✅', label: m.cooked ? 'Marquer comme pas cuisiné' : 'Marquer comme cuisiné', fn: () => { m.cooked = !m.cooked; save(); render(); } },
    { icon: '📋', label: 'Dupliquer', fn: () => { const c = addMeal(m.recipe, { date: m.date ? addDays(m.date, 1) : null, servings: m.servings, slot: m.slot }); render(); toast('Dupliqué au ' + (c.date ? relDay(c.date).toLowerCase() : T('unscheduled'))); } },
    { icon: '🗑️', label: 'Supprimer', danger: true, fn: () => { removeMeal(m.id); render(); toast('Repas supprimé' + (m.inList ? ' (et retiré des courses)' : ''), 'Annuler', () => { undo(); render(); }); } }
  ]);
}

/* ---------- Assistant « Planifier la semaine » ---------- */
function startWizard({ count, date, replace }) {
  const t = today();
  const W = {
    step: count || replace ? 'criteria' : 'setup', count: count || 4, servings: replace ? replace.servings : S.settings.servings,
    start: date || t, i: 0, dishes: [], replace, single: !!(count || replace), allCui: false
  };
  const sh = openSheet({ full: true, title: '' });
  const ensure = () => { while (W.dishes.length < W.count) W.dishes.push({ c: null, recipe: null, servings: W.servings, date: null, slot: 'soir' }); W.dishes.length = W.count; };
  const prog = () => W.single ? '' : `<div class="prog" style="padding:0 0 12px">${W.dishes.map((d, i) => `<i class="${i === W.i && W.step !== 'recap' ? 'cur' : d.recipe ? 'done' : ''}"></i>`).join('')}</div>`;
  const pickedIds = () => new Set(W.dishes.filter((d, i) => d.recipe && i !== W.i).map(d => d.recipe.id));
  let results = [];

  const draw = () => {
    sh.body.scrollTop = 0;
    if (W.step === 'setup') {
      sh.head.textContent = T('planBtn');
      const starts = [[t, 'Aujourd’hui'], [addDays(t, 1), 'Demain'], [addDays(mondayOf(t), 7), 'Lundi prochain']];
      sh.body.innerHTML = `
        <div class="label" style="margin-top:4px">Combien de plats cette semaine ?</div>
        <div class="big-step"><button data-n="-1">−</button><b>${W.count}</b><button data-n="1">+</button></div>
        <div class="serv" style="margin-top:0"><div><b>Pour combien de personnes ?</b><div style="font-size:12px;color:var(--muted)">Modifiable plat par plat ensuite</div></div><div class="stepper"><button data-p="-1">−</button><b>${W.servings}</b><button data-p="1">+</button></div></div>
        ${F('autoDays') ? `<div class="label">On commence…</div><div class="chips">${starts.map(([d, l]) => `<button class="chip ${W.start === d ? 'on' : ''}" data-start="${d}">${l}</button>`).join('')}<label class="chip" style="position:relative">📅 ${starts.some(s => s[0] === W.start) ? 'Autre date' : dayLabel(W.start, true)}<input type="date" data-sdate style="position:absolute;inset:0;opacity:0" value="${W.start}"></label></div>
        <p style="color:var(--muted);font-size:13.5px;margin:10px 2px">Un plat par jour à partir de cette date. Vous pourrez tout décaler ensuite.</p>` : ''}`;
      sh.setFoot(`<button class="btn block" data-go>C’est parti →</button>`);
    } else if (W.step === 'criteria') {
      ensure(); const d = W.dishes[W.i];
      if (!d.c) d.c = W.i > 0 && W.dishes[W.i - 1].c && W.sameAsPrev ? JSON.parse(JSON.stringify(W.dishes[W.i - 1].c)) : newCriteria();
      sh.head.textContent = W.replace ? 'Remplacer le plat' : W.single ? 'Ajouter un plat' : `Plat ${W.i + 1} sur ${W.count}`;
      sh.body.innerHTML = `${prog()}
        <div class="finder-box" style="margin-top:0"><div style="font-weight:800;font-size:15px;margin:0 2px 8px">🔎 Vous savez déjà ce que vous voulez ?</div>
          <div class="row" style="gap:8px"><div style="flex:1">${findBar('', 'data-wfind')}</div><button class="btn sm" data-wgo style="height:48px;flex:none">Chercher</button></div>
          <p>Dans l’app et en ligne. Introuvable ? Vous pourrez créer la recette vous-même.</p></div>
        <div style="font-size:15px;color:var(--muted);margin-top:16px">…ou dites-nous ce qui vous ferait envie${W.single ? '' : ' pour ce plat'} :</div>
        ${W.i > 0 && !W.single ? `<button class="chip" style="margin-top:10px" data-prev>↺ Mêmes critères que le plat ${W.i}</button>` : ''}
        <div data-crit></div><div style="height:12px"></div>`;
      bindCriteria(sh.body.querySelector('[data-crit]'), d.c, updateCount);
      sh.setFoot(`${F('random') ? `<button class="btn ghost" data-rand style="flex:none;padding:0 16px">🎲</button>` : ''}<button class="btn" style="flex:1" data-res>Voir les recettes</button>`);
      updateCount();
    } else if (W.step === 'results') {
      const d = W.dishes[W.i];
      sh.head.innerHTML = `<button class="link" data-back style="font-size:16px">‹ Critères</button>`;
      const pk = pickedIds();
      sh.body.innerHTML = `${prog()}<div class="count" style="margin:0 0 10px"><span>${results.length} recette${results.length > 1 ? 's' : ''}${W.single ? '' : ` pour le plat ${W.i + 1}`}</span>
        <select data-sort style="border:0;background:var(--surface);border-radius:10px;height:34px;padding:0 8px;font-size:14px;box-shadow:var(--shadow)"><option value="mix">Mélangé</option><option value="fast">Plus rapides</option><option value="few">Moins d’ingrédients</option><option value="az">A → Z</option></select></div>
        ${results.length ? '<div data-grid style="margin:0 -16px"></div>' : `<div class="loader">😕 Aucune recette avec ces critères.<br><br><button class="btn soft" data-back>Assouplir les critères</button></div>`}<div data-spoon></div>`;
      sh.body.querySelector('[data-sort]') && (sh.body.querySelector('[data-sort]').value = d.c.sort);
      if (results.length) mountGrid(sh.body.querySelector('[data-grid]'), results, {
        badge: r => pk.has(r.id) ? '<span class="picked">Déjà choisi</span>' : (d.recipe && d.recipe.id === r.id ? '<span class="picked">✓ Choisi</span>' : ''),
        onOpen: r => openRecipe(r, { mode: 'pick', servings: d.servings, onPick: (rec, serv) => pick(rec, serv) })
      });
      sh.setFoot(F('random') && results.length ? `<button class="btn ghost block" data-rand>🎲 Choisir au hasard</button>` : '');
    } else if (W.step === 'recap') {
      sh.head.textContent = 'Votre semaine';
      const opts = Array.from({ length: 14 }, (_, i) => addDays(mondayOf(W.start), i));
      sh.body.innerHTML = `${prog()}
        ${W.dishes.map((d, i) => `<div class="pickrow">${thumb(d.recipe, 'pthumb', 'small')}<div class="pi"><div data-rid="${d.recipe.id}">${esc(titleFr(d.recipe))}</div>
          <div style="font-size:12px;color:var(--muted);font-weight:500;margin-top:3px">👥 ${d.servings} · <button class="link" data-change="${i}" style="font-size:12px">Changer</button></div></div>
          <select data-day="${i}"><option value="">📌 Sans jour</option>${opts.map(o => `<option value="${o}" ${d.date === o ? 'selected' : ''}>${dayLabel(o)} ${o === today() ? '(auj.)' : ''}</option>`).join('')}</select></div>`).join('')}
        <label class="check" style="margin-top:14px"><span style="flex:1"><b>🛒 Ajouter les ingrédients aux courses</b><div style="font-size:12.5px;color:var(--muted)">Classés par rayon pour ${esc(T('storeName'))}</div></span><span class="toggle"><input type="checkbox" data-tolist ${W.toList !== false ? 'checked' : ''}><span></span></span></label>`;
      sh.setFoot(`<button class="btn block green" data-done>✓ Valider ${W.count > 1 ? 'la semaine' : ''}</button>`);
    }
  };
  let countTimer;
  function updateCount() {
    clearTimeout(countTimer);
    countTimer = setTimeout(() => {
      const d = W.dishes[W.i]; const n = searchLocal(d.c).length;
      const b = sh.foot.querySelector('[data-res]'); if (b) b.textContent = `Voir les ${n} recette${n > 1 ? 's' : ''}${F('spoon') && S.settings.spoonKey ? '+' : ''} →`;
    }, 120);
  }
  async function showResults() {
    const d = W.dishes[W.i];
    if (!DB.recipes.length && DB.loading) { toast('Chargement des recettes…'); return; }
    results = searchLocal(d.c); W.step = 'results'; draw();
    if (F('spoon') && S.settings.spoonKey) {
      const box = sh.body.querySelector('[data-spoon]'); box.innerHTML = '<div class="loader">Recherche de recettes supplémentaires…</div>';
      try {
        const extra = (await SPOON.search(d.c)).filter(r => !results.find(x => x.name === r.name));
        if (W.step !== 'results') return;
        results = searchLocal({ ...d.c, sort: d.c.sort }, [...results, ...extra]); draw();
      } catch (e) { box.innerHTML = `<div class="loader">Spoonacular indisponible (${esc(e.message)})</div>`; }
    }
  }
  function pick(rec, serv) {
    const d = W.dishes[W.i]; d.recipe = rec; d.servings = serv;
    S.lastCriteria = d.c; save();
    if (W.replace) {
      const m = W.replace; const was = m.inList;
      if (was) removeMealFromList(m.id, true);
      m.recipe = snapshotRecipe(rec); m.servings = serv; m.cooked = false;
      S.history.push({ id: rec.id, t: Date.now() });
      if (was) addMealToList(m);
      save(); sh.close(); render(); toast('🔄 Plat remplacé' + (was ? ' (liste mise à jour)' : '')); return;
    }
    const next = W.dishes.findIndex((x, i) => !x.recipe && i > W.i);
    const anyEmpty = W.dishes.findIndex(x => !x.recipe);
    if (next >= 0 || anyEmpty >= 0) { W.i = next >= 0 ? next : anyEmpty; W.step = 'criteria'; draw(); toast(`✓ Plat ${W.dishes.indexOf(d) + 1} choisi !`); }
    else {
      if (F('autoDays')) {
        const taken = new Set(S.meals.filter(m => m.date && !m.cooked).map(m => m.date));
        let day = W.start;
        W.dishes.forEach(x => { if (x.date) return; if (W.single) { x.date = W.start; return; } let guard = 0; while (taken.has(day) && guard++ < 14) day = addDays(day, 1); x.date = day; taken.add(day); day = addDays(day, 1); });
      }
      W.step = 'recap'; draw();
    }
  }
  const randomPick = () => {
    const d = W.dishes[W.i]; const pool = (W.step === 'results' ? results : searchLocal(d.c)).filter(r => !pickedIds().has(r.id));
    if (!pool.length) return toast('Aucune recette avec ces critères');
    const r = pool[Math.floor(Math.random() * pool.length)];
    openRecipe(r, { mode: 'pick', servings: d.servings, onPick: (rec, serv) => pick(rec, serv) });
  };
  const handler = e => {
    const b = e.target.closest('button,[data-start]'); if (!b) return; const d = b.dataset;
    if (d.n) { W.count = clamp(W.count + +d.n, 1, 14); draw(); }
    else if (d.p) { W.servings = clamp(W.servings + +d.p, 1, 20); W.dishes.forEach(x => x.servings = W.servings); draw(); }
    else if (d.start) { W.start = d.start; draw(); }
    else if (d.go !== undefined) { ensure(); W.dishes.forEach(x => x.servings = W.servings); W.step = 'criteria'; draw(); }
    else if (d.prev !== undefined) { W.dishes[W.i].c = JSON.parse(JSON.stringify(W.dishes[W.i - 1].c)); W.sameAsPrev = true; draw(); }
    else if (d.res !== undefined) showResults();
    else if (d.wgo !== undefined) findDish();
    else if (d.rand !== undefined) randomPick();
    else if (d.back !== undefined) { W.step = 'criteria'; draw(); }
    else if (d.change !== undefined) { W.i = +d.change; W.step = 'criteria'; draw(); }
    else if (d.done !== undefined) finish();
  };
  function findDish() {
    const inp = sh.body.querySelector('[data-wfind]'); const q = inp ? inp.value.trim() : '';
    if (inp) inp.blur();
    const d = W.dishes[W.i];
    openFinderSheet(q, (r, fsh) => openRecipe(r, { mode: 'pick', servings: d.servings, onPick: (rec, serv) => { fsh.close(); pick(rec, serv); } }));
  }
  sh.body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.wfind !== undefined) { e.preventDefault(); findDish(); } });
  sh.body.addEventListener('click', handler); sh.foot.addEventListener('click', handler); sh.el.querySelector('.sh').addEventListener('click', handler);
  sh.body.addEventListener('change', e => {
    if (e.target.dataset.sort !== undefined) { W.dishes[W.i].c.sort = e.target.value; results = searchLocal(W.dishes[W.i].c, results); draw(); }
    if (e.target.dataset.day !== undefined) W.dishes[+e.target.dataset.day].date = e.target.value || null;
    if (e.target.dataset.tolist !== undefined) W.toList = e.target.checked;
    if (e.target.dataset.sdate !== undefined && e.target.value) { W.start = e.target.value; draw(); }
  });
  function finish() {
    snapshot();
    const meals = W.dishes.map(d => addMeal(d.recipe, { date: d.date, servings: d.servings, slot: F('slots') ? 'soir' : null }));
    sh.close();
    const first = meals.find(m => m.date); weekStart = mondayOf(first ? first.date : today());
    view = 'week'; render();
    if (W.toList !== false) addToListFlow(meals, render);
    else toast(`✓ ${meals.length} plat${meals.length > 1 ? 's' : ''} planifié${meals.length > 1 ? 's' : ''}`);
  }
  if (!W.single) ensure();
  draw();
}

/* ---------- Vue Recettes ---------- */
function renderRecipes() {
  const c = recState.c;
  const favs = Object.values(S.favorites);
  const nFilters = c.types.length + (c.styles || []).length + c.cuisines.length + (c.maxTime ? 1 : 0) + (c.easy ? 1 : 0) + c.include.length + c.exclude.length;
  $('#view').innerHTML = `
    <div class="hdr"><div><div class="sub">${DB.recipes.length ? DB.recipes.length + ' recettes' : ''}</div><h1>${esc(T('recipesTitle'))}</h1></div><button class="iconbtn" data-newrec aria-label="Créer une recette">${I.plus}</button></div>
    <div class="search"><input class="field" data-q placeholder="Rechercher : poulet, curry, pâtes…" value="${esc(c.keyword)}" enterkeyhint="search">${I.search.replace('<svg', '<svg')}</div>
    <div class="wrap row" style="gap:8px;margin-bottom:6px">
      ${F('favorites') ? `<div class="seg" style="flex:1"><button data-mode="explore" class="${recState.mode === 'explore' ? 'on' : ''}">Explorer</button><button data-mode="fav" class="${recState.mode === 'fav' ? 'on' : ''}">❤️ ${favs.length}</button><button data-mode="mine" class="${recState.mode === 'mine' ? 'on' : ''}">📝 ${Object.keys(S.mine || {}).length}</button></div>` : '<div style="flex:1"></div>'}
      <button class="chip ${nFilters ? 'on' : ''}" data-filters>⚙︎ Filtres${nFilters ? ' · ' + nFilters : ''}</button></div>
    <div class="wrap chips scroll" style="margin-top:6px">${DISH_STYLES.map(s => `<button class="chip ${(c.styles || []).includes(s.id) ? 'on' : ''}" data-qs="${s.id}">${s.emoji} ${s.label}</button>`).join('')}</div>
    <div class="wrap chips scroll">${DISH_TYPES.filter(t => t.id !== 'main').map(t => `<button class="chip ${c.types.includes(t.id) ? 'on' : ''}" data-qt="${t.id}">${t.emoji} ${t.label}</button>`).join('')}</div>
    <div data-body></div>`;
  drawRecipeResults();
}
function drawRecipeResults() {
  const box = $('[data-body]'); if (!box) return;
  if (!DB.recipes.length) {
    box.innerHTML = DB.loading ? `<div class="loader">Chargement des recettes en ligne…<div class="bar"><i style="width:${Math.round(DB.progress * 100)}%"></i></div></div>` : `<div class="loader">${esc(DB.error || 'Aucune recette chargée.')}<br><br><button class="btn soft" data-reload>Réessayer</button></div>`;
    return;
  }
  const c = { ...recState.c, favOnly: recState.mode === 'fav' };
  const mine = recState.mode === 'mine';
  const kw = (c.keyword || '').trim();
  let list;
  if (mine) list = searchLocal({ ...c, favOnly: false }, Object.values(S.mine || {}));
  else if (kw.length >= 2) { // le nom du plat d'abord (tous les mots), puis les autres correspondances
    const named = rankSmart(searchLocal({ ...c, keyword: '' }), analyzeQuery(kw));
    const set = new Set(named);
    list = named.concat(searchLocal(c).filter(r => !set.has(r)));
  } else list = searchLocal(c);
  box.innerHTML = `${kw.length >= 2 && !mine ? `<div style="padding:0 16px 8px"><button class="btn soft block" data-online>🌐 Chercher « ${esc(kw)} » en ligne aussi</button></div>` : ''}
    ${mine ? `<div style="padding:0 16px 8px"><button class="btn soft block" data-newrec>✍️ Créer une recette</button></div>` : ''}
    <div class="count"><span>${list.length} recette${list.length > 1 ? 's' : ''}${DB.loading ? ' · chargement des autres…' : ''}</span></div><div data-g></div>`;
  if (!list.length) box.querySelector('[data-g]').innerHTML = `<div class="loader">${recState.mode === 'fav' && !Object.keys(S.favorites).length ? 'Touchez 🤍 sur une recette pour l’ajouter aux favoris.' : mine ? 'Vos recettes créées ou modifiées apparaîtront ici.<br>Touchez ✏️ sur n’importe quelle recette pour l’adapter.' : 'Aucune recette ne correspond.'}</div>`;
  else mountGrid(box.querySelector('[data-g]'), list, { onOpen: r => openRecipe(r, { mode: 'browse' }) });
}
$('#view').addEventListener('click', e => {
  if (view !== 'recipes') return;
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.mode) { recState.mode = d.mode; renderRecipes(); }
  else if (d.qs) { const c = recState.c; c.styles = c.styles || []; const i = c.styles.indexOf(d.qs); i >= 0 ? c.styles.splice(i, 1) : c.styles.push(d.qs); b.classList.toggle('on'); drawRecipeResults(); }
  else if (d.qt) { const c = recState.c; const i = c.types.indexOf(d.qt); i >= 0 ? c.types.splice(i, 1) : c.types.push(d.qt); b.classList.toggle('on'); drawRecipeResults(); }
  else if (d.filters !== undefined) {
    const sh = openSheet({ title: 'Filtres', full: true, onClose: () => renderRecipes() });
    sh.body.innerHTML = '<div data-crit></div><div style="height:10px"></div>';
    bindCriteria(sh.body.querySelector('[data-crit]'), recState.c, () => { });
    sh.setFoot(`<button class="btn ghost" style="flex:1" data-reset>Réinitialiser</button><button class="btn" style="flex:1" data-ok>Voir les recettes</button>`);
    sh.foot.onclick = ev => { if (ev.target.closest('[data-reset]')) { recState.c = newCriteria(); recState.c.types = []; sh.close(); } else if (ev.target.closest('[data-ok]')) sh.close(); };
  } else if (d.reload !== undefined) { loadRecipes(true); drawRecipeResults(); }
  else if (d.online !== undefined) openFinderSheet(recState.c.keyword.trim(), r => openRecipe(r, { mode: 'browse' }));
  else if (d.newrec !== undefined) openRecipeEditor(null, r => openRecipe(r, { mode: 'browse' }));
});
on('mine', () => { if (view === 'recipes') { const y = $('#view').scrollTop; renderRecipes(); $('#view').scrollTop = y; } });
let qTimer;
$('#view').addEventListener('input', e => {
  if (view === 'recipes' && e.target.dataset.q !== undefined) { recState.c.keyword = e.target.value; clearTimeout(qTimer); qTimer = setTimeout(drawRecipeResults, 200); }
});
$('#view').addEventListener('keydown', e => { if (view === 'recipes' && e.target.dataset.q !== undefined && e.key === 'Enter') e.target.blur(); });

/* ---------- Vue Courses (liste manuscrite) ---------- */
function renderList(keepFocus) {
  const items = S.list;
  const total = items.length, done = items.filter(i => i.checked).length;
  const aisles = S.settings.aisles;
  const known = new Set(aisles.map(a => a.id));
  const byAisle = aisles.map(a => [a, items.filter(i => (known.has(i.aisle) ? i.aisle : 'divers') === a.id)]).filter(([, l]) => l.length);
  const sortItems = l => F('checkedToBottom') ? [...l].sort((a, b) => (a.checked - b.checked) || (a.added - b.added)) : l;
  const d = new Date();
  const hand = F('handwriting');
  $('#view').innerHTML = `
    <div class="row" style="justify-content:flex-end;gap:8px;padding:2px 16px 10px">
      ${F('share') && total ? `<button class="iconbtn" data-lshare>${I.share}</button>` : ''}<button class="iconbtn" data-lmenu>${I.dots}</button></div>
    <div class="paper ${F('paperLines') ? 'lines' : ''} ${hand ? '' : 'plain'}">
      ${F('paperLines') ? '<div class="holes"><i></i><i></i><i></i><i></i><i></i></div>' : ''}
      <h2 class="ltitle">${esc(T('listTitle'))}</h2>
      <div class="lsub"><span>${esc(T('storeName'))} · ${d.getDate()} ${MONTHS_FR[d.getMonth()]}</span><span>${total ? `${done}/${total} ✓` : ''}</span></div>
      <form class="additem" data-addform><input data-additem list="ingdl2" placeholder="${esc(T('addItemPh'))}" enterkeyhint="done" autocomplete="off"><button type="submit">＋</button></form>
      <datalist id="ingdl2">${[...new Set(ING_LIST.map(e => e.fr))].map(n => `<option value="${esc(cap(n))}">`).join('')}</datalist>
      ${!total ? `<div class="lempty">La liste est vide ✎<br><span style="font-size:.8em">Ajoutez un plat de la semaine ou écrivez un article ci-dessus.</span></div>` : ''}
      ${total && done === total ? `<div class="lempty">Tout est pris ! 🎉<br><button class="link" data-clearchecked style="font-family:inherit;font-size:1em">→ vider la liste</button></div>` : ''}
      ${byAisle.map(([a, l]) => {
        const shown = F('hideChecked') ? l.filter(i => !i.checked) : l; if (!shown.length) return '';
        const left = l.filter(i => !i.checked).length;
        return `<div class="aisle ${left ? '' : 'alldone'}"><h4>${F('emojis') ? `<span style="font-family:var(--ui);font-size:20px">${a.emoji}</span>` : ''}<span class="mk">${esc(a.name)}</span><small>${left ? left : '✓'}</small></h4>
        ${sortItems(shown).map(i => { const q = i.qtyOverride || itemQty(i); const src = F('showSources') ? itemSources(i) : []; return `<div class="it ${i.checked ? 'done' : ''}" data-it="${i.id}"><span class="bx">${I.tick}</span>${F('emojis') ? `<span class="em">${i.emoji}</span>` : ''}<span class="nm">${esc(cap(i.name))}<i class="strike"></i>${src.length ? `<small>pour ${esc(src.join(', '))}</small>` : ''}</span><span class="qt">${esc(q)}</span></div>`; }).join('')}</div>`;
      }).join('')}
    </div>
    ${total ? `<div class="lfoot">${done ? `<button class="btn ghost sm" data-clearchecked>🧹 Retirer les ${done} pris</button>` : ''}<span style="font-size:12px;color:var(--muted);width:100%;text-align:center">Touchez pour cocher · appui long pour modifier</span></div>` : ''}`;
  if (keepFocus) { const inp = $('[data-additem]'); inp && inp.focus({ preventScroll: true }); }
}
on('tr-ing', () => {
  // les noms traduits des articles de la liste sont mis à jour
  let ch = false;
  for (const it of S.list) if (!it.manual && it.en) { const f = ingFr(it.en); if (f !== it.name) { it.name = f; ch = true; } }
  if (ch) { save(); if (view === 'list' && document.activeElement?.dataset?.additem === undefined) renderList(); }
});
let pressTimer = null, pressed = false;
$('#view').addEventListener('pointerdown', e => {
  if (view !== 'list') return; const it = e.target.closest('[data-it]'); if (!it) return;
  pressed = false; clearTimeout(pressTimer);
  pressTimer = setTimeout(() => { pressed = true; editItem(S.list.find(x => x.id === it.dataset.it)); }, 480);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => $('#view').addEventListener(ev, () => clearTimeout(pressTimer)));
$('#view').addEventListener('scroll', () => clearTimeout(pressTimer), { passive: true });
$('#view').addEventListener('contextmenu', e => { if (view === 'list' && e.target.closest('[data-it]')) e.preventDefault(); });
$('#view').addEventListener('click', e => {
  if (view !== 'list') return;
  const it = e.target.closest('[data-it]');
  if (it) {
    if (pressed) { pressed = false; return; }
    const item = S.list.find(x => x.id === it.dataset.it); item.checked = !item.checked; save();
    it.classList.toggle('done', item.checked);
    if (navigator.vibrate) navigator.vibrate(8);
    clearTimeout(window._lr); window._lr = setTimeout(() => { if (view === 'list') { const y = $('#view').scrollTop; renderList(); $('#view').scrollTop = y; renderTabs(); } }, 650);
    return;
  }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.clearchecked !== undefined) { snapshot(); const n = S.list.filter(i => i.checked).length; S.list = S.list.filter(i => !i.checked); save(); render(); toast(`🧹 ${n} article${n > 1 ? 's' : ''} retiré${n > 1 ? 's' : ''}`, 'Annuler', () => { undo(); render(); }); }
  else if (d.lshare !== undefined) shareList();
  else if (d.lmenu !== undefined) menuSheet('Liste de courses', [
    { icon: '🧹', label: 'Retirer les articles pris', fn: () => { snapshot(); S.list = S.list.filter(i => !i.checked); save(); render(); toast('Articles pris retirés', 'Annuler', () => { undo(); render(); }); } },
    { icon: '↺', label: 'Tout décocher', fn: () => { S.list.forEach(i => i.checked = false); save(); render(); } },
    F('share') && { icon: '📤', label: 'Partager / envoyer la liste', fn: shareList },
    { icon: '📥', label: 'Coller une liste reçue', fn: pasteList },
    { icon: '🗂️', label: 'Ordre des rayons du magasin', fn: () => { go('settings'); setTimeout(() => $('#aisles')?.scrollIntoView({ behavior: 'smooth' }), 80); } },
    { icon: '🗑️', label: 'Vider toute la liste', danger: true, fn: () => confirmSheet('Vider toute la liste ?', 'Vider', () => { snapshot(); S.list = []; S.meals.forEach(m => m.inList = false); save(); render(); toast('Liste vidée', 'Annuler', () => { undo(); render(); }); }, true) }
  ]);
});
$('#view').addEventListener('submit', e => {
  if (view !== 'list') return; e.preventDefault();
  const inp = $('[data-additem]'); const parts = inp.value.split(/[,;]+/).map(s => s.trim()).filter(Boolean);
  let last; for (const p of parts) last = addManualItem(p);
  if (last) { renderList(true); renderTabs(); const a = S.settings.aisles.find(x => x.id === last.aisle); toast(`${last.emoji} ${esc(last.name)} → ${esc(a ? a.name : 'Divers')}`, 'Changer', () => editItem(last)); }
});
function editItem(item) {
  if (!item) return;
  const sh = openSheet({ title: 'Modifier l’article', onClose: () => { if (view === 'list') renderList(); } });
  const draw = () => {
    sh.body.innerHTML = `
      <div class="label" style="margin-top:0">Nom</div><div class="row"><input class="field" style="width:64px;text-align:center;font-size:22px" data-emo value="${esc(item.emoji)}"><input class="field" data-name value="${esc(cap(item.name))}"></div>
      <div class="label">Quantité</div><input class="field" data-qty value="${esc(item.qtyOverride || itemQty(item))}" placeholder="ex : 500 g, 2 paquets…">
      ${itemSources(item).length ? `<div style="font-size:13px;color:var(--muted);margin-top:8px">Pour : ${esc(itemSources(item).join(', '))}</div>` : ''}
      <div class="label">Rayon</div>
      <div class="chips">${S.settings.aisles.map(a => `<button class="chip ${item.aisle === a.id ? 'on' : ''}" data-aisle="${a.id}">${a.emoji} ${esc(a.name)}</button>`).join('')}</div>
      <label class="check" style="margin-top:12px"><span style="flex:1;font-size:14.5px">Toujours ranger « ${esc(item.name)} » dans ce rayon</span><span class="toggle"><input type="checkbox" data-remember checked><span></span></span></label>
      <div class="row" style="gap:10px;margin-top:16px"><button class="btn ghost" style="flex:1;color:#D23B3B" data-del>🗑️ Supprimer</button><button class="btn" style="flex:1" data-save>Enregistrer</button></div>`;
  };
  draw();
  sh.body.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.aisle) { item.aisle = b.dataset.aisle; $$('[data-aisle]', sh.body).forEach(x => x.classList.toggle('on', x === b)); }
    else if (b.dataset.del !== undefined) { snapshot(); S.list = S.list.filter(x => x !== item); save(); sh.close(); toast('Article supprimé', 'Annuler', () => { undo(); render(); }); }
    else if (b.dataset.save !== undefined) {
      const nm = sh.body.querySelector('[data-name]').value.trim(); if (nm) item.name = nm;
      item.emoji = sh.body.querySelector('[data-emo]').value.trim() || item.emoji;
      const q = sh.body.querySelector('[data-qty]').value.trim(); item.qtyOverride = q && q !== itemQty(item) ? q : '';
      if (sh.body.querySelector('[data-remember]').checked) { S.settings.aisleOverrides[item.key] = item.aisle; S.list.forEach(x => { if (x.key === item.key) x.aisle = item.aisle; }); }
      if (item.en && nm) item.manual = item.manual || false;
      save(); sh.close();
    }
  };
}
function listText() {
  const aisles = S.settings.aisles; const known = new Set(aisles.map(a => a.id));
  let out = `🛒 ${T('listTitle')} – ${T('storeName')}\n`;
  for (const a of aisles) {
    const l = S.list.filter(i => !i.checked && (known.has(i.aisle) ? i.aisle : 'divers') === a.id); if (!l.length) continue;
    out += `\n${a.emoji} ${a.name}\n` + l.map(i => { const q = i.qtyOverride || itemQty(i); return `☐ ${cap(i.name)}${q ? ' — ' + q : ''}`; }).join('\n') + '\n';
  }
  return out;
}
async function shareList() {
  const text = listText();
  if (navigator.share) { try { await navigator.share({ title: T('listTitle'), text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('📋 Liste copiée'); } catch (e) { toast('Partage indisponible'); }
}
function pasteList() {
  const sh = openSheet({ title: 'Coller une liste' });
  sh.body.innerHTML = `<p style="margin:0 0 8px;color:var(--muted);font-size:14px">Collez la liste reçue (un article par ligne). Chaque article est rangé dans le bon rayon.</p><textarea class="field" style="height:220px;padding:12px" data-txt></textarea><button class="btn block" style="margin-top:12px" data-ok>Ajouter</button>`;
  sh.body.querySelector('[data-ok]').onclick = () => {
    let n = 0;
    for (let line of sh.body.querySelector('[data-txt]').value.split('\n')) {
      line = line.replace(/^[\s☐✓☑️•\-*]+/, '').trim();
      if (!line || /^🛒|^\p{Extended_Pictographic}/u.test(line) && !line.includes('—')) continue;
      const [name, qty] = line.split(/\s+—\s+/);
      const it = addManualItem(name); if (it && qty) it.qtyOverride = qty; n++;
    }
    save(); sh.close(); render(); toast(`📥 ${n} article${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''}`);
  };
}

/* Écran allumé pendant les courses */
async function handleWakeLock() {
  try {
    if (view === 'list' && F('wakeLock') && 'wakeLock' in navigator && document.visibilityState === 'visible') { if (!wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => wakeLock = null); } }
    else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { handleWakeLock(); if (view === 'week') renderWeek(); } });

/* ---------- Vue Réglages ---------- */
function renderSettings() {
  const st = S.settings;
  const upd = DB.updated ? new Date(DB.updated) : null;
  $('#view').innerHTML = `
    <div class="hdr"><h1>${esc(T('tabSettings'))}</h1></div>

    <div class="gtitle">Général</div>
    <div class="group">
      <div class="srow"><span class="sl">Personnes par défaut</span><div class="stepper"><button data-serv="-1">−</button><b>${st.servings}</b><button data-serv="1">+</button></div></div>
      <div class="srow"><span class="sl">Magasin</span><input type="text" data-text="storeName" value="${esc(T('storeName'))}"></div>
    </div>

    <div class="gtitle">Couleurs</div>
    <div class="group">
      <div class="presets">${Object.entries(COLOR_PRESETS).map(([n, p]) => `<button class="preset ${st.preset === n ? 'on' : ''}" data-preset="${n}"><i style="background:linear-gradient(135deg,${p.bg} 0 45%,${p.accent} 45% 72%,${p.accent2} 72%)"></i>${n}</button>`).join('')}</div>
      ${Object.keys(COLOR_LABELS).map(k => `<div class="srow"><span class="sl">${COLOR_LABELS[k]}</span><input type="text" class="hex" data-hex="${k}" value="${st.colors[k]}" maxlength="7"><label class="swatch" style="background:${st.colors[k]}"><input type="color" data-color="${k}" value="${st.colors[k]}"></label></div>`).join('')}
    </div>
    <div class="gnote">Touchez une pastille pour choisir n’importe quelle couleur (roue RVB complète), ou tapez un code #RRVVBB.</div>

    <div class="gtitle">Écriture de la liste</div>
    <div class="group"><div class="chips" style="padding:12px">${HAND_FONTS.map(f => `<button class="chip ${st.handFont === f ? 'on' : ''}" data-font="${f}" style="font-family:'${f}',cursive;font-size:18px">${f}</button>`).join('')}</div></div>

    <div class="gtitle">Textes de l’application</div>
    <div class="group">${Object.keys(TEXT_LABELS).filter(k => k !== 'storeName').map(k => `<div class="srow"><span class="sl">${TEXT_LABELS[k]}</span><input type="text" data-text="${k}" value="${esc(T(k))}"></div>`).join('')}
      <div class="srow"><button class="link" data-resettexts>Remettre les textes d’origine</button></div></div>

    <div class="gtitle" id="aisles">Rayons de ${esc(T('storeName'))} (ordre du parcours)</div>
    <div class="group">${st.aisles.map((a, i) => `<div class="aisle-row"><input class="ae" data-aemo="${i}" value="${esc(a.emoji)}"><input class="an" data-aname="${i}" value="${esc(a.name)}"><button class="mini" data-up="${i}" ${i ? '' : 'disabled style="opacity:.3"'}>↑</button><button class="mini" data-down="${i}" ${i < st.aisles.length - 1 ? '' : 'disabled style="opacity:.3"'}>↓</button>${a.id !== 'divers' ? `<button class="mini" data-adel="${i}">✕</button>` : ''}</div>`).join('')}
      <div class="srow"><button class="link" data-aadd>+ Ajouter un rayon</button><span style="flex:1"></span><button class="link" data-areset style="color:var(--muted)">Ordre par défaut</button></div></div>
    <div class="gnote">Mettez les rayons dans l’ordre où vous les croisez dans votre magasin : la liste suivra ce trajet, sans retour en arrière.</div>

    <div class="gtitle">Toujours à la maison</div>
    <div class="group" style="padding:8px">${st.staples.map((s, i) => `<span class="tagx">${esc(cap(ING[norm(s)] ? ING[norm(s)].fr : s))}<button data-sdel="${i}">✕</button></span>`).join('')}
      <form class="row" data-sform style="padding:6px"><input class="field" list="ingdl3" data-sadd placeholder="ex : huile d’olive, sucre…" style="height:40px"><button class="btn sm">Ajouter</button></form>
      <datalist id="ingdl3">${[...new Set(ING_LIST.map(e => e.fr))].map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
    <div class="gnote">Ces ingrédients ne sont pas ajoutés automatiquement à la liste de courses.</div>

    <div class="gtitle">Fonctionnalités</div>
    <div class="group">${FEATURES.map(([k, l, dsc]) => `<label class="srow"><span class="sl">${l}<small>${dsc}</small></span><span class="toggle"><input type="checkbox" data-feat="${k}" ${st.features[k] ? 'checked' : ''}><span></span></span></label>`).join('')}</div>
    <div class="gnote">Désactivez ce dont vous n’avez pas besoin pour une app plus épurée.</div>

    <div class="gtitle">Sources de recettes</div>
    <div class="group">
      <div class="srow"><span class="sl">⭐ Classiques belges & français<small>${CLASSICS.length} recettes simples, écrites en français</small></span></div>
      <div class="srow"><span class="sl">🌐 Recherche en ligne<small>Wikilivres (livre de cuisine en français et en anglais), quand vous cherchez un plat précis</small></span></div>
      <div class="srow"><span class="sl">📝 Mes recettes<small>${Object.keys(S.mine || {}).length} recette(s) créée(s) ou modifiée(s) par vous</small></span></div>
      <div class="srow"><span class="sl">TheMealDB (monde entier)<small>${(DB.base || []).length} recettes avec photos${upd ? ' · mises à jour le ' + upd.toLocaleDateString('fr-BE') : ''}</small></span><button class="btn sm soft" data-refresh>${DB.loading ? '…' : 'Actualiser'}</button></div>
      ${st.features.spoon ? `<div class="srow"><span class="sl">Clé Spoonacular<small><a href="https://spoonacular.com/food-api/console#Dashboard" target="_blank" rel="noopener" class="link">Créer une clé gratuite</a> (150 recherches/jour)</small></span><input type="password" data-spoonkey value="${esc(st.spoonKey)}" placeholder="clé API"></div>` : ''}
    </div>

    <div class="gtitle">Données</div>
    <div class="group">
      <div class="srow"><span class="sl">Sauvegarder / transférer<small>Fichier avec repas, liste, favoris et réglages</small></span><button class="btn sm soft" data-export>Exporter</button></div>
      <div class="srow"><span class="sl">Restaurer une sauvegarde</span><label class="btn sm soft">Importer<input type="file" accept=".json,application/json" data-import hidden></label></div>
      <div class="srow"><span class="sl" style="color:#D23B3B">Tout réinitialiser</span><button class="btn sm" style="background:#D23B3B;box-shadow:none" data-wipe>Effacer</button></div>
    </div>

    <div class="gtitle">Installer sur iPhone</div>
    <div class="group" style="padding:14px;font-size:14.5px;line-height:1.55">
      1. Ouvrez l’adresse de l’app dans <b>Safari</b>.<br>2. Touchez <b>Partager</b> <span style="font-size:17px">⎋</span> puis <b>« Sur l’écran d’accueil »</b>.<br>3. L’app s’ouvre en plein écran, comme une vraie app, et fonctionne aussi hors connexion (liste de courses, repas planifiés).
    </div>
    <div style="text-align:center;color:var(--muted);font-size:12px;margin:18px 0">${esc(T('appName'))} · v1.0</div>`;
}
$('#view').addEventListener('click', e => {
  if (view !== 'settings') return;
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; const st = S.settings;
  if (d.serv) { st.servings = clamp(st.servings + +d.serv, 1, 20); }
  else if (d.preset) { st.preset = d.preset; st.colors = { ...COLOR_PRESETS[d.preset] }; applyTheme(); }
  else if (d.font) { st.handFont = d.font; applyTheme(); }
  else if (d.resettexts !== undefined) { st.texts = { ...DEFAULT_TEXTS }; applyTheme(); }
  else if (d.up) { const i = +d.up; [st.aisles[i - 1], st.aisles[i]] = [st.aisles[i], st.aisles[i - 1]]; }
  else if (d.down) { const i = +d.down; [st.aisles[i + 1], st.aisles[i]] = [st.aisles[i], st.aisles[i + 1]]; }
  else if (d.adel) { const a = st.aisles[+d.adel]; st.aisles.splice(+d.adel, 1); S.list.forEach(i => { if (i.aisle === a.id) i.aisle = 'divers'; }); }
  else if (d.aadd !== undefined) st.aisles.splice(st.aisles.length - 1, 0, { id: 'a' + uid(), name: 'Nouveau rayon', emoji: '🛍️' });
  else if (d.areset !== undefined) st.aisles = DEFAULT_AISLES.map(a => ({ ...a }));
  else if (d.sdel) st.staples.splice(+d.sdel, 1);
  else if (d.refresh !== undefined) { loadRecipes(true); }
  else if (d.export !== undefined) { exportData(); return; }
  else if (d.wipe !== undefined) { confirmSheet('Tout effacer (repas, liste, réglages) ?', 'Tout effacer', () => { localStorage.removeItem(STORE_KEY); S = defaultState(); applyTheme(); render(); toast('Application réinitialisée'); }, true); return; }
  else return;
  save(); const y = $('#view').scrollTop; renderSettings(); $('#view').scrollTop = y; renderTabs();
});
$('#view').addEventListener('input', e => {
  if (view !== 'settings') return; const t = e.target; const st = S.settings;
  if (t.dataset.color) { st.colors[t.dataset.color] = t.value; st.preset = ''; t.parentElement.style.background = t.value; const h = $(`[data-hex="${t.dataset.color}"]`); if (h) h.value = t.value.toUpperCase(); applyTheme(); save(); }
  else if (t.dataset.hex && /^#[0-9a-f]{6}$/i.test(t.value)) { st.colors[t.dataset.hex] = t.value; st.preset = ''; const c = $(`[data-color="${t.dataset.hex}"]`); c.value = t.value; c.parentElement.style.background = t.value; applyTheme(); save(); }
  else if (t.dataset.text) { st.texts[t.dataset.text] = t.value; applyTheme(); renderTabs(); save(); }
  else if (t.dataset.aname !== undefined) { st.aisles[+t.dataset.aname].name = t.value; save(); }
  else if (t.dataset.aemo !== undefined) { st.aisles[+t.dataset.aemo].emoji = t.value; save(); }
  else if (t.dataset.spoonkey !== undefined) { st.spoonKey = t.value.trim(); save(); }
});
$('#view').addEventListener('change', e => {
  if (view !== 'settings') return; const t = e.target;
  if (t.dataset.feat) { S.settings.features[t.dataset.feat] = t.checked; save(); if (t.dataset.feat === 'spoon') { const y = $('#view').scrollTop; renderSettings(); $('#view').scrollTop = y; } }
  else if (t.dataset.import !== undefined && t.files[0]) importData(t.files[0]);
});
$('#view').addEventListener('submit', e => {
  if (view !== 'settings') return; e.preventDefault();
  const inp = $('[data-sadd]'); const v = inp.value.trim(); if (!v) return;
  const e2 = ING_FR[norm(v)]; S.settings.staples.push(e2 ? e2.key : v); save();
  const y = $('#view').scrollTop; renderSettings(); $('#view').scrollTop = y;
});
async function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const name = `popote-${today()}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Sauvegarde Popote' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function importData(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.meals) || !Array.isArray(data.list)) throw new Error('format');
    localStorage.setItem(STORE_KEY, JSON.stringify(data)); S = loadState(); applyTheme(); render(); toast('✓ Sauvegarde restaurée');
  } catch (e) { toast('Fichier invalide'); }
}

/* ---------- Démarrage ---------- */
on('db', () => { if (view === 'recipes') renderRecipes(); if (view === 'settings') { const y = $('#view').scrollTop; renderSettings(); $('#view').scrollTop = y; } if (DB.error) toast(DB.error); });
on('dbprogress', () => { const i = $('.bar i'); if (i) i.style.width = Math.round(DB.progress * 100) + '%'; });
window.addEventListener('online', () => { if (!(DB.base || []).length) loadRecipes(); loadClassicImages(); TR.failed = 0; TR.kick(); });
applyTheme();
render();
setTimeout(() => { const s = $('#splash'); s.style.opacity = 0; setTimeout(() => s.remove(), 400); }, 250);
loadRecipes();
loadClassicImages();
on('cimg', () => { if (view === 'recipes') drawRecipeResults(); else if (view === 'week') renderWeek(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
