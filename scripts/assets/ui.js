'use strict';
/** Écrans d'interface dessinés à la main (390×844 mobile, 1280×800 bureau). Retournent un fragment SVG. */
const { text, rect, circle, paragraph, measure } = require('./lib');

const U = (str, o) => text(str, { fam: 'sans', ...o });

function statusBar(w, dark) {
  const c = dark ? '#fff' : '#111';
  return U('9:41', { x: 28, y: 34, weight: 700, size: 15, fill: c }) +
    rect(w - 74, 22, 22, 12, 'none', 3, `stroke="${c}" stroke-width="1.5"`) + rect(w - 72, 24, 14, 8, c, 1.5) +
    circle(w - 94, 28, 3, c) + circle(w - 104, 28, 3, c, 'opacity=".5"');
}

function tabBar(w, h, accent, active, bg = '#fff', ink = '#9AA3AE') {
  let s = rect(0, h - 84, w, 84, bg) + rect(0, h - 84, w, 1, '#0000001a');
  for (let i = 0; i < 4; i++) {
    const cx = w / 8 + (w / 4) * i;
    const on = i === active;
    s += rect(cx - 11, h - 62, 22, 22, on ? accent : 'none', 7, on ? '' : `stroke="${ink}" stroke-width="2"`);
  }
  s += rect(w / 2 - 67, h - 12, 134, 5, '#111', 3);
  return s;
}

function wallet(w, h, p) {
  const [deep, vivid, soft, light] = p;
  let s = rect(0, 0, w, h, '#F4F5F7') + statusBar(w, false);
  s += U('Bonjour, Afi', { x: 24, y: 86, weight: 700, size: 26, fill: '#111' });
  s += U('Vendredi 28 novembre', { x: 24, y: 110, weight: 400, size: 14, fill: '#6B7280' });
  s += circle(w - 44, 82, 22, vivid) + U('A', { x: w - 44, y: 90, weight: 700, size: 20, fill: '#fff', anchor: 'middle' });
  // Carte solde
  s += rect(20, 134, w - 40, 188, deep, 26);
  s += `<circle cx="${w - 40}" cy="150" r="110" fill="${vivid}" opacity=".55"/><circle cx="${w - 120}" cy="300" r="90" fill="${soft}" opacity=".18"/>`;
  s += U('Solde disponible', { x: 44, y: 176, weight: 500, size: 14, fill: '#ffffffb0' });
  s += U('245 800', { x: 44, y: 232, weight: 800, size: 46, fill: '#fff' });
  s += U('F CFA', { x: 44 + measure('245 800', { fam: 'sans', weight: 800, size: 46 }) + 10, y: 232, weight: 600, size: 20, fill: '#ffffffc0' });
  s += U('•••• 4821', { x: 44, y: 296, weight: 500, size: 14, fill: '#ffffffb0' });
  s += rect(w - 112, 272, 68, 34, '#ffffff26', 17) + U('+4,2 %', { x: w - 78, y: 294, weight: 700, size: 14, fill: '#fff', anchor: 'middle' });
  // Actions
  const acts = ['Envoyer', 'Recevoir', 'Payer', 'Plus'];
  acts.forEach((a, i) => {
    const cx = 20 + (w - 40) / 8 + ((w - 40) / 4) * i;
    s += circle(cx, 372, 28, '#fff') + rect(cx - 9, 363, 18, 18, i === 0 ? vivid : 'none', 6, i === 0 ? '' : `stroke="${deep}" stroke-width="2.5"`);
    s += U(a, { x: cx, y: 424, weight: 600, size: 13, fill: '#374151', anchor: 'middle' });
  });
  // Transactions
  s += U('Activité récente', { x: 24, y: 478, weight: 700, size: 18, fill: '#111' }) + U('Tout voir', { x: w - 24, y: 478, weight: 600, size: 14, fill: vivid, anchor: 'end' });
  const tx = [['Marché Dantokpa', 'Aujourd’hui · Paiement', '− 12 500', '#111', soft], ['Salaire novembre', 'Hier · Virement', '+ 180 000', '#12805C', '#BBF7D0'], ['Recharge Moov', 'Mardi · Crédit', '− 2 000', '#111', '#FED7AA'], ['Facture SBEE', 'Lundi · Électricité', '− 18 400', '#111', '#BFDBFE']];
  tx.forEach((t, i) => {
    const y = 504 + i * 68;
    s += rect(20, y, w - 40, 58, '#fff', 18) + rect(34, y + 12, 34, 34, t[4], 12);
    s += U(t[0], { x: 82, y: y + 26, weight: 700, size: 15, fill: '#111' }) + U(t[1], { x: 82, y: y + 45, weight: 400, size: 12.5, fill: '#6B7280' });
    s += U(t[2], { x: w - 36, y: y + 35, weight: 700, size: 15, fill: t[3], anchor: 'end' });
  });
  return s + tabBar(w, h, vivid, 0);
}

