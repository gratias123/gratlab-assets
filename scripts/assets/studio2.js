"use strict";
const { rect, circle, paragraph, measure, rng, shadowDef } = require("./lib");
const { grad, ring, star, guilloche, rosette } = require("./kit");
const { C, grain, GRAIN_DEF, hl, arcs, dots, halftone, brandMark, SY, SE, BE, DM, GR, BR } = require("./studio").helpers;

const PW = 1240, PH = 1754;
const fit = (strs, o, maxW, size) => {
  let z = size;
  while (z > 20 && Math.max(...strs.map((t) => measure(t, { ...o, size: z }))) > maxW) z -= 2;
  return z;
};
const PRINT = "Print & papeterie";
const P = (t, cat, fn, a, tags, d) => [t, cat, fn, a, tags, d];

function affiche({ c, lines, date, place, acts, price }) {
  const p = C[c];
  const light = c === "papier";
  const sz = fit(lines, { fam: "bebas" }, 1040, 400);
  return {
    w: PW, h: PH, defs: GRAIN_DEF + grad("ag", p.bg, p.soft, 170),
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, light ? p.bg : "url(#ag)") + grain(PW, PH, light ? 0.14 : 0.22) },
      { name: "Soleil demi-teinte", svg: halftone(880, 340, 460, 30, p.a, light ? 0.95 : 0.8) + circle(880, 340, 210, p.a) },
      { name: "Bandeau", svg: rect(0, 0, PW, 96, light ? p.ink : p.a) },
      { name: "Bandeau texte (modifiable)", svg: DM("FESTIVAL INTERNATIONAL  ·  5e ÉDITION", { x: 100, y: 60, size: 30, weight: 700, fill: light ? p.bg : p.bg, ls: 6 }) + DM("COTONOU", { x: PW - 100, y: 60, size: 30, weight: 700, fill: p.bg, anchor: "end", ls: 6 }) },
      { name: "Titre (modifiable)", svg: lines.map((l, i) => BE(l, { x: 90, y: 880 + i * sz * 0.88, size: sz, fill: light && i === 1 ? p.a : p.ink })).join("") },
      { name: "Date et lieu (modifiable)", svg: hl(100, 1318, PW - 200, light ? p.ink : p.ink, 3, 0.9) + BE(date, { x: 100, y: 1432, size: 120, fill: p.a }) + DM(place[0], { x: PW - 100, y: 1380, size: 38, weight: 700, fill: p.ink, anchor: "end" }) + DM(place[1], { x: PW - 100, y: 1428, size: 32, weight: 400, fill: p.mute, anchor: "end" }) },
      { name: "Programme (modifiable)", svg: acts.map((a, i) => DM(a, { x: 100 + (i % 3) * 356, y: 1508 + Math.floor(i / 3) * 56, size: 34, weight: 700, fill: p.ink })).join("") },
      { name: "Billetterie (modifiable)", svg: rect(100, 1620, PW - 200, 76, p.a, 38) + DM(price, { x: PW / 2, y: 1670, size: 32, weight: 700, fill: p.bg, anchor: "middle" }) }
    ]
  };
}

