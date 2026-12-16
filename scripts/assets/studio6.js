"use strict";
const { rect, circle, paragraph, measure, rng } = require("./lib");
const { grad, ring, star, sparkle, rays } = require("./kit");
const { C, hl, arcs, halftone, brandMark, SY, SE, BE, DM, BR } = require("./studio").helpers;

const fit = (strs, o, maxW, size) => {
  let z = size;
  while (z > 20 && Math.max(...strs.map((t) => measure(t, { ...o, size: z }))) > maxW) z -= 2;
  return z;
};
const PRINT = "Print & papeterie";
const P = (t, cat, fn, a, tags, d) => [t, cat, fn, a, tags, d];
const W = 1240, H = 1754;

const confetti = (seed, cols, x0, y0, x1, y1, n) => {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), c = cols[Math.floor(r() * cols.length)], a = Math.floor(r() * 180), k = r();
    if (k < 0.4) s += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(14 + r() * 14).toFixed(0)}" height="${(7 + r() * 8).toFixed(0)}" rx="2" fill="${c}" transform="rotate(${a} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    else if (k < 0.75) s += circle(x, y, 6 + r() * 8, c);
    else s += star(x, y, 14 + r() * 8, 6, 4, c, (a * Math.PI) / 180);
  }
  return s;
};

function anniversaire({ c, kicker, num, unit, name, date, time, place, extra, rsvp }) {
  const p = C[c];
  const sz = num.length > 2 ? 560 : 760;
  return {
    w: W, h: H, defs: grad("an", p.bg, p.soft, 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#an)") },
      { name: "Confettis", svg: confetti(7, [p.a, p.b, p.ink, p.mute], 40, 190, W - 40, 700, 60) },
      { name: "Ballon", svg: circle(1020, 470, 150, p.b, 'opacity=".9"') + `<path d="M1020 620 C1000 700 1060 760 1020 840" fill="none" stroke="${p.ink}" stroke-width="3" opacity=".6"/>` + circle(980, 420, 36, "#FFFFFF", 'opacity=".25"') },
      { name: "Invitation (modifiable)", svg: DM(kicker, { x: W / 2, y: 140, size: 30, weight: 700, fill: p.a, anchor: "middle", ls: 10 }) },
      { name: "Âge (modifiable)", svg: BE(num, { x: W / 2 - 60, y: 840, size: sz, fill: p.ink, anchor: "middle" }) + SE(unit, { x: W / 2 + (num.length > 2 ? 360 : 330), y: 840, size: 150, fill: p.a, anchor: "middle" }) },
      { name: "Nom (modifiable)", svg: SE(name, { x: W / 2, y: 1000, size: fit([name], { fam: "serif" }, 960, 120), fill: p.a, anchor: "middle" }) + DM(extra, { x: W / 2, y: 1070, size: 34, weight: 500, fill: p.mute, anchor: "middle" }) },
      { name: "Date et lieu (modifiable)", svg: hl(120, 1260, W - 240, p.ink, 2, 0.25) + BE(date, { x: 120, y: 1420, size: 150, fill: p.ink }) + DM(time, { x: 120, y: 1480, size: 34, weight: 700, fill: p.a }) + DM(place[0], { x: W - 120, y: 1370, size: 40, weight: 800, fill: p.ink, anchor: "end" }) + DM(place[1], { x: W - 120, y: 1418, size: 32, weight: 400, fill: p.mute, anchor: "end" }) + DM(place[2], { x: W - 120, y: 1462, size: 32, weight: 400, fill: p.mute, anchor: "end" }) },
      { name: "Réponse (modifiable)", svg: rect(120, 1560, W - 240, 90, p.a, 45) + DM(rsvp, { x: W / 2, y: 1618, size: 34, weight: 800, fill: p.bg, anchor: "middle" }) }
    ]
  };
}

