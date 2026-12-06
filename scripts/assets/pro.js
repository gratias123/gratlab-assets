"use strict";
const { text, rect, circle, PAL, paragraph, measure, rng, shadowDef } = require("./lib");
const { T, grad, radial, poly, star, ring, avatar } = require("./kit");

const G = (s, o) => text(s, { fam: "brico", ...o });
const S = (s, o) => text(s, { fam: "serif", ...o });
const B = (s, o) => text(s, { fam: "bebas", ...o });
const stroke = (x, y, w, h, c, sw = 2, r = 0, op = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${c}" stroke-width="${sw}" opacity="${op}"/>`;
const hline = (x, y, w, c, h = 2, op = 1) => rect(x, y, w, h, c, 0, `opacity="${op}"`);

const PW = 1240, PH = 1754;

function sprig(x, y, s, flip, c) {
  const leaves = [[0, -40, -50], [0, -40, 50], [0, -120, -50], [0, -120, 50], [0, -200, -50], [0, -200, 50]];
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M0 0 C-10 -120 10 -220 0 -300" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` +
    leaves.map(([, ly, ang]) => `<ellipse cx="${ang > 0 ? 34 : -34}" cy="${ly - 18}" rx="34" ry="12" fill="${c}" transform="rotate(${ang > 0 ? -30 : 30} ${ang > 0 ? 34 : -34} ${ly - 18})" opacity=".9"/>`).join("") +
    `<ellipse cx="0" cy="-312" rx="12" ry="30" fill="${c}"/></g>`;
}

function mariage({ pal }) {
  const p = PAL[pal];
  return {
    w: PW, h: PH,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, p[3]) + stroke(60, 60, PW - 120, PH - 120, p[1], 3) + stroke(88, 88, PW - 176, PH - 176, p[1], 1.2, 0, 0.6) },
      { name: "Décor floral", svg: sprig(470, 420, 0.8, false, p[1]) + sprig(770, 420, 0.8, true, p[1]) + sprig(560, 1660, 0.3, false, p[1]) + sprig(680, 1660, 0.3, true, p[1]) },
      { name: "Noms (modifiable)", svg: T("NOUS VOUS INVITONS AU MARIAGE DE", { x: 620, y: 520, size: 28, weight: 600, fill: p[0], anchor: "middle", ls: 7 }) + S("Aminata", { x: 620, y: 760, size: 190, fill: p[0], anchor: "middle" }) + S("&", { x: 620, y: 900, size: 120, fill: p[1], anchor: "middle" }) + S("Koffi", { x: 620, y: 1070, size: 190, fill: p[0], anchor: "middle" }) },
      { name: "Détails (modifiable)", svg: hline(520, 1150, 200, p[1], 3) + G("12 JUIN 2027", { x: 620, y: 1250, size: 56, weight: 700, fill: p[0], anchor: "middle", ls: 6 }) + T("Salle Les Palmiers · Porto-Novo", { x: 620, y: 1322, size: 36, weight: 500, fill: p[0], anchor: "middle" }) + T("Cérémonie à 15h, réception à 18h", { x: 620, y: 1378, size: 32, weight: 400, fill: p[0], anchor: "middle", opacity: 0.75 }) + T("Merci de confirmer votre présence avant le 1er mai au +229 01 00 00 00 00", { x: 620, y: 1480, size: 26, weight: 500, fill: p[1], anchor: "middle" }) }
    ]
  };
}

