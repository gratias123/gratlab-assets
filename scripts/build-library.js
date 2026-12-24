"use strict";
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "library");
const OUT = path.join(ROOT, "public", "library");
const INDEX = path.join(ROOT, "lib", "library-index.json");
const slug = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
const nice = (s) => s.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  let meta = {};
  try { meta = JSON.parse(fs.readFileSync(path.join(SRC, "credits.json"), "utf8")); } catch {}
  const files = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
  const items = [];
  const used = new Set();
  for (const f of files) {
    const base = f.replace(/\.[^.]+$/, "");
    let id = slug(base) || "photo";
    while (used.has(id)) id += "-2";
    used.add(id);
    const info = meta[f] || {};
    try {
      const img = sharp(path.join(SRC, f), { failOn: "none" }).rotate();
      const m = await img.metadata();
      await img.clone().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(OUT, id + ".webp"));
      await img.clone().resize({ width: 520, withoutEnlargement: true }).webp({ quality: 76 }).toFile(path.join(OUT, id + "-t.webp"));
      const o = await sharp(path.join(OUT, id + ".webp")).metadata();
      items.push({ id: "lib-" + id, title: String(info.title || nice(base)).slice(0, 90), creator: info.creator ? String(info.creator).slice(0, 80) : null, creatorUrl: /^https?:\/\//.test(info.creatorUrl || "") ? info.creatorUrl : null, source: String(info.source || "GratLab").slice(0, 40), license: String(info.license || "Libre d’usage").slice(0, 40), landing: /^https?:\/\//.test(info.landing || "") ? info.landing : null, w: o.width || m.width, h: o.height || m.height, tags: (Array.isArray(info.tags) ? info.tags : []).map((t) => String(t).toLowerCase().slice(0, 30)).slice(0, 12) });
    } catch (e) {
      console.error("Image ignorée :", f, e.message);
    }
  }
  fs.writeFileSync(INDEX, JSON.stringify(items));
  console.log(`Bibliothèque : ${items.length} photo(s)`);
})();
