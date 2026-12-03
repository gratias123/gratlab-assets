"use strict";
const { text, rect, circle, PAL, paragraph, measure, rng } = require("./lib");
const grad = (id, a, b, ang = 135) => `<linearGradient id="${id}" gradientTransform="rotate(${ang} .5 .5)"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const pill = (x, y, label, bg, fg, size = 30, padX = 34, h = 70) => {
  const w = measure(label, { fam: "sans", weight: 700, size }) + padX * 2;
  return { w, svg: rect(x, y, w, h, bg, h / 2) + text(label, { x: x + w / 2, y: y + h / 2 + size * 0.35, fam: "sans", weight: 700, size, fill: fg, anchor: "middle" }) };
};
function quote({ pal }) {
  const W = 1080, H = 1350, p = PAL[pal];
  const q = paragraph("Un bon visuel se comprend avant d\u2019\xEAtre lu.", { x: 90, y: 600, maxW: 900, fam: "serif", size: 104, fill: p[3], lh: 1.08 });
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Formes", svg: circle(W - 80, 150, 300, p[2], 'opacity=".22"') + circle(W - 80, 150, 190, p[2], 'opacity=".35"') + rect(90, 190, 120, 14, p[2]) },
      { name: "Guillemet", svg: text("\u201C", { x: 80, y: 520, fam: "serif", size: 340, fill: p[2], opacity: 0.9 }) },
      { name: "Citation (modifiable)", svg: q.svg },
      { name: "Signature", svg: text("Atelier Afi", { x: 90, y: H - 150, fam: "brico", weight: 800, size: 40, fill: p[3] }) + text("@atelierafi \xB7 Porto-Novo", { x: 90, y: H - 100, fam: "sans", weight: 500, size: 28, fill: p[2] }) }
    ]
  };
}
function carousel({ pal }) {
  const W = 1080, H = 1350, p = PAL[pal];
  const sw = pill(90, H - 190, "Glisser pour lire", p[3], p[0], 30);
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[1]) },
      { name: "Grille", svg: Array.from({ length: 9 }, (_, i) => rect(0, i * 150 + 75, W, 2, p[0], 0, 'opacity=".12"')).join("") },
      { name: "Chiffre", svg: text("5", { x: 70, y: 880, fam: "bebas", size: 1e3, fill: p[0] }) },
      { name: "Titre (modifiable)", svg: text("conseils pour", { x: 500, y: 520, fam: "brico", weight: 800, size: 64, fill: p[3] }) + text("vendre en ligne", { x: 500, y: 596, fam: "brico", weight: 800, size: 64, fill: p[3] }) + text("sans budget pub", { x: 500, y: 664, fam: "brico", weight: 500, size: 44, fill: p[3] }) },
      { name: "Bouton", svg: sw.svg }
    ]
  };
}
function story({ pal }) {
  const W = 1080, H = 1920, p = PAL[pal];
  const b = pill(90, 1500, "Commander maintenant", p[3], p[0], 40, 52, 112);
  return {
    w: W,
    h: H,
    defs: grad("g", p[1], p[0], 170),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Cercles", svg: circle(W - 60, 520, 480, p[2], 'opacity=".22"') + circle(160, 1250, 300, p[3], 'opacity=".1"') },
      { name: "Offre (modifiable)", svg: text("Promo flash", { x: 90, y: 440, fam: "sans", weight: 700, size: 54, fill: p[2], ls: 2 }) + text("-30%", { x: 70, y: 980, fam: "bebas", size: 500, fill: p[3] }) + text("sur toute la collection", { x: 90, y: 1130, fam: "brico", weight: 700, size: 62, fill: p[3] }) + text("jusqu\u2019\xE0 dimanche minuit", { x: 90, y: 1210, fam: "sans", weight: 500, size: 42, fill: p[2] }) },
      { name: "Bouton", svg: b.svg }
    ]
  };
}
function youtube({ pal }) {
  const W = 1280, H = 720, p = PAL[pal];
  const b = pill(70, 540, "EN 1 HEURE", p[2], p[0], 46, 40, 96);
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + `<path d="M${W} 0 L${W - 520} 0 L${W - 220} ${H} L${W} ${H}Z" fill="${p[2]}" opacity=".28"/>` },
      { name: "Portrait (\xE0 remplacer)", svg: circle(W - 300, H - 120, 330, p[3], 'opacity=".9"') + text("Votre photo", { x: W - 300, y: H - 190, fam: "sans", weight: 700, size: 34, fill: p[0], anchor: "middle" }) + text("ici", { x: W - 300, y: H - 146, fam: "sans", weight: 700, size: 34, fill: p[0], anchor: "middle" }) },
      { name: "Titre (modifiable)", svg: text("CR\xC9ER", { x: 70, y: 220, fam: "bebas", size: 190, fill: p[3] }) + text("SON SITE", { x: 70, y: 400, fam: "bebas", size: 190, fill: p[2] }) + text("Tutoriel pas \xE0 pas", { x: 70, y: 480, fam: "sans", weight: 600, size: 40, fill: p[3] }) },
      { name: "Bandeau", svg: b.svg }
    ]
  };
}
function linkedin({ pal }) {
  const W = 1584, H = 396, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[0]) },
      { name: "Formes", svg: circle(1380, 120, 240, p[1]) + circle(1500, 340, 190, p[2], 'opacity=".85"') + rect(1230, 270, 60, 60, p[3], 14, 'opacity=".9" transform="rotate(20 1260 300)"') },
      { name: "Texte (modifiable)", svg: text("Koffi Adjovi", { x: 400, y: 170, fam: "brico", weight: 800, size: 84, fill: p[3] }) + text("D\xE9veloppeur web \xB7 Interfaces rapides", { x: 402, y: 232, fam: "sans", weight: 500, size: 34, fill: p[2] }) + text("Porto-Novo, B\xE9nin \xB7 Disponible en freelance", { x: 402, y: 284, fam: "sans", weight: 400, size: 28, fill: p[3], opacity: 0.75 }) }
    ]
  };
}
function facebook({ pal }) {
  const W = 1640, H = 624, p = PAL[pal];
  const b = pill(90, 380, "Visiter la boutique", p[1], p[3], 34, 40, 84);
  return {
    w: W,
    h: H,
    defs: grad("g", p[3], p[2], 100),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Formes", svg: circle(1360, 300, 380, p[1], 'opacity=".9"') + circle(1180, 560, 200, p[0]) + circle(1560, 90, 120, p[0], 'opacity=".8"') },
      { name: "Texte (modifiable)", svg: text("Maison K\xE8mi", { x: 90, y: 210, fam: "serif", size: 130, fill: p[0] }) + text("Mode et accessoires faits \xE0 Cotonou", { x: 94, y: 290, fam: "sans", weight: 500, size: 38, fill: p[0] }) },
      { name: "Bouton", svg: b.svg }
    ]
  };
}
function event({ pal }) {
  const W = 1080, H = 1080, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) },
      { name: "Bloc couleur", svg: rect(0, 0, 400, H, p[0]) + circle(400, 540, 150, p[1]) },
      { name: "Date", svg: text("12", { x: 190, y: 520, fam: "bebas", size: 360, fill: p[3], anchor: "middle" }) + text("D\xC9C", { x: 190, y: 640, fam: "bebas", size: 150, fill: p[2], anchor: "middle", ls: 8 }) },
      { name: "Titre (modifiable)", svg: text("Portes", { x: 600, y: 330, fam: "serif", size: 118, fill: p[0] }) + text("ouvertes", { x: 600, y: 450, fam: "serif", size: 118, fill: p[0] }) + text("Atelier Afi \xB7 18 h", { x: 604, y: 560, fam: "sans", weight: 600, size: 42, fill: p[1] }) + text("Quartier Ouando, Porto-Novo", { x: 604, y: 618, fam: "sans", weight: 400, size: 32, fill: p[0] }) + text("Entr\xE9e libre", { x: 604, y: 960, fam: "brico", weight: 800, size: 52, fill: p[0] }) }
    ]
  };
}
module.exports = {
  list: [
    ["Post Instagram \u2014 Citation", "R\xE9seaux sociaux", quote, { pal: "lilac" }, ["instagram", "citation", "typographie", "post"], "Post carr\xE9 4:5 typographique, avec citation et signature modifiables."],
    ["Couverture de carrousel \u2014 5 conseils", "R\xE9seaux sociaux", carousel, { pal: "sunset" }, ["carrousel", "instagram", "linkedin", "conseils"], "Premi\xE8re slide d\u2019un carrousel \xAB liste de conseils \xBB, chiffre g\xE9ant et appel \xE0 glisser."],
    ["Story \u2014 Promotion flash", "R\xE9seaux sociaux", story, { pal: "rose" }, ["story", "promo", "vente", "mobile"], "Story verticale 9:16 pour annoncer une remise, avec bouton d\u2019action."],
    ["Miniature YouTube \u2014 Tutoriel", "R\xE9seaux sociaux", youtube, { pal: "ocean" }, ["youtube", "miniature", "tutoriel", "vid\xE9o"], "Miniature 1280\xD7720 avec emplacement portrait et gros titre lisible en petit format."],
    ["Banni\xE8re LinkedIn \u2014 Profil pro", "R\xE9seaux sociaux", linkedin, { pal: "ink" }, ["linkedin", "banni\xE8re", "profil", "freelance"], "Banni\xE8re de profil 1584\xD7396 pour d\xE9veloppeur, designer ou consultant."],
    ["Couverture Facebook \u2014 Boutique", "R\xE9seaux sociaux", facebook, { pal: "sand" }, ["facebook", "couverture", "boutique", "mode"], "Couverture de page Facebook pour une marque de mode ou d\u2019artisanat."],
    ["Annonce d\u2019\xE9v\xE9nement \u2014 Portes ouvertes", "R\xE9seaux sociaux", event, { pal: "forest" }, ["\xE9v\xE9nement", "invitation", "instagram", "date"], "Visuel carr\xE9 d\u2019invitation avec grande date et lieu."],
    ["Post Instagram \u2014 Citation sable", "R\xE9seaux sociaux", quote, { pal: "sand" }, ["instagram", "citation", "inspiration", "post"], "Post 4:5 typographique aux tons sable, pour citations, conseils et messages de marque."],
    ,
    ["Couverture de carrousel \u2014 For\xEAt", "R\xE9seaux sociaux", carousel, { pal: "forest" }, ["carrousel", "instagram", "conseils", "formation"], "Premi\xE8re slide de carrousel en vert, chiffre g\xE9ant et appel \xE0 glisser, pour vos listes de conseils."],
    ,
    ["Story \u2014 Promotion oc\xE9an", "R\xE9seaux sociaux", story, { pal: "ocean" }, ["story", "promo", "soldes", "mobile"], "Story verticale 9:16 bleue pour annoncer une offre, avec bouton d\u2019action."],
    ,
    ["Miniature YouTube \u2014 Rose", "R\xE9seaux sociaux", youtube, { pal: "rose" }, ["youtube", "miniature", "vid\xE9o", "cha\xEEne"], "Miniature 1280\xD7720 rose avec emplacement portrait, titre lisible m\xEAme en petit format."],
    ,
    ["Banni\xE8re LinkedIn \u2014 Indigo", "R\xE9seaux sociaux", linkedin, { pal: "indigo" }, ["linkedin", "banni\xE8re", "profil", "consultant"], "Banni\xE8re de profil 1584\xD7396 indigo pour d\xE9veloppeur, designer ou consultant."],
    ,
    ["Annonce d\u2019\xE9v\xE9nement \u2014 Sunset", "R\xE9seaux sociaux", event, { pal: "sunset" }, ["\xE9v\xE9nement", "invitation", "soir\xE9e", "instagram"], "Visuel carr\xE9 d\u2019invitation aux couleurs chaudes, avec grande date et lieu."]
  ]
};
