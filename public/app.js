"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const boot = (() => {
    try {
      return JSON.parse($("boot").textContent);
    } catch {
      return { kind: "home" };
    }
  })();
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const toastEl = $("toast");
  let tt;
  const toast = (m) => {
    toastEl.textContent = m;
    toastEl.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => toastEl.classList.remove("show"), 2600);
  };
  async function api(url, opt) {
    const r = await fetch(url, opt);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Erreur " + r.status);
    return d;
  }

  /* ---------- Favoris (localStorage "ga-favs") ---------- */
  const favs = (() => {
    try {
      const v = JSON.parse(localStorage.getItem("ga-favs") || "[]");
      return new Set(Array.isArray(v) ? v.map(Number).filter(Number.isSafeInteger) : []);
    } catch {
      return new Set();
    }
  })();
  const saveFavs = () => {
    try {
      localStorage.setItem("ga-favs", JSON.stringify([...favs]));
    } catch {
    }
  };
  const paintFav = (b) => {
    const on = favs.has(Number(b.dataset.fav));
    b.setAttribute("aria-pressed", on);
    if (b.dataset.label) {
      const t = b.querySelector(".fav-txt");
      if (t) t.textContent = on ? "Dans mes favoris" : "Ajouter aux favoris";
    } else {
      const title = (b.getAttribute("aria-label") || "").replace(/^(Ajouter|Retirer) /, "").replace(/ (aux|des) favoris$/, "");
      b.setAttribute("aria-label", (on ? "Retirer " : "Ajouter ") + title + (on ? " des favoris" : " aux favoris"));
    }
  };
  const hydrateFavs = (root = document) => root.querySelectorAll("[data-fav]").forEach(paintFav);
  const updateFavCount = () => {
    const c = $("favCount");
    if (!c) return;
    c.textContent = favs.size;
    c.hidden = !favs.size;
  };
  function toggleFav(id) {
    const on = !favs.has(id);
    on ? favs.add(id) : favs.delete(id);
    saveFavs();
    updateFavCount();
    document.querySelectorAll(`[data-fav="${id}"]`).forEach(paintFav);
    api(`/api/assets/${id}/like`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ undo: !on }) }).catch(() => {
    });
    toast(on ? "Ajouté aux favoris" : "Retiré des favoris");
    if (boot.kind === "favorites" && !on) {
      const li = document.querySelector(`#grid .card[data-id="${id}"]`);
      li && li.remove();
      favView();
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    e.preventDefault();
    toggleFav(Number(b.dataset.fav));
  });
  window.addEventListener("storage", (e) => {
    if (e.key !== "ga-favs") return;
    try {
      favs.clear();
      JSON.parse(e.newValue || "[]").forEach((v) => favs.add(Number(v)));
    } catch {
    }
    hydrateFavs();
    updateFavCount();
  });

  /* ---------- Cartes ---------- */
  const ratioOf = (a) => Math.min(1.6, Math.max(0.75, a.width && a.height ? a.width / a.height : 0.8)).toFixed(3);
  const heart = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6.5 5.3 5.3 0 0 1 21.3 12C19 16.4 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  const dlIco = '<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m0 0-4-4m4 4 4-4M4 20h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const cardHtml = (a) => `<li class="card" data-id="${a.id}" style="--tint:${esc(a.color || "#e4e8e2")}">
