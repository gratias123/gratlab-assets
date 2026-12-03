"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const boot = (() => {
    try {
      return JSON.parse($("boot").textContent);
    } catch {
      return { kind: "home", meta: { categories: [] } };
    }
  })();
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
  const slugOf = (a) => a.slug || String(a.id);
  const toastEl = $("toast");
  let tt;
  const toast = (m) => {
    toastEl.textContent = m;
    toastEl.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => toastEl.classList.remove("show"), 2400);
  };
  async function api(url, opt) {
    const r = await fetch(url, opt);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Erreur " + r.status);
    return d;
  }
  const favs = (() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("ga-favs") || "[]"));
    } catch {
      return /* @__PURE__ */ new Set();
    }
  })();
  const saveFavs = () => {
    try {
      localStorage.setItem("ga-favs", JSON.stringify([...favs]));
    } catch {
    }
  };
  const updateFavCount = () => {
    const c = $("favCount");
    c.textContent = favs.size;
    c.hidden = !favs.size;
  };
  async function toggleFav(a, btn) {
    const on = !favs.has(a.id);
    on ? favs.add(a.id) : favs.delete(a.id);
    saveFavs();
    updateFavCount();
    if (btn) btn.setAttribute("aria-pressed", on);
    api(`/api/assets/${a.id}/like`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ undo: !on }) }).catch(() => {
    });
    toast(on ? "Ajout\xE9 aux favoris" : "Retir\xE9 des favoris");
    if (state.fav && !on) refresh();
  }
  const state = { q: "", format: "", sort: "recent", fav: false, page: 1, total: boot.total || 0, hasMore: !!boot.hasMore, busy: false, seq: 0 };
  const grid = () => $("grid");
  const cardEl = (a) => el(
    "li",
    { class: "card", "data-id": a.id, style: `--tint:${a.color || "#e4e8e2"}` },
    el(
      "a",
      { href: "/a/" + slugOf(a), class: "card-link", "data-id": a.id },
      el(
        "span",
        { class: "card-img", style: `aspect-ratio:${a.width || 4}/${a.height || 5}` },
        el("img", { src: a.thumb, alt: `${a.title} \u2014 ${a.format.toUpperCase()}`, width: a.width || 640, height: a.height || 800, loading: "lazy", decoding: "async" })
      ),
      el("span", { class: "card-meta" }, el("span", { class: "card-title", text: a.title }), el("span", { class: `fmt fmt-${a.format}`, text: a.format.toUpperCase() }))
    )
  );
  function query(page) {
    const p = new URLSearchParams();
    if (boot.category) p.set("category", boot.category);
    if (state.q) p.set("q", state.q);
    if (state.format) p.set("format", state.format);
    if (state.sort !== "recent") p.set("sort", state.sort);
    if (state.fav) p.set("ids", [...favs].join(",") || "0");
    p.set("page", page);
    return "/api/assets?" + p;
  }
  const filtered = () => Boolean(state.q || state.format || state.sort !== "recent" || state.fav);
  function paint(items, replace) {
    const g = grid();
    if (!g) return;
    const apply = () => {
      if (replace) g.replaceChildren();
      items.forEach((a) => g.append(cardEl(a)));
    };
    apply();
  }
  async function load(replace) {
    if (state.busy && !replace) return;
    const seq = ++state.seq;
    state.busy = true;
    const page = replace ? 1 : state.page + 1;
    const g = grid();
    g && g.classList.add("swap");
    try {
      const d = await api(query(page));
      if (seq !== state.seq) return;
      state.page = page;
      state.total = d.total;
      state.hasMore = d.hasMore;
      paint(d.items, replace);
      $("empty").hidden = d.total > 0;
      $("resultLine").textContent = d.total && state.fav ? "Vos favoris" : "";
      $("moreBtn").hidden = !d.hasMore;
    } catch (e) {
      toast(e.message);
    } finally {
      if (seq === state.seq) {
        state.busy = false;
        g && g.classList.remove("swap");
      }
    }
  }
  const refresh = () => load(true);
  const dlg = $("detail");
  let returnUrl = null;
  const parseLayers = (d) => ((d || "").match(/calques? : ([^.]+)\./) || [])[1];
  async function openDetail(id, push = true) {
    let a;
    try {
      a = await api("/api/assets/" + id);
    } catch (e) {
      return toast(e.message);
    }
    $("dTitle").textContent = a.title;
    $("dCat").textContent = a.category;
    $("dDesc").textContent = a.description;
    $("dMedia").style.setProperty("--tint", a.color || "#e4e8e2");
    $("dMedia").replaceChildren(el("img", { src: a.preview, alt: a.title, width: a.width, height: a.height }));
    $("dMeta").replaceChildren(...[["Format", a.format.toUpperCase()], ["Dimensions", `${a.width}\xD7${a.height} px`], ["Poids", fmtSize(a.size)], ["T\xE9l\xE9chargements", a.downloads]].map(([k, v]) => el("div", {}, el("dt", { text: k }), el("dd", { text: v }))));
    $("dTags").replaceChildren(...a.tags.map((t) => el("span", { text: t })));
    const old = $("dExtra");
    old && old.remove();
    const layers = parseLayers(a.description);
    const extra = el(
      "div",
      { id: "dExtra" },
      layers ? [el("h3", { class: "sub", text: "Calques" }), el("ul", { class: "layers" }, ...layers.split(", ").map((l) => el("li", { text: l })))] : null,
      a.color ? el("button", { class: "swatch", type: "button", title: "Copier la couleur", onclick: () => {
        navigator.clipboard && navigator.clipboard.writeText(a.color).then(() => toast("Couleur copi\xE9e : " + a.color));
      } }, el("i", { style: `background:${a.color}` }), "Couleur dominante " + a.color) : null
    );
    $("dMeta").after(extra);
    const dl = $("dDownload");
    dl.href = `/api/assets/${a.id}/download`;
    $("dDlLabel").textContent = `T\xE9l\xE9charger en ${a.format.toUpperCase()}`;
    dl.onclick = () => setTimeout(() => toast("T\xE9l\xE9chargement lanc\xE9"), 200);
    const like = $("dLike");
    like.setAttribute("aria-pressed", favs.has(a.id));
    like.onclick = () => toggleFav(a, like);
    $("dShare").onclick = () => {
      const u = location.origin + "/a/" + slugOf(a);
      navigator.share ? navigator.share({ title: a.title, url: u }).catch(() => {
      }) : navigator.clipboard.writeText(u).then(() => toast("Lien copi\xE9"));
    };
    const del = $("dDelete"), tok = sessionStorage.getItem("adminToken");
    del.hidden = !(boot.meta.uploadEnabled && tok);
    del.onclick = async () => {
      if (!confirm("Supprimer d\xE9finitivement \xAB " + a.title + " \xBB ?")) return;
      try {
        await api("/api/assets/" + a.id, { method: "DELETE", headers: { "x-admin-token": tok } });
        closeDetail();
        toast("Supprim\xE9");
        refresh();
      } catch (e) {
        toast(e.message);
      }
    };
    const sim = $("dSimilar");
    $("dSimilarWrap").hidden = !(a.similar && a.similar.length);
    sim.replaceChildren(...(a.similar || []).slice(0, 4).map((s) => el("button", { type: "button", style: `--tint:${s.color}`, "aria-label": s.title, onclick: () => openDetail(s.id, false) }, el("img", { src: s.thumb, alt: s.title, loading: "lazy" }))));
    if (push) {
      returnUrl = location.pathname + location.search;
      history.pushState({ detail: a.id }, "", "/a/" + slugOf(a));
    }
    document.title = `${a.title} \u2014 GratLab Assets`;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  function closeDetail() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener("close", () => {
    if (returnUrl !== null && /^\/a\//.test(location.pathname)) history.replaceState({}, "", returnUrl);
    returnUrl = null;
    document.title = baseTitle;
  });
  $("dClose").addEventListener("click", closeDetail);
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) closeDetail();
  });
  const baseTitle = document.title;
  window.addEventListener("popstate", () => {
    if (dlg.open && !/^\/a\//.test(location.pathname)) {
      returnUrl = null;
      dlg.close();
    }
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a.card-link");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const id = Number(a.dataset.id);
    openDetail(id);
  });
  const sf = $("searchForm");
  sf.addEventListener("submit", (e) => {
    if (boot.kind === "home" && grid()) {
      e.preventDefault();
      state.q = $("q").value.trim();
      state.fav = false;
      $("favBtn").setAttribute("aria-pressed", false);
      history.replaceState({}, "", state.q ? "/?q=" + encodeURIComponent(state.q) : "/");
      refresh();
      $("catalogue") && $("catalogue").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  const catEl = document.getElementById("catalogue");
  $("format") && $("format").addEventListener("change", (e) => {
    state.format = e.target.value;
    refresh();
  });
  $("sort") && $("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    refresh();
  });
  $("moreBtn") && $("moreBtn").addEventListener("click", () => load(false));
  $("resetBtn") && $("resetBtn").addEventListener("click", () => {
    Object.assign(state, { q: "", format: "", sort: "recent", fav: false });
    $("q").value = "";
    $("format").value = "";
    $("sort").value = "";
    $("sort").value = "recent";
    $("favBtn").setAttribute("aria-pressed", false);
    history.replaceState({}, "", location.pathname);
    refresh();
  });
  $("favBtn").addEventListener("click", () => {
    if (!grid()) {
      location.href = "/";
      return;
    }
    state.fav = !state.fav;
    $("favBtn").setAttribute("aria-pressed", state.fav);
    refresh();
    catEl && catEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      $("q").focus();
    }
  });
  window.addEventListener("scroll", () => $("top").classList.toggle("scrolled", scrollY > 8), { passive: true });
  const ud = $("uploadDlg");
  $("uploadBtn").addEventListener("click", () => {
    $("uToken").value = sessionStorage.getItem("adminToken") || "";
    $("uMsg").textContent = "";
    ud.showModal();
  });
  $("uClose").addEventListener("click", () => ud.close());
  ud.addEventListener("click", (e) => {
    if (e.target === ud) ud.close();
  });
  $("uFile").addEventListener("change", (e) => {
    const f = e.target.files[0];
    $("uPreviewRow").hidden = !(f && /\.psd$/i.test(f.name));
  });
  const loadImg = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image illisible : " + file.name));
    };
    img.src = url;
  });
  const toBlob = (canvas, type, q) => new Promise((r) => canvas.toBlob(r, type, q));
  async function prepare(imageFile) {
    const { img, url } = await loadImg(imageFile);
    const w = img.naturalWidth || 800, h = img.naturalHeight || 800;
    const tw = Math.min(640, w), th = Math.max(1, Math.round(h * tw / w));
    const c = document.createElement("canvas");
    c.width = tw;
    c.height = th;
    c.getContext("2d").drawImage(img, 0, 0, tw, th);
    const s = document.createElement("canvas");
    s.width = s.height = 8;
    const sx = s.getContext("2d", { willReadFrequently: true });
    sx.drawImage(img, 0, 0, 8, 8);
    const px = sx.getImageData(0, 0, 8, 8).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < px.length; i += 4) {
      r += px[i];
      g += px[i + 1];
      b += px[i + 2];
    }
    const n = px.length / 4, hex = (v) => Math.round(v / n).toString(16).padStart(2, "0");
    const blob = await toBlob(c, "image/webp", 0.78);
    URL.revokeObjectURL(url);
    if (!blob) throw new Error("Impossible de cr\xE9er la miniature");
    return { w, h, color: "#" + hex(r) + hex(g) + hex(b), thumb: blob };
  }
  async function psdSize(file) {
    const v = new DataView(await file.slice(0, 26).arrayBuffer());
    if (v.getUint32(0) !== 943870035) throw new Error("Fichier PSD invalide");
    return { h: v.getUint32(14), w: v.getUint32(18) };
  }
  async function putSigned(url, blob, type, onFail) {
    const body = new FormData();
    body.append("cacheControl", "31536000");
    body.append("", blob);
    const r = await fetch(url, { method: "PUT", body, headers: { "x-upsert": "false" } });
    if (!r.ok) throw new Error(onFail + " (" + r.status + ")");
  }
  $("uForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("uMsg"), btn = $("uSubmit");
    const fd = new FormData(e.target);
    const token = fd.get("token"), file = fd.get("file"), prev = fd.get("preview");
    const hasPrev = prev && prev.size;
    const say = (t, err) => {
      msg.className = "u-msg" + (err ? " err" : "");
      msg.textContent = t;
    };
    btn.disabled = true;
    try {
      const ext = (file.name.split(".").pop() || "").toLowerCase().replace("jpeg", "jpg");
      const isPsd = ext === "psd";
      if (isPsd && !hasPrev) throw new Error("Un PSD n\xE9cessite une image d\u2019aper\xE7u (PNG/JPG)");
      say("Pr\xE9paration de l\u2019aper\xE7u\u2026");
      const info = await prepare(isPsd ? prev : file);
      if (isPsd) {
        const d = await psdSize(file);
        info.w = d.w;
        info.h = d.h;
      }
      say("Autorisation d\u2019envoi\u2026");
      const auth = { "content-type": "application/json", "x-admin-token": token };
      const urls = await api("/api/admin/upload-urls", { method: "POST", headers: auth, body: JSON.stringify({ format: ext }) });
      if (file.size > urls.maxMb * 1048576) throw new Error(`Fichier trop lourd (max ${urls.maxMb} Mo)`);
      say("Envoi du fichier\u2026");
      await putSigned(urls.file.url, file, file.type, "\xC9chec de l\u2019envoi du fichier");
      await putSigned(urls.thumb.url, info.thumb, "image/webp", "\xC9chec de l\u2019envoi de la miniature");
      say("Enregistrement\u2026");
      await api("/api/admin/assets", {
        method: "POST",
        headers: auth,
        body: JSON.stringify({
          title: fd.get("title"),
          description: fd.get("description"),
          category: fd.get("category"),
          tags: String(fd.get("tags") || "").split(","),
          format: urls.format,
          filePath: urls.file.path,
          thumbPath: urls.thumb.path,
          width: info.w,
          height: info.h,
          size: file.size,
          color: info.color
        })
      });
      sessionStorage.setItem("adminToken", token);
      e.target.reset();
      $("uPreviewRow").hidden = true;
      say("");
      ud.close();
      toast("Asset publi\xE9");
      refresh();
    } catch (err) {
      say(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });
  (function init() {
    updateFavCount();
    $("uploadBtn").hidden = !boot.meta.uploadEnabled;
    const sel = $("uCat");
    sel && sel.replaceChildren(...boot.meta.categories.map((c) => el("option", { value: c.name, text: c.name })));
    const p = new URLSearchParams(location.search);
    if (grid() && boot.kind !== "asset" && boot.kind !== "missing") {
      state.q = p.get("q") || "";
      state.format = p.get("format") || "";
      if (["popular", "liked"].includes(p.get("sort"))) state.sort = p.get("sort");
      $("q").value = state.q;
      $("format").value = state.format;
      $("sort").value = state.sort;
      if (state.q || state.format || state.sort !== "recent") {
        refresh();
        if (state.q && catEl) setTimeout(() => catEl.scrollIntoView({ block: "start" }), 60);
      }
    }
    const row = document.querySelector(".actions-row");
    if (row && boot.assetId) {
      const like = el("button", { class: "btn icon", type: "button", "aria-label": "Ajouter aux favoris", "aria-pressed": favs.has(boot.assetId) });
      like.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6.5 5.3 5.3 0 0 1 21.3 12C19 16.4 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
      like.onclick = () => toggleFav({ id: boot.assetId }, like);
      const share = el("button", { class: "btn", type: "button", onclick: () => navigator.clipboard.writeText(location.href).then(() => toast("Lien copi\xE9")) }, "Copier le lien");
      row.append(like, share);
    }
  })();
})();
