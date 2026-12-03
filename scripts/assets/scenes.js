"use strict";
const { text, rect, circle, PAL, rng } = require("./lib");
const { T, grad, poly, star, sparkle, ring, plant, bubble, avatar, line } = require("./kit");
const { drawPerson, drawSeated, SKIN } = require("./people");
const W = 1600, H = 1200;
const chair = (x, y, c) => `<rect x="${x - 20}" y="${y + 6}" width="12" height="130" fill="${c}"/><rect x="${x - 56}" y="${y - 6}" width="124" height="16" rx="8" fill="${c}"/><path d="M${x - 50} ${y} V${y - 150}" stroke="${c}" stroke-width="14" stroke-linecap="round"/><rect x="${x - 50}" y="${y + 132}" width="100" height="10" rx="5" fill="${c}"/>`;
const laptop = (x, y, c, screen) => `<path d="M${x} ${y} l14 -118 h128 l16 118Z" fill="${c}"/><rect x="${x + 18}" y="${y - 112}" width="112" height="100" rx="4" fill="${screen}"/><rect x="${x - 14}" y="${y}" width="190" height="10" rx="5" fill="${c}"/>`;
function freelance({ pal }) {
  const p = PAL[pal];
  const deskY = 760;
  return {
    w: W,
    h: H,
    defs: grad("w", p[3], p[2], 180),
    layers: [
      { name: "Mur", svg: rect(0, 0, W, H, p[3]) + rect(0, 900, W, 300, p[2], 0, 'opacity=".55"') },
      { name: "Fen\xEAtre", svg: rect(960, 150, 460, 420, p[2], 20) + rect(980, 170, 200, 380, "url(#w)", 10) + rect(1200, 170, 200, 380, "url(#w)", 10) + circle(1090, 300, 54, p[3], 'opacity=".9"') },
      { name: "\xC9tag\xE8re & d\xE9cor", svg: rect(120, 330, 380, 14, p[0]) + [0, 1, 2, 3, 4].map((i) => rect(150 + i * 66, 250 - i % 3 * 14, 46, 80 + i % 3 * 14, [p[1], p[0], p[2]][i % 3], 6)).join("") + plant(1500, 900, 1.8, p[1], p[0]) },
      { name: "Bureau", svg: rect(540, deskY, 760, 24, p[0], 6) + rect(580, deskY + 24, 18, 220, p[0]) + rect(1240, deskY + 24, 18, 220, p[0]) + laptop(860, deskY, "#C9CED6", p[1]) + `<rect x="1120" y="${deskY - 70}" width="52" height="70" rx="10" fill="${p[2]}"/><path d="M1172 ${deskY - 52} a22 18 0 0 1 0 36" fill="none" stroke="${p[2]}" stroke-width="10"/>` },
      { name: "Personnage", svg: chair(700, 860, p[0]) + drawSeated({ x: 700, y: 840, s: 1.1, skin: SKIN[0], hair: "afro", topColor: p[1], bottomColor: p[0], typing: true, glasses: true }) },
      { name: "D\xE9tails", svg: bubble(1020, 590, 250, 80, "#fff", true).replace("<rect", '<rect opacity="0"') + sparkle(560, 560, 22, p[1]) }
    ]
  };
}
function team({ pal }) {
  const p = PAL[pal];
  const bars = [140, 200, 160, 260, 320];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + rect(0, 960, W, 240, p[2], 0, 'opacity=".5"') },
      { name: "Tableau", svg: rect(260, 140, 1080, 560, "#fff", 24, `stroke="${p[0]}" stroke-width="10"`) + bars.map((h, i) => rect(380 + i * 120, 600 - h, 70, h, [p[1], p[0], p[2]][i % 3], 10)).join("") + `<path d="M380 380 L500 330 L620 380 L740 280 L860 300" fill="none" stroke="${p[0]}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` + circle(1120, 330, 120, p[2]) + `<path d="M1120 330 L1120 210 A120 120 0 0 1 1230 380Z" fill="${p[1]}"/>` + rect(760, 700, 12, 90, p[0]) },
      { name: "Personnages", svg: drawPerson({ x: 330, y: 1e3, s: 1.45, pose: "point", hair: "bun", top: "jacket", topColor: p[0], bottomColor: p[0], skin: SKIN[2], accent: p[1] }) + drawPerson({ x: 820, y: 1030, s: 1.55, pose: "tablet", hair: "afro", top: "tee", topColor: p[1], bottomColor: p[0], skin: SKIN[0], accent: p[2], glasses: true }) + drawPerson({ x: 1290, y: 1e3, s: 1.45, pose: "hip", hair: "short", top: "long", topColor: p[2], bottomColor: p[0], skin: SKIN[3], flip: true }) },
      { name: "Plantes", svg: plant(120, 1010, 2.2, p[1], p[0]) + plant(1500, 1010, 2.2, p[1], p[0]) }
    ]
  };
}
function mobilePay({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + circle(1130, 560, 440, p[2], 'opacity=".2"') },
      { name: "T\xE9l\xE9phone", svg: `<g transform="translate(980 220) rotate(6 150 360)"><rect width="320" height="660" rx="48" fill="#12202B"/><rect x="14" y="14" width="292" height="632" rx="36" fill="${p[3]}"/><rect x="40" y="70" width="240" height="150" rx="22" fill="${p[1]}"/><circle cx="160" cy="145" r="42" fill="${p[3]}"/><path d="M142 146l14 14 26-30" fill="none" stroke="${p[0]}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>${T("Paiement r\xE9ussi", { x: 160, y: 300, size: 30, weight: 800, fill: "#12202B", anchor: "middle" })}${T("12 500 F CFA", { x: 160, y: 350, size: 26, weight: 600, fill: p[1], anchor: "middle" })}${rect(40, 400, 240, 56, "#E9EDEF", 14)}${rect(40, 480, 240, 56, "#E9EDEF", 14)}${rect(60, 570, 200, 54, p[1], 27)}</g>` },
      { name: "Personnage", svg: drawPerson({ x: 480, y: 1100, s: 1.75, pose: "phone", hair: "braids", top: "dress", topColor: p[2], skin: SKIN[1], accent: p[1] }) },
      { name: "Pi\xE8ces & \xE9clats", svg: [[760, 330, 52], [820, 520, 38], [1500, 280, 44], [1480, 940, 60]].map(([x, y, r]) => circle(x, y, r, p[2]) + circle(x, y, r * 0.66, "none", `stroke="${p[0]}" stroke-width="5"`)).join("") + [[200, 240], [880, 190], [1340, 1040]].map(([x, y]) => sparkle(x, y, 28, p[3])).join("") }
    ]
  };
}
function elearning({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + circle(1200, 300, 360, p[2], 'opacity=".4"') },
      { name: "\xC9cran de cours", svg: rect(700, 180, 780, 520, p[0], 28) + rect(730, 210, 720, 360, p[1], 14) + `<path d="M1040 320 v140 l120 -70Z" fill="${p[3]}"/>` + rect(730, 600, 480, 14, p[2], 7) + rect(730, 600, 280, 14, p[3], 7) + [0, 1, 2].map((i) => avatar(1260 + i * 70, 650, 26, { skin: [SKIN[0], SKIN[2], SKIN[3]][i], bg: p[2], top: p[0], style: ["afro", "short", "bun"][i] })).join("") },
      { name: "Bulles", svg: bubble(160, 260, 360, 110, p[1], true) + T("Je comprends !", { x: 340, y: 328, size: 38, weight: 700, fill: p[3], anchor: "middle" }) + bubble(560, 760, 280, 96, p[0], false) + T("Merci !", { x: 700, y: 820, size: 36, weight: 700, fill: p[3], anchor: "middle" }) },
      { name: "Bureau", svg: rect(120, 860, 1360, 24, p[0], 8) + rect(180, 884, 18, 260, p[0]) + rect(1400, 884, 18, 260, p[0]) + `<rect x="560" y="800" width="200" height="60" rx="6" fill="${p[1]}"/><rect x="580" y="772" width="160" height="30" rx="6" fill="${p[2]}"/>` + plant(200, 860, 1.6, p[1], p[0]) },
      { name: "Personnage", svg: chair(420, 860, p[0]) + drawSeated({ x: 420, y: 840, s: 1.35, skin: SKIN[2], hair: "bun", topColor: p[1], bottomColor: p[0], typing: true }) + laptop(570, 860, "#C9CED6", p[3]) }
    ]
  };
}
function delivery({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("s", p[3], p[2], 180),
    layers: [
      { name: "Ciel", svg: rect(0, 0, W, 800, "url(#s)") + circle(1300, 230, 110, p[1]) + [[240, 200, 150], [900, 120, 110]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.28}" fill="#fff" opacity=".8"/>`).join("") },
      { name: "Ville", svg: [[120, 280, 240], [400, 220, 360], [660, 300, 200], [1e3, 180, 420], [1260, 260, 260]].map(([x, h2, w], i) => rect(x, 800 - h2, w * 0.6, h2, [p[0], p[1], p[0], p[1], p[0]][i], 6, 'opacity=".25"')).join("") },
      { name: "Route", svg: rect(0, 800, W, 400, p[0]) + Array.from({ length: 9 }, (_, i) => rect(40 + i * 180, 980, 100, 14, p[3], 7, 'opacity=".7"')).join("") },
      { name: "Rep\xE8re", svg: `<g transform="translate(1180 360)"><path d="M0 220 C-110 120 -110 -20 0 -20 C110 -20 110 120 0 220Z" fill="${p[1]}"/><circle cx="0" cy="70" r="42" fill="${p[3]}"/></g><ellipse cx="1180" cy="590" rx="80" ry="14" fill="#00000030"/>` },
      { name: "Personnage & colis", svg: drawPerson({ x: 560, y: 1050, s: 1.6, pose: "hold", hair: "short", top: "tee", topColor: p[1], bottomColor: p[3], skin: SKIN[3], shoe: p[1] }) + [[900, 1e3, 140], [1060, 1e3, 110], [980, 920, 100]].map(([x, y, w], i) => rect(x, y - w * 0.8, w, w * 0.8, ["#C98A3E", "#E0A95B", "#C98A3E"][i], 8) + rect(x + w / 2 - 8, y - w * 0.8, 16, w * 0.8, "#F2D49B")).join("") }
    ]
  };
}
function shop({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + rect(0, 940, W, 260, p[2], 0, 'opacity=".6"') },
      { name: "Auvent", svg: Array.from({ length: 10 }, (_, i) => `<path d="M${100 + i * 140} 120 h140 v110 a70 50 0 0 1 -140 0Z" fill="${i % 2 ? p[3] : p[1]}"/>`).join("") + rect(100, 100, 1400, 30, p[0], 6) },
      { name: "\xC9tag\xE8res", svg: [0, 1].map((r) => rect(1e3, 420 + r * 220, 460, 14, p[0], 4) + [0, 1, 2, 3].map((i) => rect(1030 + i * 108, 340 + r * 220, 80, 80, [p[1], p[2], p[0], p[1]][(i + r) % 4], 10)).join("")).join("") + rect(1e3, 330, 14, 460, p[0]) + rect(1446, 330, 14, 460, p[0]) },
      { name: "Vendeuse", svg: drawPerson({ x: 470, y: 960, s: 1.1, pose: "wave", hair: "wrap", hairColor: p[1], top: "dress", topColor: p[1], skin: SKIN[0], accent: p[3] }) },
      { name: "Comptoir", svg: rect(240, 740, 700, 330, p[0], 12) + rect(220, 720, 740, 36, p[1], 10) + rect(300, 800, 180, 90, p[2], 8) + rect(520, 800, 180, 90, p[3], 8) + rect(740, 800, 140, 90, p[2], 8) + rect(740, 646, 150, 74, "#C9CED6", 10) + rect(760, 662, 110, 34, p[3], 6) },
      { name: "Enseigne", svg: rect(560, 270, 280, 110, p[0], 20) + T("OUVERT", { x: 700, y: 346, size: 52, weight: 800, fill: p[2], anchor: "middle", ls: 6 }) + line(640, 380, 4, p[0], 100).replace("rect", "rect") },
      { name: "Cliente", svg: drawPerson({ x: 1100, y: 1060, s: 1.45, pose: "phone", hair: "afro", top: "long", topColor: p[1], bottomColor: p[0], skin: SKIN[2], flip: true }) }
    ]
  };
}
function crowd({ pal }) {
  const p = PAL[pal];
  const cfg = [
    ["wave", "afro", "tee", 0],
    ["stand", "wrap", "dress", 2],
    ["hip", "short", "jacket", 3],
    ["cheer", "braids", "long", 1],
    ["stand", "bun", "boubou", 4],
    ["phone", "fade", "tee", 5],
    ["tablet", "long", "dress", 2]
  ];
  return {
    w: W,
    h: H,
    defs: grad("g", p[2], p[3], 180),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + circle(800, 640, 520, p[1], 'opacity=".18"') + rect(0, 980, W, 220, p[0], 0, 'opacity=".9"') },
      { name: "Formes", svg: [[220, 220, 70], [1380, 300, 90], [1210, 160, 40]].map(([x, y, r]) => circle(x, y, r, p[1], 'opacity=".5"')).join("") + [[420, 170], [1020, 230]].map(([x, y]) => sparkle(x, y, 30, p[0], 0.8)).join("") },
      { name: "Personnages", svg: cfg.map((c, i) => drawPerson({ x: 130 + i * 223, y: 1050 + i % 2 * 18, s: 1.15 + i % 3 * 0.05, pose: c[0], hair: c[1], top: c[2], topColor: [p[1], p[0], p[2], p[1], p[0], p[2], p[1]][i], bottomColor: [p[0], p[3], p[0], p[0], p[3], p[0], p[0]][i], skin: SKIN[c[3]], accent: p[3], flip: i > 3 })).join("") },
      { name: "Texte (modifiable)", svg: T("Ensemble, on construit plus loin", { x: 800, y: 1130, size: 46, weight: 800, fill: p[3], anchor: "middle", fam: "brico" }) }
    ]
  };
}
function graduates({ pal }) {
  const p = PAL[pal], r = rng(4);
  const caps = [[430, 380], [800, 300], [1170, 390]];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 170),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + Array.from({ length: 60 }, () => rect(r() * W, r() * 900, 14, 26, [p[2], p[3], p[1]][Math.floor(r() * 3)], 3, `transform="rotate(${r() * 360} 100 100)" opacity="${0.5 + r() * 0.5}"`)).join("") },
      { name: "Confettis", svg: Array.from({ length: 50 }, () => {
        const x = r() * W, y = r() * 900;
        return `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${Math.round(r() * 360)})"><rect width="16" height="28" rx="4" fill="${[p[2], p[3], p[1]][Math.floor(r() * 3)]}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/></g>`;
      }).join("") },
      { name: "Personnages", svg: [[430, "cheer", "afro", 3, p[3]], [800, "cheer", "bun", 1, p[2]], [1170, "cheer", "short", 0, p[3]]].map(([x, pose, hair, sk, tc], i) => drawPerson({ x, y: 1120, s: 1.5, pose, hair, top: "boubou", topColor: p[0] === tc ? p[1] : "#12202B", skin: SKIN[sk], accent: tc, hairColor: "#150C0A" })).join("") },
      { name: "Toques", svg: caps.map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-95 -6 L0 -48 L95 -6 L0 34Z" fill="#12202B"/><path d="M-55 14 v34 q55 30 110 0 v-34 L0 34Z" fill="#1F2D3A"/><path d="M92 -4 v70" stroke="${p[2]}" stroke-width="6" stroke-linecap="round"/><circle cx="92" cy="72" r="9" fill="${p[2]}"/></g>`).join("") },
      { name: "Texte (modifiable)", svg: T("Promotion 2026", { x: 800, y: 160, size: 84, weight: 800, fill: p[3], anchor: "middle", fam: "brico" }) + T("F\xE9licitations aux dipl\xF4m\xE9s", { x: 800, y: 222, size: 36, weight: 500, fill: p[2], anchor: "middle" }) }
    ]
  };
}
function health({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + circle(1180, 520, 400, p[2], 'opacity=".4"') + rect(0, 980, W, 220, p[2], 0, 'opacity=".5"') },
      { name: "Croix & symboles", svg: `<path d="M1080 330 h120 v110 h110 v120 h-110 v110 h-120 v-110 h-110 v-120 h110Z" fill="${p[1]}"/>` + [[1380, 250, 30], [860, 700, 22], [1450, 760, 26]].map(([x, y, r]) => `<path d="M${x - r} ${y} h${2 * r}M${x} ${y - r} v${2 * r}" stroke="${p[0]}" stroke-width="12" stroke-linecap="round" opacity=".6"/>`).join("") + `<path d="M180 200 h120 l30 -60 50 120 40 -60 h140" fill="none" stroke="${p[1]}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>` },
      { name: "Personnages", svg: drawPerson({ x: 560, y: 1080, s: 1.75, pose: "tablet", hair: "bun", top: "jacket", topColor: "#FFFFFF", bottomColor: p[1], skin: SKIN[2], accent: p[1], shoe: p[0] }) + drawPerson({ x: 1010, y: 1090, s: 1.5, pose: "stand", hair: "afro", top: "tee", topColor: p[0], bottomColor: p[0], skin: SKIN[0], flip: true }) },
      { name: "Texte (modifiable)", svg: T("Votre sant\xE9, notre priorit\xE9", { x: 800, y: 1170, size: 40, weight: 800, fill: p[0], anchor: "middle", fam: "brico" }) }
    ]
  };
}
function atelier({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + rect(0, 980, W, 220, p[0], 0, 'opacity=".12"') },
      { name: "Tissus", svg: [0, 1, 2, 3, 4, 5].map((i) => rect(160 + i * 70, 140, 60, 420, [p[1], p[0], p[2], p[1], p[0], p[2]][i], 8)).join("") + rect(120, 120, 500, 20, p[0], 6) + `<path d="M900 160 q80 -60 160 0 t160 0 v80 q-80 60 -160 0 t-160 0Z" fill="${p[2]}"/><path d="M900 260 q80 -60 160 0 t160 0 v80 q-80 60 -160 0 t-160 0Z" fill="${p[1]}"/>` },
      { name: "Mannequin", svg: `<g transform="translate(1260 960)"><rect x="-5" y="-240" width="10" height="240" fill="${p[0]}"/><rect x="-60" y="-8" width="120" height="14" rx="7" fill="${p[0]}"/><path d="M-62 -520 Q0 -540 62 -520 L84 -330 Q0 -300 -84 -330Z" fill="${p[1]}"/><path d="M-84 -330 Q0 -300 84 -330 L130 -120 Q0 -80 -130 -120Z" fill="${p[1]}"/><path d="M-70 -400 H70" stroke="${p[3]}" stroke-width="6" stroke-dasharray="14 10"/></g>` },
      { name: "Machine & table", svg: rect(380, 760, 640, 20, p[0], 6) + rect(420, 780, 16, 200, p[0]) + rect(960, 780, 16, 200, p[0]) + `<path d="M520 760 v-120 h160 v40 h60 v80Z" fill="#C9CED6"/><rect x="520" y="640" width="160" height="30" rx="6" fill="${p[1]}"/>` },
      { name: "Personnage", svg: chair(520, 880, p[0]) + drawSeated({ x: 520, y: 860, s: 1.1, skin: SKIN[3], hair: "wrap", hairColor: p[1], topColor: p[2], bottomColor: p[0], typing: true, top: "long" }) }
    ]
  };
}
function pack({ pal }) {
  const p = PAL[pal];
  const cfg = [
    ["stand", "afro", "tee", 0],
    ["wave", "braids", "long", 1],
    ["phone", "wrap", "dress", 2],
    ["walk", "short", "jacket", 3],
    ["hip", "bun", "tee", 4],
    ["cross", "beard", "boubou", 5],
    ["point", "long", "long", 0],
    ["tablet", "fade", "tee", 1],
    ["cheer", "afro", "dress", 3],
    ["hold", "short", "long", 2]
  ];
  const cols = [p[1], p[2], p[0], p[1], p[2], p[1], p[0], p[2], p[1], p[0]];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [{ name: "Fond", svg: rect(0, 0, W, H, p[3]) }, ...cfg.map((c, i) => ({
      name: `Personnage ${i + 1}`,
      svg: (i < 5 ? "" : "") + drawPerson({ x: 160 + i % 5 * 320, y: 530 + Math.floor(i / 5) * 560, s: 0.9, pose: c[0], hair: c[1], top: c[2], topColor: cols[i], bottomColor: i % 2 ? p[0] : "#2A3440", skin: SKIN[c[3]], accent: p[3], shoe: p[0], glasses: i === 3 || i === 7 })
    }))]
  };
}
const r2 = (n) => Math.round(n * 100) / 100;
const S = (title, fn, pal, tags, desc) => [title, "Illustrations", fn, { pal }, ["illustration", "personnages", ...tags], desc, "psd"];
module.exports = {
  list: [
    S("Sc\xE8ne \u2014 Freelance au bureau", freelance, "indigo", ["freelance", "t\xE9l\xE9travail", "bureau"], "Une d\xE9veloppeuse au travail devant son ordinateur, avec fen\xEAtre, \xE9tag\xE8re et plante. Personnages et d\xE9cor sur des calques s\xE9par\xE9s."),
    S("Sc\xE8ne \u2014 \xC9quipe devant le tableau", team, "ocean", ["\xE9quipe", "r\xE9union", "entreprise"], "Trois coll\xE8gues pr\xE9sentent des r\xE9sultats devant un tableau de statistiques. Calques fond, tableau, personnages, plantes."),
    S("Sc\xE8ne \u2014 Paiement mobile", mobilePay, "rose", ["paiement", "fintech", "mobile money"], "Une cliente paie avec son t\xE9l\xE9phone : \xE9cran de confirmation, pi\xE8ces et \xE9clats. Id\xE9al pour fintech et Mobile Money."),
    S("Sc\xE8ne \u2014 Cours en ligne", elearning, "forest", ["cours", "e-learning", "\xE9tudiant"], "Une \xE9tudiante suit un cours en visio, avec \xE9cran vid\xE9o, bulles de dialogue et participants. Pour plateformes d\u2019apprentissage."),
    S("Sc\xE8ne \u2014 Livraison en ville", delivery, "sunset", ["livraison", "colis", "e-commerce"], "Un livreur avec colis dans la ville, rep\xE8re de localisation et route. Pour boutiques en ligne et logistique."),
    S("Sc\xE8ne \u2014 Boutique et comptoir", shop, "sand", ["boutique", "commerce", "client"], "Une commer\xE7ante derri\xE8re son comptoir, auvent ray\xE9, \xE9tag\xE8res et enseigne \xAB Ouvert \xBB, avec une cliente."),
    S("Sc\xE8ne \u2014 Communaut\xE9", crowd, "lilac", ["communaut\xE9", "diversit\xE9", "groupe"], "Sept personnages de profils vari\xE9s c\xF4te \xE0 c\xF4te, avec slogan modifiable. Pour pages \xAB \xE0 propos \xBB et campagnes."),
    S("Sc\xE8ne \u2014 Remise des dipl\xF4mes", graduates, "indigo", ["dipl\xF4m\xE9s", "\xE9cole", "graduation"], "Trois dipl\xF4m\xE9s en tenue de c\xE9r\xE9monie qui lancent leur toque, sous les confettis. Pour \xE9coles et universit\xE9s."),
    S("Sc\xE8ne \u2014 Sant\xE9 et consultation", health, "ocean", ["sant\xE9", "m\xE9decin", "clinique"], "Une soignante et un patient, croix m\xE9dicale et ligne de pouls. Pour cliniques, pharmacies et campagnes de sant\xE9."),
    S("Sc\xE8ne \u2014 Atelier de couture", atelier, "sunset", ["couture", "mode", "artisan"], "Une couturi\xE8re \xE0 sa machine, rouleaux de tissus et mannequin. Pour marques de mode et artisanat."),
    S("Pack \u2014 10 personnages en pose", pack, "ocean", ["pack", "avatars", "poses"], "Dix personnages de peaux, coiffures et tenues vari\xE9es, chacun sur son calque PSD, pour composer vos propres sc\xE8nes."),
    S("Sc\xE8ne \u2014 Freelance en vert", freelance, "forest", ["freelance", "t\xE9l\xE9travail", "vert"], "Version verte de la sc\xE8ne de bureau, pour sites de coworking, RH et outils de productivit\xE9."),
    S("Sc\xE8ne \u2014 \xC9quipe rose", team, "rose", ["\xE9quipe", "agence", "pr\xE9sentation"], "Version rose de la sc\xE8ne d\u2019\xE9quipe, pour agences cr\xE9atives et start-up."),
    S("Sc\xE8ne \u2014 Paiement mobile sable", mobilePay, "sand", ["paiement", "banque", "mobile"], "Version sable de la sc\xE8ne de paiement, pour banques, assurances et transferts d\u2019argent."),
    S("Sc\xE8ne \u2014 Cours en ligne indigo", elearning, "indigo", ["cours", "formation", "visio"], "Version indigo de la sc\xE8ne de cours en ligne, pour \xE9coles de code et formations professionnelles."),
    S("Sc\xE8ne \u2014 Communaut\xE9 chaude", crowd, "sunset", ["communaut\xE9", "association", "\xE9v\xE9nement"], "Version aux tons chauds de la sc\xE8ne de communaut\xE9, pour associations, ONG et f\xEAtes de quartier.")
  ]
};