function anniversaire({ pal, num }) {
  const p = PAL[pal];
  const r = rng(11);
  const cols = [p[1], p[2], p[3]];
  const conf = Array.from({ length: 46 }, () => {
    const x = r() * PW, y = r() * PH, c = cols[Math.floor(r() * 3)], a = Math.floor(r() * 180);
    return r() > 0.5 ? circle(x, y, 8 + r() * 10, c, 'opacity=".9"') : `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(10 + r() * 14).toFixed(0)}" height="${(24 + r() * 20).toFixed(0)}" rx="3" fill="${c}" transform="rotate(${a} ${x.toFixed(0)} ${y.toFixed(0)})" opacity=".9"/>`;
  }).join("");
  return {
    w: PW, h: PH, defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, "url(#g)") },
      { name: "Confettis", svg: conf },
      { name: "Âge (modifiable)", svg: B(num, { x: 620, y: 1000, size: 900, fill: p[2], anchor: "middle" }) },
      { name: "Titre (modifiable)", svg: G("JOYEUX", { x: 620, y: 250, size: 120, fill: p[3], anchor: "middle", ls: 10 }) + G("ANNIVERSAIRE", { x: 620, y: 1160, size: 118, fill: p[3], anchor: "middle", ls: 2 }) },
      { name: "Détails (modifiable)", svg: rect(120, 1290, PW - 240, 300, p[3], 36) + G("Samedi 20 septembre · 17h", { x: 620, y: 1405, size: 54, fill: p[0], anchor: "middle" }) + T("Chez Sandra, Cotonou · Quartier Haie Vive", { x: 620, y: 1470, size: 36, weight: 600, fill: p[1], anchor: "middle" }) + T("Confirmez avant le 10 : +229 01 00 00 00 00", { x: 620, y: 1536, size: 32, weight: 500, fill: p[0], anchor: "middle", opacity: 0.8 }) }
    ]
  };
}

function citation({ pal, light }) {
  const p = PAL[pal];
  const bg = light ? p[3] : p[0], fg = light ? p[0] : p[3], mark = light ? p[1] : p[2];
  const q = paragraph("Le succès ne se mesure pas à ce que l’on possède, mais à ce que l’on partage.", { x: 100, y: 500, maxW: 880, size: 76, lh: 1.22, fam: "serif", fill: fg });
  return {
    w: 1080, h: 1080,
    layers: [
      { name: "Fond", svg: rect(0, 0, 1080, 1080, bg) + (light ? "" : circle(1000, 1000, 420, p[1], 'opacity=".25"')) },
      { name: "Guillemet", svg: S("“", { x: 90, y: 470, size: 520, fill: mark }) },
      { name: "Citation (modifiable)", svg: q.svg },
      { name: "Auteur (modifiable)", svg: hline(100, 905, 90, mark, 4) + G("Prénom Nom", { x: 100, y: 980, size: 44, fill: fg }) + T("@votrecompte", { x: 100, y: 1030, size: 30, weight: 500, fill: fg, opacity: 0.7 }) }
    ]
  };
}

function temoignage({ pal }) {
  const p = PAL[pal];
  const q = paragraph("Un travail soigné, livré à temps. Mes clients ont remarqué la différence dès la première semaine.", { x: 150, y: 430, maxW: 780, size: 46, lh: 1.35, fam: "sans", weight: 500, fill: p[0] });
  const stars = Array.from({ length: 5 }, (_, i) => star(172 + i * 64, 330, 26, 11, 5, p[1])).join("");
  return {
    w: 1080, h: 1080, defs: shadowDef("sh", 24, 30, 0.2),
    layers: [
      { name: "Fond", svg: rect(0, 0, 1080, 1080, p[2]) + circle(120, 120, 300, p[3], 'opacity=".35"') },
      { name: "Carte", svg: `<g filter="url(#sh)">${rect(90, 190, 900, 700, "#fff", 40)}</g>` },
      { name: "Note", svg: stars },
      { name: "Témoignage (modifiable)", svg: q.svg },
      { name: "Client (modifiable)", svg: avatar(200, 760, 52, { bg: p[2], top: p[0] }) + G("Prénom Nom", { x: 280, y: 750, size: 38, fill: p[0] }) + T("Gérante, Boutique Exemple", { x: 280, y: 796, size: 28, weight: 500, fill: p[0], opacity: 0.65 }) }
    ]
  };
}

