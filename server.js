'use strict';
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const os = require('os');

const { db, DATA_DIR } = require('./db');
const { ingest, CATEGORIES, FORMATS } = require('./lib/ingest');

const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const PAGE_SIZE = 24;
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB || 80);

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'img-src': ["'self'", 'data:', 'blob:'],
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'"],
      'font-src': ["'self'"]
    }
  },
  crossOriginResourcePolicy: { policy: 'same-origin' }
}));
app.use(compression());
app.use(express.json({ limit: '10kb' }));

const apiLimiter = rateLimit({ windowMs: 60_000, limit: 240, standardHeaders: true, legacyHeaders: false });
const dlLimiter = rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false });
const writeLimiter = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false });

// ---------- Helpers ----------
const SORTS = {
  recent: 'a.created_at DESC, a.id DESC',
  popular: 'a.downloads DESC, a.id DESC',
  liked: 'a.likes DESC, a.id DESC'
};

function toFtsQuery(q) {
  // Préfixe chaque terme ; supprime tout ce qui n'est pas lettre/chiffre (évite l'injection FTS)
  const terms = String(q).normalize('NFC').split(/\s+/)
    .map(t => t.replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean).slice(0, 8);
  return terms.length ? terms.map(t => `"${t}"*`).join(' AND ') : '';
}

function publicAsset(r) {
  return {
    id: r.id, title: r.title, description: r.description, category: r.category,
    tags: r.tags ? r.tags.split(',') : [], format: r.format,
    width: r.width, height: r.height, size: r.size, color: r.color,
    downloads: r.downloads, likes: r.likes, createdAt: r.created_at,
    thumb: `/thumbs/${r.thumb}`
  };
}

function safeEqual(a, b) {
  const ba = Buffer.from(a), bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function requireAdmin(req, res, next) {
  const token = req.get('x-admin-token') || '';
  if (!ADMIN_TOKEN || !safeEqual(token, ADMIN_TOKEN)) {
    return res.status(401).json({ error: 'Accès refusé' });
  }
  next();
}

// ---------- API ----------
app.use('/api', apiLimiter);

app.get('/api/meta', (req, res) => {
  const counts = db.prepare('SELECT category, COUNT(*) n FROM assets GROUP BY category').all();
  const byCat = Object.fromEntries(counts.map(c => [c.category, c.n]));
  const total = db.prepare('SELECT COUNT(*) n, COALESCE(SUM(downloads),0) d FROM assets').get();
  const formats = db.prepare('SELECT format, COUNT(*) n FROM assets GROUP BY format').all();
  res.set('Cache-Control', 'public, max-age=30');
  res.json({
    categories: CATEGORIES.map(name => ({ name, count: byCat[name] || 0 })),
    formats: formats.map(f => ({ name: f.format, count: f.n })),
    total: total.n, downloads: total.d,
    uploadEnabled: Boolean(ADMIN_TOKEN)
  });
});

app.get('/api/assets', (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const sort = SORTS[req.query.sort] ? req.query.sort : 'recent';
  const where = [];
  const params = {};

  if (req.query.category && CATEGORIES.includes(req.query.category)) {
    where.push('a.category = @category'); params.category = req.query.category;
  }
  if (req.query.format && FORMATS.has(String(req.query.format))) {
    where.push('a.format = @format'); params.format = req.query.format;
  }
  if (req.query.ids) {
    const ids = String(req.query.ids).split(',').map(n => parseInt(n, 10)).filter(Number.isInteger).slice(0, 300);
    where.push(`a.id IN (${ids.length ? ids.join(',') : '0'})`);
  }
  const fts = req.query.q ? toFtsQuery(req.query.q) : '';
  if (fts) { where.push('a.id IN (SELECT rowid FROM assets_fts WHERE assets_fts MATCH @fts)'); params.fts = fts; }

  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = db.prepare(`SELECT COUNT(*) n FROM assets a ${w}`).get(params).n;
  const rows = db.prepare(
    `SELECT a.* FROM assets a ${w} ORDER BY ${SORTS[sort]} LIMIT @limit OFFSET @offset`
  ).all({ ...params, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });

  res.set('Cache-Control', 'public, max-age=15');
  res.json({
    items: rows.map(publicAsset),
    page, pageSize: PAGE_SIZE, total,
    hasMore: page * PAGE_SIZE < total
  });
});

app.get('/api/assets/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const row = db.prepare('SELECT * FROM assets WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Introuvable' });
  const similar = db.prepare(
    'SELECT * FROM assets WHERE category = ? AND id != ? ORDER BY downloads DESC, id DESC LIMIT 8'
  ).all(row.category, row.id);
  res.json({ ...publicAsset(row), similar: similar.map(publicAsset) });
});

