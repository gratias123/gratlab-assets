"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const compression = require("compression");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { askGemini, AI_BUSY } = require("./lib/assistant");
const { sb, bucket, publicUrl, baseUrl, hasServiceKey } = require("./lib/supabase");
const { CATEGORIES, FORMATS, MAX_FILE_MB, slugify, CATEGORY_SLUGS } = require("./lib/constants");
const { renderPage, sitemap, robots } = require("./lib/seo");
const { BY_SLUG, COLLECTIONS, belongs } = require("./lib/collections");
const studio = require("./lib/studio");
const photos = require("./lib/photos");
const PORT = process.env.PORT || 3e3;
const PAGE_SIZE = 24;
const SORTS = ["recent", "popular", "downloads", "liked", "oldest"];
const shortDesc = (d) => {
  const f = /installez les polices gratuites (.+?) \(Google Fonts\)/.exec(d || "");
  const s = String(d || "").replace(/ Fichier PSD à \d+ calques? : .*?(?= Textes modifiables| \d+×\d+ px\.)/, "").replace(/ Textes modifiables avec l’outil texte : .*?\(Google Fonts\)\./, "").replace(/ \d+×\d+ px\./, "").replace(" Libre d’usage pour vos projets personnels et commerciaux.", "").trim();
  return f ? `${s} Polices gratuites : ${f[1]}.` : s;
};
const COLS = "id, title, description, category, tags, format, file_path, thumb_path, width, height, size, color, downloads, likes, created_at";
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
const supaOrigin = (() => {
  try {
    return new URL(baseUrl()).origin;
  } catch {
    return null;
  }
})();
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "img-src": ["'self'", "data:", "blob:", ...supaOrigin ? [supaOrigin] : []],
      "connect-src": ["'self'", ...supaOrigin ? [supaOrigin] : []],
      "script-src": ["'self'"],
      "style-src": ["'self'", "'unsafe-inline'"]
    }
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(compression());
app.use(express.json({ limit: "20kb" }));
const apiLimiter = rateLimit({ windowMs: 6e4, limit: 240, standardHeaders: true, legacyHeaders: false });
const dlLimiter = rateLimit({ windowMs: 6e4, limit: 60, standardHeaders: true, legacyHeaders: false });
const imgLimiter = rateLimit({ windowMs: 6e4, limit: 500, standardHeaders: true, legacyHeaders: false });
const writeLimiter = rateLimit({ windowMs: 6e4, limit: 30, standardHeaders: true, legacyHeaders: false });
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (status, message) => Object.assign(new Error(message), { status, expose: true });
const cdn = (s, swr = 300) => `public, max-age=0, s-maxage=${s}, stale-while-revalidate=${swr}`;
function layerInfo(desc) {
  const n = /PSD à (\d+) calques?/.exec(desc || "");
  const list = (/calques? : ([^.]+)\./.exec(desc || "") || [])[1];
  if (!n || !list) return null;
  const names = list.split(", ");
  return {
    count: Number(n[1]),
    names: names.map((x) => x.replace(/ \((modifiable|à personnaliser)\)$/, "")),
    editable: names.filter((x) => /\((modifiable|à personnaliser)\)$/.test(x)).map((x) => x.replace(/ \((modifiable|à personnaliser)\)$/, ""))
  };
}
function publicAsset(r) {
  const isPsd = r.format === "psd";
  return {
    id: r.id,
    slug: `${r.id}-${slugify(r.title)}`,
    title: r.title,
    description: shortDesc(r.description),
    category: r.category,
    tags: r.tags || [],
    format: r.format,
    width: r.width,
    height: r.height,
    size: r.size,
    color: r.color,
    downloads: r.downloads,
    likes: r.likes,
    createdAt: r.created_at,
    transparent: (r.tags || []).includes("fond transparent"),
    layers: layerInfo(r.description),
    studio: studio.has(r.file_path),
    thumb: publicUrl(r.thumb_path),
    scene: sceneUrl(r.thumb_path),
    preview: !isPsd && r.file_path ? publicUrl(r.file_path) : publicUrl(r.thumb_path.replace("/demo/thumbs/", "/demo/previews/"))
  };
}
let SCENES = new Set();
try { SCENES = new Set(require("./lib/scenes-index.json")); } catch (_) {}
function sceneUrl(thumbPath) {
  const m = /^\/demo\/thumbs\/([a-z0-9-]+)\.webp$/.exec(String(thumbPath || ""));
  return m && SCENES.has(m[1]) ? publicUrl(`/demo/scenes/${m[1]}.webp`) : null;
}
const parseId = (v) => {
  const id = Number(v);
  if (!Number.isSafeInteger(id) || id < 1) throw fail(400, "Identifiant invalide");
  return id;
};
function safeEqual(a, b) {
  const ba = Buffer.from(a), bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}