function delivery(w, h, p) {
  const [deep, vivid, soft, light] = p;
  let s = rect(0, 0, w, h, '#fff') + statusBar(w, false);
  s += U('Livrer à', { x: 24, y: 80, weight: 500, size: 13, fill: '#6B7280' }) + U('Ganhi, Cotonou', { x: 24, y: 104, weight: 700, size: 19, fill: '#111' });
  s += rect(24, 126, w - 48, 48, '#F3F4F6', 24) + circle(50, 150, 8, 'none', 'stroke="#9CA3AF" stroke-width="2"') + U('Un plat, un restaurant…', { x: 70, y: 156, weight: 400, size: 15, fill: '#9CA3AF' });
  ['Tout', 'Local', 'Grillades', 'Pizza', 'Dessert'].forEach((c, i) => {
    const x0 = 24 + [0, 66, 142, 252, 330][i] * 0.88 * 1;
    const wd = measure(c, { fam: 'sans', weight: 600, size: 14 }) + 28;
    s += rect(x0, 192, wd, 36, i === 0 ? deep : '#F3F4F6', 18) + U(c, { x: x0 + wd / 2, y: 215, weight: 600, size: 14, fill: i === 0 ? '#fff' : '#374151', anchor: 'middle' });
  });
  const cards = [[vivid, 'Chez Mama Ayaba', 'Cuisine béninoise', '4,8', '20–30 min'], [soft, 'Le Braisé du Port', 'Grillades · Poisson', '4,6', '25–35 min'], [deep, 'Pizza Atakpa', 'Pizza · Italien', '4,5', '30–40 min']];
  cards.forEach((c, i) => {
    const y = 252 + i * 200;
    s += rect(24, y, w - 48, 128, c[0], 22) + circle(w - 90, y + 40, 60, '#fff', 'opacity=".22"') + circle(90, y + 100, 44, '#000', 'opacity=".12"');
    s += rect(36, y + 12, 74, 28, '#fff', 14) + U(c[4], { x: 73, y: y + 31, weight: 700, size: 12.5, fill: '#111', anchor: 'middle' });
    s += U(c[1], { x: 24, y: y + 156, weight: 700, size: 17, fill: '#111' }) + U(c[2], { x: 24, y: y + 177, weight: 400, size: 13.5, fill: '#6B7280' });
    s += rect(w - 82, y + 138, 58, 30, '#F3F4F6', 15) + U('★ ' + c[3], { x: w - 53, y: y + 158, weight: 700, size: 13, fill: '#111', anchor: 'middle' });
  });
  return s + tabBar(w, h, vivid, 1);
}

function learning(w, h, p) {
  const [deep, vivid, soft, light] = p;
  let s = rect(0, 0, w, h, deep) + statusBar(w, true);
  s += U('Mes cours', { x: 24, y: 92, weight: 800, size: 30, fill: '#fff' });
  s += U('3 en cours · 12 terminés', { x: 24, y: 118, weight: 400, size: 14.5, fill: '#ffffffa8' });
  s += rect(20, 144, w - 40, 176, light, 28);
  s += `<circle cx="${w - 92}" cy="232" r="46" fill="none" stroke="${soft}" stroke-width="12" opacity=".5"/><circle cx="${w - 92}" cy="232" r="46" fill="none" stroke="${vivid}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${2 * Math.PI * 46 * 0.68} 999" transform="rotate(-90 ${w - 92} 232)"/>`;
  s += U('68 %', { x: w - 92, y: 239, weight: 800, size: 19, fill: deep, anchor: 'middle' });
  s += U('Reprendre', { x: 44, y: 184, weight: 600, size: 13, fill: vivid }) + U('Développement web', { x: 44, y: 214, weight: 800, size: 22, fill: deep }) + U('avec HTML, CSS & JavaScript', { x: 44, y: 238, weight: 400, size: 14, fill: '#4B5563' });
  s += rect(44, 262, 138, 40, vivid, 20) + U('Continuer', { x: 113, y: 288, weight: 700, size: 15, fill: '#fff', anchor: 'middle' });
  ['Les balises essentielles', 'Mise en page avec Flexbox', 'Premières interactions JS', 'Publier son site'].forEach((l, i) => {
    const y = 350 + i * 74;
    s += rect(20, y, w - 40, 62, '#ffffff14', 20) + circle(52, y + 31, 16, i < 2 ? vivid : '#ffffff26');
    s += U(l, { x: 82, y: y + 29, weight: 600, size: 15.5, fill: '#fff' }) + U(i < 2 ? 'Terminé' : `${8 + i * 3} min`, { x: 82, y: y + 48, weight: 400, size: 12.5, fill: '#ffffff99' });
  });
  return s + tabBar(w, h, vivid, 2, '#0000003d', '#ffffff80');
}