function soldes({ c, big, sub, chips, until }) {
  const p = C[c];
  const light = c === "papier";
  return {
    w: PW, h: PH, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, light ? p.bg : p.bg) + grain(PW, PH, light ? 0.14 : 0.2) },
      { name: "Bande diagonale", svg: `<polygon points="0,1330 ${PW},1050 ${PW},1380 0,1660" fill="${p.a}"/>` },
      { name: "Formes", svg: circle(1040, 330, 210, p.soft) + circle(1040, 330, 120, light ? p.a : p.a) + arcs(150, 1640, 120, 40, 5, p.ink, 2, 0.25) },
      { name: "Marque", svg: brandMark(100, 96, p.a, p.b, 50) + DM("maison aurea", { x: 190, y: 134, size: 38, weight: 700, fill: p.ink }) },
      { name: "Accroche (modifiable)", svg: SY("GRANDES", { x: 96, y: 360, size: 86, weight: 800, fill: p.ink }) + SY("SOLDES", { x: 96, y: 450, size: 86, weight: 800, fill: p.ink }) },
      { name: "Pourcentage (modifiable)", svg: BE(big, { x: 80, y: 990, size: 600, fill: light ? p.a : p.ink }) },
      { name: "Sous-titre (modifiable)", svg: DM(sub, { x: 100, y: 1085, size: 42, weight: 500, fill: light ? p.ink : p.ink }) },
      { name: "Catégories (modifiable)", svg: chips.map((t, i) => { const w = measure(t, { fam: "sans", weight: 700, size: 32 }) + 64; return { t, w }; }).reduce((acc, it) => { acc.svg += rect(acc.x, 1560, it.w, 72, light ? p.ink : p.ink, 36) + DM(it.t, { x: acc.x + it.w / 2, y: 1606, size: 32, weight: 700, fill: p.bg, anchor: "middle" }); acc.x += it.w + 20; return acc; }, { x: 100, svg: "" }).svg },
      { name: "Date limite (modifiable)", svg: DM(until, { x: 100, y: 1712, size: 30, weight: 500, fill: p.ink, opacity: 0.8 }) }
    ]
  };
}

function cartes({ c, name, job, tel, mail, web, city }) {
  const p = C[c];
  const light = c === "papier";
  const W = 1620, H = 1260;
  const cw = 1050, ch = 600;
  const vx = 480, vy = 80, rx = 90, ry = 560;
  return {
    w: W, h: H, defs: shadowDef("cs", 30, 30, 0.32),
    layers: [
      { name: "Fond de table", svg: rect(0, 0, W, H, light ? "#D9D5CC" : "#C9CED8") },
      { name: "Carte verso", svg: `<g filter="url(#cs)">${rect(vx, vy, cw, ch, "#FBFAF7", 18)}</g>` },
      { name: "Verso décor", svg: rect(vx, vy, 28, ch, p.a, 0) + circle(vx + 840, vy + 380, 170, p.soft, 'opacity=".12"') },
      { name: "Verso coordonnées (modifiable)", svg: BR(name, { x: vx + 80, y: vy + 140, size: 54, weight: 800, fill: p.ink === "#14181F" ? p.ink : p.bg }) + DM(job, { x: vx + 82, y: vy + 190, size: 28, weight: 500, fill: "#6C6F76" }) + hl(vx + 82, vy + 224, 80, p.a, 4) + DM(tel, { x: vx + 82, y: vy + 290, size: 28, weight: 500, fill: "#222" }) + DM(mail, { x: vx + 82, y: vy + 338, size: 28, weight: 500, fill: "#222" }) + DM(web, { x: vx + 82, y: vy + 386, size: 28, weight: 500, fill: "#222" }) + DM(city, { x: vx + 82, y: vy + 434, size: 28, weight: 500, fill: "#222" }) },
      { name: "Carte recto", svg: `<g filter="url(#cs)">${rect(rx, ry, cw, ch, p.bg, 18)}</g>` },
      { name: "Recto décor", svg: arcs(rx + 880, ry + 300, 90, 44, 6, p.a, 2, 0.35) + circle(rx + 880, ry + 300, 70, p.a) },
      { name: "Recto marque (modifiable)", svg: brandMark(rx + 80, ry + 70, p.a, p.b, 56) + BR("atelier nova", { x: rx + 170, y: ry + 112, size: 40, weight: 800, fill: p.ink }) + DM("Studio de design & branding", { x: rx + 82, y: ry + 520, size: 28, weight: 500, fill: p.mute }) }
    ]
  };
}

