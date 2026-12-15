"use strict";
const { slugify } = require("./constants");
const { COLLECTIONS, HOME_FAQ } = require("./collections");
const SITE = "GratLab Assets";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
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
function card(a, i) {
  const ratio = a.width && a.height ? `${a.width}/${a.height}` : "4/5";
  const eager = i < 4;
  return `<li class="card" data-id="${a.id}" style="--tint:${esc(a.color || "#e4e8e2")}">
<a href="/a/${esc(a.slug)}" class="card-link" data-id="${a.id}">
<span class="card-img" style="aspect-ratio:${ratio}"><img src="${esc(a.thumb)}" alt="${esc(a.title)} — ${esc(a.format.toUpperCase())}" width="${a.width || 640}" height="${a.height || 800}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>
<span class="card-meta"><span class="card-title">${esc(a.title)}</span><span class="fmt fmt-${esc(a.format)}">${esc(a.format.toUpperCase())}</span></span>
</a></li>`;
}
function cats(meta, active) {
  return meta.categories.filter((c) => c.count > 0).map((c) => `<a class="chip" href="/c/${c.slug}"${active === c.name ? ' aria-current="page"' : ""} data-cat="${esc(c.name)}">${esc(c.name)}</a>`).join("");
}
function collections(meta) {
  return meta.categories.filter((c) => c.count > 0).map((c, i) => {
    const [a, b] = c.covers;
    return `<li class="coll coll-${i % 4}"><a href="/c/${c.slug}" data-cat="${esc(c.name)}">
<span class="coll-imgs">${a ? `<img src="${esc(a)}" alt="" loading="lazy" decoding="async">` : ""}${b ? `<img src="${esc(b)}" alt="" loading="lazy" decoding="async">` : ""}</span>
<span class="coll-name">${esc(c.name)}</span><span class="coll-n">Voir la collection</span></a></li>`;
  }).join("");
}
function hero(meta, list) {
  const by = (c) => list.items.find((a) => a.category === c);
  const t = [by("Réseaux sociaux"), by("Print & papeterie"), by("Digital & web")].filter(Boolean);
  const pick = t.length === 3 ? t : list.items.slice(0, 3);
  const layer = (a, k) => a ? `<a class="stack-card s${k}" href="/a/${esc(a.slug)}" style="--tint:${esc(a.color)}"><img src="${esc(a.thumb)}" alt="${esc(a.title)}" width="${a.width}" height="${a.height}" fetchpriority="high" decoding="async"></a>` : "";
  return `<section class="hero" aria-labelledby="h1">
<div class="hero-copy">
<h1 id="h1">Des modèles propres, qui s’ouvrent en calques.</h1>
<p class="lead">Posts, affiches, cartes de visite, menus, CV et mockups à personnaliser dans Photoshop, avec textes modifiables. Libres d’usage, sans inscription.</p>
<form class="hero-search" role="search" action="/" method="get" autocomplete="off">
<label class="sr" for="q2">Rechercher un visuel</label>
<input id="q2" name="q" type="search" placeholder="Essayez « téléphone », « story », « affiche »" enterkeyhint="search">
<button class="btn primary" type="submit">Chercher</button>
</form>
<p class="hero-stats">PSD à calques, PNG et SVG · Libres d’usage</p>
</div>
<div class="stack" aria-hidden="false">${layer(pick[2], 3)}${layer(pick[1], 2)}${layer(pick[0], 1)}</div>
</section>
<div class="marquee" aria-hidden="true"><div class="marquee-track">${[0, 1].map(() => ["Affiches", "Mockups", "Cartes de visite", "Menus", "CV", "Factures", "Certificats", "Bannières", "Icônes", "Miniatures", "PSD à calques"].map((w) => `<span>${w}</span>`).join("")).join("")}</div></div>`;
}
const LICENCE = `<section class="trio" aria-label="Ce que vous obtenez">
<div><h2>Des calques, pas des images à plat</h2><p>Les fichiers PSD gardent chaque texte, forme et écran sur son propre calque. Vous changez ce que vous voulez, le reste ne bouge pas.</p></div>
<div><h2>Libres d’usage</h2><p>Projets personnels ou commerciaux, pour vous ou pour un client. Pas de compte à créer, pas de crédit à acheter.</p></div>
<div><h2>Créés pour ce site</h2><p>Chaque visuel est dessiné pour GratLab Assets. Aucune photo volée, aucun logo de marque, aucune surprise de droits.</p></div>
</section>`;
function detail(a, meta) {
  const layers = (a.description.match(/calques? : ([^.]+)\./) || [])[1];
  return `<article class="detail" itemscope itemtype="https://schema.org/ImageObject">
<nav class="crumbs" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/c/${slugify(a.category)}">${esc(a.category)}</a></nav>
<div class="detail-grid">
<div class="detail-media" style="--tint:${esc(a.color)}"><img src="${esc(a.preview)}" alt="${esc(a.title)}" width="${a.width}" height="${a.height}" fetchpriority="high" itemprop="contentUrl"></div>
<div class="detail-info">
<h1 itemprop="name">${esc(a.title)}</h1>
<p class="detail-desc" itemprop="description">${esc(a.description)}</p>
<dl class="specs"><div><dt>Format</dt><dd>${esc(a.format.toUpperCase())}</dd></div><div><dt>Dimensions</dt><dd>${a.width}×${a.height} px</dd></div><div><dt>Poids</dt><dd>${mb(a.size)}</dd></div><div><dt>Téléchargements</dt><dd>${a.downloads}</dd></div></dl>
${layers ? `<h2 class="sub">Calques</h2><ul class="layers">${layers.split(", ").map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}
<p class="actions-row"><a class="btn primary big" href="/api/assets/${a.id}/download" rel="nofollow" download>Télécharger en ${esc(a.format.toUpperCase())}</a></p>
<ul class="tags">${a.tags.map((t) => `<li><a href="/?q=${encodeURIComponent(t)}">${esc(t)}</a></li>`).join("")}</ul>
</div></div></article>`;
}
function renderPage(template, ctx) {
  const { kind, base, meta, list, asset, category, slug } = ctx;
  let title, desc, canonical, og = absolute(base, "/og.png"), robotsTag = "index, follow, max-image-preview:large", ld = [];
  let main = "";
  const org = { "@type": "Organization", "@id": base + "/#org", name: SITE, url: base + "/", logo: base + "/favicon.svg" };
  const site = { "@type": "WebSite", "@id": base + "/#site", url: base + "/", name: SITE, inLanguage: "fr", publisher: { "@id": base + "/#org" }, potentialAction: { "@type": "SearchAction", target: base + "/?q={search_term_string}", "query-input": "required name=search_term_string" } };
  const grid = (items) => `<ul class="grid" id="grid">${items.map(card).join("")}</ul>`;
  const filters = (active) => `<div class="filters" id="filters"><nav class="chips" id="chips" aria-label="Catégories"><a class="chip" href="/"${!active ? ' aria-current="page"' : ""} data-cat="">Tout</a>${cats(meta, active)}</nav>
<div class="selects"><label class="sel"><span class="sr">Format</span><select id="format"><option value="">Tous formats</option>${meta.formats.map((f) => `<option value="${esc(f.name)}">${esc(f.name.toUpperCase())}</option>`).join("")}</select></label>
<label class="sel"><span class="sr">Tri</span><select id="sort"><option value="recent">Récents</option><option value="popular">Plus téléchargés</option><option value="liked">Plus aimés</option></select></label></div></div>`;
  const more = (l) => `<div class="more"><p class="result-line" id="resultLine" aria-live="polite"></p><button class="btn" id="moreBtn" ${l.hasMore ? "" : "hidden"}>Voir plus</button></div>
<div id="empty" class="empty" hidden><p><strong>Aucun résultat.</strong></p><p>Essayez un autre mot ou retirez un filtre.</p><button class="btn" id="resetBtn">Tout afficher</button></div>`;
  const itemList = (items, url) => ({ "@type": "ItemList", url, numberOfItems: items.length, itemListElement: items.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${base}/a/${a.slug}`, name: a.title, image: absolute(base, a.thumb) })) });
  if (kind === "home") {
    title = `${SITE} — Mockups, modèles et visuels en PSD, PNG et SVG`;
    desc = HOME_DESC;
    canonical = base + "/";
    main = hero(meta, list) + `<section class="block" aria-labelledby="hc"><h2 id="hc">Parcourir par famille</h2><ul class="colls">${collections(meta)}</ul></section><section class="block" id="catalogue" aria-labelledby="hl"><h2 id="hl">Tous les visuels</h2>${filters(null)}${grid(list.items)}${more(list)}</section>` + collLinks(base) + LICENCE + faqHtml(HOME_FAQ);
    ld = [org, site, itemList(list.items, canonical), faqLd(HOME_FAQ)];
  } else if (kind === "category") {
    const i = INTRO[category] || { h: category, t: "" };
    title = `${i.h} en PSD, PNG et SVG — ${SITE}`;
    desc = trunc(`${i.t} Libres d’usage.`, 158);
    canonical = `${base}/c/${slug}`;
    main = `<section class="page-head"><nav class="crumbs" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><span>${esc(category)}</span></nav><h1>${esc(i.h)}</h1><p class="lead">${esc(i.t)}</p></section><section class="block" id="catalogue">${filters(category)}${grid(list.items)}${more(list)}</section>${collLinks(base)}`;
    ld = [
      org,
      site,
      { "@type": "CollectionPage", name: i.h, url: canonical, description: i.t, isPartOf: { "@id": base + "/#site" } },
      itemList(list.items, canonical),
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: base + "/" }, { "@type": "ListItem", position: 2, name: category, item: canonical }] }
    ];
  } else if (kind === "collection") {
    const c = ctx.collection;
    title = `${c.title} \u2014 ${SITE}`;
    desc = trunc(c.lead + " Libres d\u2019usage, sans inscription.", 158);
    canonical = `${base}/collections/${c.slug}`;
    main = `<section class="page-head"><nav class="crumbs" aria-label="Fil d\u2019Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><span>${esc(c.h)}</span></nav><h1>${esc(c.h)}</h1><p class="lead">${esc(c.lead)}</p></section><section class="block" id="catalogue">${grid(list.items)}</section><section class="block prose">${c.body.map((t) => `<p>${esc(t)}</p>`).join("")}<p><a class="btn" href="/">Voir tout le catalogue</a></p></section>` + faqHtml(c.faq) + collLinks(base, c.slug);
    ld = [
      org,
      site,
      { "@type": "CollectionPage", name: c.h, url: canonical, description: c.lead, isPartOf: { "@id": base + "/#site" } },
      itemList(list.items, canonical),
      faqLd(c.faq),
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: base + "/" }, { "@type": "ListItem", position: 2, name: c.h, item: canonical }] }
    ];
  } else if (kind === "asset") {
    const a = asset, cs = slugify(a.category);
    title = `${a.title} — ${a.format.toUpperCase()} à télécharger | ${SITE}`;
    desc = trunc(a.description, 158);
    canonical = `${base}/a/${a.slug}`;
    og = absolute(base, a.format === "svg" ? a.thumb : a.preview);
    const similar = list.items.filter((x) => x.category === a.category && x.id !== a.id).slice(0, 8);
    main = detail(a, meta) + (similar.length ? `<section class="block" aria-labelledby="hs"><h2 id="hs">Dans la même famille</h2>${grid(similar)}</section>` : "");
    ld = [org, site, {
      "@type": "ImageObject",
      name: a.title,
      description: a.description,
      contentUrl: absolute(base, a.preview),
      thumbnailUrl: absolute(base, a.thumb),
      encodingFormat: { psd: "image/vnd.adobe.photoshop", png: "image/png", svg: "image/svg+xml", jpg: "image/jpeg", webp: "image/webp" }[a.format],
      width: a.width,
      height: a.height,
      keywords: a.tags.join(", "),
      license: base + "/#licence",
      creator: { "@id": base + "/#org" },
      datePublished: a.createdAt,
      acquireLicensePage: canonical,
      isAccessibleForFree: true,
      inLanguage: "fr"
    }, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: base + "/" }, { "@type": "ListItem", position: 2, name: a.category, item: `${base}/c/${cs}` }, { "@type": "ListItem", position: 3, name: a.title, item: canonical }] }];
  } else {
    title = `Visuel introuvable — ${SITE}`;
    desc = HOME_DESC;
    canonical = base + "/";
    robotsTag = "noindex, follow";
    main = `<section class="page-head"><h1>Ce visuel n’existe plus</h1><p class="lead">Il a peut-être été retiré. Voici les derniers ajouts.</p></section><section class="block">${grid(list.items.slice(0, 12))}</section>`;
  }
  const head = `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${robotsTag}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:site_name" content="${SITE}"><meta property="og:locale" content="fr_FR">
<meta property="og:type" content="${kind === "asset" ? "article" : "website"}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(og)}">
${kind === "home" ? `<link rel="preload" as="image" href="${esc(list.items[0] ? list.items[0].thumb : "/og.png")}" fetchpriority="high">` : ""}
<script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": ld })}<\/script>`;
  const boot = json({ kind, category: category || null, categorySlug: slug || null, assetId: asset ? asset.id : null, total: list.total, page: list.page, hasMore: list.hasMore, meta: { uploadEnabled: meta.uploadEnabled, categories: meta.categories.map((c) => ({ name: c.name, slug: c.slug })) } });
  return template.replace("<!--HEAD-->", head).replace("<!--MAIN-->", main).replace("<!--BOOT-->", `<script type="application/json" id="boot">${boot}<\/script>`).replace("<!--NAVCATS-->", meta.categories.filter((c) => c.count > 0).map((c) => `<li><a href="/c/${c.slug}">${esc(c.name)}</a></li>`).join("")).replace("<!--YEAR-->", String((/* @__PURE__ */ new Date()).getFullYear()));
}
function sitemap(base, assets) {
  const { CATEGORIES } = require("./constants");
  const u = (loc, extra = "", lm) => `<url><loc>${esc(loc)}</loc>${lm ? `<lastmod>${new Date(lm).toISOString().slice(0, 10)}</lastmod>` : ""}${extra}</url>`;
  const latest = assets.reduce((m, a) => a.createdAt > m ? a.createdAt : m, assets[0] ? assets[0].createdAt : /* @__PURE__ */ new Date());
  const rows = [
    u(base + "/", "", latest),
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

Sitemap: ${base}/sitemap.xml
`;
module.exports = { renderPage, sitemap, robots };