function offre({ pal }) {
  const p = PAL[pal];
  return {
    w: 1080, h: 1350, defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, 1080, 1350, "url(#g)") + circle(540, 640, 470, p[2], 'opacity=".18"') },
      { name: "Zone produit (à remplacer)", svg: circle(540, 640, 340, p[3]) + `<rect x="400" y="480" width="280" height="320" rx="36" fill="none" stroke="${p[1]}" stroke-width="5" stroke-dasharray="18 14"/>` + T("Votre produit", { x: 540, y: 650, size: 34, weight: 600, fill: p[1], anchor: "middle" }) + T("ici", { x: 540, y: 694, size: 34, weight: 600, fill: p[1], anchor: "middle" }) },
      { name: "Pastille prix", svg: star(860, 930, 150, 126, 18, p[2]) + B("-30%", { x: 860, y: 972, size: 120, fill: p[0], anchor: "middle" }) },
      { name: "Titre (modifiable)", svg: G("NOUVELLE", { x: 90, y: 190, size: 96, fill: p[3], ls: 2 }) + G("COLLECTION", { x: 90, y: 290, size: 96, fill: p[2], ls: 2 }) },
      { name: "Appel à l’action (modifiable)", svg: rect(90, 1110, 900, 130, p[3], 65) + G("Commandez maintenant", { x: 540, y: 1192, size: 50, fill: p[0], anchor: "middle" }) + T("+229 01 00 00 00 00 · livraison à Cotonou et Porto-Novo", { x: 540, y: 1290, size: 28, weight: 500, fill: p[3], anchor: "middle", opacity: 0.85 }) }
    ]
  };
}

function devis({ pal, title }) {
  const p = PAL[pal];
  const rows = [["Conception du logo", "1", "75 000", "75 000"], ["Charte graphique", "1", "120 000", "120 000"], ["Cartes de visite (x200)", "2", "18 000", "36 000"], ["Affiche A3", "3", "12 000", "36 000"], ["Retouches supplémentaires", "5", "4 000", "20 000"]];
  const col = [110, 640, 790, 960];
  const tbl = rect(80, 760, PW - 160, 70, p[0], 12) + [["DÉSIGNATION", 110], ["QTÉ", 640], ["PRIX UNIT.", 760], ["TOTAL", 980]].map(([s, x]) => T(s, { x, y: 804, size: 24, weight: 700, fill: p[3], ls: 3 })).join("") +
    rows.map((r, i) => (i % 2 === 0 ? rect(80, 830 + i * 80, PW - 160, 80, p[3]) : "") + r.map((c, j) => T(c, { x: j === 0 ? col[0] : j === 1 ? col[1] : j === 2 ? 760 : 980, y: 882 + i * 80, size: 30, weight: j === 3 ? 700 : 500, fill: p[0] })).join("")).join("") + hline(80, 1230, PW - 160, p[0], 2, 0.2);
  return {
    w: PW, h: PH,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, "#fff") + rect(0, 0, PW, 260, p[0]) + rect(0, 260, PW, 10, p[1]) },
      { name: "En-tête (modifiable)", svg: G(title, { x: 80, y: 180, size: 110, fill: p[3], ls: 6 }) + T("N° 2027-014 · 05/03/2027", { x: PW - 80, y: 110, size: 30, weight: 500, fill: p[2], anchor: "end" }) + T("Valable 30 jours", { x: PW - 80, y: 160, size: 30, weight: 500, fill: p[3], anchor: "end", opacity: 0.8 }) },
      { name: "Émetteur et client (modifiable)", svg: T("ÉMETTEUR", { x: 80, y: 380, size: 24, weight: 700, fill: p[1], ls: 4 }) + G("Votre Entreprise", { x: 80, y: 440, size: 42, fill: p[0] }) + T("Rue des Artisans, Porto-Novo", { x: 80, y: 490, size: 30, weight: 500, fill: p[0], opacity: 0.75 }) + T("contact@entreprise.com", { x: 80, y: 536, size: 30, weight: 500, fill: p[0], opacity: 0.75 }) + T("+229 01 00 00 00 00", { x: 80, y: 582, size: 30, weight: 500, fill: p[0], opacity: 0.75 }) + T("CLIENT", { x: 700, y: 380, size: 24, weight: 700, fill: p[1], ls: 4 }) + G("Nom du client", { x: 700, y: 440, size: 42, fill: p[0] }) + T("Adresse du client", { x: 700, y: 490, size: 30, weight: 500, fill: p[0], opacity: 0.75 }) + T("client@exemple.com", { x: 700, y: 536, size: 30, weight: 500, fill: p[0], opacity: 0.75 }) },
      { name: "Tableau (modifiable)", svg: tbl },
      { name: "Total (modifiable)", svg: rect(740, 1270, 420, 110, p[1], 16) + T("TOTAL À PAYER", { x: 770, y: 1316, size: 24, weight: 700, fill: p[3], ls: 3 }) + G("287 000 FCFA", { x: 770, y: 1362, size: 44, fill: "#fff" }) + T("Sous-total", { x: 110, y: 1310, size: 28, weight: 500, fill: p[0], opacity: 0.7 }) + T("287 000", { x: 400, y: 1310, size: 28, weight: 600, fill: p[0] }) },
      { name: "Conditions (modifiable)", svg: T("Conditions de règlement", { x: 80, y: 1500, size: 28, weight: 700, fill: p[0] }) + T("Acompte de 50 % à la commande, solde à la livraison.", { x: 80, y: 1546, size: 28, weight: 500, fill: p[0], opacity: 0.7 }) + hline(780, 1580, 380, p[0], 2, 0.4) + T("Bon pour accord, signature", { x: 780, y: 1624, size: 26, weight: 500, fill: p[0], opacity: 0.7 }) }
    ]
  };
}

