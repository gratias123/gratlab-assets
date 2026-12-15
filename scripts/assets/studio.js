"use strict";
const { text, rect, circle, paragraph, measure, rng, shadowDef } = require("./lib");
const { grad, poly, star, ring, sparkle } = require("./kit");

const SY = (s, o) => text(s, { fam: "syne", ...o });
const SE = (s, o) => text(s, { fam: "serif", ...o });
const BE = (s, o) => text(s, { fam: "bebas", ...o });
const DM = (s, o) => text(s, { fam: "sans", ...o });
const GR = (s, o) => text(s, { fam: "grot", ...o });
const BR = (s, o) => text(s, { fam: "brico", ...o });

const C = {
  nuit: { bg: "#0C1226", ink: "#F4EFE6", a: "#E9C46A", b: "#5B6CFF", soft: "#1B2547", mute: "#9AA3C7" },
  foret: { bg: "#0E3B2E", ink: "#F1F4E8", a: "#D9F36B", b: "#FF7F50", soft: "#16503F", mute: "#9CC4B0" },
  cobalt: { bg: "#1F3BFF", ink: "#FFFFFF", a: "#FFC2B0", b: "#0A1560", soft: "#3B55FF", mute: "#C7D0FF" },
  prune: { bg: "#3B0F3F", ink: "#FFF1F6", a: "#FF8FB8", b: "#F9C74F", soft: "#561A5B", mute: "#D9A8CF" },
  papier: { bg: "#F2EFE9", ink: "#14181F", a: "#E5322D", b: "#1F3BFF", soft: "#E4DFD5", mute: "#6C6F76" }
};

const fitSize = (strs, o, maxW, size) => {
  let z = size;
  while (z > 20 && Math.max(...strs.map((t) => measure(t, { ...o, size: z }))) > maxW) z -= 2;
  return z;
};
const grain = (w, h, op = 0.16) => `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${op}"/>`;
const GRAIN_DEF = `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.35"/></filter>`;
const hl = (x, y, w, c, h = 2, op = 1) => rect(x, y, w, h, c, 0, `opacity="${op}"`);
const arcs = (cx, cy, r0, step, n, c, sw, op) => Array.from({ length: n }, (_, i) => ring(cx, cy, r0 + i * step, c, sw, op)).join("");
const dots = (x, y, cols, rows, gap, r, c, op = 1) => {
  let s = "";
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += circle(x + i * gap, y + j * gap, r, c, `opacity="${op}"`);
  return s;
};
const halftone = (cx, cy, R, gap, c, op = 1) => {
  let s = "";
  for (let y = cy - R; y <= cy + R; y += gap) {
    for (let x = cx - R; x <= cx + R; x += gap) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > R) continue;
      const r = gap * 0.5 * (1 - d / R) * 1.05;
      if (r > 0.6) s += circle(x, y, r, c, `opacity="${op}"`);
    }
  }
  return s;
};
const brandMark = (x, y, c, c2, size = 44) => circle(x + size / 2, y + size / 2, size / 2, c) + circle(x + size * 0.78, y + size / 2, size / 2, c2, 'opacity=".9"');
const arrowR = (x, y, len, c, sw = 4) => `<path d="M${x} ${y} H${x + len} M${x + len - 16} ${y - 16} L${x + len} ${y} L${x + len - 16} ${y + 16}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- Réseaux sociaux ---------- */
function carrousel({ c, num, lines, sub, tag }) {
  const p = C[c];
  const W = 1080, H = 1350;
  const ts = fitSize(lines, { fam: "syne", weight: 800 }, 912, 108);
  const title = lines.map((l, i) => SY(l, { x: 84, y: 760 + i * ts * 1.1, size: ts, weight: 800, fill: p.ink })).join("");
  return {
    w: W, h: H, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grain(W, H, 0.22) },
      { name: "Cercles décoratifs", svg: arcs(930, 1230, 150, 70, 6, p.soft, 2, 1) + circle(930, 1230, 110, p.a) },
      { name: "Chiffre", svg: SY(num, { x: 1010, y: 500, size: 560, weight: 800, fill: p.a, anchor: "end" }) },
      { name: "Marque", svg: brandMark(84, 84, p.a, p.b, 46) + DM("atelier nova", { x: 168, y: 118, size: 34, weight: 700, fill: p.ink }) },
      { name: "Titre (modifiable)", svg: title },
      { name: "Sous-titre (modifiable)", svg: DM(sub, { x: 84, y: 760 + lines.length * ts * 1.1 + 10, size: 38, weight: 400, fill: p.mute }) },
      { name: "Appel à glisser", svg: rect(84, 1196, 292, 84, p.a, 42) + DM(tag, { x: 84 + 40, y: 1248, size: 32, weight: 700, fill: p.bg }) + arrowR(84 + 220, 1238, 36, p.bg, 4) }
    ]
  };
}

function bottle(x, y, s, body, cap, label, ink) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<rect x="-40" y="-330" width="80" height="70" rx="12" fill="${cap}"/><rect x="-40" y="-330" width="80" height="14" rx="7" fill="#fff" opacity=".25"/>` +
    `<path d="M-30 -262 H30 V-230 C70 -210 100 -170 100 -110 V90 C100 130 70 160 30 160 H-30 C-70 160 -100 130 -100 90 V-110 C-100 -170 -70 -210 -30 -230Z" fill="url(#bt)"/>` +
    `<path d="M-84 -90 C-84 -150 -60 -190 -26 -214" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/>` +
    `<rect x="-70" y="-60" width="140" height="150" rx="10" fill="${label}"/><rect x="-50" y="-30" width="100" height="6" fill="${ink}" opacity=".85"/><rect x="-50" y="-12" width="64" height="4" fill="${ink}" opacity=".5"/><rect x="-50" y="52" width="100" height="4" fill="${ink}" opacity=".4"/></g>`;
}