function bapteme({ c, kicker, title, name, date, time, place, line, rsvp }) {
  const t = c === "ciel" ? { bg: "#E8F1FA", ink: "#1E3A5F", a: "#6FA3D8", soft: "#CFE2F4", mute: "#5C7896", warm: "#F3D9A4" } : { bg: "#FBEDEA", ink: "#5A2E3A", a: "#E58FA2", soft: "#F6D5D3", mute: "#936674", warm: "#F3D9A4" };
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, t.bg) },
      { name: "Cadre", svg: rect(70, 70, W - 140, H - 140, "none", 40, `stroke="${t.a}" stroke-width="2"`) },
      { name: "Nuages", svg: circle(250, 540, 120, "#FFFFFF", 'opacity=".9"') + circle(360, 500, 150, "#FFFFFF", 'opacity=".9"') + circle(480, 550, 110, "#FFFFFF", 'opacity=".9"') + circle(900, 380, 90, "#FFFFFF", 'opacity=".9"') + circle(990, 350, 120, "#FFFFFF", 'opacity=".9"') + circle(1090, 395, 80, "#FFFFFF", 'opacity=".9"') },
      { name: "Croissant et étoiles", svg: circle(620, 330, 200, t.warm) + circle(700, 290, 190, t.bg) + star(500, 230, 26, 11, 4, t.warm) + star(780, 470, 20, 8, 4, t.warm) + star(430, 400, 16, 6, 4, t.a) + sparkle(820, 200, 28, t.a) },
      { name: "Titre (modifiable)", svg: DM(kicker, { x: W / 2, y: 720, size: 28, weight: 700, fill: t.mute, anchor: "middle", ls: 10 }) + SE(title, { x: W / 2, y: 860, size: 150, fill: t.ink, anchor: "middle" }) + SE(name, { x: W / 2, y: 1000, size: fit([name], { fam: "serif" }, 860, 130), fill: t.a, anchor: "middle" }) },
      { name: "Message (modifiable)", svg: paragraph(line, { x: W / 2, y: 1090, maxW: 700, size: 32, lh: 1.5, fam: "sans", weight: 400, fill: t.mute, anchor: "middle" }).svg },
      { name: "Date et lieu (modifiable)", svg: hl(W / 2 - 60, 1250, 120, t.a, 3) + DM(date, { x: W / 2, y: 1330, size: 44, weight: 800, fill: t.ink, anchor: "middle", ls: 6 }) + DM(time, { x: W / 2, y: 1380, size: 32, weight: 500, fill: t.mute, anchor: "middle" }) + DM(place[0], { x: W / 2, y: 1446, size: 36, weight: 700, fill: t.ink, anchor: "middle" }) + DM(place[1], { x: W / 2, y: 1492, size: 30, weight: 400, fill: t.mute, anchor: "middle" }) },
      { name: "Réponse (modifiable)", svg: DM(rsvp, { x: W / 2, y: 1600, size: 28, weight: 600, fill: t.a, anchor: "middle" }) }
    ]
  };
}

