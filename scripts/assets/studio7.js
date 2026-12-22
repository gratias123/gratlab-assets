"use strict";
const { rect, circle, paragraph, measure, rng, text } = require("./lib");
const { grad, ring, star, poly, rays, avatar, pill, line } = require("./kit");
const { hl, SY, SE, BE, DM, BR, GR } = require("./studio").helpers;

const SOC = "Réseaux sociaux", PRINT = "Print & papeterie", DIG = "Digital & web";
const P = (t, cat, fn, a, tags, d) => [t, cat, fn, a, tags, d];
const fit = (strs, o, maxW, size) => {
  let z = size;
  while (z > 20 && Math.max(...strs.map((t) => measure(t, { ...o, size: z }))) > maxW) z -= 2;
  return z;
};
const ph = (x, y, w, h, c, label, rx = 0) => rect(x, y, w, h, c, rx) + DM(label, { x: x + w / 2, y: y + h / 2 + 8, size: 24, weight: 600, fill: "#FFFFFF", anchor: "middle", opacity: 0.8 });
const arch = (x, y, w, h, fill) => `<path d="M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h}Z" fill="${fill}"/>`;

const RESTO = {
  braise: { bg: "#F6EBD9", ink: "#2A140C", a: "#C8321E", b: "#F2A93B", dark: "#3A1B10", leaf: "#2F6B3A" },
  maquis: { bg: "#10291F", ink: "#F6EFD8", a: "#F2B63D", b: "#E4572E", dark: "#0A1C15", leaf: "#7FBF6A" }
};
function resto({ c, kicker, lines, price, unit, dish, hours, addr }) {
  const p = RESTO[c], W = 1080, H = 1350, dark = c === "maquis";
  const slice = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const leaf = (x, y, s, r) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 C40 -50 110 -50 150 0 C110 50 40 50 0 0Z" fill="${p.leaf}"/>`;
  const z = fit(lines, { fam: "serif" }, 640, 168);
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + rect(0, 1040, W, 310, p.dark) },
      { name: "Assiette", svg: circle(770, 700, 320, dark ? "#1A3B2D" : "#FFFFFF") + circle(770, 700, 320, "none", `stroke="${p.b}" stroke-width="3" opacity=".7"`) + circle(770, 700, 246, p.a, 'opacity=".95"') + circle(770, 700, 196, p.b) },
      { name: "Plat", svg: slice(700, 660, 84, 54, p.a) + slice(830, 640, 80, 50, p.dark) + slice(770, 760, 96, 58, p.a) + slice(860, 750, 52, 36, p.leaf) + circle(720, 724, 22, "#FFFFFF", 'opacity=".9"') + leaf(650, 600, 0.7, -30) + leaf(840, 570, 0.6, 20) },
      { name: "Titre (modifiable)", svg: DM(kicker, { x: 72, y: 110, size: 28, weight: 700, fill: p.a, ls: 6 }) + lines.map((l, i) => SE(l, { x: 72, y: 270 + i * z * 1.02, size: z, fill: p.ink })).join("") },
      { name: "Prix (modifiable)", svg: circle(196, 760, 122, p.a) + BR(price, { x: 196, y: 772, size: price.length > 4 ? 64 : 78, weight: 800, fill: "#FFFFFF", anchor: "middle" }) + DM(unit, { x: 196, y: 816, size: 26, weight: 700, fill: "#FFFFFF", anchor: "middle", ls: 4 }) },
      { name: "Plat du jour (modifiable)", svg: DM(dish[0], { x: 72, y: 1110, size: 38, weight: 700, fill: dark ? p.ink : p.bg }) + DM(dish[1], { x: 72, y: 1158, size: 28, weight: 400, fill: dark ? "#9FB8A8" : "#D9C3A5" }) },
      { name: "Infos (modifiable)", svg: hl(72, 1204, W - 144, dark ? p.ink : p.bg, 2, 0.25) + DM(hours, { x: 72, y: 1262, size: 30, weight: 700, fill: p.b }) + DM(addr, { x: 72, y: 1308, size: 26, weight: 400, fill: dark ? p.ink : p.bg }) }
    ]
  };
}