<a href="/a/${esc(a.slug)}" class="card-link" aria-label="${esc(a.title)}, ${esc(a.format.toUpperCase())}" tabindex="-1"><span class="card-img${a.transparent ? " transp" : ""}${a.scene ? " scene" : ""}" style="aspect-ratio:${a.scene ? "4/5" : ratioOf(a)}"><img src="${esc(a.scene || a.thumb)}" alt="${esc(a.title)}" width="${a.scene ? 800 : a.width || 640}" height="${a.scene ? 1000 : a.height || 800}" loading="lazy" decoding="async"></span></a>
<button class="fav" type="button" data-fav="${a.id}" aria-pressed="false" aria-label="Ajouter « ${esc(a.title)} » aux favoris">${heart}</button>
<div class="card-meta"><a class="card-title" href="/a/${esc(a.slug)}">${esc(a.title)}</a><p class="card-sub"><span>${esc(a.category)}</span><span class="fmt fmt-${esc(a.format)}">${esc(a.format.toUpperCase())}</span><span class="free">Gratuit</span>${a.downloads > 0 ? `<span class="dlc" title="Téléchargements">${dlIco}${a.downloads}</span>` : ""}</p>${a.studio ? `<a class="card-edit" href="/studio/${a.id}">Personnaliser</a>` : ""}</div></li>`;
  const grid = () => $("grid");
  function paint(items, replace) {
    const g = grid();
    if (!g) return;
    if (replace) g.replaceChildren();
    g.insertAdjacentHTML("beforeend", items.map(cardHtml).join(""));
    hydrateFavs(g);
  }

  /* ---------- Catalogue (explorer, catégorie) ---------- */
  const f0 = boot.filters || {};
  const state = {
    q: f0.q || "",
    format: f0.format || "",
    sort: f0.sort === "popular" ? "downloads" : f0.sort || "recent",
    category: boot.kind === "category" ? boot.category : f0.category || "",
    page: boot.page || 1,
    total: boot.total || 0,
    hasMore: !!boot.hasMore,
    seq: 0,
    busy: false
  };
  const isCatalogue = () => !!grid() && (boot.kind === "explore" || boot.kind === "category" || boot.kind === "collection");
  const hasFilters = () => Boolean(state.q || state.format || state.sort !== "recent" || (boot.kind === "explore" && state.category));
  const queryString = (page) => {
    const p = new URLSearchParams();
    if (boot.kind === "collection") p.set("collection", boot.collection);
    if (state.category) p.set("category", state.category);
    if (state.q) p.set("q", state.q);
    if (state.format) p.set("format", state.format);
    if (state.sort !== "recent") p.set("sort", state.sort);
    if (page > 1) p.set("page", page);
    return p;
  };
  function syncUrl() {
    const p = queryString(1);
    if (boot.kind === "explore") {
      const ch = [...document.querySelectorAll("#chips .chip")].find((c) => c.dataset.cat === state.category);
      if (state.category && ch) p.set("category", new URL(ch.href).searchParams.get("category") || state.category);
      history.replaceState({}, "", "/explorer" + (p.toString() ? "?" + p : ""));
    } else {
      p.delete("category");
      p.delete("collection");
      history.replaceState({}, "", location.pathname + (p.toString() ? "?" + p : ""));
    }
  }
  const setHidden = (id, v) => {
    const e = $(id);
    if (e) e.hidden = v;
  };
  function view(name, total) {
    setHidden("loadingRow", name !== "loading");
    setHidden("error", name !== "error");
    setHidden("empty", name !== "empty");
    const mb = $("moreBtn");
    if (mb) mb.hidden = !(name === "results" && state.hasMore);
    const l = $("resultLine");
    if (l) l.textContent = name === "results" || name === "loading" && state.total ? `${state.total} ressource${state.total > 1 ? "s" : ""}${state.q ? ` pour « ${state.q} »` : ""}` : "";
    if (name === "empty") {
      const t = $("emptyTitle"), x = $("emptyText"), r = $("resetBtn2");
      if (hasFilters()) {
        t.textContent = state.q ? `Aucun résultat pour « ${state.q} »` : "Aucun résultat avec ces filtres";
        x.textContent = "Vérifiez l’orthographe, essayez un mot plus court ou retirez un filtre.";
        r.hidden = false;
      } else {
        t.textContent = "Aucune ressource pour le moment";
        x.textContent = "De nouveaux fichiers arrivent bientôt. Revenez un peu plus tard.";
        r.hidden = true;
      }
    }
  }
  const showState = (total) => view(total > 0 ? "results" : "empty");
  function showLine(total) {
    const l = $("resultLine");
    if (!l) return;
    l.textContent = total ? `${total} ressource${total > 1 ? "s" : ""}${state.q ? ` pour « ${state.q} »` : ""}` : "";
  }
  function syncControls() {
    const rb = $("resetBtn");
    if (rb) rb.hidden = !hasFilters();
    const q = $("q");
    if (q && q.value !== state.q) q.value = state.q;
    $("qClear") && ($("qClear").hidden = !($("q") && $("q").value));
    document.querySelectorAll("#chips .chip").forEach((c) => {
      const on = (c.dataset.cat || "") === (state.category || "");
      on ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current");
    });
    $("format") && ($("format").value = state.format);
    $("sort") && ($("sort").value = state.sort);
  }
  async function load(replace) {
    if (!isCatalogue()) return;
    if (state.busy && !replace) return;
    const seq = ++state.seq;
    state.busy = true;
    const page = replace ? 1 : state.page + 1;
    const g = grid();
    g.setAttribute("aria-busy", "true");
    g.classList.add("loading");
    const mb = $("moreBtn");
    if (replace) {
      g.replaceChildren();
      state.total = 0;
      state.hasMore = false;
      view("loading");
    } else if (mb) {
      mb.disabled = true;
      mb.textContent = "Chargement…";
    }
    try {
      const d = await api("/api/assets?" + (() => {
        const p = queryString(page);
        p.set("page", page);
        return p;
      })());
      if (seq !== state.seq) return;
      state.page = page;
      state.total = d.total;
      state.hasMore = d.hasMore;
      paint(d.items, false);
      showState(d.total);
    } catch (e) {
      if (seq === state.seq) {
        if (replace) view("error");
        else {
          state.hasMore = true;
          setHidden("moreBtn", false);
          toast("Chargement impossible. Réessayez.");
        }
      }
    } finally {
      if (seq === state.seq) {
        state.busy = false;
        g.removeAttribute("aria-busy");
        g.classList.remove("loading");
        if (mb) {
          mb.disabled = false;
          mb.textContent = "Afficher plus";
        }
      }
    }
  }
  function refresh() {
    syncControls();
    syncUrl();
    return load(true);
  }
  const qInput = $("q");
  const sf = $("searchForm");
  let qt;
  if (qInput) {
    qInput.addEventListener("input", () => {
      $("qClear") && ($("qClear").hidden = !qInput.value);
      if (!isCatalogue()) return;
      clearTimeout(qt);
      qt = setTimeout(() => {
        const v = qInput.value.trim();
        if (v === state.q) return;
        state.q = v;
        refresh();
      }, 220);
    });
    $("qClear") && $("qClear").addEventListener("click", () => {
      qInput.value = "";
      qInput.focus();
      $("qClear").hidden = true;
      if (isCatalogue() && state.q) {
        state.q = "";
        refresh();
      }
    });
  }
  sf && sf.addEventListener("submit", (e) => {
    if (isCatalogue()) {
      e.preventDefault();
      clearTimeout(qt);
      state.q = qInput.value.trim();
      refresh();
      const c = $("catalogue");
      c && c.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (!qInput.value.trim()) {
      e.preventDefault();
      location.href = "/explorer";
    }
  });
  const chips = $("chips");
  chips && boot.kind === "explore" && chips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    state.category = c.dataset.cat || "";
    refresh();
  });
  $("format") && $("format").addEventListener("change", (e) => {
    state.format = e.target.value;
    refresh();
  });
  $("sort") && $("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    refresh();
  });
  $("moreBtn") && boot.kind !== "favorites" && $("moreBtn").addEventListener("click", () => load(false));
  $("retryBtn") && boot.kind !== "favorites" && $("retryBtn").addEventListener("click", () => load(true));
  const reset = () => {
    Object.assign(state, { q: "", format: "", sort: "recent", category: boot.kind === "category" ? boot.category : "" });
    if (qInput) qInput.value = "";
    refresh();
  };
  $("resetBtn") && $("resetBtn").addEventListener("click", reset);
  $("resetBtn2") && $("resetBtn2").addEventListener("click", reset);

  /* ---------- Page Favoris ---------- */
  const fv = { page: 0, hasMore: false, busy: false, seq: 0 };
  function favState(name) {
    setHidden("favLoading", name !== "loading");
    setHidden("favEmpty", name !== "empty");
    setHidden("error", name !== "error");
    setHidden("moreBtn", !(name === "list" && fv.hasMore));
    const l = $("resultLine");
    if (l) l.textContent = name === "list" ? `${favs.size} favori${favs.size > 1 ? "s" : ""}` : "";
  }
  function favView() {
    if (boot.kind !== "favorites") return;
    if (!favs.size) {
      fv.seq++;
      fv.busy = false;
      grid().replaceChildren();
      return favState("empty");
    }
    if (!grid().children.length && !fv.busy) return loadFavs(true);
    favState(fv.busy ? "loading" : "list");
  }
  async function loadFavs(replace) {
    if (!favs.size) return favView();
    const seq = ++fv.seq;
    fv.busy = true;
    const page = replace ? 1 : fv.page + 1;
    if (replace) {
      grid().replaceChildren();
      favState("loading");
    }
    try {
      const d = await api(`/api/assets?ids=${[...favs].join(",")}&page=${page}`);
      if (seq !== fv.seq) return;
      fv.page = page;
      fv.hasMore = d.hasMore;
      const gone = new Set([...favs]);
      paint(d.items, false);
      if (replace && d.total < favs.size && !d.hasMore) {
        d.items.forEach((a) => gone.delete(a.id));
        gone.forEach((id) => favs.delete(id));
        saveFavs();
        updateFavCount();
      }
      d.total > 0 ? favState("list") : favState("empty");
    } catch {
      if (seq === fv.seq) favState("error");
    } finally {
      if (seq === fv.seq) fv.busy = false;
    }
  }
  if (boot.kind === "favorites") {
    $("moreBtn").addEventListener("click", () => loadFavs(false));
    $("retryBtn").addEventListener("click", () => loadFavs(true));
    favs.size ? loadFavs(true) : favView();
  }

  /* ---------- Fiche ressource ---------- */
  const lb = $("lightbox");
  const zb = $("zoomBtn");
  const setBg = (name) => {
    const sc = lb.querySelector(".lb-scroll");
    sc.className = "lb-scroll bg-" + name;
    lb.querySelectorAll("[data-bg]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.bg === name));
  };
  if (lb && zb) {
    lb.querySelector(".lb-bg").addEventListener("click", (e) => {
      const b = e.target.closest("[data-bg]");
      if (b) setBg(b.dataset.bg);
    });
    zb.addEventListener("click", () => {
      $("lbImg").src = zb.dataset.src;
      $("lbImg").alt = zb.querySelector("img").alt;
      const bar = lb.querySelector(".lb-bg");
      bar.hidden = !zb.dataset.transparent;
      setBg(zb.dataset.transparent ? "checker" : "dark");
      lb.showModal();
    });
    $("lbClose").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.classList.contains("lb-scroll")) lb.close();
    });
    $("lbImg").addEventListener("click", (e) => e.currentTarget.classList.toggle("full"));
    lb.addEventListener("close", () => $("lbImg").classList.remove("full"));
  }
  const sh = $("shareBtn");
  sh && sh.addEventListener("click", async () => {
    const url = location.origin + "/a/" + (boot.assetSlug || boot.assetId);
    if (navigator.share) {
      try {
        await navigator.share({ title: boot.assetTitle || document.title, url });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Lien copié");
    } catch {
      toast(url);
    }
  });

  /* ---------- Global ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName) && qInput) {
      e.preventDefault();
      qInput.focus();
    }
  });
  const top = $("top");
  const onScroll = () => top.classList.toggle("scrolled", scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  hydrateFavs();
  updateFavCount();
  syncControls();
})();
