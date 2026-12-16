"use strict";
const { rect, circle, paragraph, measure } = require("./lib");
const { grad, ring, star, sparkle, rays, fakeQr } = require("./kit");
const { C, hl, arcs, halftone, brandMark, SY, SE, BE, DM, BR } = require("./studio").helpers;

const fit = (strs, o, maxW, size) => {
  let z = size;
  while (z > 20 && Math.max(...strs.map((t) => measure(t, { ...o, size: z }))) > maxW) z -= 2;
  return z;
};
const SOC = "Réseaux sociaux", PRINT = "Print & papeterie", BRAND = "Logos & Branding";
const P = (t, cat, fn, a, tags, d) => [t, cat, fn, a, tags, d];

function voeux({ c, year, title, msg, sig }) {
  const p = C[c];
  const W = 1748, H = 1240;
  const q = paragraph(msg, { x: 130, y: 880, maxW: 640, size: 32, lh: 1.5, fam: "sans", weight: 400, fill: p.mute });
  return {
    w: W, h: H, defs: grad("vg", p.bg, p.soft, 130),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#vg)") },
      { name: "Rayons", svg: rays(1250, 620, 900, 24, p.a, 0.07) + arcs(1250, 620, 140, 70, 6, p.a, 2, 0.35) + circle(1250, 620, 120, p.a) },
      { name: "Étincelles", svg: sparkle(1490, 220, 46, p.ink, 0.95) + sparkle(1010, 1010, 30, p.a, 0.9) + sparkle(1580, 980, 22, p.ink, 0.8) + sparkle(1060, 250, 20, p.b, 0.9) },
      { name: "Millésime (modifiable)", svg: BE(year, { x: 120, y: 560, size: 400, fill: p.ink }) },
      { name: "Vœux (modifiable)", svg: SE(title, { x: 130, y: 740, size: 88, fill: p.a }) + q.svg },
      { name: "Signature (modifiable)", svg: hl(130, 1090, 80, p.a, 3) + DM(sig, { x: 130, y: 1150, size: 30, weight: 700, fill: p.ink }) }
    ]
  };
}

function carteCadeau({ c, amount, name, until }) {
  const p = C[c];
  const light = c === "papier";
  const W = 1700, H = 1000;
  const sz = fit([amount], { fam: "syne", weight: 800 }, 700, 150);
  return {
    w: W, h: H, defs: grad("cg", p.bg, p.soft, 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, light ? p.bg : "url(#cg)") },
      { name: "Décor", svg: circle(1400, 500, 520, p.a, `opacity="${light ? 0.95 : 0.2}"`) + circle(1400, 500, 340, p.b, `opacity="${light ? 0.9 : 0.35}"`) + circle(1400, 500, 170, p.a) },
      { name: "Marque", svg: brandMark(110, 100, p.a, p.b, 52) + BR(name, { x: 190, y: 140, size: 40, weight: 800, fill: p.ink }) },
      { name: "Titre (modifiable)", svg: DM("CARTE CADEAU", { x: 110, y: 380, size: 30, weight: 700, fill: p.a === "#E5322D" ? p.a : p.a, ls: 10 }) + SY(amount, { x: 106, y: 380 + sz * 1.05, size: sz, weight: 800, fill: p.ink }) },
      { name: "Détails (modifiable)", svg: DM("Valable en boutique et en ligne", { x: 110, y: 700, size: 32, weight: 500, fill: p.mute }) + DM(until, { x: 110, y: 748, size: 32, weight: 500, fill: p.mute }) },
      { name: "Code (modifiable)", svg: rect(110, 810, 520, 100, "none", 20, `stroke="${p.ink}" stroke-width="3" stroke-dasharray="14 10" opacity=".7"`) + DM("CODE", { x: 150, y: 852, size: 20, weight: 700, fill: p.mute, ls: 4 }) + BR("AUREA-2027-K7", { x: 150, y: 890, size: 40, weight: 800, fill: p.ink }) },
      { name: "QR code", svg: fakeQr(1260, 690, 220, p.bg === "#F2EFE9" ? "#14181F" : "#0C1226", 11, "#FFFFFF") }
    ]
  };
}

