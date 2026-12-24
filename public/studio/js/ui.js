"use strict";
(() => {
  const GL = window.GL;
  const ed = GL.ed;
  const $ = (s, r = document) => r.querySelector(s);
  GL.$ = $;
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "value") e.value = v;
      else if (k === "style") e.style.cssText = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(kid));
    return e;
  };
  GL.h = h;
  const ICONS = {
    templates: '<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/>',
    text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    images: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 9"/>',
    import: '<path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v4h16v-4"/>',
    shapes: '<rect x="3" y="3" width="9" height="9" rx="1"/><circle cx="16.5" cy="16.5" r="4.5"/>',
    elements: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7Z"/>',
    assistant: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8Z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9Z"/>',
    style: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/><path d="M12 21c2 0 2-2 2-3s1-2 3-2"/>',
    backgrounds: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15l5-4 4 3 4-5 5 4"/>',
    colors: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/><path d="M12 21c2 0 2-2 2-3s1-2 3-2"/>',
    pages: '<rect x="6" y="3" width="12" height="16" rx="1.5"/><path d="M3 7v14h12"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>'
  };
  const icon = (k, s = 22) => { const sp = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sp.setAttribute("viewBox", "0 0 24 24"); sp.setAttribute("width", s); sp.setAttribute("height", s); sp.setAttribute("fill", "none"); sp.setAttribute("stroke", "currentColor"); sp.setAttribute("stroke-width", "1.8"); sp.setAttribute("stroke-linecap", "round"); sp.setAttribute("stroke-linejoin", "round"); sp.setAttribute("aria-hidden", "true"); sp.innerHTML = ICONS[k] || ""; return sp; };

  let tt;
  GL.toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 3200); };
  GL.dialog = (title, body, buttons = [], { wide = false } = {}) => new Promise((res) => {
    const d = $("#dlg");
    d.className = "dlg" + (wide ? " wide" : "");
    d.replaceChildren(h("div", { class: "dlg-in" }, h("div", { class: "dlg-h" }, h("h2", { text: title }), h("button", { class: "ibtn", type: "button", "aria-label": "Fermer", text: "×", onclick: () => d.close("") })), h("div", { class: "dlg-b" }, body), buttons.length ? h("div", { class: "dlg-f" }, buttons.map(([label, val, cls]) => h("button", { class: "tbtn " + (cls || ""), type: "button", text: label, onclick: () => d.close(val) }))) : null));
    d.onclose = () => res(d.returnValue);
    d.showModal();
  });
  GL.confirm = async (title, text, ok = "Confirmer") => (await GL.dialog(title, h("p", { text }), [["Annuler", "", ""], [ok, "ok", "primary"]])) === "ok";
  GL.closeDialog = () => { const d = $("#dlg"); if (d.open) d.close(""); };

  const state = { tab: "templates", open: window.innerWidth > 820 };
  const TABS = [["assistant", "Assistant"], ["templates", "Modèles"], ["text", "Texte"], ["images", "Images"], ["elements", "Éléments"], ["style", "Style"], ["pages", "Calques"]];
  const renderRail = () => {
    $("#rail").replaceChildren(...TABS.map(([id, label]) => h("button", { class: "rt" + (state.tab === id && state.open ? " on" : ""), type: "button", "aria-pressed": String(state.tab === id && state.open), onclick: () => { if (state.tab === id && window.innerWidth <= 820) state.open = !state.open; else { state.tab = id; state.open = true; } renderRail(); renderPanel(); } }, icon(id), h("span", { text: label }), ...(id === "assistant" && state.badge ? [h("i", { class: "bdg", text: String(state.badge) })] : []))));
    document.body.classList.toggle("panel-open", state.open);
  };

  const card = (label, node, on) => h("button", { class: "pcard", type: "button", onclick: on, "aria-label": label }, node, h("span", { text: label }));
  const sec = (title, ...kids) => h("section", { class: "psec" }, h("h3", { text: title }), ...kids);

  const SVGNS = "http://www.w3.org/2000/svg";
  const pathIcon = (d, mode) => { const s = document.createElementNS(SVGNS, "svg"); s.setAttribute("viewBox", "0 0 100 100"); s.setAttribute("width", "44"); s.setAttribute("height", "44"); const p = document.createElementNS(SVGNS, "path"); p.setAttribute("d", d); if (mode === "fill") p.setAttribute("fill", "currentColor"); else { p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "6"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); if (mode === "dash") p.setAttribute("stroke-dasharray", "10 10"); } s.append(p); return s; };

  let templatesCache = null;
  const tplState = { q: "", cat: "" };
  async function panelTemplates(box) {
    const q = h("input", { type: "search", placeholder: "Rechercher : restaurant, mode, CV, festival…", value: tplState.q, "aria-label": "Rechercher un modèle" });
    const cat = h("select", { "aria-label": "Catégorie" });
    const list = h("div", { class: "pgrid tpl" });
    box.append(h("div", { class: "psearch" }, q, cat), list, h("p", { class: "pnote", text: "Un modèle s’ouvre comme nouveau projet. Votre travail en cours est déjà enregistré dans ce navigateur." }));
    if (!templatesCache) {
      list.append(h("p", { class: "pnote", text: "Chargement…" }));
      try { const r = await fetch("/api/studio/templates"); if (!r.ok) throw 0; templatesCache = (await r.json()).items; } catch { list.replaceChildren(h("p", { class: "perr", text: "Les modèles n’ont pas pu être chargés." }), h("button", { class: "tbtn", type: "button", text: "Réessayer", onclick: () => { templatesCache = null; renderPanel(); } })); return; }
    }
    const cats = [...new Set(templatesCache.map((t) => t.category))];
    cat.append(h("option", { value: "", text: "Toutes les catégories" }), ...cats.map((c) => h("option", { value: c, text: c, selected: c === tplState.cat })));
    const draw = () => {
      tplState.q = q.value; tplState.cat = cat.value;
      const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const items = templatesCache.filter((t) => (!tplState.cat || t.category === tplState.cat) && (norm(t.title) + " " + norm((t.tags || []).join(" "))).includes(norm(tplState.q)));
      list.replaceChildren(...(items.length ? items.slice(0, 120).map((t) => h("a", { class: "pcard tplc", href: "/studio/" + t.id, "aria-label": t.title }, h("img", { src: t.thumb, alt: "", loading: "lazy", width: 120, height: 150 }), h("span", { text: t.title }))) : [h("p", { class: "pnote", text: "Aucun modèle ne correspond." })]));
    };
    q.oninput = draw; cat.onchange = draw; draw();
  }

  const fsFor = (k) => Math.round(ed.doc.width * k);
  async function addTextPreset(p) {
    const fs = fsFor(p.k);
    const o = { type: "text", text: p.label, x: 0, baseline: 0, width: Math.round(ed.doc.width * 0.7), fontFamily: p.fontFamily, fontWeight: p.fontWeight, fontSize: fs, fill: "#15181B", align: "left", letterSpacing: 0, lineHeight: 1.2, name: p.label };
    o.x = Math.round((ed.doc.width - o.width) / 2);
    o.baseline = Math.round(ed.doc.height / 2) + GL.baseOff(fs);
    const f = await ed.addObject(o);
    ed.canvas.setActiveObject(f);
    f.enterEditing && f.enterEditing();
    f.selectAll && f.selectAll();
  }
  function panelText(box) {
    box.append(sec("Ajouter du texte", h("div", { class: "pstack" }, GL.TEXT_PRESETS.map(([label, p]) => h("button", { class: "tpre", type: "button", style: `font-family:'${p.fontFamily}';font-weight:${p.fontWeight};font-size:${p.k > 0.06 ? 24 : p.k > 0.035 ? 18 : 15}px`, text: label, onclick: () => addTextPreset({ ...p, label: label === "Titre" ? "Votre titre" : label === "Sous-titre" ? "Votre sous-titre" : "Votre texte ici" }) })))),
      sec("Associations de polices", h("div", { class: "pstack" }, GL.PAIRS.map(([label, a, b]) => h("button", { class: "tpre pair", type: "button", onclick: async () => {
        const W = ed.doc.width, cy = ed.doc.height / 2;
        const mk = (spec, k, y) => ({ type: "text", text: spec[2], x: Math.round(W * 0.15), baseline: y + GL.baseOff(fsFor(k)), width: Math.round(W * 0.7), fontFamily: spec[0], fontWeight: spec[1], fontSize: fsFor(k), fill: "#15181B", align: "left", letterSpacing: 0, lineHeight: 1.2, name: spec[2] });
        await ed.addObject(mk(a, 0.085, cy - fsFor(0.05)), { select: false });
        await ed.addObject(mk(b, 0.036, cy + fsFor(0.06)));
      } }, h("span", { style: `font-family:'${a[0]}';font-weight:${a[1]};font-size:22px`, text: a[2] }), h("span", { style: `font-family:'${b[0]}';font-weight:${b[1]};font-size:14px`, text: b[2] }), h("small", { text: label }))))), h("p", { class: "pnote", text: "Double-cliquez sur un texte du plan de travail pour le modifier directement." }));
    GL.PAIRS.forEach(([, a, b]) => { GL.ensureFont(a[0], a[1]); GL.ensureFont(b[0], b[1]); });
    GL.TEXT_PRESETS.forEach(([, p]) => GL.ensureFont(p.fontFamily, p.fontWeight));
  }

  const LIMIT = 10 * 1024 * 1024;
  const sniff = async (file) => {
    const b = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const s = String.fromCharCode(...b);
    if (b[0] === 0x89 && s.slice(1, 4) === "PNG") return "image/png";
    if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
    if (s.slice(0, 4) === "RIFF" && s.slice(8, 12) === "WEBP") return "image/webp";
    const t = await file.slice(0, 400).text();
    if (/^\s*(<\?xml|<svg)/i.test(t) && /<svg/i.test(t)) return "image/svg+xml";
    return null;
  };
  GL.readImage = async (file) => {
    if (file.size > LIMIT) throw new Error(`« ${file.name} » dépasse 10 Mo.`);
    const real = await sniff(file);
    if (!real) throw new Error(`« ${file.name} » n’est pas une image PNG, JPEG, WebP ou SVG valide.`);
    let url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(new Error("Lecture impossible.")); fr.readAsDataURL(file); });
    if (real === "image/svg+xml") url = "data:image/svg+xml;base64," + url.split(",")[1];
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`« ${file.name} » est illisible ou corrompu.`)); i.src = url; });
    const max = 3000;
    if (real !== "image/svg+xml" && Math.max(img.naturalWidth, img.naturalHeight) > max) {
      const k = max / Math.max(img.naturalWidth, img.naturalHeight);
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      url = c.toDataURL(real === "image/png" ? "image/png" : "image/jpeg", 0.9);
      return { url, w: c.width, h: c.height };
    }
    return { url, w: img.naturalWidth || 512, h: img.naturalHeight || 512 };
  };
  GL.importFiles = async (files) => {
    let n = 0;
    for (const f of files) {
      try {
        const { url, w, h: hh } = await GL.readImage(f);
        const k = Math.min(1, (ed.doc.width * 0.6) / w, (ed.doc.height * 0.6) / hh);
        const dw = Math.round(w * k), dh = Math.round(hh * k);
        await ed.addObject({ type: "image", src: url, x: Math.round((ed.doc.width - dw) / 2), y: Math.round((ed.doc.height - dh) / 2), width: dw, height: dh, name: f.name.slice(0, 40) });
        n++;
      } catch (e) { GL.toast(e.message || "Importation impossible."); }
    }
    if (n) GL.toast(n > 1 ? `${n} images ajoutées.` : "Image ajoutée.");
  };
  function panelImport(box) {
    const drop = h("button", { class: "drop", type: "button", onclick: () => $("#fileIn").click() }, icon("import", 30), h("b", { text: "Choisir des images" }), h("small", { text: "PNG, JPEG, WebP ou SVG · 10 Mo maximum" }));
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); GL.importFiles([...e.dataTransfer.files]); });
    box.append(sec("Importer", drop), h("p", { class: "pnote", text: "Vos images restent dans ce navigateur : elles ne sont envoyées nulle part." }));
  }
  GL.fetchPhoto = async (id) => {
    const r = await fetch(`/photos/img/${encodeURIComponent(id)}?s=full`);
    if (!r.ok) throw new Error("Cette photo n’a pas pu être chargée. Réessayez ou choisissez-en une autre.");
    const b = await r.blob();
    const f = new File([b], "photo", { type: b.type });
    return (await GL.readImage(f)).url;
  };
  const photoUi = { q: "", items: [], page: 1, more: false, busy: false, err: "" };
  async function photoLoad(box, replace) {
    if (photoUi.busy) return;
    photoUi.busy = true; photoUi.err = "";
    if (replace) { photoUi.page = 1; photoUi.items = []; }
    renderPhotos(box);
    try {
      const r = await fetch("/api/photos?" + new URLSearchParams({ q: photoUi.q, page: photoUi.page }));
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Recherche indisponible.");
      photoUi.items.push(...d.items); photoUi.more = d.hasMore;
      if (!photoUi.items.length) photoUi.err = "Aucune photo trouvée.";
    } catch (e) { photoUi.err = e.message; }
    photoUi.busy = false;
    renderPhotos(box);
  }
  async function usePhoto(a, b) {
    b.disabled = true;
    try {
      const url = await GL.fetchPhoto(a.id);
      const o = ed.sel()[0];
      if (o && isImage(o) && o.glFrame) {
        const n = GL.fromFabric(o);
        n.src = url; n.crop = { zoom: 1, fx: 0.5, fy: 0.5 }; n.replaceable = false;
        const nf = await GL.toFabric(n);
        const idx = ed.canvas.getObjects().indexOf(o);
        ed.canvas.discardActiveObject(); ed.canvas.remove(o); ed.canvas.insertAt(idx, nf); ed.canvas.setActiveObject(nf); ed.canvas.requestRenderAll(); ed.commit("Remplacement d’image");
        GL.toast("Image remplacée.");
      } else {
        const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
        const k = Math.min(1, (ed.doc.width * 0.7) / im.naturalWidth, (ed.doc.height * 0.7) / im.naturalHeight);
        const w = Math.round(im.naturalWidth * k), hh = Math.round(im.naturalHeight * k);
        await ed.addObject({ type: "image", src: url, x: Math.round((ed.doc.width - w) / 2), y: Math.round((ed.doc.height - hh) / 2), width: w, height: hh, name: a.title.slice(0, 40) || "Photo" });
        GL.toast("Photo ajoutée.");
      }
    } catch (e) { GL.toast(e.message || "Photo indisponible."); }
    b.disabled = false;
  }
  function renderPhotos(box) {
    const wrap = box.querySelector("[data-photos]");
    if (!wrap) return;
    const cell = (a) => { const b = h("button", { class: "pcard phc", type: "button", title: `${a.title} · ${a.creator || a.source} · ${a.license}`, "aria-label": `Utiliser la photo : ${a.title}` }, h("img", { src: a.thumb || `/photos/img/${a.id}?s=thumb`, alt: "", loading: "lazy" })); b.addEventListener("click", () => usePhoto(a, b)); return b; };
    wrap.replaceChildren(...[
      h("div", { class: "pgrid" }, photoUi.items.map(cell)),
      photoUi.busy ? h("p", { class: "pnote", text: "Recherche…" }) : null,
      photoUi.err ? h("p", { class: "pnote", text: photoUi.err }) : null,
      photoUi.more && !photoUi.busy ? h("button", { class: "tbtn wide", type: "button", text: "Afficher plus", onclick: () => { photoUi.page++; photoLoad(box, false); } }) : null
    ].filter(Boolean));
  }
  function photoSection(box) {
    const q = h("input", { type: "search", placeholder: "Photos libres : marché, plage, bureau…", value: photoUi.q, "aria-label": "Rechercher une photo libre de droits" });
    const go = () => { photoUi.q = q.value.trim(); photoLoad(box, true); };
    q.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    const chips = ["Afrique", "Nature", "Ville", "Nourriture", "Texture"].map((t) => h("button", { class: "chipb", type: "button", text: t, onclick: () => { q.value = t; go(); } }));
    const s = sec("Photos libres de droits", q, h("div", { class: "chiprow" }, chips), h("div", { "data-photos": "" }), h("p", { class: "pnote", text: "CC0 et domaine public. Cliquez une photo pour l’ajouter ; si une image est sélectionnée, elle est remplacée." }));
    if (!photoUi.items.length && !photoUi.busy && !photoUi.err) { photoUi.q = photoUi.q || "Afrique"; q.value = photoUi.q; setTimeout(() => photoLoad(box, true), 0); }
    else setTimeout(() => renderPhotos(box), 0);
    return s;
  }
  function panelImages(box) {
    const used = [...new Set(ed.doc.pages.flatMap((p) => p.objects.filter((o) => o.type === "image").map((o) => o.src)))];
    box.append(photoSection(box), sec("Images du projet", used.length ? h("div", { class: "pgrid" }, used.map((src) => h("button", { class: "pcard", type: "button", "aria-label": "Ajouter cette image", onclick: async () => { const im = new Image(); im.onload = async () => { const k = Math.min(1, (ed.doc.width * 0.5) / im.naturalWidth, (ed.doc.height * 0.5) / im.naturalHeight); const w = Math.round(im.naturalWidth * k), hh = Math.round(im.naturalHeight * k); await ed.addObject({ type: "image", src, x: Math.round((ed.doc.width - w) / 2), y: Math.round((ed.doc.height - hh) / 2), width: w, height: hh, name: "Image" }); }; im.src = src; } }, h("img", { src, alt: "", loading: "lazy" })))) : h("p", { class: "pnote", text: "Aucune image dans ce projet pour l’instant." })), h("button", { class: "tbtn wide", type: "button", text: "Importer des images", onclick: () => $("#fileIn").click() }));
  }

  async function addShape(kind) {
    const W = ed.doc.width, H = ed.doc.height, s = Math.round(Math.min(W, H) * 0.3);
    const base = { x: Math.round((W - s) / 2), y: Math.round((H - s) / 2), width: s, height: s, fill: "#E4007C", name: kind };
    if (kind === "Rectangle") return ed.addObject({ type: "rect", ...base, width: Math.round(s * 1.4), x: Math.round((W - s * 1.4) / 2) });
    if (kind === "Rectangle arrondi") return ed.addObject({ type: "rect", ...base, width: Math.round(s * 1.4), x: Math.round((W - s * 1.4) / 2), rx: Math.round(s * 0.12) });
    if (kind === "Cercle") return ed.addObject({ type: "ellipse", ...base });
    if (kind === "Ellipse") return ed.addObject({ type: "ellipse", ...base, width: Math.round(s * 1.4), x: Math.round((W - s * 1.4) / 2), height: Math.round(s * 0.8), y: Math.round((H - s * 0.8) / 2) });
  }
  const SHAPES = [["Rectangle", "M8 24 H92 V76 H8 Z"], ["Rectangle arrondi", "M24 24 H76 A16 16 0 0 1 92 40 V60 A16 16 0 0 1 76 76 H24 A16 16 0 0 1 8 60 V40 A16 16 0 0 1 24 24 Z"], ["Cercle", "M50 8 A42 42 0 1 1 49.9 8 Z"], ["Ellipse", "M50 24 A44 26 0 1 1 49.9 24 Z"]];
  async function addElement([name, d, mode]) {
    const W = ed.doc.width, H = ed.doc.height, s = Math.round(Math.min(W, H) * 0.26);
    const line = mode !== "fill";
    await ed.addObject({ type: "path", d, name, x: Math.round((W - s) / 2), y: Math.round((H - (line ? s * 0.3 : s)) / 2), width: s, height: line ? Math.max(8, Math.round(s * 0.3)) : s, fill: line ? null : "#E4007C", stroke: line ? "#15181B" : null, strokeWidth: line ? Math.max(4, Math.round(W * 0.005)) : 0 });
  }
  function panelShapes(box) { box.append(sec("Formes géométriques", h("div", { class: "pgrid" }, SHAPES.map(([n, d]) => card(n, pathIcon(d, "fill"), () => addShape(n)))))); }
  function panelElements(box) { box.append(sec("Éléments graphiques", h("div", { class: "pgrid" }, GL.ELEMENTS.map((e) => card(e[0], pathIcon(e[1], e[2]), () => addElement(e)))))); }

  function panelBackgrounds(box) {
    const solid = ["#FFFFFF", "#F6F6F4", "#15181B", "#0C1226", "#E4007C", "#00A3D9", "#FFD200", "#1F9D6B", "#FBF5E9", "#2B0B2E", "#FF9BC9", "#8FE3F5"];
    box.append(sec("Couleur de page", h("div", { class: "sw" }, solid.map((c) => h("button", { class: "swb", type: "button", style: `background:${c}`, "aria-label": "Fond " + c, onclick: () => ed.setBackground(c) })))),
      sec("Dégradés", h("div", { class: "sw big" }, GL.GRADIENTS.map((g) => h("button", { class: "swb", type: "button", style: `background:linear-gradient(${g.angle}deg,${g.stops[0][1]},${g.stops[1][1]})`, "aria-label": "Dégradé", onclick: async () => {
        const old = ed.canvas.getObjects().find((o) => o.glName === "Arrière-plan dégradé");
        if (old) ed.canvas.remove(old);
        const f = await GL.toFabric({ type: "rect", name: "Arrière-plan dégradé", x: 0, y: 0, width: ed.doc.width, height: ed.doc.height, fill: g });
        ed.canvas.add(f); ed.canvas.sendObjectToBack(f); ed.canvas.requestRenderAll(); ed.commit("Arrière-plan");
      } })))),
      sec("Image d’arrière-plan", h("button", { class: "tbtn wide", type: "button", text: "Importer une image de fond", onclick: () => { GL.bgPick = true; $("#fileIn").click(); } })));
  }

  const docColors = () => {
    const set = new Set();
    for (const p of ed.doc.pages) for (const o of p.objects) { if (typeof o.fill === "string") set.add(o.fill.toLowerCase()); if (o.stroke) set.add(o.stroke.toLowerCase()); }
    return [...set].slice(0, 24);
  };
  GL.applyColor = (c) => {
    const s = ed.sel();
    if (!s.length) return ed.setBackground(c);
    for (const o of s) { if (["textbox", "rect", "ellipse", "path"].includes(String(o.type).toLowerCase())) o.set("fill", c); }
    ed.canvas.requestRenderAll(); ed.commit("Couleur"); ed.emit("selection");
  };
  function panelColors(box) {
    box.append(sec("Couleurs du document", h("div", { class: "sw" }, docColors().map((c) => h("button", { class: "swb", type: "button", style: `background:${c}`, "aria-label": c, title: c, onclick: () => GL.applyColor(c) })))), ...GL.PALETTES.map(([n, cols]) => sec(n, h("div", { class: "sw" }, cols.map((c) => h("button", { class: "swb", type: "button", style: `background:${c}`, "aria-label": c, title: c, onclick: () => GL.applyColor(c) }))))), h("p", { class: "pnote", text: "Sans sélection, la couleur s’applique au fond de la page ; sinon à l’objet sélectionné." }));
  }

  const thumbs = new Map();
  GL.pageThumb = async (i) => { const cv = await GL.renderPage({ ...ed.doc, pages: ed.doc.pages }, i, { scale: Math.min(1, 160 / ed.doc.width) }); return cv.toDataURL("image/jpeg", 0.7); };
  async function panelPages(box) {
    const grid = h("div", { class: "pages" });
    box.append(sec("Pages", grid), h("div", { class: "prow" },
      h("button", { class: "tbtn", type: "button", text: "Ajouter une page", onclick: () => ed.addPage(false) }),
      h("button", { class: "tbtn", type: "button", text: "Dupliquer", onclick: () => ed.addPage(true) })),
    h("div", { class: "prow" },
      h("button", { class: "tbtn", type: "button", text: "← Déplacer", disabled: ed.page === 0, onclick: () => ed.movePage(-1) }),
      h("button", { class: "tbtn", type: "button", text: "Déplacer →", disabled: ed.page === ed.doc.pages.length - 1, onclick: () => ed.movePage(1) }),
      h("button", { class: "tbtn danger", type: "button", text: "Supprimer", disabled: ed.doc.pages.length < 2, onclick: async () => { if (await GL.confirm("Supprimer cette page ?", "Vous pourrez l’annuler avec Ctrl+Z.", "Supprimer")) ed.deletePage(); } })));
    ed.toDoc();
    for (let i = 0; i < ed.doc.pages.length; i++) {
      const b = h("button", { class: "pg" + (i === ed.page ? " on" : ""), type: "button", "aria-label": "Page " + (i + 1), onclick: () => ed.goPage(i) }, h("span", { class: "pgn", text: String(i + 1) }));
      grid.append(b);
      GL.pageThumb(i).then((u) => { b.style.backgroundImage = `url(${u})`; b.style.aspectRatio = `${ed.doc.width}/${ed.doc.height}`; }).catch(() => {});
    }
  }

  const TYPE_LABELS = { textbox: "Texte", rect: "Rectangle", ellipse: "Ellipse", path: "Élément", fabricimage: "Image", image: "Image", group: "Groupe", activeselection: "Sélection" };
  const TYPE_LABEL = new Proxy({}, { get: (_, k) => TYPE_LABELS[String(k).toLowerCase()] });
  const layerName = (o) => o.glName && o.glName !== "" ? (o.type.toLowerCase().includes("text") ? (o.text || "").split("\n")[0].slice(0, 28) || o.glName : o.glName) : TYPE_LABEL[o.type] || "Objet";
  function panelLayers(box) {
    const list = h("ul", { class: "layers" });
    const objs = ed.canvas.getObjects().slice().reverse();
    if (!objs.length) list.append(h("li", { class: "pnote", text: "Aucun objet sur cette page." }));
    for (const o of objs) {
      const selected = ed.sel().includes(o);
      list.append(h("li", { class: "ly" + (selected ? " on" : "") },
        h("button", { class: "lyn", type: "button", onclick: () => { ed.canvas.setActiveObject(o); ed.canvas.requestRenderAll(); }, ondblclick: async () => { const v = prompt("Nom du calque", o.glName || ""); if (v !== null) { o.glName = v.slice(0, 60); ed.commit("Renommage"); renderPanel(); } } }, h("span", { class: "lyt", text: TYPE_LABEL[o.type] || "Objet" }), h("span", { text: layerName(o) })),
        h("button", { class: "ibtn s", type: "button", title: o.glHidden ? "Afficher" : "Masquer", "aria-label": o.glHidden ? "Afficher le calque" : "Masquer le calque", "aria-pressed": String(!!o.glHidden), text: o.glHidden ? "◌" : "●", onclick: () => { o.glHidden = !o.glHidden; o.visible = !o.glHidden; if (o.glHidden) ed.canvas.discardActiveObject(); ed.canvas.requestRenderAll(); ed.commit("Visibilité"); renderPanel(); } }),
        h("button", { class: "ibtn s", type: "button", title: o.glLocked ? "Déverrouiller" : "Verrouiller", "aria-label": o.glLocked ? "Déverrouiller le calque" : "Verrouiller le calque", "aria-pressed": String(!!o.glLocked), text: o.glLocked ? "🔒" : "🔓", onclick: () => { setLock(o, !o.glLocked); ed.commit("Verrouillage"); renderPanel(); } })));
    }
    box.append(sec("Calques", list), h("p", { class: "pnote", text: "Cliquez pour sélectionner. Double-clic pour renommer. L’ordre se change avec les boutons de l’inspecteur ou [ et ]." }));
  }
  const setLock = (o, v) => { o.glLocked = v; o.set({ lockMovementX: v, lockMovementY: v, lockRotation: v, lockScalingX: v, lockScalingY: v, hasControls: !v }); };
  GL.setLock = setLock;

  const lum = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return null;
    const v = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return x == null || y == null ? null : (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bgUnder = (o, objs) => {
    const r = o.getBoundingRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = objs.indexOf(o) - 1; i >= 0; i--) {
      const u = objs[i];
      if (u.visible === false) continue;
      const b = u.getBoundingRect();
      if (cx < b.left || cx > b.left + b.width || cy < b.top || cy > b.top + b.height) continue;
      const t = String(u.type).toLowerCase();
      if (t === "image" || t === "fabricimage") return null;
      if ((t === "rect" || t === "ellipse" || t === "path") && typeof u.fill === "string" && /^#/.test(u.fill) && (u.opacity ?? 1) > 0.85) return u.fill;
    }
    return ed.doc.pages[ed.page].background && /^#/.test(ed.doc.pages[ed.page].background) ? ed.doc.pages[ed.page].background : "#ffffff";
  };
  const pick = (o) => { ed.canvas.discardActiveObject(); ed.canvas.setActiveObject(o); ed.canvas.requestRenderAll(); };
  const cur = () => ed.canvas.getObjects().filter((o) => o.visible !== false);
  const done = (label, msg) => { ed.canvas.requestRenderAll(); ed.commit(label); if (msg) GL.toast(msg); };
  function analyze() {
    const all = ed.canvas.getObjects();
    const objs = cur();
    const texts = objs.filter((o) => o.isType && o.isType("textbox"));
    const imgs = objs.filter((o) => ["image", "fabricimage"].includes(String(o.type).toLowerCase()));
    const W = ed.doc.width, H = ed.doc.height, M = Math.min(W, H);
    const tips = [];
    if (!objs.length) {
      tips.push({ id: "empty", level: "info", title: "La page est vide", text: "Choisissez un modèle ou ajoutez une photo pour commencer. Tout se modifie ensuite d’un clic.", actions: [["Voir les modèles", () => GL.openTab("templates")], ["Ajouter une photo", () => GL.openTab("images")]] });
      return tips;
    }
    const slots = imgs.filter((o) => o.glReplace);
    if (slots.length) tips.push({ id: "slots", level: "todo", title: slots.length > 1 ? `${slots.length} photos à mettre` : "Une photo à mettre", text: "Ce modèle attend votre photo. Choisissez-en une dans la bibliothèque ou importez la vôtre : elle prend la place de l’image.", actions: [["Choisir une photo", () => { pick(slots[0]); GL.openTab("images"); }], ["Importer la mienne", () => { pick(slots[0]); $("#replaceIn").click(); }]] });
    const sample = ed.doc.sampleTexts || {};
    const same = texts.filter((o) => o.glId && sample[o.glId] != null && sample[o.glId] === o.text);
    if (same.length) tips.push({ id: "sample", level: "todo", title: same.length > 1 ? `${same.length} textes d’exemple à remplacer` : "Un texte d’exemple à remplacer", text: "Les noms, prix, dates et adresses du modèle sont fictifs. Remplacez-les par les vôtres avant de partager.", actions: [["Modifier le suivant", () => { const o = same[0]; pick(o); if (o.enterEditing) { o.enterEditing(); o.selectAll && o.selectAll(); } }]] });
    const low = [], small = [], out = [], tight = [];
    for (const o of texts) {
      const bg = bgUnder(o, all);
      const c = bg && typeof o.fill === "string" ? ratio(o.fill, bg) : null;
      if (c != null && c < 3 && (o.opacity ?? 1) > 0.5) low.push({ o, bg });
      if (o.fontSize * (o.scaleY || 1) < Math.max(14, M * 0.016)) small.push(o);
      const r = o.getBoundingRect();
      if (r.left < -4 || r.top < -4 || r.left + r.width > W + 4 || r.top + r.height > H + 4) out.push(o);
      else if (!o.angle && (r.left < M * 0.025 || r.top < M * 0.025 || W - (r.left + r.width) < M * 0.025 || H - (r.top + r.height) < M * 0.025) && r.width < W * 0.96) tight.push(o);
    }
    const fixLow = () => { for (const { o, bg } of low) o.set("fill", ratio("#ffffff", bg) > ratio("#111111", bg) ? "#ffffff" : "#111111"); done("Lisibilité", "Lisibilité corrigée."); };
    const fixSmall = () => { const min = Math.round(Math.max(16, M * 0.02)); for (const o of small) { o.set({ fontSize: min / (o.scaleY || 1) }); o.initDimensions && o.initDimensions(); o.setCoords(); } done("Taille du texte", "Textes agrandis."); };
    const fixOut = () => { for (const o of out) { const r = o.getBoundingRect(); const dx = r.left < 0 ? -r.left + 12 : r.left + r.width > W ? W - (r.left + r.width) - 12 : 0; const dy = r.top < 0 ? -r.top + 12 : r.top + r.height > H ? H - (r.top + r.height) - 12 : 0; o.set({ left: o.left + dx, top: o.top + dy }); o.setCoords(); } done("Recadrage", "Textes ramenés dans la page."); };
    const fixTight = () => { const g = Math.round(M * 0.04); for (const o of tight) { const r = o.getBoundingRect(); const dx = r.left < g ? g - r.left : W - (r.left + r.width) < g ? -(g - (W - (r.left + r.width))) : 0; const dy = r.top < g ? g - r.top : H - (r.top + r.height) < g ? -(g - (H - (r.top + r.height))) : 0; o.set({ left: o.left + dx, top: o.top + dy }); o.setCoords(); } done("Marges", "Marges ajoutées."); };
    if (low.length) tips.push({ id: "contrast", level: "warn", title: low.length > 1 ? `${low.length} textes difficiles à lire` : "Un texte difficile à lire", text: "La couleur du texte est trop proche du fond. Sur un téléphone, on ne le verra presque pas.", fix: fixLow, actions: [["Corriger la lisibilité", fixLow], ["Voir le texte", () => pick(low[0].o)]] });
    if (small.length) tips.push({ id: "small", level: "warn", title: small.length > 1 ? `${small.length} textes trop petits` : "Un texte trop petit", text: "Les petits textes sont illisibles sur mobile.", fix: fixSmall, actions: [["Agrandir", fixSmall], ["Voir le texte", () => pick(small[0])]] });
    if (out.length) tips.push({ id: "out", level: "warn", title: out.length > 1 ? `${out.length} textes dépassent de la page` : "Un texte dépasse de la page", text: "Une partie sera coupée à l’export. Ramenez-le dans la page.", fix: fixOut, actions: [["Ramener dans la page", fixOut], ["Voir le texte", () => pick(out[0])]] });
    if (tight.length) tips.push({ id: "margins", level: "tip", title: tight.length > 1 ? `${tight.length} textes collés au bord` : "Un texte collé au bord", text: "Garder un peu d’air autour des textes rend le visuel plus pro et évite qu’ils soient coupés à l’impression.", fix: fixTight, actions: [["Ajouter des marges", fixTight], ["Voir le texte", () => pick(tight[0])]] });
    const lefts = texts.filter((o) => !o.angle && (o.textAlign || "left") === "left");
    const group = [];
    for (const o of lefts) for (const q of lefts) if (o !== q && Math.abs(o.left - q.left) >= 1 && Math.abs(o.left - q.left) <= Math.max(14, M * 0.012) && !group.includes(o)) group.push(o);
    if (group.length >= 2) {
      const fixAlign = () => { const x = Math.min(...group.map((o) => o.left)); for (const o of group) { o.set("left", x); o.setCoords(); } done("Alignement", "Textes alignés."); };
      tips.push({ id: "align", level: "tip", title: "Des textes sont presque alignés", text: "Quelques pixels de décalage se voient à l’œil. Les aligner donne un rendu net.", fix: fixAlign, actions: [["Aligner", fixAlign]] });
    }
    const sizes = texts.map((o) => ({ o, s: o.fontSize * (o.scaleY || 1) })).sort((x, y) => y.s - x.s);
    if (sizes.length >= 3 && sizes[0].s < sizes[1].s * 1.3 && sizes[0].s >= 28) {
      const fixTitle = () => { const t = sizes[0]; t.o.set({ fontSize: Math.round((sizes[1].s * 1.5) / (t.o.scaleY || 1)) }); t.o.initDimensions && t.o.initDimensions(); t.o.setCoords(); done("Titre", "Titre agrandi."); };
      tips.push({ id: "hierarchy", level: "tip", title: "Le titre ne ressort pas assez", text: "Un bon visuel a un élément qui attire l’œil en premier. Agrandir le titre guide la lecture.", fix: fixTitle, actions: [["Agrandir le titre", fixTitle], ["Voir le titre", () => pick(sizes[0].o)]] });
    }
    const longT = texts.filter((o) => (o.text || "").length > 240);
    if (longT.length) tips.push({ id: "long", level: "tip", title: "Un texte est très long", text: "Sur un visuel, 2 ou 3 lignes courtes sont lues. Au-delà, personne ne lit : gardez l’essentiel.", actions: [["Voir le texte", () => pick(longT[0])]] });
    const fams = new Set(texts.map((o) => o.fontFamily));
    if (fams.size > 3) tips.push({ id: "fonts", level: "tip", title: `${fams.size} polices différentes`, text: "Deux polices suffisent en général : une pour le titre, une pour le texte. Cela rend le visuel plus propre.", actions: [["Voir les calques", () => GL.openTab("pages")]] });
    if (!tips.some((t) => ["todo", "warn"].includes(t.level))) {
      const k = W / H;
      const alt = [["Story 1080×1920", 1080, 1920], ["Carré 1080×1080", 1080, 1080], ["Post 1080×1350", 1080, 1350], ["Bannière 1920×1080", 1920, 1080]].filter(([, w, hh]) => Math.abs(w / hh - k) > 0.15);
      tips.unshift({ id: "ok", level: "ok", title: "Votre visuel est prêt", text: "Je n’ai rien de grave à signaler. Exportez en PNG pour les réseaux sociaux, ou en PDF pour l’impression.", actions: [["Exporter", () => $("#exportBtn").click()]] });
      tips.push({ id: "formats", level: "tip", title: "Besoin d’un autre format ?", text: "Je peux adapter votre composition pour une autre plateforme. Vérifiez le résultat ensuite.", actions: alt.slice(0, 3).map(([label, w, hh]) => [label, async () => { await ed.resizeDoc(w, hh); GL.toast("Composition adaptée : vérifiez les éléments."); }]) });
    }
    return tips;
  }
  const LEVEL = { todo: "À faire", warn: "À corriger", tip: "Conseil", info: "Pour commencer", ok: "Prêt" };
  const count = (tips) => tips.filter((t) => ["todo", "warn", "tip"].includes(t.level)).length;
  const ai = { q: "", a: "", busy: false };
  function aiBox() {
    const input = h("textarea", { class: "ai-q", rows: "3", maxlength: "600", placeholder: "Ex. : propose un titre pour ma promo", "aria-label": "Votre demande" });
    input.value = ai.q; input.oninput = () => { ai.q = input.value; };
    const send = async () => {
      if (ai.busy || !ai.q.trim()) return;
      ai.busy = true; ai.a = "Je réfléchis…"; renderPanel();
      try {
        const context = ed.canvas.getObjects().map((o) => o.text).filter(Boolean).join(" | ");
        const r = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: ai.q, context }) });
        const d = await r.json(); ai.a = d.answer || d.error;
      } catch { ai.a = "Connexion impossible. Réessayez."; }
      ai.busy = false; renderPanel();
    };
    return sec("Demander à l’assistant", input, h("button", { class: "tbtn wide primary", type: "button", text: "Envoyer", onclick: send }), ...(ai.a ? [h("p", { class: "pnote", text: ai.a })] : []), h("p", { class: "pnote", text: "Votre demande et les textes du visuel sont envoyés à Google Gemini, qui peut les utiliser pour améliorer ses produits. N’écrivez rien de confidentiel." }));
  }
  function panelAssistant(box) {
    const tips = analyze();
    const quick = [["Changer un texte", () => { const t = cur().find((o) => o.isType && o.isType("textbox")); if (t) { pick(t); GL.toast("Double-cliquez sur le texte pour le modifier."); } else GL.openTab("text"); }], ["Ajouter une photo", () => GL.openTab("images")], ["Changer les couleurs", () => GL.openTab("style")], ["Ajouter un élément", () => GL.openTab("elements")], ["Exporter", () => $("#exportBtn").click()]];
    const fixable = tips.filter((t) => t.fix);
    box.append(...[
      aiBox(),
      sec("Assistant", h("p", { class: "pnote", text: "Je surveille votre création et je vous propose des améliorations au fur et à mesure." })),
      fixable.length > 1 ? sec("Gagner du temps", h("button", { class: "tbtn wide primary", type: "button", text: `Tout corriger automatiquement (${fixable.length})`, onclick: () => { fixable.forEach((t) => t.fix()); setTimeout(renderPanel, 60); } })) : null,
      sec(tips.length === 1 && tips[0].level === "ok" ? "Résultat" : `Mes suggestions (${count(tips)})`, ...tips.map((t) => h("div", { class: "tip tip-" + t.level }, h("span", { class: "tip-k", text: LEVEL[t.level] }), h("b", { text: t.title }), h("p", { text: t.text }), h("div", { class: "prow" }, t.actions.map(([label, run], i) => h("button", { class: "tbtn s" + (i === 0 ? " primary" : ""), type: "button", text: label, onclick: async () => { await run(); if (state.tab === "assistant") setTimeout(renderPanel, 60); } })))))),
      sec("Aller plus vite", h("div", { class: "qgrid" }, quick.map(([label, run]) => h("button", { class: "tbtn", type: "button", text: label, onclick: run })))),
      h("p", { class: "pnote", text: "Analyse automatique : lisibilité, taille et marges des textes, alignement, hiérarchie, éléments hors page, textes d’exemple et photos à remplacer." })
    ].filter(Boolean));
  }
  const nudge = { seen: new Set(), last: 0, doc: null, timer: null, el: null };
  function hideNudge() { if (nudge.el) { nudge.el.remove(); nudge.el = null; } }
  function watch() {
    clearTimeout(nudge.timer);
    nudge.timer = setTimeout(() => {
      let tips;
      try { tips = analyze(); } catch { return; }
      const n = count(tips);
      state.badge = n;
      const b = document.querySelector("#rail .rt .bdg");
      const first = document.querySelector("#rail .rt");
      if (first && first.querySelector("span")) { let el = b; if (!el && n) { el = h("i", { class: "bdg" }); first.append(el); } if (el) { el.textContent = String(n); el.hidden = !n; } }
      if (nudge.doc !== ed.doc) { nudge.doc = ed.doc; nudge.seen = new Set(); nudge.last = 0; hideNudge(); }
      if (state.tab === "assistant" && state.open) return;
      if (Date.now() - nudge.last < 15000) return;
      const t = tips.find((x) => ["todo", "warn"].includes(x.level) && !nudge.seen.has(x.id) && x.actions.length);
      if (!t) return;
      nudge.seen.add(t.id);
      nudge.last = Date.now();
      hideNudge();
      const [label, run] = t.actions[0];
      nudge.el = h("div", { class: "nudge", role: "status" }, h("b", { text: "Suggestion" }), h("p", { text: t.title + ". " + (t.fix ? "Je peux le faire pour vous." : "") }), h("div", { class: "prow" }, h("button", { class: "tbtn s primary", type: "button", text: label, onclick: async () => { hideNudge(); await run(); watch(); } }), h("button", { class: "tbtn s", type: "button", text: "Plus tard", onclick: hideNudge })));
      document.body.append(nudge.el);
      setTimeout(() => { if (nudge.el && nudge.el.isConnected) hideNudge(); }, 14000);
    }, 1400);
  }
  GL.watchAssistant = watch;
  function renderPanel() {
    const p = $("#panel");
    p.replaceChildren();
    const box = h("div", { class: "pbox" });
    p.append(box);
    const fs = { assistant: [panelAssistant], templates: [panelTemplates], text: [panelText], images: [panelImages, panelImport], elements: [panelShapes, panelElements], style: [panelColors, panelBackgrounds, panelBrand], pages: [panelPages, panelLayers] }[state.tab] || [panelTemplates];
    fs.forEach((f) => f(box));
  }
  GL.renderPanel = renderPanel;
  GL.openTab = (t) => { state.tab = t; state.open = true; renderRail(); renderPanel(); };

  const num = (label, get, set, { min = -99999, max = 99999, step = 1, suffix = "" } = {}) => {
    const i = h("input", { type: "number", step, min, max, value: String(Math.round(get() * 100) / 100), "aria-label": label });
    i.dataset.live = label;
    i._get = get;
    i.addEventListener("input", () => { const v = Number(i.value); if (Number.isFinite(v)) { set(Math.min(max, Math.max(min, v))); ed.canvas.requestRenderAll(); ed.commitSoon(label); } });
    return h("label", { class: "nf" }, h("span", { text: label }), i, suffix ? h("em", { text: suffix }) : null);
  };
  const colorField = (label, get, set, { none = false } = {}) => {
    const cur = get();
    const i = h("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(cur || "") ? cur : "#000000", "aria-label": label });
    i.addEventListener("input", () => { set(i.value); ed.canvas.requestRenderAll(); });
    i.addEventListener("change", () => ed.commit(label));
    return h("div", { class: "cf" }, h("span", { text: label }), i, none ? h("button", { class: "tbtn s", type: "button", text: cur ? "Aucun" : "Aucun ✓", onclick: () => { set(null); ed.commit(label); renderInspector(); } }) : null);
  };
  const range = (label, get, set, min, max, step, fmt = (v) => v) => {
    const out = h("output", { text: String(fmt(get())) });
    const i = h("input", { type: "range", min, max, step, value: get(), "aria-label": label });
    i.addEventListener("input", () => { set(Number(i.value)); out.textContent = fmt(Number(i.value)); ed.canvas.requestRenderAll(); });
    i.addEventListener("change", () => ed.commit(label));
    return h("label", { class: "rf" }, h("span", { text: label }), i, out);
  };
  const isText = (o) => o.type === "textbox" || o.type === "Textbox";
  const isImage = (o) => o.type === "image" || o.type === "FabricImage" || o.type === "Image";
  const sizeOf = (o) => [o.getScaledWidth(), o.getScaledHeight()];
  const setSize = (o, w, hh) => {
    if (isText(o)) { o.set({ width: Math.max(20, w) }); o.initDimensions(); }
    else if (o.type === "rect" || o.type === "Rect") o.set({ width: Math.max(1, w / o.scaleX), height: Math.max(1, hh / o.scaleY) });
    else if (o.type === "ellipse" || o.type === "Ellipse") o.set({ rx: Math.max(1, w / 2), ry: Math.max(1, hh / 2) });
    else if (isImage(o) && o.glFrame) { o.glFrame = { w: Math.max(4, w), h: Math.max(4, hh) }; GL.applyCrop(o, { width: o.glFrame.w, height: o.glFrame.h, crop: o.glCrop }); }
    else o.set({ scaleX: w / o.width, scaleY: hh / o.height });
    if (o.glGradient) o.set("fill", GL.gradient(o.glGradient, w, hh));
    o.setCoords();
  };
  const AL = [["left", "Aligner à gauche"], ["hcenter", "Centrer horizontalement"], ["right", "Aligner à droite"], ["top", "Aligner en haut"], ["vcenter", "Centrer verticalement"], ["bottom", "Aligner en bas"]];
  const BRAND_KEY = "gratlab-brand";
  const brandGet = () => {
    try {
      const b = JSON.parse(localStorage.getItem(BRAND_KEY) || "{}");
      return { colors: (Array.isArray(b.colors) ? b.colors : []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 16), title: GL.FONTS[b.title] ? b.title : "Bricolage Grotesque", body: GL.FONTS[b.body] ? b.body : "DM Sans" };
    } catch { return { colors: [], title: "Bricolage Grotesque", body: "DM Sans" }; }
  };
  const brandSet = (b) => { try { localStorage.setItem(BRAND_KEY, JSON.stringify(b)); } catch { GL.toast("Kit de marque non enregistré : stockage du navigateur indisponible."); } };
  function panelBrand(box) {
    const b = brandGet();
    const redraw = () => { box.replaceChildren(); panelBrand(box); };
    const pick = h("input", { type: "color", value: "#E4007C", "aria-label": "Nouvelle couleur de marque" });
    const sw = b.colors.length ? h("div", { class: "sw" }, b.colors.map((c) => h("span", { class: "swx" }, h("button", { class: "swb", type: "button", style: `background:${c}`, "aria-label": "Appliquer " + c, title: c, onclick: () => GL.applyColor(c) }), h("button", { class: "swdel", type: "button", "aria-label": "Retirer " + c, text: "×", onclick: () => { b.colors = b.colors.filter((x) => x !== c); brandSet(b); redraw(); } })))) : h("p", { class: "pnote", text: "Aucune couleur enregistrée. Ajoutez celles de votre marque pour les retrouver dans tous vos projets." });
    const add = (cols) => { const set = new Set(b.colors.map((c) => c.toLowerCase())); cols.forEach((c) => /^#[0-9a-f]{6}$/i.test(c) && set.add(c.toLowerCase())); b.colors = [...set].slice(0, 16); brandSet(b); redraw(); };
    const fontSel = (label, key) => { const s = h("select", { "aria-label": label }, Object.keys(GL.FONTS).map((f) => h("option", { value: f, text: f, selected: f === b[key] }))); s.onchange = () => { b[key] = s.value; brandSet(b); GL.ensureFont(s.value, 400); }; return h("label", { class: "nf wide" }, h("span", { text: label }), s); };
    box.append(
      sec("Couleurs de marque", sw, h("div", { class: "prow" }, pick, h("button", { class: "tbtn s", type: "button", text: "Ajouter", onclick: () => add([pick.value]) }), h("button", { class: "tbtn s", type: "button", text: "Reprendre celles du document", onclick: () => add(docColors()) }))),
      sec("Polices de marque", fontSel("Titres", "title"), fontSel("Textes", "body"),
        h("div", { class: "prow" }, h("button", { class: "tbtn s", type: "button", text: "Ajouter un titre", onclick: () => addTextPreset({ label: "Votre titre", fontFamily: b.title, fontWeight: 800, k: 0.085 }) }), h("button", { class: "tbtn s", type: "button", text: "Ajouter un texte", onclick: () => addTextPreset({ label: "Votre texte ici", fontFamily: b.body, fontWeight: 400, k: 0.03 }) }))),
      h("p", { class: "pnote", text: "Le kit de marque est conservé dans ce navigateur et reste disponible d’un projet à l’autre." }));
  }
  const alignRow = () => h("div", { class: "arow" }, AL.map(([k, t], i) => h("button", { class: "ibtn s", type: "button", title: t, "aria-label": t, text: ["⇤", "↔", "⇥", "⤒", "↕", "⤓"][i], onclick: () => ed.align(k) })));
  const orderRow = () => h("div", { class: "prow" }, [["front", "Premier plan"], ["up", "Avancer"], ["down", "Reculer"], ["back", "Arrière-plan"]].map(([k, t]) => h("button", { class: "tbtn s", type: "button", text: t, onclick: () => ed.order(k) })));

  function textInspector(o) {
    const fam = h("select", { "aria-label": "Police" }, Object.keys(GL.FONTS).map((f) => h("option", { value: f, text: f, selected: f === o.fontFamily })));
    const wsel = h("select", { "aria-label": "Graisse" });
    const fillW = () => { wsel.replaceChildren(...GL.FONTS[o.fontFamily].weights.map((w) => h("option", { value: w, text: { 400: "Normal", 500: "Moyen", 600: "Demi-gras", 700: "Gras", 800: "Extra-gras" }[w], selected: w === GL.nearestWeight(o.fontFamily, Number(o.fontWeight)) }))); };
    fillW();
    const applyFont = async (f, w) => { await GL.ensureFont(f, w); o.set({ fontFamily: f, fontWeight: GL.nearestWeight(f, w) }); o.initDimensions(); o.setCoords(); ed.canvas.requestRenderAll(); ed.commit("Police"); renderInspector(); };
    fam.onchange = () => applyFont(fam.value, Number(o.fontWeight) || 400);
    wsel.onchange = () => applyFont(o.fontFamily, Number(wsel.value));
    const area = h("textarea", { rows: 3, "aria-label": "Contenu du texte", value: o.text });
    area.addEventListener("input", () => { o.set("text", area.value); o.initDimensions(); o.setCoords(); ed.canvas.requestRenderAll(); ed.commitSoon("Texte"); });
    const tog = (label, on, fn, content, style = "") => h("button", { class: "ibtn s tg", type: "button", "aria-pressed": String(on), title: label, "aria-label": label, style, text: content, onclick: () => { fn(); ed.canvas.requestRenderAll(); ed.commit(label); renderInspector(); } });
    return [
      sec("Texte", area, h("div", { class: "frow" }, fam, wsel)),
      h("div", { class: "frow" }, num("Taille", () => o.fontSize, (v) => { o.set("fontSize", v); o.initDimensions(); }, { min: 4, max: 800 }),
        tog("Gras", Number(o.fontWeight) >= 700, () => applyFont(o.fontFamily, Number(o.fontWeight) >= 700 ? 400 : 700), "B", "font-weight:800"),
        tog("Italique", o.fontStyle === "italic", () => o.set("fontStyle", o.fontStyle === "italic" ? "normal" : "italic"), "I", "font-style:italic"),
        tog("Souligné", !!o.underline, () => o.set("underline", !o.underline), "U", "text-decoration:underline")),
      h("div", { class: "frow" }, ["left", "center", "right"].map((a, i) => tog(["Aligné à gauche", "Centré", "Aligné à droite"][i], o.textAlign === a, () => o.set("textAlign", a), ["⇤", "≡", "⇥"][i]))),
      colorField("Couleur", () => o.fill, (v) => o.set("fill", v)),
      h("div", { class: "frow" }, num("Espacement", () => (o.charSpacing / 1000) * o.fontSize, (v) => { o.set("charSpacing", (v / o.fontSize) * 1000); o.initDimensions(); }, { min: -20, max: 100, step: 0.5, suffix: "px" }), num("Interligne", () => o.lineHeight * GL.FSM, (v) => { o.set("lineHeight", v / GL.FSM); o.initDimensions(); }, { min: 0.6, max: 3, step: 0.05 }))
    ];
  }
  function imageInspector(o) {
    const crop = () => { o.glCrop = o.glCrop || { zoom: 1, fx: 0.5, fy: 0.5 }; return o.glCrop; };
    const re = () => GL.applyCrop(o, { width: o.glFrame.w, height: o.glFrame.h, crop: o.glCrop });
    const fl = () => (o.glFilters = o.glFilters || {});
    const af = () => GL.applyFilters(o, o.glFilters);
    return [
      sec("Image", h("button", { class: "tbtn wide", type: "button", text: "Remplacer l’image", onclick: () => $("#replaceIn").click() }), h("button", { class: "tbtn wide", type: "button", text: "Choisir une photo libre", onclick: () => GL.openTab("images") }),
        range("Zoom du recadrage", () => crop().zoom, (v) => { crop().zoom = v; re(); }, 1, 4, 0.01, (v) => Math.round(v * 100) + " %"),
        range("Position horizontale", () => crop().fx, (v) => { crop().fx = v; re(); }, 0, 1, 0.01, (v) => Math.round(v * 100) + " %"),
        range("Position verticale", () => crop().fy, (v) => { crop().fy = v; re(); }, 0, 1, 0.01, (v) => Math.round(v * 100) + " %")),
      sec("Filtres", range("Luminosité", () => fl().brightness || 0, (v) => { fl().brightness = v; af(); }, -0.5, 0.5, 0.01, (v) => Math.round(v * 100)),
        range("Contraste", () => fl().contrast || 0, (v) => { fl().contrast = v; af(); }, -0.5, 0.5, 0.01, (v) => Math.round(v * 100)),
        range("Saturation", () => fl().saturation || 0, (v) => { fl().saturation = v; af(); }, -1, 1, 0.01, (v) => Math.round(v * 100)),
        range("Flou", () => fl().blur || 0, (v) => { fl().blur = v; af(); }, 0, 0.3, 0.01, (v) => Math.round(v * 100)),
        h("div", { class: "prow" }, h("button", { class: "tbtn s", type: "button", "aria-pressed": String(!!fl().grayscale), text: "Noir et blanc", onclick: () => { fl().grayscale = !fl().grayscale; af(); ed.canvas.requestRenderAll(); ed.commit("Filtre"); renderInspector(); } }), h("button", { class: "tbtn s", type: "button", text: "Réinitialiser", onclick: () => { o.glFilters = {}; af(); ed.canvas.requestRenderAll(); ed.commit("Filtres"); renderInspector(); } })))
    ];
  }
  function shapeInspector(o) {
    const isRect = o.type === "Rect" || o.type === "rect";
    return [sec("Forme",
      colorField("Remplissage", () => (typeof o.fill === "string" ? o.fill : null), (v) => { o.glGradient = null; o.set("fill", v); }, { none: true }),
      colorField("Contour", () => o.stroke, (v) => o.set("stroke", v), { none: true }),
      h("div", { class: "frow" }, num("Épaisseur", () => o.strokeWidth || 0, (v) => o.set("strokeWidth", v), { min: 0, max: 100 }),
        isRect ? num("Arrondi", () => o.rx || 0, (v) => o.set({ rx: v, ry: v }), { min: 0, max: 2000 }) : null))];
  }
  function commonInspector(o) {
    const [w, hh] = sizeOf(o);
    return [sec("Position et taille",
      h("div", { class: "frow" }, num("X", () => o.left, (v) => { o.set("left", v); o.setCoords(); }), num("Y", () => o.top, (v) => { o.set("top", v); o.setCoords(); })),
      h("div", { class: "frow" }, num("L", () => sizeOf(o)[0], (v) => setSize(o, v, sizeOf(o)[1]), { min: 1 }), isText(o) ? null : num("H", () => sizeOf(o)[1], (v) => setSize(o, sizeOf(o)[0], v), { min: 1 })),
      h("div", { class: "frow" }, num("Rotation", () => o.angle || 0, (v) => { o.set("angle", v); o.setCoords(); }, { min: -360, max: 360, suffix: "°" })),
      range("Transparence", () => 1 - (o.opacity ?? 1), (v) => o.set("opacity", 1 - v), 0, 0.95, 0.01, (v) => Math.round(v * 100) + " %")),
      sec("Calque", orderRow(), alignRow(), h("div", { class: "prow" },
        h("button", { class: "tbtn s", type: "button", text: "Dupliquer", onclick: () => ed.duplicateSel() }),
        h("button", { class: "tbtn s", type: "button", "aria-pressed": String(!!o.glLocked), text: o.glLocked ? "Déverrouiller" : "Verrouiller", onclick: () => { setLock(o, !o.glLocked); ed.commit("Verrouillage"); renderInspector(); } }),
        h("button", { class: "tbtn s danger", type: "button", text: "Supprimer", onclick: () => ed.deleteSel() })),
        h("div", { class: "prow" }, o.type === "textbox" ? null : h("button", { class: "tbtn s", type: "button", text: "Miroir ↔", onclick: () => ed.flip("x") }), o.type === "textbox" ? null : h("button", { class: "tbtn s", type: "button", text: "Miroir ↕", onclick: () => ed.flip("y") }),
          h("button", { class: "tbtn s", type: "button", text: "Copier le style", onclick: () => GL.toast(ed.copyStyle() ? "Style copié." : "Rien à copier.") }),
          h("button", { class: "tbtn s", type: "button", text: "Coller le style", onclick: async () => { if (!ed.styleClip) return GL.toast("Copiez d’abord un style."); await ed.pasteStyle(); renderInspector(); } }))),
      shadowSec(o)];
  }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const parseCol = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(c || ""); if (m) return { hex: "#" + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, "0")).join(""), a: m[4] === undefined ? 1 : Number(m[4]) }; return { hex: /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#000000", a: 1 }; };
  function shadowSec(o) {
    const sh = ed.shadowOf(o);
    if (!sh) return sec("Ombre portée", h("button", { class: "tbtn wide", type: "button", text: "Ajouter une ombre", onclick: () => { ed.setShadow(o, {}); ed.commit("Ombre"); renderInspector(); } }));
    const pc = parseCol(sh.color);
    const set = (p) => ed.setShadow(o, p);
    return sec("Ombre portée",
      colorField("Couleur", () => parseCol(ed.shadowOf(o).color).hex, (v) => set({ color: rgba(v, parseCol(ed.shadowOf(o).color).a) })),
      range("Opacité", () => pc.a, (v) => set({ color: rgba(parseCol(ed.shadowOf(o).color).hex, v) }), 0, 1, 0.05, (v) => Math.round(v * 100) + " %"),
      range("Flou", () => sh.blur, (v) => set({ blur: v }), 0, 100, 1, (v) => v + " px"),
      h("div", { class: "frow" }, num("Décalage X", () => ed.shadowOf(o).x, (v) => set({ x: v })), num("Décalage Y", () => ed.shadowOf(o).y, (v) => set({ y: v }))),
      h("button", { class: "tbtn s danger", type: "button", text: "Retirer l’ombre", onclick: () => { ed.setShadow(o, null); ed.commit("Ombre"); renderInspector(); } }));
  }
  function pageInspector() {
    const p = ed.doc.pages[ed.page];
    const fm = h("select", { "aria-label": "Format" }, h("option", { value: "", text: "Choisir un format…" }), ...GL.FORMATS.map(([n, w, hh]) => h("option", { value: `${w}x${hh}`, text: `${n} · ${w}×${hh}` })));
    const cw = h("input", { type: "number", min: 64, max: 8000, value: ed.doc.width, "aria-label": "Largeur" }), ch = h("input", { type: "number", min: 64, max: 8000, value: ed.doc.height, "aria-label": "Hauteur" });
    fm.onchange = () => { if (fm.value) { const [w, hh] = fm.value.split("x"); cw.value = w; ch.value = hh; } };
    const chk = (label, key, fn) => h("label", { class: "chk" }, h("input", { type: "checkbox", checked: ed[key], onchange: (e) => { ed[key] = e.target.checked; fn && fn(); ed.canvas.requestRenderAll(); } }), h("span", { text: label }));
    return [sec("Page", colorField("Couleur de fond", () => p.background, (v) => { p.background = v; }), h("p", { class: "pnote", text: `${ed.doc.width} × ${ed.doc.height} px · ${ed.doc.orientation} · ${ed.doc.dpi} dpi de référence` })),
      sec("Adapter au format", fm, h("div", { class: "frow" }, h("label", { class: "nf" }, h("span", { text: "L" }), cw), h("label", { class: "nf" }, h("span", { text: "H" }), ch)),
        h("button", { class: "tbtn wide", type: "button", text: "Adapter la composition", onclick: async () => { const w = Math.round(Number(cw.value)), hh = Math.round(Number(ch.value)); if (!(w >= 64 && w <= 8000 && hh >= 64 && hh <= 8000)) return GL.toast("Dimensions invalides (64 à 8000 px)."); await ed.resizeDoc(w, hh); GL.toast("Composition adaptée : vérifiez les éléments."); renderInspector(); } }),
        h("p", { class: "pnote", text: "Les éléments sont repositionnés et mis à l’échelle sans déformation. Vérifiez le résultat, annulable avec Ctrl+Z." })),
      sec("Affichage", chk("Grille", "grid"), chk("Marges de sécurité (5 %)", "margins"), chk("Alignement magnétique", "snap")),
      sec("Raccourcis", h("ul", { class: "keys" }, [["Ctrl+Z / Ctrl+Maj+Z", "Annuler / rétablir"], ["Ctrl+D", "Dupliquer"], ["Ctrl+C / Ctrl+V", "Copier / coller"], ["Ctrl+Alt+C / V", "Copier / coller le style"], ["Ctrl+G", "Grouper"], ["Ctrl+A", "Tout sélectionner"], ["Flèches (+Maj)", "Déplacer de 1 (10) px"], ["[ et ]", "Arrière / premier plan"], ["Ctrl+0", "Ajuster à l’écran"], ["Espace + glisser", "Déplacer la vue"], ["Ctrl+S", "Enregistrer"]].map(([k, t]) => h("li", {}, h("kbd", { text: k }), h("span", { text: t })))))];
  }
  function renderInspector() {
    const box = $("#inspector");
    const s = ed.sel();
    const top = h("div", { class: "ihead" }, h("h2", { text: s.length === 0 ? "Page" : s.length > 1 ? `${s.length} objets` : (TYPE_LABEL[s[0].type] || "Objet") }), h("button", { class: "ibtn close-sheet", type: "button", "aria-label": "Fermer les propriétés", text: "×", onclick: () => document.body.classList.remove("props-open") }));
    let body;
    if (s.length === 0) body = pageInspector();
    else if (s.length > 1) body = [sec("Sélection multiple", h("div", { class: "prow" }, h("button", { class: "tbtn", type: "button", text: "Grouper", onclick: () => ed.group() }), h("button", { class: "tbtn", type: "button", text: "Dupliquer", onclick: () => ed.duplicateSel() }), h("button", { class: "tbtn danger", type: "button", text: "Supprimer", onclick: () => ed.deleteSel() })), alignRow(), h("div", { class: "prow" }, h("button", { class: "tbtn s", type: "button", text: "Répartir ↔", disabled: s.length < 3, onclick: () => ed.distribute("h") }), h("button", { class: "tbtn s", type: "button", text: "Répartir ↕", disabled: s.length < 3, onclick: () => ed.distribute("v") })), orderRow()), h("p", { class: "pnote", text: "Alignement sur la sélection. Répartition à partir de 3 objets. Ctrl+G pour grouper." })];
    else {
      const o = s[0];
      body = [...(isText(o) ? textInspector(o) : isImage(o) ? imageInspector(o) : o.type === "group" ? [sec("Groupe", h("button", { class: "tbtn wide", type: "button", text: "Dégrouper", onclick: () => ed.ungroup() }))] : shapeInspector(o)), ...commonInspector(o)];
      if (o.glReplace) body.unshift(h("p", { class: "pnote hl", text: "Cette image est prévue pour être remplacée." }));
    }
    box.replaceChildren(top, h("div", { class: "ibody" }, body));
    if (s.length && window.innerWidth <= 1100) document.body.classList.add("has-sel"); else document.body.classList.remove("has-sel");
    $("#propsBtn").hidden = !(s.length && window.innerWidth <= 1100);
  }
  GL.renderInspector = renderInspector;
  const liveFields = () => document.querySelectorAll("#inspector input[data-live]").forEach((i) => { if (document.activeElement !== i) i.value = String(Math.round(i._get() * 100) / 100); });

  ed.on("selection", () => { renderInspector(); if (state.tab === "pages") renderPanel(); });
  ed.on("transform", liveFields);
  ed.on("page", () => { watch(); renderInspector(); if (["pages", "images", "style", "assistant"].includes(state.tab)) renderPanel(); });
  ed.on("change", () => { watch(); if (["pages", "images", "style", "assistant"].includes(state.tab)) renderPanel(); liveFields(); });
  ed.on("layers", () => { if (state.tab === "pages") renderPanel(); });
  ed.on("zoom", (z) => { $("#zoomVal").textContent = Math.round(z * 100) + " %"; });
  GL.bindChrome = () => {
    $("#propsBtn").addEventListener("click", () => document.body.classList.toggle("props-open"));
    $("#undoBtn").addEventListener("click", () => ed.undo());
    $("#redoBtn").addEventListener("click", () => ed.redo());
    $("#zoomIn").addEventListener("click", () => ed.zoomAt(ed.zoom * 1.2));
    $("#zoomOut").addEventListener("click", () => ed.zoomAt(ed.zoom / 1.2));
    $("#zoomVal").addEventListener("click", () => ed.fit());
    $("#fileIn").addEventListener("change", async (e) => {
      const files = [...e.target.files]; e.target.value = "";
      if (GL.bgPick) {
        GL.bgPick = false;
        try { const { url, w, h: hh } = await GL.readImage(files[0]); const f = await GL.toFabric({ type: "image", src: url, x: 0, y: 0, width: ed.doc.width, height: ed.doc.height, name: "Image d’arrière-plan" }); ed.canvas.add(f); ed.canvas.sendObjectToBack(f); ed.canvas.requestRenderAll(); ed.commit("Arrière-plan"); } catch (err) { GL.toast(err.message); }
        return;
      }
      GL.importFiles(files);
    });
    $("#replaceIn").addEventListener("change", async (e) => {
      const f = e.target.files[0]; e.target.value = "";
      const o = ed.sel()[0];
      if (!f || !o) return;
      try {
        const { url } = await GL.readImage(f);
        const n = GL.fromFabric(o);
        n.src = url; n.crop = { zoom: 1, fx: 0.5, fy: 0.5 }; n.replaceable = false;
        const nf = await GL.toFabric(n);
        const idx = ed.canvas.getObjects().indexOf(o);
        ed.canvas.discardActiveObject(); ed.canvas.remove(o); ed.canvas.insertAt(idx, nf); ed.canvas.setActiveObject(nf); ed.canvas.requestRenderAll(); ed.commit("Remplacement d’image");
      } catch (err) { GL.toast(err.message); }
    });
  };
  GL.initUI = () => { if (ed.canvas.getObjects().length) state.tab = "assistant"; renderRail(); setTimeout(watch, 600); renderPanel(); renderInspector(); GL.bindChrome(); };
})();
