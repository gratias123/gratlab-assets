"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => c != null && n.append(c));
    return n;
  };
  const fmtSize = (b) => b > 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(b / 1024)) + " Ko";
  const fmtDate = (d) => { try { return new Date(d).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }); } catch { return d; } };
  let token = "", cfg = null;
  try { token = sessionStorage.getItem("ga-admin") || ""; } catch {}
  const toastEl = $("toast");
  let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("show"), 2600); };
  async function api(url, opt = {}) {
    const r = await fetch(url, { ...opt, headers: { "content-type": "application/json", "x-admin-token": token, ...(opt.headers || {}) } });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) {
      if (!$("app").hidden) { logout(true); throw new Error("Session expirée"); }
      throw new Error("Accès refusé");
    }
    if (!r.ok) throw new Error(d.error || "Erreur " + r.status);
    return d;
  }
  function logout(silent) {
    token = "";
    try { sessionStorage.removeItem("ga-admin"); } catch {}
    $("app").hidden = true;
    $("login").hidden = false;
    $("token").value = "";
    if (!silent) toast("Déconnecté");
  }
  $("logout").addEventListener("click", () => logout());

  async function enter() {
    cfg = await api("/api/admin/login", { method: "POST", body: "{}" });
    $("login").hidden = true;
    $("app").hidden = false;
    for (const sel of [$("fcat")]) cfg.categories.forEach((c) => sel.append(el("option", { value: c, text: c })));
    for (const sel of [$("uCat"), $("eCat")]) sel.replaceChildren(...cfg.categories.map((c) => el("option", { value: c, text: c })));
    const n = $("uNotice");
    n.hidden = cfg.uploadEnabled;
    n.textContent = "L’envoi de fichiers depuis cette page est désactivé : la clé de service de stockage n’est pas configurée sur le serveur. Vous pouvez en revanche modifier, publier, dépublier et supprimer les ressources existantes.";
    $("uSubmit").disabled = !cfg.uploadEnabled;
    show("dash");
  }
  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const m = $("loginMsg");
    m.className = "msg";
    m.textContent = "Vérification…";
    token = $("token").value.trim();
    try {
      await enter();
      try { sessionStorage.setItem("ga-admin", token); } catch {}
      m.textContent = "";
    } catch (err) {
      token = "";
      m.className = "msg err";
      m.textContent = err.message === "Accès refusé" ? "Jeton incorrect." : err.message;
    }
  });

  /* ----- Onglets ----- */
  const tabs = ["dash", "items", "cats", "add"];
  function show(t) {
    tabs.forEach((x) => { $("tab-" + x).hidden = x !== t; });
    document.querySelectorAll("#tabs button").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === t));
    if (t === "dash") dash();
    if (t === "items") loadItems(true);
    if (t === "cats") cats();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); b && show(b.dataset.tab); });

  /* ----- Tableau de bord ----- */
  const tile = (v, l) => el("div", { class: "tile" }, el("b", { text: v }), el("span", { text: l }));
  const table = (cols, rows) => el("table", {}, el("thead", {}, el("tr", {}, cols.map(([t, n]) => el("th", { class: n ? "n" : "", text: t })))), el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => el("td", { class: cols[i][1] ? "n" : "", text: c }))))));
  async function dash() {
    const root = $("tab-dash");
    try {
      const s = await api("/api/admin/stats");
      root.replaceChildren(
        el("div", { class: "tiles" }, tile(s.total, "ressources"), tile(s.published, "publiées"), tile(s.drafts, "non publiées"), tile(s.downloads, "téléchargements"), tile(s.likes, "favoris cumulés"), tile(fmtSize(s.bytes), "poids des fichiers")),
        el("div", { class: "cols" },
          el("div", { class: "card2" }, el("h3", { text: "Par catégorie" }), table([["Catégorie"], ["Fichiers", 1], ["Téléch.", 1]], s.byCategory.map((c) => [c.name, c.count, c.downloads]))),
          el("div", { class: "card2" }, el("h3", { text: "Par format" }), table([["Format"], ["Fichiers", 1]], s.byFormat.map((f) => [f.name.toUpperCase(), f.count]))),
          el("div", { class: "card2" }, el("h3", { text: "Les plus téléchargés" }), s.top.some((t) => t.downloads > 0) ? table([["Titre"], ["Téléch.", 1]], s.top.filter((t) => t.downloads > 0).map((t) => [t.title, t.downloads])) : el("p", { class: "muted", text: "Aucun téléchargement enregistré pour l’instant." }))
        )
      );
    } catch (e) { root.replaceChildren(el("p", { class: "msg err", text: e.message })); }
  }

  /* ----- Catégories ----- */
  async function cats() {
    const root = $("tab-cats");
    try {
      const s = await api("/api/admin/stats");
      const m = new Map(s.byCategory.map((c) => [c.name, c]));
      root.replaceChildren(el("div", { class: "card2" }, el("h3", { text: "Catégories du catalogue" }),
        table([["Catégorie"], ["Ressources", 1], ["Téléchargements", 1], ["Page publique"]], cfg.categories.map((c) => [c, (m.get(c) || {}).count || 0, (m.get(c) || {}).downloads || 0, "/c/" + c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")])),
        el("p", { class: "muted", text: "Pour déplacer une ressource dans une autre catégorie, ouvrez-la depuis l’onglet Ressources et changez sa catégorie. Les catégories sont fixes pour garder des adresses stables." })));
    } catch (e) { root.replaceChildren(el("p", { class: "msg err", text: e.message })); }
  }

  /* ----- Ressources ----- */
  const L = { page: 1, hasMore: false, seq: 0 };
  async function loadItems(replace) {
    const seq = ++L.seq;
    const page = replace ? 1 : L.page + 1;
    const p = new URLSearchParams({ page });
    if ($("fq").value.trim()) p.set("q", $("fq").value.trim());
    if ($("fcat").value) p.set("category", $("fcat").value);
    if ($("fst").value !== "all") p.set("status", $("fst").value);
    try {
      const d = await api("/api/admin/assets?" + p);
      if (seq !== L.seq) return;
      L.page = page; L.hasMore = d.hasMore;
      const rows = $("rows");
      if (replace) rows.replaceChildren();
      d.items.forEach((a) => rows.append(row(a)));
      $("moreItems").hidden = !d.hasMore;
      $("itemsLine").textContent = d.total ? `${d.total} ressource${d.total > 1 ? "s" : ""}` : "Aucune ressource ne correspond à ces filtres.";
    } catch (e) { $("itemsLine").textContent = e.message; }
  }
  const badge = (a) => el("span", { class: "badge " + (a.published ? "on" : "off"), text: a.published ? "Publiée" : "Non publiée" });
  function row(a) {
    const li = el("li", { class: "row", "data-id": a.id });
    const fill = (a) => {
      li.replaceChildren(
        el("img", { src: a.thumb, alt: "", loading: "lazy" }),
        el("div", {}, el("h3", { text: a.title }, badge(a)), el("p", { text: `${a.category} · ${a.format.toUpperCase()} · ${a.width}×${a.height} · ${fmtSize(a.size)} · ${a.downloads} téléch.` })),
        el("div", { class: "acts" },
          el("button", { class: "btn small", type: "button", text: "Modifier", onclick: () => edit(a, fill) }),
          el("button", { class: "btn small", type: "button", text: a.published ? "Dépublier" : "Publier", onclick: async () => {
            try { const r = await api("/api/admin/assets/" + a.id, { method: "PATCH", body: JSON.stringify({ published: !a.published }) }); Object.assign(a, r.item); fill(a); toast(a.published ? "Publiée" : "Dépubliée"); } catch (e) { toast(e.message); }
          } }),
          a.published ? el("a", { class: "btn small", href: "/a/" + a.slug, target: "_blank", rel: "noopener", text: "Voir" }) : null,
          el("button", { class: "btn small danger", type: "button", text: "Supprimer", onclick: async () => {
            if (!confirm(`Supprimer définitivement « ${a.title} » ? Cette action est irréversible.`)) return;
            try { await api("/api/admin/assets/" + a.id, { method: "DELETE" }); li.remove(); toast("Ressource supprimée"); } catch (e) { toast(e.message); }
          } })
        )
      );
    };
    fill(a);
    return li;
  }
  let ft;
  $("fq").addEventListener("input", () => { clearTimeout(ft); ft = setTimeout(() => loadItems(true), 250); });
  $("fcat").addEventListener("change", () => loadItems(true));
  $("fst").addEventListener("change", () => loadItems(true));
  $("moreItems").addEventListener("click", () => loadItems(false));

  /* ----- Édition ----- */
  const dlg = $("editDlg");
  let cur = null, curFill = null;
  function edit(a, fill) {
    cur = a; curFill = fill;
    $("ePrev").src = a.thumb;
    $("eTitle").value = a.title;
    $("eCat").value = a.category;
    $("eDesc").value = a.description || "";
    $("eTags").value = (a.tags || []).join(", ");
    $("ePub").checked = a.published;
    $("eMsg").textContent = "";
    $("eTech").replaceChildren(...[["Format", a.format.toUpperCase()], ["Dimensions", `${a.width} × ${a.height} px`], ["Poids", fmtSize(a.size)], ["Téléchargements", a.downloads], ["Favoris", a.likes], ["Ajoutée", fmtDate(a.created_at)], ["Modifiée", fmtDate(a.updated_at)], ["Fichier", a.file_path]].flatMap(([k, v]) => [el("dt", { text: k }), el("dd", { text: String(v) })]));
    dlg.showModal();
  }
  $("eCancel").addEventListener("click", () => dlg.close());
  $("eForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const b = $("eSave"); b.disabled = true;
    try {
      const r = await api("/api/admin/assets/" + cur.id, { method: "PATCH", body: JSON.stringify({ title: $("eTitle").value, category: $("eCat").value, description: $("eDesc").value, tags: $("eTags").value.split(","), published: $("ePub").checked }) });
      Object.assign(cur, r.item);
      curFill(cur);
      dlg.close();
      toast("Modifications enregistrées");
    } catch (err) { $("eMsg").className = "msg err"; $("eMsg").textContent = err.message; } finally { b.disabled = false; }
  });

  /* ----- Ajout (envoi par URL signée, nécessite la clé de service côté serveur) ----- */
  $("uFile").addEventListener("change", (e) => { const f = e.target.files[0]; $("uPreviewRow").hidden = !(f && /\.psd$/i.test(f.name)); });
  const loadImg = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image illisible : " + file.name)); };
    img.src = url;
  });
  const toBlob = (c, t, q) => new Promise((r) => c.toBlob(r, t, q));
  async function prepare(file) {
    const { img, url } = await loadImg(file);
    const w = img.naturalWidth || 800, h = img.naturalHeight || 800;
    const tw = Math.min(640, w), th = Math.max(1, Math.round(h * tw / w));
    const c = document.createElement("canvas"); c.width = tw; c.height = th; c.getContext("2d").drawImage(img, 0, 0, tw, th);
    const s = document.createElement("canvas"); s.width = s.height = 8;
    const sx = s.getContext("2d", { willReadFrequently: true }); sx.drawImage(img, 0, 0, 8, 8);
    const px = sx.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; }
    const n = px.length / 4, hex = (v) => Math.round(v / n).toString(16).padStart(2, "0");
    const blob = await toBlob(c, "image/webp", 0.78);
    URL.revokeObjectURL(url);
    if (!blob) throw new Error("Impossible de créer la miniature");
    return { w, h, color: "#" + hex(r) + hex(g) + hex(b), thumb: blob };
  }
  async function psdSize(file) {
    const v = new DataView(await file.slice(0, 26).arrayBuffer());
    if (v.getUint32(0) !== 943870035) throw new Error("Fichier PSD invalide");
    return { h: v.getUint32(14), w: v.getUint32(18) };
  }
  async function putSigned(url, blob, fail) {
    const body = new FormData(); body.append("cacheControl", "31536000"); body.append("", blob);
    const r = await fetch(url, { method: "PUT", body, headers: { "x-upsert": "false" } });
    if (!r.ok) throw new Error(fail + " (" + r.status + ")");
  }
  $("uForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("uMsg"), btn = $("uSubmit"), fd = new FormData(e.target);
    const file = fd.get("file"), prev = fd.get("preview");
    const say = (t, err) => { msg.className = "msg" + (err ? " err" : ""); msg.textContent = t; };
    btn.disabled = true;
    try {
      const ext = (file.name.split(".").pop() || "").toLowerCase().replace("jpeg", "jpg");
      const isPsd = ext === "psd";
      if (isPsd && !(prev && prev.size)) throw new Error("Un PSD nécessite une image d’aperçu");
      say("Préparation de l’aperçu…");
      const info = await prepare(isPsd ? prev : file);
      if (isPsd) { const d = await psdSize(file); info.w = d.w; info.h = d.h; }
      say("Autorisation d’envoi…");
      const urls = await api("/api/admin/upload-urls", { method: "POST", body: JSON.stringify({ format: ext }) });
      if (file.size > urls.maxMb * 1048576) throw new Error(`Fichier trop lourd (max ${urls.maxMb} Mo)`);
      say("Envoi du fichier…");
      await putSigned(urls.file.url, file, "Échec de l’envoi du fichier");
      await putSigned(urls.thumb.url, info.thumb, "Échec de l’envoi de la miniature");
      say("Enregistrement…");
      await api("/api/admin/assets", { method: "POST", body: JSON.stringify({ title: fd.get("title"), description: fd.get("description"), category: fd.get("category"), tags: String(fd.get("tags") || "").split(","), format: urls.format, filePath: urls.file.path, thumbPath: urls.thumb.path, width: info.w, height: info.h, size: file.size, color: info.color, published: fd.get("published") === "on" }) });
      e.target.reset(); $("uPreviewRow").hidden = true; say("Ressource enregistrée.");
      msg.className = "msg ok";
      toast("Ressource ajoutée");
    } catch (err) { say(err.message, true); } finally { btn.disabled = !cfg.uploadEnabled; }
  });

  if (token) enter().catch(() => logout(true));
})();
