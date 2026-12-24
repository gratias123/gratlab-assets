"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const grid = $("pg");
  if (!grid) return;
  const st = { q: "", o: "", t: "photo", page: 1, hasMore: false, seq: 0, busy: false, items: [] };
  const url = new URL(location.href);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") n.textContent = v;
      else if (v !== false && v != null) n.setAttribute(k, v);
    }
    n.append(...kids);
    return n;
  };
  const credit = (a) => `Photo : ${a.creator || "auteur inconnu"} · ${a.source} · ${a.license}`;
  const status = (t) => { $("pstatus").textContent = t; };
  const show = (id, on) => { $(id).hidden = !on; };
  const skeleton = () => {
    for (let i = 0; i < 12; i++) grid.append(el("li", { class: "pitem skel", "aria-hidden": "true", style: `aspect-ratio:${[1, 1.4, 0.75, 1.2][i % 4]}` }));
  };
  function paint(items) {
    for (const a of items) {
      const i = st.items.push(a) - 1;
      const ratio = a.w && a.h ? Math.min(1.8, Math.max(0.6, a.w / a.h)) : 1.2;
      const img = el("img", { src: a.thumb || `/photos/img/${a.id}?s=thumb`, alt: a.title, loading: "lazy", decoding: "async" });
      const b = el("button", { type: "button", "data-i": i, "aria-label": `${a.title}, ouvrir le détail`, style: `aspect-ratio:${ratio.toFixed(3)}` }, img, el("span", { class: "pcap", text: a.creator || a.source }));
      img.addEventListener("error", () => b.classList.add("broken"));
      grid.append(el("li", { class: "pitem" }, b));
    }
  }
  async function load(replace) {
    if (st.busy && !replace) return;
    const seq = ++st.seq;
    st.busy = true;
    show("perr", false);
    show("pempty", false);
    show("pmore", false);
    if (replace) {
      st.page = 1;
      st.items = [];
      grid.replaceChildren();
      skeleton();
      status("Recherche…");
    } else $("pmore").disabled = true;
    const p = new URLSearchParams({ q: st.q, page: st.page, o: st.o, t: st.t });
    try {
      const r = await fetch("/api/photos?" + p);
      const d = await r.json().catch(() => ({}));
      if (seq !== st.seq) return;
      if (!r.ok) throw new Error(d.error || "Erreur");
      grid.querySelectorAll(".skel").forEach((n) => n.remove());
      paint(d.items);
      st.hasMore = d.hasMore;
      status(st.items.length ? `${st.items.length} photo${st.items.length > 1 ? "s" : ""} affichée${st.items.length > 1 ? "s" : ""} pour « ${st.q || "Afrique"} »` : "");
      if (d.degraded && st.items.length < 8) status(`Source principale momentanément saturée : seules quelques photos sont affichées pour « ${st.q} ». Réessayez plus tard.`);
      show("pempty", !st.items.length);
      show("pmore", st.hasMore);
    } catch (e) {
      if (seq !== st.seq) return;
      grid.querySelectorAll(".skel").forEach((n) => n.remove());
      status("");
      if (!st.items.length) { $("perrText").textContent = e.message || "La recherche de photos n’a pas répondu. Réessayez dans un instant."; show("perr", true); }
      else show("pmore", true);
    } finally {
      if (seq === st.seq) { st.busy = false; $("pmore").disabled = false; }
    }
  }
  function search(q) {
    st.q = q;
    $("pq").value = q;
    document.querySelectorAll("#ptopics .chip").forEach((c) => c.toggleAttribute("aria-current", c.dataset.q.toLowerCase() === q.toLowerCase()));
    const u = new URL(location.href);
    q ? u.searchParams.set("q", q) : u.searchParams.delete("q");
    history.replaceState(null, "", u);
    load(true);
  }
  $("pf").addEventListener("submit", (e) => { e.preventDefault(); search($("pq").value.trim()); });
  $("po").addEventListener("change", (e) => { st.o = e.target.value; load(true); });
  $("pt").addEventListener("change", (e) => { st.t = e.target.value; load(true); });
  $("ptopics").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) search(b.dataset.q); });
  $("pmore").addEventListener("click", () => { st.page++; load(false); });
  $("pretry").addEventListener("click", () => load(true));
  const dlg = $("pdlg");
  let cur = null;
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    cur = st.items[Number(b.dataset.i)];
    if (!cur) return;
    const big = $("pdimg");
    big.alt = cur.title;
    big.src = cur.thumb || `/photos/img/${cur.id}?s=thumb`;
    const full = new Image();
    full.onload = () => { if (cur && big.alt === cur.title) big.src = full.src; };
    full.src = `/photos/img/${cur.id}?s=full`;
    $("pdtitle").textContent = cur.title;
    $("pdcredit").textContent = credit(cur);
    $("pdstudio").href = `/studio/new?photo=${encodeURIComponent(cur.id)}${cur.w && cur.h ? `&r=${cur.w}x${cur.h}` : ""}`;
    $("pddl").href = `/photos/img/${cur.id}?s=full&dl=1`;
    const src = $("pdsrc");
    src.hidden = !cur.landing;
    if (cur.landing) src.href = cur.landing;
    $("pdlic").textContent = cur.license === "CC0" ? "Licence CC0 : aucune restriction, crédit facultatif." : cur.license === "Domaine public" ? "Domaine public : aucune restriction, crédit facultatif." : `Licence : ${cur.license}.`;
    dlg.showModal();
  });
  $("pclose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => { cur = null; $("pdimg").removeAttribute("src"); });
  $("pdcopy").addEventListener("click", async () => {
    if (!cur) return;
    try { await navigator.clipboard.writeText(credit(cur)); $("pdcopy").textContent = "Crédit copié"; setTimeout(() => { $("pdcopy").textContent = "Copier le crédit"; }, 1800); } catch { $("pdcopy").textContent = credit(cur); }
  });
  search((url.searchParams.get("q") || "").trim().slice(0, 80) || "Afrique");
})();
