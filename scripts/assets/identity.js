"use strict";
const { text, rect, circle, PAL } = require("./lib");
const { T, grad, radial, poly, star, rays, ring } = require("./kit");

const G = (s, o) => text(s, { fam: "brico", ...o });
const S = (s, o) => text(s, { fam: "serif", ...o });
const B = (s, o) => text(s, { fam: "bebas", ...o });

const LW = 1200;
function logoSheet(p, symbol, name, slogan, nameFn = G, size = 112, ls = 4) {
  return {
    w: LW,
    h: LW,
    layers: [
      { name: "Fond", svg: rect(0, 0, LW, LW, p[3]) },
      { name: "Symbole", svg: symbol },
      { name: "Nom (modifiable)", svg: nameFn(name, { x: 600, y: 900, size, fill: p[0], anchor: "middle", ls }) },
      { name: "Slogan (modifiable)", svg: T(slogan, { x: 600, y: 975, size: 36, weight: 500, fill: p[1], anchor: "middle", ls: 3 }) }
    ]
  };
}
function logoSoleil({ pal }) {
  const p = PAL[pal];
  const sym = rays(600, 600, 300, 16, p[2], 0.55, -Math.PI / 2 - Math.PI / 16).replace(/<polygon/g, "<polygon") +
    `<path d="M300 620 A300 300 0 0 1 900 620Z" fill="${p[1]}"/>` + rect(250, 640, 700, 18, p[0], 9) + rect(340, 686, 520, 18, p[0], 9, 'opacity=".6"') + rect(430, 732, 340, 18, p[0], 9, 'opacity=".3"');
  return logoSheet(p, `<g transform="translate(0 -150)">${sym}</g>`, "SOLEIL & CO", "Votre slogan ici");
}
function logoFeuille({ pal }) {
  const p = PAL[pal];
  const sym = `<path d="M600 250 C860 330 900 620 600 790 C300 620 340 330 600 250Z" fill="${p[1]}"/><path d="M600 300 L600 840" stroke="${p[3]}" stroke-width="12" stroke-linecap="round"/><path d="M600 460 L690 400 M600 560 L720 480 M600 660 L690 600 M600 520 L510 460 M600 620 L490 540" stroke="${p[3]}" stroke-width="9" stroke-linecap="round" fill="none" opacity=".85"/>` + circle(600, 835, 14, p[0]);
  return logoSheet(p, `<g transform="translate(0 -80)">${sym}</g>`, "Feuille vive", "Votre slogan ici", (s, o) => S(s, { ...o, weight: 700 }), 124, 1);
}
function logoMaison({ pal }) {
  const p = PAL[pal];
  const sym = `<path d="M280 560 L600 290 L920 560" fill="none" stroke="${p[1]}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>` + rect(380, 560, 440, 250, p[0], 18) + rect(540, 640, 120, 170, p[2], 12) + rect(420, 610, 80, 80, p[3], 10, 'opacity=".9"') + rect(700, 610, 80, 80, p[3], 10, 'opacity=".9"');
  return logoSheet(p, `<g transform="translate(0 -40)">${sym}</g>`, "MAISON DURABLE", "Votre slogan ici", G, 100, 3);
}
function logoCafe({ pal }) {
  const p = PAL[pal];
  const sym = `<path d="M330 470 H830 V600 A190 190 0 0 1 640 790 H520 A190 190 0 0 1 330 600Z" fill="${p[0]}"/><path d="M830 520 H880 A70 70 0 0 1 880 660 H820" fill="none" stroke="${p[0]}" stroke-width="34" stroke-linecap="round"/><ellipse cx="580" cy="470" rx="250" ry="30" fill="${p[1]}"/>` + [440, 580, 720].map((x, i) => `<path d="M${x} 410 C${x - 40} 360 ${x + 40} 320 ${x} 260 C${x - 20} 230 ${x + 10} 200 ${x} 180" fill="none" stroke="${p[1]}" stroke-width="22" stroke-linecap="round" opacity="${0.9 - i * 0.2}"/>`).join("") + rect(300, 830, 560, 16, p[1], 8, 'opacity=".5"');
  return logoSheet(p, `<g transform="translate(0 -90)">${sym}</g>`, "Café du coin", "Votre slogan ici", (s, o) => S(s, { ...o, weight: 700 }), 118, 0);
}
function logoAtelier({ pal }) {
  const p = PAL[pal];
  const sym = ring(600, 520, 250, p[0], 22) + ring(600, 520, 205, p[1], 6) + G("L", { x: 600, y: 640, size: 340, fill: p[0], anchor: "middle" }) + circle(600, 240, 16, p[1]) + circle(600, 800, 16, p[1]);
  return logoSheet(p, `<g transform="translate(0 -60)">${sym}</g>`, "ATELIER LUMA", "Votre slogan ici", G, 104, 8);
}
function logoEcusson({ pal }) {
  const p = PAL[pal];
  const sym = `<path d="M600 230 L880 310 V560 C880 700 760 790 600 850 C440 790 320 700 320 560 V310Z" fill="${p[0]}"/><path d="M600 275 L840 342 V556 C840 676 740 752 600 806 C460 752 360 676 360 556 V342Z" fill="none" stroke="${p[2]}" stroke-width="8"/>` + star(600, 520, 130, 54, 5, p[2]) + rect(420, 650, 360, 14, p[1], 7);
  return logoSheet(p, `<g transform="translate(0 -100)">${sym}</g>`, "CLUB ROYAL", "Votre slogan ici", B, 150, 6);
}

