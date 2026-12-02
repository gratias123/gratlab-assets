'use strict';
// Aperçu rapide d'un module du catalogue : node scripts/assets/preview.js mockups [out.png]
const fs = require('fs');
const sharp = require('sharp');
const { compositeSvg } = require('./render');
(async () => {
  const mod = require('./' + process.argv[2]);
  const out = process.argv[3] || '/tmp/claude-0/-home-claude/68f5b717-4be4-5a72-bbd9-15f2bd38b0cb/scratchpad/prev.png';
  const tiles = [];
  for (const [title, , fn, args] of mod.list) {
    const prod = fn(args);
    const png = await sharp(Buffer.from(compositeSvg(prod))).resize({ width: 520, height: 520, fit: 'contain', background: '#888' }).png().toBuffer();
    tiles.push(png);
    console.log('ok', title);
  }
  const cols = 3, rows = Math.ceil(tiles.length / cols);
  await sharp({ create: { width: cols * 520, height: rows * 520, channels: 3, background: '#777' } })
    .composite(tiles.map((input, i) => ({ input, left: (i % cols) * 520, top: Math.floor(i / cols) * 520 }))).png().toFile(out);
})().catch(e => { console.error(e); process.exit(1); });