function ceremonie({ c, kicker, lines, sub, date, time, place, prog, rsvp }) {
  const p = C[c];
  const sz = fit(lines, { fam: "serif" }, 840, 150);
  return {
    w: W, h: H, defs: grad("ce", p.bg, p.soft, 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#ce)") },
      { name: "Rayons", svg: rays(W / 2, 0, 1700, 40, p.a, 0.06) + arcs(W / 2, 0, 200, 90, 9, p.a, 2, 0.3) },
      { name: "Cadre", svg: rect(70, 70, W - 140, H - 140, "none", 0, `stroke="${p.a}" stroke-width="2"`) + rect(94, 94, W - 188, H - 188, "none", 0, `stroke="${p.a}" stroke-width="1" opacity=".5"`) },
      { name: "Emblème", svg: star(W / 2, 290, 90, 38, 8, p.a) + circle(W / 2, 290, 34, p.bg) },
      { name: "Titre (modifiable)", svg: DM(kicker, { x: W / 2, y: 560, size: 28, weight: 700, fill: p.a, anchor: "middle", ls: 12 }) + lines.map((l, i) => SE(l, { x: W / 2, y: 730 + i * sz * 0.98, size: sz, fill: p.ink, anchor: "middle" })).join("") + DM(sub, { x: W / 2, y: 730 + lines.length * sz * 0.98 + 20, size: 34, weight: 400, fill: p.mute, anchor: "middle" }) },
      { name: "Date et lieu (modifiable)", svg: hl(W / 2 - 60, 1180, 120, p.a, 3) + DM(date, { x: W / 2, y: 1260, size: 44, weight: 800, fill: p.a, anchor: "middle", ls: 6 }) + DM(time, { x: W / 2, y: 1310, size: 32, weight: 500, fill: p.mute, anchor: "middle" }) + DM(place[0], { x: W / 2, y: 1376, size: 38, weight: 700, fill: p.ink, anchor: "middle" }) + DM(place[1], { x: W / 2, y: 1422, size: 30, weight: 400, fill: p.mute, anchor: "middle" }) },
      { name: "Programme (modifiable)", svg: prog.map((l, i) => DM(l, { x: W / 2, y: 1500 + i * 40, size: 28, weight: 500, fill: p.ink, anchor: "middle" })).join("") },
      { name: "Réponse (modifiable)", svg: DM(rsvp, { x: W / 2, y: 1640, size: 26, weight: 600, fill: p.a, anchor: "middle", ls: 2 }) }
    ]
  };
}

/* ---------- CV ---------- */
const silh = (cx, cy, s, c) => `<g transform="translate(${cx} ${cy}) scale(${s})"><circle cx="0" cy="-34" r="30" fill="${c}"/><path d="M-64 60 C-64 14 -34 0 0 0 C34 0 64 14 64 60Z" fill="${c}"/></g>`;

function cvTimeline({ c, name, job, bio, contact, skills, jobs, edu }) {
  const p = c === "ocre" ? { side: "#F3E9D8", a: "#C4622D", ink: "#1D1B19", mute: "#6D655B" } : { side: "#E6EEF2", a: "#0F6E8C", ink: "#14202A", mute: "#5C6B75" };
  const jy = (i) => 760 + i * 250;
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "#FFFFFF") },
      { name: "Colonne latérale", svg: rect(0, 0, 440, H, p.side) },
      { name: "Portrait (à remplacer)", svg: circle(220, 240, 140, p.a, 'opacity=".18"') + circle(220, 240, 120, "#FFFFFF") + silh(220, 270, 1.3, p.a) },
      { name: "Contact (modifiable)", svg: BR("Contact", { x: 60, y: 520, size: 30, weight: 800, fill: p.ink }) + hl(60, 538, 50, p.a, 4) + contact.map((l, i) => DM(l, { x: 60, y: 590 + i * 44, size: 23, weight: 500, fill: p.mute })).join("") },
      { name: "Compétences (modifiable)", svg: BR("Compétences", { x: 60, y: 840, size: 30, weight: 800, fill: p.ink }) + hl(60, 858, 50, p.a, 4) + skills.map((s, i) => rect(60, 890 + i * 66, 320, 44, "#FFFFFF", 22) + DM(s, { x: 84, y: 920 + i * 66, size: 22, weight: 600, fill: p.ink })).join("") },
      { name: "Formation (modifiable)", svg: BR("Formation", { x: 60, y: 1380, size: 30, weight: 800, fill: p.ink }) + hl(60, 1398, 50, p.a, 4) + edu.map(([d, s, y], i) => DM(d, { x: 60, y: 1450 + i * 120, size: 24, weight: 700, fill: p.ink }) + DM(s, { x: 60, y: 1486 + i * 120, size: 22, weight: 400, fill: p.mute }) + DM(y, { x: 60, y: 1518 + i * 120, size: 22, weight: 600, fill: p.a })).join("") },
      { name: "Nom et titre (modifiable)", svg: BR(name.split(" ")[0], { x: 520, y: 170, size: 100, weight: 800, fill: p.ink }) + BR(name.split(" ")[1], { x: 520, y: 270, size: 100, weight: 800, fill: p.a }) + DM(job, { x: 522, y: 340, size: 28, weight: 700, fill: p.mute, ls: 6 }) },
      { name: "Profil (modifiable)", svg: paragraph(bio, { x: 520, y: 440, maxW: 640, size: 27, lh: 1.55, fam: "sans", weight: 400, fill: p.mute }).svg },
      { name: "Titre Expériences", svg: BR("Expériences", { x: 520, y: 690, size: 40, weight: 800, fill: p.ink }) },
      { name: "Ligne du temps", svg: rect(530, 740, 4, 960, p.a, 2, 'opacity=".35"') + jobs.map((_, i) => circle(532, jy(i) + 14, 14, p.a) + circle(532, jy(i) + 14, 6, "#FFFFFF")).join("") },
      { name: "Expériences (modifiable)", svg: jobs.map(([role, org, when, desc], i) => BR(role, { x: 580, y: jy(i) + 22, size: 32, weight: 800, fill: p.ink }) + DM(`${org}  ·  ${when}`, { x: 580, y: jy(i) + 66, size: 24, weight: 700, fill: p.a }) + paragraph(desc, { x: 580, y: jy(i) + 112, maxW: 580, size: 25, lh: 1.45, fam: "sans", weight: 400, fill: p.mute }).svg).join("") }
    ]
  };
}