const adminToken = (req) => String(req.get("x-admin-token") || "").slice(0, 200);
function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_TOKEN || "";
  const token = adminToken(req);
  if (expected.length < 16 || !token || !safeEqual(token, expected)) return res.status(401).json({ error: "Accès refusé" });
  req.adminToken = token;
  next();
}
async function adminRpc(req, fn, args = {}) {
  const { data, error } = await sb().rpc(fn, { p_token: req.adminToken, ...args });
  if (error) {
    if (error.code === "42501") throw fail(401, "Accès refusé");
    throw error;
  }
  return data;
}
const noStore = (res) => res.set("Cache-Control", "no-store");
app.use("/api", apiLimiter);
app.use("/api/admin", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
let ALL = { at: 0, rows: null };
async function allAssets() {
  if (ALL.rows && Date.now() - ALL.at < 60000) return ALL.rows;
  const { data, error } = await sb().from("ga_assets").select(COLS).order("id", { ascending: false }).limit(5e3);
  if (error) throw error;
  ALL = { at: Date.now(), rows: data };
  return data;
}
async function collectionRows(c) {
  return (await allAssets()).filter((r) => belongs(c, r));
}
const coverFit = (r) => {
  const k = r.width / r.height;
  return k >= 0.7 && k <= 1.5 && !/^icone/i.test(String(r.file_path).split("/").pop());
};
const pickCovers = (rows, n) => {
  const good = rows.filter(coverFit);
  const rest = rows.filter((r) => !coverFit(r));
  return good.concat(rest).slice(0, n);
};
async function collectionSummary(c, n) {
  const rows = await collectionRows(c);
  return { slug: c.slug, title: c.title, lead: c.lead, count: rows.length, cover: rows[0] ? publicAsset(rows[0]) : null, covers: pickCovers(rows, n).map((r) => { const a = publicAsset(r); return a.transparent ? { ...a, color: "#ecece8" } : a; }) };
}
async function getMeta() {
  const data = await allAssets();
  const byCat = {}, byFmt = {}, covers = {}, rowsByCat = {};
  let downloads = 0;
  for (const r of data) {
    byCat[r.category] = (byCat[r.category] || 0) + 1;
    byFmt[r.format] = (byFmt[r.format] || 0) + 1;
    (rowsByCat[r.category] = rowsByCat[r.category] || []).push(r);
    downloads += r.downloads;
  }
  for (const k of Object.keys(rowsByCat)) { const p = pickCovers(rowsByCat[k], 2); const sel = p.length && p[0].width / p[0].height > 1.3 ? p.slice(0, 1) : p; covers[k] = sel.map((r) => ({ thumb: publicUrl(r.thumb_path), color: /^icone/i.test(String(r.file_path).split("/").pop()) ? "#ecece8" : r.color || "#e8e8e8" })); }
  return {
    categories: CATEGORIES.map((name) => ({ name, slug: slugify(name), count: byCat[name] || 0, covers: covers[name] || [] })),
    formats: Object.entries(byFmt).map(([name, count]) => ({ name, count })),
    total: data.length,
    downloads,
    uploadEnabled: Boolean(process.env.ADMIN_TOKEN) && hasServiceKey()
  };
}
async function searchAssets({ q = "", category = null, format = null, sort = "recent", ids = null, page = 1, lim = PAGE_SIZE }) {
  const { data, error } = await sb().rpc("ga_search_assets", {
    q: String(q).slice(0, 100),
    cat: CATEGORIES.includes(category) ? category : null,
    fmt: FORMATS.has(String(format)) ? String(format) : null,
    sort_by: SORTS.includes(sort) ? sort : "recent",
    ids,
    lim,
    off: (page - 1) * lim
  });
  if (error) throw error;
  return { items: data.items.map(publicAsset), page, pageSize: lim, total: data.total, hasMore: page * lim < data.total };
}
app.get("/api/meta", ah(async (req, res) => {
  res.set("Cache-Control", cdn(60));
  res.json(await getMeta());
}));
app.get("/api/assets", ah(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  let ids = null;
  if (req.query.ids) {
    ids = String(req.query.ids).split(",").map(Number).filter(Number.isSafeInteger).slice(0, 300);
    if (!ids.length) ids = [0];
  }
  if (req.query.collection) {
    const c = BY_SLUG[String(req.query.collection)];
    if (!c) throw fail(404, "Collection inconnue");
    ids = (await collectionRows(c)).map((r) => r.id);
    if (!ids.length) ids = [0];
  }
  const out = await searchAssets({ q: req.query.q, category: req.query.category, format: req.query.format, sort: req.query.sort, ids, page });
  res.set("Cache-Control", req.query.ids ? "no-store" : cdn(30));
  res.json(out);
}));
app.get("/api/assets/:id", ah(async (req, res) => {
  const id = parseId(req.params.id);
  const { data: row, error } = await sb().from("ga_assets").select(COLS).eq("id", id).maybeSingle();
  if (error) throw error;
  if (!row) throw fail(404, "Introuvable");
  const { data: similar } = await sb().from("ga_assets").select(COLS).eq("category", row.category).neq("id", id).order("downloads", { ascending: false }).order("id", { ascending: false }).limit(8);
  res.set("Cache-Control", cdn(15));
  res.json({ ...publicAsset(row), similar: (similar || []).map(publicAsset) });
}));
const recentDl = new Map();
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|curl|wget|python-requests|headless/i;
async function fileAvailable(row) {
  if (row.file_path.startsWith("/")) {
    const f = path.join(__dirname, "public", path.normalize(row.file_path));
    return f.startsWith(path.join(__dirname, "public")) && fs.existsSync(f);
  }
  try {
    const r = await fetch(publicUrl(row.file_path), { method: "HEAD" });
    return r.ok;
  } catch {
    return false;
  }
}
app.get("/api/assets/:id/download", dlLimiter, ah(async (req, res) => {
  const id = parseId(req.params.id);
  const { data: row, error } = await sb().from("ga_assets").select("title, format, file_path").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!row) throw fail(404, "Introuvable");
  res.set("Cache-Control", "no-store");
  if (!(await fileAvailable(row))) {
    return res.redirect(302, `/a/${id}-${slugify(row.title)}?dl=indisponible`);
  }
  const key = `${req.ip}:${id}`, now = Date.now();
  const counted = req.method === "GET" && !BOT.test(req.get("user-agent") || "") && !(recentDl.get(key) > now - 6e5);
  if (counted) {
    recentDl.set(key, now);
    if (recentDl.size > 5e3) for (const [k, t] of recentDl) if (t < now - 6e5) recentDl.delete(k);
    await sb().rpc("ga_bump", { asset_id: id, col: "downloads", delta: 1 });
  }
  const nice = row.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "asset";
  res.redirect(302, `${publicUrl(row.file_path)}?download=${encodeURIComponent(`${nice}.${row.format}`)}`);
}));
app.post("/api/assets/:id/like", writeLimiter, ah(async (req, res) => {
  const id = parseId(req.params.id);
  const { data, error } = await sb().rpc("ga_bump", { asset_id: id, col: "likes", delta: req.body && req.body.undo ? -1 : 1 });
  if (error) throw error;
  if (data == null) throw fail(404, "Introuvable");
  res.json({ likes: data });
}));
const MAGIC = {
  psd: (b) => b.toString("latin1", 0, 4) === "8BPS",
  png: (b) => b[0] === 137 && b.toString("latin1", 1, 4) === "PNG",
  jpg: (b) => b[0] === 255 && b[1] === 216 && b[2] === 255,
  webp: (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP",
  svg: (b) => /^\s*(<\?xml|<svg|<!--|<!DOCTYPE svg)/i.test(b.toString("utf8", 0, 200))
};
async function magicOk(filePath, format) {
  try {
    const r = await fetch(publicUrl(filePath), { headers: { range: "bytes=0-255" } });
    if (!r.ok) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    return Boolean(MAGIC[format] && MAGIC[format](buf));
  } catch {
    return false;
  }
}
app.post("/api/admin/upload-urls", writeLimiter, requireAdmin, ah(async (req, res) => {
  const format = String(req.body && req.body.format || "").toLowerCase().replace("jpeg", "jpg");
  if (!FORMATS.has(format)) throw fail(400, "Format accepté : PNG, PSD, JPG, WEBP, SVG");
  const id = crypto.randomBytes(10).toString("hex");
  const filePath = `files/${id}.${format}`, thumbPath = `thumbs/${id}.webp`;
  const [f, t] = await Promise.all([bucket().createSignedUploadUrl(filePath), bucket().createSignedUploadUrl(thumbPath)]);
  if (f.error) throw f.error;
  if (t.error) throw t.error;
  res.json({ format, maxMb: MAX_FILE_MB, file: { path: filePath, url: f.data.signedUrl }, thumb: { path: thumbPath, url: t.data.signedUrl } });
}));
app.post("/api/admin/assets", writeLimiter, requireAdmin, ah(async (req, res) => {
  const b = req.body || {};
  const fm = /^files\/([a-f0-9]{20})\.(png|psd|jpg|webp|svg)$/.exec(String(b.filePath));
  const tm = /^thumbs\/([a-f0-9]{20})\.webp$/.exec(String(b.thumbPath));
  if (!fm || !tm || fm[1] !== tm[1] || fm[2] !== b.format) throw fail(400, "Chemins de fichiers invalides");
  const title = String(b.title || "").trim();
  if (!title || title.length > 120) throw fail(400, "Titre requis (120 caractères max)");
  if (!CATEGORIES.includes(b.category)) throw fail(400, "Catégorie invalide");
  const int = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)));
  const [e1, e2] = await Promise.all([bucket().exists(b.filePath), bucket().exists(b.thumbPath)]);
  if (!e1.data || !e2.data) throw fail(400, "Fichier non reçu : relance l’envoi");
  if (!(await magicOk(b.filePath, b.format))) {
    await bucket().remove([b.filePath, b.thumbPath]);
    throw fail(400, "Le contenu du fichier ne correspond pas au format annoncé");
  }
  const row = {
    title,
    description: String(b.description || "").trim().slice(0, 600),
    category: b.category,
    tags: (Array.isArray(b.tags) ? b.tags : []).map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 12),
    format: b.format,
    file_path: b.filePath,
    thumb_path: b.thumbPath,
    width: int(b.width, 0, 3e4),
    height: int(b.height, 0, 3e4),
    size: int(b.size, 0, MAX_FILE_MB * 1048576),
    color: /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : "#222222",
    published: b.published !== false
  };
  const { data, error } = await sb().from("ga_assets").insert(row).select("id").single();
  if (error) {
    await bucket().remove([b.filePath, b.thumbPath]);
    throw error;
  }
  ALL.at = 0;
  res.status(201).json({ id: data.id });
}));
const loginLimiter = rateLimit({ windowMs: 6e4, limit: 10, standardHeaders: true, legacyHeaders: false });
app.post("/api/admin/login", loginLimiter, requireAdmin, (req, res) => {
  noStore(res);
  res.json({ ok: true, uploadEnabled: hasServiceKey(), categories: CATEGORIES, formats: [...FORMATS], maxMb: MAX_FILE_MB });
});
app.get("/api/admin/stats", requireAdmin, ah(async (req, res) => {
  noStore(res);
  res.json(await adminRpc(req, "ga_admin_stats"));
}));
app.get("/api/admin/assets", requireAdmin, ah(async (req, res) => {
  noStore(res);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const lim = 30;
  const data = await adminRpc(req, "ga_admin_list", {
    q: String(req.query.q || "").slice(0, 100),
    cat: CATEGORIES.includes(req.query.category) ? req.query.category : null,
    st: ["published", "draft"].includes(req.query.status) ? req.query.status : "all",
    lim,
    off: (page - 1) * lim
  });
  res.json({
    total: data.total,
    page,
    hasMore: page * lim < data.total,
    items: data.items.map((r) => ({ ...r, thumb: publicUrl(r.thumb_path), fileUrl: publicUrl(r.file_path), slug: `${r.id}-${slugify(r.title)}` }))
  });
}));
app.patch("/api/admin/assets/:id", writeLimiter, requireAdmin, ah(async (req, res) => {
  const id = parseId(req.params.id);
  const b = req.body || {};
  const patch = {};
  if (b.title !== undefined) {
    const t = String(b.title).trim();
    if (!t || t.length > 120) throw fail(400, "Titre requis (120 caractères max)");
    patch.title = t;
  }
  if (b.description !== undefined) patch.description = String(b.description).slice(0, 600);
  if (b.category !== undefined) {
    if (!CATEGORIES.includes(b.category)) throw fail(400, "Catégorie invalide");
    patch.category = b.category;
  }
  if (b.tags !== undefined) {
    if (!Array.isArray(b.tags)) throw fail(400, "Mots-clés invalides");
    patch.tags = b.tags.map((t) => String(t).slice(0, 40));
  }
  if (b.published !== undefined) patch.published = Boolean(b.published);
  if (!Object.keys(patch).length) throw fail(400, "Rien à modifier");
  const row = await adminRpc(req, "ga_admin_update", { p_id: id, p: patch });
  if (!row) throw fail(404, "Introuvable");
  ALL.at = 0;
  noStore(res);
  res.json({ ok: true, item: { ...row, thumb: publicUrl(row.thumb_path), slug: `${row.id}-${slugify(row.title)}` } });
}));
const deleteAsset = ah(async (req, res) => {
  const id = parseId(req.params.id);
  const paths = await adminRpc(req, "ga_admin_delete", { p_id: id });
  if (!paths) throw fail(404, "Introuvable");
  let filesRemoved = false;
  if (hasServiceKey() && !/^\//.test(paths.file_path)) {
    try {
      await bucket().remove([paths.file_path, paths.thumb_path]);
      filesRemoved = true;
    } catch {
    }
  }
  ALL.at = 0;
  noStore(res);
  res.json({ ok: true, filesRemoved });
});
app.delete("/api/admin/assets/:id", writeLimiter, requireAdmin, deleteAsset);
app.delete("/api/assets/:id", writeLimiter, requireAdmin, deleteAsset);
app.get("/api/studio/templates", ah(async (req, res) => {
  const rows = await allAssets();
  const items = [];
  for (const r of rows) {
    const d = studio.info(r.file_path);
    if (!d) continue;
    const a = publicAsset(r);
    items.push({ id: a.id, title: a.title, category: a.category, thumb: a.thumb, tags: (a.tags || []).slice(0, 12), w: d.w, h: d.h, texts: d.texts, images: d.images });
  }
  res.set("Cache-Control", cdn(300, 3600)).json({ items });
}));
app.get("/api/studio/template/:id", ah(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const r = Number.isSafeInteger(id) ? (await allAssets()).find((x) => x.id === id) : null;
  if (!r || !studio.has(r.file_path)) return res.status(404).json({ error: "Modèle indisponible dans Studio" });
  const a = publicAsset(r);
  res.set("Cache-Control", cdn(300, 3600)).json({ id: a.id, slug: a.slug, title: a.title, url: `/studio/docs/${studio.nameOf(r.file_path)}.json` });
}));
app.get("/api/photos", ah(async (req, res) => {
  try {
    const d = await photos.search({ q: String(req.query.q || ""), page: parseInt(req.query.page, 10) || 1, orientation: String(req.query.o || ""), type: req.query.t === "illustration" ? "illustration" : "photo" });
    res.set("Cache-Control", cdn(600, 3600)).json(d);
  } catch (e) {
    if (e.status === 400) throw e;
    res.status(502).set("Cache-Control", "no-store").json({ error: "La recherche de photos est momentanément indisponible. Réessayez dans un instant." });
  }
}));
const aiLimiter = rateLimit({ windowMs: 36e5, limit: 15, standardHeaders: false, legacyHeaders: false, message: { error: AI_BUSY } });
app.post("/api/assistant", aiLimiter, async (req, res) => {
  const q = String(req.body?.question || "").trim().slice(0, 600);
  if (!q) return res.status(400).json({ error: "Écrivez votre demande." });
  const answer = await askGemini(q, String(req.body?.context || "").slice(0, 1500));
  return answer ? res.json({ answer }) : res.status(503).json({ error: AI_BUSY });
});
app.use("/api", (req, res) => res.status(404).json({ error: "Route inconnue" }));
const TEMPLATE = fs.readFileSync(path.join(__dirname, "views", "index.html"), "utf8");
const siteUrl = (req) => process.env.SITE_URL || `${req.protocol}://${req.get("host")}`;
const html = (res, status, body, maxAge = 60) => {
  res.status(status).set("Content-Type", "text/html; charset=utf-8").set("Cache-Control", `public, max-age=0, s-maxage=${maxAge}, stale-while-revalidate=600`).send(body);
};
const filterParams = (q) => ({
  q: String(q.q || "").trim().slice(0, 100),
  category: CATEGORY_SLUGS[q.category] || (CATEGORIES.includes(q.category) ? q.category : null),
  format: FORMATS.has(String(q.format)) ? String(q.format) : "",
  sort: SORTS.includes(q.sort) ? q.sort : "recent"
});
app.get("/", ah(async (req, res) => {
  if (req.query.q || req.query.format || req.query.sort) return res.redirect(301, "/explorer?" + new URLSearchParams(req.query));
  const [meta, list, popular, liked, ...collections] = await Promise.all([
    getMeta(),
    searchAssets({ lim: 12 }),
    searchAssets({ sort: "popular", lim: 8 }),
    searchAssets({ sort: "liked", lim: 20 }),
    ...COLLECTIONS.map((c) => collectionSummary(c, 1))
  ]);
  html(res, 200, renderPage(TEMPLATE, { kind: "home", base: siteUrl(req), meta, list, popular: popular.items.filter((a) => a.downloads > 0), liked: liked.items, collections: collections.filter((c) => c.count > 0).slice(0, 6) }));
}));
app.get("/explorer", ah(async (req, res) => {
  const f = filterParams(req.query);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const [meta, list] = await Promise.all([getMeta(), searchAssets({ ...f, page: 1 })]);
  html(res, 200, renderPage(TEMPLATE, { kind: "explore", base: siteUrl(req), meta, list, filters: f, noindexQuery: Boolean(f.q || f.format || f.sort !== "recent" || f.category || page > 1) }), 30);
}));
app.get("/categories", ah(async (req, res) => {
  const meta = await getMeta();
  html(res, 200, renderPage(TEMPLATE, { kind: "categories", base: siteUrl(req), meta, list: { items: [], total: 0 } }));
}));
app.get("/collections", ah(async (req, res) => {
  const [meta, ...all] = await Promise.all([getMeta(), ...COLLECTIONS.map((c) => collectionSummary(c, 3))]);
  const collections = all.filter((c) => c.count > 0);
  html(res, 200, renderPage(TEMPLATE, { kind: "collections", base: siteUrl(req), meta, list: { items: [], total: 0 }, collections }));
}));
app.get("/photos/img/:id", imgLimiter, ah(async (req, res) => {
  const id = String(req.params.id);
  if (photos.LIB_ID.test(id)) {
    const u = photos.localUrl(id, req.query.s === "full" ? "full" : "thumb");
    return u ? res.redirect(302, u) : res.status(404).type("text/plain").send("Image indisponible");
  }
  if (!photos.OV_ID.test(id) && !photos.WM_ID.test(id)) return res.status(400).type("text/plain").send("Identifiant invalide");
  try {
    const size = req.query.s === "full" ? "full" : "thumb";
    const im = await photos.image(id, size);
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[im.type] || "jpg";
    res.set("Content-Type", im.type).set("Cache-Control", cdn(86400, 604800)).set("X-Robots-Tag", "noindex");
    if (req.query.dl === "1") res.set("Content-Disposition", `attachment; filename="${slugify(im.title || "photo").slice(0, 60) || "photo"}.${ext}"`);
    res.send(im.buf);
  } catch (e) {
    res.status(e.status === 404 ? 404 : 502).set("Cache-Control", "no-store").type("text/plain").send("Image indisponible");
  }
}));
app.get("/photos", ah(async (req, res) => {
  const meta = await getMeta();
  html(res, 200, renderPage(TEMPLATE, { kind: "photos", base: siteUrl(req), meta, list: { items: [], total: 0 } }), 300);
}));
app.get("/favoris", ah(async (req, res) => {
  const meta = await getMeta();
  html(res, 200, renderPage(TEMPLATE, { kind: "favorites", base: siteUrl(req), meta, list: { items: [], total: 0 } }), 600);
}));
app.get("/admin", (req, res) => {
  res.set("X-Robots-Tag", "noindex, nofollow, noarchive").set("Cache-Control", "no-store").sendFile(path.join(__dirname, "public", "admin", "index.html"));
});
const studioShell = (req, res) => {
  res.status(200).set("Content-Type", "text/html; charset=utf-8").set("Cache-Control", "no-cache").set("X-Robots-Tag", "noindex, nofollow").send(studio.shell());
};
app.get("/studio", (req, res) => res.redirect(302, "/studio/new"));
app.get(/^\/studio\/(new|p-[a-z0-9]+|\d+)\/?$/i, studioShell);
app.get("/c/:slug", ah(async (req, res) => {
  const category = CATEGORY_SLUGS[req.params.slug];
  if (!category) return res.redirect(301, "/");
  const [meta, list] = await Promise.all([getMeta(), searchAssets({ category })]);
  html(res, 200, renderPage(TEMPLATE, { kind: "category", base: siteUrl(req), meta, list, category, slug: req.params.slug }));
}));
app.get("/collections/:slug", ah(async (req, res) => {
  const collection = BY_SLUG[req.params.slug];
  if (!collection) return res.redirect(301, "/");
  const ids = (await collectionRows(collection)).map((r) => r.id);
  const [meta, list] = await Promise.all([getMeta(), searchAssets({ ids: ids.length ? ids : [0] })]);
  html(res, 200, renderPage(TEMPLATE, { kind: "collection", base: siteUrl(req), meta, list, collection }));
}));
app.get("/a/:slug", ah(async (req, res) => {
  const id = parseInt(req.params.slug, 10);
  if (!Number.isSafeInteger(id) || id < 1) return res.redirect(301, "/");
  const { data: row, error } = await sb().from("ga_assets").select(COLS).eq("id", id).maybeSingle();
  if (error) throw error;
  const [meta, list] = await Promise.all([getMeta(), searchAssets({ lim: 12 })]);
  if (!row) return html(res, 404, renderPage(TEMPLATE, { kind: "missing", base: siteUrl(req), meta, list }), 30);
  const asset = publicAsset(row);
  if (req.params.slug !== asset.slug) return res.redirect(301, `/a/${asset.slug}`);
  const { data: sim } = await sb().from("ga_assets").select(COLS).eq("category", row.category).neq("id", id).order("downloads", { ascending: false }).order("id", { ascending: false }).limit(8);
  html(res, 200, renderPage(TEMPLATE, { kind: "asset", base: siteUrl(req), meta, list, asset, dlError: req.query.dl === "indisponible", similar: (sim || []).map(publicAsset) }));
}));
app.get("/sitemap.xml", ah(async (req, res) => {
  const data = await allAssets();
  res.set("Content-Type", "application/xml; charset=utf-8").set("Cache-Control", cdn(3600, 86400)).send(sitemap(siteUrl(req), data.map(publicAsset)));
}));
app.get("/robots.txt", (req, res) => res.type("text/plain").set("Cache-Control", cdn(3600, 86400)).send(robots(siteUrl(req))));
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1h", index: false, extensions: ["html"] }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status < 500 || err.expose ? err.message : "Erreur serveur" });
});
if (require.main === module) {
  app.listen(PORT, () => console.log(`GratLab Assets → http://localhost:${PORT}`));
}
module.exports = app;
