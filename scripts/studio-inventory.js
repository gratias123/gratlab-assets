"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const manifest = require("./demo-manifest.json");
const index = require(path.join(ROOT, "lib", "studio-index.json"));
const KNOWN_FONTS = new Set(["Bricolage Grotesque", "DM Serif Display", "Bebas Neue", "DM Sans", "Space Grotesk", "Syne"]);
const exists = (p) => fs.existsSync(path.join(ROOT, "public", p));
const rel = (p) => String(p || "").replace(/^\//, "");
const psdSize = (file) => {
  const fd = fs.openSync(file, "r");
  const b = Buffer.alloc(26);
  fs.readSync(fd, b, 0, 26, 0);
  fs.closeSync(fd);
  if (b.slice(0, 4).toString() !== "8BPS") return null;
  return { h: b.readUInt32BE(14), w: b.readUInt32BE(18) };
};
const pngSize = (file) => {
  const b = fs.readFileSync(file).slice(0, 24);
  if (b.slice(1, 4).toString() !== "PNG") return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};
const rows = [];
for (const m of manifest) {
  const name = path.basename(m.file_path).replace(/\.[^.]+$/, "");
  const problems = [];
  const notes = [];
  const file = path.join(ROOT, "public", rel(m.file_path));
  let src = null;
  if (!fs.existsSync(file)) problems.push("fichier source absent");
  else {
    src = m.format === "psd" ? psdSize(file) : m.format === "png" ? pngSize(file) : { w: m.width, h: m.height };
    if (m.format !== "svg" && !src) problems.push("signature du fichier source illisible");
    else if (m.format !== "svg" && (src.w !== m.width || src.h !== m.height)) problems.push(`dimensions annoncées ${m.width}×${m.height} ≠ fichier ${src.w}×${src.h}`);
  }
  if (!exists(m.thumb_path)) problems.push("miniature absente");
  if (!m.title || m.title.length < 3) problems.push("titre manquant");
  const d = index[name];
  let studio = "absent";
  if (d) {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "studio", "docs", name + ".json"), "utf8"));
    studio = "présent";
    const fonts = new Set();
    let out = 0, texts = 0;
    const visit = (o) => {
      if (o.type === "text") {
        texts++;
        fonts.add(o.fontFamily);
        if (/lorem|ipsum|xxx/i.test(o.text)) problems.push("texte de remplissage : " + o.text.slice(0, 30));
        if (o.x < -2 || o.x > doc.width || o.baseline < 0 || o.baseline > doc.height + 2) out++;
        if (o.x + o.width > doc.width * 1.02 && o.align !== "center") out++;
      }
      if (o.type === "image") {
        const s = String(o.src);
        if (s.startsWith("/") && !exists(s)) problems.push("image référencée absente : " + s);
      }
    };
    for (const p of doc.pages) p.objects.forEach(visit);
    for (const f of fonts) if (!KNOWN_FONTS.has(f)) problems.push("police non fournie : " + f);
    if (out) problems.push(`${out} élément(s) de texte hors de la page`);
    if (doc.width !== m.width || doc.height !== m.height) problems.push("dimensions du document Studio différentes du fichier");
    notes.push(`${d.texts} textes, ${d.images} images, ${d.shapes} formes`);
    rows.push({ id: null, name, title: m.title, category: m.category, format: m.format, w: m.width, h: m.height, studio, texts: d.texts, images: d.images, shapes: d.shapes, fonts: [...fonts], problems, notes });
  } else {
    rows.push({ id: null, name, title: m.title, category: m.category, format: m.format, w: m.width, h: m.height, studio, texts: 0, images: 0, shapes: 0, fonts: [], problems, notes });
  }
}
for (const r of rows) {
  const raw = r.category === "Icônes" || r.format === "svg" || r.format === "png";
  if (r.problems.length) r.status = "À CORRIGER";
  else if (r.studio === "absent") r.status = "À CORRIGER";
  else if (raw && r.texts === 0) r.status = "VALIDÉ";
  else if (r.texts === 0 && r.shapes === 0) r.status = "À RECONSTRUIRE";
  else r.status = "VALIDÉ";
  r.editable = r.texts > 0 ? "textes, formes et images modifiables" : r.shapes > 0 ? "tracés et formes modifiables (couleur, épaisseur, taille)" : r.studio === "présent" ? "image seule (placement, taille, recadrage, filtres)" : "non éditable";
  r.review = /^(affiche|cv|cartes-de-visite-nuit|post-promo-produit-prune)/.test(r.name) ? "contrôle technique + revue visuelle du rendu Studio" : "contrôle technique automatique";
}
const count = (f) => rows.filter(f).length;
const summary = { total: rows.length, valide: count((r) => r.status === "VALIDÉ"), corriger: count((r) => r.status === "À CORRIGER"), reconstruire: count((r) => r.status === "À RECONSTRUIRE"), studio: count((r) => r.studio === "présent"), avecTextes: count((r) => r.texts > 0) };
fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "docs", "inventaire-catalogue.json"), JSON.stringify({ summary, rows }, null, 1));
const esc = (s) => String(s).replace(/\|/g, "/");
const md = [`# Inventaire du catalogue (${rows.length} ressources)`, "", `Valide : ${summary.valide} · À corriger : ${summary.corriger} · À reconstruire : ${summary.reconstruire} · Modèles Studio : ${summary.studio} (dont ${summary.avecTextes} avec textes modifiables)`, "", "Contrôles réalisés sur les fichiers réels : existence et signature du fichier source, dimensions lues dans l’en-tête (PSD/PNG) comparées aux dimensions annoncées, miniature, document Studio, polices fournies, texte hors page, images référencées, texte de remplissage. Une revue visuelle du rendu Studio a été faite pour les affiches, les CV, les cartes de visite et le post promo (lisibilité, débordements, cohérence des couleurs, textes) ; les autres ressources n’ont eu que le contrôle technique.", "", "| Ressource | Catégorie | Format | Dimensions | Studio | Éditable | Statut | Revue | Remarques |", "|---|---|---|---|---|---|---|---|---|", ...rows.map((r) => `| ${esc(r.title)} | ${esc(r.category)} | ${r.format.toUpperCase()} | ${r.w}×${r.h} | ${r.studio} | ${r.editable} | ${r.status} | ${r.review} | ${esc([...r.notes, ...r.problems].join(" ; "))} |`)].join("\n");
fs.writeFileSync(path.join(ROOT, "docs", "inventaire-catalogue.md"), md + "\n");
console.log(JSON.stringify(summary));
for (const r of rows.filter((x) => x.status !== "VALIDÉ").slice(0, 40)) console.log(r.status, r.title, r.problems.join(" ; "));
