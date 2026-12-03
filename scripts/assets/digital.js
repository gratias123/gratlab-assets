"use strict";
const { text, rect, circle, PAL, paragraph, measure, rng } = require("./lib");
const { T, grad, radial, poly, star, sparkle, ring, pill, avatar } = require("./kit");
const { drawPerson, SKIN } = require("./people");
const W = 1500, H = 2121;
const B = (s, o) => text(s, { fam: "bebas", ...o });
const G = (s, o) => text(s, { fam: "brico", ...o });
const dots = (x, y, cols, rows, gap, c, op = 0.25) => {
  let o = "";
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) o += circle(x + i * gap, y + j * gap, 4, c, `opacity="${op}"`);
  return o;
};
const check = (x, y, c, bg) => circle(x, y, 22, bg) + `<path d="M${x - 10} ${y} l7 8 l13 -16" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const cursor = (x, y, s, fill, stroke) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 L0 74 L19 56 L32 88 L48 81 L35 50 L62 50Z" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>`;
const magnifier = (x, y, s, c) => ring(x, y, 22 * s, c, 7 * s) + `<path d="M${x + 16 * s} ${y + 16 * s} L${x + 36 * s} ${y + 36 * s}" stroke="${c}" stroke-width="${8 * s}" stroke-linecap="round"/>`;
const footer = (p, big, l1, l2) => ({ name: "Pied de page", svg: rect(0, 1930, W, 191, p[3]) + B(big, { x: 70, y: 2062, size: 128, fill: p[0] }) + T(l1, { x: W - 70, y: 2024, size: 34, weight: 700, fill: p[0], anchor: "end" }) + T(l2, { x: W - 70, y: 2070, size: 30, weight: 500, fill: p[0], anchor: "end", opacity: 0.8 }) });
const chip = (x, y, label, bg, fg, size = 28) => {
  const w = measure(label, { fam: "sans", weight: 700, size }) + 44;
  return rect(x, y, w, 56, bg, 28) + T(label, { x: x + 22, y: y + 38, size, weight: 700, fill: fg });
};
const win = (x, y, w, h, p, url) => rect(x + 12, y + 20, w, h, "#000", 28, 'opacity=".18"') + rect(x, y, w, h, "#fff", 28) + rect(x, y, w, 72, p[3], 28) + rect(x, y + 40, w, 32, p[3]) + [0, 1, 2].map((i) => circle(x + 40 + i * 34, y + 36, 10, [p[1], p[2], p[0]][i])).join("") + rect(x + 170, y + 18, w - 220, 38, "#fff", 19) + T(url, { x: x + 192, y: y + 46, size: 22, weight: 500, fill: p[0], opacity: 0.7 });
function webAgency({ pal }) {
  const p = PAL[pal], bx = 130, by = 700;
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + dots(90, 110, 16, 3, 88, p[3], 0.22) },
      { name: "Titre (modifiable)", svg: B("VOTRE SITE", { x: 90, y: 440, size: 330, fill: p[3] }) + B("WEB PRO", { x: 90, y: 720, size: 250, fill: p[2], ls: 6 }) },
      { name: "Fen\xEAtre de navigateur", svg: win(bx + 20, by + 120, 1240, 640, p, "www.votre-marque.com") + rect(bx + 60, by + 240, 1160, 250, p[1], 20) + G("Vendez en ligne,\nd\xE8s aujourd\u2019hui".split("\n")[0], { x: bx + 110, y: by + 350, size: 62, fill: "#fff" }) + T("Un site rapide, beau et trouv\xE9 sur Google.", { x: bx + 110, y: by + 410, size: 30, weight: 500, fill: "#fff" }) + rect(bx + 110, by + 438, 250, 22, "#fff", 11, 'opacity=".9"') + [0, 1, 2].map((i) => rect(bx + 60 + i * 390, by + 520, 370, 200, p[3], 18) + rect(bx + 80 + i * 390, by + 540, 330, 100, [p[2], p[1], p[0]][i], 12, 'opacity=".85"') + rect(bx + 80 + i * 390, by + 664, 220, 16, p[0], 8, 'opacity=".5"') + rect(bx + 80 + i * 390, by + 692, 140, 14, p[0], 7, 'opacity=".25"')).join("") + cursor(bx + 1010, by + 560, 2, "#fff", p[0]) },
      { name: "Offres", svg: [["Site vitrine pour entreprise", 1], ["Boutique en ligne avec Mobile Money", 1], ["Application web sur mesure", 1], ["R\xE9f\xE9rencement Google inclus", 1]].map((o, i) => check(120, 1620 + i * 70, p[0], p[2]) + T(o[0], { x: 164, y: 1630 + i * 70, size: 38, weight: 700, fill: p[3] })).join("") },
      footer(p, "DEVIS GRATUIT", "+229 01 97 00 00 00", "contact@votre-marque.com \xB7 Cotonou")
    ]
  };
}
function seoPoster({ pal }) {
  const p = PAL[pal], x0 = 120;
  const bars = [120, 170, 230, 310, 400, 500, 610];
  return {
    w: W,
    h: H,
    defs: grad("g", p[3], p[2], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + dots(1180, 110, 5, 5, 60, p[0], 0.18) },
      { name: "Titre (modifiable)", svg: B("SOYEZ", { x: 100, y: 330, size: 290, fill: p[0] }) + B("PREMIER", { x: 100, y: 590, size: 290, fill: p[1] }) + G("sur Google", { x: 104, y: 720, size: 120, weight: 800, fill: p[0] }) },
      { name: "Barre de recherche", svg: rect(x0 + 8, 828, 1260, 120, "#000", 60, 'opacity=".12"') + rect(x0, 816, 1260, 120, "#fff", 60) + magnifier(x0 + 70, 874, 1, p[0]) + T("agence web \xE0 Cotonou", { x: x0 + 140, y: 890, size: 44, weight: 500, fill: p[0] }) },
      { name: "R\xE9sultats", svg: [1, 0.55].map((o, i) => {
        const y = 990 + i * 170;
        return rect(x0, y, 1260, 150, "#fff", 24, `opacity="${i ? 0.8 : 1}"`) + (i === 0 ? rect(x0, y, 14, 160, p[1], 7) + rect(x0 + 1060, y + 28, 150, 44, p[1], 22) + T("N\xB0 1", { x: x0 + 1135, y: y + 60, size: 28, weight: 800, fill: "#fff", anchor: "middle" }) : "") + rect(x0 + 50, y + 34, i ? 540 : 700, 30, i ? p[0] : p[1], 15, `opacity="${i ? 0.35 : 1}"`) + rect(x0 + 50, y + 84, 380, 18, "#1F9D6B", 9, 'opacity=".6"') + rect(x0 + 50, y + 118, 900, 14, p[0], 7, 'opacity=".22"');
      }).join("") },
      { name: "Courbe de croissance", svg: bars.map((h, i) => rect(x0 + 40 + i * 175, 1880 - h * 0.62, 120, h * 0.62, i === 6 ? p[1] : p[0], 14, `opacity="${i === 6 ? 1 : 0.18 + i * 0.07}"`)).join("") + `<path d="M${x0 + 90} 1790 L${x0 + 265} 1760 L${x0 + 440} 1720 L${x0 + 615} 1670 L${x0 + 790} 1620 L${x0 + 965} 1560 L${x0 + 1140} 1500" fill="none" stroke="${p[1]}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + circle(x0 + 1140, 1500, 22, p[1]) + rect(x0 + 700, 1400, 340, 80, p[0], 40) + T("+240 % de visites", { x: x0 + 870, y: 1452, size: 32, weight: 800, fill: "#fff", anchor: "middle" }) },
      { name: "Signature", svg: T("Audit SEO offert \xB7 gratlab.bj", { x: 120, y: 1990, size: 34, weight: 700, fill: p[0] }) + chip(1020, 1948, "R\xE9servez", p[1], "#fff") }
    ]
  };
}
function brandPoster({ pal }) {
  const p = PAL[pal], cols = [p[0], p[1], p[2], p[3], "#fff"];
  return {
    w: W,
    h: H,
    defs: grad("g", p[3], "#fff", 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + rect(0, 0, W, 90, p[0]) },
      { name: "Sp\xE9cimen typographique", svg: circle(480, 760, 380, p[0]) + G("Aa", { x: 480, y: 900, size: 440, weight: 800, fill: p[3], anchor: "middle" }) + T("Bricolage Grotesque", { x: 480, y: 1030, size: 40, weight: 600, fill: p[2], anchor: "middle" }) },
      { name: "Logo", svg: rect(900, 400, 480, 480, p[1], 110) + circle(1140, 640, 150, p[3]) + circle(1140, 640, 80, p[1]) + sparkle(1260, 520, 46, p[2]) + G("marque", { x: 1140, y: 960, size: 90, weight: 800, fill: p[0], anchor: "middle" }) },
      { name: "Palette", svg: cols.map((c, i) => circle(210 + i * 270, 1340, 110, c, `stroke="${p[0]}" stroke-opacity=".25" stroke-width="3"`) + T(c.toUpperCase(), { x: 210 + i * 270, y: 1520, size: 28, weight: 700, fill: p[0], anchor: "middle" })).join("") },
      { name: "Titre (modifiable)", svg: B("IDENTIT\xC9", { x: 90, y: 1790, size: 230, fill: p[0] }) + B("VISUELLE", { x: 90 + measure("IDENTIT\xC9 ", { fam: "bebas", size: 230 }) + 20, y: 1790, size: 230, fill: p[1] }) + T("Logo \xB7 couleurs \xB7 typographie \xB7 charte graphique", { x: 94, y: 1872, size: 40, weight: 600, fill: p[0] }) },
      footer(p, "BRAND DESIGN", "Votre marque, coh\xE9rente partout", "Kit complet livr\xE9 en PSD et PDF")
    ]
  };
}
function aiPoster({ pal }) {
  const p = PAL[pal], rg = rng(11), layers = [[1, 380], [2, 600], [3, 600], [4, 380]];
  const cols = [3, 5, 5, 3], xs = [260, 560, 940, 1240], pts = cols.map((n, c) => Array.from({ length: n }, (_, i) => [xs[c], 1170 + (i - (n - 1) / 2) * 190]));
  let links = "";
  for (let c = 0; c < 3; c++) for (const a of pts[c]) for (const b of pts[c + 1]) links += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${p[2]}" stroke-width="2.5" opacity="${0.18 + rg() * 0.3}"/>`;
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 150) + radial("glow", p[2], p[0]),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + circle(750, 1170, 700, "url(#glow)", 'opacity=".35"') },
      { name: "R\xE9seau neuronal", svg: links + pts.flat().map((q, i) => circle(q[0], q[1], 34, i % 3 ? p[3] : p[2]) + ring(q[0], q[1], 52, p[2], 3, 0.4)).join("") + sparkle(1330, 700, 60, p[3]) + sparkle(190, 1500, 40, p[2]) },
      { name: "Titre (modifiable)", svg: B("INTELLIGENCE", { x: 90, y: 330, size: 270, fill: p[3] }) + B("ARTIFICIELLE", { x: 90, y: 580, size: 270, fill: p[2], ls: 4 }) + T("Formation pratique : ChatGPT, Gemini, Midjourney et automatisation", { x: 94, y: 670, size: 38, weight: 600, fill: p[3] }) },
      { name: "Modules", svg: ["Prompts efficaces", "Cr\xE9er des visuels", "Automatiser le travail", "Coder avec l\u2019IA"].map((t, i) => chip(90 + i % 2 * 560, 1620 + Math.floor(i / 2) * 84, t, i % 3 ? p[3] : p[2], p[0], 30)).join("") },
      footer(p, "D\xC8S LE 15 JANVIER", "Inscription : +229 01 97 00 00 00", "8 semaines \xB7 en ligne et en pr\xE9sentiel")
    ]
  };
}
function socialPoster({ pal }) {
  const p = PAL[pal], px = 760, py = 760;
  const post = (y, c1, c2) => rect(px - 200, y, 400, 300, c1, 18) + circle(px - 130, y + 40, 24, c2) + rect(px - 90, y + 24, 150, 14, p[0], 7, 'opacity=".5"') + rect(px - 170, y + 80, 340, 150, c2, 14, 'opacity=".85"') + `<path d="M${px - 160} ${y + 262} q14 -20 28 0 q14 -20 28 0 q-28 36 -56 0Z" fill="${p[1]}"/>` + rect(px - 100, y + 252, 80, 12, p[0], 6, 'opacity=".25"');
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 165),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + dots(1150, 130, 6, 4, 54, p[3], 0.22) },
      { name: "Titre (modifiable)", svg: B("COMMUNITY", { x: 90, y: 330, size: 300, fill: p[3] }) + B("MANAGER", { x: 90, y: 590, size: 270, fill: p[2], ls: 6 }) },
      { name: "T\xE9l\xE9phone", svg: rect(px - 250 + 16, py - 40 + 24, 500, 960, "#000", 64, 'opacity=".2"') + rect(px - 250, py - 40, 500, 960, "#0B0F14", 64) + rect(px - 226, py - 16, 452, 912, p[3], 46) + rect(px - 60, py + 6, 120, 18, "#0B0F14", 9) + post(py + 60, "#fff", p[2]) + post(py + 400, "#fff", p[1]) },
      { name: "Bulles de r\xE9actions", svg: rect(1010, 780, 300, 96, "#fff", 48) + `<path d="M1050 830 q18 -26 36 0 q18 -26 36 0 q-36 46 -72 0Z" fill="${p[1]}"/>` + T("12,4 k", { x: 1150, y: 846, size: 40, weight: 800, fill: p[0] }) + rect(150, 1260, 330, 96, p[2], 48) + T("+3 200 abonn\xE9s", { x: 315, y: 1322, size: 30, weight: 800, fill: p[0], anchor: "middle" }) + rect(180, 1010, 280, 96, "#fff", 48) + T("Nouveau Reel", { x: 320, y: 1072, size: 30, weight: 800, fill: p[0], anchor: "middle" }) + sparkle(1250, 640, 50, p[2]) },
      { name: "Personnage", svg: drawPerson({ x: 1180, y: 1730, s: 1.5, pose: "phone", hair: "braids", top: "jacket", topColor: p[3], skin: SKIN[4], accent: p[1], hairColor: "#120A08", bottomColor: p[0] }) },
      { name: "Services", svg: ["Strat\xE9gie de contenu", "Calendrier \xE9ditorial", "Visuels et vid\xE9os", "Rapport mensuel"].map((t, i) => check(120, 1700 + i * 62, p[0], p[2]) + T(t, { x: 164, y: 1712 + i * 62, size: 36, weight: 700, fill: p[3] })).join("") },
      footer(p, "G\xC9REZ VOS R\xC9SEAUX", "Packs \xE0 partir de 50 000 F / mois", "Facebook \xB7 Instagram \xB7 TikTok \xB7 LinkedIn")
    ]
  };
}
function uxPoster({ pal }) {
  const p = PAL[pal];
  const screen = (x, y, w, h, a, b) => rect(x + 14, y + 20, w, h, "#000", 40, 'opacity=".16"') + rect(x, y, w, h, "#fff", 40) + rect(x + 26, y + 26, w - 52, 170, a, 24) + circle(x + 80, y + 262, 30, b) + rect(x + 130, y + 242, w - 210, 18, p[0], 9, 'opacity=".5"') + rect(x + 130, y + 272, w - 260, 14, p[0], 7, 'opacity=".22"') + [0, 1].map((i) => rect(x + 26 + i * ((w - 62) / 2 + 10), y + 330, (w - 62) / 2, 150, i ? p[2] : p[3], 18)).join("") + rect(x + 26, y + h - 120, w - 52, 80, p[1], 40) + T("Commander", { x: x + w / 2, y: y + h - 68, size: 32, weight: 800, fill: "#fff", anchor: "middle" });
  return {
    w: W,
    h: H,
    defs: grad("g", p[3], p[2], 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + dots(80, 80, 24, 34, 60, p[0], 0.1) },
      { name: "Titre (modifiable)", svg: B("UI / UX", { x: 90, y: 400, size: 380, fill: p[0] }) + B("DESIGN", { x: 90, y: 690, size: 270, fill: p[1], ls: 8 }) },
      { name: "\xC9crans", svg: screen(150, 860, 520, 940, p[1], p[2]) + screen(800, 760, 520, 940, p[0], p[1]) },
      { name: "Guides et curseur", svg: `<path d="M120 800 H1380" stroke="${p[1]}" stroke-width="3" stroke-dasharray="14 12"/>` + [[150, 860], [670, 860], [800, 760], [1320, 760]].map((q) => rect(q[0] - 9, q[1] - 9, 18, 18, "#fff", 3, `stroke="${p[1]}" stroke-width="4"`)).join("") + cursor(1110, 1300, 2.2, p[0], "#fff") + chip(150, 1840, "Wireframe", p[0], p[3], 26) + chip(360, 1840, "Prototype", p[1], "#fff", 26) + chip(570, 1840, "Tests utilisateurs", p[2], p[0], 26) },
      footer(p, "FORMATION UI/UX", "Figma \xB7 recherche \xB7 prototypage", "Atelier de 4 semaines \xB7 Porto-Novo")
    ]
  };
}
function codePoster({ pal }) {
  const p = PAL[pal], r = rng(5);
  const colors = [p[1], p[2], p[3], "#FF9BC9", "#9AE6A0"];
  let code = "";
  const rows = 15, ind = [0, 0, 1, 1, 2, 2, 1, 0, 0, 1, 1, 2, 1, 0, 0];
  for (let i = 0; i < rows; i++) {
    let x = 230 + ind[i] * 70;
    const n = 2 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const w = 90 + Math.floor(r() * 190);
      code += rect(x, 790 + i * 62, w, 22, colors[Math.floor(r() * 5)], 11, 'opacity=".9"');
      x += w + 22;
    }
    code += T(String(i + 1).padStart(2, "0"), { x: 150, y: 812 + i * 62, size: 24, weight: 600, fill: "#fff", opacity: 0.35 });
  }
  return {
    w: W,
    h: H,
    defs: grad("g", p[1], p[0], 165),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Titre (modifiable)", svg: B("APPRENEZ", { x: 90, y: 330, size: 300, fill: p[3] }) + B("\xC0 CODER", { x: 90, y: 600, size: 300, fill: p[2], ls: 4 }) + T("HTML \xB7 CSS \xB7 JavaScript \xB7 Python \u2014 de z\xE9ro \xE0 votre premier projet", { x: 94, y: 690, size: 36, weight: 600, fill: p[3] }) },
      { name: "\xC9diteur de code", svg: rect(110 + 14, 740 + 22, 1280, 1e3, "#000", 32, 'opacity=".25"') + rect(110, 740, 1280, 1e3, "#0B0F1A", 32) + rect(110, 740, 1280, 8, p[1], 4) + [0, 1, 2].map((i) => circle(160 + i * 36, 780, 11, ["#FF5F57", "#FEBC2E", "#28C840"][i])).join("") + T("index.js", { x: 400, y: 790, size: 26, weight: 600, fill: "#fff", opacity: 0.6 }) + code },
      { name: "Badges", svg: rect(1040, 1500, 280, 150, p[3], 28) + G("</>", { x: 1180, y: 1600, size: 90, weight: 800, fill: p[0], anchor: "middle" }) + rect(1160, 1300, 200, 120, p[2], 24) + G("{ }", { x: 1260, y: 1388, size: 70, weight: 800, fill: p[0], anchor: "middle" }) },
      footer(p, "INSCRIPTIONS", "Cours du soir et week-end", "gratlab.bj/formations")
    ]
  };
}
function graphicPoster({ pal }) {
  const p = PAL[pal];
  const anchors = [[250, 1450], [620, 900], [1e3, 1250], [1280, 820]];
  const handles = [[[330, 1e3]], [[520, 780], [740, 1020]], [[900, 1380], [1140, 1100]], [[1180, 700]]];
  const handleSvg = (a, h) => h.map((q) => `<path d="M${a[0]} ${a[1]} L${q[0]} ${q[1]}" stroke="${p[0]}" stroke-width="3" opacity=".6"/>` + circle(q[0], q[1], 13, p[3], `stroke="${p[0]}" stroke-width="4"`)).join("");
  return {
    w: W,
    h: H,
    defs: grad("g", p[3], "#fff", 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + dots(100, 700, 22, 14, 62, p[0], 0.12) },
      { name: "Formes", svg: circle(380, 1100, 190, p[1]) + rect(820, 1130, 300, 300, p[2], 40, 'transform="rotate(14 970 1280)"') + poly([[1150, 760], [1330, 1060], [970, 1060]], p[0]) },
      { name: "Courbe de B\xE9zier", svg: `<path d="M250 1450 C330 1000 520 780 620 900 C740 1020 900 1380 1000 1250 C1140 1100 1180 700 1280 820" fill="none" stroke="${p[0]}" stroke-width="10" stroke-linecap="round"/>` + anchors.map((a, i) => handleSvg(a, handles[i])).join("") + anchors.map((a) => rect(a[0] - 18, a[1] - 18, 36, 36, "#fff", 4, `stroke="${p[0]}" stroke-width="6"`)).join("") + cursor(1020, 1290, 1.7, p[0], "#fff") },
      { name: "Titre (modifiable)", svg: B("GRAPHISTE", { x: 90, y: 400, size: 360, fill: p[0] }) + B("& DIRECTEUR ARTISTIQUE", { x: 94, y: 560, size: 120, fill: p[1], ls: 4 }) + T("Logos \xB7 affiches \xB7 r\xE9seaux sociaux \xB7 packaging", { x: 94, y: 640, size: 40, weight: 600, fill: p[0] }) },
      { name: "Palette", svg: [p[0], p[1], p[2], p[3], "#fff"].map((c, i) => rect(90 + i * 120, 1640, 100, 100, c, 24, `stroke="${p[0]}" stroke-opacity=".3" stroke-width="3"`)).join("") + T("Votre identit\xE9, bien dessin\xE9e.", { x: 90, y: 1830, size: 52, weight: 800, fill: p[0] }) },
      footer(p, "PARLONS-EN", "portfolio : gratlab.bj", "Livraison en PSD, AI et PNG")
    ]
  };
}
function brandBoard({ pal }) {
  const p = PAL[pal], w = 1920, h = 1080;
  return {
    w,
    h,
    defs: grad("g", p[3], "#fff", 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, w, h, "url(#g)") },
      { name: "Logo", svg: rect(80, 80, 780, 920, p[0], 40) + rect(330, 270, 280, 280, p[1], 70) + circle(470, 410, 90, p[3]) + circle(470, 410, 44, p[1]) + sparkle(570, 330, 28, p[2]) + G("marque", { x: 470, y: 700, size: 110, weight: 800, fill: p[3], anchor: "middle" }) + T("Votre slogan ici", { x: 470, y: 770, size: 36, weight: 500, fill: p[2], anchor: "middle" }) },
      { name: "Palette", svg: [p[0], p[1], p[2], p[3]].map((c, i) => rect(920 + i * 235, 80, 215, 300, c, 28, `stroke="${p[0]}" stroke-opacity=".2" stroke-width="3"`) + T(c.toUpperCase(), { x: 940 + i * 235, y: 350, size: 26, weight: 700, fill: i === 3 || i === 2 ? p[0] : p[3] })).join("") },
      { name: "Typographie", svg: rect(920, 420, 460, 580, "#fff", 28) + G("Aa", { x: 960, y: 650, size: 220, weight: 800, fill: p[0] }) + T("Titres \u2014 Bricolage Grotesque", { x: 960, y: 730, size: 28, weight: 700, fill: p[1] }) + T("ABCDEFGHIJKLM", { x: 960, y: 800, size: 40, weight: 700, fill: p[0], ls: 3 }) + T("abcdefghijklm 0123456789", { x: 960, y: 860, size: 34, weight: 500, fill: p[0], opacity: 0.7 }) + rect(1410, 420, 430, 580, p[1], 28) + T("Texte \u2014 DM Sans", { x: 1445, y: 480, size: 28, weight: 700, fill: "#fff" }) + paragraph("Une marque forte reste simple, coh\xE9rente et reconnaissable sur tous les supports.", { x: 1445, y: 560, maxW: 360, size: 30, weight: 500, fill: "#fff", fam: "sans" }).svg },
      { name: "Applications", svg: rect(1445, 780, 360, 170, "#fff", 20) + rect(1470, 805, 90, 90, p[0], 22) + rect(1580, 815, 190, 16, p[0], 8, 'opacity=".5"') + rect(1580, 845, 130, 14, p[0], 7, 'opacity=".25"') + rect(1470, 915, 300, 12, p[1], 6) }
    ]
  };
}
function tipPost({ pal }) {
  const p = PAL[pal], s = 1080;
  return {
    w: s,
    h: s,
    defs: grad("g", p[0], p[1], 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, s, s, "url(#g)") + dots(780, 70, 6, 6, 44, p[3], 0.2) },
      { name: "Num\xE9ro", svg: B("01", { x: 70, y: 420, size: 420, fill: p[2] }) },
      { name: "Titre (modifiable)", svg: B("UN TITRE", { x: 70, y: 600, size: 160, fill: p[3] }) + B("CLAIR POUR GOOGLE", { x: 70, y: 760, size: 135, fill: p[3] }) + paragraph("Placez votre mot-cl\xE9 principal au d\xE9but du titre et gardez-le sous 60 caract\xE8res.", { x: 74, y: 850, maxW: 860, size: 36, weight: 500, fill: p[3], fam: "sans" }).svg },
      { name: "Pied", svg: chip(70, 970, "CONSEIL SEO", p[2], p[0], 28) + T("@gratlab", { x: 1010, y: 1010, size: 32, weight: 700, fill: p[3], anchor: "end" }) }
    ]
  };
}
function palettePost({ pal }) {
  const p = PAL[pal], s = 1080, cols = [p[0], p[1], p[2], p[3]];
  return {
    w: s,
    h: s,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, s, s, p[3]) },
      { name: "Couleurs", svg: cols.map((c, i) => rect(70 + i * 235, 160, 215, 640, c, 40, `stroke="${p[0]}" stroke-opacity=".2" stroke-width="3"`) + T(c.toUpperCase(), { x: 92 + i * 235, y: 770, size: 28, weight: 700, fill: i > 1 ? p[0] : p[3] })).join("") },
      { name: "Titre (modifiable)", svg: B("PALETTE DU JOUR", { x: 70, y: 130, size: 100, fill: p[0] }) + T("Copiez les codes et utilisez-les dans vos visuels.", { x: 72, y: 900, size: 38, weight: 600, fill: p[0] }) + chip(70, 950, "Enregistrez ce post", p[1], "#fff", 28) }
    ]
  };
}
function ytThumb({ pal }) {
  const p = PAL[pal], w = 1280, h = 720;
  return {
    w,
    h,
    defs: grad("g", p[0], p[1], 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, w, h, "url(#g)") + dots(780, 40, 9, 3, 50, p[3], 0.2) },
      { name: "Titre (modifiable)", svg: B("SEO", { x: 50, y: 330, size: 360, fill: p[2] }) + B("POUR D\xC9BUTANTS", { x: 56, y: 470, size: 112, fill: p[3] }) + rect(50, 560, 480, 90, p[2], 45) + T("Guide complet 2027", { x: 290, y: 620, size: 38, weight: 800, fill: p[0], anchor: "middle" }) },
      { name: "Personnage", svg: drawPerson({ x: 1010, y: 1e3, s: 1.7, pose: "point", hair: "fade", top: "tee", topColor: p[3], skin: SKIN[2], accent: p[2], hairColor: "#120A08", bottomColor: p[0] }) },
      { name: "Bouton lecture", svg: rect(580, 560, 180, 112, "#FF0033", 30) + poly([[644, 586], [644, 646], [700, 616]], "#fff") }
    ]
  };
}
function linkedin({ pal }) {
  const p = PAL[pal], w = 1584, h = 396;
  return {
    w,
    h,
    defs: grad("g", p[0], p[1], 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, w, h, "url(#g)") + dots(800, 40, 10, 6, 54, p[3], 0.18) },
      { name: "Personnage", svg: drawPerson({ x: 1380, y: 520, s: 0.72, pose: "tablet", hair: "short", top: "jacket", topColor: p[3], skin: SKIN[3], accent: p[2], hairColor: "#120A08", bottomColor: p[0] }) },
      { name: "Texte (modifiable)", svg: B("UI/UX \xB7 BRAND DESIGN \xB7 SEO", { x: 60, y: 190, size: 100, fill: p[3], ls: 2 }) + T("Je cr\xE9e des marques et des sites qui se vendent tout seuls.", { x: 62, y: 250, size: 34, weight: 600, fill: p[2] }) + chip(60, 290, "Portfolio : gratlab.bj", p[2], p[0], 26) }
    ]
  };
}
function fbCover({ pal }) {
  const p = PAL[pal], w = 1640, h = 624;
  return {
    w,
    h,
    defs: grad("g", p[3], p[2], 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, w, h, "url(#g)") + circle(1400, 100, 280, p[1], 'opacity=".25"') },
      { name: "\xC9quipe", svg: drawPerson({ x: 1180, y: 690, s: 0.9, pose: "wave", hair: "bun", top: "dress", topColor: p[1], skin: SKIN[4], accent: p[0], hairColor: "#120A08" }) + drawPerson({ x: 1430, y: 690, s: 0.95, pose: "hold", hair: "afro", top: "jacket", topColor: p[0], skin: SKIN[2], accent: p[1], hairColor: "#120A08", bottomColor: p[0] }) },
      { name: "Texte (modifiable)", svg: B("AGENCE", { x: 70, y: 250, size: 210, fill: p[0] }) + B("DIGITALE", { x: 70, y: 430, size: 210, fill: p[1], ls: 4 }) + T("Sites web \xB7 R\xE9seaux sociaux \xB7 Identit\xE9 visuelle \xB7 SEO", { x: 74, y: 490, size: 34, weight: 700, fill: p[0] }) + chip(74, 520, "Devis gratuit", p[0], p[3], 28) }
    ]
  };
}
const P = (title, fn, pal, tags, desc) => [title, "Print & papeterie", fn, { pal }, ["affiche", "num\xE9rique", ...tags], desc];
const S = (title, fn, pal, tags, desc) => [title, "R\xE9seaux sociaux", fn, { pal }, ["num\xE9rique", ...tags], desc];
const L = (title, fn, pal, tags, desc) => [title, "Logos & Branding", fn, { pal }, ["branding", "identit\xE9 visuelle", ...tags], desc];
module.exports = {
  list: [
    P("Affiche Agence web \u2014 Indigo", webAgency, "indigo", ["site web", "agence", "d\xE9veloppement"], "Affiche d\u2019agence web avec fen\xEAtre de navigateur, offres et appel \xE0 devis, pour freelances et studios."),
    P("Affiche Agence web \u2014 Rose", webAgency, "rose", ["site web", "agence", "cr\xE9ation de site"], "Version rose de l\u2019affiche d\u2019agence web, pour cr\xE9ateurs de sites et boutiques en ligne."),
    P("Affiche SEO \u2014 Premier sur Google", seoPoster, "forest", ["seo", "google", "r\xE9f\xE9rencement"], "Affiche de r\xE9f\xE9rencement naturel avec barre de recherche, r\xE9sultat n\xB01 et courbe de croissance."),
    P("Affiche SEO \u2014 Oc\xE9an", seoPoster, "ocean", ["seo", "google", "marketing digital"], "Version bleue de l\u2019affiche SEO, pour consultants et agences de marketing digital."),
    P("Affiche Identit\xE9 visuelle \u2014 Sable", brandPoster, "sand", ["branding", "logo", "charte graphique"], "Affiche de brand design : sp\xE9cimen typographique, logo, palette de couleurs et charte."),
    P("Affiche Identit\xE9 visuelle \u2014 Lilas", brandPoster, "lilac", ["branding", "logo", "design"], "Version lilas de l\u2019affiche d\u2019identit\xE9 visuelle, pour studios de branding."),
    P("Affiche Intelligence artificielle \u2014 Violet", aiPoster, "lilac", ["ia", "intelligence artificielle", "formation"], "Affiche de formation en IA avec r\xE9seau de neurones lumineux et modules du programme."),
    P("Affiche Intelligence artificielle \u2014 Indigo", aiPoster, "indigo", ["ia", "chatgpt", "automatisation"], "Version indigo de l\u2019affiche IA, pour ateliers et formations en intelligence artificielle."),
    P("Affiche Community manager \u2014 Rose", socialPoster, "rose", ["r\xE9seaux sociaux", "community management", "instagram"], "Affiche de community management avec t\xE9l\xE9phone, fil d\u2019actualit\xE9, r\xE9actions et personnage."),
    P("Affiche Community manager \u2014 Sunset", socialPoster, "sunset", ["r\xE9seaux sociaux", "tiktok", "contenu"], "Version chaude de l\u2019affiche de community management, pour offres de gestion de r\xE9seaux sociaux."),
    P("Affiche UI/UX Design \u2014 Oc\xE9an", uxPoster, "ocean", ["ui", "ux", "figma", "application"], "Affiche de formation UI/UX avec deux \xE9crans d\u2019application, guides et curseur de design."),
    P("Affiche UI/UX Design \u2014 For\xEAt", uxPoster, "forest", ["ui", "ux", "maquette", "prototype"], "Version verte de l\u2019affiche UI/UX, pour ateliers de Figma et de prototypage."),
    P("Affiche Apprendre \xE0 coder \u2014 Encre", codePoster, "ink", ["code", "programmation", "d\xE9veloppeur"], "Affiche de formation au code avec \xE9diteur sombre, lignes color\xE9es et badges de langages."),
    P("Affiche Apprendre \xE0 coder \u2014 Indigo", codePoster, "indigo", ["code", "html", "javascript"], "Version indigo de l\u2019affiche de cours de programmation, pour \xE9coles et bootcamps."),
    P("Affiche Graphiste \u2014 Sunset", graphicPoster, "sunset", ["graphisme", "designer", "logo"], "Affiche de graphiste avec courbe de B\xE9zier, formes de base et palette, pour portfolios et studios."),
    P("Affiche Graphiste \u2014 Rose", graphicPoster, "rose", ["graphisme", "direction artistique", "cr\xE9atif"], "Version rose de l\u2019affiche de graphiste, pour designers ind\xE9pendants."),
    L("Brand board \u2014 Indigo", brandBoard, "indigo", ["charte graphique", "palette", "typographie"], "Planche de marque 1920\xD71080 : logo, palette, typographies et applications. \xC0 remplacer par vos \xE9l\xE9ments."),
    L("Brand board \u2014 Sable", brandBoard, "sand", ["charte graphique", "palette", "typographie"], "Version sable de la planche de marque, pour marques artisanales, mode et restauration."),
    L("Brand board \u2014 For\xEAt", brandBoard, "forest", ["charte graphique", "palette", "agriculture"], "Version verte de la planche de marque, pour marques naturelles, agricoles et bien-\xEAtre."),
    S("Post Conseil SEO \u2014 Indigo", tipPost, "indigo", ["seo", "conseil", "instagram"], "Post Instagram carr\xE9 num\xE9rot\xE9 pour partager un conseil de r\xE9f\xE9rencement."),
    S("Post Conseil SEO \u2014 For\xEAt", tipPost, "forest", ["seo", "conseil", "linkedin"], "Version verte du post de conseil, pour s\xE9ries \xE9ducatives sur LinkedIn et Instagram."),
    S("Post Palette du jour \u2014 Rose", palettePost, "rose", ["palette", "couleurs", "design"], "Post carr\xE9 de palette de couleurs avec codes hexad\xE9cimaux, pour comptes de design."),
    S("Post Palette du jour \u2014 Oc\xE9an", palettePost, "ocean", ["palette", "couleurs", "design"], "Version bleue du post de palette du jour."),
    S("Miniature YouTube \u2014 SEO pour d\xE9butants", ytThumb, "indigo", ["youtube", "miniature", "seo", "tutoriel"], "Miniature YouTube 1280\xD7720 avec personnage, grand titre et bouton de lecture."),
    S("Banni\xE8re LinkedIn \u2014 UI/UX et Brand design", linkedin, "ocean", ["linkedin", "banni\xE8re", "designer"], "Banni\xE8re LinkedIn de designer avec personnage \xE0 la tablette et lien de portfolio."),
    S("Couverture Facebook \u2014 Agence digitale", fbCover, "sunset", ["facebook", "couverture", "agence", "\xE9quipe"], "Couverture de page d\u2019agence digitale avec deux personnages et liste de services.")
  ]
};
