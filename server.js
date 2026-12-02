'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { sb, bucket, publicUrl, baseUrl, hasServiceKey } = require('./lib/supabase');
const { CATEGORIES, FORMATS, MAX_FILE_MB, slugify, CATEGORY_SLUGS } = require('./lib/constants');
const { renderPage, sitemap, robots } = require('./lib/seo');

const PORT = process.env.PORT || 3000;
const PAGE_SIZE = 24;
const COLS = 'id, title, description, category, tags, format, file_path, thumb_path, width, height, size, color, downloads, likes, created_at';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

const supaOrigin = (() => { try { return new URL(baseUrl()).origin; } catch { return null; } })();
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'img-src': ["'self'", 'data:', 'blob:', ...(supaOrigin ? [supaOrigin] : [])],
      'connect-src': ["'self'", ...(supaOrigin ? [supaOrigin] : [])],
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'"]
    }
  },
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(compression());
app.use(express.json({ limit: '20kb' }));

const apiLimiter = rateLimit({ windowMs: 60_000, limit: 240, standardHeaders: true, legacyHeaders: false });
const dlLimiter = rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false });
const writeLimiter = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: true, legacyHeaders: false });

// ---------- Helpers ----------
const ah = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (status, message) => Object.assign(new Error(message), { status, expose: true });
const cdn = (s, swr = 300) => `public, max-age=0, s-maxage=${s}, stale-while-revalidate=${swr}`;

function publicAsset(r) {
  const isPsd = r.format === 'psd';
  return {
    id: r.id, slug: `${r.id}-${slugify(r.title)}`, title: r.title, description: r.description, category: r.category,
    tags: r.tags || [], format: r.format,
    width: r.width, height: r.height, size: r.size, color: r.color,
    downloads: r.downloads, likes: r.likes, createdAt: r.created_at,
    thumb: publicUrl(r.thumb_path),
    // Aperçu grand format : le fichier lui-même (sauf PSD, non affichable par un navigateur)
    preview: !isPsd && r.file_path ? publicUrl(r.file_path) : publicUrl(r.thumb_path.replace('/demo/thumbs/', '/demo/previews/'))
  };
}

const parseId = v => {
  const id = Number(v);
  if (!Number.isSafeInteger(id) || id < 1) throw fail(400, 'Identifiant invalide');
  return id;
};

function safeEqual(a, b) {
  const ba = Buffer.from(a), bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_TOKEN || '';
  const token = req.get('x-admin-token') || '';
  if (!expected || !safeEqual(token, expected)) return res.status(401).json({ error: 'Accès refusé' });
  next();
}

// ---------- API publique ----------
app.use('/api', apiLimiter);

async function getMeta() {
  const { data, error } = await sb().from('ga_assets').select('id, category, format, downloads, thumb_path').order('id', { ascending: false });
  if (error) throw error;
  const byCat = {}, byFmt = {}, covers = {};
  let downloads = 0;
  for (const r of data) {
    byCat[r.category] = (byCat[r.category] || 0) + 1;
    byFmt[r.format] = (byFmt[r.format] || 0) + 1;
    (covers[r.category] = covers[r.category] || []).length < 2 && covers[r.category].push(publicUrl(r.thumb_path));
    downloads += r.downloads;
  }
  return {
    categories: CATEGORIES.map(name => ({ name, slug: slugify(name), count: byCat[name] || 0, covers: covers[name] || [] })),
    formats: Object.entries(byFmt).map(([name, count]) => ({ name, count })),
    total: data.length, downloads,
    uploadEnabled: Boolean(process.env.ADMIN_TOKEN) && hasServiceKey()
  };
}

async function searchAssets({ q = '', category = null, format = null, sort = 'recent', ids = null, page = 1 }) {
  const { data, error } = await sb().rpc('ga_search_assets', {
    q: String(q).slice(0, 100),
    cat: CATEGORIES.includes(category) ? category : null,
    fmt: FORMATS.has(String(format)) ? String(format) : null,
    sort_by: ['recent', 'popular', 'liked'].includes(sort) ? sort : 'recent',
    ids, lim: PAGE_SIZE, off: (page - 1) * PAGE_SIZE
  });
  if (error) throw error;
  return { items: data.items.map(publicAsset), page, pageSize: PAGE_SIZE, total: data.total, hasMore: page * PAGE_SIZE < data.total };
}