function promo({ c, kicker, title, price, cta }) {
  const p = C[c];
  const W = 1080, H = 1350;
  return {
    w: W, h: H, defs: GRAIN_DEF + shadowDef("shp", 40, 38, 0.28) + `<linearGradient id="bt" x1="0" x2="1"><stop offset="0" stop-color="${p.b}"/><stop offset=".55" stop-color="${p.soft}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>`,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grain(W, H, 0.2) },
      { name: "Soleil", svg: circle(540, 640, 400, p.soft) + circle(540, 640, 300, p.a, 'opacity=".9"') },
      { name: "Éclats", svg: sparkle(170, 330, 40, p.ink) + sparkle(900, 250, 28, p.ink, 0.8) + sparkle(930, 860, 36, p.ink, 0.9) + dots(100, 1000, 6, 4, 22, 3, p.ink, 0.35) },
      { name: "Produit", svg: `<g filter="url(#shp)">${bottle(540, 810, 1.55, p.b, p.ink, "#F6F1E7", "#222")}</g>` },
      { name: "Accroche (modifiable)", svg: DM(kicker, { x: 540, y: 150, size: 32, weight: 700, fill: p.a, anchor: "middle", ls: 6 }) + SE(title, { x: 540, y: 262, size: 120, fill: p.ink, anchor: "middle" }) },
      { name: "Prix", svg: circle(870, 620, 110, p.ink) + DM("dès", { x: 870, y: 590, size: 28, weight: 600, fill: p.bg, anchor: "middle" }) + BR(price, { x: 870, y: 660, size: 64, weight: 800, fill: p.bg, anchor: "middle" }) },
      { name: "Bouton (modifiable)", svg: rect(250, 1160, 580, 92, p.a, 46) + DM(cta, { x: 540, y: 1218, size: 36, weight: 700, fill: p.bg, anchor: "middle" }) },
      { name: "Contact (modifiable)", svg: DM("maison-aurea.com  ·  Livraison partout au Bénin", { x: 540, y: 1296, size: 26, weight: 500, fill: p.mute, anchor: "middle" }) }
    ]
  };
}