function entete({ pal }) {
  const p = PAL[pal];
  const lines = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => hline(110, 700 + i * 54, i === 8 ? 420 : PW - 220, p[0], 12, 0.1)).join("");
  return {
    w: PW, h: PH,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, "#fff") + rect(0, 0, 22, PH, p[1]) },
      { name: "Logo (à remplacer)", svg: circle(170, 170, 54, p[1]) + G("L", { x: 170, y: 192, size: 70, fill: p[3], anchor: "middle" }) + G("Votre Entreprise", { x: 250, y: 168, size: 42, fill: p[0] }) + T("Slogan de l’entreprise", { x: 250, y: 212, size: 28, weight: 500, fill: p[1] }) },
      { name: "Coordonnées (modifiable)", svg: T("Rue des Artisans", { x: PW - 100, y: 150, size: 28, weight: 500, fill: p[0], anchor: "end" }) + T("Porto-Novo, Bénin", { x: PW - 100, y: 192, size: 28, weight: 500, fill: p[0], anchor: "end" }) + T("+229 01 00 00 00 00", { x: PW - 100, y: 234, size: 28, weight: 500, fill: p[0], anchor: "end" }) },
      { name: "Lettre (modifiable)", svg: hline(110, 330, PW - 220, p[0], 2, 0.15) + T("Porto-Novo, le 5 mars 2027", { x: PW - 110, y: 420, size: 28, weight: 500, fill: p[0], anchor: "end", opacity: 0.7 }) + G("Objet : Votre objet ici", { x: 110, y: 540, size: 38, fill: p[0] }) + T("Madame, Monsieur,", { x: 110, y: 630, size: 30, weight: 500, fill: p[0] }) + lines },
      { name: "Pied de page", svg: rect(0, PH - 110, PW, 110, p[0]) + T("www.votre-entreprise.com", { x: 110, y: PH - 48, size: 28, weight: 500, fill: p[3] }) + T("RCCM RB/PNO/00 A 0000", { x: PW - 100, y: PH - 48, size: 28, weight: 500, fill: p[2], anchor: "end" }) }
    ]
  };
}