const BW = 1920, BH = 1080;
const wave = (base, amp, f, ph, fill, op = 1, h = BH) => {
  const pts = [];
  for (let x = 0; x <= BW; x += 16) pts.push(`${x} ${(base + Math.sin(x / BW * Math.PI * 2 * f + ph) * amp + Math.sin(x / BW * Math.PI * 2 * f * 2.3 + ph * 1.7) * amp * 0.28).toFixed(1)}`);
  return `<path d="M${pts.join(" L")} L${BW} ${h} L0 ${h}Z" fill="${fill}" opacity="${op}"/>`;
};
const bg = (defs, fill, layers) => ({ w: BW, h: BH, defs, layers: [{ name: "Fond", svg: rect(0, 0, BW, BH, fill) }, ...layers] });

function bgDunes({ pal }) {
  const p = PAL[pal];
  return bg(grad("g", p[3], p[2], 180), "url(#g)", [
    { name: "Soleil", svg: circle(1380, 330, 160, p[1], 'opacity=".9"') + circle(1380, 330, 250, p[1], 'opacity=".12"') },
    { name: "Dune lointaine", svg: wave(640, 70, 1.4, 0.4, p[2], 0.8) },
    { name: "Dune centrale", svg: wave(760, 90, 1.1, 2.2, p[1], 0.75) },
    { name: "Dune proche", svg: wave(880, 80, 1.7, 4.1, p[0], 0.9) }
  ]);
}
function bgVagues({ pal }) {
  const p = PAL[pal];
  return bg(grad("g", p[3], p[2], 180), "url(#g)", [
    { name: "Vague arrière", svg: wave(560, 60, 2.2, 0.2, p[2], 0.7) },
    { name: "Vague moyenne", svg: wave(680, 70, 1.8, 1.9, p[1], 0.7) },
    { name: "Vague avant", svg: wave(820, 60, 2.6, 3.7, p[0], 0.9) }
  ]);
}
function bgCollines({ pal }) {
  const p = PAL[pal];
  return bg(grad("g", p[2], p[3], 180), "url(#g)", [
    { name: "Soleil", svg: circle(500, 300, 120, p[3], 'opacity=".95"') + circle(500, 300, 190, p[3], 'opacity=".25"') },
    { name: "Collines lointaines", svg: wave(600, 50, 1.2, 1.0, p[2], 0.9) },
    { name: "Collines", svg: wave(740, 70, 1.5, 3.0, p[1], 0.9) },
    { name: "Premier plan", svg: wave(900, 50, 1.9, 5.0, p[0], 1) }
  ]);
}
function bgMontagnes({ pal }) {
  const p = PAL[pal];
  const peak = (x, h, w, fill, op = 1) => `<path d="M${x - w} ${BH} L${x} ${BH - h} L${x + w} ${BH}Z" fill="${fill}" opacity="${op}"/>`;
  const stars = Array.from({ length: 60 }, (_, i) => circle((i * 313) % BW, (i * 127) % 520, (i % 3) + 1.5, p[3], `opacity="${0.4 + (i % 4) * 0.15}"`)).join("");
  return bg(grad("g", p[0], p[1], 180), "url(#g)", [
    { name: "Étoiles", svg: stars },
    { name: "Lune", svg: circle(1500, 230, 90, p[3], 'opacity=".9"') },
    { name: "Montagnes lointaines", svg: peak(500, 520, 520, p[2], 0.35) + peak(1300, 600, 600, p[2], 0.3) },
    { name: "Montagnes", svg: peak(260, 440, 460, p[1], 0.9) + peak(900, 520, 560, p[1], 0.8) + peak(1650, 460, 520, p[1], 0.9) },
    { name: "Premier plan", svg: wave(960, 25, 2, 0.3, p[0], 1) }
  ]);
}
function bgGrille({ pal }) {
  const p = PAL[pal];
  let lines = "";
  for (let i = -12; i <= 12; i++) lines += `<line x1="${960 + i * 40}" y1="560" x2="${960 + i * 300}" y2="${BH}" stroke="${p[2]}" stroke-width="2" opacity=".5"/>`;
  for (let j = 0; j < 9; j++) { const y = 560 + Math.pow(j / 8, 2) * 520; lines += `<line x1="0" y1="${y.toFixed(1)}" x2="${BW}" y2="${y.toFixed(1)}" stroke="${p[2]}" stroke-width="2" opacity=".5"/>`; }
  return bg(grad("g", p[0], p[1], 180), "url(#g)", [
    { name: "Soleil", svg: circle(960, 520, 220, p[2], 'opacity=".9"') + rect(0, 520, BW, 40, p[0]) + rect(0, 560, BW, 520, p[0]) },
    { name: "Grille", svg: lines }
  ]);
}
function bgBlobs({ pal }) {
  const p = PAL[pal];
  return bg(radial("r", p[3], p[2]), "url(#r)", [
    { name: "Formes arrière", svg: circle(260, 240, 420, p[2], 'opacity=".55"') + circle(1700, 880, 480, p[2], 'opacity=".5"') },
    { name: "Formes moyennes", svg: circle(1500, 220, 300, p[1], 'opacity=".55"') + circle(420, 900, 320, p[1], 'opacity=".5"') },
    { name: "Formes avant", svg: circle(1080, 560, 190, p[0], 'opacity=".85"') + circle(1230, 640, 120, p[1], 'opacity=".85"') }
  ]);
}