function etiquette({ c, brand, product, detail, vol }) {
  const kraft = c === "kraft";
  const p = kraft ? { bg: "#D9C4A0", ink: "#2B2118", acc: "#8A4B2A", soft: "#C9B28A" } : { bg: "#0E3B2E", ink: "#F1F4E8", acc: "#D9F36B", soft: "#16503F" };
  const W = 1200, H = 1500;
  const sz = fit(product, { fam: "serif" }, 840, 150);
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Cadre", svg: rect(60, 60, W - 120, H - 120, "none", 36, `stroke="${p.ink}" stroke-width="3"`) + rect(84, 84, W - 168, H - 168, "none", 24, `stroke="${p.ink}" stroke-width="1" opacity=".5"`) },
      { name: "Soleil", svg: rays(600, 400, 330, 28, p.acc, 0.3) + circle(600, 400, 190, p.acc) + circle(600, 400, 154, p.bg) + circle(600, 400, 108, p.acc, 'opacity=".85"') },
      { name: "Marque (modifiable)", svg: DM(brand, { x: W / 2, y: 780, size: 28, weight: 700, fill: p.ink, anchor: "middle", ls: 10 }) },
      { name: "Produit (modifiable)", svg: product.map((l, i) => SE(l, { x: W / 2, y: 930 + i * sz * 0.95, size: sz, fill: p.ink, anchor: "middle" })).join("") },
      { name: "Détail (modifiable)", svg: hl(W / 2 - 60, 1150, 120, p.acc, 3) + DM(detail, { x: W / 2, y: 1210, size: 30, weight: 500, fill: p.ink, anchor: "middle" }) },
      { name: "Contenance (modifiable)", svg: DM(vol, { x: W / 2, y: 1330, size: 36, weight: 800, fill: p.acc, anchor: "middle", ls: 6 }) }
    ]
  };
}

function etiquetteRonde({ c, brand, product, detail, vol }) {
  const p = c === "prune" ? { bg: "#3B0F3F", ink: "#FFF1F6", acc: "#FF8FB8" } : { bg: "#D9C4A0", ink: "#2B2118", acc: "#8A4B2A" };
  const S = 1200, R = 560;
  const sz = fit(product, { fam: "serif" }, 640, 130);
  return {
    w: S, h: S, defs: "",
    layers: [
      { name: "Disque", svg: circle(S / 2, S / 2, R, p.bg) },
      { name: "Filets", svg: ring(S / 2, S / 2, R - 28, p.ink, 3, 0.9) + ring(S / 2, S / 2, R - 50, p.ink, 1, 0.5) },
      { name: "Étoiles", svg: [0, 1, 2, 3, 4].map((i) => star(S / 2 - 160 + i * 80, 240, 22, 9, 5, p.acc)).join("") },
      { name: "Marque (modifiable)", svg: DM(brand, { x: S / 2, y: 330, size: 28, weight: 700, fill: p.acc, anchor: "middle", ls: 10 }) },
      { name: "Produit (modifiable)", svg: product.map((l, i) => SE(l, { x: S / 2, y: 560 + i * sz * 0.98, size: sz, fill: p.ink, anchor: "middle" })).join("") },
      { name: "Détail (modifiable)", svg: hl(S / 2 - 60, 640 + (product.length - 1) * sz * 0.98 + 40, 120, p.acc, 3) + DM(detail, { x: S / 2, y: 760 + (product.length - 1) * sz * 0.98 + 40, size: 30, weight: 500, fill: p.ink, anchor: "middle" }) },
      { name: "Contenance (modifiable)", svg: DM(vol, { x: S / 2, y: 1010, size: 36, weight: 800, fill: p.acc, anchor: "middle", ls: 6 }) }
    ]
  };
}