function menu({ c, name, tagline, sections }) {
  const p = C[c];
  const light = c === "papier";
  const col = (sec, x, y0) => {
    let y = y0, s = BR(sec.t, { x, y, size: 50, weight: 800, fill: p.a }) + hl(x, y + 22, 90, p.a, 3);
    y += 90;
    for (const [d, price, sub] of sec.items) {
      const z = fit([d], { fam: "brico", weight: 700 }, 380, 34); s += BR(d, { x, y, size: z, weight: 700, fill: p.ink }) + DM(price, { x: x + 500, y, size: 32, weight: 700, fill: p.a, anchor: "end" }) + DM(sub, { x, y: y + 40, size: 26, weight: 400, fill: p.mute });
      y += 112;
    }
    return { s, y };
  };
  const left = [], right = [];
  let yl = 640, yr = 640;
  sections.forEach((sec, i) => { const r = col(sec, i % 2 ? 640 : 100, i % 2 ? yr : yl); if (i % 2) { right.push(r.s); yr = r.y + 40; } else { left.push(r.s); yl = r.y + 40; } });
  return {
    w: PW, h: PH, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, p.bg) + grain(PW, PH, light ? 0.14 : 0.2) },
      { name: "Cadre", svg: `<rect x="50" y="50" width="${PW - 100}" height="${PH - 100}" fill="none" stroke="${p.ink}" stroke-width="2" opacity=".4"/><rect x="66" y="66" width="${PW - 132}" height="${PH - 132}" fill="none" stroke="${p.a}" stroke-width="2"/>` },
      { name: "Décor", svg: circle(PW / 2, 200, 70, p.a) + hl(100, 200, PW / 2 - 150, p.ink, 2, 0.5) + hl(PW / 2 + 80, 200, PW / 2 - 180, p.ink, 2, 0.5) },
      { name: "Enseigne (modifiable)", svg: SE(name, { x: PW / 2, y: 440, size: 150, fill: p.ink, anchor: "middle" }) + DM(tagline, { x: PW / 2, y: 520, size: 32, weight: 500, fill: p.mute, anchor: "middle", ls: 5 }) },
      { name: "Colonne gauche (modifiable)", svg: left.join("") },
      { name: "Colonne droite (modifiable)", svg: right.join("") },
      { name: "Pied de page (modifiable)", svg: hl(100, 1600, PW - 200, p.ink, 2, 0.4) + DM("Ouvert tous les jours · 11h – 23h  ·  Cotonou, Haie Vive  ·  +229 01 00 00 00 00", { x: PW / 2, y: 1654, size: 28, weight: 500, fill: p.ink, anchor: "middle" }) }
    ]
  };
}

