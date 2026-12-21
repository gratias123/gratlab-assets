"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const ROOT = path.join(__dirname, "..");
let INDEX = {};
try {
  INDEX = require("./studio-index.json");
} catch {
  INDEX = {};
}
const nameOf = (filePath) => path.basename(String(filePath || "")).replace(/\.[^.]+$/, "");
const has = (filePath) => Object.prototype.hasOwnProperty.call(INDEX, nameOf(filePath));
const info = (filePath) => (has(filePath) ? INDEX[nameOf(filePath)] : null);
const version = (root = ROOT) => {
  const h = crypto.createHash("md5");
  const dir = path.join(root, "public", "studio");
  const files = ["studio.css", ...["core", "store", "export", "editor", "library", "ui", "main"].map((n) => `js/${n}.js`)];
  for (const f of files) {
    try {
      h.update(fs.readFileSync(path.join(dir, f)));
    } catch {
      h.update(f);
    }
  }
  return h.digest("hex").slice(0, 10);
};
const render = (root = ROOT) => fs.readFileSync(path.join(root, "views", "studio.html"), "utf8").replace(/__V__/g, version(root));
const writeShell = (root = ROOT) => fs.writeFileSync(path.join(root, "lib", "studio-shell.html"), render(root));
let shellCache = null;
const shell = () => {
  if (shellCache) return shellCache;
  try {
    shellCache = fs.readFileSync(path.join(__dirname, "studio-shell.html"), "utf8");
  } catch {
    shellCache = render();
  }
  return shellCache;
};
module.exports = { has, info, nameOf, shell, writeShell, count: () => Object.keys(INDEX).length };
