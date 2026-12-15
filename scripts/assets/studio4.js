"use strict";
const { rect, circle, paragraph, measure } = require("./lib");
const { grad, ring, star, sparkle } = require("./kit");
const { C, hl, arcs, brandMark, SY, SE, BE, DM, BR } = require("./studio").helpers;

const fit = (strs, o, maxW, size) => {
  let z = size;
  while (z > 20 && Math.max(...strs.map((t) => measure(t, { ...o, size: z }))) > maxW) z -= 2;
  return z;
};
const SOC = "Réseaux sociaux", PRINT = "Print & papeterie", DIG = "Digital & web";
const P = (t, cat, fn, a, tags, d) => [t, cat, fn, a, tags, d];

const arch = (x, y, w, h, fill, extra = "") => `<path d="M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h}Z" fill="${fill}" ${extra}/>`;

function invitation({ c, intro, a, b, date, time, place, rsvp }) {
  const p = c === "papier" ? { bg: "#F4EFE6", ink: "#2A2420", acc: "#B5654A", soft: "#E8DCCB", mute: "#7C6F63" } : { bg: "#10172E", ink: "#F4EFE6", acc: "#E9C46A", soft: "#1B2547", mute: "#9AA3C7" };
  const W = 1240, H = 1754;
  const sz = fit([a, b], { fam: "serif" }, 760, 150);
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Cadre", svg: rect(70, 70, W - 140, H - 140, "none", 0, `stroke="${p.acc}" stroke-width="2"`) + rect(92, 92, W - 184, H - 184, "none", 0, `stroke="${p.acc}" stroke-width="1" opacity=".5"`) },
      { name: "Arche", svg: arch(320, 190, 600, 560, p.soft) + arch(360, 230, 520, 520, "none", `stroke="${p.acc}" stroke-width="2" opacity=".7"`) + circle(620, 520, 150, p.acc, 'opacity=".9"') + circle(620, 520, 112, p.bg) + circle(620, 520, 78, p.acc, 'opacity=".55"') },
      { name: "Mention (modifiable)", svg: DM(intro, { x: W / 2, y: 850, size: 26, weight: 600, fill: p.mute, anchor: "middle", ls: 8 }) },
      { name: "Prénoms (modifiable)", svg: SE(a, { x: W / 2, y: 1010, size: sz, fill: p.ink, anchor: "middle" }) + SE("&", { x: W / 2, y: 1100, size: 70, fill: p.acc, anchor: "middle" }) + SE(b, { x: W / 2, y: 1240, size: sz, fill: p.ink, anchor: "middle" }) },
      { name: "Date et lieu (modifiable)", svg: hl(W / 2 - 60, 1310, 120, p.acc, 2) + DM(date, { x: W / 2, y: 1378, size: 38, weight: 700, fill: p.ink, anchor: "middle", ls: 6 }) + DM(time, { x: W / 2, y: 1426, size: 28, weight: 500, fill: p.mute, anchor: "middle" }) + DM(place[0], { x: W / 2, y: 1488, size: 32, weight: 700, fill: p.ink, anchor: "middle" }) + DM(place[1], { x: W / 2, y: 1530, size: 28, weight: 400, fill: p.mute, anchor: "middle" }) },
      { name: "Réponse (modifiable)", svg: DM(rsvp, { x: W / 2, y: 1630, size: 26, weight: 500, fill: p.acc, anchor: "middle", ls: 2 }) }
    ]
  };
}

function temoignage({ c, quote, name, role, initials }) {
  const light = c === "papier";
  const p = C[c];
  const W = 1080, H = 1080;
  const q = paragraph(quote, { x: 110, y: 500, maxW: 860, size: 54, lh: 1.28, fam: "brico", weight: 700, fill: p.ink });
    return {
    w: W, h: H, defs: grad("tg", p.bg, p.soft, 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, light ? p.bg : "url(#tg)") },
      { name: "Formes", svg: circle(940, 140, 260, p.a, `opacity="${light ? 0.95 : 0.18}"`) + ring(940, 140, 330, p.a, 2, 0.5) },
      { name: "Guillemets", svg: SE("“", { x: 100, y: 330, size: 250, fill: p.a }) },
      { name: "Étoiles", svg: Array.from({ length: 5 }, (_, i) => star(128 + i * 56, 395, 22, 9, 5, p.a)).join("") },
      { name: "Témoignage (modifiable)", svg: q.svg },
      { name: "Auteur (modifiable)", svg: hl(110, 930, 860, light ? "#14181F" : p.ink, 2, 0.2) + circle(160, 1005, 40, light ? p.ink : p.a) + BR(initials, { x: 160, y: 1018, size: 34, weight: 800, fill: light ? p.bg : p.bg, anchor: "middle" }) + BR(name, { x: 226, y: 1000, size: 34, weight: 800, fill: p.ink }) + DM(role, { x: 226, y: 1038, size: 26, weight: 400, fill: p.mute }) }
    ]
  };
}