const MODE = {
  wax: { bg: "#F5E9D6", ink: "#1D1410", a: "#D7561F", b: "#0F5C6E", c: "#F2B33D" },
  indigo: { bg: "#EDE4F3", ink: "#1E1233", a: "#7B3FA0", b: "#E9A23B", c: "#1E1233" }
};
function modeAfro({ c, brand, lines, season, sub, cta }) {
  const p = MODE[c], W = 1080, H = 1350, r = rng(11);
  const TX = 700;
  let tiles = "";
  const cols = [p.a, p.b, p.c, p.ink];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) {
    const x = TX + i * 127, y = j * 169, k = Math.floor(r() * 4), col = cols[Math.floor(r() * 4)], col2 = cols[(Math.floor(r() * 4) + 1) % 4];
    tiles += rect(x, y, 125, 169, p.bg, 0, `stroke="${p.ink}" stroke-width="1" opacity=".98"`);
    if (k === 0) tiles += circle(x + 62, y + 84, 46, col) + circle(x + 62, y + 84, 20, col2);
    else if (k === 1) tiles += poly([[x + 62, y + 26], [x + 108, y + 84], [x + 62, y + 142], [x + 16, y + 84]], col);
    else if (k === 2) tiles += `<path d="M${x} ${y + 169} A125 125 0 0 1 ${x + 125} ${y + 44} V${y + 169}Z" fill="${col}" opacity=".95"/>`;
    else tiles += rect(x + 22, y + 22, 81, 125, col, 40) + circle(x + 62, y + 70, 14, col2);
  }
  const z = fit(lines, { fam: "bebas" }, 580, 170);
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Motif wax", svg: tiles },
      { name: "Photo (à remplacer)", svg: arch(120, 640, 480, 540, p.ink) + avatar(360, 880, 150, { skin: "#8A5A3C", bg: p.c, top: p.a, style: c === "wax" ? "afro" : "bun" }) + DM("Votre photo ici", { x: 360, y: 1140, size: 24, weight: 600, fill: "#FFFFFF", anchor: "middle", opacity: 0.8 }) },
      { name: "Marque (modifiable)", svg: DM(brand, { x: 60, y: 96, size: 30, weight: 800, fill: p.ink, ls: 8 }) + hl(60, 120, 90, p.a, 5) },
      { name: "Titre (modifiable)", svg: lines.map((l, i) => BE(l, { x: 60, y: 300 + i * z * 0.92, size: z, fill: i === 1 ? p.a : p.ink })).join("") },
      { name: "Collection (modifiable)", svg: DM(season, { x: 60, y: 1250, size: 30, weight: 700, fill: p.ink, ls: 6 }) + DM(sub, { x: 60, y: 1298, size: 28, weight: 400, fill: p.ink }) },
      { name: "Bouton (modifiable)", svg: rect(640, 1196, 400, 92, p.ink, 46) + DM(cta, { x: 840, y: 1255, size: 30, weight: 800, fill: p.bg, anchor: "middle" }) }
    ]
  };
}

function flash({ c, tag, lines, kicker, source, time, tags }) {
  const dk = c === "rouge";
  const bg = dk ? "#0E0F12" : "#F4F1EA", ink = dk ? "#FFFFFF" : "#0E0F12", a = dk ? "#E5192B" : "#0C4DA2", W = 1080, H = 1080;
  const z = fit(lines, { fam: "bebas" }, 940, 120);
  return {
    w: W, h: H, defs: grad("fl", dk ? "#2A2D36" : "#D8DDE6", dk ? "#0E0F12" : "#F4F1EA", 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, bg) },
      { name: "Photo (à remplacer)", svg: rect(0, 0, W, 500, "url(#fl)") + poly([[0, 500], [W, 330], [W, 500]], bg) + DM("Photo de l’actualité", { x: 540, y: 250, size: 28, weight: 600, fill: dk ? "#7C8190" : "#7A8290", anchor: "middle" }) },
      { name: "Bandeau", svg: rect(0, 420, 380, 80, a) + poly([[380, 420], [430, 420], [380, 500]], a) },
      { name: "Étiquette (modifiable)", svg: BE(tag, { x: 36, y: 485, size: 72, fill: "#FFFFFF", ls: 4 }) + DM(time, { x: W - 60, y: 60, size: 28, weight: 700, fill: dk ? "#FFFFFF" : "#0E0F12", anchor: "end" }) },
      { name: "Titre (modifiable)", svg: lines.map((l, i) => BE(l, { x: 60, y: 600 + i * z * 0.95, size: z, fill: ink })).join("") },
      { name: "Chapeau (modifiable)", svg: paragraph(kicker, { x: 60, y: 600 + (lines.length - 1) * z * 0.95 + 64, maxW: 900, size: 30, lh: 1.4, fam: "sans", weight: 500, fill: dk ? "#B9BDC8" : "#454A55" }).svg },
      { name: "Pied", svg: rect(0, 1000, W, 80, a) + DM(source, { x: 60, y: 1052, size: 28, weight: 700, fill: "#FFFFFF" }) + DM(tags, { x: W - 60, y: 1052, size: 28, weight: 500, fill: "#FFFFFF", anchor: "end" }) }
    ]
  };
}

