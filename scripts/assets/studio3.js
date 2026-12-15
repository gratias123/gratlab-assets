"use strict";
const { rect, circle, paragraph, measure, shadowDef } = require("./lib");
const { grad, ring, star, sparkle, poly } = require("./kit");
const { C, grain, GRAIN_DEF, hl, arcs, dots, halftone, brandMark, arrowR, SY, SE, BE, DM, BR } = require("./studio").helpers;

const fit = (strs, o, maxW, size) => {
  let z = size;
  while (z > 20 && Math.max(...strs.map((t) => measure(t, { ...o, size: z }))) > maxW) z -= 2;
  return z;
};
const DIG = "Digital & web", BRAND = "Logos & Branding", SOC = "Réseaux sociaux";
const P = (t, cat, fn, a, tags, d) => [t, cat, fn, a, tags, d];

const silhouette = (cx, cy, s, c) => `<g transform="translate(${cx} ${cy}) scale(${s})"><circle cx="0" cy="-120" r="86" fill="${c}"/><path d="M-210 200 C-210 40 -120 -10 0 -10 C120 -10 210 40 210 200Z" fill="${c}"/></g>`;

function miniature({ c, lines, badge, tag }) {
  const p = C[c];
  const W = 1280, H = 720;
  const z = fit(lines, { fam: "bebas" }, 700, 170);
  return {
    w: W, h: H, defs: GRAIN_DEF + grad("yg", p.bg, p.soft, 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#yg)") + grain(W, H, 0.2) },
      { name: "Formes", svg: halftone(1010, 180, 360, 22, p.a, 0.5) + `<polygon points="720,720 1280,260 1280,720" fill="${p.a}" opacity=".95"/>` + circle(1130, 560, 120, p.b, 'opacity=".9"') },
      { name: "Portrait (à remplacer)", svg: silhouette(960, 560, 1.7, p.soft) + `<path d="M960 720 L760 720 C770 600 860 520 960 520 C1060 520 1150 600 1160 720Z" fill="${p.ink}" opacity=".08"/>` },
      { name: "Titre (modifiable)", svg: lines.map((l, i) => BE(l, { x: 70, y: 262 + i * z * 0.9, size: z, fill: i === lines.length - 1 ? p.a : p.ink })).join("") },
      { name: "Étiquette (modifiable)", svg: rect(70, 56, measure(tag, { fam: "sans", weight: 700, size: 32, ls: 3 }) + 56, 64, p.a, 12) + DM(tag, { x: 98, y: 98, size: 32, weight: 700, fill: p.bg, ls: 3 }) },
      { name: "Pastille (modifiable)", svg: circle(1170, 120, 78, p.ink) + BR(badge, { x: 1170, y: 140, size: 56, weight: 800, fill: p.bg, anchor: "middle" }) },
      { name: "Appel (modifiable)", svg: rect(70, 624, 360, 70, p.ink, 35) + DM("Regarder maintenant", { x: 250, y: 671, size: 30, weight: 700, fill: p.bg, anchor: "middle" }) }
    ]
  };
}

function linkedin({ c, name, job, services }) {
  const p = C[c];
  const W = 1584, H = 396;
  return {
    w: W, h: H, defs: GRAIN_DEF + grad("lg", p.bg, p.soft, 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#lg)") + grain(W, H, 0.2) },
      { name: "Motif", svg: arcs(1400, 200, 90, 46, 9, p.a, 2, 0.45) + circle(1400, 200, 66, p.a) + dots(900, 60, 14, 2, 26, 3, p.ink, 0.25) },
      { name: "Nom et fonction (modifiable)", svg: SY(name, { x: 470, y: 170, size: 66, weight: 800, fill: p.ink }) + DM(job, { x: 472, y: 224, size: 32, weight: 500, fill: p.a }) },
      { name: "Services (modifiable)", svg: services.map((s, i) => { const x0 = 472 + services.slice(0, i).reduce((a, t) => a + measure(t, { fam: "sans", weight: 600, size: 26 }) + 76, 0); const w = measure(s, { fam: "sans", weight: 600, size: 26 }) + 44; return rect(x0, 276, w, 56, "none", 28, `stroke="${p.mute}" stroke-width="2"`) + DM(s, { x: x0 + w / 2, y: 313, size: 26, weight: 600, fill: p.ink, anchor: "middle" }); }).join("") },
      { name: "Zone photo de profil", svg: `<circle cx="210" cy="396" r="150" fill="none" stroke="${p.mute}" stroke-width="2" stroke-dasharray="10 10" opacity=".5"/>` }
    ]
  };
}