function etiquetteBouteille({ c, brand, product, detail, vol, ingr }) {
  const p = c === "nuit" ? { bg: "#0C1226", ink: "#F4EFE6", acc: "#E9C46A", soft: "#1B2547", mute: "#9AA3C7" } : { bg: "#F2EFE9", ink: "#14181F", acc: "#E5322D", soft: "#E4DFD5", mute: "#6C6F76" };
  const W = 1800, H = 800;
  const sz = fit([product], { fam: "serif" }, 720, 150);
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Cadre", svg: rect(40, 40, W - 80, H - 80, "none", 24, `stroke="${p.ink}" stroke-width="2" opacity=".7"`) },
      { name: "Emblème", svg: circle(280, 400, 170, p.acc) + circle(280, 400, 136, p.bg) + circle(280, 400, 94, p.acc, 'opacity=".9"') + rays(280, 400, 240, 24, p.acc, 0.22) },
      { name: "Produit (modifiable)", svg: DM(brand, { x: 960, y: 250, size: 26, weight: 700, fill: p.acc, anchor: "middle", ls: 10 }) + SE(product, { x: 960, y: 250 + sz * 0.95, size: sz, fill: p.ink, anchor: "middle" }) + hl(900, 250 + sz * 0.95 + 50, 120, p.acc, 3) + DM(detail, { x: 960, y: 250 + sz * 0.95 + 120, size: 30, weight: 500, fill: p.mute, anchor: "middle" }) },
      { name: "Informations (modifiable)", svg: DM("INGRÉDIENTS", { x: 1440, y: 230, size: 20, weight: 700, fill: p.acc, ls: 4 }) + paragraph(ingr, { x: 1440, y: 280, maxW: 280, size: 22, lh: 1.5, fam: "sans", weight: 400, fill: p.mute }).svg + BR(vol, { x: 1440, y: 590, size: 48, weight: 800, fill: p.ink }) },
      { name: "Code-barres", svg: rect(1440, 640, 280, 76, "#FFFFFF", 6) + Array.from({ length: 34 }, (_, i) => rect(1452 + i * 8, 650, (i * 7) % 3 === 0 ? 5 : 3, 56, "#14181F")).join("") }
    ]
  };
}