const TECH = {
  aurore: { bg: "#070B1E", ink: "#F2F5FF", a: "#6C5CFF", b: "#19D3C5", mute: "#8B95C4" },
  braise: { bg: "#140A0A", ink: "#FFF4EC", a: "#FF5A36", b: "#FFC24D", mute: "#C79C88" }
};
function tech({ c, brand, kicker, lines, sub, date, chips }) {
  const p = TECH[c], W = 1920, H = 1080, z = fit(lines, { fam: "syne", weight: 800 }, 1020, 160);
  let grid = "";
  for (let x = 0; x <= W; x += 96) grid += rect(x, 0, 1, H, p.ink, 0, 'opacity=".05"');
  for (let y = 0; y <= H; y += 96) grid += rect(0, y, W, 1, p.ink, 0, 'opacity=".05"');
  let cx = 120;
  const chipSvg = chips.map((t) => {
    const w = measure(t, { fam: "sans", weight: 600, size: 26 }) + 56;
    const s = rect(cx, 880, w, 60, "none", 30, `stroke="${p.mute}" stroke-width="2"`) + DM(t, { x: cx + w / 2, y: 919, size: 26, weight: 600, fill: p.ink, anchor: "middle" });
    cx += w + 16;
    return s;
  }).join("");
  const orb = `<circle cx="1440" cy="460" r="520" fill="url(#o1)" opacity=".85"/><circle cx="1700" cy="760" r="360" fill="url(#o2)" opacity=".6"/>`;
  const device = rect(1240, 190, 420, 700, "#0D1330", 56, `stroke="${p.mute}" stroke-opacity=".5" stroke-width="2"`) + rect(1262, 214, 376, 652, "url(#scr)", 40) + rect(1384, 226, 132, 30, "#070B1E", 15) + rect(1300, 380, 300, 36, p.ink, 18, 'opacity=".9"') + rect(1300, 436, 220, 20, p.ink, 10, 'opacity=".4"') + rect(1300, 560, 300, 150, p.ink, 24, 'opacity=".12"') + circle(1350, 635, 34, p.b) + rect(1404, 610, 150, 20, p.ink, 10, 'opacity=".6"') + rect(1404, 646, 100, 16, p.ink, 8, 'opacity=".3"');
  return {
    w: W, h: H,
    defs: `<radialGradient id="o1"><stop offset="0" stop-color="${p.a}" stop-opacity=".9"/><stop offset="1" stop-color="${p.a}" stop-opacity="0"/></radialGradient><radialGradient id="o2"><stop offset="0" stop-color="${p.b}" stop-opacity=".9"/><stop offset="1" stop-color="${p.b}" stop-opacity="0"/></radialGradient><linearGradient id="scr" gradientTransform="rotate(150 .5 .5)"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>`,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grid },
      { name: "Halos", svg: orb },
      { name: "Appareil", svg: device },
      { name: "Marque (modifiable)", svg: circle(144, 112, 24, p.b) + circle(168, 112, 24, p.a, 'opacity=".9"') + GR(brand, { x: 214, y: 124, size: 36, weight: 700, fill: p.ink }) },
      { name: "Titre (modifiable)", svg: DM(kicker, { x: 120, y: 330, size: 30, weight: 700, fill: p.b, ls: 5 }) + lines.map((l, i) => SY(l, { x: 120, y: 480 + i * z * 1.05, size: z, weight: 800, fill: p.ink })).join("") },
      { name: "Description (modifiable)", svg: paragraph(sub, { x: 120, y: 480 + lines.length * z * 1.05 + 20, maxW: 820, size: 34, lh: 1.45, fam: "sans", weight: 400, fill: p.mute }).svg },
      { name: "Puces (modifiables)", svg: chipSvg },
      { name: "Date (modifiable)", svg: DM(date, { x: 120, y: 1010, size: 28, weight: 700, fill: p.ink, ls: 3 }) }
    ]
  };
}

const FEST = {
  soleil: { bg: "#F7B52C", ink: "#2A0F0A", a: "#D2321F", b: "#0B6B4F", c: "#FFF1CF" },
  nuit: { bg: "#1B0F3B", ink: "#FFF1CF", a: "#FF6B3D", b: "#2EC4A6", c: "#F7B52C" }
};
function festival({ c, kicker, lines, tagline, date, place, acts }) {
  const p = FEST[c], W = 1240, H = 1754, z = fit(lines, { fam: "bebas" }, 1040, 260);
  const sun = circle(620, 500, 300, p.a) + circle(620, 500, 228, p.c, 'opacity=".95"') + circle(620, 500, 156, p.b) + circle(620, 500, 82, p.bg);
  let band = "";
  for (let i = 0; i < 12; i++) band += rect(i * 104, 0, 52, 50, i % 2 ? p.a : p.b) + poly([[i * 104, 50], [i * 104 + 52, 50], [i * 104 + 26, 90]], i % 2 ? p.a : p.b);
  const col = p.ink;
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Rayons", svg: rays(620, 500, 1100, 24, p.c, c === "soleil" ? 0.22 : 0.08, 0.05) },
      { name: "Soleil", svg: sun },
      { name: "Frise", svg: band + rect(0, H - 170, W, 170, p.ink) },
      { name: "Titre (modifiable)", svg: DM(kicker, { x: W / 2, y: 190, size: 32, weight: 800, fill: col, anchor: "middle", ls: 10 }) + lines.map((l, i) => BE(l, { x: W / 2, y: 1110 + i * z * 0.9, size: z, fill: i ? p.a : col, anchor: "middle" })).join("") },
      { name: "Accroche (modifiable)", svg: DM(tagline, { x: W / 2, y: 1110 + (lines.length - 1) * z * 0.9 + 70, size: 34, weight: 600, fill: col, anchor: "middle" }) },
      { name: "Programme (modifiable)", svg: acts.map((a, i) => DM(a, { x: 140 + (i % 2) * 520, y: 1500 + Math.floor(i / 2) * 50, size: 32, weight: 700, fill: col })).join("") },
      { name: "Date et lieu (modifiable)", svg: BE(date, { x: 70, y: H - 78, size: 90, fill: p.bg }) + DM(place, { x: W - 70, y: H - 78, size: 30, weight: 700, fill: p.c, anchor: "end" }) }
    ]
  };
}