function dashboard(w, h, p) {
  const [deep, vivid, soft, light] = p;
  const s0 = w / 1280;
  let s = rect(0, 0, w, h, '#F3F4F7');
  s += rect(0, 0, 232, h, deep) + rect(24, 28, 28, 28, vivid, 9) + U('Kora', { x: 64, y: 50, weight: 800, size: 22, fill: '#fff' });
  ['Aperçu', 'Ventes', 'Clients', 'Stock', 'Rapports', 'Réglages'].forEach((n, i) => {
    const y = 100 + i * 50;
    if (i === 0) s += rect(14, y - 12, 204, 40, '#ffffff1c', 12);
    s += rect(28, y - 2, 16, 16, i === 0 ? soft : 'none', 5, i === 0 ? '' : 'stroke="#ffffff80" stroke-width="2"') + U(n, { x: 58, y: y + 12, weight: i === 0 ? 700 : 500, size: 15, fill: i === 0 ? '#fff' : '#ffffffa8' });
  });
  s += U('Aperçu des ventes', { x: 268, y: 66, weight: 800, size: 28, fill: '#111827' }) + U('Du 1er au 28 novembre', { x: 268, y: 92, weight: 400, size: 14.5, fill: '#6B7280' });
  s += rect(w - 190, 40, 150, 44, vivid, 22) + U('Exporter', { x: w - 115, y: 68, weight: 700, size: 15, fill: '#fff', anchor: 'middle' });
  const kpi = [['Chiffre d’affaires', '4 820 000 F', '+12,4 %'], ['Commandes', '1 284', '+8,1 %'], ['Panier moyen', '3 750 F', '−1,2 %'], ['Nouveaux clients', '312', '+22 %']];
  const kw = (w - 268 - 40 - 3 * 20) / 4;
  kpi.forEach((k, i) => {
    const x = 268 + i * (kw + 20);
    s += rect(x, 120, kw, 112, '#fff', 20) + U(k[0], { x: x + 22, y: 154, weight: 500, size: 13.5, fill: '#6B7280' }) + U(k[1], { x: x + 22, y: 194, weight: 800, size: 28, fill: '#111827' });
    s += U(k[2], { x: x + 22, y: 218, weight: 700, size: 13, fill: k[2].startsWith('−') ? '#DC2626' : '#12805C' });
  });
  const cw = w - 268 - 40;
  s += rect(268, 252, cw * 0.64, 300, '#fff', 20) + U('Ventes par jour', { x: 292, y: 286, weight: 700, size: 17, fill: '#111827' });
  const pts = [40, 62, 48, 80, 66, 98, 84, 120, 104, 138, 126, 160];
  const gx = 292, gw = cw * 0.64 - 48, gy = 520, gh = 190;
  const path = pts.map((v, i) => `${i ? 'L' : 'M'}${gx + (gw / 11) * i},${gy - v * 1.1}`).join('');
  s += `<path d="${path}L${gx + gw},${gy} L${gx},${gy}Z" fill="${vivid}" opacity=".12"/><path d="${path}" fill="none" stroke="${vivid}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  for (let i = 0; i < 4; i++) s += rect(gx, gy - 40 - i * 48, gw, 1, '#E5E7EB');
  const tx = 268 + cw * 0.64 + 20, tw = cw * 0.36 - 20;
  s += rect(tx, 252, tw, 300, '#fff', 20) + U('Meilleurs produits', { x: tx + 22, y: 286, weight: 700, size: 17, fill: '#111827' });
  [['Pagne wax 6 yards', 82], ['Sac en raphia', 64], ['Huile de karité', 51], ['Sandales cuir', 38]].forEach((r, i) => {
    const y = 318 + i * 56;
    s += U(r[0], { x: tx + 22, y: y + 14, weight: 500, size: 14, fill: '#374151' }) + rect(tx + 22, y + 24, tw - 44, 8, '#EEF0F3', 4) + rect(tx + 22, y + 24, (tw - 44) * (r[1] / 100), 8, i === 0 ? vivid : soft, 4);
  });
  return s;
}

const SCREENS = { wallet: [390, 844, wallet], delivery: [390, 844, delivery], learning: [390, 844, learning], dashboard: [1280, 800, dashboard] };

/** Dessine un écran dans une zone (x,y,w,h) avec coins arrondis */
function placeScreen(kind, pal, x, y, w, h, radius, id) {
  const [bw, bh, fn] = SCREENS[kind];
  const sc = Math.max(w / bw, h / bh);
  const ox = x + (w - bw * sc) / 2, oy = y + (h - bh * sc) / 2;
  return {
    defs: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"/></clipPath>`,
    svg: `<g clip-path="url(#${id})"><g transform="translate(${ox} ${oy}) scale(${sc})">${fn(bw, bh, pal)}</g></g>`
  };
}

module.exports = { SCREENS, placeScreen };
