'use strict';

const CATEGORIES = [
  'Affiches', 'Réseaux sociaux', 'Logos & Branding', 'Mockups',
  'Textures', 'Icônes & UI', 'Arrière-plans', 'Illustrations'
];
const FORMATS = new Set(['png', 'psd', 'jpg', 'webp', 'svg']);
const MAX_FILE_MB = 50; // limite du plan gratuit Supabase Storage

module.exports = { CATEGORIES, FORMATS, MAX_FILE_MB };