const CORP = {
  encre: { bg: "#FFFFFF", ink: "#0F1B2D", a: "#0F62FE", side: "#0F1B2D", soft: "#EEF3FB", mute: "#5B6779" },
  sable: { bg: "#FBF7F0", ink: "#2B2118", a: "#B8561D", side: "#2B2118", soft: "#F1E8DA", mute: "#7A6A58" }
};
function corp({ c, company, title, intro, services, contact }) {
  const p = CORP[c], W = 1240, H = 1754, z = fit(title, { fam: "brico", weight: 800 }, 760, 92);
  const row = (s, i) => {
    const y = 1060 + i * 190;
    return hl(380, y, W - 380 - 80, p.ink, 2, 0.15) + BR("0" + (i + 1), { x: 380, y: y + 78, size: 44, weight: 800, fill: p.a }) + BR(s[0], { x: 470, y: y + 70, size: 38, weight: 800, fill: p.ink }) + paragraph(s[1], { x: 470, y: y + 116, maxW: 640, size: 25, lh: 1.4, fam: "sans", weight: 400, fill: p.mute }).svg;
  };
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Colonne", svg: rect(0, 0, 300, H, p.side) + rect(300, 0, 20, H, p.a) },
      { name: "Visuel (à remplacer)", svg: rect(380, 90, W - 460, 480, p.soft) + circle(900, 340, 180, p.a, 'opacity=".9"') + rect(380, 410, 520, 160, p.ink) + poly([[380, 410], [700, 410], [380, 250]], p.a, 'opacity=".9"') + DM("Visuel de l’entreprise", { x: 640, y: 150, size: 24, weight: 600, fill: p.mute, anchor: "middle" }) },
      { name: "Marque (modifiable)", svg: DM(company, { x: 40, y: 120, size: fit([company], { fam: "sans", weight: 800, ls: 3 }, 230, 30), weight: 800, fill: "#FFFFFF", ls: 3 }) + hl(40, 146, 70, p.a, 5) },
      { name: "Titre (modifiable)", svg: title.map((l, i) => BR(l, { x: 380, y: 690 + i * z * 1.04, size: z, weight: 800, fill: p.ink })).join("") },
      { name: "Introduction (modifiable)", svg: paragraph(intro, { x: 380, y: 690 + (title.length - 1) * z * 1.04 + 60, maxW: 780, size: 27, lh: 1.5, fam: "sans", weight: 400, fill: p.mute }).svg },
      { name: "Services (modifiables)", svg: services.map(row).join("") },
      { name: "Contact (modifiable)", svg: contact.map((t, i) => DM(t, { x: 40, y: H - 190 + i * 44, size: 20, weight: 500, fill: "#FFFFFF", opacity: i ? 0.7 : 1 })).join("") }
    ]
  };
}

const INT = {
  ocre: { bg: "#E9DFCF", ink: "#1D1A16", a: "#B8431F", b: "#F2B33D", card: "#FFFFFF" },
  ciel: { bg: "#DCE8F5", ink: "#0F1E33", a: "#1F5FBF", b: "#FF8A3D", card: "#FFFFFF" }
};
function interview({ c, rubric, guest, role, q, a, num }) {
  const p = INT[c], W = 1080, H = 1350;
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + rect(0, 0, W, 120, p.ink) },
      { name: "Rubrique (modifiable)", svg: DM(rubric, { x: 60, y: 76, size: 30, weight: 800, fill: p.bg, ls: 8 }) + DM(num, { x: W - 60, y: 76, size: 30, weight: 600, fill: p.b, anchor: "end" }) },
      { name: "Portrait (à remplacer)", svg: rect(60, 180, 360, 470, p.ink, 0) + avatar(240, 390, 150, { skin: "#7A4B32", bg: p.b, top: p.a, style: "short" }) + rect(60, 650, 360, 6, p.a) },
      { name: "Invité (modifiable)", svg: BR(guest[0], { x: 470, y: 260, size: 76, weight: 800, fill: p.ink }) + BR(guest[1], { x: 470, y: 340, size: 76, weight: 800, fill: p.a }) + DM(role, { x: 472, y: 400, size: 28, weight: 500, fill: p.ink }) },
      { name: "Guillemet", svg: SE("“", { x: 470, y: 690, size: 280, fill: p.b }) },
      { name: "Question (modifiable)", svg: hl(60, 730, W - 120, p.ink, 2, 0.3) + DM("LA QUESTION", { x: 60, y: 790, size: 24, weight: 800, fill: p.a, ls: 6 }) + paragraph(q, { x: 60, y: 850, maxW: 960, size: 40, lh: 1.25, fam: "brico", weight: 800, fill: p.ink }).svg },
      { name: "Réponse (modifiable)", svg: rect(60, 1000, 8, 240, p.a) + paragraph(a, { x: 100, y: 1052, maxW: 880, size: 32, lh: 1.45, fam: "serif", weight: 400, fill: p.ink }).svg }
    ]
  };
}