function cv({ c, name, job, bio, skills, jobs }) {
  const p = C[c];
  const SB = 410;
  return {
    w: PW, h: PH, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, "#FBFAF7") },
      { name: "Colonne latérale", svg: rect(0, 0, SB, PH, p.bg) + grain(SB, PH, 0.18) },
      { name: "Portrait (à remplacer)", svg: circle(SB / 2, 250, 130, p.soft) + circle(SB / 2, 250, 112, p.a, 'opacity=".9"') + BR(name.split(" ").map((s) => s[0]).join(""), { x: SB / 2, y: 282, size: 100, weight: 800, fill: p.bg, anchor: "middle" }) },
      { name: "Contact (modifiable)", svg: SY("Contact", { x: 50, y: 520, size: 30, weight: 800, fill: p.a }) + ["+229 01 00 00 00 00", "nom@exemple.com", "Cotonou, Bénin", "linkedin.com/in/nom"].map((t, i) => DM(t, { x: 50, y: 580 + i * 52, size: 26, weight: 500, fill: p.ink })).join("") },
      { name: "Compétences (modifiable)", svg: SY("Compétences", { x: 50, y: 860, size: 26, weight: 800, fill: p.a }) + skills.map(([t, v], i) => DM(t, { x: 50, y: 922 + i * 78, size: 26, weight: 600, fill: p.ink }) + rect(50, 940 + i * 78, SB - 100, 8, p.soft, 4) + rect(50, 940 + i * 78, (SB - 100) * v, 8, p.a, 4)).join("") },
      { name: "Langues (modifiable)", svg: SY("Langues", { x: 50, y: 1400, size: 30, weight: 800, fill: p.a }) + DM("Français · natif", { x: 50, y: 1456, size: 26, weight: 500, fill: p.ink }) + DM("Anglais · courant", { x: 50, y: 1500, size: 26, weight: 500, fill: p.ink }) + DM("Fon · courant", { x: 50, y: 1544, size: 26, weight: 500, fill: p.ink }) },
      { name: "Nom et titre (modifiable)", svg: SY(name.split(" ")[0], { x: 480, y: 170, size: 96, weight: 800, fill: "#14181F" }) + SY(name.split(" ")[1], { x: 480, y: 270, size: 96, weight: 800, fill: p.a === "#D9F36B" ? p.bg : p.a }) + DM(job, { x: 484, y: 330, size: 34, weight: 500, fill: "#6C6F76", ls: 3 }) },
      { name: "Profil (modifiable)", svg: hl(480, 372, 90, p.a, 5) + paragraph(bio, { x: 480, y: 440, maxW: 700, size: 28, lh: 1.5, fam: "sans", weight: 400, fill: "#333" }).svg },
      { name: "Expériences (modifiable)", svg: SY("Expériences", { x: 480, y: 660, size: 38, weight: 800, fill: "#14181F" }) + jobs.map(([role, org, when, desc], i) => { const y = 730 + i * 250; return rect(480, y - 8, 6, 190, p.a, 3) + BR(role, { x: 516, y, size: 34, weight: 800, fill: "#14181F" }) + DM(`${org}  ·  ${when}`, { x: 516, y: y + 44, size: 26, weight: 600, fill: p.a === "#D9F36B" ? p.bg : p.a }) + paragraph(desc, { x: 516, y: y + 96, maxW: 660, size: 26, lh: 1.45, fam: "sans", weight: 400, fill: "#444" }).svg; }).join("") },
      { name: "Formation (modifiable)", svg: SY("Formation", { x: 480, y: 1500, size: 38, weight: 800, fill: "#14181F" }) + BR("Licence en design numérique", { x: 480, y: 1560, size: 30, weight: 700, fill: "#14181F" }) + DM("Université d’Abomey-Calavi · 2019 – 2022", { x: 480, y: 1604, size: 26, weight: 500, fill: "#6C6F76" }) }
    ]
  };
}

