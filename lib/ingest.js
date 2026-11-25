'use strict';
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const sharp = require('sharp');
const { db, DATA_DIR } = require('../db');

const CATEGORIES = [
  'Affiches', 'Réseaux sociaux', 'Logos & Branding', 'Mockups',
  'Textures', 'Icônes & UI', 'Arrière-plans', 'Illustrations'
];
const FORMATS = new Set(['png', 'psd', 'jpg', 'webp', 'svg']);

const insert = db.prepare(`
  INSERT INTO assets (title, description, category, tags, format, filename, thumb, width, height, size, color)
  VALUES (@title, @description, @category, @tags, @format, @filename, @thumb, @width, @height, @size, @color)
`);

function uid() { return crypto.randomBytes(8).toString('hex'); }

function slug(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'asset';
}

/**
 * Enregistre un asset : miniature WebP, dimensions, couleur dominante, ligne SQL.
 * @param {object} p { title, description, category, tags[], format, srcPath, previewPath? }
 *  - srcPath : le fichier à proposer au téléchargement (PNG, PSD…)
 *  - previewPath : image lisible par sharp servant à la miniature (obligatoire pour PSD)
 */
async function ingest(p) {
  const format = String(p.format).toLowerCase();
  if (!FORMATS.has(format)) throw new Error('Format non supporté : ' + format);

  const id = slug(p.title) + '-' + uid();
  const filename = `${id}.${format}`;
  const thumb = `${id}.webp`;
  const dest = path.join(DATA_DIR, 'files', filename);
  fs.copyFileSync(p.srcPath, dest);

  const previewSrc = p.previewPath || p.srcPath;
  const img = sharp(previewSrc, { failOn: 'none' });
  const meta = await img.metadata();

  await sharp(previewSrc, { failOn: 'none' })
    .rotate()
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 78, effort: 4 })
    .toFile(path.join(DATA_DIR, 'thumbs', thumb));

  const { dominant } = await sharp(previewSrc, { failOn: 'none' }).stats();
  const color = '#' + [dominant.r, dominant.g, dominant.b]
    .map(v => v.toString(16).padStart(2, '0')).join('');

  const info = insert.run({
    title: p.title.trim().slice(0, 120),
    description: (p.description || '').trim().slice(0, 600),
    category: p.category,
    tags: (p.tags || []).map(t => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 12).join(','),
    format,
    filename, thumb,
    width: meta.width || 0,
    height: meta.height || 0,
    size: fs.statSync(dest).size,
    color
  });
  return info.lastInsertRowid;
}

module.exports = { ingest, CATEGORIES, FORMATS, slug };