const PH = {
  cobalt: { bg: "#1F3BFF", ink: "#FFFFFF", a: "#FFD84D", b: "#0A1560", mute: "#C7D0FF" },
  graphite: { bg: "#17181C", ink: "#FFFFFF", a: "#7CFFB2", b: "#2A2C33", mute: "#9AA0AE" }
};
function phone({ c, kicker, model, spec, price, old, cta }) {
  const p = PH[c], W = 1080, H = 1920, z = fit([model], { fam: "syne", weight: 800 }, 940, 150);
  const body = rect(300, 420, 480, 900, p.b, 70) + rect(320, 440, 440, 860, "url(#ph)", 52) + rect(450, 462, 180, 36, "#06070A", 18) + rect(776, 600, 6, 120, p.mute, 3, 'opacity=".6"');
  const ui = rect(360, 560, 320, 40, "#FFFFFF", 20, 'opacity=".95"') + rect(360, 620, 200, 22, "#FFFFFF", 11, 'opacity=".5"') + rect(360, 940, 150, 150, "#FFFFFF", 34, 'opacity=".18"') + rect(530, 940, 150, 150, "#FFFFFF", 34, 'opacity=".28"') + rect(360, 1110, 320, 110, "#FFFFFF", 34, 'opacity=".14"') + circle(420, 1165, 30, p.a);
  return {
    w: W, h: H,
    defs: `<linearGradient id="ph" gradientTransform="rotate(160 .5 .5)"><stop offset="0" stop-color="${p.a}"/><stop offset=".55" stop-color="${c === "cobalt" ? "#FF6FB5" : "#2A7BFF"}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>`,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + circle(540, 860, 520, p.ink, 'opacity=".06"') + circle(540, 860, 380, p.ink, 'opacity=".06"') },
      { name: "Téléphone", svg: body + ui },
      { name: "Titre (modifiable)", svg: DM(kicker, { x: 70, y: 150, size: 30, weight: 700, fill: p.a, ls: 8 }) + SY(model, { x: 70, y: 150 + 30 + z, size: z, weight: 800, fill: p.ink }) + DM(spec, { x: 72, y: 150 + 100 + z, size: 32, weight: 500, fill: p.mute }) },
      { name: "Prix (modifiable)", svg: BR(price, { x: 70, y: 1560, size: 128, weight: 800, fill: p.ink }) + DM("FCFA", { x: 70 + measure(price, { fam: "brico", weight: 800, size: 128 }) + 24, y: 1560, size: 40, weight: 700, fill: p.a }) + DM(old, { x: 72, y: 1620, size: 32, weight: 500, fill: p.mute }) + hl(72, 1608, measure(old, { fam: "sans", weight: 500, size: 32 }), p.mute, 3) },
      { name: "Bouton (modifiable)", svg: rect(70, 1700, W - 140, 120, p.a, 60) + DM(cta, { x: W / 2, y: 1775, size: 38, weight: 800, fill: p.b, anchor: "middle" }) }
    ]
  };
}

const REC = {
  vif: { bg: "#FFE14D", ink: "#12100B", a: "#12100B", b: "#FF4D2E", card: "#FFFFFF" },
  vert: { bg: "#0E3B2E", ink: "#F1F4E8", a: "#D9F36B", b: "#FF7F50", card: "#16503F" }
};
function recrute({ c, brand, role, level, items, mail, deadline }) {
  const p = REC[c], W = 1080, H = 1080, z = fit([role], { fam: "bebas" }, 960, 230);
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Étiquette (modifiable)", svg: rect(60, 70, 330, 70, p.a, 35) + DM("NOUS RECRUTONS", { x: 225, y: 116, size: 26, weight: 800, fill: c === "vif" ? p.bg : "#0E3B2E", anchor: "middle", ls: 3 }) + DM(brand, { x: W - 60, y: 116, size: 28, weight: 800, fill: p.ink, anchor: "end" }) },
      { name: "Poste (modifiable)", svg: BE(role, { x: 56, y: 360, size: z, fill: p.ink }) + DM(level, { x: 64, y: 420, size: 34, weight: 700, fill: p.b }) },
      { name: "Missions (modifiables)", svg: items.map((t, i) => rect(60, 500 + i * 96, W - 120, 78, p.card, 39) + circle(100, 539 + i * 96, 20, p.b) + DM(t, { x: 144, y: 551 + i * 96, size: 30, weight: 600, fill: c === "vif" ? p.ink : p.ink })).join("") },
      { name: "Candidature (modifiable)", svg: DM("Envoyez votre CV à " + mail, { x: 60, y: 940, size: 32, weight: 800, fill: p.ink }) + DM(deadline, { x: 60, y: 990, size: 28, weight: 500, fill: p.ink, opacity: 0.75 }) + rect(0, 1040, W, 40, p.b) }
    ]
  };
}

