'use strict';
/**
 * Kit de personnages en aplats (dessinés pour GratLab, aucun personnage existant).
 * person({x, y, s, flip, skin, hair, hairColor, top, topColor, bottom, bottomColor, shoe, pose, acc})
 * (x, y) = pied (centre, au sol). Taille ≈ 520 × s.
 */
const { r2 } = require('./lib');

const SKIN = ['#8A5A3C', '#6B4130', '#A66F4B', '#4A2B1E', '#C08A62', '#5B3626'];
const f = n => r2(n);
const P = pts => pts.map(p => `${f(p[0])} ${f(p[1])}`).join(' L');
const limb = (pts, w, c) => `<path d="M${P(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** début d'une polyligne jusqu'à une longueur donnée (pour les manches) */
function upTo(pts, len) {
  const out = [pts[0]];
  let left = len;
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d <= left) { out.push(pts[i]); left -= d; } else { const t = left / d; out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); left = 0; }
  }
  return out;
}

const POSES = {
  stand: { armL: [[-54, -396], [-64, -312], [-60, -232]], armR: [[54, -396], [64, -312], [60, -232]], legL: [[-24, -250], [-26, -130], [-26, -14]], legR: [[24, -250], [26, -130], [26, -14]] },
  wave: { armL: [[-54, -396], [-64, -312], [-60, -232]], armR: [[54, -396], [112, -420], [118, -508]], legL: [[-24, -250], [-26, -130], [-26, -14]], legR: [[24, -250], [26, -130], [26, -14]] },
  phone: { armL: [[-54, -396], [-64, -312], [-60, -232]], armR: [[54, -396], [92, -318], [58, -392]], legL: [[-24, -250], [-26, -130], [-26, -14]], legR: [[24, -250], [26, -130], [26, -14]], hold: [58, -392, 'phone'] },
  walk: { armL: [[-54, -396], [-90, -322], [-70, -250]], armR: [[54, -396], [86, -320], [96, -246]], legL: [[-22, -250], [-62, -130], [-84, -14]], legR: [[22, -250], [48, -130], [78, -14]] },
  hip: { armL: [[-54, -396], [-112, -328], [-52, -272]], armR: [[54, -396], [112, -328], [52, -272]], legL: [[-24, -250], [-30, -130], [-30, -14]], legR: [[24, -250], [34, -130], [40, -14]] },
  cross: { armL: [[-54, -396], [-70, -318], [30, -336]], armR: [[54, -396], [70, -318], [-30, -352]], legL: [[-24, -250], [-26, -130], [-26, -14]], legR: [[24, -250], [26, -130], [26, -14]] },
  point: { armL: [[-54, -396], [-64, -312], [-60, -232]], armR: [[54, -396], [120, -380], [190, -400]], legL: [[-24, -250], [-26, -130], [-26, -14]], legR: [[24, -250], [30, -130], [36, -14]] },
  hold: { armL: [[-54, -396], [-48, -310], [20, -330]], armR: [[54, -396], [70, -310], [30, -326]], legL: [[-24, -250], [-26, -130], [-26, -14]], legR: [[24, -250], [26, -130], [26, -14]], hold: [28, -330, 'box'] },
  cheer: { armL: [[-54, -396], [-112, -440], [-122, -530]], armR: [[54, -396], [112, -440], [122, -530]], legL: [[-24, -250], [-34, -130], [-34, -14]], legR: [[24, -250], [34, -130], [34, -14]] },
  tablet: { armL: [[-54, -396], [-60, -312], [44, -340]], armR: [[54, -396], [74, -318], [50, -344]], legL: [[-24, -250], [-26, -130], [-26, -14]], legR: [[24, -250], [26, -130], [26, -14]], hold: [48, -342, 'tablet'] }
};

function hairSvg(style, c, skin) {
  const cx = 0, cy = -470;
  switch (style) {
    case 'afro': return { back: `<circle cx="0" cy="-482" r="64" fill="${c}"/>`, front: `<path d="M-38 -480 Q-34 -516 0 -514 Q34 -516 38 -480 Q20 -500 0 -498 Q-20 -500 -38 -480Z" fill="${c}"/>` };
    case 'short': return { back: '', front: `<path d="M-39 -474 Q-44 -520 0 -518 Q44 -520 39 -474 Q28 -500 0 -498 Q-28 -500 -39 -474Z" fill="${c}"/>` };
    case 'fade': return { back: '', front: `<path d="M-37 -480 Q-38 -514 0 -513 Q38 -514 37 -480 Q22 -498 0 -497 Q-22 -498 -37 -480Z" fill="${c}" opacity=".95"/>` };
    case 'braids': return { back: [-30, -15, 0, 15, 30].map(x => `<path d="M${x} -500 Q${x * 1.5} -440 ${x * 1.6} -380" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`).join(''), front: `<path d="M-40 -474 Q-46 -522 0 -520 Q46 -522 40 -474 Q30 -502 0 -500 Q-30 -502 -40 -474Z" fill="${c}"/>` };
    case 'long': return { back: `<path d="M-44 -490 Q-52 -400 -40 -360 L40 -360 Q52 -400 44 -490Z" fill="${c}"/>`, front: `<path d="M-42 -478 Q-46 -522 0 -520 Q46 -522 42 -478 Q26 -500 0 -499 Q-26 -500 -42 -478Z" fill="${c}"/>` };
    case 'bun': return { back: `<circle cx="0" cy="-540" r="26" fill="${c}"/>`, front: `<path d="M-40 -474 Q-46 -520 0 -518 Q46 -520 40 -474 Q30 -500 0 -498 Q-30 -500 -40 -474Z" fill="${c}"/>` };
    case 'wrap': return { back: '', front: `<path d="M-46 -476 Q-52 -534 0 -536 Q54 -532 46 -476 Q24 -500 -4 -498 Q-30 -500 -46 -476Z" fill="${c}"/><path d="M-46 -490 Q-20 -516 14 -508 M-34 -512 Q0 -530 40 -504" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/><path d="M30 -528 Q70 -560 76 -522 Q60 -512 36 -518Z" fill="${c}"/>` };
    case 'beard': return { back: '', front: `<path d="M-38 -478 Q-40 -514 0 -513 Q40 -514 38 -478 Q24 -496 0 -495 Q-24 -496 -38 -478Z" fill="${c}"/><path d="M-34 -462 Q-30 -420 0 -418 Q30 -420 34 -462 Q20 -440 0 -440 Q-20 -440 -34 -462Z" fill="${c}"/>` };
    default: return { back: '', front: '' };
  }
}

function drawPerson(o = {}) {
  const {
    x = 0, y = 0, s = 1, flip = false, skin = SKIN[0], hair = 'short', hairColor = '#1B1210',
    top = 'tee', topColor = '#E4007C', bottom = 'pants', bottomColor = '#12202B', shoe = '#F5F7FF',
    pose = 'stand', glasses = false, accent = '#FFD200', sleeve = null
  } = o;
  const pz = POSES[pose] || POSES.stand;
  const dress = top === 'dress' || top === 'boubou';
  const longSleeve = top === 'long' || top === 'jacket' || top === 'boubou';
  const armW = 26, legW = 40;
  let g = '';
  const h = hairSvg(hair, hairColor, skin);
  const sleeveLen = longSleeve ? 999 : 62;

  const arm = (pts) => limb(pts, armW, skin) + limb(upTo(pts, sleeveLen), armW + 4, topColor);
  // bras arrière (gauche)
  g += arm(pz.armL);
  // jambes
  if (top === 'boubou') {
    g += limb(pz.legL, 30, skin) + limb(pz.legR, 30, skin);
  } else if (top === 'dress') {
    g += limb(pz.legL, 30, skin) + limb(pz.legR, 30, skin);
  } else {
    g += limb(pz.legL, legW, bottomColor) + limb(pz.legR, legW, bottomColor);
  }
  // chaussures
  const shoeAt = p => `<ellipse cx="${f(p[0] + 12)}" cy="${f(p[1] + 4)}" rx="30" ry="13" fill="${shoe}"/>`;
  g += shoeAt(pz.legL[2]) + shoeAt(pz.legR[2]);
  // buste
  const torso = dress
    ? (top === 'boubou'
      ? `<path d="M-62 -408 Q0 -424 62 -408 L96 -30 Q0 -8 -96 -30Z" fill="${topColor}"/><path d="M-26 -414 Q0 -380 26 -414" fill="none" stroke="${accent}" stroke-width="7" stroke-linecap="round"/><path d="M-40 -330 H40 M-46 -300 H46" stroke="${accent}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`
      : `<path d="M-60 -410 Q0 -424 60 -410 L64 -300 L92 -150 Q0 -122 -92 -150 L-64 -300Z" fill="${topColor}"/><path d="M-64 -300 H64" stroke="${accent}" stroke-width="8"/>`)
    : `<path d="M-60 -408 Q0 -424 60 -408 L52 -248 Q0 -236 -52 -248Z" fill="${topColor}"/>` + (top === 'jacket' ? `<path d="M-14 -416 L0 -330 L14 -416Z" fill="#fff" opacity=".9"/><path d="M0 -330 V-244" stroke="#00000033" stroke-width="3"/>` : '');
  g += torso;
  // front arm
  g += arm(pz.armR);
  // objet tenu
  if (pz.hold) {
    const [hx, hy, kind] = pz.hold;
    if (kind === 'phone') g += `<rect x="${hx - 12}" y="${hy - 40}" width="24" height="44" rx="5" fill="#12202B"/><rect x="${hx - 9}" y="${hy - 37}" width="18" height="36" rx="3" fill="${accent}"/>`;
    if (kind === 'box') g += `<rect x="${hx - 52}" y="${hy - 40}" width="104" height="80" rx="6" fill="#C98A3E"/><path d="M${hx - 52} ${hy - 8} H${hx + 52}" stroke="#00000030" stroke-width="6"/><rect x="${hx - 12}" y="${hy - 40}" width="24" height="26" fill="#F2D49B"/>`;
    if (kind === 'tablet') g += `<rect x="${hx - 6}" y="${hy - 70}" width="60" height="84" rx="8" fill="#12202B"/><rect x="${hx - 1}" y="${hy - 64}" width="50" height="72" rx="4" fill="#E9EDEF"/><rect x="${hx + 5}" y="${hy - 56}" width="38" height="10" rx="3" fill="${accent}"/>`;
    g += limb(upTo(pz.armR.slice(1), 1), 0, skin);
  }
  // mains
  g += `<circle cx="${f(pz.armL[2][0])}" cy="${f(pz.armL[2][1])}" r="15" fill="${skin}"/><circle cx="${f(pz.armR[2][0])}" cy="${f(pz.armR[2][1])}" r="15" fill="${skin}"/>`;
  // cou + tête
  g += `<rect x="-14" y="-432" width="28" height="30" rx="10" fill="${skin}"/><path d="M-14 -420 Q0 -402 14 -420 V-424 H-14Z" fill="#00000022"/>`;
  g = `<g>${h.back}</g>` + g;
  g += `<ellipse cx="0" cy="-470" rx="37" ry="43" fill="${skin}"/><ellipse cx="-37" cy="-466" rx="7" ry="11" fill="${skin}"/><ellipse cx="37" cy="-466" rx="7" ry="11" fill="${skin}"/>`;
  g += `<circle cx="-13" cy="-472" r="3.4" fill="#12202B"/><circle cx="13" cy="-472" r="3.4" fill="#12202B"/><path d="M-9 -454 Q0 -446 9 -454" fill="none" stroke="#12202B" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  g += h.front;
  if (glasses) g += `<circle cx="-14" cy="-472" r="11" fill="none" stroke="#12202B" stroke-width="3"/><circle cx="14" cy="-472" r="11" fill="none" stroke="#12202B" stroke-width="3"/><path d="M-3 -472 H3" stroke="#12202B" stroke-width="3"/>`;
  const tf = `translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`;
  return `<g transform="${tf}">${g}</g>`;
}

/** Personnage assis (de profil, tourné vers +x). Origine = hanches sur l'assise ; sol à y+138. */
function drawSeated(o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, skin = SKIN[0], hair = 'short', hairColor = '#1B1210', topColor = '#E4007C', bottomColor = '#12202B', shoe = '#F5F7FF', top = 'tee', glasses = false, typing = true } = o;
  const h = hairSvg(hair, hairColor, skin);
  const longSleeve = top === 'long' || top === 'jacket';
  const arm = typing ? [[6, -150], [64, -64], [150, -70]] : [[6, -150], [40, -70], [58, -6]];
  let g = '';
  g += `<g transform="translate(0 250)">${h.back}</g>`;
  g += limb([[0, 0], [120, 0], [126, 118]], 40, bottomColor) + `<ellipse cx="142" cy="132" rx="30" ry="13" fill="${shoe}"/>`;
  g += `<path d="M-34 -160 Q0 -172 30 -160 L38 4 L-34 4Z" fill="${topColor}"/>`;
  g += limb(arm, 26, skin) + limb(upTo(arm, longSleeve ? 999 : 58), 30, topColor);
  g += `<circle cx="${arm[2][0]}" cy="${arm[2][1]}" r="15" fill="${skin}"/>`;
  g += `<rect x="-12" y="-186" width="26" height="34" rx="10" fill="${skin}"/>`;
  g += `<g transform="translate(2 250)"><ellipse cx="0" cy="-470" rx="37" ry="43" fill="${skin}"/><ellipse cx="-24" cy="-466" rx="7" ry="11" fill="${skin}"/><circle cx="16" cy="-472" r="3.4" fill="#12202B"/><circle cx="31" cy="-472" r="3.4" fill="#12202B"/><path d="M12 -454 Q22 -446 30 -454" fill="none" stroke="#12202B" stroke-width="3" stroke-linecap="round" opacity=".7"/>${h.front}${glasses ? `<circle cx="16" cy="-472" r="11" fill="none" stroke="#12202B" stroke-width="3"/><circle cx="31" cy="-472" r="11" fill="none" stroke="#12202B" stroke-width="3"/>` : ''}</g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})">${g}</g>`;
}

module.exports = { drawPerson, drawSeated, SKIN, POSES };
