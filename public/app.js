'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => c != null && n.append(c));
    return n;
  };
  const svgIcon = (d, size = 18) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    s.append(p); return s;
  };
  const ICON_DL = 'M12 4v12m0 0-4-4m4 4 4-4M4 20h16';
  const ICON_HEART = 'M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6.5 5.3 5.3 0 0 1 21.3 12C19 16.4 12 21 12 21Z';

  const fmtSize = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(b / 1024)) + ' Ko';
  const fmtNum = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '') + ' k' : String(n);
  const fmtDate = s => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  // ----- État -----
  const state = { q: '', category: '', format: '', sort: 'recent', fav: false, page: 0, total: 0, hasMore: true, loading: false, token: 0 };
  let meta = null;
  const items = new Map();   // id -> asset
  let order = [];            // ids affichés
  let cols = [], colHeights = [], colCount = 0;
  const favs = new Set(JSON.parse(localStorage.getItem('favs') || '[]'));
  const saveFavs = () => { localStorage.setItem('favs', JSON.stringify([...favs])); updateFavCount(); };

  // ----- Toast -----
  let toastT;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
  }

  async function api(path, opts) {
    const r = await fetch(path, opts);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Erreur réseau');
    return data;
  }

  // ----- Masonry -----
  const colsFor = w => w < 520 ? 2 : w < 900 ? 3 : w < 1300 ? 4 : w < 1700 ? 5 : 6;

  function buildColumns() {
    const grid = $('grid');
    colCount = colsFor(grid.clientWidth || window.innerWidth);
    grid.replaceChildren();
    cols = Array.from({ length: colCount }, () => el('div', { class: 'col' }));
    colHeights = new Array(colCount).fill(0);
    cols.forEach(c => grid.append(c));
  }

  function makeCard(a, idx) {
    const ratio = a.height / a.width;
    const ph = el('div', { class: 'ph', style: `--c:${a.color};aspect-ratio:${a.width}/${a.height}` });
    const img = el('img', { src: a.thumb, alt: a.title, width: a.width, height: a.height, decoding: 'async', loading: idx < 8 ? 'eager' : 'lazy' });
    img.addEventListener('load', () => img.classList.add('ok'));
    if (img.complete) img.classList.add('ok');
    ph.append(img);

    const dl = el('a', { class: 'dl', href: `/api/assets/${a.id}/download`, download: '', 'aria-label': `Télécharger ${a.title}`, onclick: e => { e.stopPropagation(); bump(a.id); } }, svgIcon(ICON_DL));
    const lk = el('button', { class: 'lk', type: 'button', 'aria-pressed': favs.has(a.id), 'aria-label': 'Favori', onclick: e => { e.stopPropagation(); toggleFav(a.id); } }, svgIcon(ICON_HEART));
    lk.dataset.like = a.id;

    const card = el('article', { class: 'card', style: `animation-delay:${Math.min(idx % 12, 11) * 30}ms` },
      ph,
      el('div', { class: 'shade' }),
      el('span', { class: 'badge', text: a.format }),
      el('div', { class: 'meta' }, el('span', { class: 't', text: a.title }), el('div', { class: 'acts' }, lk, dl))
    );
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${a.title} — ${a.format.toUpperCase()}, ouvrir les détails`);
    card.addEventListener('click', () => openDetail(a.id));
    card.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); openDetail(a.id); } });
    return { card, ratio };
  }

  function place(list, startIdx) {
    list.forEach((a, i) => {
      const { card, ratio } = makeCard(a, startIdx + i);
      let c = 0;
      for (let k = 1; k < colCount; k++) if (colHeights[k] < colHeights[c] - 0.001) c = k;
      cols[c].append(card);
      colHeights[c] += ratio + 0.02; // largeur de colonne = 1 ; marge approximative
    });
  }

  function renderSkeletons() {
    buildColumns();
    const hs = [1.25, .8, 1, 1.4, .9, 1.15, .75, 1.3, 1, .85, 1.2, 1.05];
    hs.slice(0, colCount * 2).forEach((h, i) => cols[i % colCount].append(el('div', { class: 'skel', style: `aspect-ratio:1/${h}` })));
  }

  // ----- Chargement -----
  function params(page) {
    const p = new URLSearchParams({ page, sort: state.sort });
    if (state.q) p.set('q', state.q);
    if (state.category) p.set('category', state.category);
    if (state.format) p.set('format', state.format);
    if (state.fav) p.set('ids', [...favs].join(',') || '0');
    return p;
  }

  async function load(reset) {
    if (state.loading || (!reset && !state.hasMore)) return;
    state.loading = true;
    const token = reset ? ++state.token : state.token;
    if (reset) {
      state.page = 0; state.hasMore = true; order = []; items.clear();
      $('grid').setAttribute('aria-busy', 'true');
      $('empty').hidden = true;
      renderSkeletons();
    } else $('loader').hidden = false;

    try {
      const data = await api('/api/assets?' + params(state.page + 1));
      if (token !== state.token) return;
      if (reset) buildColumns();
      state.page = data.page; state.total = data.total; state.hasMore = data.hasMore;
      const start = order.length;
      data.items.forEach(a => { items.set(a.id, a); order.push(a.id); });
      place(data.items, start);
      $('empty').hidden = order.length > 0;
      updateResultLine();
    } catch (e) {
      toast(e.message);
    } finally {
      if (token === state.token) { state.loading = false; $('loader').hidden = true; $('grid').setAttribute('aria-busy', 'false'); }
      else state.loading = false;
      // si l'écran n'est pas rempli, continue
      requestAnimationFrame(checkSentinel);
    }
  }

  function updateResultLine() {
    const bits = [];
    if (state.q) bits.push(`« ${state.q} »`);
    if (state.category) bits.push(state.category);
    if (state.format) bits.push(state.format.toUpperCase());
    if (state.fav) bits.push('favoris');
    $('resultLine').textContent = state.total
      ? `${state.total} résultat${state.total > 1 ? 's' : ''}${bits.length ? ' · ' + bits.join(' · ') : ''}`
      : '';
  }

  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) load(false); }, { rootMargin: '900px 0px' });
  function checkSentinel() {
    const r = $('sentinel').getBoundingClientRect();
    if (r.top < window.innerHeight + 900 && state.hasMore && !state.loading && order.length) load(false);
  }

  // ----- URL ↔ état -----
  function syncUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.category) p.set('category', state.category);
    if (state.format) p.set('format', state.format);
    if (state.sort !== 'recent') p.set('sort', state.sort);
    const qs = p.toString();
    history.replaceState(null, '', location.pathname.startsWith('/a/') ? '/' + (qs ? '?' + qs : '') : location.pathname + (qs ? '?' + qs : ''));
    document.body.classList.toggle('searching', Boolean(state.q || state.category || state.format || state.fav));
  }
  function refresh() { syncUrl(); load(true); }

  // ----- Filtres -----
  function renderChips() {
    const wrap = $('chips'); wrap.replaceChildren();
    const mk = (name, label, count) => {
      const b = el('button', { class: 'chip', type: 'button', role: 'tab', 'aria-selected': state.category === name, onclick: () => { state.category = name; renderChips(); refresh(); } },
        label, count != null ? el('small', { text: count }) : null);
      wrap.append(b);
    };
    mk('', 'Tout', meta ? meta.total : null);
    (meta ? meta.categories : []).forEach(c => mk(c.name, c.name, c.count));
  }

  function updateFavCount() {
    const c = $('favCount'); c.textContent = favs.size; c.hidden = favs.size === 0;
    document.querySelectorAll('[data-like]').forEach(b => b.setAttribute('aria-pressed', favs.has(Number(b.dataset.like))));
    if ($('dLike').dataset.id) $('dLike').setAttribute('aria-pressed', favs.has(Number($('dLike').dataset.id)));
  }

  async function toggleFav(id) {
    const undo = favs.has(id);
    undo ? favs.delete(id) : favs.add(id);
    saveFavs();
    api(`/api/assets/${id}/like`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ undo }) }).catch(() => {});
    if (state.fav && undo) refresh();
  }

  function bump(id) {
    const a = items.get(id); if (a) a.downloads++;
    toast('Téléchargement lancé');
  }

  // ----- Détail -----
  const dlg = $('detail');
  let lastFocus = null;
  async function openDetail(id, push = true) {
    lastFocus = document.activeElement;
    let a;
    try { a = await api('/api/assets/' + id); } catch (e) { toast(e.message); return; }

    $('dCat').textContent = a.category;
    $('dTitle').textContent = a.title;
    $('dDesc').textContent = a.description;
    const big = el('img', { src: a.preview || a.thumb, alt: a.title });
    $('dMedia').replaceChildren(big);

    const metaRow = (k, v) => el('div', {}, el('dt', { text: k }), el('dd', { text: v }));
    $('dMeta').replaceChildren(
      metaRow('Format', a.format.toUpperCase()), metaRow('Dimensions', `${a.width} × ${a.height} px`),
      metaRow('Poids', fmtSize(a.size)), metaRow('Téléchargements', fmtNum(a.downloads)),
      metaRow('Ajouté le', fmtDate(a.createdAt)), metaRow('Favoris', fmtNum(a.likes))
    );
    $('dTags').replaceChildren(...a.tags.map(t => el('button', { class: 'tag', type: 'button', text: '#' + t, onclick: () => { closeDetail(); setSearch(t); } })));

    const dl = $('dDownload');
    dl.href = `/api/assets/${a.id}/download`;
    $('dDlLabel').textContent = `Télécharger en ${a.format.toUpperCase()} · ${fmtSize(a.size)}`;
    dl.onclick = () => bump(a.id);

    const like = $('dLike'); like.dataset.id = a.id;
    like.setAttribute('aria-pressed', favs.has(a.id));
    like.onclick = () => toggleFav(a.id);
    $('dShare').onclick = async () => {
      const url = location.origin + '/a/' + a.id;
      try { if (navigator.share) await navigator.share({ title: a.title, url }); else { await navigator.clipboard.writeText(url); toast('Lien copié'); } }
      catch { /* annulé */ }
    };

    const del = $('dDelete');
    const tok = sessionStorage.getItem('adminToken');
    del.hidden = !(meta && meta.uploadEnabled && tok);
    del.onclick = async () => {
      if (!confirm('Supprimer définitivement cet asset ?')) return;
      try { await api('/api/assets/' + a.id, { method: 'DELETE', headers: { 'x-admin-token': tok } }); closeDetail(); toast('Supprimé'); loadMeta(); refresh(); }
      catch (e) { toast(e.message); }
    };

    const sim = $('dSimilar'); sim.replaceChildren();
    a.similar.slice(0, 8).forEach(s => {
      items.set(s.id, s);
      sim.append(el('button', { type: 'button', 'aria-label': s.title, onclick: () => openDetail(s.id) }, el('img', { src: s.thumb, alt: '', loading: 'lazy' })));
    });
    $('dSimilarWrap').hidden = a.similar.length === 0;

    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    if (push && location.pathname !== '/a/' + a.id) history.pushState({ asset: a.id }, '', '/a/' + a.id);
    document.title = `${a.title} — GratLab Assets`;
  }

  function closeDetail() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => {
    if (location.pathname.startsWith('/a/')) history.pushState(null, '', '/' + location.search);
    document.title = 'GratLab Assets — Banque de visuels PSD & PNG';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) closeDetail(); });
  $('dClose').addEventListener('click', closeDetail);
  window.addEventListener('popstate', () => {
    const m = location.pathname.match(/^\/a\/(\d+)/);
    if (m) openDetail(Number(m[1]), false); else if (dlg.open) dlg.close();
  });

  // ----- Recherche -----
  let st;
  function setSearch(v) { $('q').value = v; state.q = v.trim(); refresh(); }
  $('q').addEventListener('input', e => {
    clearTimeout(st);
    st = setTimeout(() => { const v = e.target.value.trim(); if (v !== state.q) { state.q = v; refresh(); } }, 260);
  });
  $('searchForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(st); state.q = $('q').value.trim(); refresh(); $('q').blur(); });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !dlg.open) { e.preventDefault(); $('q').focus(); }
  });
  $('format').addEventListener('change', e => { state.format = e.target.value; refresh(); });
  $('sort').addEventListener('change', e => { state.sort = e.target.value; refresh(); });
  $('favBtn').addEventListener('click', e => {
    state.fav = !state.fav; e.currentTarget.setAttribute('aria-pressed', state.fav); refresh();
  });
  $('resetBtn').addEventListener('click', () => {
    Object.assign(state, { q: '', category: '', format: '', sort: 'recent', fav: false });
    $('q').value = ''; $('format').value = ''; $('sort').value = 'recent'; $('favBtn').setAttribute('aria-pressed', 'false');
    renderChips(); refresh();
  });

  // ----- Upload -----
  const ud = $('uploadDlg');
  $('uploadBtn').addEventListener('click', () => { $('uToken').value = sessionStorage.getItem('adminToken') || ''; $('uMsg').textContent = ''; ud.showModal(); });
  $('uClose').addEventListener('click', () => ud.close());
  ud.addEventListener('click', e => { if (e.target === ud) ud.close(); });
  $('uFile').addEventListener('change', e => {
    const f = e.target.files[0];
    $('uPreviewRow').hidden = !(f && /\.psd$/i.test(f.name));
  });
  // --- Préparation côté navigateur : miniature WebP, dimensions, couleur dominante ---
  const loadImg = file => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image illisible : ' + file.name)); };
    img.src = url;
  });
  const toBlob = (canvas, type, q) => new Promise(r => canvas.toBlob(r, type, q));
  async function prepare(imageFile) {
    const { img, url } = await loadImg(imageFile);
    const w = img.naturalWidth || 800, h = img.naturalHeight || 800;
    const tw = Math.min(640, w), th = Math.max(1, Math.round(h * tw / w));
    const c = document.createElement('canvas'); c.width = tw; c.height = th;
    c.getContext('2d').drawImage(img, 0, 0, tw, th);
    const s = document.createElement('canvas'); s.width = s.height = 8;
    const sx = s.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0, 8, 8);
    const px = sx.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; }
    const n = px.length / 4, hex = v => Math.round(v / n).toString(16).padStart(2, '0');
    const blob = await toBlob(c, 'image/webp', 0.78);
    URL.revokeObjectURL(url);
    if (!blob) throw new Error('Impossible de créer la miniature');
    return { w, h, color: '#' + hex(r) + hex(g) + hex(b), thumb: blob };
  }
  async function psdSize(file) {
    const v = new DataView(await file.slice(0, 26).arrayBuffer());
    if (v.getUint32(0) !== 0x38425053) throw new Error('Fichier PSD invalide');
    return { h: v.getUint32(14), w: v.getUint32(18) };
  }
  async function putSigned(url, blob, type, onFail) {
    const body = new FormData(); body.append('cacheControl', '31536000'); body.append('', blob);
    const r = await fetch(url, { method: 'PUT', body, headers: { 'x-upsert': 'false' } });
    if (!r.ok) throw new Error(onFail + ' (' + r.status + ')');
  }

  $('uForm').addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('uMsg'), btn = $('uSubmit');
    const fd = new FormData(e.target);
    const token = fd.get('token'), file = fd.get('file'), prev = fd.get('preview');
    const hasPrev = prev && prev.size;
    const say = (t, err) => { msg.className = 'u-msg' + (err ? ' err' : ''); msg.textContent = t; };
    btn.disabled = true;
    try {
      const ext = (file.name.split('.').pop() || '').toLowerCase().replace('jpeg', 'jpg');
      const isPsd = ext === 'psd';
      if (isPsd && !hasPrev) throw new Error('Un PSD nécessite une image d’aperçu (PNG/JPG)');
      say('Préparation de l’aperçu…');
      const info = await prepare(isPsd ? prev : file);
      if (isPsd) { const d = await psdSize(file); info.w = d.w; info.h = d.h; }

      say('Autorisation d’envoi…');
      const auth = { 'content-type': 'application/json', 'x-admin-token': token };
      const urls = await api('/api/admin/upload-urls', { method: 'POST', headers: auth, body: JSON.stringify({ format: ext }) });
      if (file.size > urls.maxMb * 1048576) throw new Error(`Fichier trop lourd (max ${urls.maxMb} Mo)`);

      say('Envoi du fichier…');
      await putSigned(urls.file.url, file, file.type, 'Échec de l’envoi du fichier');
      await putSigned(urls.thumb.url, info.thumb, 'image/webp', 'Échec de l’envoi de la miniature');

      say('Enregistrement…');
      await api('/api/admin/assets', {
        method: 'POST', headers: auth,
        body: JSON.stringify({
          title: fd.get('title'), description: fd.get('description'), category: fd.get('category'),
          tags: String(fd.get('tags') || '').split(','), format: urls.format,
          filePath: urls.file.path, thumbPath: urls.thumb.path,
          width: info.w, height: info.h, size: file.size, color: info.color
        })
      });
      sessionStorage.setItem('adminToken', token);
      e.target.reset(); $('uPreviewRow').hidden = true; say('');
      ud.close(); toast('Asset publié'); loadMeta(); refresh();
    } catch (err) { say(err.message, true); }
    finally { btn.disabled = false; }
  });

  // ----- Init -----
  async function loadMeta() {
    try {
      meta = await api('/api/meta');
      renderChips();
      $('uploadBtn').hidden = !meta.uploadEnabled;
      const sel = $('uCat'); sel.replaceChildren(...meta.categories.map(c => el('option', { value: c.name, text: c.name })));
      $('stats').textContent = `${meta.total} visuel${meta.total > 1 ? 's' : ''} · ${fmtNum(meta.downloads)} téléchargement${meta.downloads > 1 ? 's' : ''}`;
    } catch { /* silencieux */ }
  }

  let rt, lastCount = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const n = colsFor($('grid').clientWidth);
      if (n !== colCount && order.length) { buildColumns(); place(order.map(id => items.get(id)), 0); }
    }, 150);
  });
  window.addEventListener('scroll', () => $('top').classList.toggle('scrolled', scrollY > 8), { passive: true });

  (function init() {
    $('year').textContent = new Date().getFullYear();
    const deep = location.pathname.match(/^\/a\/(\d+)/);
    const p = new URLSearchParams(location.search);
    state.q = p.get('q') || ''; state.category = p.get('category') || ''; state.format = p.get('format') || '';
    state.sort = ['recent', 'popular', 'liked'].includes(p.get('sort')) ? p.get('sort') : 'recent';
    $('q').value = state.q; $('format').value = state.format; $('sort').value = state.sort;
    updateFavCount();
    io.observe($('sentinel'));
    loadMeta();
    document.body.classList.toggle('searching', Boolean(state.q || state.category || state.format));
    load(true);
    if (deep) openDetail(Number(deep[1]), false);
  })();
})();