const BEAU = {
  rose: { bg: "#F7DDD6", ink: "#3A1A1F", a: "#D9776A", b: "#FFF4EE", c: "#C9A15B" },
  sauge: { bg: "#DCE5D5", ink: "#1E2D22", a: "#5E8466", b: "#F7F4EA", c: "#B88A3E" }
};
function beaute({ c, brand, title, sub, price, claims }) {
  const p = BEAU[c], W = 1080, H = 1350, z = fit([title], { fam: "serif" }, 400, 110);
  return {
    w: W, h: H,
    defs: `<linearGradient id="bt" gradientTransform="rotate(100 .5 .5)"><stop offset="0" stop-color="${p.b}"/><stop offset="1" stop-color="${p.a}"/></linearGradient>`,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Arches", svg: arch(520, 150, 460, 1000, p.a) + arch(560, 190, 380, 960, p.b) + circle(120, 1090, 110, p.c, 'opacity=".85"') + circle(120, 1090, 110, "none", `stroke="${p.ink}" stroke-width="2"`) },
      { name: "Produit", svg: `<g transform="translate(750 960) scale(1.45)"><rect x="-70" y="-420" width="140" height="62" rx="16" fill="${p.c}"/><rect x="-86" y="-358" width="172" height="520" rx="46" fill="url(#bt)" stroke="${p.ink}" stroke-opacity=".12"/><rect x="-60" y="-190" width="120" height="150" rx="10" fill="${p.b}" opacity=".95"/><rect x="-42" y="-160" width="84" height="6" fill="${p.ink}"/><rect x="-42" y="-140" width="54" height="4" fill="${p.ink}" opacity=".55"/><rect x="-42" y="-80" width="84" height="4" fill="${p.ink}" opacity=".35"/></g>` + circle(750, 1190, 150, p.ink, 'opacity=".07"') },
      { name: "Marque (modifiable)", svg: DM(brand, { x: 70, y: 110, size: 30, weight: 800, fill: p.ink, ls: 10 }) },
      { name: "Titre (modifiable)", svg: SE(title, { x: 70, y: 320, size: z, fill: p.ink }) + paragraph(sub, { x: 72, y: 380, maxW: 400, size: 30, lh: 1.45, fam: "sans", weight: 400, fill: p.ink }).svg },
      { name: "Atouts (modifiables)", svg: claims.map((t, i) => circle(86, 585 + i * 70, 7, p.a) + DM(t, { x: 112, y: 595 + i * 70, size: 28, weight: 600, fill: p.ink })).join("") },
      { name: "Prix (modifiable)", svg: DM(price, { x: 130, y: 1100, size: price.length > 5 ? 32 : 38, weight: 800, fill: p.ink, anchor: "middle" }) },
      { name: "Bouton (modifiable)", svg: rect(70, 1220, 400, 86, p.ink, 43) + DM("Je découvre", { x: 270, y: 1276, size: 30, weight: 700, fill: p.b, anchor: "middle" }) }
    ]
  };
}