app.get('/api/meta', ah(async (req, res) => {
  res.set('Cache-Control', cdn(60));
  res.json(await getMeta());
}));

app.get('/api/assets', ah(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  let ids = null;
  if (req.query.ids) {
    ids = String(req.query.ids).split(',').map(Number).filter(Number.isSafeInteger).slice(0, 300);
    if (!ids.length) ids = [0];
  }
  const out = await searchAssets({ q: req.query.q, category: req.query.category, format: req.query.format, sort: req.query.sort, ids, page });
  res.set('Cache-Control', ids ? 'no-store' : cdn(30));
  res.json(out);
}));

app.get('/api/assets/:id', ah(async (req, res) => {
  const id = parseId(req.params.id);
  const { data: row, error } = await sb().from('ga_assets').select(COLS).eq('id', id).maybeSingle();
  if (error) throw error;
  if (!row) throw fail(404, 'Introuvable');
  const { data: similar } = await sb().from('ga_assets').select(COLS)
    .eq('category', row.category).neq('id', id)
    .order('downloads', { ascending: false }).order('id', { ascending: false }).limit(8);
  res.set('Cache-Control', cdn(15));
  res.json({ ...publicAsset(row), similar: (similar || []).map(publicAsset) });
}));

// Compte le téléchargement puis redirige vers le CDN Supabase (le fichier ne transite pas par la fonction)
app.get('/api/assets/:id/download', dlLimiter, ah(async (req, res) => {
  const id = parseId(req.params.id);
  const { data: row, error } = await sb().from('ga_assets').select('title, format, file_path').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!row) throw fail(404, 'Introuvable');
  await sb().rpc('ga_bump', { asset_id: id, col: 'downloads', delta: 1 });
  const nice = row.title.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'asset';
  res.set('Cache-Control', 'no-store');
  res.redirect(302, `${publicUrl(row.file_path)}?download=${encodeURIComponent(`${nice}.${row.format}`)}`);
}));

app.post('/api/assets/:id/like', writeLimiter, ah(async (req, res) => {
  const id = parseId(req.params.id);
  const { data, error } = await sb().rpc('ga_bump', { asset_id: id, col: 'likes', delta: req.body && req.body.undo ? -1 : 1 });
  if (error) throw error;
  if (data == null) throw fail(404, 'Introuvable');
  res.json({ likes: data });
}));

// ---------- Administration ----------
// 1) URLs signées : le navigateur envoie les fichiers directement à Supabase (contourne la limite de 4,5 Mo des fonctions)
app.post('/api/admin/upload-urls', writeLimiter, requireAdmin, ah(async (req, res) => {
  const format = String((req.body && req.body.format) || '').toLowerCase().replace('jpeg', 'jpg');
  if (!FORMATS.has(format)) throw fail(400, 'Format accepté : PNG, PSD, JPG, WEBP, SVG');
  const id = crypto.randomBytes(10).toString('hex');
  const filePath = `files/${id}.${format}`, thumbPath = `thumbs/${id}.webp`;
  const [f, t] = await Promise.all([bucket().createSignedUploadUrl(filePath), bucket().createSignedUploadUrl(thumbPath)]);
  if (f.error) throw f.error;
  if (t.error) throw t.error;
  res.json({ format, maxMb: MAX_FILE_MB, file: { path: filePath, url: f.data.signedUrl }, thumb: { path: thumbPath, url: t.data.signedUrl } });
}));