function cvBandeau({ c, name, job, contact, bio, jobs, skills, langs, edu }) {
  const p = c === "cobalt" ? { band: "#1F3BFF", a: "#1F3BFF", on: "#FFFFFF", soft: "#E9EDFF" } : { band: "#2B1A3F", a: "#7A3FD1", on: "#FFFFFF", soft: "#F0E9FA" };
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "#FFFFFF") },
      { name: "Bandeau", svg: rect(0, 0, W, 380, p.band) + circle(1100, 60, 220, "#FFFFFF", 'opacity=".08"') + circle(1180, 300, 120, "#FFFFFF", 'opacity=".08"') },
      { name: "Nom et titre (modifiable)", svg: SY(name, { x: 90, y: 180, size: fit([name], { fam: "syne", weight: 800 }, 1000, 84), weight: 800, fill: p.on }) + DM(job, { x: 92, y: 250, size: 30, weight: 600, fill: p.on, ls: 6 }) },
      { name: "Contact (modifiable)", svg: contact.map((l, i) => DM(l, { x: 92 + i * 290, y: 330, size: 22, weight: 500, fill: p.on })).join("") },
      { name: "Profil (modifiable)", svg: BR("Profil", { x: 90, y: 480, size: 34, weight: 800, fill: "#14181F" }) + hl(90, 498, 60, p.a, 5) + paragraph(bio, { x: 90, y: 550, maxW: 640, size: 26, lh: 1.55, fam: "sans", weight: 400, fill: "#454A52" }).svg },
      { name: "Expériences (modifiable)", svg: BR("Expériences", { x: 90, y: 780, size: 34, weight: 800, fill: "#14181F" }) + hl(90, 798, 60, p.a, 5) + jobs.map(([role, org, when, desc], i) => { const y = 860 + i * 270; return BR(role, { x: 90, y, size: 30, weight: 800, fill: "#14181F" }) + DM(`${org}  ·  ${when}`, { x: 90, y: y + 40, size: 23, weight: 700, fill: p.a }) + paragraph(desc, { x: 90, y: y + 86, maxW: 640, size: 24, lh: 1.5, fam: "sans", weight: 400, fill: "#454A52" }).svg; }).join("") },
      { name: "Colonne droite", svg: rect(820, 440, 330, 1240, p.soft, 20) },
      { name: "Compétences (modifiable)", svg: BR("Compétences", { x: 850, y: 510, size: 28, weight: 800, fill: "#14181F" }) + skills.map(([s, v], i) => DM(s, { x: 850, y: 570 + i * 64, size: 22, weight: 600, fill: "#14181F" }) + rect(850, 586 + i * 64, 270, 8, "#FFFFFF", 4) + rect(850, 586 + i * 64, 270 * v, 8, p.a, 4)).join("") },
      { name: "Langues (modifiable)", svg: BR("Langues", { x: 850, y: 920, size: 28, weight: 800, fill: "#14181F" }) + langs.map((l, i) => DM(l, { x: 850, y: 976 + i * 42, size: 22, weight: 500, fill: "#454A52" })).join("") },
      { name: "Formation (modifiable)", svg: BR("Formation", { x: 850, y: 1160, size: 28, weight: 800, fill: "#14181F" }) + edu.map(([d, s, y], i) => DM(d, { x: 850, y: 1218 + i * 130, size: 22, weight: 700, fill: "#14181F" }) + DM(s, { x: 850, y: 1252 + i * 130, size: 20, weight: 400, fill: "#454A52" }) + DM(y, { x: 850, y: 1284 + i * 130, size: 20, weight: 700, fill: p.a })).join("") }
    ]
  };
}

