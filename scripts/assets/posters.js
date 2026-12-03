"use strict";
const { text, rect, circle, PAL, paragraph, measure, rng } = require("./lib");
const { T, grad, radial, poly, line, star, rays, sparkle, ring, pill, fakeQr, avatar } = require("./kit");
const { drawPerson, SKIN } = require("./people");
const W = 1500, H = 2121;
const B = (s, o) => text(s, { fam: "bebas", ...o });
const S = (s, o) => text(s, { fam: "serif", ...o });
const G = (s, o) => text(s, { fam: "brico", ...o });
function festival({ pal }) {
  const p = PAL[pal], cx = W / 2;
  const names = ["Ang\xE9lique K.", "Sagbo Beat", "Mawuli", "Orchestre Zinsou", "DJ Ay\xE9l\xE9"];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 170) + radial("sun", p[2], p[1]),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Soleil", svg: rays(cx, 760, 1400, 36, p[2], 0.1) + circle(cx, 760, 470, "url(#sun)") + [380, 300, 220].map((r, i) => `<circle cx="${cx}" cy="760" r="${r}" fill="none" stroke="${p[3]}" stroke-width="3" opacity="${0.35 - i * 0.08}"/>`).join("") },
      { name: "Personnage", svg: drawPerson({ x: cx, y: 1290, s: 1.75, pose: "cheer", hair: "afro", top: "dress", topColor: p[3], skin: SKIN[3], accent: p[1], hairColor: "#150C0A" }) },
      { name: "Titre (modifiable)", svg: B("AFRO", { x: cx, y: 1500, size: 560, fill: p[3], anchor: "middle", ls: 6 }) + B("BEATS", { x: cx, y: 1830, size: 330, fill: p[2], anchor: "middle", ls: 24 }) + G("FESTIVAL INTERNATIONAL \xB7 4e \xC9DITION", { x: cx, y: 150, size: 34, weight: 700, fill: p[3], anchor: "middle", ls: 10 }) },
      { name: "Programmation", svg: rect(70, 1590, 340, 440, p[0], 0, 'opacity=".0"') + names.map((n, i) => T(n, { x: 90, y: 1650 + i * 56, size: 33, weight: 600, fill: p[3] })).join("") + T("SC\xC8NE PRINCIPALE", { x: 90, y: 1600, size: 22, weight: 700, fill: p[2], ls: 6 }) },
      { name: "Date & lieu", svg: rect(0, 1930, W, 191, p[3]) + B("18 \u2013 20 D\xC9CEMBRE", { x: 70, y: 2062, size: 128, fill: p[0] }) + T("Place de l\u2019Amazone \xB7 Cotonou", { x: W - 70, y: 2024, size: 34, weight: 700, fill: p[0], anchor: "end" }) + T("Billets d\xE8s 5 000 F \xB7 afrobeats.bj", { x: W - 70, y: 2072, size: 30, weight: 500, fill: p[1], anchor: "end" }) }
    ]
  };
}
function summit({ pal }) {
  const p = PAL[pal];
  const speakers = [["Afi Houngbo", "CTO \xB7 Kora Pay", SKIN[0], "afro"], ["Koffi Adjovi", "Ing\xE9nieur IA", SKIN[1], "short"], ["Mariam Sy", "Design lead", SKIN[2], "bun"], ["Yao Dossou", "Fondateur", SKIN[3], "short"]];
  const agenda = [["09:00", "Accueil et caf\xE9"], ["10:00", "Keynote : l\u2019IA au service des PME"], ["11:30", "Atelier : API de paiement mobile"], ["14:00", "Table ronde : financer sa start-up"], ["16:30", "D\xE9mos et networking"]];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) },
      { name: "Bloc couleur", svg: rect(0, 0, W, 980, p[0]) + circle(1290, 170, 330, p[1]) + circle(1290, 170, 215, p[0]) + circle(1290, 170, 100, p[2]) + rect(80, 120, 150, 14, p[2]) },
      { name: "Titre (modifiable)", svg: G("Cotonou", { x: 76, y: 470, size: 230, weight: 800, fill: p[3] }) + G("Tech", { x: 76, y: 690, size: 230, weight: 800, fill: p[2] }) + G("Summit 2027", { x: 80, y: 820, size: 120, weight: 500, fill: p[3] }) + T("Le rendez-vous des b\xE2tisseurs du num\xE9rique en Afrique de l\u2019Ouest", { x: 82, y: 910, size: 32, weight: 500, fill: p[3], opacity: 0.85 }) },
      { name: "Intervenants", svg: T("Intervenants", { x: 80, y: 1080, size: 44, weight: 800, fill: p[0], fam: "brico" }) + speakers.map((s, i) => {
        const x = 80 + i * 350;
        return avatar(x + 110, 1230, 110, { skin: s[2], bg: [p[1], p[2], p[1], p[2]][i], top: p[0], style: s[3] }) + T(s[0], { x, y: 1400, size: 32, weight: 800, fill: p[0] }) + T(s[1], { x, y: 1440, size: 25, weight: 500, fill: "#5B6670" });
      }).join("") },
      { name: "Programme", svg: T("Programme", { x: 80, y: 1560, size: 44, weight: 800, fill: p[0], fam: "brico" }) + agenda.map((a, i) => line(80, 1600 + i * 78, 1340, "#00000018") + T(a[0], { x: 80, y: 1650 + i * 78, size: 32, weight: 800, fill: p[1] }) + T(a[1], { x: 260, y: 1650 + i * 78, size: 32, weight: 500, fill: p[0] })).join("") },
      { name: "Infos pratiques", svg: rect(0, 2010, W, 111, p[0]) + T("12 mars 2027 \xB7 Palais des Congr\xE8s, Cotonou", { x: 80, y: 2077, size: 34, weight: 700, fill: p[3] }) + pill(1060, 2036, "summit.bj", p[2], p[0], { size: 30, h: 62, padX: 34 }).svg }
    ]
  };
}
function sale({ pal }) {
  const p = PAL[pal], cx = W / 2;
  return {
    w: W,
    h: H,
    defs: grad("g", p[1], p[0], 160),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + rays(cx, 1e3, 1700, 28, p[2], 0.1) },
      { name: "Formes", svg: circle(cx, 1040, 620, p[2]) + circle(cx, 1040, 560, "none", "") + ring(cx, 1040, 590, p[0], 6, 0.4) + [[200, 300, 50], [1300, 420, 36], [1250, 1750, 56], [190, 1640, 40]].map(([x, y, r]) => star(x, y, r, r * 0.45, 4, p[3])).join("") },
      { name: "\xC9tiquette", svg: `<g transform="rotate(-8 ${cx} 280)">` + rect(180, 190, 1140, 190, p[3], 18) + G("SOLDES D\u2019HIVER", { x: cx, y: 322, size: 112, weight: 800, fill: p[0], anchor: "middle" }) + "</g>" },
      { name: "Remise (modifiable)", svg: B("-50%", { x: cx, y: 1290, size: 640, fill: p[0], anchor: "middle" }) + G("jusqu\u2019\xE0", { x: cx, y: 720, size: 72, weight: 700, fill: p[0], anchor: "middle" }) },
      { name: "Texte secondaire", svg: G("sur toute la boutique", { x: cx, y: 1490, size: 70, weight: 800, fill: p[0], anchor: "middle" }) + G("+ livraison offerte d\xE8s 30 000 F", { x: cx, y: 1780, size: 44, weight: 700, fill: p[3], anchor: "middle" }) },
      { name: "Bas de page", svg: rect(0, 1890, W, 231, p[0]) + T("Du 1er au 15 d\xE9cembre \xB7 en magasin et en ligne", { x: cx, y: 1990, size: 44, weight: 700, fill: p[3], anchor: "middle" }) + T("Maison K\xE8mi \xB7 Cotonou \xB7 Porto-Novo \xB7 kemi.bj", { x: cx, y: 2050, size: 32, weight: 500, fill: p[2], anchor: "middle" }) }
    ]
  };
}
function opening({ pal }) {
  const p = PAL[pal], cx = W / 2;
  const arch = `M${cx - 480} 1100 V620 a480 480 0 0 1 960 0 V1100Z`;
  return {
    w: W,
    h: H,
    defs: `<clipPath id="arch"><path d="${arch}"/></clipPath>` + grad("g", p[2], p[1], 180),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + rect(50, 50, W - 100, H - 100, "none", 0, `stroke="${p[0]}" stroke-width="3"`) + rect(68, 68, W - 136, H - 136, "none", 0, `stroke="${p[0]}" stroke-width="1.5"`) },
      { name: "Arche", svg: `<path d="${arch}" fill="url(#g)"/><g clip-path="url(#arch)">${circle(cx, 760, 330, p[0], 'opacity=".12"')}${rays(cx, 1100, 900, 18, p[3], 0.12, -Math.PI)}<path d="M${cx - 480} 1100 Q${cx} 1000 ${cx + 480} 1100 V1110 H${cx - 480}Z" fill="${p[0]}"/></g>` },
      { name: "Illustration", svg: `<g transform="translate(${cx} 930)"><ellipse cx="0" cy="40" rx="300" ry="46" fill="${p[0]}" opacity=".25"/><path d="M-260 -30 H260 Q250 150 0 170 Q-250 150 -260 -30Z" fill="${p[3]}"/><path d="M-260 -30 H260" stroke="${p[0]}" stroke-width="8"/>${[[-120, -90, 62], [20, -120, 76], [150, -84, 56], [-30, -60, 50]].map(([x, y, r], i) => circle(x, y, r, [p[1], p[0], p[2], p[1]][i])).join("")}${[-80, 0, 80].map((x) => `<path d="M${x} -170 q-22 -46 0 -90 q22 -44 0 -90" fill="none" stroke="${p[3]}" stroke-width="9" stroke-linecap="round" opacity=".8"/>`).join("")}</g>` },
      { name: "Titre (modifiable)", svg: T("NOUVELLE ADRESSE \xB7 CUISINE B\xC9NINOISE", { x: cx, y: 1250, size: 28, weight: 700, fill: p[1], anchor: "middle", ls: 9 }) + S("Grande", { x: cx, y: 1430, size: 190, fill: p[0], anchor: "middle" }) + S("ouverture", { x: cx, y: 1610, size: 190, fill: p[0], anchor: "middle" }) },
      { name: "Infos", svg: line(cx - 80, 1680, 160, p[1], 4) + T("Samedi 20 d\xE9cembre \xE0 partir de 11 h", { x: cx, y: 1760, size: 44, weight: 700, fill: p[0], anchor: "middle" }) + T("Chez Mama Ayaba \xB7 Rue des Cocotiers, Porto-Novo", { x: cx, y: 1820, size: 34, weight: 500, fill: "#5B6670", anchor: "middle" }) + T("D\xE9gustation offerte \xB7 R\xE9servation : +229 01 97 00 00 00", { x: cx, y: 1900, size: 32, weight: 600, fill: p[1], anchor: "middle" }) }
    ]
  };
}
function expo({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) },
      { name: "Composition", svg: rect(0, 0, 750, 750, p[1]) + `<path d="M750 0 A750 750 0 0 1 0 750 H750Z" fill="${p[0]}" transform="translate(0 0)"/>` + circle(1125, 375, 375, p[2]) + rect(750, 750, 750, 375, p[0]) + `<path d="M0 1125 H750 V750 A375 375 0 0 0 0 1125Z" fill="${p[2]}"/>` + circle(375, 1312, 187, p[1]) + rect(750, 1125, 375, 375, p[1]) + rect(1125, 1125, 375, 375, p[2]) + circle(1312, 1312, 150, p[3]) },
      { name: "Titre (modifiable)", svg: text("Formes", { x: 66, y: 1760, fam: "syne", weight: 800, size: 200, fill: p[0] }) + text("vivantes", { x: 66, y: 1930, fam: "syne", weight: 800, size: 150, fill: p[1] }) },
      { name: "Informations", svg: T("Exposition collective", { x: 70, y: 2e3, size: 34, weight: 700, fill: p[0] }) + T("14 artistes du B\xE9nin, du Togo et du Ghana", { x: 70, y: 2044, size: 28, weight: 500, fill: "#5B6670" }) + T("Du 5 au 28 f\xE9vrier 2027", { x: 1430, y: 1990, size: 36, weight: 800, fill: p[0], anchor: "end" }) + T("Fondation Zinsou, Cotonou", { x: 1430, y: 2036, size: 30, weight: 500, fill: p[0], anchor: "end" }) + T("Entr\xE9e libre \xB7 mardi\u2013dimanche \xB7 10 h \u2013 18 h", { x: 1430, y: 2080, size: 26, weight: 500, fill: "#5B6670", anchor: "end" }) + T("GRATLAB GALERIE", { x: 70, y: 2070, size: 22, weight: 700, fill: p[1], ls: 8 }) }
    ]
  };
}
function enrol({ pal }) {
  const p = PAL[pal];
  const lines = ["D\xE9veloppement web et mobile", "Design graphique et UI/UX", "Maintenance informatique et r\xE9seaux", "Marketing digital"];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 150),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[3]) + rect(0, 0, W, 1250, "url(#g)") + `<path d="M0 1180 Q${W / 2} 1330 ${W} 1180 V1250 H0Z" fill="${p[3]}"/>` },
      { name: "Formes", svg: circle(1220, 280, 300, p[2], 'opacity=".25"') + circle(260, 1e3, 200, p[2], 'opacity=".2"') + [[1330, 760], [1300, 260], [1180, 1e3]].map(([x, y]) => sparkle(x, y, 38, p[3], 0.9)).join("") },
      { name: "Personnages", svg: drawPerson({ x: 520, y: 1230, s: 1.6, pose: "wave", hair: "braids", top: "long", topColor: p[3], bottomColor: p[0], skin: SKIN[1] }) + drawPerson({ x: 1e3, y: 1230, s: 1.55, pose: "tablet", hair: "afro", top: "tee", topColor: p[2], bottomColor: p[0], skin: SKIN[0], accent: p[1], flip: true }) },
      { name: "Titre (modifiable)", svg: G("Inscriptions", { x: 76, y: 230, size: 150, weight: 800, fill: p[3] }) + G("ouvertes", { x: 76, y: 380, size: 150, weight: 800, fill: p[2] }) + T("Ann\xE9e scolaire 2027 \u2013 2028", { x: 80, y: 450, size: 38, weight: 600, fill: p[3] }) },
      { name: "Fili\xE8res", svg: T("Nos fili\xE8res", { x: 80, y: 1430, size: 46, weight: 800, fill: p[0], fam: "brico" }) + lines.map((l, i) => circle(100, 1496 + i * 76, 14, p[1]) + T(l, { x: 135, y: 1508 + i * 76, size: 36, weight: 600, fill: p[0] })).join("") },
      { name: "Contact", svg: rect(0, 1880, W, 241, p[0]) + pill(80, 1930, "Inscrivez-vous maintenant", p[2], p[0], { size: 36, h: 96, padX: 44 }).svg + T("+229 01 97 00 00 00 \xB7 inscription@ecole.bj", { x: 80, y: 2084, size: 30, weight: 500, fill: p[3] }) + fakeQr(1250, 1920, 170, p[0], 9, p[3]) }
    ]
  };
}
function praise({ pal }) {
  const p = PAL[pal], cx = W / 2;
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 180) + radial("glow", p[2], "rgba(0,0,0,0)"),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Lumi\xE8re", svg: rays(cx, 820, 1600, 24, p[2], 0.14) + circle(cx, 820, 520, "url(#glow)", 'opacity=".9"') + ring(cx, 820, 300, p[2], 3, 0.6) + ring(cx, 820, 380, p[2], 2, 0.35) },
      { name: "Personnage", svg: drawPerson({ x: cx, y: 1235, s: 1.5, pose: "cheer", hair: "afro", top: "boubou", topColor: p[0], bottomColor: p[0], skin: SKIN[3], accent: p[2], hairColor: "#0b0710" }) + [[260, 400], [1240, 520], [330, 1e3], [1180, 1050], [700, 320]].map(([x, y]) => sparkle(x, y, 30, p[2], 0.9)).join("") },
      { name: "Titre (modifiable)", svg: T("NUIT DE LOUANGE ET D\u2019ADORATION", { x: cx, y: 1320, size: 34, weight: 700, fill: p[2], anchor: "middle", ls: 8 }) + S("Soleil", { x: cx, y: 1530, size: 250, fill: p[3], anchor: "middle" }) + S("d\u2019esp\xE9rance", { x: cx, y: 1730, size: 170, fill: p[3], anchor: "middle" }) },
      { name: "Informations", svg: line(cx - 90, 1800, 180, p[2], 4) + T("Vendredi 12 d\xE9cembre \xB7 18 h 30", { x: cx, y: 1890, size: 46, weight: 700, fill: p[3], anchor: "middle" }) + T("\xC9glise \xC9vang\xE9lique, Akpakpa \xB7 Cotonou", { x: cx, y: 1950, size: 34, weight: 500, fill: p[2], anchor: "middle" }) + T("Entr\xE9e libre \xB7 chorales invit\xE9es", { x: cx, y: 2010, size: 30, weight: 500, fill: p[3], anchor: "middle", opacity: 0.8 }) }
    ]
  };
}
function fitness({ pal }) {
  const p = PAL[pal];
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], p[1], 120),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") },
      { name: "Bandes", svg: [0, 1, 2, 3].map((i) => poly([[-100 + i * 380, H], [260 + i * 380, 0], [420 + i * 380, 0], [60 + i * 380, H]], i % 2 ? p[2] : p[3], 'opacity=".12"')).join("") + circle(980, 760, 520, p[2], 'opacity=".9"') },
      { name: "Personnage", svg: drawPerson({ x: 1130, y: 1640, s: 1.95, pose: "cheer", hair: "fade", top: "tee", topColor: p[3], bottomColor: p[0], skin: SKIN[3], accent: p[1], shoe: p[1] }) },
      { name: "Titre (modifiable)", svg: B("BOUGE", { x: 60, y: 500, size: 380, fill: p[3] }) + B("TON", { x: 60, y: 820, size: 380, fill: p[2] }) + B("CORPS", { x: 60, y: 1140, size: 380, fill: p[3] }) },
      { name: "Offre", svg: rect(0, 1680, W, 441, p[0]) + B("30 JOURS POUR COMMENCER", { x: 70, y: 1830, size: 130, fill: p[3] }) + T("Coaching, cardio et renforcement \xB7 tous niveaux", { x: 74, y: 1904, size: 36, weight: 500, fill: p[2] }) + pill(70, 1950, "S\xE9ance d\u2019essai offerte", p[2], p[0], { size: 36, h: 92, padX: 44 }).svg + T("FitLab Cotonou \xB7 +229 01 97 00 00 00", { x: W - 70, y: 2010, size: 30, weight: 600, fill: p[3], anchor: "end" }) }
    ]
  };
}
function hiring({ pal }) {
  const p = PAL[pal];
  const jobs = ["D\xE9veloppeur\xB7se front-end", "Designer UI/UX", "Community manager", "Responsable commercial\xB7e"];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[0]) },
      { name: "Formes", svg: circle(1200, 380, 520, p[1]) + circle(250, 1050, 260, p[2], 'opacity=".28"') + rect(80, 150, 180, 16, p[2]) },
      { name: "\xC9quipe", svg: drawPerson({ x: 400, y: 1400, s: 1.3, pose: "point", hair: "bun", top: "jacket", topColor: p[3], bottomColor: p[0], skin: SKIN[2] }) + drawPerson({ x: 760, y: 1400, s: 1.42, pose: "hip", hair: "afro", top: "dress", topColor: p[2], skin: SKIN[0], accent: p[3] }) + drawPerson({ x: 1110, y: 1400, s: 1.3, pose: "hold", hair: "short", top: "long", topColor: p[1], bottomColor: p[3], skin: SKIN[4], flip: true }) },
      { name: "Titre (modifiable)", svg: B("NOUS", { x: 70, y: 420, size: 300, fill: p[3] }) + B("RECRUTONS", { x: 70, y: 690, size: 300, fill: p[2] }) },
      { name: "Postes", svg: rect(0, 1400, W, 721, p[3]) + T("Postes ouverts", { x: 80, y: 1480, size: 50, weight: 800, fill: p[0], fam: "brico" }) + jobs.map((j, i) => rect(80, 1530 + i * 94, 1340, 74, p[2], 37, 'opacity=".35"') + T(j, { x: 120, y: 1580 + i * 94, size: 34, weight: 700, fill: p[0] }) + T("CDI \xB7 Cotonou", { x: 1380, y: 1580 + i * 94, size: 26, weight: 600, fill: p[0], anchor: "end" })).join("") + pill(80, 1940, "Postulez avant le 31 janvier", p[1], p[3], { size: 34, h: 90, padX: 44 }).svg + T("emploi@entreprise.bj", { x: 1420, y: 1996, size: 32, weight: 600, fill: p[0], anchor: "end" }) }
    ]
  };
}
function hackathon({ pal }) {
  const p = PAL[pal], r = rng(21);
  let code = "";
  const words = ["const", "async", "await", "return", "import", "fetch", "build", "deploy", "ship", "commit"];
  for (let i = 0; i < 26; i++) {
    const x = 70 + i % 2 * 700, y = 1020 + Math.floor(i / 2) * 44;
    code += T(`${words[Math.floor(r() * 10)]} ${words[Math.floor(r() * 10)]}(${i + 1})`, { x, y, size: 26, weight: 500, fill: p[1], opacity: 0.35 + r() * 0.4, fam: "grot" });
  }
  return {
    w: W,
    h: H,
    defs: grad("g", p[0], "#05060d", 180),
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, "url(#g)") + Array.from({ length: 12 }, (_, i) => rect(0, 90 + i * 170, W, 1.5, p[1], 0, 'opacity=".12"')).join("") },
      { name: "Code d\xE9coratif", svg: code },
      { name: "\xC9clat", svg: circle(1180, 420, 420, p[1], 'opacity=".22"') + ring(1180, 420, 300, p[2], 3, 0.7) + ring(1180, 420, 220, p[2], 2, 0.5) + `<path d="M1090 360 l-90 60 90 60 M1270 360 l90 60 -90 60 M1210 330 l-60 180" fill="none" stroke="${p[3]}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>` },
      { name: "Titre (modifiable)", svg: T("HACKATHON 24 H \xB7 COTONOU", { x: 80, y: 190, size: 34, weight: 700, fill: p[2], ls: 8, fam: "grot" }) + text("Nuit", { x: 70, y: 740, fam: "grot", weight: 700, size: 330, fill: p[3] }) + text("du code", { x: 70, y: 960, fam: "grot", weight: 700, size: 250, fill: p[1] }) },
      { name: "Informations", svg: rect(60, 1700, 1380, 340, p[0], 24, `stroke="${p[1]}" stroke-width="3"`) + T("$ rejoindre --\xE9quipe 4", { x: 110, y: 1790, size: 40, weight: 700, fill: p[2], fam: "grot" }) + T("Samedi 14 \u2013 dimanche 15 mars \xB7 B\xE9nin Digital Hub", { x: 110, y: 1860, size: 34, weight: 500, fill: p[3] }) + T("Prix : 1 500 000 F \xB7 mentors \xB7 repas offerts", { x: 110, y: 1914, size: 30, weight: 500, fill: p[3], opacity: 0.8 }) + pill(110, 1950, "Inscription gratuite", p[1], p[0], { size: 30, h: 62, padX: 34 }).svg + fakeQr(1240, 1760, 160, p[3], 5, p[0]) }
    ]
  };
}
function fair({ pal }) {
  const p = PAL[pal], t = 150;
  let tile = "";
  [[0, 0], [t, 0], [t / 2, t / 2], [0, t], [t, t]].forEach(([x, y]) => {
    [66, 48, 30, 12].forEach((r, i) => {
      tile += `<path d="M${x - r} ${y} a${r} ${r} 0 0 1 ${2 * r} 0Z" fill="${[p[1], p[3], p[2], p[0]][i]}"/>`;
    });
  });
  return {
    w: W,
    h: H,
    defs: `<pattern id="wax" width="${t}" height="${t}" patternUnits="userSpaceOnUse">${tile}</pattern>`,
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[0]) },
      { name: "Motif wax", svg: rect(0, 0, W, 330, "url(#wax)") + rect(0, H - 330, W, 330, "url(#wax)") },
      { name: "Panneau", svg: rect(110, 250, W - 220, H - 500, p[3], 36) + rect(150, 290, W - 300, H - 580, "none", 24, `stroke="${p[1]}" stroke-width="5"`) },
      { name: "Titre (modifiable)", svg: T("GRANDE FOIRE", { x: W / 2, y: 520, size: 48, weight: 800, fill: p[1], anchor: "middle", ls: 14 }) + S("Artisans", { x: W / 2, y: 760, size: 240, fill: p[0], anchor: "middle" }) + S("d\u2019Afrique", { x: W / 2, y: 960, size: 200, fill: p[0], anchor: "middle" }) + line(W / 2 - 120, 1030, 240, p[1], 6) },
      { name: "D\xE9tails", svg: [["Tissage & wax", "Maroquinerie", "Poterie & bijoux"], ["Cuisine du terroir", "Musique live", "Ateliers enfants"]].map((col, c) => col.map((x, i) => circle(260 + c * 520, 1190 + i * 90, 14, p[1]) + T(x, { x: 295 + c * 520, y: 1204 + i * 90, size: 38, weight: 600, fill: p[0] })).join("")).join("") + T("Du 2 au 4 janvier \xB7 Place du March\xE9, Ouidah", { x: W / 2, y: 1620, size: 44, weight: 800, fill: p[0], anchor: "middle" }) + T("Entr\xE9e 500 F \xB7 gratuit pour les moins de 12 ans", { x: W / 2, y: 1680, size: 32, weight: 500, fill: "#5B6670", anchor: "middle" }) }
    ]
  };
}
function typo({ pal }) {
  const p = PAL[pal];
  const words = ["CR\xC9E", "OSE", "PARTAGE", "RECOMMENCE"];
  return {
    w: W,
    h: H,
    defs: "",
    layers: [
      { name: "Fond", svg: rect(0, 0, W, H, p[0]) },
      { name: "Motif", svg: Array.from({ length: 9 }, (_, i) => circle(1250, 250 + i * 40, 200 + i * 40, "none", `stroke="${p[1]}" stroke-width="2" opacity="${0.5 - i * 0.04}"`)).join("") },
      { name: "Mots (modifiables)", svg: words.map((w, i) => B(w, { x: 60, y: 420 + i * 400, size: i === 3 ? 330 : 520, fill: [p[3], p[1], p[2], p[3]][i] })).join("") },
      { name: "Signature", svg: rect(60, 2010, 90, 8, p[2]) + T("GratLab Studio \xB7 affiche n\xB0 07", { x: 170, y: 2024, size: 26, weight: 700, fill: p[3], ls: 4 }) + T("gratlab-assets.vercel.app", { x: W - 60, y: 2024, size: 26, weight: 600, fill: p[2], anchor: "end" }) }
    ]
  };
}
const L = (title, fn, pal, tags, desc) => [title, "Print & papeterie", fn, { pal }, tags, desc];
module.exports = {
  list: [
    L("Affiche Festival \u2014 Afro Beats", festival, "sunset", ["affiche", "festival", "concert", "musique", "a3"], "Affiche A3 de festival : soleil, personnage en f\xEAte, titre g\xE9ant, programmation et bandeau de date. Tout est modifiable."),
    L("Affiche Conf\xE9rence \u2014 Tech Summit", summit, "indigo", ["affiche", "conf\xE9rence", "tech", "\xE9v\xE9nement", "programme"], "Affiche de conf\xE9rence avec bloc titre, quatre intervenants, programme horaire et bandeau d\u2019informations."),
    L("Affiche Soldes \u2014 Moins 50 %", sale, "rose", ["affiche", "soldes", "promotion", "boutique", "remise"], "Affiche promotionnelle \xE0 fort impact : remise g\xE9ante, \xE9tiquette inclin\xE9e, rayons et sac. Id\xE9ale pour vitrines."),
    L("Affiche Grande ouverture \u2014 Restaurant", opening, "sand", ["affiche", "inauguration", "restaurant", "ouverture", "\xE9l\xE9gant"], "Affiche d\u2019inauguration \xE9l\xE9gante avec arche illustr\xE9e, typographie \xE0 empattements et informations pratiques."),
    L("Affiche Exposition \u2014 Formes vivantes", expo, "ocean", ["affiche", "exposition", "art", "galerie", "grille"], "Affiche d\u2019exposition \xE0 composition g\xE9om\xE9trique sur grille, typographie Syne et bloc d\u2019informations align\xE9."),
    L("Affiche Inscriptions \u2014 Rentr\xE9e scolaire", enrol, "forest", ["affiche", "inscription", "\xE9cole", "rentr\xE9e", "formation"], "Affiche d\u2019inscriptions avec deux \xE9l\xE8ves illustr\xE9s, liste des fili\xE8res, bouton d\u2019appel et code QR \xE0 remplacer."),
    L("Affiche Louange \u2014 Soleil d\u2019esp\xE9rance", praise, "lilac", ["affiche", "\xE9glise", "concert", "louange", "soir\xE9e"], "Affiche de soir\xE9e de louange : rayons de lumi\xE8re, mains lev\xE9es, titre en capitales et en serif."),
    L("Affiche Fitness \u2014 Bouge ton corps", fitness, "sunset", ["affiche", "sport", "fitness", "salle", "coaching"], "Affiche sportive tr\xE8s \xE9nergique : bandes diagonales, personnage en mouvement, typographie condens\xE9e g\xE9ante."),
    L("Affiche Recrutement \u2014 Nous recrutons", hiring, "ocean", ["affiche", "recrutement", "emploi", "offre", "\xE9quipe"], "Affiche de recrutement avec trois coll\xE8gues illustr\xE9s, liste de postes et bouton de candidature."),
    L("Affiche Hackathon \u2014 Nuit du code", hackathon, "forest", ["affiche", "hackathon", "code", "d\xE9veloppeur", "tech"], "Affiche de hackathon \xE0 l\u2019esth\xE9tique terminal : lignes de code, symbole </>, bloc d\u2019inscription et code QR."),
    L("Affiche Foire artisanale \u2014 Wax", fair, "sunset", ["affiche", "foire", "artisanat", "wax", "march\xE9"], "Affiche de foire avec bandeaux de motif wax en haut et en bas, panneau central en serif et programme."),
    L("Affiche Typographique \u2014 Cr\xE9e, ose", typo, "rose", ["affiche", "typographie", "motivation", "mur", "poster"], "Poster typographique en capitales condens\xE9es g\xE9antes, avec cercles concentriques et signature."),
    L("Affiche Festival \u2014 Nuit indigo", festival, "indigo", ["affiche", "festival", "concert", "nuit", "a3"], "Version indigo de l\u2019affiche de festival, pour soir\xE9es \xE9lectro, jazz ou lancements de marque."),
    L("Affiche Conf\xE9rence \u2014 Sommet vert", summit, "forest", ["affiche", "conf\xE9rence", "agritech", "\xE9v\xE9nement", "programme"], "Version verte de l\u2019affiche de conf\xE9rence, pour salons agricoles, \xE9cologie et d\xE9veloppement durable."),
    L("Affiche Soldes \u2014 Vente flash oc\xE9an", sale, "ocean", ["affiche", "soldes", "promotion", "vente flash", "boutique"], "Version bleue de l\u2019affiche promotionnelle, pour vente flash, d\xE9stockage ou ouverture de boutique."),
    L("Affiche Grande ouverture \u2014 Rose", opening, "rose", ["affiche", "ouverture", "p\xE2tisserie", "caf\xE9", "\xE9l\xE9gant"], "Version rose de l\u2019affiche d\u2019inauguration, pour salon de th\xE9, p\xE2tisserie, institut ou boutique."),
    L("Affiche Exposition \u2014 Soleil levant", expo, "sunset", ["affiche", "exposition", "art", "mus\xE9e", "couleurs"], "Version chaude de l\u2019affiche d\u2019exposition, tr\xE8s graphique, pour galeries et festivals d\u2019art."),
    L("Affiche Inscriptions \u2014 Rose", enrol, "rose", ["affiche", "inscription", "universit\xE9", "formation", "campus"], "Version rose de l\u2019affiche d\u2019inscriptions pour centre de formation, \xE9cole priv\xE9e ou universit\xE9."),
    L("Affiche Louange \u2014 Oc\xE9an", praise, "ocean", ["affiche", "\xE9glise", "conf\xE9rence", "jeunesse", "soir\xE9e"], "Version bleue de l\u2019affiche de louange, pour veill\xE9es, retraites et concerts de chorale."),
    L("Affiche Fitness \u2014 Bleu intense", fitness, "ocean", ["affiche", "sport", "gym", "course", "coaching"], "Version bleue de l\u2019affiche sportive, pour salle de sport, marathon ou club de football."),
    L("Affiche Recrutement \u2014 Rose", hiring, "rose", ["affiche", "recrutement", "emploi", "agence", "offre"], "Version rose de l\u2019affiche de recrutement pour agences, start-up et commerces."),
    L("Affiche Hackathon \u2014 Violet", hackathon, "lilac", ["affiche", "hackathon", "ia", "d\xE9veloppeur", "concours"], "Version violette de l\u2019affiche de hackathon, pour concours d\u2019IA, jeux vid\xE9o et start-up weekends."),
    L("Affiche Foire artisanale \u2014 Indigo", fair, "indigo", ["affiche", "foire", "indigo", "artisanat", "culture"], "Version indigo de l\u2019affiche de foire, pour salons d\u2019artisanat, f\xEAtes culturelles et march\xE9s de cr\xE9ateurs."),
    L("Affiche Typographique \u2014 Indigo", typo, "indigo", ["affiche", "typographie", "bureau", "inspiration", "poster"], "Poster typographique indigo \xE0 imprimer pour bureau, atelier ou salle de classe.")
  ]
};