function presentation({ c, kicker, lines, sub, who, when }) {
  const p = C[c];
  const W = 1920, H = 1080;
  const sz = fit(lines, { fam: "syne", weight: 800 }, 880, 120);
  return {
    w: W, h: H, defs: grad("pg", p.bg, p.soft, 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#pg)") },
      { name: "Composition", svg: arcs(1560, 540, 100, 62, 8, p.a, 2, 0.35) + circle(1560, 540, 90, p.a) + circle(1330, 820, 50, p.b, 'opacity=".9"') + circle(1780, 230, 30, p.ink, 'opacity=".85"') },
      { name: "Marque", svg: brandMark(110, 90, p.a, p.b, 44) + DM("atelier nova", { x: 190, y: 124, size: 30, weight: 700, fill: p.ink }) },
      { name: "Titre (modifiable)", svg: DM(kicker, { x: 110, y: 400, size: 28, weight: 700, fill: p.a, ls: 6 }) + lines.map((l, i) => SY(l, { x: 110, y: 500 + i * sz * 1.08, size: sz, weight: 800, fill: p.ink })).join("") },
      { name: "Sous-titre (modifiable)", svg: DM(sub, { x: 110, y: 500 + lines.length * sz * 1.08 + 30, size: 34, weight: 400, fill: p.mute }) },
      { name: "Pied de page (modifiable)", svg: hl(110, 940, 1700, p.ink, 2, 0.18) + DM(who, { x: 110, y: 1000, size: 28, weight: 700, fill: p.ink }) + DM(when, { x: 1810, y: 1000, size: 28, weight: 500, fill: p.mute, anchor: "end" }) }
    ]
  };
}

function entete({ c, name, tag, addr, letter }) {
  const dark = c === "nuit";
  const p = dark ? { bg: "#FFFFFF", ink: "#14181F", acc: "#E9C46A", band: "#0C1226", mute: "#6C6F76" } : { bg: "#FFFFFF", ink: "#14181F", acc: "#E5322D", band: "#F2EFE9", mute: "#6C6F76" };
  const W = 1240, H = 1754;
  const body = paragraph(letter, { x: 120, y: 640, maxW: 1000, size: 28, lh: 1.6, fam: "sans", weight: 400, fill: "#2A2D33" });
  return {
    w: W, h: H, defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p.bg) },
      { name: "Bande latérale", svg: rect(0, 0, 36, H, dark ? p.band : p.acc) },
      { name: "Logo", svg: brandMark(120, 100, dark ? p.band : p.ink, p.acc, 56) + BR(name, { x: 200, y: 142, size: 38, weight: 800, fill: p.ink }) + DM(tag, { x: 200, y: 176, size: 22, weight: 500, fill: p.mute, ls: 2 }) },
      { name: "Coordonnées (modifiable)", svg: addr.map((l, i) => DM(l, { x: W - 120, y: 120 + i * 38, size: 24, weight: i === 0 ? 700 : 400, fill: i === 0 ? p.ink : p.mute, anchor: "end" })).join("") + hl(120, 260, W - 240, p.ink, 2, 0.15) },
      { name: "Destinataire (modifiable)", svg: DM("Madame Aïcha Soglo", { x: 120, y: 400, size: 28, weight: 700, fill: p.ink }) + DM("Directrice des achats · Maison Aurea", { x: 120, y: 440, size: 26, weight: 400, fill: p.mute }) + DM("Cotonou, le 15 décembre 2026", { x: W - 120, y: 400, size: 26, weight: 400, fill: p.mute, anchor: "end" }) },
      { name: "Objet (modifiable)", svg: DM("Objet : proposition de collaboration", { x: 120, y: 540, size: 30, weight: 800, fill: p.ink }) },
      { name: "Lettre (modifiable)", svg: body.svg + DM("Cordialement,", { x: 120, y: 640 + body.height + 50, size: 28, weight: 400, fill: "#2A2D33" }) + SE("Awa Diallo", { x: 120, y: 640 + body.height + 140, size: 52, fill: p.ink }) },
      { name: "Pied de page", svg: rect(0, H - 90, W, 90, p.band) + DM(addr.slice(1).join("   ·   "), { x: W / 2, y: H - 36, size: 22, weight: 500, fill: dark ? "#9AA3C7" : p.mute, anchor: "middle" }) }
    ]
  };
}