// 2) Enregistrement en base une fois les fichiers envoyés
app.post('/api/admin/assets', writeLimiter, requireAdmin, ah(async (req, res) => {
  const b = req.body || {};
  const fm = /^files\/([a-f0-9]{20})\.(png|psd|jpg|webp|svg)$/.exec(String(b.filePath));
  const tm = /^thumbs\/([a-f0-9]{20})\.webp$/.exec(String(b.thumbPath));
  if (!fm || !tm || fm[1] !== tm[1] || fm[2] !== b.format) throw fail(400, 'Chemins de fichiers invalides');
  const title = String(b.title || '').trim();
  if (!title || title.length > 120) throw fail(400, 'Titre requis (120 caractères max)');
  if (!CATEGORIES.includes(b.category)) throw fail(400, 'Catégorie invalide');
  const int = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)));

  const [e1, e2] = await Promise.all([bucket().exists(b.filePath), bucket().exists(b.thumbPath)]);
  if (!e1.data || !e2.data) throw fail(400, 'Fichier non reçu : relance l’envoi');

  const row = {
    title, description: String(b.description || '').trim().slice(0, 600), category: b.category,
    tags: (Array.isArray(b.tags) ? b.tags : []).map(t => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 12),
    format: b.format, file_path: b.filePath, thumb_path: b.thumbPath,
    width: int(b.width, 0, 30000), height: int(b.height, 0, 30000), size: int(b.size, 0, MAX_FILE_MB * 1048576),
    color: /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#222222'
  };
  const { data, error } = await sb().from('ga_assets').insert(row).select('id').single();
  if (error) { await bucket().remove([b.filePath, b.thumbPath]); throw error; }
  res.status(201).json({ id: data.id });
}));

app.delete('/api/assets/:id', writeLimiter, requireAdmin, ah(async (req, res) => {
  const id = parseId(req.params.id);
  const { data: row } = await sb().from('ga_assets').select('file_path, thumb_path').eq('id', id).maybeSingle();
  if (!row) throw fail(404, 'Introuvable');
  const { error } = await sb().from('ga_assets').delete().eq('id', id);
  if (error) throw error;
  await bucket().remove([row.file_path, row.thumb_path]);
  res.json({ ok: true });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Route inconnue' }));

// ---------- Statique (en local ; sur Vercel, public/ est servi par le CDN) ----------
// ---------- Pages rendues côté serveur (SEO) ----------
const TEMPLATE = fs.readFileSync(path.join(__dirname, 'views', 'index.html'), 'utf8');
const siteUrl = req => process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
const html = (res, status, body, maxAge = 60) => {
  res.status(status).set('Content-Type', 'text/html; charset=utf-8').set('Cache-Control', `public, max-age=0, s-maxage=${maxAge}, stale-while-revalidate=600`).send(body);
};

app.get('/', ah(async (req, res) => {
  const [meta, list] = await Promise.all([getMeta(), searchAssets({})]);
  html(res, 200, renderPage(TEMPLATE, { kind: 'home', base: siteUrl(req), meta, list }));
}));

app.get('/c/:slug', ah(async (req, res) => {
  const category = CATEGORY_SLUGS[req.params.slug];
  if (!category) return res.redirect(301, '/');
  const [meta, list] = await Promise.all([getMeta(), searchAssets({ category })]);
  html(res, 200, renderPage(TEMPLATE, { kind: 'category', base: siteUrl(req), meta, list, category, slug: req.params.slug }));
}));

app.get('/a/:slug', ah(async (req, res) => {
  const id = parseInt(req.params.slug, 10);
  if (!Number.isSafeInteger(id) || id < 1) return res.redirect(301, '/');
  const { data: row, error } = await sb().from('ga_assets').select(COLS).eq('id', id).maybeSingle();
  if (error) throw error;
  const [meta, list] = await Promise.all([getMeta(), searchAssets({})]);
  if (!row) return html(res, 404, renderPage(TEMPLATE, { kind: 'missing', base: siteUrl(req), meta, list }), 30);
  const asset = publicAsset(row);
  if (req.params.slug !== asset.slug) return res.redirect(301, `/a/${asset.slug}`);
  html(res, 200, renderPage(TEMPLATE, { kind: 'asset', base: siteUrl(req), meta, list, asset }));
}));

app.get('/sitemap.xml', ah(async (req, res) => {
  const { data, error } = await sb().from('ga_assets').select(COLS).order('id', { ascending: false }).limit(5000);
  if (error) throw error;
  res.set('Content-Type', 'application/xml; charset=utf-8').set('Cache-Control', cdn(3600, 86400)).send(sitemap(siteUrl(req), data.map(publicAsset)));
}));
app.get('/robots.txt', (req, res) => res.type('text/plain').set('Cache-Control', cdn(3600, 86400)).send(robots(siteUrl(req))));

// Fichiers statiques (en local ; sur Vercel, public/ est servi par le CDN)
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h', index: false, extensions: ['html'] }));

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status < 500 || err.expose ? err.message : 'Erreur serveur' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`GratLab Assets → http://localhost:${PORT}`));
}
module.exports = app;