function cvDebut({ name, job, contact, bio, edu, projects, skills, interests }) {
  const a = "#E0457B", ink = "#2A1230", mute = "#6E5A73", soft = "#FBEAF1";
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "#FFFFFF") },
      { name: "En-tête", svg: rect(0, 0, W, 330, soft) + circle(1060, 120, 260, a, 'opacity=".12"') + circle(1140, 260, 110, a, 'opacity=".2"') },
      { name: "Portrait (à remplacer)", svg: circle(190, 165, 100, a) + circle(190, 165, 88, "#FFFFFF") + silh(190, 190, 0.95, a) },
      { name: "Nom et titre (modifiable)", svg: BR(name, { x: 340, y: 150, size: 70, weight: 800, fill: ink }) + DM(job, { x: 342, y: 206, size: 28, weight: 700, fill: a, ls: 4 }) + contact.map((l, i) => DM(l, { x: 342 + (i % 2) * 420, y: 260 + Math.floor(i / 2) * 34, size: 22, weight: 500, fill: mute })).join("") },
      { name: "Profil (modifiable)", svg: BR("Profil", { x: 90, y: 440, size: 32, weight: 800, fill: ink }) + hl(90, 458, 60, a, 5) + paragraph(bio, { x: 90, y: 510, maxW: 1060, size: 26, lh: 1.55, fam: "sans", weight: 400, fill: mute }).svg },
      { name: "Formation (modifiable)", svg: BR("Formation", { x: 90, y: 700, size: 32, weight: 800, fill: ink }) + hl(90, 718, 60, a, 5) + edu.map(([d, s, y, n], i) => rect(90, 770 + i * 150, 6, 110, a, 3) + BR(d, { x: 120, y: 790 + i * 150, size: 28, weight: 800, fill: ink }) + DM(`${s}  ·  ${y}`, { x: 120, y: 832 + i * 150, size: 23, weight: 700, fill: a }) + DM(n, { x: 120, y: 872 + i * 150, size: 23, weight: 400, fill: mute })).join("") },
      { name: "Projets (modifiable)", svg: BR("Projets et stages", { x: 90, y: 1090, size: 32, weight: 800, fill: ink }) + hl(90, 1108, 60, a, 5) + projects.map(([t, d], i) => rect(90, 1160 + i * 150, W - 180, 124, soft, 16) + BR(t, { x: 120, y: 1204 + i * 150, size: 26, weight: 800, fill: ink }) + paragraph(d, { x: 120, y: 1244 + i * 150, maxW: 1000, size: 23, lh: 1.4, fam: "sans", weight: 400, fill: mute }).svg).join("") },
      { name: "Compétences (modifiable)", svg: BR("Compétences", { x: 90, y: 1550, size: 32, weight: 800, fill: ink }) + hl(90, 1568, 60, a, 5) + skills.map((s, i) => { const w = measure(s, { fam: "sans", weight: 600, size: 22 }) + 48; const x = 90 + (i % 4) * 280; return rect(x, 1600 + Math.floor(i / 4) * 56, Math.min(w, 260), 44, a, 22) + DM(s, { x: x + Math.min(w, 260) / 2, y: 1630 + Math.floor(i / 4) * 56, size: 22, weight: 600, fill: "#FFFFFF", anchor: "middle" }); }).join("") }
    ]
  };
}

