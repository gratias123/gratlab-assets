"use strict";
(() => {
  const GL = window.GL;
  const ed = GL.ed;
  const { $, h } = GL;
  const ctx = { id: null, templateId: null, assetSlug: null, saving: null, lastVersion: 0, lastThumb: 0, dirty: false, storeOk: true };

  const setSave = (t, cls = "") => { const s = $("#saveState"); s.textContent = t; s.className = "save " + cls; };
  const pidNew = () => "p-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  const setBack = () => {
    const href = ctx.assetSlug ? "/a/" + ctx.assetSlug : "/explorer";
    $("#backBtn").href = href;
    $("#backLink").href = href;
  };

  const thumbOf = async () => {
    try {
      const cv = await GL.renderPage(ed.doc, 0, { scale: Math.min(1, 240 / ed.doc.width) });
      return cv.toDataURL("image/jpeg", 0.7);
    } catch { return null; }
  };

  const persist = async (label) => {
    if (!ctx.id || !ctx.storeOk) return;
    setSave("Enregistrement…", "busy");
    try {
      ed.commit(label || "Modification");
      const now = Date.now();
      const rec = { id: ctx.id, name: ed.doc.name, doc: JSON.parse(JSON.stringify(ed.doc)), updatedAt: now, templateId: ctx.templateId, assetSlug: ctx.assetSlug, w: ed.doc.width, h: ed.doc.height };
      const prev = await GL.store.get(ctx.id);
      rec.thumb = now - ctx.lastThumb > 8000 || !prev ? (await thumbOf()) || (prev && prev.thumb) : prev.thumb;
      if (rec.thumb && prev && rec.thumb !== prev.thumb) ctx.lastThumb = now;
      await GL.store.put(rec);
      if (now - ctx.lastVersion > 120000) { await GL.store.addVersion(ctx.id, rec.doc, label || "Enregistrement automatique"); ctx.lastVersion = now; }
      ctx.dirty = false;
      setSave("Enregistré dans ce navigateur", "ok");
    } catch (e) {
      ctx.storeOk = false;
      setSave("Non enregistré — stockage indisponible", "err");
      GL.toast("L’enregistrement automatique est impossible dans ce navigateur. Téléchargez le projet (Fichier ▸ Télécharger le projet).");
    }
  };
  let saveTimer;
  const schedule = () => { ctx.dirty = true; setSave("Modifications non enregistrées", "busy"); clearTimeout(saveTimer); saveTimer = setTimeout(() => persist(), 1200); };
  const flush = () => { if (ctx.dirty) { clearTimeout(saveTimer); persist(); } };

  const openDoc = async (doc, meta = {}) => {
    GL.validateDoc(doc);
    ctx.id = meta.id || pidNew();
    ctx.templateId = meta.templateId || null;
    ctx.assetSlug = meta.assetSlug || null;
    ctx.lastVersion = 0;
    ctx.lastThumb = 0;
    ctx.storeOk = await GL.store.available();
    await ed.load(doc);
    $("#docName").value = doc.name || "";
    setBack();
    document.title = (doc.name || "Document") + " — GratLab Studio";
    history.replaceState(null, "", "/studio/" + ctx.id);
    if (ed.skipped) GL.toast(ed.skipped + " élément(s) n’ont pas pu être chargés.");
    if (ctx.storeOk) { await persist("Ouverture"); GL.store.persist(); } else setSave("Enregistrement local indisponible", "err");
  };

  const fetchJson = async (url) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  };

  const openTemplate = async (id) => {
    const meta = await fetchJson("/api/studio/template/" + id);
    const draft = (await GL.store.list().catch(() => [])).find((p) => String(p.templateId) === String(id));
    if (draft) {
      const when = new Date(draft.updatedAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
      const c = await GL.dialog("Reprendre votre travail ?", h("p", { text: `Vous avez déjà personnalisé « ${draft.name} » (dernière modification : ${when}). Voulez-vous le reprendre ou repartir du modèle d’origine ?` }), [["Repartir du modèle", "new", ""], ["Reprendre mon brouillon", "draft", "primary"]]);
      if (c === "draft") return openDoc(draft.doc, { id: draft.id, templateId: id, assetSlug: meta.slug });
    }
    const doc = await fetchJson(meta.url);
    doc.name = meta.title || doc.name;
    doc.sampleTexts = {};
    doc.pages.forEach((pg) => pg.objects.forEach((o) => { if (o.type === "text" && o.id) doc.sampleTexts[o.id] = o.text; }));
    return openDoc(doc, { templateId: id, assetSlug: meta.slug });
  };

  const blankDialog = async (pre) => {
    const body = h("div", { class: "frow col" });
    let sel = pre || GL.FORMATS[0].slice(1);
    const cw = h("input", { type: "number", min: 64, max: 8000, value: sel[0] });
    const ch = h("input", { type: "number", min: 64, max: 8000, value: sel[1] });
    const list = h("div", { class: "fmts" }, GL.FORMATS.map(([n, w, hh]) => h("button", { class: "tbtn s", type: "button", text: `${n} · ${w}×${hh}`, onclick: () => { cw.value = w; ch.value = hh; } })));
    body.append(list, h("div", { class: "frow" }, h("label", { class: "nf" }, h("span", { text: "Largeur (px)" }), cw), h("label", { class: "nf" }, h("span", { text: "Hauteur (px)" }), ch)), h("p", { class: "pnote", text: "Les formats « 150 dpi » et « 300 dpi » sont destinés à l’impression." }));
    const r = await GL.dialog("Nouveau document", body, [["Annuler", "", ""], ["Créer", "ok", "primary"]]);
    if (r !== "ok") return false;
    const w = Math.round(Number(cw.value)), hh = Math.round(Number(ch.value));
    if (!(w >= 64 && w <= 8000 && hh >= 64 && hh <= 8000)) { GL.toast("Dimensions invalides (64 à 8000 px)."); return blankDialog([w, hh]); }
    const f = GL.FORMATS.find((x) => x[1] === w && x[2] === hh);
    const doc = GL.newDoc(f ? f[0] : "Document sans titre", w, hh);
    if (f && /dpi/.test(f[0])) doc.dpi = /300/.test(f[0]) ? 300 : 150;
    await openDoc(doc);
    return true;
  };

  const projectsDialog = async () => {
    const list = await GL.store.list().catch(() => []);
    const body = h("div", { class: "projs" });
    if (!list.length) body.append(h("p", { class: "pnote", text: "Aucun projet enregistré dans ce navigateur." }));
    for (const p of list) {
      body.append(h("div", { class: "proj" },
        h("button", { class: "proj-o", type: "button", "aria-label": "Ouvrir " + p.name, onclick: async () => { GL.closeDialog(); flush(); try { await openDoc(p.doc, { id: p.id, templateId: p.templateId, assetSlug: p.assetSlug }); } catch (e) { GL.toast(e.message); } } },
          p.thumb ? h("img", { src: p.thumb, alt: "", width: 56, height: 56 }) : h("span", { class: "noimg" }),
          h("span", { class: "pn" }, h("b", { text: p.name || "Sans titre" }), h("small", { text: `${p.w}×${p.h} px · ${new Date(p.updatedAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}` }))),
        h("button", { class: "tbtn s danger", type: "button", text: "Supprimer", onclick: async () => { if (await GL.confirm("Supprimer ce projet ?", `« ${p.name} » et son historique seront supprimés de ce navigateur. Cette action est définitive.`, "Supprimer")) { await GL.store.remove(p.id); if (p.id === ctx.id) ctx.storeOk = true; projectsDialog(); } } })));
    }
    await GL.dialog("Mes projets", body, [["Fermer", "", ""]], { wide: true });
  };

  const historyDialog = async () => {
    const vs = ctx.id ? await GL.store.versions(ctx.id).catch(() => []) : [];
    const body = h("div", { class: "projs" });
    if (!vs.length) body.append(h("p", { class: "pnote", text: "Aucune version enregistrée pour l’instant. Une version est conservée automatiquement toutes les deux minutes de travail." }));
    for (const v of vs) {
      body.append(h("div", { class: "proj" }, h("span", { class: "pn" }, h("b", { text: new Date(v.at).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "medium" }) }), h("small", { text: v.label || "" })),
        h("button", { class: "tbtn s", type: "button", text: "Restaurer", onclick: async () => { if (await GL.confirm("Restaurer cette version ?", "Le document actuel sera remplacé. La version actuelle est conservée dans l’historique.", "Restaurer")) { GL.closeDialog(); await persist("Avant restauration"); await GL.store.addVersion(ctx.id, JSON.parse(JSON.stringify(ed.doc)), "Avant restauration"); await openDoc(v.doc, { id: ctx.id, templateId: ctx.templateId, assetSlug: ctx.assetSlug }); GL.toast("Version restaurée."); } } })));
    }
    await GL.dialog("Historique des versions", body, [["Fermer", "", ""]], { wide: true });
  };

  const downloadProject = async () => {
    try {
      ed.commit("Export");
      const { blob, name } = await GL.runExport(ed.doc, { format: "gratlab" });
      GL.download(blob, name);
    } catch (e) { GL.toast("Export impossible : " + e.message); }
  };

  const openFile = async (file) => {
    if (!file) return;
    if (file.size > 60 * 1024 * 1024) return GL.toast("Fichier trop volumineux (60 Mo maximum).");
    try {
      const doc = JSON.parse(await file.text());
      flush();
      await openDoc(doc);
      GL.toast("Projet ouvert.");
    } catch (e) { GL.toast(e instanceof SyntaxError ? "Ce fichier n’est pas un projet GratLab valide." : e.message); }
  };

  const fileDialog = async () => {
    const act = h("div", { class: "pstack" },
      h("button", { class: "tbtn wide", type: "button", text: "Nouveau document", onclick: () => { GL.closeDialog(); flush(); blankDialog(); } }),
      h("button", { class: "tbtn wide", type: "button", text: "Aperçu", onclick: () => { GL.closeDialog(); previewOpen(); } }),
      h("button", { class: "tbtn wide", type: "button", text: "Mes projets", onclick: () => { GL.closeDialog(); projectsDialog(); } }),
      h("button", { class: "tbtn wide", type: "button", text: "Historique des versions", onclick: () => { GL.closeDialog(); historyDialog(); } }),
      h("button", { class: "tbtn wide", type: "button", text: "Ouvrir un fichier .gratlab", onclick: () => { GL.closeDialog(); $("#projIn").click(); } }),
      h("button", { class: "tbtn wide", type: "button", text: "Télécharger le projet (.gratlab)", onclick: () => { GL.closeDialog(); downloadProject(); } }),
      h("button", { class: "tbtn wide", type: "button", text: "Enregistrer maintenant", onclick: () => { GL.closeDialog(); persist("Enregistrement manuel").then(() => GL.toast(ctx.storeOk ? "Projet enregistré dans ce navigateur." : "Enregistrement impossible.")); } }),
      h("p", { class: "pnote", text: "Vos projets sont enregistrés automatiquement dans ce navigateur, sans compte. Téléchargez le fichier .gratlab pour les conserver ailleurs." }));
    await GL.dialog("Fichier", act, [["Fermer", "", ""]]);
  };

  const exportDialog = async () => {
    ed.commit("Export");
    const doc = ed.doc;
    const multi = doc.pages.length > 1;
    const st = { format: "png", pages: "current", dpi: doc.dpi || 96, scale: 1, quality: 0.92, transparent: false, bleed: 0 };
    const body = h("div", { class: "exp" });
    const info = h("p", { class: "pnote" });
    const fmtSel = h("select", {}, [["png", "PNG — image sans perte"], ["jpg", "JPEG — image compressée"], ["svg", "SVG — vectoriel (textes en polices intégrées)"], ["pdf", "PDF — image (non vectoriel)"], ["gratlab", "Projet GratLab (.gratlab) — éditable"]].map(([v, l]) => h("option", { value: v, text: l })));
    const pagesSel = h("select", {}, h("option", { value: "current", text: "Page actuelle" }), multi ? h("option", { value: "all", text: "Toutes les pages (" + doc.pages.length + ")" }) : null);
    const scaleSel = h("select", {}, [[1, "Taille d’origine (×1)"], [2, "Double (×2)"], [3, "Triple (×3)"], [0.5, "Moitié (×0,5)"], ["dpi300", "Impression 300 dpi"]].map(([v, l]) => h("option", { value: v, text: l })));
    const q = h("input", { type: "range", min: 50, max: 100, value: 92 });
    const qv = h("span", { text: "92 %" });
    const tr = h("input", { type: "checkbox" });
    const bleedSel = h("select", {}, [[0, "Sans fond perdu"], [3, "3 mm"], [5, "5 mm"]].map(([v, l]) => h("option", { value: v, text: l })));
    const rows = {
      pages: h("label", { class: "nf" }, h("span", { text: "Pages" }), pagesSel),
      scale: h("label", { class: "nf" }, h("span", { text: "Résolution" }), scaleSel),
      quality: h("label", { class: "nf" }, h("span", { text: "Qualité" }), q, qv),
      transparent: h("label", { class: "chk" }, tr, h("span", { text: "Fond transparent" })),
      bleed: h("label", { class: "nf" }, h("span", { text: "Fond perdu (impression)" }), bleedSel)
    };
    const sc = () => (scaleSel.value === "dpi300" ? 300 / (doc.dpi || 96) : Number(scaleSel.value));
    const refresh = () => {
      st.format = fmtSel.value;
      const raster = ["png", "jpg", "pdf"].includes(st.format);
      rows.scale.hidden = !raster;
      rows.quality.hidden = !["jpg", "pdf"].includes(st.format);
      rows.transparent.hidden = !["png", "svg"].includes(st.format);
      rows.bleed.hidden = !raster;
      rows.pages.hidden = st.format === "gratlab";
      qv.textContent = q.value + " %";
      const bleedPx = Math.round((Number(bleedSel.value) / 25.4) * (doc.dpi || 96));
      const k = raster ? sc() : 1;
      const w = Math.round((doc.width + bleedPx * 2) * k), hh = Math.round((doc.height + bleedPx * 2) * k);
      const msg = { png: `Image ${w} × ${hh} px.`, jpg: `Image ${w} × ${hh} px.`, svg: `Texte, formes et images conservés comme éléments. ${doc.width} × ${doc.height} px.`, pdf: `PDF ${w} × ${hh} px contenant une image de la page : le texte n’est pas sélectionnable. Pour une impression nette, choisissez 300 dpi.`, gratlab: "Fichier de projet complet (calques, textes, images intégrées), réouvrable dans GratLab Studio." }[st.format];
      info.textContent = msg;
      info.className = "pnote" + (st.format === "pdf" ? " hl" : "");
    };
    [fmtSel, pagesSel, scaleSel, q, tr, bleedSel].forEach((e) => e.addEventListener("input", refresh));
    body.append(h("label", { class: "nf" }, h("span", { text: "Format" }), fmtSel), rows.pages, rows.scale, rows.quality, rows.transparent, rows.bleed, info, h("p", { class: "pnote", text: "Le fichier PSD d’origine reste téléchargeable depuis la fiche du modèle dans le catalogue. Studio n’exporte pas de PSD." }));
    refresh();
    const prog = h("p", { class: "pnote", role: "status" });
    body.append(prog);
    const r = await GL.dialog("Exporter", body, [["Annuler", "", ""], ["Exporter", "ok", "primary"]]);
    if (r !== "ok") return;
    try {
      GL.toast("Export en cours…");
      const opt = { format: fmtSel.value, pages: pagesSel.value, page: ed.page, scale: sc(), quality: Number(q.value) / 100, transparent: tr.checked, bleedMm: Number(bleedSel.value) };
      const { blob, name } = await GL.runExport(doc, opt, (n, t) => GL.toast(`Export de la page ${n + 1} sur ${t}…`));
      GL.download(blob, name);
      GL.toast("Export terminé : " + name);
    } catch (e) { GL.toast("Export impossible : " + e.message); }
  };

  const previewOpen = async () => {
    ed.commit("Aperçu");
    const box = $("#preview"), body = $("#pbody");
    body.replaceChildren(h("p", { class: "pnote", text: "Préparation de l’aperçu…" }));
    box.hidden = false;
    $("#pclose").focus();
    try {
      const nodes = [];
      for (let i = 0; i < ed.doc.pages.length; i++) {
        const cv = await GL.renderPage(ed.doc, i, { scale: Math.min(1, 1600 / ed.doc.width) });
        cv.setAttribute("aria-label", "Page " + (i + 1));
        nodes.push(cv);
      }
      body.replaceChildren(...nodes);
    } catch (e) { body.replaceChildren(h("p", { class: "perr", text: "Aperçu impossible : " + e.message })); }
  };
  const previewClose = () => { $("#preview").hidden = true; $("#pbody").replaceChildren(); };

  const isTyping = (e) => {
    const t = e.target;
    if (!t) return false;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return true;
    const a = ed.canvas && ed.canvas.getActiveObject();
    return !!(a && a.isEditing);
  };

  const bindKeys = () => {
    let space = false;
    window.addEventListener("keydown", (e) => {
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key;
      if ($("#dlg").open) return;
      if (!$("#preview").hidden) { if (k === "Escape") previewClose(); return; }
      if (mod && k.toLowerCase() === "s") { e.preventDefault(); persist("Enregistrement manuel").then(() => GL.toast(ctx.storeOk ? "Projet enregistré dans ce navigateur." : "Enregistrement impossible.")); return; }
      if (isTyping(e)) { if (k === "Escape") { const a = ed.canvas.getActiveObject(); if (a && a.isEditing) a.exitEditing(); } return; }
      if (mod && k.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? ed.redo() : ed.undo(); }
      else if (mod && k.toLowerCase() === "y") { e.preventDefault(); ed.redo(); }
      else if (mod && k.toLowerCase() === "d") { e.preventDefault(); ed.duplicateSel(); }
      else if (mod && e.altKey && e.code === "KeyC") { e.preventDefault(); GL.toast(ed.copyStyle() ? "Style copié." : "Rien à copier."); }
      else if (mod && e.altKey && e.code === "KeyV") { e.preventDefault(); ed.pasteStyle(); }
      else if (mod && k.toLowerCase() === "c") { ed.copy(); }
      else if (mod && k.toLowerCase() === "v") { e.preventDefault(); ed.paste(); }
      else if (mod && k.toLowerCase() === "g") { e.preventDefault(); e.shiftKey ? ed.ungroup() : ed.group(); }
      else if (mod && k.toLowerCase() === "a") { e.preventDefault(); const os = ed.canvas.getObjects().filter((o) => o.visible && !o.glLocked); if (os.length) { ed.canvas.discardActiveObject(); ed.canvas.setActiveObject(os.length > 1 ? new fabric.ActiveSelection(os, { canvas: ed.canvas }) : os[0]); ed.canvas.requestRenderAll(); } }
      else if (mod && (k === "+" || k === "=")) { e.preventDefault(); ed.zoomAt(ed.zoom * 1.2); }
      else if (mod && k === "-") { e.preventDefault(); ed.zoomAt(ed.zoom / 1.2); }
      else if (mod && k === "0") { e.preventDefault(); ed.fit(); }
      else if (k === "Delete" || k === "Backspace") { if (ed.sel().length) { e.preventDefault(); ed.deleteSel(); } }
      else if (k === "Escape") { ed.canvas.discardActiveObject(); ed.canvas.requestRenderAll(); document.body.classList.remove("props-open"); }
      else if (k === "[") ed.order("back");
      else if (k === "]") ed.order("front");
      else if (k.startsWith("Arrow") && ed.sel().length) { e.preventDefault(); const s = e.shiftKey ? 10 : 1; ed.nudge(k === "ArrowLeft" ? -s : k === "ArrowRight" ? s : 0, k === "ArrowUp" ? -s : k === "ArrowDown" ? s : 0); }
      else if (k === " " && !space) { space = true; ed.setSpace && ed.setSpace(true); e.preventDefault(); }
    });
    window.addEventListener("keyup", (e) => { if (e.key === " " && space) { space = false; ed.setSpace && ed.setSpace(false); } });
  };

  const hint = () => {
    const el = $("#hint");
    const coarse = matchMedia("(pointer:coarse)").matches;
    el.textContent = coarse ? "Touchez un élément pour le modifier. Pincez pour zoomer, deux doigts pour déplacer." : "Cliquez un élément pour le modifier. Ctrl + molette pour zoomer, Espace + glisser pour déplacer.";
    setTimeout(() => el.classList.add("off"), 7000);
  };

  const fail = (msg) => {
    const w = $("#canvasWrap");
    w.replaceChildren(h("div", { class: "fatal", role: "alert" }, h("h2", { text: "Impossible d’ouvrir ce document" }), h("p", { text: msg }), h("div", { class: "frow" }, h("a", { class: "tbtn", href: "/explorer", text: "Retour au catalogue" }), h("button", { class: "tbtn primary", type: "button", text: "Nouveau document", onclick: () => location.assign("/studio/new") }))));
  };

  const boot = async () => {
    ed.init($("#c"), $("#canvasWrap"));
    bindKeys();
    hint();
    $("#fileBtn").addEventListener("click", fileDialog);
    $("#exportBtn").addEventListener("click", exportDialog);
    $("#previewBtn").addEventListener("click", previewOpen);
    $("#pclose").addEventListener("click", previewClose);
    $("#projIn").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; openFile(f); });
    $("#docName").addEventListener("input", (e) => { ed.doc.name = e.target.value.trim().slice(0, 80) || "Document sans titre"; document.title = ed.doc.name + " — GratLab Studio"; schedule(); });
    ed.on("change", () => { schedule(); $("#undoBtn").disabled = ed.hi <= 0; $("#redoBtn").disabled = ed.hi >= ed.hist.length - 1; });
    ed.on("page", () => { $("#undoBtn").disabled = ed.hi <= 0; $("#redoBtn").disabled = ed.hi >= ed.hist.length - 1; });
    document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", (e) => { if (ctx.dirty && !ctx.storeOk) { e.preventDefault(); e.returnValue = ""; } });
    window.addEventListener("error", (e) => { if (e && e.message && !/ResizeObserver/.test(e.message)) console.error(e.message); });

    const seg = location.pathname.replace(/^\/studio\/?/, "").split("/")[0] || "new";
    try {
      if (!window.fabric) throw new Error("Le moteur d’édition n’a pas pu être chargé. Rechargez la page.");
      if (/^\d+$/.test(seg)) await openTemplate(seg);
      else if (/^p-[a-z0-9]+$/i.test(seg)) {
        const p = await GL.store.get(seg).catch(() => null);
        if (!p) return fail("Ce projet n’existe pas dans ce navigateur. Il a peut-être été créé sur un autre appareil ou supprimé. Ouvrez un fichier .gratlab ou démarrez un nouveau document.");
        await openDoc(p.doc, { id: p.id, templateId: p.templateId, assetSlug: p.assetSlug });
      } else if (seg === "new") {
        const m = /^(\d{2,4})x(\d{2,4})$/.exec(new URLSearchParams(location.search).get("f") || "");
        const qs = new URLSearchParams(location.search);
        const pid = qs.get("photo");
        if (pid && /^(ov-[0-9a-f-]{36}|wm-\d{1,12})$/i.test(pid)) {
          const r = /^(\d{2,5})x(\d{2,5})$/.exec(qs.get("r") || "");
          const k = r ? +r[1] / +r[2] : 1;
          const [W, H] = k > 1.25 ? [1920, 1080] : k < 0.8 ? [1080, 1350] : [1080, 1080];
          const doc = GL.newDoc("Photo", W, H);
          try {
            const url = await GL.fetchPhoto(pid);
            doc.pages[0].objects.push({ id: GL.uid(), type: "image", src: url, x: 0, y: 0, width: W, height: H, name: "Photo", crop: { zoom: 1, fx: 0.5, fy: 0.5 } });
          } catch (e) { GL.pendingToast = e.message || "Photo indisponible."; }
          await openDoc(doc);
          if (GL.pendingToast) { GL.toast(GL.pendingToast); GL.pendingToast = null; }
        } else if (m) { const w = +m[1], hh = +m[2]; await openDoc(GL.newDoc("Document sans titre", w, hh)); }
        else if (!(await blankDialog())) await openDoc(GL.newDoc("Document sans titre", 1080, 1080));
      } else return fail("Adresse de document inconnue.");
    } catch (e) {
      console.error(e);
      fail(/HTTP 404/.test(e.message) ? "Ce modèle n’est pas disponible dans GratLab Studio." : e.message || "Erreur inattendue.");
    } finally {
      if (ed.doc) GL.initUI();
    }
  };

  window.addEventListener("DOMContentLoaded", boot);
  GL.ctx = ctx;
})();
