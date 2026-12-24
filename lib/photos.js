"use strict";
const fs = require("fs");
const path = require("path");
const OV = () => process.env.OPENVERSE_BASE || "https://api.openverse.org/v1";
const WM = () => process.env.WIKIMEDIA_BASE || "https://commons.wikimedia.org/w/api.php";
const UA = "GratLabAssets/1.0 (+https://gratlab-assets.vercel.app)";
const PAGE = 20;
const MAX_BYTES = 4.2 * 1024 * 1024;
const HOSTS = ["wikimedia.org", "staticflickr.com", "flickr.com", "stocksnap.io", "nappy.co", "metmuseum.org", "clevelandart.org", "si.edu", "nypl.org", "rijksmuseum.nl", "europeana.eu", "openverse.org", "rawpixel.com"];
const MIME = /^image\/(jpeg|png|webp)$/i;
const OV_ID = /^ov-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WM_ID = /^wm-\d{1,12}$/;
const LIB_ID = /^lib-[a-z0-9-]{1,80}$/;
const FR = {
  afrique: "africa", africain: "african", africaine: "african", marché: "market", marche: "market", nature: "nature", ville: "city", plage: "beach", mer: "sea", océan: "ocean", montagne: "mountain", forêt: "forest", foret: "forest", désert: "desert", desert: "desert", fleur: "flower", fleurs: "flowers", arbre: "tree", ciel: "sky", coucher: "sunset", soleil: "sun", nuit: "night", pluie: "rain", neige: "snow", riz: "rice", nourriture: "food", cuisine: "cooking", repas: "meal", fruit: "fruit", fruits: "fruits", légumes: "vegetables", café: "coffee", thé: "tea", boisson: "drink", bureau: "office", travail: "work", ordinateur: "computer", technologie: "technology", téléphone: "phone", telephone: "phone", livre: "book", livres: "books", école: "school", ecole: "school", étudiant: "student", enfant: "child", enfants: "children", famille: "family", femme: "woman", homme: "man", portrait: "portrait", sport: "sport", football: "football", musique: "music", danse: "dance", route: "road", voiture: "car", moto: "motorcycle", bateau: "boat", avion: "airplane", pont: "bridge", maison: "house", architecture: "architecture", village: "village", paysage: "landscape", animal: "animal", animaux: "animals", oiseau: "bird", chat: "cat", chien: "dog", cheval: "horse", vache: "cow", tissu: "fabric", mode: "fashion", bijou: "jewelry", argent: "money", agriculture: "agriculture", champ: "field", eau: "water", feu: "fire", abstrait: "abstract", texture: "texture", fond: "background", vide: "empty", mariage: "wedding", fête: "party", fete: "party", santé: "health", sante: "health", médecin: "doctor", medecin: "doctor"
};
const translate = (q) => String(q || "").toLowerCase().split(/\s+/).filter(Boolean).map((w) => FR[w] || w).join(" ");
const cache = new Map();
const remember = (k, v, ttl) => {
  if (cache.size > 400) cache.delete(cache.keys().next().value);
  cache.set(k, { v, until: Date.now() + ttl });
  return v;
};
const recall = (k) => {
  const c = cache.get(k);
  if (c && c.until > Date.now()) return c.v;
  cache.delete(k);
  return null;
};
const trace = (where, r) => r.text().then((t) => console.error("photos", where, r.status, t.slice(0, 200))).catch(() => {});
const fail = (status, message) => Object.assign(new Error(message), { status, expose: true });
async function get(url, opt = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), opt.timeout || 8000);
  try {
    return await fetch(url, { signal: ctl.signal, redirect: opt.manual ? "manual" : "follow", headers: { "User-Agent": UA, Accept: opt.accept || "application/json", ...(opt.headers || {}) } });
  } finally {
    clearTimeout(t);
  }
}
let token = { v: null, until: 0 };
async function authHeaders() {
  const id = process.env.OPENVERSE_CLIENT_ID, secret = process.env.OPENVERSE_CLIENT_SECRET;
  if (!id || !secret) return {};
  if (token.v && token.until > Date.now()) return { Authorization: `Bearer ${token.v}` };
  try {
    const r = await fetch(`${OV()}/auth_tokens/token/`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA }, body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret }) });
    const d = await r.json();
    if (d.access_token) token = { v: d.access_token, until: Date.now() + Math.max(60, (d.expires_in || 3600) - 120) * 1000 };
  } catch {
  }
  return token.v ? { Authorization: `Bearer ${token.v}` } : {};
}
const httpUrl = (u) => (/^https?:\/\//i.test(String(u || "")) ? String(u) : null);
const licenseLabel = (l) => (String(l).toLowerCase() === "pdm" ? "Domaine public" : "CC0");
const SOURCES = { flickr: "Flickr", wikimedia: "Wikimedia Commons", stocksnap: "StockSnap", nappy: "Nappy", met: "Metropolitan Museum", clevelandmuseum: "Cleveland Museum of Art", smithsonian: "Smithsonian", nypl: "NYPL", rijksmuseum: "Rijksmuseum", europeana: "Europeana" };
const sourceLabel = (s) => SOURCES[String(s || "").toLowerCase()] || String(s || "Source").slice(0, 40);
const clean = (s, n = 140) => String(s || "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim().slice(0, n);
let blockedUntil = 0;
async function openverse({ q, page, orientation, type }) {
  if (blockedUntil > Date.now()) throw fail(429, "Openverse en pause");
  const p = new URLSearchParams({ q, license: "cc0,pdm", page: String(page), page_size: String(PAGE), mature: "false", category: type === "illustration" ? "illustration" : "photograph" });
  if (["wide", "tall", "square"].includes(orientation)) p.set("aspect_ratio", orientation);
  const r = await get(`${OV()}/images/?${p}`, { headers: await authHeaders() });
  if (r.status === 429) blockedUntil = Date.now() + 10 * 60 * 1000;
  if (!r.ok) { await trace("openverse", r); throw fail(502, `Openverse ${r.status}`); }
  const d = await r.json();
  return {
    total: d.result_count || 0,
    hasMore: page < (d.page_count || 0),
    items: (d.results || []).filter((x) => /^[0-9a-f-]{36}$/i.test(x.id) && /^(cc0|pdm)$/i.test(x.license)).map((x) => ({
      id: `ov-${x.id}`, title: clean(x.title || (x.tags && x.tags[0] && x.tags[0].name) || "Photo", 90), creator: clean(x.creator || "", 80) || null, creatorUrl: httpUrl(x.creator_url),
      source: sourceLabel(x.source || x.provider), license: licenseLabel(x.license), landing: httpUrl(x.foreign_landing_url), w: x.width || null, h: x.height || null
    }))
  };
}
const WM_QUERIES = (q) => [`${q} filetype:bitmap incategory:CC-Zero`, `${q} filetype:bitmap incategory:"Public domain"`, `${q} filetype:bitmap`];
async function wikimediaOne({ q, page, orientation }) {
  const p = new URLSearchParams({ action: "query", format: "json", generator: "search", gsrsearch: q, gsrnamespace: "6", gsrlimit: "50", gsroffset: String((page - 1) * 50), prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "600", origin: "*" });
  const r = await get(`${WM()}?${p}`);
  if (!r.ok) { await trace("wikimedia", r); throw fail(502, `Wikimedia ${r.status}`); }
  const d = await r.json();
  const pages = Object.values((d.query && d.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  const items = [];
  for (const pg of pages) {
    const ii = pg.imageinfo && pg.imageinfo[0];
    if (!ii || !MIME.test(ii.mime || "")) continue;
    const em = ii.extmetadata || {};
    const lic = clean(em.LicenseShortName && em.LicenseShortName.value, 40);
    if (!/^(cc0|cc[- ]?zero|public domain|pd\b)/i.test(lic)) continue;
    const ratio = ii.width / ii.height;
    if (orientation === "wide" && ratio < 1.25 || orientation === "tall" && ratio > 0.8 || orientation === "square" && (ratio < 0.85 || ratio > 1.15)) continue;
    items.push({
      id: `wm-${pg.pageid}`, title: clean(String(pg.title || "").replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "").replace(/_/g, " "), 90) || "Photo", creator: clean(em.Artist && em.Artist.value, 80) || null, creatorUrl: null,
      source: "Wikimedia Commons", license: /cc0|zero/i.test(lic) ? "CC0" : "Domaine public", landing: httpUrl(ii.descriptionurl), w: ii.width, h: ii.height
    });
  }
  return { items, more: pages.length >= 50 && Boolean(d.continue) };
}
async function wikimedia({ q, page, orientation }) {
  const rs = await Promise.allSettled(WM_QUERIES(q).map((x) => wikimediaOne({ q: x, page, orientation })));
  const ok = rs.filter((x) => x.status === "fulfilled").map((x) => x.value);
  if (!ok.length) throw rs[0].reason;
  const seen = new Set(), items = [];
  for (const v of ok) for (const it of v.items) if (!seen.has(it.id)) { seen.add(it.id); items.push(it); }
  return { total: items.length, hasMore: ok.some((v) => v.more), items: items.slice(0, PAGE) };
}
let localCache = null;
const local = () => {
  if (!localCache) {
    try { localCache = JSON.parse(fs.readFileSync(path.join(__dirname, "library-index.json"), "utf8")); } catch { localCache = []; }
  }
  return localCache;
};
const fold = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const localSearch = (raw, orientation) => {
  const words = fold(raw).split(/\s+/).filter(Boolean);
  const out = local().filter((it) => {
    const hay = fold([it.title, it.source, ...(it.tags || [])].join(" "));
    if (words.length && !words.every((w) => hay.includes(w))) return false;
    const r = it.w / it.h;
    return !(orientation === "wide" && r < 1.25 || orientation === "tall" && r > 0.8 || orientation === "square" && (r < 0.85 || r > 1.15));
  });
  return out.map(({ tags, ...it }) => ({ ...it, thumb: `/library/${it.id.slice(4)}-t.webp` }));
};
const localUrl = (id, size) => (LIB_ID.test(id) && local().some((x) => x.id === id) ? `/library/${id.slice(4)}${size === "full" ? "" : "-t"}.webp` : null);
async function search({ q = "", page = 1, orientation = "", type = "photo" }) {
  const rawQ = String(q);
  const mine = page === 1 && type !== "illustration" ? localSearch(rawQ, orientation) : [];
  try {
    const r = await searchRemote({ q: rawQ, page, orientation, type });
    return mine.length ? { ...r, items: [...mine, ...r.items], total: r.total + mine.length } : r;
  } catch (e) {
    if (mine.length) return { total: mine.length, hasMore: false, items: mine, page, query: rawQ, degraded: true };
    throw e;
  }
}
async function searchRemote({ q = "", page = 1, orientation = "", type = "photo" }) {
  q = translate(String(q).replace(/[^\p{L}\p{N}\s'-]/gu, " ").trim().slice(0, 80)) || "landscape";
  page = Math.min(50, Math.max(1, page | 0 || 1));
  const key = `s|${q}|${page}|${orientation}|${type}`;
  const hit = recall(key);
  if (hit) return hit;
  let res = null, firstErr = null;
  try {
    res = await openverse({ q, page, orientation, type });
  } catch (e) {
    firstErr = e;
    if (!e.expose && e.status !== 429) console.error("photos openverse", e.name, e.message, e.cause && e.cause.code);
  }
  if ((!res || !res.items.length) && type !== "illustration") {
    try {
      const w = await wikimedia({ q, page, orientation });
      if (w.items.length || !res) res = w;
    } catch (e) {
      if (!res) throw firstErr || e;
    }
  }
  if (!res) throw firstErr || fail(502, "Source indisponible");
  res = { ...res, page, query: q, degraded: Boolean(firstErr) };
  return remember(key, res, res.items.length ? 10 * 60 * 1000 : 60 * 1000);
}
async function details(id) {
  const key = `d|${id}`;
  const hit = recall(key);
  if (hit) return hit;
  let d;
  if (OV_ID.test(id)) {
    const r = await get(`${OV()}/images/${id.slice(3)}/`, { headers: await authHeaders() });
    if (!r.ok) throw fail(r.status === 404 ? 404 : 502, "Photo indisponible");
    const x = await r.json();
    if (!/^(cc0|pdm)$/i.test(x.license)) throw fail(404, "Photo indisponible");
    d = { thumb: `${OV()}/images/${id.slice(3)}/thumb/`, full: httpUrl(x.url), title: clean(x.title, 90) };
  } else if (WM_ID.test(id)) {
    const p = new URLSearchParams({ action: "query", format: "json", pageids: id.slice(3), prop: "imageinfo", iiprop: "url|mime|extmetadata", iiurlwidth: "1600", origin: "*" });
    const r = await get(`${WM()}?${p}`);
    if (!r.ok) throw fail(502, "Photo indisponible");
    const j = await r.json();
    const pg = Object.values((j.query && j.query.pages) || {})[0];
    const ii = pg && pg.imageinfo && pg.imageinfo[0];
    const lic = clean(ii && ii.extmetadata && ii.extmetadata.LicenseShortName && ii.extmetadata.LicenseShortName.value, 40);
    if (!ii || !/^(cc0|cc[- ]?zero|public domain|pd\b)/i.test(lic)) throw fail(404, "Photo indisponible");
    d = { thumb: ii.thumburl || ii.url, full: ii.thumburl || ii.url, title: clean(String(pg.title || "").replace(/^File:/, ""), 90) };
  } else throw fail(400, "Identifiant invalide");
  return remember(key, d, 60 * 60 * 1000);
}
const hostOk = (u) => {
  try {
    const x = new URL(u);
    const allow = process.env.PHOTOS_ALLOW_HTTP === "1";
    if (x.protocol !== "https:" && !(allow && x.protocol === "http:")) return false;
    if (allow) return true;
    return HOSTS.some((h) => x.hostname === h || x.hostname.endsWith("." + h));
  } catch {
    return false;
  }
};
async function fetchImage(url, headers = {}) {
  let u = url;
  for (let i = 0; i < 4; i++) {
    if (!hostOk(u)) return null;
    const r = await get(u, { accept: "image/*", timeout: 10000, headers, manual: true });
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) {
      u = new URL(r.headers.get("location"), u).toString();
      continue;
    }
    if (!r.ok) return null;
    const type = String(r.headers.get("content-type") || "").split(";")[0].trim();
    if (!MIME.test(type)) return null;
    const len = Number(r.headers.get("content-length") || 0);
    if (len > MAX_BYTES) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_BYTES) return null;
    return { buf, type };
  }
  return null;
}
async function image(id, size) {
  const d = await details(id);
  const auth = OV_ID.test(id) ? await authHeaders() : {};
  let out = null;
  if (size === "full" && d.full) out = await fetchImage(d.full);
  if (!out) out = await fetchImage(d.thumb, auth);
  if (!out) throw fail(502, "Image indisponible");
  return { ...out, title: d.title };
}
module.exports = { search, image, translate, localUrl, PAGE, OV_ID, WM_ID, LIB_ID };
