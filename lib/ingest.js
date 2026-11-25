'use strict';
/**
 * Import « côté Node » (script de seed, outils internes) :
 * génère la miniature WebP avec sharp, envoie fichier + miniature dans Supabase Storage,
 * puis crée la ligne en base. Nécessite sharp (devDependency) — non utilisé sur Vercel.
 */
const fs = require('fs');
const crypto = require('crypto');
const sharp = require('sharp');
const { sb, bucket } = require('./supabase');
const { CATEGORIES, FORMATS } = require('./constants');

const MIME = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', psd: 'image/vnd.adobe.photoshop' };

async function ingest({ title, description = '', category, tags = [], format, srcPath, previewPath }) {
  format = String(format).toLowerCase();
  if (!FORMATS.has(format)) throw new Error('Format non supporté : ' + format);
  if (!CATEGORIES.includes(category)) throw new Error('Catégorie invalide : ' + category);

  const id = crypto.randomBytes(10).toString('hex');
  const filePath = `files/${id}.${format}`;
  const thumbPath = `thumbs/${id}.webp`;
  const previewSrc = previewPath || srcPath;

  const meta = await sharp(previewSrc, { failOn: 'none' }).metadata();
  const thumb = await sharp(previewSrc, { failOn: 'none' })
    .rotate().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78, effort: 4 }).toBuffer();
  const { dominant } = await sharp(previewSrc, { failOn: 'none' }).stats();
  const color = '#' + [dominant.r, dominant.g, dominant.b].map(v => v.toString(16).padStart(2, '0')).join('');

  const file = fs.readFileSync(srcPath);
  const up1 = await bucket().upload(filePath, file, { contentType: MIME[format], cacheControl: '31536000', upsert: false });
  if (up1.error) throw up1.error;
  const up2 = await bucket().upload(thumbPath, thumb, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
  if (up2.error) { await bucket().remove([filePath]); throw up2.error; }

  const { data, error } = await sb().from('ga_assets').insert({
    title: title.trim().slice(0, 120),
    description: description.trim().slice(0, 600),
    category,
    tags: tags.map(t => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 12),
    format, file_path: filePath, thumb_path: thumbPath,
    width: meta.width || 0, height: meta.height || 0, size: file.length, color
  }).select('id').single();
  if (error) { await bucket().remove([filePath, thumbPath]); throw error; }
  return data.id;
}

module.exports = { ingest };
