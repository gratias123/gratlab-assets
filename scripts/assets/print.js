"use strict";
const { text, rect, circle, PAL, paragraph, measure } = require("./lib");
const T = (s, o) => text(s, { fam: "sans", ...o });
const line = (x, y, w, c = "#E5E7EB", h = 2) => rect(x, y, w, h, c);
function flyer({ pal }) {
  const W = 1480, H = 2100, p = PAL[pal];
  const d = paragraph("Une journ\xE9e pour apprendre \xE0 concevoir des applications mobiles claires, du premier croquis au prototype cliquable.", { x: 110, y: 1180, maxW: 1100, fam: "sans", weight: 400, size: 44, fill: p[0], lh: 1.4 });
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) },
      { name: "Bloc image", svg: rect(0, 0, W, 880, p[0]) + circle(1190, 330, 250, p[1]) + circle(1070, 640, 150, p[2], 'opacity=".9"') + rect(110, 140, 200, 14, p[2]) },
      { name: "Titre (modifiable)", svg: text("Atelier", { x: 100, y: 470, fam: "serif", size: 210, fill: p[3] }) + text("design mobile", { x: 100, y: 660, fam: "serif", size: 150, fill: p[3] }) },
      { name: "Description", svg: d.svg },
      { name: "Infos pratiques", svg: line(110, 1500, W - 220, p[0], 3) + T("Samedi 12 d\xE9cembre", { x: 110, y: 1600, weight: 800, size: 64, fill: p[0] }) + T("9 h \u2013 17 h \xB7 Porto-Novo", { x: 110, y: 1670, weight: 500, size: 44, fill: p[1] }) + T("Maison des jeunes, salle 2", { x: 110, y: 1730, weight: 400, size: 40, fill: p[0] }) },
      { name: "Bouton", svg: rect(110, 1850, 600, 130, p[1], 65) + T("R\xE9server ma place", { x: 410, y: 1932, weight: 700, size: 46, fill: p[3], anchor: "middle" }) + T("+229 01 97 00 00 00", { x: 800, y: 1932, weight: 500, size: 40, fill: p[0] }) }
    ]
  };
}
function businessCard({ pal }) {
  const W = 1800, H = 1e3, cw = 780, ch = 450, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "#E9ECEF") },
      { name: "Recto", svg: rect(90, 275, cw, ch, p[3], 10, 'stroke="#d1d5db"') + rect(90, 275, 18, ch, p[1], 0) + T("Koffi Adjovi", { x: 150, y: 420, weight: 800, size: 54, fill: p[0] }) + T("D\xE9veloppeur web", { x: 150, y: 466, weight: 500, size: 28, fill: p[1] }) + T("+229 01 97 00 00 00", { x: 150, y: 612, weight: 500, size: 25, fill: p[0] }) + T("koffi@adjovi.dev", { x: 150, y: 650, weight: 500, size: 25, fill: p[0] }) + T("adjovi.dev", { x: 150, y: 688, weight: 500, size: 25, fill: p[1] }) },
      { name: "Verso", svg: rect(930, 275, cw, ch, p[0], 10) + circle(1290, 500, 54, p[1]) + circle(1330, 500, 54, p[2], 'opacity=".85"') + T("ADJOVI.DEV", { x: 1320, y: 640, weight: 800, size: 34, fill: p[3], anchor: "middle", ls: 9 }) }
    ]
  };
}
function resume({ pal }) {
  const W = 1240, H = 1754, p = PAL[pal];
  const about = paragraph("D\xE9veloppeur web avec 4 ans d\u2019exp\xE9rience. Je con\xE7ois des interfaces rapides, accessibles et faciles \xE0 maintenir pour des PME et des start-up d\u2019Afrique de l\u2019Ouest.", { x: 60, y: 396, maxW: 1120, fam: "sans", size: 25, fill: "#374151", lh: 1.45 });
  let exp = "";
  [["D\xE9veloppeur front-end", "Kora Pay \xB7 2023 \u2013 aujourd\u2019hui", "Refonte de l\u2019application web : temps de chargement divis\xE9 par 3, 40 000 utilisateurs actifs."], ["D\xE9veloppeur web", "Studio Wassa \xB7 2021 \u2013 2023", "Sites vitrines et boutiques en ligne pour 25 clients, de la maquette \xE0 la mise en ligne."], ["Stagiaire d\xE9veloppeur", "Agence Mawu \xB7 2020", "Int\xE9gration de maquettes, correction de bugs, premiers tests automatis\xE9s."]].forEach((e, i) => {
    const y = 640 + i * 190;
    const d = paragraph(e[2], { x: 60, y: y + 78, maxW: 760, fam: "sans", size: 23, fill: "#4B5563", lh: 1.4 });
    exp += circle(66, y - 10, 9, p[1]) + T(e[0], { x: 90, y, weight: 800, size: 30, fill: p[0] }) + T(e[1], { x: 90, y: y + 38, weight: 500, size: 23, fill: p[1] }) + d.svg.replace(/x="60"/g, "");
  });
  const exp2 = exp;
  let sk = "";
  [["HTML / CSS", 95], ["JavaScript", 90], ["Node.js", 80], ["Figma", 70], ["SQL", 75]].forEach((s, i) => {
    const y = 700 + i * 78;
    sk += T(s[0], { x: 880, y, weight: 600, size: 24, fill: "#111827" }) + rect(880, y + 14, 300, 10, "#E5E7EB", 5) + rect(880, y + 14, 300 * s[1] / 100, 10, p[1], 5);
  });
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "#FFFFFF") },
      { name: "En-t\xEAte", svg: rect(0, 0, W, 270, p[0]) + circle(1080, 135, 78, p[1]) + T("KA", { x: 1080, y: 160, fam: "brico", weight: 800, size: 56, fill: p[3], anchor: "middle" }) + text("Koffi Adjovi", { x: 60, y: 130, fam: "brico", weight: 800, size: 86, fill: p[3] }) + T("D\xE9veloppeur web", { x: 62, y: 190, weight: 500, size: 38, fill: p[2] }) + T("Porto-Novo \xB7 koffi@adjovi.dev \xB7 +229 01 97 00 00 00", { x: 62, y: 238, weight: 400, size: 23, fill: p[3], opacity: 0.85 }) },
      { name: "Profil", svg: T("Profil", { x: 60, y: 340, fam: "brico", weight: 800, size: 34, fill: p[0] }) + about.svg },
      { name: "Exp\xE9rience", svg: T("Exp\xE9rience", { x: 60, y: 590, fam: "brico", weight: 800, size: 34, fill: p[0] }) + `<g transform="translate(0 0)">${exp2}</g>` },
      { name: "Comp\xE9tences", svg: T("Comp\xE9tences", { x: 880, y: 640, fam: "brico", weight: 800, size: 34, fill: p[0] }) + sk },
      { name: "Projets", svg: T("Projets", { x: 60, y: 1440, fam: "brico", weight: 800, size: 34, fill: p[0] }) + rect(60, 1470, 540, 190, p[3], 18) + T("Boutique K\xE8mi", { x: 90, y: 1522, weight: 800, size: 28, fill: p[0] }) + T("Site e-commerce, paiement Mobile Money", { x: 90, y: 1562, weight: 400, size: 22, fill: "#4B5563" }) + T("kemi.bj", { x: 90, y: 1612, weight: 600, size: 22, fill: p[1] }) + rect(640, 1470, 540, 190, p[3], 18) + T("Kora Pay", { x: 670, y: 1522, weight: 800, size: 28, fill: p[0] }) + T("Application web de transferts d\u2019argent", { x: 670, y: 1562, weight: 400, size: 22, fill: "#4B5563" }) + T("kora.africa", { x: 670, y: 1612, weight: 600, size: 22, fill: p[1] }) },
      { name: "Formation", svg: T("Formation", { x: 60, y: 1250, fam: "brico", weight: 800, size: 34, fill: p[0] }) + T("Licence en informatique", { x: 60, y: 1300, weight: 700, size: 28, fill: "#111827" }) + T("Universit\xE9 d\u2019Abomey-Calavi \xB7 2018 \u2013 2021", { x: 60, y: 1338, weight: 400, size: 23, fill: "#6B7280" }) + T("Langues", { x: 880, y: 1250, fam: "brico", weight: 800, size: 34, fill: p[0] }) + T("Fran\xE7ais \xB7 natif", { x: 880, y: 1300, weight: 500, size: 25, fill: "#374151" }) + T("Anglais \xB7 courant", { x: 880, y: 1342, weight: 500, size: 25, fill: "#374151" }) }
    ]
  };
}
function invoice({ pal }) {
  const W = 1240, H = 1754, p = PAL[pal];
  let rows = "";
  [["Conception du logo et charte graphique", "1", "150 000"], ["Maquettes du site (5 pages)", "1", "280 000"], ["Int\xE9gration et mise en ligne", "1", "220 000"], ["H\xE9bergement et nom de domaine (1 an)", "1", "45 000"]].forEach((r, i) => {
    const y = 700 + i * 84;
    rows += T(r[0], { x: 80, y, weight: 500, size: 26, fill: "#111827" }) + T(r[1], { x: 800, y, weight: 500, size: 26, fill: "#111827", anchor: "middle" }) + T(r[2] + " F", { x: 1160, y, weight: 600, size: 26, fill: "#111827", anchor: "end" }) + line(80, y + 30, 1080);
  });
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "#FFFFFF") + rect(0, 0, W, 16, p[1]) },
      { name: "\xC9metteur", svg: rect(80, 90, 64, 64, p[1], 18) + circle(112, 122, 14, p[3]) + T("Atelier Afi", { x: 164, y: 135, fam: "brico", weight: 800, size: 40, fill: p[0] }) + T("Quartier Ouando, Porto-Novo \xB7 B\xE9nin", { x: 80, y: 200, weight: 400, size: 23, fill: "#6B7280" }) + T("contact@atelierafi.bj \xB7 +229 01 97 00 00 00", { x: 80, y: 234, weight: 400, size: 23, fill: "#6B7280" }) + text("FACTURE", { x: 1160, y: 140, fam: "brico", weight: 800, size: 70, fill: p[0], anchor: "end" }) + T("N\xB0 2025-0042", { x: 1160, y: 190, weight: 600, size: 28, fill: p[1], anchor: "end" }) },
      { name: "Client & dates", svg: T("Factur\xE9 \xE0", { x: 80, y: 380, weight: 600, size: 22, fill: "#6B7280" }) + T("Maison K\xE8mi SARL", { x: 80, y: 424, weight: 800, size: 34, fill: "#111827" }) + T("Rue des Cocotiers, Cotonou", { x: 80, y: 462, weight: 400, size: 25, fill: "#4B5563" }) + T("Date d\u2019\xE9mission", { x: 800, y: 380, weight: 600, size: 22, fill: "#6B7280" }) + T("28 novembre 2026", { x: 800, y: 424, weight: 700, size: 28, fill: "#111827" }) + T("\xC9ch\xE9ance", { x: 800, y: 480, weight: 600, size: 22, fill: "#6B7280" }) + T("12 d\xE9cembre 2026", { x: 800, y: 524, weight: 700, size: 28, fill: "#111827" }) },
      { name: "Lignes", svg: rect(60, 600, 1120, 64, p[3], 12) + T("Description", { x: 80, y: 642, weight: 700, size: 22, fill: p[0] }) + T("Qt\xE9", { x: 800, y: 642, weight: 700, size: 22, fill: p[0], anchor: "middle" }) + T("Montant", { x: 1160, y: 642, weight: 700, size: 22, fill: p[0], anchor: "end" }) + rows },
      { name: "Total", svg: rect(700, 1100, 460, 190, p[0], 20) + T("Total \xE0 payer", { x: 740, y: 1160, weight: 500, size: 26, fill: p[2] }) + T("695 000 F CFA", { x: 740, y: 1236, weight: 800, size: 46, fill: p[3] }) },
      { name: "Paiement", svg: T("Paiement", { x: 80, y: 1120, fam: "brico", weight: 800, size: 28, fill: p[0] }) + T("Mobile Money \xB7 01 97 00 00 00", { x: 80, y: 1168, weight: 400, size: 25, fill: "#4B5563" }) + T("Virement \xB7 BJ00 0000 0000 0000", { x: 80, y: 1206, weight: 400, size: 25, fill: "#4B5563" }) + T("Merci de votre confiance.", { x: 80, y: 1640, weight: 600, size: 28, fill: p[1] }) }
    ]
  };
}
function menu({ pal }) {
  const W = 1240, H = 1754, p = PAL[pal];
  const sec = (title, y, items) => text(title, { x: 100, y, fam: "serif", size: 62, fill: p[1] }) + rect(100, y + 22, 90, 5, p[0]) + items.map((it, i) => {
    const yy = y + 100 + i * 98;
    return T(it[0], { x: 100, y: yy, weight: 700, size: 32, fill: p[0] }) + T(it[1], { x: 100, y: yy + 36, weight: 400, size: 23, fill: "#6B7280" }) + T(it[2], { x: 1140, y: yy, weight: 700, size: 32, fill: p[0], anchor: "end" });
  }).join("");
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + rect(40, 40, W - 80, H - 80, "none", 0, `stroke="${p[0]}" stroke-width="3"`) },
      { name: "Titre", svg: text("Chez Mama Ayaba", { x: W / 2, y: 220, fam: "serif", size: 120, fill: p[0], anchor: "middle" }) + T("CUISINE B\xC9NINOISE", { x: W / 2, y: 290, weight: 600, size: 28, fill: p[1], anchor: "middle", ls: 12 }) },
      { name: "Entr\xE9es & plats", svg: sec("Entr\xE9es", 430, [["Beignets de haricots", "Sauce piment\xE9e maison", "1 500"], ["Salade d\u2019avocat", "Crevettes, citron vert", "2 500"]]) + sec("Plats", 800, [["Riz au gras", "Poulet fermier, l\xE9gumes", "3 500"], ["P\xE2te rouge au poisson", "Sauce tomate, gombo", "4 000"], ["Poulet bicyclette brais\xE9", "Atassi, igname frite", "5 000"]]) },
      { name: "Desserts & boissons", svg: sec("Desserts", 1250, [["G\xE2teau de banane", "Glace coco", "1 800"]]) + sec("Boissons", 1480, [["Jus de bissap", "Fait maison, 33 cl", "1 000"]]) }
    ]
  };
}
function certificate({ pal }) {
  const W = 1754, H = 1240, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + rect(50, 50, W - 100, H - 100, "none", 0, `stroke="${p[1]}" stroke-width="6"`) + rect(74, 74, W - 148, H - 148, "none", 0, `stroke="${p[0]}" stroke-width="2"`) },
      { name: "M\xE9daillon", svg: circle(W / 2, 250, 90, p[1]) + circle(W / 2, 250, 66, "none", `stroke="${p[3]}" stroke-width="4"`) + `<polygon points="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 46;
        return (W / 2 + Math.cos(a) * r).toFixed(1) + "," + (250 + Math.sin(a) * r).toFixed(1);
      }).join(" ")}" fill="${p[3]}"/>` },
      { name: "Texte (modifiable)", svg: text("Certificat de r\xE9ussite", { x: W / 2, y: 520, fam: "serif", size: 120, fill: p[0], anchor: "middle" }) + T("est d\xE9cern\xE9 \xE0", { x: W / 2, y: 610, weight: 500, size: 36, fill: "#6B7280", anchor: "middle" }) + text("Afi Houngbo", { x: W / 2, y: 760, fam: "brico", weight: 800, size: 120, fill: p[1], anchor: "middle" }) + T("pour avoir termin\xE9 avec succ\xE8s la formation \xAB D\xE9veloppement web \xBB", { x: W / 2, y: 850, weight: 500, size: 36, fill: p[0], anchor: "middle" }) },
      { name: "Signatures", svg: line(300, 1040, 420, p[0], 3) + T("Directeur de la formation", { x: 510, y: 1085, weight: 500, size: 26, fill: "#6B7280", anchor: "middle" }) + line(W - 720, 1040, 420, p[0], 3) + T("Porto-Novo, le 28 novembre 2026", { x: W - 510, y: 1085, weight: 500, size: 26, fill: "#6B7280", anchor: "middle" }) }
    ]
  };
}
module.exports = {
  list: [
    ["Flyer A5 \u2014 Atelier", "Print & papeterie", flyer, { pal: "indigo" }, ["flyer", "a5", "\xE9v\xE9nement", "atelier"], "Flyer A5 portrait pour un atelier ou une formation : titre, description, date, lieu et bouton de r\xE9servation."],
    ["Carte de visite \u2014 D\xE9veloppeur", "Print & papeterie", businessCard, { pal: "ocean" }, ["carte de visite", "recto verso", "print", "freelance"], "Recto-verso au format 90\xD750 mm, sobre et lisible, pour ind\xE9pendant ou petite entreprise."],
    ["CV une page \u2014 D\xE9veloppeur web", "Print & papeterie", resume, { pal: "forest" }, ["cv", "curriculum", "a4", "candidature"], "CV A4 en une page avec en-t\xEAte, exp\xE9rience, comp\xE9tences et formation. Chaque bloc est un calque."],
    ["Facture \u2014 Prestation de service", "Print & papeterie", invoice, { pal: "rose" }, ["facture", "devis", "a4", "freelance"], "Mod\xE8le de facture A4 en F CFA avec lignes d\xE9taill\xE9es, total et moyens de paiement."],
    ["Menu de restaurant \u2014 Cuisine locale", "Print & papeterie", menu, { pal: "sand" }, ["menu", "restaurant", "a4", "cuisine"], "Menu A4 \xE9l\xE9gant avec entr\xE9es, plats, desserts et boissons. Prix et plats \xE0 modifier."],
    ["Certificat de r\xE9ussite", "Print & papeterie", certificate, { pal: "lilac" }, ["certificat", "dipl\xF4me", "formation", "a4 paysage"], "Certificat A4 paysage avec m\xE9daillon et zones de signatures."],
    ["Flyer A5 \u2014 Atelier for\xEAt", "Print & papeterie", flyer, { pal: "forest" }, ["flyer", "a5", "formation", "\xE9v\xE9nement"], "Flyer A5 portrait vert pour un atelier, une formation ou une inauguration."],
    ,
    ["Facture \u2014 Indigo", "Print & papeterie", invoice, { pal: "indigo" }, ["facture", "devis", "a4", "entreprise"], "Mod\xE8le de facture A4 sobre en indigo, en F CFA, avec lignes d\xE9taill\xE9es et total."],
    ,
    ["Menu de restaurant \u2014 Rose", "Print & papeterie", menu, { pal: "rose" }, ["menu", "restaurant", "a4", "caf\xE9"], "Menu A4 aux tons rose pour caf\xE9, p\xE2tisserie ou bar, avec prix modifiables."],
    ,
    ["Certificat de r\xE9ussite \u2014 Oc\xE9an", "Print & papeterie", certificate, { pal: "ocean" }, ["certificat", "dipl\xF4me", "attestation", "a4 paysage"], "Certificat A4 paysage bleu avec m\xE9daillon et zones de signatures."]
  ]
};