function facture({ c }) {
  const p = C[c];
  const rows = [["Identité visuelle complète", "1", "180 000", "180 000"], ["Charte graphique (PDF)", "1", "75 000", "75 000"], ["Cartes de visite (x200)", "2", "18 000", "36 000"], ["Affiche A3 – impression", "3", "12 000", "36 000"], ["Retouches supplémentaires", "5", "4 000", "20 000"]];
  return {
    w: PW, h: PH, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, "#FFFFFF") },
      { name: "Bandeau", svg: rect(0, 0, PW, 260, p.bg) + grain(PW, 260, 0.2) + circle(1090, 130, 80, p.a) + circle(1010, 130, 80, p.b, 'opacity=".85"') },
      { name: "En-tête (modifiable)", svg: SY("FACTURE", { x: 100, y: 150, size: 84, weight: 800, fill: p.ink }) + DM("N° 2027-014  ·  Émise le 05/03/2027  ·  Échéance 04/04/2027", { x: 102, y: 205, size: 28, weight: 500, fill: p.mute }) },
      { name: "Émetteur et client (modifiable)", svg: DM("ÉMETTEUR", { x: 100, y: 350, size: 24, weight: 700, fill: "#8A8F98", ls: 5 }) + BR("Atelier Nova", { x: 100, y: 400, size: 38, weight: 800, fill: "#14181F" }) + DM("Rue des Artisans, Porto-Novo", { x: 100, y: 446, size: 28, weight: 400, fill: "#333" }) + DM("contact@ateliernova.com", { x: 100, y: 486, size: 28, weight: 400, fill: "#333" }) + DM("FACTURÉ À", { x: 700, y: 350, size: 24, weight: 700, fill: "#8A8F98", ls: 5 }) + BR("Boutique Aurea SARL", { x: 700, y: 400, size: 38, weight: 800, fill: "#14181F" }) + DM("12 avenue de la Marina, Cotonou", { x: 700, y: 446, size: 28, weight: 400, fill: "#333" }) + DM("compta@aurea.bj", { x: 700, y: 486, size: 28, weight: 400, fill: "#333" }) },
      { name: "En-tête du tableau", svg: rect(100, 590, PW - 200, 70, p.bg, 8) + DM("Désignation", { x: 130, y: 634, size: 26, weight: 700, fill: p.ink }) + DM("Qté", { x: 720, y: 634, size: 26, weight: 700, fill: p.ink, anchor: "end" }) + DM("Prix unitaire", { x: 920, y: 634, size: 26, weight: 700, fill: p.ink, anchor: "end" }) + DM("Total", { x: 1110, y: 634, size: 26, weight: 700, fill: p.ink, anchor: "end" }) },
      { name: "Lignes (modifiable)", svg: rows.map((r, i) => (i % 2 ? rect(100, 690 + i * 84, PW - 200, 84, "#F4F3EF") : "") + DM(r[0], { x: 130, y: 742 + i * 84, size: 28, weight: 500, fill: "#14181F" }) + DM(r[1], { x: 720, y: 742 + i * 84, size: 28, weight: 500, fill: "#14181F", anchor: "end" }) + DM(r[2], { x: 920, y: 742 + i * 84, size: 28, weight: 500, fill: "#14181F", anchor: "end" }) + DM(r[3], { x: 1110, y: 742 + i * 84, size: 28, weight: 700, fill: "#14181F", anchor: "end" })).join("") },
      { name: "Total", svg: rect(700, 1150, 440, 190, p.bg, 16) + DM("Sous-total", { x: 730, y: 1204, size: 26, weight: 500, fill: p.mute }) + DM("347 000", { x: 1110, y: 1204, size: 26, weight: 600, fill: p.ink, anchor: "end" }) + DM("Total à payer", { x: 730, y: 1262, size: 26, weight: 700, fill: p.ink }) + BR("347 000 FCFA", { x: 730, y: 1318, size: 46, weight: 800, fill: p.a }) },
      { name: "Paiement (modifiable)", svg: DM("MODALITÉS DE PAIEMENT", { x: 100, y: 1190, size: 24, weight: 700, fill: "#8A8F98", ls: 5 }) + DM("Virement ou Mobile Money", { x: 100, y: 1240, size: 28, weight: 500, fill: "#14181F" }) + DM("MTN MoMo : +229 01 00 00 00 00", { x: 100, y: 1286, size: 28, weight: 500, fill: "#333" }) + DM("IBAN : BJ00 0000 0000 0000 0000 0000", { x: 100, y: 1332, size: 28, weight: 500, fill: "#333" }) },
      { name: "Notes (modifiable)", svg: rect(100, 1410, PW - 200, 150, "#F4F3EF", 12) + DM("NOTES", { x: 130, y: 1460, size: 22, weight: 700, fill: "#8A8F98", ls: 5 }) + DM("Livraison des fichiers sources à réception du paiement complet.", { x: 130, y: 1506, size: 28, weight: 400, fill: "#333" }) },
      { name: "Pied de page (modifiable)", svg: hl(100, 1630, PW - 200, "#D6D3CB", 2) + DM("Merci pour votre confiance. Pénalité de retard : 3 % par mois.", { x: 100, y: 1690, size: 26, weight: 400, fill: "#6C6F76" }) }
    ]
  };
}

