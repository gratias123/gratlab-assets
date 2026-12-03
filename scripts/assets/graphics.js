"use strict";
const { text, rect, circle, PAL, rng, shadowDef } = require("./lib");
const grad = (id, a, b, ang = 135) => `<linearGradient id="${id}" gradientTransform="rotate(${ang} .5 .5)"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
function monograms({ pal }) {
  const W = 1600, H = 1200, p = PAL[pal];
  const marks = [
    (x, y) => circle(x, y, 84, p[1]) + text("A", { x, y: y + 34, fam: "brico", weight: 800, size: 100, fill: p[3], anchor: "middle" }),
    (x, y) => rect(x - 80, y - 80, 160, 160, p[0], 28) + text("K", { x, y: y + 34, fam: "serif", size: 110, fill: p[2], anchor: "middle" }),
    (x, y) => `<path d="M${x - 80} ${y + 70} L${x} ${y - 84} L${x + 80} ${y + 70}Z" fill="${p[1]}"/><circle cx="${x}" cy="${y + 26}" r="26" fill="${p[3]}"/>`,
    (x, y) => circle(x - 28, y, 62, p[1], 'opacity=".9"') + circle(x + 28, y, 62, p[2], 'opacity=".9"') + `<path d="M${x} ${y - 52} a62 62 0 0 1 0 104 a62 62 0 0 1 0 -104Z" fill="${p[0]}" opacity=".5"/>`,
    (x, y) => rect(x - 80, y - 80, 160, 160, "none", 0, `stroke="${p[0]}" stroke-width="14"`) + rect(x - 36, y - 36, 72, 72, p[1]),
    (x, y) => circle(x, y, 84, "none", `stroke="${p[1]}" stroke-width="14"`) + circle(x, y, 38, p[0]),
    (x, y) => rect(x - 80, y - 12, 160, 24, p[1], 12) + rect(x - 12, y - 80, 24, 160, p[0], 12) + circle(x + 52, y - 52, 20, p[2]),
    (x, y) => `<path d="M${x - 80} ${y} q40 -110 80 0 t80 0" fill="none" stroke="${p[1]}" stroke-width="22" stroke-linecap="round"/><path d="M${x - 80} ${y + 46} q40 -110 80 0 t80 0" fill="none" stroke="${p[0]}" stroke-width="22" stroke-linecap="round"/>`
  ];
  const names = ["Atelier", "K\xE8mi", "Sommet", "Duo", "Cadre", "Orbite", "Croix", "Vague"];
  let body = rect(0, 0, W, H, p[3]);
  marks.forEach((m, i) => {
    const cx = 220 + i % 4 * 387, cy = 300 + Math.floor(i / 4) * 480;
    body += rect(cx - 170, cy - 190, 340, 400, "#ffffff", 28, 'opacity=".75"') + m(cx, cy - 40) + text(names[i].toUpperCase(), { x: cx, y: cy + 140, fam: "brico", weight: 800, size: 34, fill: p[0], anchor: "middle", ls: 6 });
  });
  return { w: W, h: H, defs: "", layers: [{ name: "Logos", svg: body }] };
}
function patternWrap(W, H, tile, tw, th, bg, tileSvg) {
  return { w: W, h: H, defs: `<pattern id="pt" width="${tw}" height="${th}" patternUnits="userSpaceOnUse">${tileSvg}</pattern>`, layers: [{ name: "Fond", svg: rect(0, 0, W, H, bg) }, { name: "Motif", svg: rect(0, 0, W, H, "url(#pt)") }] };
}
function waxFans({ pal }) {
  const p = PAL[pal], t = 200;
  let s = "";
  [[0, 0], [t, 0], [t / 2, t / 2], [0, t], [t, t]].forEach(([x, y]) => {
    [90, 66, 42, 18].forEach((r, i) => {
      s += `<path d="M${x - r} ${y} a${r} ${r} 0 0 1 ${2 * r} 0Z" fill="${[p[1], p[3], p[2], p[0]][i]}"/>`;
    });
  });
  s += circle(t / 2, 0, 10, p[3]) + circle(t / 2, t, 10, p[3]) + circle(0, t / 2, 10, p[3]) + circle(t, t / 2, 10, p[3]);
  return patternWrap(1600, 1600, 0, t, t, p[0], s);
}
function diamonds({ pal }) {
  const p = PAL[pal], t = 160;
  const s = `<path d="M${t / 2} 6 L${t - 6} ${t / 2} L${t / 2} ${t - 6} L6 ${t / 2}Z" fill="${p[1]}"/><path d="M${t / 2} 40 L${t - 40} ${t / 2} L${t / 2} ${t - 40} L40 ${t / 2}Z" fill="${p[3]}"/><circle cx="${t / 2}" cy="${t / 2}" r="14" fill="${p[0]}"/><circle cx="0" cy="0" r="10" fill="${p[2]}"/><circle cx="${t}" cy="0" r="10" fill="${p[2]}"/><circle cx="0" cy="${t}" r="10" fill="${p[2]}"/><circle cx="${t}" cy="${t}" r="10" fill="${p[2]}"/>`;
  return patternWrap(1600, 1600, 0, t, t, p[0], s);
}
function waves({ pal }) {
  const p = PAL[pal], t = 120;
  const s = [0, 1].map((i) => `<path d="M0 ${30 + i * 60} q${t / 4} -34 ${t / 2} 0 t${t / 2} 0" fill="none" stroke="${i ? p[2] : p[1]}" stroke-width="12" stroke-linecap="round"/>`).join("");
  return patternWrap(1600, 1600, 0, t, t, p[3], s.replace(/stroke="#([0-9A-Fa-f]{6})"/g, 'stroke="#$1"'));
}
function dots({ pal }) {
  const p = PAL[pal], t = 64;
  const s = circle(t / 4, t / 4, 11, p[1]) + circle(t * 0.75, t * 0.75, 11, p[1]) + circle(t * 0.75, t / 4, 5, p[2]) + circle(t / 4, t * 0.75, 5, p[2]);
  return patternWrap(1600, 1600, 0, t, t, p[0], s);
}
function noise(kind, p, seed) {
  const f = {
    paper: `<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="4" seed="${seed}"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .36  0 0 0 0 .3  0 0 0 .55 0"/>`,
    concrete: `<feTurbulence type="fractalNoise" baseFrequency=".012 .016" numOctaves="6" seed="${seed}"/><feColorMatrix type="saturate" values="0"/>`,
    ink: `<feTurbulence type="turbulence" baseFrequency=".006 .014" numOctaves="4" seed="${seed}"/><feColorMatrix type="saturate" values="0"/>`
  }[kind];
  return f;
}
function texture({ kind, pal }) {
  const W = 1600, H = 1600, p = PAL[pal], base = { paper: "#F1ECE2", concrete: "#B9BCBF", ink: p[0] }[kind];
  return {
    w: W,
    h: H,
    defs: `<filter id="n" x="0" y="0" width="100%" height="100%">${noise(kind, p, 7)}</filter>`,
    layers: [{ name: "Fond", svg: rect(0, 0, W, H, base) }, { name: "Grain", svg: rect(0, 0, W, H, "#000", 0, `filter="url(#n)" opacity="${kind === "paper" ? 0.9 : kind === "concrete" ? 0.55 : 0.7}" style="mix-blend-mode:multiply"`) + (kind === "ink" ? rect(0, 0, W, H, p[1], 0, 'opacity=".35" style="mix-blend-mode:screen"') : "") }]
  };
}
function halftone({ pal }) {
  const W = 1600, H = 1600, p = PAL[pal], step = 40;
  let d = "";
  for (let y = 0; y < H / step; y++) for (let x = 0; x < W / step; x++) {
    const cx = x * step + (y % 2 ? step / 2 : 0), cy = y * step;
    const t = Math.hypot(cx - W / 2, cy - H / 2) / (W * 0.72);
    d += circle(cx, cy, Math.max(0, 20 * (1 - t) * 1.1), p[1]);
  }
  return { w: W, h: H, defs: "", layers: [{ name: "Fond", svg: rect(0, 0, W, H, p[3]) }, { name: "Demi-teinte", svg: d }] };
}
function mesh({ pal, seed, w = 1920, h = 1080 }) {
  const p = PAL[pal], r = rng(seed);
  let blobs = "";
  [p[1], p[2], p[1], p[3], p[2]].forEach((c) => {
    blobs += circle(r() * w, r() * h, (0.22 + r() * 0.3) * Math.max(w, h), c, `opacity="${0.55 + r() * 0.4}"`);
  });
  return {
    w,
    h,
    defs: `<filter id="b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${Math.max(w, h) / 10}"/></filter>`,
    layers: [{ name: "Fond", svg: rect(0, 0, w, h, p[0]) }, { name: "D\xE9grad\xE9", svg: `<g filter="url(#b)">${blobs}</g>` }]
  };
}
const ICONS = {
  "Accueil": "M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10",
  "Recherche": "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
  "Utilisateur": "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-4 4-6 8-6s8 2 8 6",
  "Panier": "M3 4h3l2.5 11h9L20 7H7M9 20h.01M17 20h.01",
  "Favori": "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z",
  "Cloche": "M6 17V11a6 6 0 1 1 12 0v6l2 2H4ZM10 21h4",
  "Message": "M4 5h16v11H9l-5 4Z",
  "R\xE9glages": "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  "Appareil photo": "M4 8h4l2-3h4l2 3h4v11H4ZM12 11a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  "Calendrier": "M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4",
  "Graphique": "M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3",
  "T\xE9l\xE9chargement": "M12 4v11m0 0-4-4m4 4 4-4M4 20h16",
  "Envoi": "M3 11 21 3l-6 18-3-7Z",
  "Verrou": "M6 11h12v9H6ZM8 11V8a4 4 0 0 1 8 0v3",
  "Lien": "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  "Dossier": "M3 6h6l2 2h10v11H3Z",
  "Image": "M4 5h16v14H4ZM4 16l5-5 4 4 3-3 4 4M9 9h.01",
  "Portefeuille": "M4 7h15v12H4ZM4 7l12-3v3M16 13h.01",
  "Position": "M12 21s-7-6-7-11a7 7 0 1 1 14 0c0 5-7 11-7 11ZM12 8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
  "Horloge": "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2",
  "\xC9toile": "m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7Z",
  "Paiement": "M3 6h18v12H3ZM3 10h18M7 15h3",
  "Aide": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01",
  "Partage": "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.6 10.5l6.8-3.9M8.6 13.5l6.8 3.9"
};
function icons({ pal }) {
  const W = 1600, H = 1200, p = PAL[pal];
  const names = Object.keys(ICONS);
  let body = rect(0, 0, W, H, p[3]);
  names.forEach((n, i) => {
    const cx = 140 + i % 6 * 264, cy = 170 + Math.floor(i / 6) * 260;
    body += rect(cx - 100, cy - 100, 200, 230, "#fff", 28) + `<g transform="translate(${cx - 48} ${cy - 76}) scale(4)" fill="none" stroke="${p[0]}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[n]}"/></g>` + text(n, { x: cx, y: cy + 100, fam: "sans", weight: 600, size: 22, fill: p[0], anchor: "middle" });
  });
  return { w: W, h: H, defs: "", layers: [{ name: "Ic\xF4nes", svg: body }] };
}
function market({ pal }) {
  const W = 1600, H = 1200, p = PAL[pal];
  let stalls = "";
  [[120, 0], [620, 1], [1080, 2]].forEach(([x, i]) => {
    const c = [p[1], p[2], p[3]][i];
    stalls += rect(x, 600, 400, 330, "#00000022", 0) + rect(x + 20, 640, 360, 290, p[0], 6) + `<path d="M${x - 20} 640 L${x + 40} 520 H${x + 360} L${x + 420} 640Z" fill="${c}"/>` + Array.from({ length: 6 }, (_, k) => rect(x - 20 + k * 73, 520, 36, 120, "#ffffff", 0, 'opacity=".35" transform="skewX(0)"')).join("");
    for (let k = 0; k < 5; k++) stalls += circle(x + 60 + k * 70, 700, 26, [p[2], p[3], p[1]][k % 3]);
  });
  return {
    w: W,
    h: H,
    defs: grad("s", p[0], p[1], 90),
    layers: [
      { name: "Ciel", svg: rect(0, 0, W, H, "url(#s)") + circle(1250, 230, 140, p[2]) + circle(1250, 230, 200, p[2], 'opacity=".25"') },
      { name: "\xC9tals", svg: stalls },
      { name: "Sol", svg: rect(0, 930, W, 270, p[0]) + rect(0, 930, W, 8, p[2], 0, 'opacity=".6"') }
    ]
  };
}
function pirogue({ pal }) {
  const W = 1600, H = 1200, p = PAL[pal];
  let houses = "";
  [[170, 520], [470, 470], [1130, 500]].forEach(([x, y]) => {
    houses += rect(x - 6, y + 90, 12, 240, p[0], 0) + rect(x + 80, y + 90, 12, 240, p[0]) + rect(x + 160, y + 90, 12, 240, p[0]) + rect(x - 20, y + 80, 210, 24, p[0]) + rect(x, y, 170, 80, p[2]) + `<path d="M${x - 26} ${y} L${x + 85} ${y - 80} L${x + 196} ${y}Z" fill="${p[1]}"/>` + rect(x + 70, y + 20, 36, 60, p[0], 4);
  });
  return {
    w: W,
    h: H,
    defs: grad("s", p[3], p[2], 90),
    layers: [
      { name: "Ciel", svg: rect(0, 0, W, 760, "url(#s)") + circle(800, 340, 120, p[1]) },
      { name: "Eau", svg: rect(0, 760, W, 440, p[0]) + Array.from({ length: 6 }, (_, i) => `<path d="M${-40 + i * 40} ${810 + i * 60} q80 -30 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0" fill="none" stroke="${p[2]}" stroke-width="5" opacity="${0.35 - i * 0.04}"/>`).join("") },
      { name: "Maisons sur pilotis", svg: houses },
      { name: "Pirogue", svg: `<path d="M520 860 Q800 960 1080 860 L1040 900 Q800 980 560 900Z" fill="${p[1]}"/><path d="M520 860 L1080 860" stroke="${p[0]}" stroke-width="6"/>${rect(780, 760, 8, 110, p[0])}<path d="M788 764 L910 840 L788 840Z" fill="${p[3]}"/>${circle(700, 826, 24, p[3])}${rect(692, 846, 16, 30, p[3], 6)}` }
    ]
  };
}
function night({ pal }) {
  const W = 1600, H = 1200, p = PAL[pal], r = rng(5);
  let b = "";
  let x = 0;
  while (x < W) {
    const bw = 90 + r() * 110, bh = 260 + r() * 520;
    b += rect(x, H - bh, bw, bh, r() > 0.5 ? p[0] : "#00000055");
    for (let k = 0; k < 14; k++) if (r() > 0.55) b += rect(x + 14 + k % 3 * 30, H - bh + 24 + Math.floor(k / 3) * 44, 16, 24, p[2], 2, 'opacity=".85"');
    x += bw + 8;
  }
  return {
    w: W,
    h: H,
    defs: grad("s", p[0], p[1], 90),
    layers: [
      { name: "Ciel", svg: rect(0, 0, W, H, "url(#s)") + Array.from({ length: 40 }, () => circle(r() * W, r() * H * 0.5, 1 + r() * 3, p[3], `opacity="${0.4 + r() * 0.6}"`)).join("") + circle(1180, 240, 100, p[2]) + circle(1220, 220, 92, p[0], 'opacity=".35"') },
      { name: "Immeubles", svg: b }
    ]
  };
}
module.exports = {
  list: [
    ["Monogrammes \u2014 8 logos", "Logos & Branding", monograms, { pal: "indigo" }, ["logo", "monogramme", "marque", "identit\xE9"], "Planche de 8 logotypes simples et d\xE9clinables, vectoriels, \xE0 adapter au nom de votre marque.", "svg"],
    ["Motif wax \u2014 \xC9ventails", "Motifs & Textures", waxFans, { pal: "sunset" }, ["motif", "wax", "textile", "r\xE9p\xE9table"], "Motif g\xE9om\xE9trique d\u2019\xE9ventails inspir\xE9 des tissus wax. Vectoriel et r\xE9p\xE9table sans couture.", "svg"],
    ["Motif Losanges", "Motifs & Textures", diamonds, { pal: "forest" }, ["motif", "losange", "g\xE9om\xE9trique", "r\xE9p\xE9table"], "Losanges embo\xEEt\xE9s, motif vectoriel r\xE9p\xE9table pour fonds, emballages et textiles.", "svg"],
    ["Motif Vagues", "Motifs & Textures", waves, { pal: "ocean" }, ["motif", "vagues", "eau", "r\xE9p\xE9table"], "Vagues r\xE9guli\xE8res en deux tons, r\xE9p\xE9tables. Id\xE9ales pour banni\xE8res et packaging.", "svg"],
    ["Motif Points", "Motifs & Textures", dots, { pal: "lilac" }, ["motif", "points", "pop", "r\xE9p\xE9table"], "Trame de points en quinconce, vectorielle, pour fonds et mises en page.", "svg"],
    ["Texture Papier grain\xE9", "Motifs & Textures", texture, { kind: "paper", pal: "sand" }, ["texture", "papier", "grain", "print"], "Papier l\xE9g\xE8rement grain\xE9, pour donner de la mati\xE8re \xE0 vos affiches et mockups.", "png"],
    ["Texture B\xE9ton brut", "Motifs & Textures", texture, { kind: "concrete", pal: "ink" }, ["texture", "b\xE9ton", "mur", "urbain"], "Surface de b\xE9ton gris, calme et neutre, pour fonds de pr\xE9sentations et mockups.", "png"],
    ["Texture Encre nocturne", "Motifs & Textures", texture, { kind: "ink", pal: "indigo" }, ["texture", "encre", "marbre", "sombre"], "Veines d\u2019encre bleu nuit, pour couvertures et arri\xE8re-plans profonds.", "png"],
    ["Demi-teinte \u2014 Rose", "Motifs & Textures", halftone, { pal: "rose" }, ["demi-teinte", "trame", "pop art", "affiche"], "Trame de points d\xE9grad\xE9e au centre, \xE0 superposer sur une photo ou un aplat.", "png"],
    ["D\xE9grad\xE9 maill\xE9 \u2014 Aurore", "Arri\xE8re-plans", mesh, { pal: "rose", seed: 11 }, ["d\xE9grad\xE9", "maill\xE9", "aurore", "fond"], "D\xE9grad\xE9 maill\xE9 1920\xD71080 aux transitions douces, pour h\xE9ros de site et pr\xE9sentations.", "png"],
    ["D\xE9grad\xE9 maill\xE9 \u2014 Oc\xE9an", "Arri\xE8re-plans", mesh, { pal: "ocean", seed: 23 }, ["d\xE9grad\xE9", "oc\xE9an", "bleu", "fond"], "D\xE9grad\xE9 maill\xE9 bleu profond, en 16:9, pr\xEAt pour un arri\xE8re-plan d\u2019\xE9cran ou de site.", "png"],
    ["D\xE9grad\xE9 maill\xE9 \u2014 Braise (mobile)", "Arri\xE8re-plans", mesh, { pal: "sunset", seed: 31, w: 1080, h: 1920 }, ["d\xE9grad\xE9", "chaud", "mobile", "story"], "D\xE9grad\xE9 chaud vertical 9:19 pour fond d\u2019\xE9cran, story ou \xE9cran d\u2019accueil d\u2019application.", "png"],
    ["D\xE9grad\xE9 maill\xE9 \u2014 For\xEAt", "Arri\xE8re-plans", mesh, { pal: "forest", seed: 47, w: 1600, h: 1600 }, ["d\xE9grad\xE9", "vert", "carr\xE9", "fond"], "D\xE9grad\xE9 vert carr\xE9, pour post, pochette ou couverture.", "png"],
    ["Ic\xF4nes essentielles \u2014 24 pictos", "Ic\xF4nes & UI", icons, { pal: "sand" }, ["ic\xF4nes", "ui", "trait", "pictogrammes"], "24 pictogrammes \xE0 trait sur grille 24 px, pour interfaces web et mobile. Vectoriel.", "svg"],
    ["Illustration \u2014 March\xE9 du soir", "Illustrations", market, { pal: "sunset" }, ["illustration", "march\xE9", "soir", "afrique"], "Sc\xE8ne de march\xE9 en aplats, au coucher du soleil. Calques ciel, \xE9tals et sol.", "psd"],
    ["Illustration \u2014 Village lacustre", "Illustrations", pirogue, { pal: "ocean" }, ["illustration", "pirogue", "lac", "village"], "Maisons sur pilotis et pirogue sur l\u2019eau, inspir\xE9es des villages lacustres du sud du B\xE9nin.", "psd"],
    ["Illustration \u2014 Ville de nuit", "Illustrations", night, { pal: "indigo" }, ["illustration", "ville", "nuit", "skyline"], "Skyline nocturne sous une lune, pour couvertures et pages d\u2019accueil sombres.", "png"],
    ["Monogrammes \u2014 Sunset", "Logos & Branding", monograms, { pal: "sunset" }, ["logo", "monogramme", "marque", "chaud"], "Seconde planche de 8 logotypes aux tons chauds, vectoriels, \xE0 adapter \xE0 votre marque.", "svg"],
    ,
    ["Monogrammes \u2014 For\xEAt", "Logos & Branding", monograms, { pal: "forest" }, ["logo", "monogramme", "nature", "marque"], "Planche de 8 logotypes aux tons verts, pour marques nature, bien-\xEAtre ou agriculture.", "svg"],
    ,
    ["Motif wax \u2014 Indigo", "Motifs & Textures", waxFans, { pal: "indigo" }, ["motif", "wax", "textile", "indigo"], "\xC9ventails g\xE9om\xE9triques inspir\xE9s du wax, en indigo et cyan. Vectoriel et r\xE9p\xE9table.", "svg"],
    ,
    ["Motif Points \u2014 Rose", "Motifs & Textures", dots, { pal: "rose" }, ["motif", "points", "rose", "r\xE9p\xE9table"], "Trame de points rose en quinconce, vectorielle, pour fonds et emballages.", "svg"],
    ,
    ["D\xE9grad\xE9 maill\xE9 \u2014 Indigo", "Arri\xE8re-plans", mesh, { pal: "indigo", seed: 59 }, ["d\xE9grad\xE9", "indigo", "tech", "fond"], "D\xE9grad\xE9 maill\xE9 indigo 1920\xD71080, pour h\xE9ros de site tech et pr\xE9sentations.", "png"],
    ,
    ["D\xE9grad\xE9 maill\xE9 \u2014 Sable (mobile)", "Arri\xE8re-plans", mesh, { pal: "sand", seed: 67, w: 1080, h: 1920 }, ["d\xE9grad\xE9", "sable", "mobile", "fond d\u2019\xE9cran"], "D\xE9grad\xE9 sable vertical pour fond d\u2019\xE9cran ou \xE9cran d\u2019accueil d\u2019application.", "png"],
    ,
    ["Ic\xF4nes essentielles \u2014 Encre", "Ic\xF4nes & UI", icons, { pal: "ink" }, ["ic\xF4nes", "ui", "trait", "jaune"], "24 pictogrammes \xE0 trait sur grille 24 px, version encre et jaune. Vectoriel.", "svg"],
    ,
    ["Illustration \u2014 March\xE9 lilas", "Illustrations", market, { pal: "lilac" }, ["illustration", "march\xE9", "soir", "violet"], "Sc\xE8ne de march\xE9 en aplats lilas au cr\xE9puscule. Calques ciel, \xE9tals et sol.", "psd"],
    ,
    ["Illustration \u2014 Village lacustre for\xEAt", "Illustrations", pirogue, { pal: "forest" }, ["illustration", "pirogue", "lac", "vert"], "Maisons sur pilotis et pirogue dans une version verte, pour affiches et pages tourisme.", "psd"]
  ]
};
