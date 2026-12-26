"use strict";
const { slugify } = require("./constants");
const { COLLECTIONS, HOME_FAQ } = require("./collections");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const SITE = "GratLab Assets";
const ver = (f) => {
  try {
    return crypto.createHash("md5").update(fs.readFileSync(path.join(__dirname, "..", "public", f))).digest("hex").slice(0, 8);
  } catch {
    return "0";
  }
};
const V = { css: ver("styles.css"), js: ver("app.js") };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const approx = (n) => (n >= 10 ? `${Math.floor(n / 10) * 10}+` : "");
const trunc = (s, n) => {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s;
};
const absolute = (base, u) => /^https?:/.test(u) ? u : base + u;
const mb = (b) => b > 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(b / 1024)) + " Ko";
const INTRO = {
  "Mockups": { h: "Mockups à télécharger", t: "Téléphones, ordinateurs, navigateurs, cartes de visite et affiches encadrées : des maquettes de présentation en PSD à calques. Remplacez l’écran ou le visuel, exportez, c’est prêt à montrer à un client." },
  "Réseaux sociaux": { h: "Modèles pour réseaux sociaux", t: "Posts Instagram, stories, miniatures YouTube, bannières LinkedIn et couvertures Facebook aux bonnes dimensions. Chaque texte est un calque modifiable." },
  "Digital & web": { h: "Digital et web", t: "Miniatures YouTube, bannières LinkedIn et couvertures Facebook aux dimensions exactes de chaque plateforme, avec des textes modifiables." },
  "Print & papeterie": { h: "Print et papeterie", t: "Flyers, cartes, menus, en-têtes de lettre et affiches prêts à personnaliser, à imprimer ou à envoyer en PDF." },
  "Logos & Branding": { h: "Logos et branding", t: "Monogrammes, marques et éléments d’identité à adapter pour une marque, une boutique ou un projet personnel." },
  "Motifs & Textures": { h: "Motifs et textures", t: "Motifs répétables et textures graphiques pour fonds de site, emballages, textiles et supports imprimés." },
  "Arrière-plans": { h: "Arrière-plans", t: "Fonds en dégradé, formes et ambiances pour sites web, écrans d’accueil, présentations et visuels de réseaux sociaux." },
  "Icônes & UI": { h: "Icônes et éléments d’interface", t: "Pictogrammes et composants d’interface pour applications et sites : boutons, badges, cartes." },
  "Illustrations": { h: "Illustrations", t: "Illustrations vectorielles et compositions graphiques à utiliser telles quelles ou à retravailler." }
};
const faqHtml = (faq) => `<section class="block faq" aria-labelledby="hf"><h2 id="hf">Questions fréquentes</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`;
const faqLd = (faq) => ({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const collLinks = (base, except) => `<section class="block" aria-labelledby="hcl"><h2 id="hcl">Collections populaires</h2><ul class="chips collinks">${COLLECTIONS.filter((c) => c.slug !== except).map((c) => `<li><a class="chip" href="/collections/${c.slug}">${esc(c.title)}</a></li>`).join("")}</ul></section>`;
const HOME_DESC = "Modèles pour réseaux sociaux, affiches, cartes de visite, menus, CV et mockups à télécharger en PSD à calques, PNG et SVG. Libres d’usage, sans inscription.";
const ICON = {
  heart: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6.5 5.3 5.3 0 0 1 21.3 12C19 16.4 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  dl: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m0 0-4-4m4 4 4-4M4 20h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  edit: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  share: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  zoom: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
const ratioOf = (a) => {
  const r = a.width && a.height ? a.width / a.height : 0.8;
  return Math.min(1.6, Math.max(0.75, r)).toFixed(3);
};
const catLabel = (c) => esc(c);
function card(a, i = 9) {
  const eager = i < 4;
  return `<li class="card" data-id="${a.id}" style="--tint:${esc(a.color || "#e4e8e2")}">
<a href="/a/${esc(a.slug)}" class="card-link" aria-label="${esc(a.title)}, ${esc(a.format.toUpperCase())}" tabindex="-1">
<span class="card-img${a.transparent ? " transp" : ""}${a.scene ? " scene" : ""}" style="aspect-ratio:${a.scene ? "4/5" : ratioOf(a)}"><img src="${esc(a.scene || a.thumb)}" alt="${esc(a.title)}" width="${a.scene ? 800 : a.width || 640}" height="${a.scene ? 1000 : a.height || 800}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span></a>
<button class="fav" type="button" data-fav="${a.id}" aria-pressed="false" aria-label="Ajouter « ${esc(a.title)} » aux favoris">${ICON.heart}</button>
<div class="card-meta"><a class="card-title" href="/a/${esc(a.slug)}">${esc(a.title)}</a>
<p class="card-sub"><span>${catLabel(a.category)}</span><span class="fmt fmt-${esc(a.format)}">${esc(a.format.toUpperCase())}</span></p>${a.studio ? `<a class="card-edit" href="/studio/${a.id}">Personnaliser</a>` : ""}</div>
</li>`;
}
const grid = (items, id = "") => `<ul class="grid"${id ? ` id="${id}"` : ""}>${items.map(card).join("")}</ul>`;
const shortOf = (name) => trunc((INTRO[name] || { t: "" }).t, 96);
function catCards(meta) {
  return meta.categories.filter((c) => c.count > 0).map((c) => {
    const imgs = (c.covers || []).map((v) => (typeof v === "string" ? { thumb: v, color: "#e8e8e8" } : v));
    return `<li class="catcard"><a href="/c/${c.slug}">
<span class="catcard-imgs">${imgs.map((v) => `<img src="${esc(v.thumb)}" alt="" loading="lazy" decoding="async" style="--tint:${esc(v.color)}">`).join("")}</span>
<span class="catcard-body"><span class="catcard-name">${esc(c.name)}</span><span class="catcard-desc">${esc(shortOf(c.name))}</span><span class="catcard-n">${approx(c.count) ? approx(c.count) + " ressources" : "Sélection à découvrir"}</span></span></a></li>`;
  }).join("");
}
function collCards(list) {
  return list.map((c) => {
    const imgs = c.covers || (c.cover ? [c.cover] : []);
    return `<li class="colcard"><a href="/collections/${c.slug}">
<span class="colcard-imgs n${imgs.length}">${imgs.map((a) => `<img src="${esc(a.thumb)}" alt="" loading="lazy" decoding="async" style="--tint:${esc(a.color)}">`).join("")}</span>
<span class="colcard-name">${esc(c.title)}</span><span class="colcard-desc">${esc(trunc(c.lead, 110))}</span><span class="colcard-n">${approx(c.count) ? approx(c.count) + " ressources" : "Sélection à découvrir"}</span></a></li>`;
  }).join("");
}
const section = (id, title, inner, more) => `<section class="block" aria-labelledby="${id}"><div class="sec-head"><h2 id="${id}">${title}</h2>${more ? `<a class="more-link" href="${more[0]}">${more[1]}</a>` : ""}</div>${inner}</section>`;
function hero(meta, list, extra = []) {
  const shown = list.items.concat(extra).filter((a, i, all) => !a.transparent && all.findIndex((x) => x.id === a.id) === i);
  const by = (c) => shown.find((a) => a.category === c);
  const t = [by("Réseaux sociaux"), by("Print & papeterie"), by("Digital & web")].filter(Boolean);
  const pick = t.length === 3 ? t : shown.slice(0, 3);
  const layer = (a, k) => a ? `<a class="stack-card s${k}" href="/a/${esc(a.slug)}" style="--tint:${esc(a.color)}" tabindex="${k === 1 ? 0 : -1}"><img src="${esc(a.thumb)}" alt="${esc(a.title)}" width="${a.width}" height="${a.height}" fetchpriority="high" decoding="async"></a>` : "";
  const chips = meta.categories.filter((c) => c.count > 0).slice(0, 5).map((c) => `<li><a class="chip" href="/c/${c.slug}">${esc(c.name)}</a></li>`).join("");
  return `<section class="hero" aria-labelledby="h1">
<div class="hero-copy">
<h1 id="h1">Des modèles propres, qui s’ouvrent en calques.</h1>
<p class="lead">Posts, affiches, cartes de visite, menus, CV et mockups à personnaliser dans un éditeur compatible PSD, avec des textes modifiables. Libres d’usage, sans inscription.</p>
<form class="hero-search" role="search" action="/explorer" method="get" autocomplete="off">
<label class="sr" for="q2">Rechercher une ressource</label>
<input id="q2" name="q" type="search" placeholder="Essayez « téléphone », « story », « affiche »" enterkeyhint="search">
<button class="btn primary" type="submit">Rechercher</button>
</form>
<p class="hero-cta"><a class="btn dark big" href="/studio/new">Créer avec l’assistant</a><a class="textlink" href="/explorer">Explorer les ressources</a><a class="textlink" href="/photos">Photos libres</a></p>
<ul class="chips hero-chips" aria-label="Catégories">${chips}</ul>
</div>
<div class="stack">${layer(pick[2], 3)}${layer(pick[1], 2)}${layer(pick[0], 1)}</div>
</section>`;
}
const facts = (meta) => `<ul class="facts" aria-label="Le catalogue en chiffres"><li><b>${approx(meta.total) || meta.total}</b><span>ressources</span></li><li><b>${meta.categories.filter((c) => c.count > 0).length}</b><span>catégories</span></li><li><b>${meta.formats.map((f) => f.name.toUpperCase()).join(" · ")}</b><span>formats</span></li>${meta.downloads > 0 ? `<li><b>${meta.downloads}</b><span>téléchargements</span></li>` : ""}</ul>`;
const NEEDS = `<section class="trio" aria-label="Que voulez-vous faire ?">
<div><h2>Vendre un produit</h2><p>Posts, étiquettes et menus prêts à adapter.</p><a class="more-link" href="/c/reseaux-sociaux">Voir les modèles</a></div>
<div><h2>Annoncer un événement</h2><p>Affiches et flyers : changez le titre, la date et le lieu.</p><a class="more-link" href="/collections/affiches-modernes">Voir les affiches</a></div>
<div><h2>Vous présenter</h2><p>Cartes de visite et CV à votre nom.</p><a class="more-link" href="/c/print-papeterie">Voir les supports</a></div></section>`;
const STUDIO = `<section class="block" aria-labelledby="hs"><h2 id="hs">Un assistant qui vous aide à finir</h2><p class="lead tight">Le Studio repère les problèmes d’alignement et de hiérarchie, et vous aide à écrire vos textes.</p><p><a class="btn primary" href="/studio/new">Créer avec l’assistant</a></p></section>`;
const LICENCE = `<section class="trio" aria-label="Ce que vous obtenez">
<div><h2>Des calques, pas des images à plat</h2><p>Les fichiers PSD gardent chaque texte, forme et écran sur son propre calque. Vous changez ce que vous voulez, le reste ne bouge pas.</p></div>
<div><h2>Libres d’usage</h2><p>Projets personnels ou commerciaux, pour vous ou pour un client. Pas de compte à créer, pas de crédit à acheter.</p></div>
<div><h2>Des droits clairs</h2><p>Nos modèles sont dessinés pour GratLab Assets. Les photos viennent de banques en CC0 ou domaine public, avec crédit et source. Aucune photo volée, aucun logo de marque.</p></div>
</section>`;
const crumbs = (...items) => `<nav class="crumbs" aria-label="Fil d’Ariane">${items.map((x, i) => (i ? '<span aria-hidden="true">/</span>' : "") + (x[1] ? `<a href="${x[1]}">${esc(x[0])}</a>` : `<span aria-current="page">${esc(x[0])}</span>`)).join("")}</nav>`;
const SORT_OPTS = [["recent", "Plus récents"], ["liked", "Plus populaires"], ["downloads", "Plus téléchargés"]];
function toolbar(meta, f = {}) {
  const act = f.category || "";
  const chips = `<a class="chip" href="/explorer" data-cat=""${!act ? ' aria-current="true"' : ""}>Tout</a>` + meta.categories.filter((c) => c.count > 0).map((c) => `<a class="chip" href="/explorer?category=${c.slug}" data-cat="${esc(c.name)}"${act === c.name ? ' aria-current="true"' : ""}>${esc(c.name)}</a>`).join("");
  const sort = f.sort === "popular" ? "downloads" : f.sort || "recent";
  return `<div class="toolbar" id="toolbar">${meta.categories.length ? `<nav class="chips scroll" id="chips" aria-label="Filtrer par catégorie">${chips}</nav>` : ""}
<div class="selects"><label class="sel"><span>Format</span><select id="format"><option value="">Tous</option>${meta.formats.map((x) => `<option value="${esc(x.name)}"${f.format === x.name ? " selected" : ""}>${esc(x.name.toUpperCase())} (${x.count})</option>`).join("")}</select></label>
<label class="sel"><span>Trier par</span><select id="sort">${SORT_OPTS.map(([v, l]) => `<option value="${v}"${sort === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
<button class="btn ghost small" id="resetBtn" type="button"${f.q || f.format || act || (f.sort && f.sort !== "recent") ? "" : " hidden"}>Réinitialiser</button></div></div>`;
}
const results = (l, label) => `<p class="result-line" id="resultLine" role="status" aria-live="polite">${label || ""}</p>`;
const moreBlock = (l) => `<p id="loadingRow" class="muted" role="status" hidden>Chargement…</p>
<div id="error" class="empty" role="alert" hidden><h2>Chargement impossible</h2><p>La liste n’a pas pu être récupérée. Vérifiez votre connexion puis réessayez.</p><button class="btn" id="retryBtn" type="button">Réessayer</button></div>
<div class="more"><button class="btn" id="moreBtn" type="button"${l.hasMore ? "" : " hidden"}>Afficher plus</button></div>
<div id="empty" class="empty" role="status"${l.total ? " hidden" : ""}><h2 id="emptyTitle">${l.total ? "Aucun résultat" : "Aucune ressource pour le moment"}</h2><p id="emptyText">${l.total ? "" : "De nouveaux fichiers arrivent bientôt. Revenez un peu plus tard."}</p><button class="btn" id="resetBtn2" type="button" hidden>Réinitialiser les filtres</button></div>`;
function resultLabel(total, f) {
  if (!total) return "";
  return `${total} ressource${total > 1 ? "s" : ""}${f && f.q ? ` pour « ${esc(f.q)} »` : ""}`;
}
function detail(a, meta, similar, dlError) {
  const L = a.layers;
  const sample = Boolean(L && L.editable.length);
  const when = (() => { try { return new Date(a.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch { return ""; } })();
  const fmt = a.format.toUpperCase();
  return `<article class="detail" itemscope itemtype="https://schema.org/ImageObject">
${crumbs(["Accueil", "/"], [a.category, "/c/" + slugify(a.category)], [a.title])}
<div class="detail-grid">
<div class="detail-main">
<div class="detail-media${a.transparent ? " transp" : ""}" style="--tint:${esc(a.color)}"><button type="button" id="zoomBtn" class="zoom" aria-label="Agrandir l’aperçu" data-src="${esc(a.preview)}"${a.transparent ? ' data-transparent="1"' : ""}><img src="${esc(a.preview)}" alt="Aperçu de ${esc(a.title)}" width="${a.width}" height="${a.height}" fetchpriority="high" itemprop="contentUrl"><span class="zoom-hint">${ICON.zoom}Agrandir</span></button></div>
<section class="detail-about"><h2 class="sub">À propos de cette ressource</h2><p class="detail-desc" itemprop="description">${esc(a.description)}</p>
${sample ? `<p class="note"><b>Textes d’exemple à personnaliser.</b> Les noms, dates et coordonnées affichés sont fictifs : remplacez-les avant toute utilisation.</p>` : ""}
${L ? `<details class="fold"><summary>Voir les calques du fichier (${L.count})</summary><ul class="layers">${L.names.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>${L.editable.length ? `<h3 class="sub">Éléments modifiables</h3><ul class="layers">${L.editable.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}${a.format === "psd" ? `<p class="note">Fichier PSD à calques, contrôlé à la lecture. Le rendu peut varier selon le logiciel utilisé pour l’ouvrir.</p>` : ""}</details>` : ""}
${a.tags.length ? `<h3 class="sub">Mots-clés</h3><ul class="tags">${a.tags.map((t) => `<li><a href="/explorer?q=${encodeURIComponent(t)}">${esc(t)}</a></li>`).join("")}</ul>` : ""}</section>
</div>
<aside class="detail-side" aria-label="Informations et téléchargement">
<p class="d-cat"><a href="/c/${slugify(a.category)}">${esc(a.category)}</a></p>
<h1 itemprop="name">${esc(a.title)}</h1>
${dlError ? `<p class="alert" role="alert">Ce fichier est momentanément indisponible. Réessayez plus tard.</p>` : ""}
${a.studio ? `<p class="actions-row"><a class="btn dark big" href="/studio/${a.id}" data-studio="${a.id}">${ICON.edit}Personnaliser dans Studio</a></p>` : ""}
<p class="actions-row"><a class="btn primary big" data-dl="${esc(a.title)}" href="/api/assets/${a.id}/download" rel="nofollow" download>${ICON.dl}Télécharger en ${esc(fmt)}</a></p>
<p class="actions-row two"><button class="btn" type="button" data-fav="${a.id}" aria-pressed="false" data-label="true"><span class="fav-ico">${ICON.heart}</span><span class="fav-txt">Ajouter aux favoris</span></button><button class="btn" type="button" id="shareBtn">${ICON.share}Partager</button></p>
<dl class="specs"><div><dt>Format</dt><dd>${esc(fmt)}</dd></div><div><dt>Dimensions</dt><dd>${a.width} × ${a.height} px</dd></div></dl>
<details class="fold fold-specs"><summary>Plus de détails</summary><dl class="specs">${L ? `<div><dt>Calques</dt><dd>${L.count}</dd></div>` : ""}<div><dt>Poids</dt><dd>${mb(a.size)}</dd></div>${a.downloads >= 20 ? `<div><dt>Téléchargements</dt><dd>${a.downloads}</dd></div>` : ""}${when ? `<div><dt>Ajouté le</dt><dd>${esc(when)}</dd></div>` : ""}<div><dt>Licence</dt><dd>Usage libre</dd></div></dl></details>
<p class="lic">Utilisation libre pour des projets personnels et commerciaux. La revente du fichier tel quel n’est pas autorisée.</p>
</aside></div>
${similar && similar.length ? section("hs", "Vous pourriez aussi aimer", grid(similar), ["/c/" + slugify(a.category), "Toute la catégorie"]) : ""}
</article>
<dialog id="lightbox" class="lightbox" aria-label="Aperçu agrandi"><button class="close" id="lbClose" type="button" aria-label="Fermer">×</button><div class="lb-bg" role="group" aria-label="Fond de l’aperçu"><button type="button" data-bg="checker" aria-pressed="true">Transparent</button><button type="button" data-bg="light" aria-pressed="false">Clair</button><button type="button" data-bg="dark" aria-pressed="false">Sombre</button></div><div class="lb-scroll bg-checker"><img id="lbImg" alt="" src=""></div></dialog>`;
}
function renderPage(template, ctx) {
  const { kind, base, meta, list, asset, category, slug } = ctx;
  let title, desc, canonical, og = absolute(base, "/og.png"), robotsTag = "index, follow, max-image-preview:large", ld = [];
  let main = "", q = "";
  const org = { "@type": "Organization", "@id": base + "/#org", name: SITE, url: base + "/", logo: base + "/favicon.svg" };
  const site = { "@type": "WebSite", "@id": base + "/#site", url: base + "/", name: SITE, inLanguage: "fr", publisher: { "@id": base + "/#org" }, potentialAction: { "@type": "SearchAction", target: base + "/explorer?q={search_term_string}", "query-input": "required name=search_term_string" } };
  const itemList = (items, url) => ({ "@type": "ItemList", url, numberOfItems: items.length, itemListElement: items.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${base}/a/${a.slug}`, name: a.title, image: absolute(base, a.thumb) })) });
  const crumbLd = (...it) => ({ "@type": "BreadcrumbList", itemListElement: it.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url })) });
  if (kind === "home") {
    title = `${SITE} — Mockups, modèles et visuels en PSD, PNG et SVG`;
    desc = HOME_DESC;
    canonical = base + "/";
    const nouv = list.items.slice(0, 8);
    const seen = new Set(nouv.map((a) => a.id));
    const pop = (ctx.popular || []);
    pop.forEach((a) => seen.add(a.id));
    const reco = (ctx.liked || []).filter((a) => !seen.has(a.id)).slice(0, 8);
    main = hero(meta, list, (ctx.popular || []).concat(ctx.liked || [])) + NEEDS
      + section("hph", "Photos libres de droits", `<p class="lead tight">Des photos CC0 et du domaine public, trouvées en direct. Téléchargez-les ou placez-les dans un modèle en un clic.</p><ul class="chips">${["Afrique", "Marché", "Nature", "Ville", "Nourriture", "Portrait", "Technologie", "Texture"].map((t) => `<li><a class="chip" href="/photos?q=${encodeURIComponent(t)}">${esc(t)}</a></li>`).join("")}</ul>`, ["/photos", "Toutes les photos"])
      + section("hc", "Catégories", `<ul class="catcards">${catCards(meta)}</ul>`, ["/categories", "Toutes les catégories"])
      + section("hn", "Nouveautés", grid(nouv), ["/explorer", "Tout explorer"])
      + STUDIO
      + (ctx.collections && ctx.collections.length ? section("hk", "Collections sélectionnées", `<ul class="colcards">${collCards(ctx.collections)}</ul>`, ["/collections", "Toutes les collections"]) : "")
      + LICENCE + faqHtml(HOME_FAQ);
    ld = [org, site, itemList(list.items, canonical), faqLd(HOME_FAQ)];
  } else if (kind === "explore") {
    const f = ctx.filters;
    q = f.q;
    title = f.q ? `${f.q} — résultats | ${SITE}` : `Explorer les ressources — ${SITE}`;
    desc = "Parcourez tous les modèles et visuels à télécharger en PSD, PNG et SVG : filtrez par catégorie et par format, triez par nouveautés ou par popularité.";
    canonical = base + "/explorer";
    if (ctx.noindexQuery) robotsTag = "noindex, follow";
    main = `<section class="page-head">${crumbs(["Accueil", "/"], ["Explorer"])}<h1>Explorer les ressources</h1><p class="lead">Recherchez par mot, filtrez par catégorie et par format, puis ouvrez la fiche pour télécharger.</p></section>
<section class="block" id="catalogue" aria-label="Catalogue">${toolbar(meta, f)}${results(list, resultLabel(list.total, f))}${grid(list.items, "grid")}${moreBlock(list)}</section>`;
    ld = [org, site, itemList(list.items, canonical), crumbLd(["Accueil", base + "/"], ["Explorer", canonical])];
  } else if (kind === "categories") {
    title = `Catégories — ${SITE}`;
    desc = "Toutes les catégories de GratLab Assets : mockups, réseaux sociaux, print, branding, icônes et plus encore.";
    canonical = base + "/categories";
    main = `<section class="page-head">${crumbs(["Accueil", "/"], ["Catégories"])}<h1>Catégories</h1><p class="lead">Choisissez une famille de ressources. Chaque catégorie réunit des fichiers du même usage.</p></section>
<section class="block"><ul class="catcards big">${catCards(meta)}</ul></section>`;
    ld = [org, site, crumbLd(["Accueil", base + "/"], ["Catégories", canonical])];
  } else if (kind === "collections") {
    title = `Collections — ${SITE}`;
    desc = "Collections thématiques : cartes de visite, affiches, annonces, certificats, menus, miniatures et plus.";
    canonical = base + "/collections";
    main = `<section class="page-head">${crumbs(["Accueil", "/"], ["Collections"])}<h1>Collections</h1><p class="lead">Des sélections par usage : un mot-clé, un besoin, une série de fichiers prêts à personnaliser.</p></section>
<section class="block"><ul class="colcards">${collCards(ctx.collections)}</ul></section>`;
    ld = [org, site, crumbLd(["Accueil", base + "/"], ["Collections", canonical])];
  } else if (kind === "favorites") {
    title = `Mes favoris — ${SITE}`;
    desc = "Retrouvez les ressources que vous avez mises de côté.";
    canonical = base + "/favoris";
    robotsTag = "noindex, follow";
    main = `<section class="page-head">${crumbs(["Accueil", "/"], ["Favoris"])}<h1>Mes favoris</h1><p class="lead">Vos favoris sont enregistrés dans ce navigateur. Ils restent après l’actualisation de la page.</p></section>
<section class="block" id="catalogue" aria-label="Favoris">${results(list, "")}<ul class="grid" id="grid"></ul>
<p id="favLoading" class="muted" role="status">Chargement…</p>
<div id="error" class="empty" role="alert" hidden><h2>Chargement impossible</h2><p>Vos favoris n’ont pas pu être récupérés. Vérifiez votre connexion puis réessayez.</p><button class="btn" id="retryBtn" type="button">Réessayer</button></div>
<div class="more"><button class="btn" id="moreBtn" type="button" hidden>Afficher plus</button></div>
<div id="favEmpty" class="empty fancy" hidden><svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6.5 5.3 5.3 0 0 1 21.3 12C19 16.4 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><h2>Aucun favori pour l’instant</h2><p>Touchez le cœur d’une ressource pour la garder ici et la retrouver plus tard.</p><a class="btn primary" href="/explorer">Explorer les ressources</a></div></section>`;
    ld = [org, site];
  } else if (kind === "category") {
    const i = INTRO[category] || { h: category, t: "" };
    title = `${i.h} en PSD, PNG et SVG — ${SITE}`;
    desc = trunc(`${i.t} Libres d’usage.`, 158);
    canonical = `${base}/c/${slug}`;
    main = `<section class="page-head">${crumbs(["Accueil", "/"], ["Catégories", "/categories"], [category])}<h1>${esc(i.h)}</h1><p class="lead">${esc(i.t)}</p></section><section class="block" id="catalogue">${toolbar({ ...meta, categories: [] }, {})}${results(list, resultLabel(list.total))}${grid(list.items, "grid")}${moreBlock(list)}</section>${collLinks(base)}`;
    ld = [org, site, { "@type": "CollectionPage", name: i.h, url: canonical, description: i.t, isPartOf: { "@id": base + "/#site" } }, itemList(list.items, canonical), crumbLd(["Accueil", base + "/"], ["Catégories", base + "/categories"], [category, canonical])];
  } else if (kind === "collection") {
    const c = ctx.collection;
    title = `${c.title} \u2014 ${SITE}`;
    desc = trunc(c.lead + " Libres d\u2019usage, sans inscription.", 158);
    canonical = `${base}/collections/${c.slug}`;
    main = `<section class="page-head">${crumbs(["Accueil", "/"], ["Collections", "/collections"], [c.h])}<h1>${esc(c.h)}</h1><p class="lead">${esc(c.lead)}</p></section><section class="block" id="catalogue">${results(list, resultLabel(list.total))}${grid(list.items, "grid")}${moreBlock(list)}</section><section class="block prose">${c.body.map((t) => `<p>${esc(t)}</p>`).join("")}<p><a class="btn" href="/explorer">Voir tout le catalogue</a></p></section>` + faqHtml(c.faq) + collLinks(base, c.slug);
    ld = [org, site, { "@type": "CollectionPage", name: c.h, url: canonical, description: c.lead, isPartOf: { "@id": base + "/#site" } }, itemList(list.items, canonical), faqLd(c.faq), crumbLd(["Accueil", base + "/"], ["Collections", base + "/collections"], [c.h, canonical])];
  } else if (kind === "photos") {
    title = `Photos libres de droits (CC0) à télécharger — ${SITE}`;
    desc = "Cherchez des photos libres de droits, en CC0 et domaine public : téléchargez-les ou ajoutez-les en un clic dans GratLab Studio. Crédit et source affichés.";
    canonical = base + "/photos";
    const topics = ["Afrique", "Marché", "Nature", "Ville", "Plage", "Nourriture", "Portrait", "Technologie", "Bureau", "Architecture", "Mode", "Texture", "Abstrait", "Sport"];
    main = `<section class="page-head">${crumbs(["Accueil", "/"], ["Photos libres"])}<h1>Photos libres de droits</h1><p class="lead">Des photos en CC0 et domaine public, trouvées en direct. Téléchargez-les ou ajoutez-les en un clic dans le Studio.</p></section>
<section class="block photos" id="photos" aria-label="Photos libres de droits">
<form class="pf" id="pf" role="search" autocomplete="off"><label class="sr" for="pq">Rechercher une photo</label><input id="pq" name="q" type="search" placeholder="Essayez « marché », « plage », « bureau »" enterkeyhint="search"><label class="sel"><span>Format</span><select id="po"><option value="">Tous</option><option value="wide">Paysage</option><option value="tall">Portrait</option><option value="square">Carré</option></select></label><label class="sel"><span>Type</span><select id="pt"><option value="photo">Photos</option><option value="illustration">Illustrations</option></select></label><button class="btn primary" type="submit">Rechercher</button></form>
<ul class="chips scroll" id="ptopics" aria-label="Thèmes">${topics.map((t) => `<li><button class="chip" type="button" data-q="${esc(t)}">${esc(t)}</button></li>`).join("")}</ul>
<p class="result-line" id="pstatus" role="status" aria-live="polite"></p>
<ul class="pgal" id="pg"></ul>
<div id="perr" class="empty" role="alert" hidden><h2>Recherche indisponible</h2><p id="perrText">La recherche de photos n’a pas répondu. Réessayez dans un instant.</p><button class="btn" id="pretry" type="button">Réessayer</button></div>
<div id="pempty" class="empty" role="status" hidden><h2>Aucune photo trouvée</h2><p>Essayez un autre mot, ou retirez le filtre de format.</p></div>
<div class="more"><button class="btn" id="pmore" type="button" hidden>Afficher plus</button></div>
<p class="note pnote2">Toutes les photos sont en CC0 ou domaine public : usage personnel et commercial autorisé, crédit non obligatoire mais affiché quand il existe. Les fichiers viennent de Openverse et Wikimedia Commons, GratLab n’en est pas l’auteur.</p>
</section>
<dialog id="pdlg" class="pdlg" aria-label="Détail de la photo"><button class="close" id="pclose" type="button" aria-label="Fermer">×</button><div class="pd-img"><img id="pdimg" alt="" src=""></div><div class="pd-side"><h2 id="pdtitle"></h2><p class="muted" id="pdcredit"></p><p class="actions-row"><a class="btn primary big" id="pdstudio" href="/studio/new">${ICON.edit}Utiliser dans le Studio</a></p><p class="actions-row"><a class="btn big" id="pddl" href="#" download>${ICON.dl}Télécharger</a></p><p class="actions-row two"><button class="btn" id="pdcopy" type="button">Copier le crédit</button><a class="btn" id="pdsrc" href="#" target="_blank" rel="noopener noreferrer">Voir la source</a></p><p class="lic" id="pdlic"></p></div></dialog>
<script src="/photos.js" defer></script>`;
    ld = [org, site, { "@type": "CollectionPage", name: "Photos libres de droits", url: canonical, description: desc, isPartOf: { "@id": base + "/#site" } }, crumbLd(["Accueil", base + "/"], ["Photos libres", canonical])];
  } else if (kind === "asset") {
    const a = asset, cs = slugify(a.category);
    title = `${a.title} — ${a.format.toUpperCase()} à télécharger | ${SITE}`;
    desc = trunc(a.description, 158);
    canonical = `${base}/a/${a.slug}`;
    og = absolute(base, a.format === "svg" ? a.thumb : a.preview);
    main = detail(a, meta, ctx.similar, ctx.dlError);
    ld = [org, site, {
      "@type": "ImageObject", name: a.title, description: a.description, contentUrl: absolute(base, a.preview), thumbnailUrl: absolute(base, a.thumb),
      encodingFormat: { psd: "image/vnd.adobe.photoshop", png: "image/png", svg: "image/svg+xml", jpg: "image/jpeg", webp: "image/webp" }[a.format],
      width: a.width, height: a.height, keywords: a.tags.join(", "), license: base + "/#licence", creator: { "@id": base + "/#org" },
      datePublished: a.createdAt, acquireLicensePage: canonical, isAccessibleForFree: true, inLanguage: "fr"
    }, crumbLd(["Accueil", base + "/"], [a.category, `${base}/c/${cs}`], [a.title, canonical])];
  } else {
    title = `Visuel introuvable — ${SITE}`;
    desc = HOME_DESC;
    canonical = base + "/";
    robotsTag = "noindex, follow";
    main = `<section class="page-head"><h1>Cette ressource n’existe plus</h1><p class="lead">Elle a peut-être été retirée. Voici les derniers ajouts.</p></section><section class="block">${grid(list.items.slice(0, 12))}</section>`;
  }
  const head = `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${robotsTag}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:site_name" content="${SITE}"><meta property="og:locale" content="fr_FR">
<meta property="og:type" content="${kind === "asset" ? "article" : "website"}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(og)}">${kind === "asset" ? `<meta property="og:image:alt" content="${esc(asset.title)}">` : '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(og)}">
${kind === "home" && list.items[0] ? `<link rel="preload" as="image" href="${esc(list.items[0].thumb)}" fetchpriority="high">` : ""}
<script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": ld })}<\/script>`;
  const f = ctx.filters || {};
  const boot = json({ collection: ctx.collection ? ctx.collection.slug : null, kind, category: kind === "explore" ? (f.category || null) : category || null, categorySlug: slug || null, assetId: asset ? asset.id : null, total: list.total, page: list.page, hasMore: list.hasMore, filters: kind === "explore" ? f : null, assetTitle: asset ? asset.title : null, assetSlug: asset ? asset.slug : null });
  const navCur = { home: "home", explore: "explore", category: "categories", categories: "categories", collections: "collections", collection: "collections", favorites: "favoris", photos: "photos" }[kind];
  let out = template.replace("/styles.css", `/styles.css?v=${V.css}`).replace("/app.js", `/app.js?v=${V.js}`).replace("<!--HEAD-->", () => head).replace("<!--MAIN-->", () => main).replace("<!--BOOT-->", () => `<script type="application/json" id="boot">${boot}<\/script>`)
    .replace("<!--NAVCATS-->", () => meta.categories.filter((c) => c.count > 0).map((c) => `<li><a href="/c/${c.slug}">${esc(c.name)}</a></li>`).join(""))
    .replace("<!--YEAR-->", String((/* @__PURE__ */ new Date()).getFullYear())).replace("<!--Q-->", () => esc(q));
  if (navCur) out = out.replace(`data-nav="${navCur}"`, `data-nav="${navCur}" aria-current="page"`);
  return out;
}
function sitemap(base, assets) {
  const { CATEGORIES } = require("./constants");
  const u = (loc, extra = "", lm) => `<url><loc>${esc(loc)}</loc>${lm ? `<lastmod>${new Date(lm).toISOString().slice(0, 10)}</lastmod>` : ""}${extra}</url>`;
  const latest = assets.reduce((m, a) => a.createdAt > m ? a.createdAt : m, assets[0] ? assets[0].createdAt : /* @__PURE__ */ new Date());
  const rows = [
    u(base + "/", "", latest),
    u(base + "/explorer", "", latest),
    u(base + "/categories", "", latest),
    u(base + "/collections", "", latest),
    u(base + "/photos", "", latest),
    ...CATEGORIES.filter((c) => assets.some((a) => a.category === c)).map((c) => u(`${base}/c/${slugify(c)}`, "", latest)),
    ...COLLECTIONS.map((c) => u(`${base}/collections/${c.slug}`, "", latest)),
    ...assets.map((a) => u(`${base}/a/${a.slug}`, `<image:image><image:loc>${esc(absolute(base, a.thumb))}</image:loc><image:title>${esc(a.title)}</image:title></image:image>`, a.createdAt))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.join("\n")}
</urlset>`;
}
const robots = (base) => `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin
Disallow: /favoris
Disallow: /studio

Sitemap: ${base}/sitemap.xml
`;
module.exports = { renderPage, sitemap, robots };