app.get('/api/assets/:id/download', dlLimiter, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const row = db.prepare('SELECT * FROM assets WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Introuvable' });
  const file = path.join(DATA_DIR, 'files', row.filename);
  if (!fs.existsSync(file)) return res.status(410).json({ error: 'Fichier indisponible' });
  db.prepare('UPDATE assets SET downloads = downloads + 1 WHERE id = ?').run(id);
  const nice = row.title.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'asset';
  res.download(file, `${nice}.${row.format}`);
});

app.post('/api/assets/:id/like', writeLimiter, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const delta = req.body && req.body.undo ? -1 : 1;
  const info = db.prepare(
    'UPDATE assets SET likes = MAX(0, likes + ?) WHERE id = ?'
  ).run(delta, id);
  if (!info.changes) return res.status(404).json({ error: 'Introuvable' });
  res.json({ likes: db.prepare('SELECT likes FROM assets WHERE id = ?').get(id).likes });
});

// ---------- Upload (admin) ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: os.tmpdir(),
    filename: (req, file, cb) => cb(null, 'up-' + crypto.randomBytes(8).toString('hex'))
  }),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 2 }
}).fields([{ name: 'file', maxCount: 1 }, { name: 'preview', maxCount: 1 }]);

app.post('/api/assets', writeLimiter, requireAdmin, (req, res) => {
  upload(req, res, async err => {
    const cleanup = () => Object.values(req.files || {}).flat().forEach(f => fs.unlink(f.path, () => {}));
    try {
      if (err) throw new Error(err.code === 'LIMIT_FILE_SIZE' ? `Fichier trop lourd (max ${MAX_UPLOAD_MB} Mo)` : err.message);
      const file = req.files && req.files.file && req.files.file[0];
      if (!file) throw new Error('Fichier manquant');

      const ext = path.extname(file.originalname).slice(1).toLowerCase().replace('jpeg', 'jpg');
      if (!FORMATS.has(ext)) throw new Error('Format accepté : PNG, PSD, JPG, WEBP, SVG');
      const preview = req.files.preview && req.files.preview[0];
      if (ext === 'psd' && !preview) throw new Error('Un PSD nécessite une image d’aperçu (PNG/JPG)');

      const { title, description, category, tags } = req.body;
      if (!title || !title.trim()) throw new Error('Titre requis');
      if (!CATEGORIES.includes(category)) throw new Error('Catégorie invalide');

      const id = await ingest({
        title, description, category, format: ext,
        tags: String(tags || '').split(','),
        srcPath: file.path,
        previewPath: preview ? preview.path : undefined
      });
      cleanup();
      res.status(201).json({ id });
    } catch (e) {
      cleanup();
      res.status(400).json({ error: e.message });
    }
  });
});

app.delete('/api/assets/:id', writeLimiter, requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const row = db.prepare('SELECT * FROM assets WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Introuvable' });
  db.prepare('DELETE FROM assets WHERE id = ?').run(id);
  fs.unlink(path.join(DATA_DIR, 'files', row.filename), () => {});
  fs.unlink(path.join(DATA_DIR, 'thumbs', row.thumb), () => {});
  res.json({ ok: true });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Route inconnue' }));

// ---------- Fichiers statiques ----------
app.use('/thumbs', express.static(path.join(DATA_DIR, 'thumbs'), {
  maxAge: '30d', immutable: true, index: false, fallthrough: false
}));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h', extensions: ['html'] }));

// Chaque asset a une URL partageable (/a/12) servie par la même page
app.get('/a/:id', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`GratLab Assets → http://localhost:${PORT}`));
}
module.exports = app;