module.exports = {
  list: [
    P("Affiche Anniversaire — Prune", PRINT, anniversaire, { c: "prune", kicker: "VOUS ÊTES INVITÉS", num: "30", unit: "ans", name: "Les 30 ans de Kemi", date: "08 AOÛT", time: "à partir de 19 h", place: ["Villa Tchoko", "Rue des Cocotiers", "Cotonou · Bénin"], extra: "Musique, buffet et surprises", rsvp: "Confirmez avant le 1er août · +229 01 00 00 00 00" }, ["anniversaire", "invitation", "fête", "affiche"], "Affiche d’anniversaire : grand chiffre, confettis, ballon, date, lieu et bouton de réponse."),
    P("Affiche Anniversaire — Cobalt", PRINT, anniversaire, { c: "cobalt", kicker: "JOYEUX ANNIVERSAIRE", num: "18", unit: "ans", name: "Soirée de Yanis", date: "21 MARS", time: "dès 20 h", place: ["Salle Étoile", "Quartier Haie Vive", "Cotonou · Bénin"], extra: "Dress code : bleu et blanc", rsvp: "Réponse avant le 10 mars · +229 01 00 00 00 00" }, ["anniversaire", "invitation", "soirée", "affiche"], "Affiche d’anniversaire cobalt, vive et festive, avec confettis et informations pratiques."),
    P("Affiche Baptême — Ciel", PRINT, bapteme, { c: "ciel", kicker: "AVEC JOIE, NOUS VOUS INVITONS AU", title: "Baptême", name: "de Noah", date: "DIMANCHE 14 MARS", time: "Messe à 10 h", place: ["Cathédrale Notre-Dame", "Cotonou · Bénin"], line: "Et au repas de fête qui suivra, en famille et entre amis.", rsvp: "Merci de répondre au +229 01 00 00 00 00" }, ["baptême", "invitation", "cérémonie", "naissance"], "Affiche de baptême bleu ciel : croissant, nuages, étoiles, date et lieu de la cérémonie."),
    P("Affiche Baptême — Rose", PRINT, bapteme, { c: "rose", kicker: "NOUS AVONS LA JOIE DE VOUS INVITER AU", title: "Baptême", name: "d’Élise", date: "SAMEDI 5 JUIN", time: "Cérémonie à 11 h", place: ["Église Saint-Michel", "Porto-Novo · Bénin"], line: "Un déjeuner suivra la cérémonie, chez les grands-parents.", rsvp: "Réponse souhaitée avant le 25 mai" }, ["baptême", "invitation", "cérémonie", "famille"], "Affiche de baptême rose poudré, douce et lisible, à personnaliser en quelques minutes."),
    P("Affiche Soirée de gala — Nuit et or", PRINT, ceremonie, { c: "nuit", kicker: "SOIRÉE DE GALA", lines: ["Nuit des", "Entrepreneurs"], sub: "7e édition · tenue de soirée exigée", date: "VENDREDI 27 NOVEMBRE", time: "Cocktail à 18 h 30 · Dîner à 20 h", place: ["Hôtel Marina", "Cotonou · Bénin"], prog: ["Remise des trophées", "Dîner de gala", "Concert live"], rsvp: "Réservation : gala@exemple.com · +229 01 00 00 00 00" }, ["gala", "cérémonie", "soirée", "invitation"], "Affiche de soirée de gala : rayons dorés, cadre double, titre en serif et programme."),
    P("Affiche Cérémonie de remise de diplômes — Forêt", PRINT, ceremonie, { c: "foret", kicker: "CÉRÉMONIE OFFICIELLE", lines: ["Remise des", "diplômes"], sub: "Promotion 2026 · Université Numérique", date: "SAMEDI 18 JUILLET", time: "Accueil à 9 h · Début à 10 h", place: ["Amphithéâtre principal", "Porto-Novo · Bénin"], prog: ["Discours de la direction", "Remise des diplômes", "Cocktail de clôture"], rsvp: "Invitation personnelle · présentation obligatoire" }, ["diplômes", "cérémonie", "école", "remise"], "Affiche de cérémonie de remise de diplômes aux tons forêt, sobre et solennelle."),
    P("CV Chronologie — Ocre", PRINT, cvTimeline, { c: "ocre", name: "Aïcha Soglo", job: "CHEFFE DE PROJET DIGITAL", bio: "Cheffe de projet avec 7 ans d’expérience dans la conduite de produits web et mobiles. J’aime transformer un besoin flou en une feuille de route claire et livrable.", contact: ["+229 01 00 00 00 00", "aicha@exemple.com", "Cotonou, Bénin", "linkedin.com/in/aicha"], skills: ["Gestion de projet", "Agile & Scrum", "Analyse de besoins", "Figma", "Suivi budgétaire"], jobs: [["Cheffe de projet digital", "Maison Aurea", "2022 – aujourd’hui", "Pilotage de la refonte du site e-commerce : +60 % de commandes en six mois."], ["Chargée de projet web", "Agence Kora", "2019 – 2022", "Coordination de 30 sites vitrines et boutiques pour des PME de la région."], ["Assistante de production", "Studio Soleil", "2017 – 2019", "Planification des livrables et relation client sur des campagnes digitales."]], edu: [["Master en management digital", "Université d’Abomey-Calavi", "2015 – 2017"], ["Licence en communication", "Université de Parakou", "2012 – 2015"]] }, ["cv", "curriculum", "chef de projet", "emploi"], "CV A4 avec colonne claire, ligne du temps et compétences en pastilles."),
    P("CV Chronologie — Océan", PRINT, cvTimeline, { c: "ocean", name: "Yanis Dossou", job: "COMPTABLE", bio: "Comptable rigoureux, spécialisé dans la clôture mensuelle et le contrôle de gestion. Je fiabilise les chiffres pour aider les dirigeants à décider.", contact: ["+229 01 00 00 00 00", "yanis@exemple.com", "Porto-Novo, Bénin", "linkedin.com/in/yanis"], skills: ["Comptabilité générale", "Contrôle de gestion", "Excel avancé", "Sage & Ciel", "Fiscalité"], jobs: [["Comptable senior", "Groupe Atlantique", "2021 – aujourd’hui", "Clôture mensuelle de trois filiales et reporting direct à la direction financière."], ["Comptable", "Cabinet Zinsou & Associés", "2018 – 2021", "Tenue comptable et déclarations fiscales pour 40 clients."], ["Assistant comptable", "SOBEMAP", "2016 – 2018", "Saisie, rapprochements bancaires et suivi des fournisseurs."]], edu: [["Master en comptabilité", "ENEAM Cotonou", "2014 – 2016"], ["Licence en gestion", "Université de Parakou", "2011 – 2014"]] }, ["cv", "curriculum", "comptable", "emploi"], "CV A4 aux tons océan, avec ligne du temps, idéal pour les métiers de la finance."),
    P("CV Bandeau — Cobalt", PRINT, cvBandeau, { c: "cobalt", name: "Kofi Mensah", job: "DÉVELOPPEUR FULL-STACK", contact: ["+229 01 00 00 00 00", "kofi@exemple.com", "Cotonou, Bénin"], bio: "Développeur full-stack, je conçois des applications web rapides et accessibles pour des PME d’Afrique de l’Ouest. Je privilégie le code simple, testé et facile à maintenir.", jobs: [["Développeur full-stack", "Yèmi Tech", "2023 – aujourd’hui", "Plateforme de paiement mobile utilisée par 40 000 clients, de l’API à l’interface."], ["Développeur web", "Agence Digitale", "2021 – 2023", "Sites e-commerce et outils internes pour 25 entreprises de la région."], ["Stagiaire développeur", "Ecobank Digital", "2020 – 2021", "Automatisation de rapports et création de tableaux de bord."]], skills: [["JavaScript & React", 0.92], ["Node.js & API", 0.88], ["Bases de données", 0.8], ["Design d’interface", 0.65]], langs: ["Français · natif", "Anglais · courant", "Fon · courant"], edu: [["Licence en informatique", "Université d’Abomey-Calavi", "2017 – 2020"], ["BAC série C", "Lycée Béhanzin", "2017"]] }, ["cv", "curriculum", "développeur", "emploi"], "CV A4 à bandeau cobalt : nom en grand, contact, profil, expériences et colonne de compétences."),
    P("CV Bandeau — Violet", PRINT, cvBandeau, { c: "violet", name: "Mariam Koné", job: "DESIGNER UX / UI", contact: ["+229 01 00 00 00 00", "mariam@exemple.com", "Cotonou, Bénin"], bio: "Designer UX / UI, j’imagine des parcours simples pour des produits financiers et éducatifs. Je travaille en équipe réduite, de la recherche utilisateur à la maquette finale.", jobs: [["Designer produit", "Banque Horizon", "2022 – aujourd’hui", "Refonte de l’application mobile : note passée de 3,2 à 4,6 sur les stores."], ["Designer UX / UI", "Studio Kora", "2020 – 2022", "Conception de 12 interfaces web et mobiles pour des clients variés."], ["Graphiste junior", "Imprimerie Moderne", "2018 – 2020", "Mise en page, identités visuelles et supports de communication."]], skills: [["Figma", 0.95], ["Recherche utilisateur", 0.85], ["Design system", 0.8], ["Prototypage", 0.9]], langs: ["Français · natif", "Anglais · courant", "Yoruba · notions"], edu: [["Master en design numérique", "Université de Lomé", "2016 – 2018"], ["Licence en arts visuels", "Université d’Abomey-Calavi", "2013 – 2016"]] }, ["cv", "curriculum", "designer", "ux"], "CV A4 à bandeau violet pour un profil créatif, avec barres de niveau et langues."),
    P("CV Premier emploi — Rose", PRINT, cvDebut, { name: "Esther Agbo", job: "JEUNE DIPLÔMÉE EN GESTION", contact: ["+229 01 00 00 00 00", "esther@exemple.com", "Cotonou, Bénin", "linkedin.com/in/esther"], bio: "Jeune diplômée en gestion, curieuse et organisée, je cherche un premier poste en assistanat administratif ou commercial. Je suis rapide à apprendre et à l’aise avec les outils numériques.", edu: [["Licence professionnelle en gestion", "ENEAM Cotonou", "2023 – 2026", "Mention bien · spécialité gestion commerciale"], ["BAC série G2", "Lycée Technique de Porto-Novo", "2023", "Mention assez bien"]], projects: [["Stage de fin d’études · Maison Aurea", "Suivi des commandes, relances clients et mise à jour du tableau de bord des ventes pendant trois mois."], ["Projet de classe · Foire des étudiants", "Organisation d’un stand collectif : budget, planning, communication et vente de 300 articles."]], skills: ["Excel", "Word", "Relation client", "Organisation", "Rédaction", "Canva", "Travail d’équipe", "Anglais"] }, ["cv", "premier emploi", "étudiant", "stage"], "CV A4 pour un premier emploi ou un stage : formation en avant, projets et compétences.")
  ]
};