function certificat({ c, name, motif }) {
  const p = C[c];
  const W = 1754, H = 1240;
  const light = c === "papier";
  const fg = light ? p.ink : p.ink;
  return {
    w: W, h: H, defs: GRAIN_DEF,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) + grain(W, H, light ? 0.14 : 0.2) },
      { name: "Cadre guilloché", svg: `<rect x="60" y="60" width="${W - 120}" height="${H - 120}" fill="none" stroke="${p.a}" stroke-width="4"/>` + guilloche(W, H, 84, 12, p.a, { waves: 70, curves: 3, sw: 1.2, op: 0.7 }) + `<rect x="120" y="120" width="${W - 240}" height="${H - 240}" fill="none" stroke="${fg}" stroke-width="1.5" opacity=".45"/>` },
      { name: "Titre (modifiable)", svg: DM("ACADÉMIE NUMÉRIQUE DU BÉNIN", { x: W / 2, y: 260, size: 28, weight: 700, fill: p.a, anchor: "middle", ls: 10 }) + SE("Certificat de réussite", { x: W / 2, y: 400, size: 120, fill: fg, anchor: "middle" }) },
      { name: "Mention (modifiable)", svg: DM("Ce certificat est fièrement décerné à", { x: W / 2, y: 500, size: 34, weight: 400, fill: p.mute, anchor: "middle" }) },
      { name: "Nom (modifiable)", svg: SE(name, { x: W / 2, y: 660, size: 136, fill: p.a, anchor: "middle" }) + hl(W / 2 - 360, 700, 720, fg, 2, 0.5) },
      { name: "Motif (modifiable)", svg: DM(motif[0], { x: W / 2, y: 790, size: 34, weight: 500, fill: fg, anchor: "middle" }) + DM(motif[1], { x: W / 2, y: 840, size: 34, weight: 700, fill: fg, anchor: "middle" }) },
      { name: "Sceau", svg: rosette(W / 2, 1000, 74, 24, p.a) + circle(W / 2, 1000, 52, p.bg) + star(W / 2, 1000, 34, 14, 5, p.a) },
      { name: "Signatures (modifiable)", svg: hl(260, 1040, 360, fg, 2, 0.6) + DM("Directrice de la formation", { x: 440, y: 1090, size: 26, weight: 500, fill: p.mute, anchor: "middle" }) + hl(W - 620, 1040, 360, fg, 2, 0.6) + DM("Porto-Novo, le 28 novembre 2026", { x: W - 440, y: 1090, size: 26, weight: 500, fill: p.mute, anchor: "middle" }) }
    ]
  };
}