function couverture({ c, line1, line2, sub }) {
  const p = C[c];
  const W = 1640, H = 624;
  const z = fit([line1, line2], { fam: "syne", weight: 800 }, 900, 96);
  return {
    w: W, h: H, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grain(W, H, 0.2) },
      { name: "Formes", svg: circle(1400, 330, 300, p.soft) + circle(1400, 330, 200, p.a) + circle(1250, 520, 90, p.b, 'opacity=".9"') + sparkle(1100, 120, 40, p.ink) },
      { name: "Marque", svg: brandMark(100, 90, p.a, p.b, 54) + DM("maison aurea", { x: 190, y: 128, size: 36, weight: 700, fill: p.ink }) },
      { name: "Titre (modifiable)", svg: SY(line1, { x: 100, y: 330, size: z, weight: 800, fill: p.ink }) + SY(line2, { x: 100, y: 330 + z * 1.12, size: z, weight: 800, fill: p.a }) },
      { name: "Sous-titre (modifiable)", svg: DM(sub, { x: 102, y: 330 + z * 1.12 + 70, size: 34, weight: 500, fill: p.mute }) }
    ]
  };
}

function brandBoard({ c, name, slogan }) {
  const p = C[c];
  const W = 1920, H = 1080;
  const board = "#F6F4EF";
  const sw = [[p.bg, "Principal"], [p.a, "Accent"], [p.b, "Soutien"], [p.soft, "Profondeur"], [board, "Fond clair"]];
  return {
    w: W, h: H, defs: GRAIN_DEF + shadowDef("bs", 16, 18, 0.18),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "#E7E4DD") + grain(W, H, 0.1) },
      { name: "Logo principal", svg: rect(60, 60, 860, 560, p.bg, 28) + brandMark(150, 250, p.a, p.b, 130) + BR(name, { x: 350, y: 360, size: 96, weight: 800, fill: p.ink }) + DM(slogan, { x: 352, y: 420, size: 32, weight: 500, fill: p.mute }) },
      { name: "Palette", svg: sw.map(([col, label], i) => `<g filter="url(#bs)">${rect(960 + i * 188, 60, 168, 340, col, 22)}</g>` + DM(label, { x: 976 + i * 188, y: 350, size: 24, weight: 700, fill: col === board || col === p.a ? "#14181F" : p.ink }) + DM(col.toUpperCase(), { x: 976 + i * 188, y: 380, size: 22, weight: 500, fill: col === board || col === p.a ? "#14181F" : p.ink, opacity: 0.8 })).join("") },
      { name: "Typographies", svg: rect(960, 430, 900, 190, "#FFFFFF", 22) + SY("Aa", { x: 1000, y: 556, size: 96, weight: 800, fill: "#14181F" }) + DM("Titres · Syne Bold", { x: 1330, y: 514, size: 30, weight: 700, fill: "#14181F" }) + DM("Texte · DM Sans Regular", { x: 1330, y: 560, size: 30, weight: 400, fill: "#333" }) + DM("ABCDEFGHIJKLM  0123456789", { x: 1330, y: 604, size: 24, weight: 500, fill: "#8A8F98" }) },
      { name: "Application carte", svg: `<g filter="url(#bs)">${rect(60, 660, 560, 320, p.a, 20)}</g>` + brandMark(100, 700, p.bg, p.b, 54) + BR(name, { x: 100, y: 930, size: 40, weight: 800, fill: p.bg }) },
      { name: "Application sac", svg: `<g filter="url(#bs)">${rect(670, 700, 300, 280, p.bg, 12)}<path d="M740 700 C740 640 900 640 900 700" fill="none" stroke="${p.bg}" stroke-width="14"/></g>` + brandMark(750, 790, p.a, p.b, 60) + DM(name, { x: 820, y: 900, size: 28, weight: 700, fill: p.ink, anchor: "middle" }) },
      { name: "Application réseaux", svg: `<g filter="url(#bs)">${circle(1160, 820, 140, p.bg)}</g>` + brandMark(1110, 790, p.a, p.b, 80) + `<g filter="url(#bs)">${rect(1340, 680, 520, 300, "#FFFFFF", 22)}</g>` + circle(1396, 740, 28, p.bg) + DM(name, { x: 1440, y: 750, size: 26, weight: 700, fill: "#14181F" }) + rect(1376, 790, 448, 150, p.soft, 12) + DM("Publication à la une", { x: 1600, y: 874, size: 26, weight: 600, fill: p.ink, anchor: "middle" }) },
      { name: "Titre de la planche (modifiable)", svg: DM("PLANCHE DE MARQUE  ·  v1.0", { x: 1860, y: 1040, size: 22, weight: 700, fill: "#8A8F98", anchor: "end", ls: 5 }) }
    ]
  };
}