function citationEdito({ c, quote, hi, who, role }) {
  const p = C[c];
  const W = 1080, H = 1080;
  const light = c === "papier";
  const q = paragraph(quote, { x: 110, y: 470, maxW: 860, size: 104, lh: 1.14, fam: "serif", fill: p.ink });
  return {
    w: W, h: H, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grain(W, H, light ? 0.12 : 0.2) },
      { name: "Cadre", svg: `<rect x="48" y="48" width="${W - 96}" height="${H - 96}" fill="none" stroke="${p.ink}" stroke-width="2" opacity=".35"/>` },
      { name: "Guillemets", svg: SE("“", { x: 96, y: 400, size: 420, fill: p.a }) },
      { name: "Citation (modifiable)", svg: q.svg },
      { name: "Signature", svg: circle(140, 900, 46, p.a) + BR(who[0], { x: 140, y: 918, size: 50, weight: 800, fill: p.bg, anchor: "middle" }) },
      { name: "Auteur (modifiable)", svg: BR(who, { x: 214, y: 898, size: 38, weight: 700, fill: p.ink }) + DM(role, { x: 214, y: 944, size: 28, weight: 400, fill: p.mute }) },
      { name: "Repère", svg: DM("@atelier.nova", { x: 970, y: 944, size: 28, weight: 500, fill: p.mute, anchor: "end" }) }
    ]
  };
}

function storyEvent({ c, day, month, title, place, lineup }) {
  const p = C[c];
  const W = 1080, H = 1920;
  return {
    w: W, h: H, defs: GRAIN_DEF + grad("sg", p.bg, p.soft, 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#sg)") + grain(W, H, 0.2) },
      { name: "Demi-teinte", svg: halftone(900, 360, 420, 26, p.a, 0.55) },
      { name: "Date", svg: BE(day, { x: 80, y: 560, size: 520, fill: p.ink }) + BE(month, { x: 92, y: 760, size: 180, fill: p.a, ls: 6 }) },
      { name: "Titre (modifiable)", svg: (() => { const z = fitSize(title, { fam: "syne", weight: 800 }, 920, 124); return SY(title[0], { x: 80, y: 1000, size: z, weight: 800, fill: p.ink }) + SY(title[1], { x: 80, y: 1000 + z * 1.1, size: z, weight: 800, fill: p.a }); })() },
      { name: "Programme (modifiable)", svg: hl(80, 1200, 920, p.ink, 2, 0.4) + lineup.map((l, i) => DM(l[0], { x: 80, y: 1290 + i * 86, size: 40, weight: 700, fill: p.ink }) + DM(l[1], { x: 1000, y: 1290 + i * 86, size: 34, weight: 400, fill: p.mute, anchor: "end" })).join("") },
      { name: "Lieu (modifiable)", svg: DM(place, { x: 80, y: 1640, size: 34, weight: 500, fill: p.ink }) },
      { name: "Bouton", svg: rect(80, 1704, 920, 108, p.a, 54) + DM("Réserver ma place", { x: 540, y: 1772, size: 42, weight: 700, fill: p.bg, anchor: "middle" }) }
    ]
  };
}

function stats({ c, title, items }) {
  const p = C[c];
  const W = 1080, H = 1350;
  const row = (i, [n, label, pct]) => {
    const y = 470 + i * 270;
    return BR(n, { x: 84, y: y + 120, size: 150, weight: 800, fill: p.a }) + DM(label, { x: 84, y: y + 184, size: 36, weight: 500, fill: p.ink }) + rect(84, y + 214, 912, 10, p.soft, 5) + rect(84, y + 214, 912 * pct, 10, p.a, 5);
  };
  return {
    w: W, h: H, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grain(W, H, 0.2) },
      { name: "Marque", svg: brandMark(84, 84, p.a, p.b, 46) + DM("atelier nova", { x: 168, y: 118, size: 34, weight: 700, fill: p.ink }) },
      { name: "Titre (modifiable)", svg: (() => { const z = fitSize(title, { fam: "syne", weight: 800 }, 912, 80); return SY(title[0], { x: 84, y: 280, size: z, weight: 800, fill: p.ink }) + SY(title[1], { x: 84, y: 280 + z * 1.15, size: z, weight: 800, fill: p.ink }); })() },
      { name: "Chiffres (modifiable)", svg: items.map((it, i) => row(i, it)).join("") },
      { name: "Source", svg: DM("Source : étude interne, 2026 · échantillon de 1 200 clients", { x: 84, y: 1290, size: 24, weight: 400, fill: p.mute }) }
    ]
  };
}

