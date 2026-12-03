"use strict";
const { text, rect, circle, PAL, paragraph, measure } = require("./lib");
const { T, grad, radial, poly, star, rays, fakeQr } = require("./kit");

const B = (s, o) => text(s, { fam: "bebas", ...o });
const G = (s, o) => text(s, { fam: "brico", ...o });
const S = (s, o) => text(s, { fam: "serif", ...o });
const outline = (svg, c, w = 6) => svg.replace(/fill="[^"]*"/, `fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`);
const check = (x, y, c, bg) => circle(x, y, 24, bg) + `<path d="M${x - 11} ${y} l8 9 l14 -18" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;

const CW = 1050, CH = 600, GAP = 60;
const at = (dy, svg) => `<g transform="translate(0 ${dy})">${svg}</g>`;
function cardSheet(defs, front, back) {
  return {
    w: CW,
    h: CH * 2 + GAP,
    defs,
    layers: [
      { name: "Fond de page", svg: rect(0, 0, CW, CH * 2 + GAP, "#E6E9EC") },
      { name: "Recto - fond", svg: at(0, front.bg) },
      { name: "Recto - texte (modifiable)", svg: at(0, front.text) },
      { name: "Verso - fond", svg: at(CH + GAP, back.bg) },
      { name: "Verso - texte (modifiable)", svg: at(CH + GAP, back.text) }
    ]
  };
}
const contacts = (x, y, c, dot, size = 27, gap = 46) =>
  ["+229 01 00 00 00 00", "contact@votre-marque.com", "www.votre-marque.com", "Cotonou, Bénin"]
    .map((t, i) => rect(x, y + i * gap - 17, 14, 14, dot, 3) + T(t, { x: x + 30, y: y + i * gap, size, weight: 500, fill: c })).join("");

function cardMinimal({ pal }) {
  const p = PAL[pal];
  return cardSheet("", {
    bg: rect(0, 0, CW, CH, p[3]) + rect(0, 0, 18, CH, p[1]),
    text: circle(150, 170, 62, p[1]) + G("PN", { x: 150, y: 195, size: 66, fill: p[3], anchor: "middle" }) +
      S("Prénom Nom", { x: 90, y: 330, size: 82, weight: 700, fill: p[0] }) +
      T("Votre fonction · Votre entreprise", { x: 92, y: 382, size: 30, weight: 600, fill: p[1] }) +
      rect(92, 420, 120, 5, p[2]) + contacts(92, 462, p[0], p[1], 25, 38)
  }, {
    bg: rect(0, 0, CW, CH, p[0]) + circle(900, 80, 220, p[1], 'opacity=".35"') + circle(960, 560, 160, p[2], 'opacity=".18"'),
    text: circle(525, 240, 70, p[1]) + G("V", { x: 525, y: 272, size: 96, fill: p[3], anchor: "middle" }) +
      G("VOTRE MARQUE", { x: 525, y: 395, size: 64, fill: p[3], anchor: "middle", ls: 6 }) +
      T("Un slogan court qui donne envie", { x: 525, y: 450, size: 28, weight: 500, fill: p[2], anchor: "middle" })
  });
}
function cardBold({ pal }) {
  const p = PAL[pal];
  return cardSheet("", {
    bg: rect(0, 0, CW, CH, p[0]) + circle(1000, 40, 300, p[1]) + circle(1050, 330, 120, p[2], 'opacity=".9"'),
    text: G("Prénom Nom", { x: 70, y: 200, size: 100, fill: p[3] }) +
      T("Votre fonction", { x: 74, y: 258, size: 38, weight: 600, fill: p[2] }) +
      contacts(74, 400, p[3], p[2], 28, 52)
  }, {
    bg: rect(0, 0, CW, CH, p[1]) + [0, 1, 2, 3, 4].map((i) => circle(110 + i * 220, 300, 90, p[2], `opacity="${0.12 + i * 0.07}"`)).join(""),
    text: G("VOTRE", { x: 525, y: 270, size: 110, fill: p[3], anchor: "middle", ls: 8 }) +
      G("MARQUE", { x: 525, y: 410, size: 110, fill: p[0], anchor: "middle", ls: 8 })
  });
}
function cardSplit({ pal }) {
  const p = PAL[pal];
  return cardSheet("", {
    bg: rect(0, 0, CW, CH, p[3]) + rect(0, 0, 360, CH, p[1]) + poly([[360, 0], [450, 0], [360, CH]], p[1]),
    text: B("PN", { x: 180, y: 360, size: 300, fill: p[3], anchor: "middle" }) +
      G("Prénom Nom", { x: 500, y: 190, size: 70, fill: p[0] }) +
      T("Votre fonction", { x: 502, y: 242, size: 32, weight: 600, fill: p[1] }) +
      rect(502, 282, 90, 5, p[2]) + contacts(502, 350, p[0], p[1], 25, 48)
  }, {
    bg: rect(0, 0, CW, CH, p[0]) + rect(60, 60, CW - 120, CH - 120, "none", 24, `stroke="${p[1]}" stroke-width="3"`),
    text: fakeQr(110, 150, 300, p[3], 5, p[0]) +
      G("Scannez-moi", { x: 480, y: 250, size: 64, fill: p[3] }) +
      T("Pour enregistrer le contact", { x: 482, y: 305, size: 30, weight: 500, fill: p[2] }) +
      G("VOTRE MARQUE", { x: 482, y: 430, size: 44, fill: p[1], ls: 4 })
  });
}
function cardStripe({ pal }) {
  const p = PAL[pal];
  const stripes = [0, 1, 2, 3, 4, 5].map((i) => poly([[760 + i * 70, 0], [830 + i * 70, 0], [530 + i * 70, CH], [460 + i * 70, CH]], i % 2 ? p[2] : p[1])).join("");
  return cardSheet(grad("sg", p[1], p[0], 120), {
    bg: rect(0, 0, CW, CH, p[3]) + `<g clip-path="inset(0)">${stripes}</g>` + rect(CW - 40, 0, 40, CH, p[3]) + rect(0, 0, 300, CH, p[3]),
    text: G("Prénom Nom", { x: 70, y: 200, size: 76, fill: p[0] }) +
      T("Votre fonction", { x: 72, y: 252, size: 32, weight: 600, fill: p[1] }) +
      contacts(72, 360, p[0], p[1], 24, 44)
  }, {
    bg: rect(0, 0, CW, CH, "url(#sg)"),
    text: G("VOTRE LOGO", { x: 525, y: 330, size: 110, fill: p[3], anchor: "middle", ls: 5 }) +
      T("votre-marque.com", { x: 525, y: 400, size: 34, weight: 500, fill: p[2], anchor: "middle" })
  });
}

const AW = 1240, AH = 1754;
const bar = (p, y = 1470) => rect(0, y, AW, AH - y, p[0]) + rect(0, y, AW, 10, p[2]);
const contactBar = (p, label, y = 1470) => ({
  name: "Contact (modifiable)",
  svg: G(label, { x: 80, y: y + 100, size: 52, fill: p[3] }) +
    G("+229 01 00 00 00 00", { x: 80, y: y + 190, size: 78, fill: p[2] }) +
    T("votre-marque.com · Cotonou, Bénin", { x: 80, y: y + 235, size: 32, weight: 500, fill: p[3] })
});
function promo({ pal }) {
  const p = PAL[pal];
  return {
    w: AW, h: AH, defs: grad("g", p[0], p[1], 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, AW, AH, "url(#g)") + rays(620, 640, 1100, 24, p[2], 0.1) + bar(p) },
      { name: "Visuel", svg: circle(620, 690, 380, p[2]) + circle(620, 690, 320, p[3], 'opacity=".12"') + star(1090, 400, 100, 52, 12, p[2]) + star(140, 960, 64, 34, 10, p[3], -Math.PI / 2, 'opacity=".5"') },
      { name: "Titre (modifiable)", svg: G("GRANDE PROMO", { x: 620, y: 240, size: 124, fill: p[3], anchor: "middle", ls: 2 }) + B("-50%", { x: 620, y: 820, size: 400, fill: p[0], anchor: "middle" }) },
      { name: "Détails (modifiable)", svg: T("Sur toute la boutique, jusqu’au 31 décembre", { x: 620, y: 1190, size: 48, weight: 700, fill: p[3], anchor: "middle" }) + T("Nouveautés, accessoires et fin de série", { x: 620, y: 1260, size: 36, weight: 500, fill: p[2], anchor: "middle" }) + `<g>${["Livraison offerte", "Paiement Mobile Money"].map((t, i) => { const w = measure(t, { fam: "sans", weight: 700, size: 34 }) + 60; const x = 620 + (i ? 10 : -w - 10); return rect(x, 1330, w, 76, p[2], 38) + T(t, { x: x + 30, y: 1380, size: 34, weight: 700, fill: p[0] }); }).join("")}</g>` },
      contactBar(p, "COMMANDEZ AU")
    ]
  };
}
function recrutement({ pal }) {
  const p = PAL[pal];
  const roles = ["Commercial terrain (H/F)", "Community manager", "Assistant(e) administratif(ve)"];
  return {
    w: AW, h: AH, defs: grad("g", p[3], p[2], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, AW, AH, p[3]) + rect(0, 0, AW, 640, p[0]) + circle(1080, 120, 380, p[1], 'opacity=".55"') + bar(p) },
      { name: "Titre (modifiable)", svg: B("NOUS", { x: 80, y: 340, size: 300, fill: p[2] }) + B("RECRUTONS", { x: 80, y: 600, size: 300, fill: p[3] }) },
      { name: "Postes (modifiable)", svg: roles.map((r, i) => rect(80, 740 + i * 190, AW - 160, 150, "#fff", 28, 'stroke="#000" stroke-opacity=".08"') + check(160, 815 + i * 190, p[3], p[1]) + G(r, { x: 220, y: 830 + i * 190, size: 56, fill: p[0] })).join("") + T("CDI · CDD · Stage, à pourvoir immédiatement", { x: 80, y: 1360, size: 38, weight: 600, fill: p[1] }) },
      contactBar(p, "ENVOYEZ VOTRE CV AU")
    ]
  };
}
function ouverture({ pal }) {
  const p = PAL[pal];
  return {
    w: AW, h: AH, defs: radial("r", p[1], p[0]),
    layers: [
      { name: "Fond", svg: rect(0, 0, AW, AH, "url(#r)") + rays(620, 560, 1200, 30, p[2], 0.09) + bar(p) },
      { name: "Visuel", svg: star(620, 600, 420, 360, 28, p[2]) + circle(620, 600, 340, p[0]) },
      { name: "Titre (modifiable)", svg: T("VENEZ DÉCOUVRIR", { x: 620, y: 140, size: 52, weight: 800, fill: p[2], anchor: "middle", ls: 10 }) + G("GRANDE", { x: 620, y: 570, size: 104, fill: p[3], anchor: "middle", ls: 4 }) + G("OUVERTURE", { x: 620, y: 685, size: 104, fill: p[2], anchor: "middle" }) },
      { name: "Détails (modifiable)", svg: G("Samedi 14 décembre à 10 h", { x: 620, y: 1160, size: 64, fill: p[3], anchor: "middle" }) + T("Rue des Palmiers, face au marché, Cotonou", { x: 620, y: 1230, size: 38, weight: 500, fill: p[2], anchor: "middle" }) + T("Cadeaux, dégustations et réductions toute la journée", { x: 620, y: 1300, size: 38, weight: 500, fill: p[3], anchor: "middle" }) },
      contactBar(p, "RENSEIGNEMENTS")
    ]
  };
}
function evenement({ pal }) {
  const p = PAL[pal];
  return {
    w: AW, h: AH, defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, AW, AH, "url(#g)") + circle(1100, 300, 520, p[2], 'opacity=".12"') + circle(80, 1100, 300, p[3], 'opacity=".08"') + bar(p) },
      { name: "Date", svg: rect(80, 110, 330, 380, p[2], 36) + B("14", { x: 245, y: 390, size: 330, fill: p[0], anchor: "middle" }) + G("DÉC.", { x: 245, y: 450, size: 54, fill: p[0], anchor: "middle", ls: 6 }) },
      { name: "Titre (modifiable)", svg: T("SOIRÉE ANNUELLE", { x: 80, y: 620, size: 50, weight: 800, fill: p[2], ls: 8 }) + B("NUIT DE", { x: 80, y: 830, size: 250, fill: p[3] }) + B("L’EXCELLENCE", { x: 80, y: 1050, size: 250, fill: p[2] }) },
      { name: "Détails (modifiable)", svg: ["18 h 30, accueil des invités", "Palais des congrès, Porto-Novo", "Entrée libre, places limitées"].map((t, i) => rect(80, 1150 + i * 96, 16, 16, p[2], 4) + T(t, { x: 120, y: 1166 + i * 96, size: 44, weight: 600, fill: p[3] })).join("") },
      contactBar(p, "RÉSERVEZ AU")
    ]
  };
}

const PW = 1500, PH = 2121;
function typoPoster({ pal }) {
  const p = PAL[pal];
  return {
    w: PW, h: PH,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, p[0]) + circle(1120, 560, 340, p[1]) + rect(0, 1500, PW, 4, p[3], 0, 'opacity=".4"') },
      { name: "Titre (modifiable)", svg: B("DESIGN", { x: 70, y: 760, size: 620, fill: p[3] }) + outline(B("DAYS", { x: 70, y: 1270, size: 620, fill: p[2] }), p[2], 7) },
      { name: "Informations (modifiable)", svg: [["Date", "14–16 déc. 2026"], ["Lieu", "Cotonou, Bénin"], ["Entrée", "Libre"]].map(([a, b], i) => T(a, { x: 70 + i * 480, y: 1580, size: 30, weight: 500, fill: p[2] }) + G(b, { x: 70 + i * 480, y: 1650, size: 50, fill: p[3] })).join("") },
      { name: "Pied de page", svg: G("FESTIVAL DU DESIGN ET DU NUMÉRIQUE", { x: 70, y: 1990, size: 42, fill: p[3], ls: 2 }) + T("votre-marque.com", { x: PW - 70, y: 1990, size: 34, weight: 600, fill: p[2], anchor: "end" }) }
    ]
  };
}
function auroraPoster({ pal }) {
  const p = PAL[pal];
  return {
    w: PW, h: PH,
    defs: radial("a", p[1], "transparent") + radial("b", p[2], "transparent") + grad("bg", p[0], p[0], 0),
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, p[0]) + circle(430, 640, 760, "url(#a)", 'opacity=".95"') + circle(1100, 1250, 700, "url(#b)", 'opacity=".75"') },
      { name: "Titre (modifiable)", svg: S("Open", { x: PW / 2, y: 980, size: 330, weight: 700, fill: p[3], anchor: "middle" }) + S("Studio", { x: PW / 2, y: 1270, size: 330, weight: 700, fill: p[3], anchor: "middle" }) },
      { name: "Informations (modifiable)", svg: T("PORTES OUVERTES", { x: PW / 2, y: 1560, size: 44, weight: 800, fill: p[2], anchor: "middle", ls: 14 }) + T("Samedi 14 décembre · 10 h – 18 h", { x: PW / 2, y: 1640, size: 46, weight: 500, fill: p[3], anchor: "middle" }) + T("12 rue des Artistes, Cotonou", { x: PW / 2, y: 1700, size: 38, weight: 400, fill: p[3], anchor: "middle", opacity: 0.8 }) },
      { name: "Pied de page", svg: rect(PW / 2 - 60, 1930, 120, 4, p[2]) + T("votre-marque.com", { x: PW / 2, y: 2020, size: 38, weight: 600, fill: p[3], anchor: "middle" }) }
    ]
  };
}
function soldesPoster({ pal }) {
  const p = PAL[pal];
  return {
    w: PW, h: PH,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, p[2]) + rect(0, 1380, PW, 741, p[0]) + circle(1180, 300, 230, p[1]) + star(1290, 1380, 130, 70, 14, p[1]) },
      { name: "Titre (modifiable)", svg: B("SOLDES", { x: 60, y: 660, size: 560, fill: p[0] }) + outline(B("D’HIVER", { x: 60, y: 1200, size: 500, fill: p[0] }), p[0], 8) },
      { name: "Offre (modifiable)", svg: B("JUSQU’À", { x: 80, y: 1560, size: 110, fill: p[2] }) + B("-70%", { x: 70, y: 1950, size: 430, fill: p[3] }) + T("Du 1er au 31 janvier", { x: PW - 80, y: 1640, size: 50, weight: 700, fill: p[3], anchor: "end" }) + T("En boutique et en ligne", { x: PW - 80, y: 1710, size: 40, weight: 500, fill: p[2], anchor: "end" }) + T("votre-marque.com", { x: PW - 80, y: 1950, size: 44, weight: 700, fill: p[3], anchor: "end" }) }
    ]
  };
}

const CARD = (title, fn, pal, tags, desc) => [title, "Print & papeterie", fn, { pal }, ["carte de visite", "visite", "papeterie", "impression", ...tags], desc + " Format 90×50 mm, recto et verso, à exporter en PDF pour l’imprimeur."];
const ANN = (title, fn, pal, tags, desc) => [title, "Print & papeterie", fn, { pal }, ["annonce", "flyer", "publicité", ...tags], desc + " Format A4 portrait, à imprimer ou à partager en PNG sur WhatsApp et Facebook."];
const POS = (title, fn, pal, tags, desc) => [title, "Print & papeterie", fn, { pal }, ["affiche", "moderne", "typographie", ...tags], desc];
module.exports = {
  list: [
    CARD("Carte de visite Minimal — Indigo", cardMinimal, "indigo", ["minimal", "freelance"], "Carte sobre avec monogramme, pour consultants et indépendants."),
    CARD("Carte de visite Minimal — Sable", cardMinimal, "sand", ["minimal", "artisan"], "Version sable de la carte minimale, pour artisans, mode et restauration."),
    CARD("Carte de visite Bold — Rose", cardBold, "rose", ["créatif", "moderne"], "Carte affirmée aux grands aplats, pour créatifs et agences."),
    CARD("Carte de visite Bold — Forêt", cardBold, "forest", ["nature", "moderne"], "Carte à grands aplats verts, pour agriculture, bien-être et écologie."),
    CARD("Carte de visite Split — Océan", cardSplit, "ocean", ["qr code", "professionnel"], "Carte avec bloc de couleur, initiales et code QR au verso."),
    CARD("Carte de visite Split — Sunset", cardSplit, "sunset", ["qr code", "commerce"], "Version chaude de la carte à code QR, pour commerces et restaurants."),
    CARD("Carte de visite Rayures — Lilas", cardStripe, "lilac", ["élégant", "rayures"], "Carte à bandes diagonales et verso en dégradé."),
    CARD("Carte de visite Rayures — Encre", cardStripe, "ink", ["élégant", "sombre"], "Carte jaune et noir à bandes diagonales, pour bâtiment et services."),
    ANN("Annonce Promotion — Sunset", promo, "sunset", ["promotion", "soldes", "boutique"], "Annonce de promotion avec grand pourcentage, offres et numéro de commande."),
    ANN("Annonce Promotion — Indigo", promo, "indigo", ["promotion", "réduction"], "Version indigo de l’annonce de promotion, pour boutiques et services."),
    ANN("Annonce Recrutement — Océan", recrutement, "ocean", ["recrutement", "emploi", "offre d’emploi"], "Annonce « Nous recrutons » avec trois postes et contact pour envoyer son CV."),
    ANN("Annonce Recrutement — Forêt", recrutement, "forest", ["recrutement", "emploi"], "Version verte de l’annonce de recrutement, pour entreprises et ONG."),
    ANN("Annonce Ouverture — Rose", ouverture, "rose", ["ouverture", "inauguration", "boutique"], "Annonce de grande ouverture avec date, adresse et animations."),
    ANN("Annonce Ouverture — Sunset", ouverture, "sunset", ["ouverture", "inauguration", "restaurant"], "Version chaude de l’annonce d’ouverture, pour restaurants et commerces."),
    ANN("Annonce Événement — Lilas", evenement, "lilac", ["événement", "soirée", "conférence"], "Annonce d’événement avec grande date, titre, lieu et réservation."),
    ANN("Annonce Événement — Encre", evenement, "ink", ["événement", "gala", "conférence"], "Version sombre et jaune de l’annonce d’événement, pour galas et conférences."),
    POS("Affiche Design Days — Indigo", typoPoster, "indigo", ["festival", "événement", "suisse"], "Affiche à très grand titre, cercle et grille d’informations, pour festivals et conférences."),
    POS("Affiche Design Days — Sunset", typoPoster, "sunset", ["festival", "concert"], "Version chaude de l’affiche typographique, pour concerts et festivals."),
    POS("Affiche Aurore — Lilas", auroraPoster, "lilac", ["portes ouvertes", "dégradé", "élégant"], "Affiche à halos lumineux et titre en serif, pour portes ouvertes et lancements."),
    POS("Affiche Aurore — Océan", auroraPoster, "ocean", ["portes ouvertes", "dégradé"], "Version bleue de l’affiche à halos, pour studios, écoles et expositions."),
    POS("Affiche Soldes — Sunset", soldesPoster, "sunset", ["soldes", "promotion", "boutique"], "Affiche de soldes à titre géant et grand pourcentage."),
    POS("Affiche Soldes — Rose", soldesPoster, "rose", ["soldes", "promotion", "mode"], "Version rose de l’affiche de soldes, pour mode et beauté.")
  ]
};