function flyerSalon({ pal }) {
  const p = PAL[pal];
  const svc = [["Tresses africaines", "à partir de 8 000"], ["Brushing et lissage", "à partir de 5 000"], ["Soin du visage", "à partir de 10 000"], ["Manucure", "à partir de 4 000"]];
  return {
    w: PW, h: PH, defs: grad("g", p[0], p[1], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, p[3]) + rect(0, 0, PW, 760, "url(#g)") + circle(1060, 120, 300, p[2], 'opacity=".5"') },
      { name: "Titre (modifiable)", svg: T("SALON DE BEAUTÉ", { x: 90, y: 150, size: 34, weight: 700, fill: p[2], ls: 8 }) + B("ÉLÉGANCE", { x: 80, y: 520, size: 330, fill: p[3] }) + T("Coiffure · Soins · Maquillage", { x: 90, y: 640, size: 44, weight: 600, fill: p[3] }) },
      { name: "Services (modifiable)", svg: svc.map(([a, b], i) => G(a, { x: 90, y: 900 + i * 120, size: 54, fill: p[0] }) + hline(90, 930 + i * 120, 1060, p[1], 2, 0.25) + T(b + " FCFA", { x: 1150, y: 900 + i * 120, size: 34, weight: 700, fill: p[1], anchor: "end" })).join("") },
      { name: "Contact", svg: rect(0, PH - 210, PW, 210, p[0]) + T("RENDEZ-VOUS AU", { x: 90, y: PH - 150, size: 28, weight: 700, fill: p[2], ls: 6 }) + G("+229 01 00 00 00 00", { x: 90, y: PH - 88, size: 64, fill: p[3] }) + T("Ouvert du lundi au samedi, 8h-19h", { x: 90, y: PH - 38, size: 28, weight: 500, fill: p[3], opacity: 0.8 }) }
    ]
  };
}

function flyerPlat({ pal }) {
  const p = PAL[pal];
  const menu = [["Poulet braisé, attiéké", "3 500"], ["Poisson capitaine, igname pilée", "4 500"], ["Riz sauce graine", "3 000"], ["Jus de bissap", "500"]];
  return {
    w: PW, h: PH,
    layers: [
      { name: "Fond", svg: rect(0, 0, PW, PH, p[0]) + rect(60, 60, PW - 120, PH - 120, "none", 0) + stroke(60, 60, PW - 120, PH - 120, p[2], 2, 0, 0.5) },
      { name: "Assiette (à remplacer)", svg: circle(620, 560, 360, p[2], 'opacity=".25"') + circle(620, 560, 320, p[3]) + ring(620, 560, 250, p[1], 6) + circle(620, 560, 190, p[2], 'opacity=".55"') + T("Photo du plat", { x: 620, y: 572, size: 36, weight: 600, fill: p[0], anchor: "middle" }) },
      { name: "Prix", svg: circle(1010, 330, 120, p[1]) + T("DÈS", { x: 1010, y: 300, size: 28, weight: 700, fill: p[3], anchor: "middle", ls: 4 }) + G("3 000", { x: 1010, y: 370, size: 62, fill: "#fff", anchor: "middle" }) + T("FCFA", { x: 1010, y: 410, size: 26, weight: 600, fill: p[3], anchor: "middle" }) },
      { name: "Titre (modifiable)", svg: T("CHEZ MAMAN FLORE", { x: 620, y: 170, size: 30, weight: 700, fill: p[2], anchor: "middle", ls: 8 }) + S("Plat du jour", { x: 620, y: 1040, size: 150, fill: p[3], anchor: "middle" }) },
      { name: "Menu (modifiable)", svg: menu.map(([a, b], i) => T(a, { x: 140, y: 1170 + i * 80, size: 40, weight: 600, fill: p[3] }) + hline(140, 1190 + i * 80, 960, p[2], 1.5, 0.3) + G(b, { x: 1100, y: 1170 + i * 80, size: 40, fill: p[2], anchor: "end" })).join("") },
      { name: "Contact", svg: T("Livraison à domicile · +229 01 00 00 00 00 · Cotonou, Akpakpa", { x: 620, y: 1610, size: 30, weight: 500, fill: p[3], anchor: "middle", opacity: 0.85 }) }
    ]
  };
}