const LETTER = "Suite à notre échange de la semaine dernière, nous avons le plaisir de vous adresser notre proposition pour la refonte de votre identité visuelle. Elle comprend le logo, la charte graphique et les supports de lancement, livrés en trois semaines. Nous restons à votre disposition pour en discuter à votre convenance.";

module.exports = {
  list: [
    P("Invitation de mariage — Papier", PRINT, invitation, { c: "papier", intro: "NOUS NOUS MARIONS", a: "Aïcha", b: "Koffi", date: "SAMEDI 20 JUIN 2027", time: "à 15 h 30", place: ["Domaine des Palmiers", "Grand-Popo · Bénin"], rsvp: "Réponse souhaitée avant le 1er mai · +229 01 00 00 00 00" }, ["invitation", "mariage", "faire-part", "cérémonie"], "Invitation de mariage A5 à imprimer : arche décorative, prénoms en serif, date, lieu et réponse."),
    P("Invitation de mariage — Nuit et or", PRINT, invitation, { c: "nuit", intro: "VOUS ÊTES INVITÉS AU MARIAGE DE", a: "Mariam", b: "Yannick", date: "VENDREDI 11 DÉCEMBRE", time: "à 18 h", place: ["Hôtel du Lac", "Cotonou · Bénin"], rsvp: "Confirmez votre présence : +229 01 00 00 00 00" }, ["invitation", "mariage", "soirée", "élégant"], "Invitation de mariage nuit et or : cadre fin, arche, prénoms et informations pratiques."),
    P("Post Témoignage — Cobalt", SOC, temoignage, { c: "cobalt", quote: "En deux semaines, notre boutique a doublé ses commandes. L’identité livrée est claire, élégante et facile à décliner.", name: "Aïcha Soglo", role: "Fondatrice, Maison Aurea", initials: "AS" }, ["témoignage", "avis client", "preuve sociale", "linkedin"], "Post carré d’avis client : cinq étoiles, citation, auteur et fonction."),
    P("Post Témoignage — Papier", SOC, temoignage, { c: "papier", quote: "Un travail précis et rapide. Les fichiers sont propres, chaque calque est bien nommé : mon équipe s’y retrouve tout de suite.", name: "Marc Adjovi", role: "Directeur marketing, Kora", initials: "MA" }, ["témoignage", "avis client", "instagram", "confiance"], "Post carré clair pour afficher un avis client, avec étoiles et signature."),
    P("Couverture de présentation — Nuit", DIG, presentation, { c: "nuit", kicker: "PROPOSITION 2027", lines: ["Une identité", "qui se remarque"], sub: "Stratégie de marque, logo et supports de lancement", who: "Awa Diallo · Atelier Nova", when: "15 décembre 2026" }, ["présentation", "diapositive", "pitch", "proposition"], "Diapositive de couverture 16:9 : titre fort, composition circulaire, auteur et date."),
    P("Couverture de présentation — Forêt", DIG, presentation, { c: "foret", kicker: "BILAN ANNUEL", lines: ["Une année de", "croissance"], sub: "Résultats, enseignements et priorités pour 2027", who: "Marc Adjovi · Direction", when: "Décembre 2026" }, ["présentation", "diapositive", "rapport", "bilan"], "Diapositive de couverture 16:9 aux tons forêt, pour un bilan ou un rapport."),
    P("Papier à en-tête — Papier", PRINT, entete, { c: "papier", name: "atelier nova", tag: "STUDIO DE DESIGN & BRANDING", addr: ["Atelier Nova", "12 rue des Cocotiers, Cotonou", "+229 01 00 00 00 00", "contact@ateliernova.com"], letter: LETTER }, ["papier à en-tête", "lettre", "courrier", "papeterie"], "Papier à en-tête A4 : logo, coordonnées, destinataire, lettre type et signature."),
    P("Papier à en-tête — Nuit", PRINT, entete, { c: "nuit", name: "atelier nova", tag: "STUDIO DE DESIGN & BRANDING", addr: ["Atelier Nova", "12 rue des Cocotiers, Cotonou", "+229 01 00 00 00 00", "contact@ateliernova.com"], letter: LETTER }, ["papier à en-tête", "lettre", "courrier", "entreprise"], "Papier à en-tête A4 sobre avec bande nuit et pied de page, prêt à imprimer.")
  ]
};