function recrutement({ c, role, tags, perks }) {
  const p = C[c];
  const W = 1080, H = 1350;
  const z = fit([role], { fam: "syne", weight: 800 }, 912, 104);
  return {
    w: W, h: H, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grain(W, H, 0.2) },
      { name: "Formes", svg: circle(940, 220, 260, p.soft) + circle(940, 220, 150, p.a) + arcs(940, 220, 190, 36, 4, p.a, 2, 0.35) },
      { name: "Marque", svg: brandMark(84, 84, p.a, p.b, 46) + DM("maison aurea", { x: 168, y: 118, size: 34, weight: 700, fill: p.ink }) },
      { name: "Accroche (modifiable)", svg: SE("Nous recrutons", { x: 84, y: 520, size: 120, fill: p.a }) + SY(role, { x: 84, y: 640, size: z, weight: 800, fill: p.ink }) },
      { name: "Contrat (modifiable)", svg: tags.map((t, i) => { const x0 = 84 + tags.slice(0, i).reduce((a, s) => a + measure(s, { fam: "sans", weight: 700, size: 30 }) + 100, 0); const w = measure(t, { fam: "sans", weight: 700, size: 30 }) + 56; return rect(x0, 700, w, 64, "none", 32, `stroke="${p.ink}" stroke-width="2"`) + DM(t, { x: x0 + w / 2, y: 742, size: 30, weight: 700, fill: p.ink, anchor: "middle" }); }).join("") },
      { name: "Avantages (modifiable)", svg: perks.map((t, i) => circle(100, 860 + i * 76 - 10, 10, p.a) + DM(t, { x: 130, y: 860 + i * 76, size: 36, weight: 500, fill: p.ink })).join("") },
      { name: "Bouton (modifiable)", svg: rect(84, 1150, 912, 100, p.a, 50) + DM("Postulez sur recrutement@aurea.bj", { x: 540, y: 1214, size: 38, weight: 700, fill: p.bg, anchor: "middle" }) }
    ]
  };
}

module.exports = {
  list: [
    P("Miniature YouTube — Nuit", DIG, miniature, { c: "nuit", lines: ["CRÉER SA", "BOUTIQUE", "EN LIGNE"], badge: "2027", tag: "TUTO COMPLET" }, ["miniature", "youtube", "tutoriel", "vidéo"], "Miniature YouTube 1280×720 : titre géant sur trois lignes, étiquette, pastille et zone de portrait à remplacer."),
    P("Miniature YouTube — Cobalt", DIG, miniature, { c: "cobalt", lines: ["VENDRE", "SUR", "INSTAGRAM"], badge: "#1", tag: "MÉTHODE SIMPLE" }, ["miniature", "youtube", "marketing", "vidéo"], "Miniature YouTube au bleu cobalt, avec titre en grandes capitales et zone de portrait."),
    P("Bannière LinkedIn — Nuit", DIG, linkedin, { c: "nuit", name: "Awa Diallo", job: "Directrice artistique · Branding & design éditorial", services: ["Identité visuelle", "Direction artistique", "Édition"] }, ["bannière", "linkedin", "profil", "branding"], "Bannière LinkedIn 1584×396 avec nom, fonction, services et zone libre pour la photo de profil."),
    P("Bannière LinkedIn — Forêt", DIG, linkedin, { c: "foret", name: "Marc Adjovi", job: "Développeur full-stack · Produits web & mobile", services: ["React", "Node.js", "Paiement mobile"] }, ["bannière", "linkedin", "développeur", "profil"], "Bannière LinkedIn aux tons forêt pour un développeur ou un freelance."),
    P("Couverture Facebook — Prune", DIG, couverture, { c: "prune", line1: "Beauté naturelle", line2: "du Bénin", sub: "Soins, huiles et rituels 100 % locaux · Livraison partout" }, ["couverture", "facebook", "boutique", "page"], "Couverture de page Facebook 1640×624 : titre sur deux lignes, marque et formes décoratives."),
    P("Couverture Facebook — Cobalt", DIG, couverture, { c: "cobalt", line1: "Agence créative", line2: "& digitale", sub: "Branding · Sites web · Réseaux sociaux · Cotonou" }, ["couverture", "facebook", "agence", "page"], "Couverture Facebook pour agence ou studio, aux tons cobalt."),
    P("Planche de marque — Nuit et or", BRAND, brandBoard, { c: "nuit", name: "aurea", slogan: "Beauté naturelle, d’ici" }, ["branding", "identité visuelle", "charte graphique", "logo"], "Planche de marque 1920×1080 : logo, palette, typographies et applications (carte, sac, réseaux sociaux)."),
    P("Planche de marque — Forêt", BRAND, brandBoard, { c: "foret", name: "verdura", slogan: "Cultivons mieux, ensemble" }, ["branding", "identité visuelle", "charte graphique", "logo"], "Planche de présentation d’identité visuelle aux tons forêt, avec applications."),
    P("Annonce Recrutement — Prune", SOC, recrutement, { c: "prune", role: "Community manager", tags: ["CDI", "Cotonou", "Temps plein"], perks: ["Salaire selon profil", "Équipe jeune et créative", "Formation continue", "Télétravail 2 jours"] }, ["recrutement", "offre d’emploi", "linkedin", "annonce"], "Annonce de recrutement 1080×1350 : poste, contrat, avantages et bouton de candidature."),
    P("Annonce Recrutement — Forêt", SOC, recrutement, { c: "foret", role: "Développeur web", tags: ["CDD", "Porto-Novo", "Hybride"], perks: ["Projets variés", "Matériel fourni", "Prime de résultat", "Mentorat senior"] }, ["recrutement", "offre d’emploi", "développeur", "annonce"], "Annonce d’offre d’emploi aux tons forêt, avec avantages et bouton de candidature.")
  ]
};
