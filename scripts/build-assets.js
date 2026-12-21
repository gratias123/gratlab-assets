"use strict";
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { renderProduct, slug } = require("./assets/render");
const studio = require("./assets/studio-export");
const studioShell = require("../lib/studio");
const { text, rect, circle, PAL } = require("./assets/lib");
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "public", "demo");
const GROUPS = [
  require("./assets/icons").singles,
  require("./assets/mockups").list,
  require("./assets/studio6").list,
  require("./assets/studio5").list,
  require("./assets/studio4").list,
  require("./assets/studio3").list,
  require("./assets/studio2").list,
  require("./assets/studio").list
].map((g) => g.filter(Boolean));
function ordered() {
  const [singles, mockups, ...studios] = GROUPS;
  const show = [];
  const max = Math.max(...studios.map((g) => g.length));
  for (let i = 0; i < max; i++) for (const g of [studios[5], studios[4], studios[3], studios[2], studios[1], studios[0]]) if (g[i]) show.push(g[i]);
  return [...singles, ...mockups, ...show.reverse()];
}
function copyFonts() {
  const src = path.join(ROOT, "node_modules", "@fontsource-variable", "bricolage-grotesque", "files");
  const dst = path.join(ROOT, "public", "fonts");
  fs.mkdirSync(dst, { recursive: true });
  for (const f of ["bricolage-grotesque-latin-wght-normal.woff2", "bricolage-grotesque-latin-ext-wght-normal.woff2"]) {
    if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  }
}
async function ogImage(thumbs) {
  const W = 1200, H = 630;
  const p = PAL.indigo;
  const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${rect(0, 0, W, H, "#E4E8E2")}${rect(64, 64, 56, 56, "#E4007C", 12, 'opacity=".95"')}${rect(78, 78, 56, 56, "#00A3D9", 12, 'opacity=".95"')}${rect(92, 92, 56, 56, "#FFD200", 12, 'opacity=".95"')}${text("GratLab Assets", { x: 64, y: 330, fam: "brico", weight: 800, size: 96, fill: "#12202B" })}${text("Mockups, modèles et visuels", { x: 66, y: 400, fam: "brico", weight: 500, size: 40, fill: "#12202B" })}${text("PSD à calques, PNG et SVG à télécharger", { x: 66, y: 452, fam: "brico", weight: 500, size: 40, fill: "#12202B" })}${text("gratlab-assets.vercel.app", { x: 66, y: 560, fam: "brico", weight: 700, size: 30, fill: "#E4007C" })}</svg>`);
  const layers = [];
  const pos = [[760, 46, 190, 250], [930, 150, 220, 300], [760, 330, 200, 250]];
  for (let i = 0; i < 3 && i < thumbs.length; i++) {
    const [x, y, w, h] = pos[i];
    const t = await sharp(thumbs[i]).resize(w, h, { fit: "cover" }).composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="16" fill="#fff"/></svg>`), blend: "dest-in" }]).png().toBuffer();
    layers.push({ input: t, left: x, top: y });
  }
  await sharp(base).composite(layers).png().toFile(path.join(ROOT, "public", "og.png"));
}
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, "files"), { recursive: true });
  fs.mkdirSync(path.join(OUT, "thumbs"), { recursive: true });
  copyFonts();
  studio.copyStudioAssets(ROOT);
  const studioIndex = {};
  const only = process.env.STUDIO_ONLY ? process.env.STUDIO_ONLY.split(",") : null;
  const manifest = [];
  const thumbsForOg = [];
  for (const [title, category, fn, args, tags, desc, fmt] of ordered()) {
    const prod = fn(args);
    const format = fmt || (prod.layers.length > 1 && category !== "Motifs & Textures" && category !== "Arrière-plans" ? "psd" : "png");
    const name = slug(title);
    const r = await renderProduct(prod, format, name, OUT);
    if (!only || only.includes(name)) studioIndex[name] = await studio.emit({ prod, title, category, name, file: r.file, format, root: ROOT });
    const layerNote = format === "psd" ? ` Fichier PSD à ${r.layers.length} calque${r.layers.length > 1 ? "s" : ""} : ${r.layers.join(", ")}.` : "";
    const FN = { brico: "Bricolage Grotesque", serif: "DM Serif Display", bebas: "Bebas Neue", sans: "DM Sans", grot: "Space Grotesk", syne: "Syne" };
    const fontNote = format === "psd" && r.fonts && r.fonts.length ? ` Textes modifiables avec l’outil texte : installez les polices gratuites ${r.fonts.map((k) => FN[k] || k).join(", ")} (Google Fonts).` : "";
    manifest.push({
      title,
      category,
      tags,
      format,
      width: r.w,
      height: r.h,
      size: r.size,
      color: r.color,
      file_path: r.file,
      thumb_path: r.thumb,
      description: `${desc}${layerNote}${fontNote} ${r.w}×${r.h} px. Libre d’usage pour vos projets personnels et commerciaux.`
    });
    if (thumbsForOg.length < 3 && category === "Mockups") thumbsForOg.push(fs.readFileSync(path.join(OUT, "thumbs", `${name}.webp`)));
    console.log(`  ${format.toUpperCase().padEnd(3)} ${title}`);
  }
  fs.writeFileSync(path.join(ROOT, "lib", "studio-index.json"), JSON.stringify(studioIndex));
  studioShell.writeShell(ROOT);
  await ogImage(thumbsForOg);
  fs.writeFileSync(path.join(__dirname, "demo-manifest.json"), JSON.stringify(manifest, null, 1));
  console.log(`${manifest.length} produits générés dans public/demo`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
