"use strict";
const { text, rect, circle, PAL, shadowDef, paragraph, measure } = require("./lib");
const { placeScreen } = require("./ui");
const bgGrad = (id, a, b, angle = 135) => `<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
function phoneShape(x, y, w, h, body = "#0d0f12") {
  const rx = w * 0.17;
  return rect(x, y, w, h, body, rx) + rect(x + 3, y + 3, w - 6, h - 6, "none", rx - 3, 'stroke="#ffffff22" stroke-width="2"') + rect(x - 4, y + h * 0.18, 5, h * 0.07, "#1b1e23", 2) + rect(x - 4, y + h * 0.27, 5, h * 0.1, "#1b1e23", 2) + rect(x + w - 1, y + h * 0.24, 5, h * 0.13, "#1b1e23", 2);
}
const island = (x, y, w) => rect(x + w * 0.5 - w * 0.17, y + w * 0.055, w * 0.34, w * 0.09, "#05060a", w * 0.045);
function phoneFront({ pal, screen }) {
  const W = 1500, H = 1800, pw = 600, ph = 1250, px = (W - pw) / 2, py = 270, bez = 20;
  const p = PAL[pal];
  const scr = placeScreen(screen, p, px + bez, py + bez, pw - 2 * bez, ph - 2 * bez, pw * 0.17 - bez, "sc1");
  return {
    w: W,
    h: H,
    defs: bgGrad("bg", p[3], p[2], 160) + shadowDef("sh", 60, 40, 0.35) + scr.defs,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#bg)") + circle(W * 0.22, H * 0.22, 380, p[1], 'opacity=".28"') + circle(W * 0.86, H * 0.8, 520, p[0], 'opacity=".12"') },
      { name: "Appareil", svg: `<g filter="url(#sh)">${phoneShape(px, py, pw, ph)}</g>` },
      { name: "\xC9cran (\xE0 remplacer)", svg: scr.svg },
      { name: "Reflet & encoche", svg: island(px, py, pw) + `<path d="M${px + 40} ${py + 20} L${px + pw * 0.55} ${py + 20} L${px + 40} ${py + ph * 0.45}Z" fill="#fff" opacity=".05"/>` }
    ]
  };
}
function twoPhones({ pal, screen, screen2 }) {
  const W = 1800, H = 1500, pw = 520, ph = 1090, bez = 18;
  const p = PAL[pal];
  const a = { x: 380, y: 250, rot: -7 }, b = { x: 880, y: 200, rot: 6 };
  const s1 = placeScreen(screen, p, bez, bez, pw - 2 * bez, ph - 2 * bez, pw * 0.17 - bez, "sc1");
  const s2 = placeScreen(screen2, p, bez, bez, pw - 2 * bez, ph - 2 * bez, pw * 0.17 - bez, "sc2");
  const T = (o) => `translate(${o.x} ${o.y}) rotate(${o.rot} ${pw / 2} ${ph / 2})`;
  return {
    w: W,
    h: H,
    defs: bgGrad("bg", p[0], p[1], 120) + shadowDef("sh", 50, 36, 0.4) + s1.defs + s2.defs,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#bg)") + circle(W * 0.5, H * 0.52, 560, p[2], 'opacity=".16"') + circle(W * 0.12, H * 0.88, 300, p[3], 'opacity=".1"') },
      { name: "T\xE9l\xE9phone gauche", svg: `<g transform="${T(a)}"><g filter="url(#sh)">${phoneShape(0, 0, pw, ph)}</g></g>` },
      { name: "\xC9cran gauche (\xE0 remplacer)", svg: `<g transform="${T(a)}">${s1.svg}${island(0, 0, pw)}</g>` },
      { name: "T\xE9l\xE9phone droit", svg: `<g transform="${T(b)}"><g filter="url(#sh)">${phoneShape(0, 0, pw, ph)}</g></g>` },
      { name: "\xC9cran droit (\xE0 remplacer)", svg: `<g transform="${T(b)}">${s2.svg}${island(0, 0, pw)}</g>` }
    ]
  };
}
function laptop({ pal, screen }) {
  const W = 1800, H = 1300, lw = 1120, lh = 700, lx = (W - lw) / 2, ly = 200;
  const p = PAL[pal];
  const scr = placeScreen(screen, p, lx + 30, ly + 30, lw - 60, lh - 60, 6, "sc1");
  return {
    w: W,
    h: H,
    defs: bgGrad("bg", p[3], p[2], 90) + shadowDef("sh", 50, 34, 0.32) + scr.defs,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#bg)") + rect(0, H * 0.72, W, H * 0.28, p[0], 0, 'opacity=".1"') },
      { name: "Ordinateur", svg: `<g filter="url(#sh)">${rect(lx, ly, lw, lh, "#14171c", 26)}${rect(lx - 90, ly + lh, lw + 180, 30, "#c9ced6", 0)}<path d="M${lx - 90} ${ly + lh} h${lw + 180} l-18 24 h-${lw + 144}Z" fill="#aeb4bd"/>${rect(lx + lw / 2 - 90, ly + lh, 180, 10, "#8a9099", 5)}</g>` },
      { name: "\xC9cran (\xE0 remplacer)", svg: scr.svg },
      { name: "Cam\xE9ra", svg: circle(W / 2, ly + 15, 4, "#2d3340") }
    ]
  };
}
function browser({ pal, screen }) {
  const W = 1800, H = 1200, bw = 1400, bh = 900, bx = 200, by = 150;
  const p = PAL[pal];
  const scr = placeScreen(screen, p, bx, by + 64, bw, bh - 64, 0, "sc1");
  return {
    w: W,
    h: H,
    defs: bgGrad("bg", p[1], p[0], 45) + shadowDef("sh", 40, 30, 0.45) + scr.defs + `<clipPath id="win"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="22"/></clipPath>`,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#bg)") + circle(W * 0.9, H * 0.1, 360, p[2], 'opacity=".2"') + circle(W * 0.08, H * 0.95, 300, p[3], 'opacity=".12"') },
      { name: "Fen\xEAtre", svg: `<g filter="url(#sh)">${rect(bx, by, bw, bh, "#fff", 22)}</g><g clip-path="url(#win)">${rect(bx, by, bw, 64, "#EEF0F3")}${circle(bx + 36, by + 32, 8, "#FF5F57")}${circle(bx + 62, by + 32, 8, "#FEBC2E")}${circle(bx + 88, by + 32, 8, "#28C840")}${rect(bx + 150, by + 14, 620, 36, "#fff", 18)}${text("kora.africa/tableau-de-bord", { x: bx + 176, y: by + 38, fam: "sans", weight: 500, size: 15, fill: "#6B7280" })}</g>` },
      { name: "Contenu (\xE0 remplacer)", svg: `<g clip-path="url(#win)">${scr.svg}</g>` }
    ]
  };
}
function cards({ pal, name = "Afi Houngbo", role = "Directrice artistique", brand = "ATELIER AFI" }) {
  const W = 1800, H = 1200, cw = 760, ch = 440;
  const p = PAL[pal];
  const front = (x, y, rot) => {
    let s = `<g transform="translate(${x} ${y}) rotate(${rot} ${cw / 2} ${ch / 2})"><g filter="url(#sh)">${rect(0, 0, cw, ch, p[3], 14)}</g>`;
    s += rect(0, 0, 22, ch, p[1], 0, 'clip-path="url(#cc)"') + circle(cw - 96, 96, 36, p[1]) + circle(cw - 66, 96, 36, p[0], 'opacity=".9"');
    s += text(name, { x: 70, y: 220, fam: "brico", weight: 800, size: 46, fill: p[0] }) + text(role, { x: 70, y: 262, fam: "sans", weight: 500, size: 24, fill: p[1] });
    s += text("+229 01 97 00 00 00", { x: 70, y: 346, fam: "sans", weight: 500, size: 22, fill: p[0] }) + text("afi@atelierafi.bj", { x: 70, y: 380, fam: "sans", weight: 500, size: 22, fill: p[0] });
    return s + "</g>";
  };
  const back = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot} ${cw / 2} ${ch / 2})"><g filter="url(#sh)">${rect(0, 0, cw, ch, p[0], 14)}</g>${circle(cw / 2 - 20, ch / 2, 46, p[1])}${circle(cw / 2 + 20, ch / 2, 46, p[2], 'opacity=".85"')}${text(brand, { x: cw / 2, y: ch / 2 + 110, fam: "brico", weight: 800, size: 30, fill: p[3], anchor: "middle", ls: 8 })}</g>`;
  return {
    w: W,
    h: H,
    defs: bgGrad("bg", p[2], p[3], 100) + shadowDef("sh", 26, 22, 0.35) + `<clipPath id="cc"><rect width="${cw}" height="${ch}" rx="14"/></clipPath>`,
    layers: [
      { name: "Surface", svg: rect(0, 0, W, H, "url(#bg)") + `<rect y="${H * 0.55}" width="${W}" height="${H * 0.45}" fill="${p[1]}" opacity=".16"/>` },
      { name: "Carte verso", svg: back(190, 130, -8) },
      { name: "Carte recto (\xE0 personnaliser)", svg: front(720, 470, 5) }
    ]
  };
}
function frame({ pal }) {
  const W = 1600, H = 2e3, fw = 860, fh = 1180, fx = (W - fw) / 2, fy = 200;
  const p = PAL[pal];
  const art = () => {
    const ax = fx + 90, ay = fy + 90, aw = fw - 180, ah = fh - 180;
    let s = `<clipPath id="art"><rect x="${ax}" y="${ay}" width="${aw}" height="${ah}"/></clipPath><g clip-path="url(#art)">`;
    s += rect(ax, ay, aw, ah, p[0]) + circle(ax + aw * 0.7, ay + ah * 0.32, aw * 0.28, p[1]) + circle(ax + aw * 0.34, ay + ah * 0.46, aw * 0.2, p[2], 'opacity=".9"') + rect(ax, ay + ah * 0.66, aw, ah * 0.34, p[3]);
    s += text("Matin", { x: ax + 36, y: ay + ah * 0.66 + 100, fam: "serif", size: 78, fill: p[0] }) + text("S\xE9rie n\xB03 \xB7 Cotonou", { x: ax + 38, y: ay + ah * 0.66 + 142, fam: "sans", weight: 500, size: 22, fill: p[1] });
    return s + "</g>";
  };
  return {
    w: W,
    h: H,
    defs: bgGrad("wall", p[3], p[2], 180) + shadowDef("sh", 30, 24, 0.3),
    layers: [
      { name: "Mur", svg: rect(0, 0, W, H, "url(#wall)") + rect(0, H - 260, W, 260, p[0], 0, 'opacity=".14"') },
      { name: "\xC9tag\xE8re & objets", svg: rect(280, H - 420, 1040, 22, "#b88a5a", 3) + `<g>${rect(420, H - 560, 120, 140, p[1], 20)}${rect(570, H - 650, 90, 230, p[0], 40)}${circle(1130, H - 490, 70, p[2])}</g>` },
      { name: "Cadre", svg: `<g filter="url(#sh)">${rect(fx, fy, fw, fh, "#1a1a1a", 8)}${rect(fx + 24, fy + 24, fw - 48, fh - 48, "#f7f5f0", 2)}</g>` },
      { name: "Affiche (\xE0 remplacer)", svg: art() }
    ]
  };
}
module.exports = {
  list: [
    ["Mockup T\xE9l\xE9phone \u2014 Face", "Mockups", phoneFront, { pal: "indigo", screen: "wallet" }, ["mockup", "t\xE9l\xE9phone", "application", "fintech"], "Mockup d\u2019un t\xE9l\xE9phone vu de face, \xE9cran \xAB Portefeuille \xBB pr\xEAt \xE0 remplacer par votre interface."],
    ["Mockup Deux t\xE9l\xE9phones", "Mockups", twoPhones, { pal: "sunset", screen: "delivery", screen2: "learning" }, ["mockup", "t\xE9l\xE9phones", "pr\xE9sentation", "app"], "Deux t\xE9l\xE9phones inclin\xE9s pour pr\xE9senter deux \xE9crans c\xF4te \xE0 c\xF4te. Chaque \xE9cran est un calque ind\xE9pendant."],
    ["Mockup Ordinateur portable", "Mockups", laptop, { pal: "ocean", screen: "dashboard" }, ["mockup", "laptop", "dashboard", "web"], "Ordinateur portable face cam\xE9ra pour pr\xE9senter un site ou un tableau de bord."],
    ["Mockup Fen\xEAtre de navigateur", "Mockups", browser, { pal: "rose", screen: "dashboard" }, ["mockup", "navigateur", "site web", "saas"], "Fen\xEAtre de navigateur flottante avec barre d\u2019adresse. Id\xE9ale pour captures de sites et d\u2019applications web."],
    ["Mockup Cartes de visite", "Mockups", cards, { pal: "forest" }, ["mockup", "carte de visite", "print", "branding"], "Recto et verso de carte de visite sur plan de travail. Textes et couleurs modifiables."],
    ["Mockup Affiche encadr\xE9e", "Mockups", frame, { pal: "sand" }, ["mockup", "affiche", "cadre", "d\xE9coration"], "Affiche dans un cadre noir sur mur clair avec \xE9tag\xE8re. Remplacez le calque \xAB Affiche \xBB."],
    ["Mockup T\xE9l\xE9phone \u2014 Livraison", "Mockups", phoneFront, { pal: "sunset", screen: "delivery" }, ["mockup", "t\xE9l\xE9phone", "livraison", "application"], "T\xE9l\xE9phone vu de face avec un \xE9cran de suivi de livraison, aux tons chauds, pr\xEAt \xE0 remplacer par votre interface."],
    ,
    ["Mockup T\xE9l\xE9phone \u2014 Apprentissage", "Mockups", phoneFront, { pal: "forest", screen: "learning" }, ["mockup", "t\xE9l\xE9phone", "\xE9ducation", "application"], "T\xE9l\xE9phone vu de face avec un \xE9cran d\u2019application d\u2019apprentissage, sur fond vert, pour pr\xE9senter une app \xE9ducative."],
    ,
    ["Mockup Ordinateur portable \u2014 Rose", "Mockups", laptop, { pal: "rose", screen: "dashboard" }, ["mockup", "laptop", "saas", "web"], "Ordinateur portable sur fond rose vif, pour montrer un site, un SaaS ou un tableau de bord avec du caract\xE8re."],
    ,
    ["Mockup Fen\xEAtre de navigateur \u2014 Sable", "Mockups", browser, { pal: "sand", screen: "dashboard" }, ["mockup", "navigateur", "portfolio", "site web"], "Fen\xEAtre de navigateur sur fond sable chaud, id\xE9ale pour pr\xE9senter un portfolio ou une boutique en ligne."],
    ,
    ["Mockup Cartes de visite \u2014 Indigo", "Mockups", cards, { pal: "indigo" }, ["mockup", "carte de visite", "print", "identit\xE9"], "Recto et verso de carte de visite sur surface indigo, textes et couleurs modifiables."],
    ,
    ["Mockup Affiche encadr\xE9e \u2014 Oc\xE9an", "Mockups", frame, { pal: "ocean" }, ["mockup", "affiche", "cadre", "int\xE9rieur"], "Affiche dans un cadre noir sur mur bleu clair avec \xE9tag\xE8re. Remplacez le calque \xAB Affiche \xBB."]
  ]
};
