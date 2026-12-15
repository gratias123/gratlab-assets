"use strict";
const CATEGORIES = [
  "Mockups",
  "Réseaux sociaux",
  "Digital & web",
  "Print & papeterie",
  "Logos & Branding",
  "Motifs & Textures",
  "Arrière-plans",
  "Icônes & UI",
  "Illustrations"
];
const FORMATS = /* @__PURE__ */ new Set(["png", "psd", "jpg", "webp", "svg"]);
const MAX_FILE_MB = 50;
const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const CATEGORY_SLUGS = Object.fromEntries(CATEGORIES.map((c) => [slugify(c), c]));
module.exports = { CATEGORIES, FORMATS, MAX_FILE_MB, slugify, CATEGORY_SLUGS };