module.exports = {
  list: [
    P("Affiche Restaurant — Braise", SOC, resto, { c: "braise", kicker: "NOUVEAU À COTONOU", lines: ["Le grand", "braisé"], price: "9 500", unit: "FCFA", dish: ["Poisson braisé, attiéké, piment frais", "Servi avec sauce tomate maison"], hours: "Ouvert tous les jours, 11 h – 23 h", addr: "Rue des Palmiers, Haie Vive, Cotonou" }, ["restaurant", "gastronomie", "plat", "promotion", "afrique"], "Post 1080×1350 pour un restaurant : assiette vue du dessus, titre serif décalé et prix en pastille."),
    P("Affiche Restaurant — Maquis", SOC, resto, { c: "maquis", kicker: "SOIRÉE MAQUIS", lines: ["Brochettes", "& bières"], price: "3 000", unit: "LE PLAT", dish: ["Brochettes de bœuf, oignons grillés", "Ambiance live chaque vendredi"], hours: "Du jeudi au dimanche, dès 18 h", addr: "Carrefour Dantokpa, Cotonou" }, ["restaurant", "maquis", "soirée", "gastronomie"], "Version sombre pour un maquis ou un bar-restaurant, avec assiette, prix et horaires."),
    P("Post Mode africaine — Wax", SOC, modeAfro, { c: "wax", brand: "ATELIER KORA", lines: ["Nouvelle", "collection", "wax"], season: "COLLECTION 2026", sub: "Coupes sur mesure, tissus du Bénin", cta: "Voir le lookbook" }, ["mode", "wax", "afrique", "collection", "boutique"], "Post mode : colonne de motifs géométriques, arche photo à remplacer et titre en capitales étroites."),
    P("Post Mode africaine — Indigo", SOC, modeAfro, { c: "indigo", brand: "MAISON ADJA", lines: ["Élégance", "du soir", "capsule"], season: "ÉDITION LIMITÉE", sub: "Pièces uniques, finitions main", cta: "Réserver ma pièce" }, ["mode", "couture", "afrique", "capsule"], "Version indigo et or pour une capsule de couture, avec arche photo et motif graphique."),
    P("Post Flash info — Rouge", SOC, flash, { c: "rouge", tag: "FLASH INFO", lines: ["Le port de Cotonou", "bat son record", "de trafic"], kicker: "Plus de 12 millions de tonnes traitées cette année, selon les chiffres publiés ce matin.", source: "gratlab-actu.exemple", time: "14:32 · AUJOURD’HUI", tags: "ÉCONOMIE" }, ["actualité", "presse", "flash", "info", "média"], "Visuel d’actualité 1080×1080 : zone photo en biais, étiquette FLASH INFO, titre en capitales et pied de source."),
    P("Post Flash info — Papier", SOC, flash, { c: "papier", tag: "À LA UNE", lines: ["Éducation : la rentrée", "numérique s’étend", "à 400 écoles"], kicker: "Tablettes, wifi et formation des enseignants : le programme national passe à la vitesse supérieure.", source: "gratlab-actu.exemple", time: "SAMEDI 9 H", tags: "SOCIÉTÉ" }, ["actualité", "presse", "une", "éditorial"], "Version claire pour une rédaction : étiquette À LA UNE, titre long et chapeau."),
    P("Bannière Lancement tech — Aurore", DIG, tech, { c: "aurore", brand: "nimbus", kicker: "LANCEMENT", lines: ["Votre agenda,", "pensé pour vous"], sub: "L’application qui organise vos journées et libère votre temps. Disponible sur mobile et sur le web.", date: "LE 12 MARS · EN LIGNE", chips: ["iOS", "Android", "Web"] }, ["tech", "lancement", "application", "startup", "bannière"], "Bannière 1920×1080 : halos lumineux, téléphone aux écrans dégradés, titre Syne et puces de plateformes."),
    P("Bannière Lancement tech — Braise", DIG, tech, { c: "braise", brand: "forge", kicker: "NOUVEAUTÉ", lines: ["Le paiement", "mobile, simplifié"], sub: "Encaissez vos clients en quelques secondes, avec ou sans connexion.", date: "DÈS LE 5 JUIN · BÉNIN", chips: ["Mobile Money", "Carte", "QR"] }, ["fintech", "lancement", "paiement", "bannière"], "Bannière de lancement chaude, pour une fintech ou un outil de paiement."),
    P("Affiche Festival Culturel — Soleil", PRINT, festival, { c: "soleil", kicker: "FESTIVAL DES ARTS ET DES CULTURES", lines: ["Soleil", "d’Afrique"], tagline: "Musique · danse · gastronomie · artisanat", date: "14–16 AOÛT", place: "Place de l’Amazone, Cotonou", acts: ["Orchestre Poly-Rythmo", "Ballet national", "Marché des créateurs", "Contes de nuit"] }, ["festival", "culture", "afrique", "concert", "affiche"], "Affiche A4 de festival : soleil concentrique, rayons, frise graphique et programme."),
    P("Affiche Festival Jazz — Nuit", PRINT, festival, { c: "nuit", kicker: "NUITS DE PORTO-NOVO", lines: ["Jazz &", "tambours"], tagline: "Trois nuits de concerts en plein air", date: "03–05 JUILLET", place: "Jardin des Plantes, Porto-Novo", acts: ["Scène jazz", "Percussions", "Food trucks", "Cinéma en plein air"] }, ["festival", "musique", "nuit", "concert", "affiche"], "Version nocturne pour un festival de musique, avec soleil stylisé et grand titre."),
    P("Flyer Entreprise — Encre", PRINT, corp, { c: "encre", company: "AFRIKA CONSEIL", title: ["Votre croissance,", "notre métier"], intro: "Cabinet de conseil en gestion et stratégie pour les PME d’Afrique de l’Ouest. Nous vous accompagnons de l’idée à l’exécution.", services: [["Stratégie", "Diagnostic, plan d’affaires et feuille de route sur douze mois."], ["Finance", "Pilotage de trésorerie, budgets et recherche de financement."], ["Organisation", "Processus, outils et formation des équipes."]], contact: ["+229 01 00 00 00 00", "contact@exemple.com", "Cotonou, Bénin"] }, ["flyer", "entreprise", "présentation", "services", "corporate"], "Flyer A4 institutionnel : colonne latérale, visuel d’en-tête, trois services numérotés et contact."),
    P("Flyer Entreprise — Sable", PRINT, corp, { c: "sable", company: "ATELIER BÂTI", title: ["Construire", "avec précision"], intro: "Bureau d’études et entreprise de construction : plans, suivi de chantier et livraison clés en main pour particuliers et professionnels.", services: [["Conception", "Plans d’architecte, permis et estimation des coûts."], ["Réalisation", "Gros œuvre, finitions et suivi hebdomadaire."], ["Rénovation", "Remise aux normes, extension et réhabilitation."]], contact: ["+229 01 00 00 00 00", "bati@exemple.com", "Porto-Novo, Bénin"] }, ["flyer", "bâtiment", "entreprise", "services"], "Version chaude du flyer d’entreprise, pour le bâtiment ou l’artisanat."),
    P("Post Interview — Ocre", SOC, interview, { c: "ocre", rubric: "ENTRETIEN", num: "N° 12", guest: ["Fatou", "Sow"], role: "Fondatrice, Studio Baobab", q: "Qu’est-ce qui a changé quand vous avez décidé de tout miser sur le design ?", a: "J’ai arrêté de suivre les tendances. Mon client ne veut pas un joli logo, il veut être compris en trois secondes." }, ["interview", "portrait", "média", "éditorial", "citation"], "Post d’interview : portrait à remplacer, nom en deux couleurs, question et réponse."),
    P("Post Interview — Ciel", SOC, interview, { c: "ciel", rubric: "PORTRAIT", num: "SAISON 2", guest: ["Idriss", "Akpo"], role: "Ingénieur, énergie solaire", q: "Comment alimenter un village entier sans réseau électrique ?", a: "Avec des mini-centrales solaires et des habitants formés pour les entretenir. La technique compte moins que la confiance." }, ["interview", "podcast", "portrait", "média"], "Version bleue de l’interview, pour un podcast ou un magazine en ligne."),
    P("Story Smartphone — Cobalt", SOC, phone, { c: "cobalt", kicker: "NOUVEAUTÉ", model: "Nova X2", spec: "256 Go · caméra 50 Mpx · 5G", price: "189 000", old: "219 000 FCFA", cta: "Commander maintenant" }, ["story", "smartphone", "électronique", "promotion", "boutique"], "Story 1080×1920 pour un smartphone : appareil aux écrans dégradés, prix barré et bouton."),
    P("Story Smartphone — Graphite", SOC, phone, { c: "graphite", kicker: "OFFRE DE LA SEMAINE", model: "Pulse Pro", spec: "128 Go · batterie 5 000 mAh", price: "99 000", old: "125 000 FCFA", cta: "Réserver le mien" }, ["story", "smartphone", "électronique", "offre"], "Version sombre avec accent vert pour une offre de la semaine."),
    P("Post Recrutement — Vif", SOC, recrute, { c: "vif", brand: "NOVATECH", role: "DÉVELOPPEUR WEB", level: "CDI · Cotonou · 2 ans d’expérience", items: ["Concevoir et maintenir des applications web", "Travailler avec l’équipe produit et design", "Livrer des versions propres et testées"], mail: "emploi@exemple.com", deadline: "Candidatures ouvertes jusqu’au 30 du mois" }, ["recrutement", "emploi", "offre", "linkedin", "entreprise"], "Post de recrutement : grand intitulé de poste, trois missions en pastilles et adresse de candidature."),
    P("Post Recrutement — Forêt", SOC, recrute, { c: "vert", brand: "VERTALIS", role: "CHEF DE VENTE", level: "CDD · Porto-Novo · débutant accepté", items: ["Développer le portefeuille clients", "Animer l’équipe commerciale terrain", "Suivre les objectifs mensuels"], mail: "rh@exemple.com", deadline: "Dépôt des dossiers avant le 15" }, ["recrutement", "emploi", "vente", "offre"], "Version verte pour une offre commerciale ou terrain."),
    P("Post Cosmétique — Rose", SOC, beaute, { c: "rose", brand: "LUMIÈRE", title: "Sérum éclat", sub: "Un soin quotidien pour une peau plus lumineuse en quatre semaines.", price: "12 500", claims: ["Karité et vitamine C", "Sans parfum ajouté", "Testé dermatologiquement"] }, ["cosmétique", "beauté", "soin", "produit", "instagram"], "Post beauté : arches pastel, flacon et liste d’atouts. Texte de test à adapter à votre produit."),
    P("Post Cosmétique — Sauge", SOC, beaute, { c: "sauge", brand: "SAVANE", title: "Beurre corps", sub: "Un baume nourrissant fabriqué en petites séries au Bénin.", price: "8 000", claims: ["Karité pur", "Fabriqué localement", "Format 200 ml"] }, ["cosmétique", "naturel", "karité", "produit"], "Version sauge pour un produit naturel, avec arches et flacon à remplacer.")
  ]
};
