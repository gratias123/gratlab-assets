"use strict";
const { text, rect, circle, PAL, paragraph, measure, rng } = require("./lib");
const { T, grad, radial, poly, line, star, rays, sparkle, ring, pill, rosette, guilloche, fakeQr, avatar } = require("./kit");
const { drawPerson, SKIN } = require("./people");
const B = (s, o) => text(s, { fam: "bebas", ...o });
const S = (s, o) => text(s, { fam: "serif", ...o });
const G = (s, o) => text(s, { fam: "brico", ...o });
const CW = 1754, CH = 1240;
const seal = (cx, cy, R2, c1, c2, c3) => `<path d="M${cx - R2 * 0.5} ${cy + R2 * 0.7} l-${R2 * 0.28} ${R2 * 1.15} l${R2 * 0.42} -${R2 * 0.22} l${R2 * 0.32} ${R2 * 0.3} l${R2 * 0.12} -${R2 * 1.1}Z" fill="${c2}"/><path d="M${cx + R2 * 0.5} ${cy + R2 * 0.7} l${R2 * 0.28} ${R2 * 1.15} l-${R2 * 0.42} -${R2 * 0.22} l-${R2 * 0.32} ${R2 * 0.3} l-${R2 * 0.12} -${R2 * 1.1}Z" fill="${c2}"/>` + rosette(cx, cy, R2, 28, c1) + circle(cx, cy, R2 * 0.78, "none", `stroke="${c3}" stroke-width="3"`) + circle(cx, cy, R2 * 0.66, c2) + star(cx, cy, R2 * 0.42, R2 * 0.18, 5, c3);
function certClassic({ pal }) {
  const p = PAL[pal], cx = CW / 2;
  return {
    w: CW,
    h: CH,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, CW, CH, p[3]) },
      { name: "Bordure guilloch\xE9e", svg: rect(36, 36, CW - 72, CH - 72, "none", 0, `stroke="${p[0]}" stroke-width="5"`) + guilloche(CW, CH, 62, 16, p[1], { waves: 110, curves: 3, sw: 1.4, op: 0.85 }) + guilloche(CW, CH, 62, 16, p[0], { waves: 110, curves: 1, sw: 1.2, op: 0.6 }) + rect(112, 112, CW - 224, CH - 224, "none", 0, `stroke="${p[0]}" stroke-width="2"`) + [[112, 112], [CW - 112, 112], [112, CH - 112], [CW - 112, CH - 112]].map(([x, y]) => star(x, y, 22, 9, 4, p[1])).join("") },
      { name: "Titre (modifiable)", svg: T("ACAD\xC9MIE NUM\xC9RIQUE DU B\xC9NIN", { x: cx, y: 230, size: 26, weight: 700, fill: p[1], anchor: "middle", ls: 12 }) + S("Certificat", { x: cx, y: 360, size: 150, fill: p[0], anchor: "middle" }) + T("DE R\xC9USSITE", { x: cx, y: 420, size: 34, weight: 700, fill: p[0], anchor: "middle", ls: 18 }) },
      { name: "B\xE9n\xE9ficiaire (modifiable)", svg: T("Ce certificat est fi\xE8rement d\xE9cern\xE9 \xE0", { x: cx, y: 520, size: 30, weight: 500, fill: "#5B6670", anchor: "middle" }) + S("Afi Houngbo", { x: cx, y: 660, size: 118, fill: p[1], anchor: "middle" }) + line(cx - 330, 698, 660, p[0], 2) + T("pour avoir suivi avec assiduit\xE9 et r\xE9ussi la formation", { x: cx, y: 760, size: 30, weight: 500, fill: "#5B6670", anchor: "middle" }) + G("D\xE9veloppement web et mobile", { x: cx, y: 830, size: 52, weight: 800, fill: p[0], anchor: "middle" }) + T("120 heures \xB7 session de novembre 2026 \xB7 mention Tr\xE8s bien", { x: cx, y: 884, size: 28, weight: 500, fill: "#5B6670", anchor: "middle" }) },
      { name: "Sceau", svg: seal(cx, 1010, 78, p[1], p[0], p[2]) },
      { name: "Signatures", svg: line(240, 1040, 420, p[0], 2) + T("Directeur de la formation", { x: 450, y: 1084, size: 24, weight: 600, fill: "#5B6670", anchor: "middle" }) + line(CW - 660, 1040, 420, p[0], 2) + T("Porto-Novo, le 28 novembre 2026", { x: CW - 450, y: 1084, size: 24, weight: 600, fill: "#5B6670", anchor: "middle" }) }
    ]
  };
}
function certModern({ pal }) {
  const p = PAL[pal];
  return {
    w: CW,
    h: CH,
    defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, CW, CH, "#FFFFFF") },
      { name: "Panneau lat\xE9ral", svg: rect(0, 0, 520, CH, "url(#g)") + circle(0, 1240, 330, p[2], 'opacity=".25"') + circle(520, 0, 200, p[2], 'opacity=".25"') + seal(260, 400, 110, p[2], p[3], p[0]) + G("Certificat", { x: 260, y: 720, size: 64, weight: 800, fill: p[3], anchor: "middle" }) + T("N\xB0 2026-0148", { x: 260, y: 770, size: 26, weight: 600, fill: p[2], anchor: "middle" }) + T("GratLab Acad\xE9mie", { x: 260, y: 1130, size: 26, weight: 700, fill: p[3], anchor: "middle", ls: 4 }) },
      { name: "Titre (modifiable)", svg: T("ATTESTATION DE R\xC9USSITE", { x: 640, y: 210, size: 28, weight: 700, fill: p[1], ls: 12 }) + G("F\xE9licitations", { x: 636, y: 340, size: 120, weight: 800, fill: p[0] }) },
      { name: "B\xE9n\xE9ficiaire (modifiable)", svg: T("D\xE9cern\xE9 \xE0", { x: 640, y: 450, size: 30, weight: 500, fill: "#5B6670" }) + G("Koffi Adjovi", { x: 636, y: 570, size: 100, weight: 800, fill: p[1] }) + line(640, 610, 900, p[0], 3) + paragraph("Pour avoir termin\xE9 avec succ\xE8s le parcours \xAB Design d\u2019interfaces mobiles \xBB et pr\xE9sent\xE9 un projet final devant le jury.", { x: 640, y: 690, maxW: 920, fam: "sans", weight: 500, size: 34, fill: p[0], lh: 1.4 }).svg },
      { name: "D\xE9tails", svg: [["Dur\xE9e", "90 heures"], ["Session", "Nov. 2026"], ["Mention", "Tr\xE8s bien"]].map((d, i) => rect(640 + i * 330, 900, 300, 130, p[3], 18) + T(d[0], { x: 664 + i * 330, y: 950, size: 24, weight: 600, fill: "#5B6670" }) + T(d[1], { x: 664 + i * 330, y: 1004, size: 38, weight: 800, fill: p[0] })).join("") },
      { name: "Signature", svg: line(1300, 1150, 360, p[0], 2) + T("La direction", { x: 1480, y: 1190, size: 24, weight: 600, fill: "#5B6670", anchor: "middle" }) + fakeQr(1560, 100, 130, p[0], 11, "#fff") }
    ]
  };
}
function certAttest({ pal }) {
  const p = PAL[pal];
  return {
    w: CW,
    h: CH,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, CW, CH, "#FFFFFF") + rect(0, 0, CW, 24, p[1]) + rect(0, CH - 24, CW, 24, p[0]) },
      { name: "En-t\xEAte", svg: rect(90, 80, 84, 84, p[0], 22) + circle(132, 122, 20, p[2]) + G("Centre de formation GratLab", { x: 196, y: 120, size: 40, weight: 800, fill: p[0] }) + T("Quartier Ouando \xB7 Porto-Novo \xB7 B\xE9nin \xB7 agr\xE9ment n\xB0 0147/MESFTP", { x: 196, y: 158, size: 22, weight: 500, fill: "#6B7280" }) + T("R\xE9f. ATT-2026-0148", { x: CW - 90, y: 120, size: 26, weight: 700, fill: p[1], anchor: "end" }) + line(90, 200, CW - 180, "#E5E7EB", 2) },
      { name: "Titre (modifiable)", svg: S("Attestation de formation", { x: CW / 2, y: 330, size: 100, fill: p[0], anchor: "middle" }) },
      { name: "Corps (modifiable)", svg: paragraph("Nous soussign\xE9s, certifions que Mademoiselle Afi HOUNGBO, n\xE9e le 12 mars 2004 \xE0 Porto-Novo, a suivi avec assiduit\xE9 la formation \xAB Maintenance informatique et r\xE9seaux \xBB du 4 ao\xFBt au 28 novembre 2026, soit 240 heures de cours th\xE9oriques et pratiques, et a valid\xE9 l\u2019ensemble des modules.", { x: 160, y: 450, maxW: 1430, fam: "sans", weight: 500, size: 36, fill: "#1F2933", lh: 1.55 }).svg + T("En foi de quoi la pr\xE9sente attestation lui est d\xE9livr\xE9e pour servir et valoir ce que de droit.", { x: 160, y: 700, size: 32, weight: 500, fill: "#5B6670" }) },
      { name: "Modules", svg: ["Syst\xE8mes et installation", "R\xE9seaux locaux", "D\xE9pannage mat\xE9riel", "S\xE9curit\xE9 de base"].map((m, i) => rect(160 + i % 2 * 700, 770 + Math.floor(i / 2) * 84, 650, 62, p[3], 14) + circle(192 + i % 2 * 700, 801 + Math.floor(i / 2) * 84, 10, p[1]) + T(m, { x: 218 + i % 2 * 700, y: 812 + Math.floor(i / 2) * 84, size: 28, weight: 600, fill: p[0] })).join("") },
      { name: "Cachet & signature", svg: line(160, 1110, 400, p[0], 2) + T("Le directeur", { x: 360, y: 1150, size: 24, weight: 600, fill: "#5B6670", anchor: "middle" }) + seal(CW / 2, 1070, 74, p[1], p[0], p[2]) + fakeQr(CW - 270, 1e3, 130, p[0], 4, "#fff") + T("Fait \xE0 Porto-Novo, le 28 novembre 2026", { x: CW - 160, y: 1180, size: 22, weight: 500, fill: "#6B7280", anchor: "end" }) }
    ]
  };
}
function certHonor({ pal }) {
  const p = PAL[pal], cx = CW / 2;
  return {
    w: CW,
    h: CH,
    defs: grad("g", p[0], "#050507", 180),
    layers: [
      { name: "Fond", svg: rect(0, 0, CW, CH, "url(#g)") + rays(cx, 560, 1400, 40, p[2], 0.05) },
      { name: "Cadre dor\xE9", svg: rect(46, 46, CW - 92, CH - 92, "none", 0, `stroke="${p[2]}" stroke-width="3"`) + rect(66, 66, CW - 132, CH - 132, "none", 0, `stroke="${p[2]}" stroke-width="10" opacity=".9"`) + guilloche(CW, CH, 100, 12, p[2], { waves: 100, curves: 2, sw: 1.2, op: 0.55 }) },
      { name: "\xC9toile", svg: star(cx, 250, 70, 30, 5, p[2]) + ring(cx, 250, 96, p[2], 3, 0.7) + [-1, 1].map((s) => line(cx + s * 140 - (s < 0 ? 200 : 0), 249, 200, p[2], 2)).join("") },
      { name: "Titre (modifiable)", svg: S("Dipl\xF4me d\u2019honneur", { x: cx, y: 480, size: 140, fill: p[3], anchor: "middle" }) + T("POUR SON EXCELLENCE ET SON ENGAGEMENT", { x: cx, y: 550, size: 28, weight: 700, fill: p[2], anchor: "middle", ls: 10 }) },
      { name: "B\xE9n\xE9ficiaire (modifiable)", svg: G("Mariam Sy", { x: cx, y: 730, size: 128, weight: 800, fill: p[2], anchor: "middle" }) + T("major de la promotion 2026 \xB7 Licence en informatique de gestion", { x: cx, y: 810, size: 32, weight: 500, fill: p[3], anchor: "middle" }) },
      { name: "Signatures", svg: line(280, 1010, 380, p[2], 2) + T("Le pr\xE9sident du jury", { x: 470, y: 1054, size: 24, weight: 600, fill: p[3], anchor: "middle" }) + seal(cx, 960, 66, p[2], p[0], p[3]) + line(CW - 660, 1010, 380, p[2], 2) + T("La directrice", { x: CW - 470, y: 1054, size: 24, weight: 600, fill: p[3], anchor: "middle" }) }
    ]
  };
}
function linkedinDev({ pal }) {
  const W = 1584, H = 396, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Formes", svg: circle(1330, 200, 300, p[2], 'opacity=".22"') + ring(1330, 200, 230, p[3], 2, 0.4) + [[1130, 70], [1500, 340], [1080, 330]].map(([x, y]) => sparkle(x, y, 22, p[3], 0.9)).join("") },
      { name: "Personnage", svg: drawPerson({ x: 1330, y: 405, s: 0.72, pose: "tablet", hair: "afro", top: "jacket", topColor: p[3], bottomColor: p[0], skin: SKIN[0], accent: p[1] }) },
      { name: "Texte (modifiable)", svg: G("Koffi Adjovi", { x: 90, y: 160, size: 92, weight: 800, fill: p[3] }) + T("D\xE9veloppeur web & mobile \xB7 Interfaces rapides et accessibles", { x: 94, y: 222, size: 32, weight: 500, fill: p[2] }) + pill(92, 270, "Disponible pour missions", p[2], p[0], { size: 26, h: 58, padX: 30 }).svg + T("kodjovi.dev", { x: 92 + pill(0, 0, "Disponible pour missions", "", "", { size: 26, padX: 30 }).w + 28, y: 308, size: 28, weight: 600, fill: p[3] }) }
    ]
  };
}
function linkedinBand({ pal }) {
  const W = 1584, H = 396, p = PAL[pal];
  const icons = ["M4 12 l4 4 10 -10", "M12 3v18M3 12h18", "M5 5h14v14H5Z"];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) },
      { name: "Blocs", svg: rect(900, 0, 684, H, p[0]) + circle(1240, 198, 150, p[1]) + circle(1240, 198, 80, p[2]) + rect(1450, 40, 40, 40, p[2], 10) + rect(1010, 300, 60, 60, p[1], 14, 'transform="rotate(14 1040 330)"') + line(90, 70, 130, p[1], 10) },
      { name: "Texte (modifiable)", svg: G("Atelier Afi", { x: 90, y: 190, size: 100, weight: 800, fill: p[0] }) + T("Identit\xE9 visuelle \xB7 Packaging \xB7 Sites web", { x: 94, y: 250, size: 34, weight: 600, fill: p[1] }) + T("Des marques qui se remarquent, de Cotonou \xE0 Dakar.", { x: 94, y: 300, size: 28, weight: 500, fill: "#5B6670" }) }
    ]
  };
}
function facebookShop({ pal }) {
  const W = 1640, H = 624, p = PAL[pal];
  const bag = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 0 H80 L96 190 H-96Z" fill="${c}"/><path d="M-42 0 V-30 a42 42 0 0 1 84 0 V0" fill="none" stroke="${c}" stroke-width="12"/><circle cx="0" cy="90" r="22" fill="${p[3]}" opacity=".6"/></g>`;
  return {
    w: W,
    h: H,
    defs: grad("g", p[3], p[2], 100),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Formes", svg: circle(1300, 330, 340, p[1]) + circle(1300, 330, 250, p[0], 'opacity=".25"') + ring(1300, 330, 290, p[3], 3, 0.5) },
      { name: "Produits", svg: bag(1180, 240, 1.2, p[0]) + bag(1400, 300, 1, p[3]) + bag(1290, 150, 0.7, p[2]) },
      { name: "Personnage", svg: drawPerson({ x: 1010, y: 640, s: 0.9, pose: "hold", hair: "wrap", hairColor: p[1], top: "dress", topColor: p[0], skin: SKIN[2], accent: p[2] }) },
      { name: "Texte (modifiable)", svg: S("Maison K\xE8mi", { x: 80, y: 240, size: 138, fill: p[0] }) + T("Mode et accessoires, cousus \xE0 Cotonou", { x: 86, y: 316, size: 36, weight: 500, fill: p[0] }) + pill(84, 380, "Voir la collection", p[1], p[3], { size: 32, h: 80, padX: 40 }).svg + T("Livraison partout au B\xE9nin", { x: 90, y: 520, size: 28, weight: 600, fill: p[0], opacity: 0.8 }) }
    ]
  };
}
function facebookAgency({ pal }) {
  const W = 1640, H = 624, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 140),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + rays(1250, 700, 1200, 22, p[2], 0.08) },
      { name: "\xC9quipe", svg: drawPerson({ x: 1010, y: 640, s: 0.95, pose: "cross", hair: "bun", top: "jacket", topColor: p[3], bottomColor: p[0], skin: SKIN[2] }) + drawPerson({ x: 1250, y: 650, s: 1.05, pose: "wave", hair: "afro", top: "tee", topColor: p[2], bottomColor: p[0], skin: SKIN[0], accent: p[3] }) + drawPerson({ x: 1480, y: 640, s: 0.95, pose: "point", hair: "short", top: "long", topColor: p[1], bottomColor: p[3], skin: SKIN[4], flip: true }) },
      { name: "Texte (modifiable)", svg: G("Studio Wassa", { x: 80, y: 230, size: 120, weight: 800, fill: p[3] }) + T("Agence de communication digitale", { x: 86, y: 300, size: 40, weight: 500, fill: p[2] }) + pill(84, 360, "Demander un devis", p[2], p[0], { size: 32, h: 80, padX: 40 }).svg + T("Branding \xB7 R\xE9seaux sociaux \xB7 Sites web", { x: 90, y: 500, size: 28, weight: 600, fill: p[3], opacity: 0.85 }) }
    ]
  };
}
function youtubeArt({ pal }) {
  const W = 2560, H = 1440, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 130),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + rays(W / 2, H / 2, 2e3, 40, p[2], 0.06) },
      { name: "D\xE9cor", svg: [[260, 300, 90], [2300, 1150, 120], [2240, 240, 60], [320, 1180, 70]].map(([x, y, r]) => circle(x, y, r, p[2], 'opacity=".22"')).join("") + [[560, 220], [2e3, 1230], [400, 980]].map(([x, y]) => sparkle(x, y, 36, p[3], 0.8)).join("") },
      { name: "Personnage", svg: drawPerson({ x: 2230, y: 1100, s: 1.25, pose: "wave", hair: "braids", top: "tee", topColor: p[3], bottomColor: p[0], skin: SKIN[1], accent: p[1] }) },
      { name: "Zone s\xFBre : titre (modifiable)", svg: G("Code & Caf\xE9", { x: 640, y: 690, size: 190, weight: 800, fill: p[3] }) + T("Tutoriels de programmation en fran\xE7ais", { x: 650, y: 790, size: 62, weight: 500, fill: p[2] }) + pill(644, 850, "Nouvelle vid\xE9o chaque mardi", p[2], p[0], { size: 50, h: 110, padX: 56 }).svg }
    ]
  };
}
function xHeader({ pal }) {
  const W = 1500, H = 500, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[0]) },
      { name: "Motif", svg: Array.from({ length: 12 }, (_, i) => circle(1180, 250, 40 + i * 34, "none", `stroke="${p[1]}" stroke-width="2" opacity="${0.6 - i * 0.045}"`)).join("") + circle(1180, 250, 34, p[2]) },
      { name: "Texte (modifiable)", svg: B("PRODUIT \xB7 DESIGN \xB7 CODE", { x: 80, y: 130, size: 54, fill: p[2], ls: 8 }) + G("Penser simple.", { x: 76, y: 270, size: 120, weight: 800, fill: p[3] }) + G("Livrer vite.", { x: 76, y: 390, size: 120, weight: 800, fill: p[1] }) }
    ]
  };
}
function ebook({ pal }) {
  const W = 1200, H = 1800, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Formes", svg: circle(900, 520, 420, p[2], 'opacity=".25"') + circle(900, 520, 280, p[2], 'opacity=".35"') + circle(900, 520, 130, p[3]) + rect(80, 120, 140, 12, p[2]) },
      { name: "Titre (modifiable)", svg: T("GUIDE PRATIQUE \xB7 \xC9DITION 2027", { x: 80, y: 200, size: 28, weight: 700, fill: p[2], ls: 8 }) + B("VENDRE", { x: 70, y: 980, size: 330, fill: p[3] }) + B("EN LIGNE", { x: 70, y: 1260, size: 270, fill: p[2] }) + T("De la premi\xE8re vente \xE0 100 clients : m\xE9thode compl\xE8te pour les commer\xE7ants du B\xE9nin.", { x: 80, y: 1360, size: 38, weight: 500, fill: p[3] }) },
      { name: "Auteur", svg: rect(0, 1600, W, 200, p[0], 0, 'opacity=".55"') + G("Afi Houngbo", { x: 80, y: 1710, size: 60, weight: 800, fill: p[3] }) + T("\xC9ditions GratLab", { x: W - 80, y: 1710, size: 30, weight: 600, fill: p[2], anchor: "end" }) }
    ]
  };
}
function novel({ pal }) {
  const W = 1200, H = 1800, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("s", p[1], p[2], 180),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[0]) + rect(0, 0, W, 1100, "url(#s)") },
      { name: "Illustration", svg: circle(600, 700, 230, p[3], 'opacity=".9"') + `<path d="M0 1100 Q300 880 600 1010 T1200 960 V1100Z" fill="${p[0]}" opacity=".7"/><path d="M0 1100 Q250 960 520 1060 T1200 1040 V1100Z" fill="${p[0]}"/>` + drawPerson({ x: 600, y: 1090, s: 0.95, pose: "stand", hair: "headwrap", top: "boubou", topColor: p[0], skin: SKIN[3] }).replace("headwrap", "wrap") + sparkle(240, 300, 30, p[3], 0.9) + sparkle(940, 420, 24, p[3], 0.9) },
      { name: "Titre (modifiable)", svg: S("La rivi\xE8re", { x: 600, y: 1300, size: 170, fill: p[3], anchor: "middle" }) + S("aux deux lunes", { x: 600, y: 1440, size: 110, fill: p[2], anchor: "middle" }) + line(540, 1500, 120, p[2], 4) + T("ROMAN", { x: 600, y: 1570, size: 30, weight: 700, fill: p[3], anchor: "middle", ls: 14 }) + G("Yao Dossou", { x: 600, y: 1700, size: 56, weight: 700, fill: p[3], anchor: "middle" }) }
    ]
  };
}
function podcast({ pal }) {
  const W = 1600, H = 1600, p = PAL[pal], r = rng(8);
  let wave = "";
  for (let i = 0; i < 40; i++) {
    const h = 30 + r() * 170;
    wave += rect(150 + i * 32, 1330 - h / 2, 16, h, i % 3 ? p[3] : p[2], 8);
  }
  return {
    w: W,
    h: H,
    defs: grad("g", p[1], p[0], 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + circle(1250, 350, 420, p[2], 'opacity=".18"') },
      { name: "Buste", svg: avatar(1100, 520, 270, { skin: SKIN[0], bg: p[2], top: p[0], style: "afro" }) + `<path d="M830 480 a270 270 0 0 1 540 0" fill="none" stroke="${p[3]}" stroke-width="26" stroke-linecap="round"/><rect x="810" y="470" width="56" height="130" rx="26" fill="${p[3]}"/><rect x="1334" y="470" width="56" height="130" rx="26" fill="${p[3]}"/>` },
      { name: "Onde sonore", svg: wave },
      { name: "Titre (modifiable)", svg: B("PAROLES", { x: 110, y: 700, size: 330, fill: p[3] }) + B("D\u2019ENTREPRENEURS", { x: 110, y: 960, size: 210, fill: p[2] }) + T("Le podcast des b\xE2tisseurs \xB7 chaque jeudi", { x: 116, y: 1060, size: 44, weight: 600, fill: p[3] }) + T("avec Afi Houngbo", { x: 116, y: 1520, size: 40, weight: 600, fill: p[3] }) }
    ]
  };
}
function album({ pal }) {
  const W = 1600, H = 1600, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[2], p[1], 180),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[0]) },
      { name: "Soleil", svg: circle(800, 700, 560, "url(#g)") + [0, 1, 2, 3, 4, 5, 6].map((i) => rect(240, 760 + i * 70, 1120, 18 + i * 8, p[0])).join("") },
      { name: "Vagues", svg: [0, 1, 2].map((i) => `<path d="M0 ${1250 + i * 90} Q200 ${1190 + i * 90} 400 ${1250 + i * 90} T800 ${1250 + i * 90} T1200 ${1250 + i * 90} T1600 ${1250 + i * 90} V1600 H0Z" fill="${[p[1], p[2], p[3]][i]}" opacity="${0.35 + i * 0.25}"/>`).join("") },
      { name: "Titre (modifiable)", svg: G("HARMATTAN", { x: 800, y: 190, size: 150, weight: 800, fill: p[3], anchor: "middle", ls: 14 }) + T("MAWULI  \xB7  ALBUM  \xB7  2027", { x: 800, y: 270, size: 34, weight: 700, fill: p[2], anchor: "middle", ls: 12 }) }
    ]
  };
}
function magazine({ pal }) {
  const W = 1200, H = 1600, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[2], p[1], 180),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + circle(620, 760, 430, p[3], 'opacity=".35"') },
      { name: "Personnage", svg: drawPerson({ x: 640, y: 1500, s: 2.1, pose: "hip", hair: "afro", top: "jacket", topColor: p[0], bottomColor: p[0], skin: SKIN[2], accent: p[3], shoe: p[3] }) },
      { name: "Titre du magazine (modifiable)", svg: S("K\xE8mi", { x: 600, y: 270, size: 280, fill: p[0], anchor: "middle" }) + T("LE MAGAZINE DE LA CR\xC9ATION AFRICAINE \xB7 N\xB0 12 \xB7 JANVIER 2027", { x: 600, y: 320, size: 20, weight: 700, fill: p[0], anchor: "middle", ls: 4 }) },
      { name: "Titres de une (modifiables)", svg: B("ENTRETIEN", { x: 60, y: 560, size: 110, fill: p[0] }) + T("Mariam Sy, la designer qui\nhabille Dakar", { x: 62, y: 610, size: 30, weight: 700, fill: p[0] }).replace("\n", " ") + B("TENDANCES 2027", { x: W - 60, y: 1210, size: 100, fill: p[3], anchor: "end" }) + T("10 couleurs \xE0 adopter d\xE8s maintenant", { x: W - 60, y: 1256, size: 28, weight: 700, fill: p[3], anchor: "end" }) + rect(0, 1470, W, 130, p[0]) + T("Reportage : les ateliers de Ouidah \xB7 Guide : bien choisir son wax", { x: W / 2, y: 1545, size: 30, weight: 600, fill: p[3], anchor: "middle" }) }
    ]
  };
}
function eventCover({ pal }) {
  const W = 1920, H = 1005, p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + rays(1500, 500, 1400, 30, p[2], 0.08) },
      { name: "Formes", svg: circle(1520, 500, 380, p[2], 'opacity=".25"') + circle(1520, 500, 250, p[3]) + star(1520, 500, 130, 56, 8, p[1]) },
      { name: "Date", svg: rect(110, 150, 260, 290, p[3], 28) + B("D\xC9C", { x: 240, y: 270, size: 110, fill: p[1], anchor: "middle" }) + B("18", { x: 240, y: 410, size: 190, fill: p[0], anchor: "middle" }) },
      { name: "Titre (modifiable)", svg: G("Nuit des", { x: 420, y: 290, size: 100, weight: 700, fill: p[2] }) + G("cr\xE9ateurs", { x: 414, y: 410, size: 150, weight: 800, fill: p[3] }) + T("Musique live, mode et gastronomie \xB7 Entr\xE9e libre", { x: 424, y: 490, size: 38, weight: 500, fill: p[3] }) + pill(420, 560, "Je participe", p[2], p[0], { size: 36, h: 90, padX: 52 }).svg + T("Villa Karo, Cotonou \xB7 d\xE8s 18 h", { x: 424, y: 740, size: 34, weight: 700, fill: p[3] }) }
    ]
  };
}
const D = (title, cat, fn, pal, tags, desc) => [title, cat, fn, { pal }, tags, desc];
const P = "Print & papeterie", R = "R\xE9seaux sociaux";
module.exports = {
  list: [
    D("Certificat Classique \u2014 Guillochis", P, certClassic, "indigo", ["certificat", "dipl\xF4me", "formation", "sceau", "a4 paysage"], "Certificat A4 paysage \xE0 bordure guilloch\xE9e, sceau \xE0 rubans, titre en serif et zones de signatures. Enti\xE8rement modifiable."),
    D("Certificat Moderne \u2014 F\xE9licitations", P, certModern, "ocean", ["certificat", "attestation", "moderne", "formation", "a4 paysage"], "Certificat moderne avec panneau lat\xE9ral en d\xE9grad\xE9, sceau, d\xE9tails de session et code QR de v\xE9rification \xE0 remplacer."),
    D("Attestation de formation \u2014 Officielle", P, certAttest, "forest", ["attestation", "formation", "centre", "officiel", "a4 paysage"], "Attestation officielle avec en-t\xEAte de centre, texte administratif, modules valid\xE9s, cachet et code QR."),
    D("Dipl\xF4me d\u2019honneur \u2014 Or sur nuit", P, certHonor, "ink", ["dipl\xF4me", "honneur", "m\xE9rite", "major", "a4 paysage"], "Dipl\xF4me d\u2019honneur sombre \xE0 cadre dor\xE9 et guillochis, pour majors de promotion et prix d\u2019excellence."),
    D("Certificat Classique \u2014 For\xEAt", P, certClassic, "forest", ["certificat", "dipl\xF4me", "agriculture", "formation", "a4 paysage"], "Version verte du certificat classique, pour formations agricoles, environnement et sant\xE9."),
    D("Certificat Moderne \u2014 Rose", P, certModern, "rose", ["certificat", "attestation", "moderne", "atelier", "a4 paysage"], "Version rose du certificat moderne, pour ateliers cr\xE9atifs, coaching et formations en ligne."),
    D("Attestation de formation \u2014 Indigo", P, certAttest, "indigo", ["attestation", "formation", "stage", "officiel", "a4 paysage"], "Version indigo de l\u2019attestation officielle, pour \xE9coles, instituts et centres de formation professionnelle."),
    D("Dipl\xF4me d\u2019honneur \u2014 Rose et or", P, certHonor, "rose", ["dipl\xF4me", "honneur", "r\xE9compense", "troph\xE9e", "a4 paysage"], "Version prune et or du dipl\xF4me d\u2019honneur, pour concours, tournois et remises de prix."),
    D("Banni\xE8re LinkedIn \u2014 D\xE9veloppeur", R, linkedinDev, "indigo", ["linkedin", "banni\xE8re", "d\xE9veloppeur", "profil", "freelance"], "Banni\xE8re 1584\xD7396 avec personnage tablette, titre, pastille de disponibilit\xE9 et adresse de portfolio."),
    D("Banni\xE8re LinkedIn \u2014 Studio cr\xE9atif", R, linkedinBand, "rose", ["linkedin", "banni\xE8re", "designer", "agence", "branding"], "Banni\xE8re LinkedIn sobre et graphique, \xE0 bloc de formes, pour designers, agences et consultants."),
    D("Couverture Facebook \u2014 Boutique mode", R, facebookShop, "sand", ["facebook", "couverture", "boutique", "mode", "page"], "Couverture de page 1640\xD7624 avec sacs, personnage, titre en serif et bouton d\u2019appel."),
    D("Couverture Facebook \u2014 Agence", R, facebookAgency, "ocean", ["facebook", "couverture", "agence", "\xE9quipe", "services"], "Couverture de page pour agence ou prestataire de services, avec trois personnages, rayons et bouton de devis."),
    D("Banni\xE8re YouTube \u2014 Code & Caf\xE9", R, youtubeArt, "forest", ["youtube", "banni\xE8re", "cha\xEEne", "tutoriel", "channel art"], "Habillage de cha\xEEne YouTube 2560\xD71440 avec zone s\xFBre centrale, personnage et pastille de rythme de publication."),
    D("En-t\xEAte X \u2014 Penser simple", R, xHeader, "ink", ["x", "twitter", "en-t\xEAte", "banni\xE8re", "profil"], "En-t\xEAte 1500\xD7500 pour profil X, aux cercles concentriques et grande typographie."),
    D("Banni\xE8re LinkedIn \u2014 Oc\xE9an", R, linkedinDev, "ocean", ["linkedin", "banni\xE8re", "consultant", "tech", "profil"], "Version bleue de la banni\xE8re LinkedIn \xE0 personnage, pour ing\xE9nieurs, data et consultants."),
    D("Couverture Facebook \u2014 Boutique rose", R, facebookShop, "rose", ["facebook", "couverture", "beaut\xE9", "boutique", "page"], "Version rose de la couverture de boutique, pour cosm\xE9tiques, pr\xEAt-\xE0-porter et accessoires."),
    D("Couverture ebook \u2014 Vendre en ligne", R, ebook, "sunset", ["ebook", "couverture", "guide", "livre", "pdf"], "Couverture d\u2019ebook 1200\xD71800 \xE0 typographie condens\xE9e g\xE9ante, pour guides pratiques et lead magnets."),
    D("Couverture roman \u2014 La rivi\xE8re aux deux lunes", R, novel, "indigo", ["livre", "roman", "couverture", "illustration", "\xE9dition"], "Couverture de roman illustr\xE9e : lune, collines et personnage en boubou, titre en serif."),
    D("Couverture podcast \u2014 Paroles d\u2019entrepreneurs", R, podcast, "sunset", ["podcast", "couverture", "audio", "spotify", "carr\xE9"], "Pochette de podcast 1600\xD71600 avec animateur casqu\xE9, onde sonore et titre en capitales condens\xE9es."),
    D("Pochette d\u2019album \u2014 Harmattan", R, album, "sunset", ["album", "pochette", "musique", "single", "carr\xE9"], "Pochette 1600\xD71600 d\u2019inspiration synthwave : soleil ray\xE9, vagues et grand titre espac\xE9."),
    D("Couverture de magazine \u2014 K\xE8mi", R, magazine, "rose", ["magazine", "couverture", "presse", "mode", "une"], "Une de magazine avec titre en serif, personnage en pied et titres de une modifiables."),
    D("Couverture d\u2019\xE9v\xE9nement \u2014 Nuit des cr\xE9ateurs", R, eventCover, "indigo", ["facebook", "\xE9v\xE9nement", "couverture", "soir\xE9e", "date"], "Couverture d\u2019\xE9v\xE9nement 1920\xD71005 avec bloc date, \xE9toile, titre et bouton de participation."),
    D("Couverture ebook \u2014 Guide vert", R, ebook, "forest", ["ebook", "couverture", "guide", "agriculture", "pdf"], "Version verte de la couverture d\u2019ebook, pour guides agricoles, bien-\xEAtre et d\xE9veloppement personnel."),
    D("Couverture podcast \u2014 Bleu nuit", R, podcast, "indigo", ["podcast", "couverture", "tech", "audio", "carr\xE9"], "Version indigo de la pochette de podcast, pour \xE9missions tech, business et actualit\xE9s.")
  ]
};