const SOC = "Réseaux sociaux";
const P = (t, cat, fn, a, tags, d) => [t, cat, fn, a, tags, d];
module.exports = {
  list: [
    P("Couverture de carrousel — Nuit", SOC, carrousel, { c: "nuit", num: "5", lines: ["erreurs qui", "freinent votre", "marque"], sub: "Et comment les corriger dès cette semaine.", tag: "Glissez" }, ["carrousel", "instagram", "linkedin", "conseils"], "Couverture de carrousel 1080×1350 : grand chiffre, titre en trois lignes, sous-titre et appel à glisser."),
    P("Couverture de carrousel — Cobalt", SOC, carrousel, { c: "cobalt", num: "7", lines: ["habitudes pour", "mieux vendre", "en ligne"], sub: "Le guide express pour les petites boutiques.", tag: "Suivant" }, ["carrousel", "instagram", "boutique", "ventes"], "Couverture de carrousel au bleu cobalt, pour un guide ou une liste de conseils."),
    P("Post Promo produit — Prune", SOC, promo, { c: "prune", kicker: "NOUVEAUTÉ", title: "Éclat d’Or", price: "14 500", cta: "Commander maintenant" }, ["promotion", "produit", "cosmétique", "instagram"], "Post 1080×1350 pour lancer un produit : flacon sur fond solaire, prix en pastille et bouton d’appel."),
    P("Post Promo produit — Forêt", SOC, promo, { c: "foret", kicker: "ÉDITION LIMITÉE", title: "Huile Brute", price: "9 900", cta: "Découvrir la gamme" }, ["promotion", "produit", "naturel", "instagram"], "Post de lancement produit aux tons forêt, avec flacon, prix et bouton."),
    P("Post Citation — Papier", SOC, citationEdito, { c: "papier", quote: "Créer, c’est choisir ce que l’on enlève.", who: "Awa Diallo", role: "Directrice artistique" }, ["citation", "instagram", "éditorial", "carré"], "Post carré éditorial : grand guillemet, citation en serif, signature et auteur."),
    P("Post Citation — Nuit", SOC, citationEdito, { c: "nuit", quote: "Un bon design se remarque quand il manque.", who: "Marc Adjovi", role: "Fondateur, Studio Kora" }, ["citation", "instagram", "éditorial", "sombre"], "Post carré sombre pour une citation, avec cadre fin et signature."),
    P("Story Événement — Prune", SOC, storyEvent, { c: "prune", day: "14", month: "DÉCEMBRE", title: ["Nuit des", "créateurs"], place: "Palais des Congrès · Cotonou · 18h", lineup: [["Ouverture", "18:00"], ["Table ronde design", "19:00"], ["Showcase & DJ set", "21:00"]] }, ["story", "événement", "instagram", "soirée"], "Story 1080×1920 pour un événement : date géante, titre, programme et bouton de réservation."),
    P("Story Événement — Nuit", SOC, storyEvent, { c: "nuit", day: "08", month: "FÉVRIER", title: ["Sommet", "du digital"], place: "Hôtel Azalaï · Porto-Novo · 9h", lineup: [["Accueil", "09:00"], ["Keynote IA & business", "10:00"], ["Ateliers pratiques", "14:00"]] }, ["story", "conférence", "instagram", "digital"], "Story d’événement aux tons nuit et or, avec programme et bouton."),
    P("Post Chiffres clés — Forêt", SOC, stats, { c: "foret", title: ["Nos résultats", "en un coup d’œil"], items: [["92 %", "de clients satisfaits", 0.92], ["3 400", "commandes livrées", 0.7], ["48 h", "délai moyen de livraison", 0.4]] }, ["statistiques", "infographie", "chiffres", "linkedin"], "Post 1080×1350 de chiffres clés : trois indicateurs avec barres de progression."),
    P("Post Chiffres clés — Cobalt", SOC, stats, { c: "cobalt", title: ["Une année", "de croissance"], items: [["+38 %", "de chiffre d’affaires", 0.78], ["12", "nouveaux partenaires", 0.5], ["4,8/5", "note moyenne clients", 0.96]] }, ["statistiques", "bilan", "chiffres", "linkedin"], "Post de bilan annuel avec trois chiffres clés et barres de progression.")
  ]
};
module.exports.helpers = { C, grain, GRAIN_DEF, hl, arcs, dots, halftone, brandMark, arrowR, SY, SE, BE, DM, GR, BR, bottle };