const P = (t, c, fn, a, tags, d) => [t, c, fn, a, tags, d];
const PRINT = "Print & papeterie", SOC = "Réseaux sociaux";
module.exports = {
  list: [
    P("Faire-part de mariage — Sable", PRINT, mariage, { pal: "sand" }, ["mariage", "faire-part", "invitation", "élégant"], "Faire-part de mariage élégant au format A4, avec cadre fin, décor floral, noms, date et lieu."),
    P("Faire-part de mariage — Forêt", PRINT, mariage, { pal: "forest" }, ["mariage", "faire-part", "invitation", "nature"], "Faire-part de mariage aux tons verts, à imprimer en A4 ou à partager en image."),
    P("Invitation anniversaire — Sunset", PRINT, anniversaire, { pal: "sunset", num: "30" }, ["anniversaire", "invitation", "fête", "confettis"], "Invitation d’anniversaire au grand chiffre central : changez l’âge, la date et le lieu."),
    P("Invitation anniversaire — Lilas", PRINT, anniversaire, { pal: "lilac", num: "25" }, ["anniversaire", "invitation", "fête"], "Invitation d’anniversaire aux confettis, avec âge et informations modifiables."),
    P("Post Citation — Indigo", SOC, citation, { pal: "indigo", light: false }, ["citation", "instagram", "carré", "motivation"], "Post carré 1080×1080 pour une citation, avec grand guillemet et nom de l’auteur."),
    P("Post Citation — Sable", SOC, citation, { pal: "sand", light: true }, ["citation", "instagram", "carré", "clair"], "Post carré clair pour citation ou message de marque, texte et auteur modifiables."),
    P("Post Témoignage client — Lilas", SOC, temoignage, { pal: "lilac" }, ["témoignage", "avis client", "instagram", "preuve sociale"], "Carte d’avis client avec note en étoiles, texte et nom, au format carré."),
    P("Post Offre produit — Rose", SOC, offre, { pal: "rose" }, ["promotion", "boutique", "instagram", "produit"], "Post 1080×1350 pour une promotion : zone produit, pastille de réduction et bouton d’appel."),
    P("Post Offre produit — Forêt", SOC, offre, { pal: "forest" }, ["promotion", "boutique", "instagram", "produit"], "Post de promotion aux tons verts, avec emplacement pour la photo du produit."),
    P("Devis — Indigo", PRINT, devis, { pal: "indigo", title: "DEVIS" }, ["devis", "document", "entreprise", "freelance"], "Devis A4 avec émetteur, client, tableau de prestations, total et conditions."),
    P("Devis — Encre", PRINT, devis, { pal: "ink", title: "DEVIS" }, ["devis", "document", "entreprise", "sobre"], "Devis A4 sobre noir et jaune, à adapter pour un artisan ou une agence."),
    P("Papier à en-tête — Indigo", PRINT, entete, { pal: "indigo" }, ["lettre", "en-tête", "papeterie", "entreprise"], "Papier à lettres A4 avec logo, coordonnées, zone de courrier et pied de page."),
    P("Papier à en-tête — Forêt", PRINT, entete, { pal: "forest" }, ["lettre", "en-tête", "papeterie", "entreprise"], "Papier à en-tête vert, prêt à imprimer pour une entreprise ou une association."),
    P("Flyer Salon de beauté — Rose", PRINT, flyerSalon, { pal: "rose" }, ["salon", "coiffure", "beauté", "flyer", "tarifs"], "Flyer A4 pour salon de coiffure et de beauté, avec liste de tarifs et contact."),
    P("Flyer Plat du jour — Sable", PRINT, flyerPlat, { pal: "sand" }, ["restaurant", "plat du jour", "flyer", "menu"], "Flyer A4 de restaurant : photo du plat, prix, menu du jour et livraison.")
  ]
};