const iconFor = (i, x, y, c) => {
  const k = [
    () => circle(x, y - 14, 20, c) + `<path d="M${x - 40} ${y + 44} C${x - 40} ${y + 8} ${x + 40} ${y + 8} ${x + 40} ${y + 44}Z" fill="${c}"/>`,
    () => star(x, y, 48, 20, 5, c),
    () => `<path d="M${x - 36} ${y - 20} H${x + 36} L${x + 44} ${y + 46} H${x - 44}Z" fill="${c}"/>` + `<path d="M${x - 18} ${y - 20} V${y - 34} A18 18 0 0 1 ${x + 18} ${y - 34} V${y - 20}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
    () => rect(x - 50, y - 32, 100, 66, c, 10) + `<path d="M${x - 50} ${y - 24} L${x} ${y + 12} L${x + 50} ${y - 24}" fill="none" stroke="#00000055" stroke-width="6" stroke-linejoin="round"/>`,
    () => sparkle(x, y, 50, c) + sparkle(x + 36, y - 34, 18, c),
    () => `<path d="M${x} ${y + 46} C${x - 64} ${y} ${x - 40} ${y - 50} ${x} ${y - 20} C${x + 40} ${y - 50} ${x + 64} ${y} ${x} ${y + 46}Z" fill="${c}"/>`
  ];
  return k[i]();
};

function stories({ c, labels }) {
  const p = C[c];
  const W = 1500, H = 900;
  const cols = 3, gx = 500, gy = 380;
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      ...labels.map((l, i) => {
        const x = 250 + (i % cols) * gx, y = 250 + Math.floor(i / cols) * gy;
        return { name: `Couverture ${i + 1}`, svg: circle(x, y, 150, i % 2 ? p.b : p.a) + ring(x, y, 168, p.ink, 3, 0.5) + iconFor(i, x, y, i % 2 ? p.ink : p.bg) };
      }),
      { name: "Libellés (modifiable)", svg: labels.map((l, i) => DM(l, { x: 250 + (i % cols) * gx, y: 250 + Math.floor(i / cols) * gy + 215, size: 34, weight: 700, fill: p.ink, anchor: "middle" })).join("") }
    ]
  };
}

module.exports = {
  list: [
    P("Carte de vœux — Nuit et or", PRINT, voeux, { c: "nuit", year: "2027", title: "Bonne année", msg: "Que cette nouvelle année vous apporte la santé, la réussite et de belles rencontres. Merci pour votre confiance.", sig: "Toute l’équipe Atelier Nova" }, ["carte de vœux", "nouvel an", "2027", "entreprise"], "Carte de vœux paysage : millésime géant, rayons dorés, message et signature."),
    P("Carte de vœux — Prune", PRINT, voeux, { c: "prune", year: "2027", title: "Meilleurs vœux", msg: "Une année pleine de joie et de projets réussis. Nous avons hâte de les construire avec vous.", sig: "Maison Aurea" }, ["carte de vœux", "nouvel an", "2027", "boutique"], "Carte de vœux aux tons prune, avec millésime, étincelles et message personnalisable."),
    P("Carte cadeau — Papier", PRINT, carteCadeau, { c: "papier", amount: "25 000 FCFA", name: "maison aurea", until: "Valable jusqu’au 31 décembre 2027" }, ["carte cadeau", "bon d’achat", "boutique", "fidélité"], "Carte cadeau paysage avec montant, code à gratter et QR code."),
    P("Carte cadeau — Prune", PRINT, carteCadeau, { c: "prune", amount: "50 000 FCFA", name: "maison aurea", until: "Valable jusqu’au 30 juin 2027" }, ["carte cadeau", "bon d’achat", "beauté", "fidélité"], "Carte cadeau aux tons prune avec composition de cercles, code et QR code."),
    P("Étiquette de produit — Kraft", BRAND, etiquette, { c: "kraft", brand: "MAISON AUREA", product: ["Huile de", "karité"], detail: "Pressée à froid · Origine Bénin", vol: "250 ML" }, ["étiquette", "packaging", "cosmétique", "naturel"], "Étiquette de produit sur fond kraft : soleil, nom du produit en serif et contenance."),
    P("Étiquette de produit — Forêt", BRAND, etiquette, { c: "foret", brand: "JARDIN D’ADJA", product: ["Miel de", "forêt"], detail: "Récolté à la main · Zou, Bénin", vol: "500 G" }, ["étiquette", "packaging", "alimentaire", "miel"], "Étiquette verte pour pot ou bouteille, avec cadre fin et soleil décoratif."),
    P("Étiquette ronde — Prune", BRAND, etiquetteRonde, { c: "prune", brand: "MAISON AUREA", product: ["Confiture", "de mangue"], detail: "Fruits du verger · Sans conservateur", vol: "280 G" }, ["étiquette", "pot", "confiture", "packaging"], "Étiquette ronde pour pot ou couvercle : filets fins, étoiles et nom du produit en serif."),
    P("Étiquette ronde — Kraft", BRAND, etiquetteRonde, { c: "kraft", brand: "SAVONNERIE ADJA", product: ["Savon au", "karité"], detail: "Fait main · 100 % naturel", vol: "120 G" }, ["étiquette", "savon", "artisanat", "packaging"], "Étiquette ronde sur fond kraft, idéale pour savons, bougies et produits artisanaux."),
    P("Étiquette de bouteille — Papier", BRAND, etiquetteBouteille, { c: "papier", brand: "MAISON AUREA", product: "Sauce pimentée", detail: "Recette familiale · Piment frais du Bénin", vol: "250 ML", ingr: "Piment frais, oignon, ail, gingembre, huile de palme, sel, vinaigre de canne." }, ["étiquette", "bouteille", "sauce", "alimentaire"], "Étiquette de bouteille 1800×800 : emblème, nom du produit, ingrédients, contenance et code-barres."),
    P("Étiquette de bouteille — Nuit et or", BRAND, etiquetteBouteille, { c: "nuit", brand: "DOMAINE ZINSOU", product: "Jus de bissap", detail: "Hibiscus du Bénin · Sans sucre ajouté", vol: "33 CL", ingr: "Eau, fleurs d’hibiscus, gingembre, menthe, jus de citron." }, ["étiquette", "bouteille", "boisson", "bissap"], "Étiquette de bouteille sombre et dorée, pour boissons et produits haut de gamme."),
    P("Couvertures de stories à la une — Cobalt", SOC, stories, { c: "cobalt", labels: ["À propos", "Avis", "Boutique", "Contact", "Astuces", "Coulisses"] }, ["stories", "à la une", "instagram", "icônes"], "Six couvertures de stories à la une, une par rubrique, avec libellés modifiables."),
    P("Couvertures de stories à la une — Papier", SOC, stories, { c: "papier", labels: ["À propos", "Avis", "Boutique", "Contact", "Astuces", "Coulisses"] }, ["stories", "à la une", "instagram", "icônes"], "Six couvertures de stories à la une en tons clairs, prêtes à exporter une par une.")
  ]
};