module.exports = {
  list: [
    P("Affiche Festival — Nuit", PRINT, affiche, { c: "nuit", lines: ["AFRO", "NIGHTS"], date: "18 – 20 DÉC.", place: ["Place de l’Amazone", "Cotonou · Bénin"], acts: ["Angélique K.", "Sagbo Beat", "Orchestre Zinsou", "DJ Mawuli", "Yèmi & The Roots", "Collectif Gbé"], price: "Billets dès 5 000 FCFA  ·  festival-afronights.bj" }, ["affiche", "festival", "concert", "musique"], "Affiche A4 de festival : titre géant, soleil en demi-teinte, date, lieu, programme et billetterie."),
    P("Affiche Festival — Prune", PRINT, affiche, { c: "prune", lines: ["SOUL", "SESSIONS"], date: "02 – 04 AVR.", place: ["Palais des Congrès", "Porto-Novo · Bénin"], acts: ["Nina Sow", "Kemi Trio", "Les Frères Dossou", "DJ Aïcha", "Bantu Jazz", "Choeur Espérance"], price: "Réservations : +229 01 00 00 00 00" }, ["affiche", "concert", "soirée", "musique"], "Affiche de concert aux tons prune, avec programme sur trois colonnes."),
    P("Affiche Festival — Papier", PRINT, affiche, { c: "papier", lines: ["ART", "MARKET"], date: "12 – 14 MARS", place: ["Fondation Zinsou", "Cotonou · Bénin"], acts: ["Peinture", "Sculpture", "Photographie", "Mode", "Artisanat", "Design"], price: "Entrée libre  ·  artmarket.bj" }, ["affiche", "exposition", "marché", "art"], "Affiche d’exposition ou de marché d’art, sur fond papier avec accent rouge."),
    P("Flyer Soldes — Papier", PRINT, soldes, { c: "papier", big: "-50%", sub: "sur toute la collection, en boutique et en ligne", chips: ["Mode", "Maison", "Beauté"], until: "Du 5 au 31 janvier  ·  maison-aurea.com" }, ["soldes", "promotion", "flyer", "boutique"], "Flyer A4 de soldes : pourcentage géant, bande diagonale, catégories et dates."),
    P("Flyer Soldes — Cobalt", PRINT, soldes, { c: "cobalt", big: "-30%", sub: "sur une sélection d’articles, jusqu’à épuisement", chips: ["Nouveautés", "Accessoires"], until: "Ce week-end seulement  ·  maison-aurea.com" }, ["soldes", "promotion", "flyer", "ventes flash"], "Flyer de vente flash au bleu cobalt, avec grand pourcentage et catégories."),
    P("Cartes de visite — Nuit", PRINT, cartes, { c: "nuit", name: "Awa Diallo", job: "Directrice artistique", tel: "+229 01 00 00 00 00", mail: "awa@ateliernova.com", web: "www.ateliernova.com", city: "Cotonou, Bénin" }, ["carte de visite", "branding", "papeterie", "recto verso"], "Carte de visite recto et verso présentée sur table, avec ombres et calques séparés."),
    P("Cartes de visite — Papier", PRINT, cartes, { c: "papier", name: "Marc Adjovi", job: "Architecte d’intérieur", tel: "+229 01 00 00 00 00", mail: "marc@koradesign.com", web: "www.koradesign.com", city: "Porto-Novo, Bénin" }, ["carte de visite", "branding", "papeterie", "sobre"], "Carte de visite claire recto et verso, avec accent rouge et ombres réalistes."),
    P("Menu de restaurant — Papier", PRINT, menu, { c: "papier", name: "Chez Ayaba", tagline: "CUISINE BÉNINOISE", sections: [{ t: "Entrées", items: [["Beignets de haricots", "1 500", "Sauce pimentée maison"], ["Salade d’avocat", "2 500", "Crevettes, citron vert"], ["Soupe de poisson", "3 000", "Herbes fraîches"]] }, { t: "Plats", items: [["Riz au gras", "3 500", "Poulet fumé, piment frais"], ["Pâte rouge au poisson", "4 000", "Sauce gombo, fromage de soja"], ["Poulet bicyclette braisé", "5 000", "Alloco, atassi"]] }, { t: "Desserts", items: [["Gâteau de banane", "1 800", "Glace coco"], ["Salade de fruits", "1 500", "Ananas, mangue, papaye"]] }, { t: "Boissons", items: [["Jus de bissap", "1 000", "Fait maison, 33 cl"], ["Jus de gingembre", "1 000", "Citron, menthe"]] }] }, ["menu", "restaurant", "carte", "cuisine"], "Menu A4 sur deux colonnes : entrées, plats, desserts et boissons, avec prix et descriptions."),
    P("Menu de restaurant — Forêt", PRINT, menu, { c: "foret", name: "Le Jardin", tagline: "CUISINE DE SAISON", sections: [{ t: "Petites assiettes", items: [["Houmous de pois chiche", "2 500", "Huile d’olive, paprika"], ["Accras de morue", "3 000", "Sauce chien"], ["Salade de mangue verte", "2 800", "Cacahuètes, menthe"]] }, { t: "Grandes assiettes", items: [["Filet de capitaine grillé", "6 500", "Légumes rôtis"], ["Risotto aux champignons", "5 500", "Parmesan, persil"], ["Brochettes de bœuf", "5 800", "Sauce arachide"]] }, { t: "Douceurs", items: [["Fondant chocolat", "2 500", "Crème vanille"], ["Tarte à l’ananas", "2 200", "Caramel au gingembre"]] }, { t: "Boissons", items: [["Limonade maison", "1 200", "Menthe fraîche"], ["Café ou thé", "800", "Au choix"]] }] }, ["menu", "restaurant", "carte", "bistrot"], "Menu de restaurant aux tons forêt, avec quatre rubriques et prix."),
    P("CV — Nuit", PRINT, cv, { c: "nuit", name: "Awa Diallo", job: "DIRECTRICE ARTISTIQUE", bio: "Designer graphique avec 8 ans d’expérience en identité de marque, édition et campagnes digitales. J’aime les systèmes visuels simples qui tiennent dans le temps.", skills: [["Identité visuelle", 0.95], ["Mise en page", 0.9], ["Figma & Photoshop", 0.85], ["Motion design", 0.6]], jobs: [["Directrice artistique", "Studio Kora", "2022 – aujourd’hui", "Pilotage de 12 projets de marque par an, de la recherche à la livraison des guidelines."], ["Graphiste senior", "Agence Soleil", "2019 – 2022", "Création de campagnes print et digitales pour des clients bancaires et télécoms."], ["Graphiste", "Imprimerie Moderne", "2017 – 2019", "Conception d’affiches, d’emballages et de supports de communication."]] }, ["cv", "curriculum", "emploi", "designer"], "CV d’une page A4 avec colonne latérale, compétences, expériences et formation."),
    P("CV — Forêt", PRINT, cv, { c: "foret", name: "Marc Adjovi", job: "DÉVELOPPEUR WEB", bio: "Développeur full-stack passionné par les produits utiles. Je conçois des applications rapides, accessibles et faciles à maintenir pour des PME d’Afrique de l’Ouest.", skills: [["JavaScript & React", 0.92], ["Node.js & API", 0.88], ["Bases de données", 0.8], ["UI / UX", 0.7]], jobs: [["Développeur full-stack", "Yèmi Tech", "2023 – aujourd’hui", "Création d’une plateforme de paiement mobile utilisée par 40 000 clients."], ["Développeur web", "Agence Digitale", "2021 – 2023", "Sites e-commerce et outils internes pour 25 entreprises."], ["Stagiaire développeur", "Ecobank Digital", "2020 – 2021", "Automatisation de rapports et tableaux de bord."]] }, ["cv", "curriculum", "développeur", "emploi"], "CV A4 de développeur, colonne verte, compétences chiffrées et expériences."),
    P("Facture — Nuit", PRINT, facture, { c: "nuit" }, ["facture", "document", "freelance", "entreprise"], "Facture A4 : bandeau, émetteur et client, tableau de prestations, total et modalités de paiement."),
    P("Facture — Forêt", PRINT, facture, { c: "foret" }, ["facture", "document", "agence", "entreprise"], "Facture A4 aux tons forêt, prête pour un freelance ou une agence."),
    P("Certificat — Nuit et or", PRINT, certificat, { c: "nuit", name: "Afi Houngbo", motif: ["pour avoir suivi avec assiduité et réussi la formation", "Développement web et mobile"] }, ["certificat", "diplôme", "formation", "attestation"], "Certificat paysage A4 : cadre guilloché, titre serif, nom, sceau et signatures."),
    P("Certificat — Papier", PRINT, certificat, { c: "papier", name: "Koffi Mensah", motif: ["en reconnaissance de son engagement et de ses résultats en", "Gestion de projet digital"] }, ["certificat", "diplôme", "formation", "félicitations"], "Certificat clair avec cadre guilloché rouge, nom en serif et sceau.")
  ]
};