const L = (title, fn, pal, tags, desc) => [title, "Logos & Branding", fn, { pal }, ["logo", "modèle de logo", "identité", ...tags], desc + " Texte et symbole sur des calques séparés."];
const BG = (title, fn, pal, tags, desc) => [title, "Arrière-plans", fn, { pal }, ["fond", "arrière-plan", "paysage", ...tags], desc];
module.exports = {
  list: [
    L("Logo Soleil — Sunset", logoSoleil, "sunset", ["soleil", "tourisme"], "Logo de soleil levant, pour voyages, énergie solaire et restauration."),
    L("Logo Feuille — Forêt", logoFeuille, "forest", ["nature", "bien-être"], "Logo de feuille, pour produits naturels, agriculture et bien-être."),
    L("Logo Maison — Océan", logoMaison, "ocean", ["bâtiment", "immobilier"], "Logo de maison, pour construction, immobilier et artisans du bâtiment."),
    L("Logo Café — Sable", logoCafe, "sand", ["café", "restaurant"], "Logo de tasse fumante, pour cafés, pâtisseries et restaurants."),
    L("Logo Atelier — Encre", logoAtelier, "ink", ["monogramme", "atelier"], "Logo en monogramme dans un anneau, pour ateliers, studios et consultants."),
    L("Logo Écusson — Lilas", logoEcusson, "lilac", ["écusson", "club"], "Logo en écusson avec étoile, pour clubs, écoles et associations."),
    BG("Fond Dunes — Sable", bgDunes, "sand", ["dunes", "désert"], "Fond 1920×1080 en dunes superposées et grand soleil. Quatre calques à déplacer ou recolorer."),
    BG("Fond Vagues — Océan", bgVagues, "ocean", ["vagues", "mer"], "Fond 1920×1080 en vagues superposées, pour sites de voyage, mer et bien-être."),
    BG("Fond Collines — Forêt", bgCollines, "forest", ["collines", "campagne"], "Fond 1920×1080 en collines vertes et soleil, pour agriculture et nature."),
    BG("Fond Montagnes — Indigo", bgMontagnes, "indigo", ["montagnes", "nuit"], "Fond 1920×1080 en montagnes sous un ciel étoilé, pour présentations et pages d’accueil."),
    BG("Fond Grille — Rose", bgGrille, "rose", ["grille", "rétro"], "Fond 1920×1080 à soleil et grille en perspective, pour univers numériques et musique."),
    BG("Fond Formes douces — Sunset", bgBlobs, "sunset", ["formes", "doux"], "Fond 1920×1080 à grandes formes rondes superposées, pour fonds de site et de présentation.")
  ]
};
