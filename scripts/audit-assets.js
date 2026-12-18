"use strict";
const fs = require("fs");
const path = require("path");
const { readPsd } = require("ag-psd");
const manifest = require("./demo-manifest.json");
const root = path.join(__dirname, "..", "public");
const problems = [];
const bad = (a, msg) => problems.push(`${a.title}: ${msg}`);
const seen = new Map();
for (const a of manifest) {
  const file = path.join(root, a.file_path);
  const thumb = path.join(root, a.thumb_path);
  if (seen.has(a.file_path)) bad(a, "fichier en double avec " + seen.get(a.file_path));
  seen.set(a.file_path, a.title);
  if (!/^\/demo\/files\/[a-z0-9-]+\.[a-z]+$/.test(a.file_path)) bad(a, "nom de fichier non propre");
  if (!a.file_path.endsWith("." + a.format)) bad(a, "extension différente du format annoncé");
  if (!fs.existsSync(file)) { bad(a, "fichier absent"); continue; }
  if (!fs.existsSync(thumb)) bad(a, "miniature absente");
  const buf = fs.readFileSync(file);
  if (buf.length !== a.size) bad(a, `poids annoncé ${a.size} ≠ réel ${buf.length}`);
  if (a.format === "psd") {
    if (buf.toString("latin1", 0, 4) !== "8BPS") { bad(a, "signature PSD invalide"); continue; }
    let psd;
    try { psd = readPsd(buf, { skipCompositeImageData: true, skipLayerImageData: true, skipThumbnail: true }); } catch (e) { bad(a, "PSD illisible : " + e.message); continue; }
    if (psd.width !== a.width || psd.height !== a.height) bad(a, `dimensions ${psd.width}×${psd.height} ≠ ${a.width}×${a.height}`);
    const n = (psd.children || []).length;
    const m = /PSD à (\d+) calques?/.exec(a.description);
    if (m && Number(m[1]) !== n) bad(a, `calques annoncés ${m[1]} ≠ réels ${n}`);
    const names = (psd.children || []).map((l) => l.name);
    const list = (/calques? : ([^.]+)\./.exec(a.description) || [])[1];
    if (list) {
      const announced = list.split(", ").map((s) => s.replace(/ \((modifiable|à personnaliser)\)$/, ""));
      const real = names.map((s) => s.replace(/ \((modifiable|à personnaliser)\)$/, ""));
      if (announced.join("|") !== real.join("|")) bad(a, "noms de calques différents de la description");
    }
  }
}
const titles = new Map();
for (const a of manifest) titles.set(a.title, (titles.get(a.title) || 0) + 1);
for (const [t, n] of titles) if (n > 1) problems.push(`titre en double : ${t}`);
console.log(`${manifest.length} ressources contrôlées, ${problems.length} problème(s)`);
problems.slice(0, 40).forEach((p) => console.log(" - " + p));
process.exit(problems.length ? 1 : 0);
