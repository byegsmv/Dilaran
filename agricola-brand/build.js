// Agricola.az stationery & collateral — individual reconstructions (print sizes in mm).
// Output: svg/<name>.svg (vector source) and png/<name>.png (300 DPI, true mm size).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIR = __dirname;
const SVGD = path.join(DIR, 'svg');
const PNGD = path.join(DIR, 'png');
fs.mkdirSync(SVGD, { recursive: true });
fs.mkdirSync(PNGD, { recursive: true });

const C = {
  g1: '#3E6B2E', g2: '#7FA64A', g3: '#B9D39A', sage: '#E8F0DC',
  beige: '#D9C9A3', brown: '#B07A3E', dark: '#23421F', ink: '#555555',
  line: '#CFCFCF', white: '#FFFFFF',
};
const S3 = Math.sqrt(3);
const items = [];
const add = (name, W, H, body) => items.push({ name, W, H, body });

const f = (c) => `fill:${c}`;
const pal = (i, j) => [C.g3, C.g2, C.sage, C.g1, C.beige][Math.abs(i * 3 + j * 2) % 5];
const R = (x, y, w, h, fl, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fl}" ${ex}/>`;
const T = (x, y, size, fl, text, weight = 'normal', anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fl}" font-family="Helvetica, Arial, sans-serif" font-weight="${weight}" text-anchor="${anchor}">${text}</text>`;
const hex = (cx, cy, r, st) => {
  const p = [];
  for (let a = 0; a < 6; a++) {
    const t = (a * Math.PI) / 3;
    p.push((cx + r * Math.cos(t)).toFixed(2) + ',' + (cy + r * Math.sin(t)).toFixed(2));
  }
  return `<polygon points="${p.join(' ')}" style="${st}"/>`;
};
// Honeycomb field inside a rectangle; fn(i,j) returns a style string or null (hole).
function hexField(x0, y0, x1, y1, r, fn) {
  let o = '';
  for (let i = -3; ; i++) {
    const cx = i * 1.5 * r;
    if (cx > x1 + r) break;
    if (cx < x0 - r) continue;
    for (let j = -3; ; j++) {
      const cy = j * S3 * r + (Math.abs(i) % 2 ? (S3 * r) / 2 : 0);
      if (cy > y1 + r) break;
      if (cy < y0 - r) continue;
      const st = fn(i, j);
      if (st) o += hex(cx, cy, r, st);
    }
  }
  return o;
}
const cluster = (x, y, r, cols) => {
  const s = `stroke:#fff;stroke-width:${(r * 0.05).toFixed(2)}`;
  return hex(x, y, r, `fill:${cols[0]};${s}`) +
    hex(x + 1.5 * r, y - 0.866 * r, r, `fill:${cols[1]};${s}`) +
    hex(x + 1.5 * r, y + 0.866 * r, r, `fill:${cols[2]};${s}`);
};
// Agricola.az logo: hex cluster + wordmark. cx,cy = visual centre, r = hex radius (mm).
const logo = (cx, cy, r, o = {}) => {
  const tc = o.tc || C.dark, cols = o.cols || [C.g1, C.g2, C.g3];
  const L = cx - 6.6 * r;
  return cluster(L + r, cy, r, cols) + T(L + 3.3 * r, cy + 0.55 * r, (1.5 * r).toFixed(2), tc, 'agricola.az', 'bold');
};
// Placeholder QR block (decorative; not scannable).
function qr(x, y, s, n = 21) {
  let o = R(x, y, s, s, '#fff');
  const c = s / n;
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const fin = (i < 7 && j < 7) || (i >= n - 7 && j < 7) || (i < 7 && j >= n - 7);
    if (fin) continue;
    if (rnd() > 0.5) o += R((x + i * c).toFixed(2), (y + j * c).toFixed(2), (c * 0.98).toFixed(2), (c * 0.98).toFixed(2), C.dark);
  }
  for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    o += R(x + fx * c, y + fy * c, 7 * c, 7 * c, C.dark) +
      R(x + (fx + 1) * c, y + (fy + 1) * c, 5 * c, 5 * c, '#fff') +
      R(x + (fx + 2) * c, y + (fy + 2) * c, 3 * c, 3 * c, C.dark);
  }
  return o;
}
const bottle = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})">` +
  R(4, 0, 12, 8, C.dark, 'rx="1.5"') + R(7, 8, 6, 6, C.g1) +
  R(0, 14, 20, 38, C.g2, 'rx="5"') + R(0, 26, 20, 14, '#fff') +
  T(10, 35, 3.4, C.dark, 'Product', 'bold', 'middle') + '</g>';
const lines = (x, y0, gap, n, wmax, col = '#D6D6D6') => {
  let o = '';
  for (let k = 0; k < n; k++) o += R(x, y0 + k * gap, wmax - (k % 4) * 22, 1.4, col);
  return o;
};
const cornerPat = (i, j) => (Math.abs(i + j) % 3 ? f(pal(i, j)) : null);

// ---------- 1. Business cards ----------
add('01-business-card-front', 90, 50,
  R(0, 0, 90, 50, '#fff') +
  hexField(64, -6, 100, 56, 2.6, cornerPat) +
  logo(28, 16, 2.4) +
  T(10, 34, 3.2, C.dark, 'Name Surname', 'bold') +
  T(10, 39, 2.3, C.g1, 'Position') +
  T(10, 44, 2.2, C.ink, '+994 XX XXX XX XX   |   www.agricola.az'));

add('02-business-card-back', 90, 50,
  R(0, 0, 90, 50, C.g1) +
  hexField(-3, -6, 96, 56, 3.4, () => `fill:none;stroke:${C.g2};stroke-width:0.35`) +
  logo(45, 25, 3, { tc: '#fff', cols: ['#fff', C.g3, C.g2] }));

add('03-business-card-dost-agro-qr', 90, 50,
  R(0, 0, 90, 50, '#fff') +
  cluster(12, 15, 3, [C.g1, C.g2, C.g3]) +
  T(24, 17, 6, C.g1, 'Dost Agro', 'bold') +
  T(12, 30, 2.8, C.dark, 'Name Surname', 'bold') +
  T(12, 35, 2.3, C.ink, 'Position') +
  T(12, 42, 2.2, C.ink, '+994 XX XXX XX XX') +
  qr(60, 10, 22));

add('04-business-card-fermersabot', 90, 50,
  R(0, 0, 90, 50, '#fff') +
  hexField(-3, -6, 30, 20, 2.4, (i, j) => f(pal(i, j))) +
  T(8, 26, 7, C.g1, 'FermerSabot', 'bold') +
  T(8, 32, 2.5, C.ink, 'Name Surname  ·  Position') +
  R(0, 36, 90, 14, C.g1) +
  T(8, 44.5, 2.4, '#fff', '+994 XX XXX XX XX   ·   www.agricola.az'));

add('05-business-card-qr', 90, 50,
  R(0, 0, 90, 50, '#fff') +
  hexField(70, -6, 100, 10, 2.4, cornerPat) +
  qr(8, 8, 34, 25) +
  T(50, 20, 3.4, C.dark, 'Name Surname', 'bold') +
  T(50, 26, 2.4, C.g1, 'Position') +
  T(50, 34, 2.2, C.ink, 'www.agricola.az'));

// ---------- 2. Stationery ----------
add('06-letterhead-A4', 210, 297,
  R(0, 0, 210, 297, '#fff') +
  hexField(150, -8, 215, 42, 6, cornerPat) +
  logo(34, 30, 5) +
  R(20, 52, 170, 0.4, C.line) +
  T(190, 60, 3, C.ink, 'Date', 'normal', 'end') +
  lines(20, 78, 9, 12, 170) +
  R(0, 280, 210, 17, C.g1) +
  hexField(0, 280, 210, 297, 3, () => `fill:none;stroke:${C.g2};stroke-width:0.25`) +
  T(105, 289.5, 3, '#fff', 'agricola.az   ·   www.agricola.az   ·   +994 XX XXX XX XX', 'normal', 'middle'));

add('07-envelope-DL', 220, 110,
  R(0, 0, 220, 110, '#fff', 'stroke="#BDBDBD" stroke-width="0.3"') +
  `<polygon points="0,0 220,0 110,62" style="fill:${C.sage};stroke:#BDBDBD;stroke-width:0.3"/>` +
  hexField(170, 70, 225, 115, 4, cornerPat) +
  logo(40, 92, 3.2));

add('08-presentation-folder-cover', 230, 320,
  R(0, 0, 230, 320, C.g1) +
  hexField(0, 0, 230, 320, 9, (i, j) => (Math.abs(i + j) % 4 === 0 ? f(C.g2) : 'fill:none;stroke:rgba(255,255,255,0.3);stroke-width:0.4')) +
  R(35, 110, 160, 110, '#fff', 'rx="3"') +
  logo(115, 165, 6.4) +
  T(115, 200, 4.2, C.g1, 'Slogan', 'normal', 'middle'));

add('09-presentation-folder-inside', 460, 320,
  R(0, 0, 230, 320, '#fff') +
  hexField(0, 240, 60, 330, 8, cornerPat) +
  R(20, 250, 90, 50, C.sage, 'rx="2"') +
  T(65, 282, 3, C.ink, 'Business card', 'normal', 'middle') +
  R(230, 0, 230, 320, '#fff') +
  hexField(170, -8, 240, 50, 8, cornerPat) +
  R(260, 60, 170, 230, C.sage) +
  R(260, 60, 170, 2, C.g1) +
  T(345, 180, 4, C.g1, 'Documents', 'bold', 'middle') +
  R(228, 0, 4, 320, C.g1));

add('10-notebook-cover-A5', 148, 210,
  R(0, 0, 148, 210, '#fff') +
  hexField(8, 0, 148, 120, 9, cornerPat) +
  R(0, 0, 8, 210, C.g1) +
  logo(80, 152, 6) +
  T(80, 186, 3.5, C.g1, 'Slogan', 'normal', 'middle'));

// ---------- 3. Brochure (tri-fold, 3 panels) ----------
const skyDefs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF1E0"/><stop offset="1" stop-color="#C8DDB0"/></linearGradient></defs>`;
let fieldStripes = '';
for (let k = 0; k < 8; k++) {
  const y = 120 + k * 11;
  fieldStripes += `<polygon points="0,${y} 99,${y - 2} 99,${y + 7} 0,${y + 9}" fill="${[C.g1, C.g2, C.g3, C.g2][k % 4]}"/>`;
}
add('11-brochure-cover-panel', 99, 210,
  skyDefs +
  R(0, 0, 99, 210, 'url(#sky)') +
  fieldStripes +
  T(8, 26, 5, C.g1, 'Brochure title', 'bold') +
  T(8, 34, 3, C.ink, 'Subtitle placeholder') +
  R(0, 170, 99, 40, '#fff') +
  logo(49.5, 188, 3.5));

let svcs = '';
for (let k = 0; k < 5; k++) {
  const y = 62 + k * 24;
  svcs += cluster(12, y, 2.2, [C.g1, C.g2, C.g3]) +
    T(22, y + 1, 3.2, C.dark, 'Service ' + (k + 1), 'bold') +
    T(22, y + 6, 2.4, C.ink, 'Short description placeholder');
}
add('12-brochure-inside-left-panel', 99, 210,
  R(0, 0, 99, 210, '#fff') +
  hexField(-6, -6, 25, 30, 4, cornerPat) +
  T(10, 42, 6, C.g1, 'Services', 'bold') + svcs);

add('13-brochure-inside-right-panel', 99, 210,
  R(0, 0, 99, 210, C.sage) +
  T(10, 42, 6, C.g1, 'Contact', 'bold') +
  T(10, 52, 2.8, C.dark, '+994 XX XXX XX XX') +
  T(10, 58, 2.8, C.dark, 'www.agricola.az') +
  qr(10, 74, 40, 25) +
  T(10, 124, 2.8, C.dark, 'Scan to visit the website') +
  hexField(70, 160, 110, 215, 4, cornerPat) +
  logo(20, 190, 2.6));

// ---------- 4. Product sheets & flyers ----------
add('14-product-information-sheet-A4', 210, 297,
  R(0, 0, 210, 297, '#fff') +
  hexField(150, -8, 215, 40, 6, cornerPat) +
  cluster(22, 26, 4, [C.g1, C.g2, C.g3]) +
  T(37, 31, 8, C.g1, 'Dost Agro', 'bold') +
  R(20, 65, 170, 150, '#fff', `stroke="${C.line}" stroke-width="0.3"`) +
  bottle(60, 72, 2.6) +
  T(130, 90, 4, C.dark, 'Product name', 'bold') +
  T(130, 98, 2.8, C.ink, 'Short product description') +
  R(20, 230, 170, 8, C.g1) +
  T(24, 235.5, 3.2, '#fff', 'Parameter', 'bold') +
  T(120, 235.5, 3.2, '#fff', 'Value', 'bold') +
  [0, 1, 2, 3, 4].map((k) =>
    R(20, 238 + k * 9, 170, 9, k % 2 ? C.sage : '#fff') +
    T(24, 244 + k * 9, 2.8, C.dark, 'Parameter ' + (k + 1)) +
    T(120, 244 + k * 9, 2.8, C.ink, '—')).join('') +
  R(0, 280, 210, 17, C.g1) +
  T(105, 289.5, 3, '#fff', 'agricola.az   ·   www.agricola.az   ·   +994 XX XXX XX XX', 'normal', 'middle'));

add('15-product-flyer-A5', 210, 148,
  R(0, 0, 210, 148, '#F4EEDB') +
  hexField(-6, -6, 50, 155, 8, cornerPat) +
  T(70, 42, 14, C.g1, 'ORGANIC', 'bold') +
  T(70, 54, 4.5, C.dark, 'Product name placeholder') +
  [0, 1, 2].map((k) => T(70, 70 + k * 9, 3.2, C.ink, '•  Benefit placeholder ' + (k + 1))).join('') +
  bottle(160, 26, 1.6) +
  R(0, 126, 210, 22, C.g1) +
  T(105, 140, 3.4, '#fff', 'agricola.az  ·  www.agricola.az  ·  +994 XX XXX XX XX', 'normal', 'middle'));

add('16-product-label-100x60', 100, 60,
  R(0, 0, 100, 60, '#fff', `stroke="${C.g1}" stroke-width="0.6"`) +
  R(0, 0, 28, 60, C.g1) +
  hexField(0, 0, 28, 60, 4, () => 'fill:none;stroke:#fff;stroke-width:0.3') +
  cluster(14, 30, 5, ['#fff', C.g3, C.g2]) +
  T(36, 28, 11, C.g1, 'Scalex', 'bold') +
  T(36, 36, 3, C.ink, 'Product description placeholder') +
  T(36, 50, 3, C.dark, 'Net volume placeholder', 'bold'));

add('17-cosmetic-jar-scalex', 80, 100,
  '<defs><clipPath id="lbl"><rect x="6" y="30" width="68" height="50"/></clipPath></defs>' +
  R(14, 0, 52, 16, C.g1, 'rx="3"') +
  R(6, 14, 68, 84, '#fff', `rx="12" stroke="${C.line}" stroke-width="0.4"`) +
  R(6, 30, 68, 50, C.sage) +
  `<g clip-path="url(#lbl)">` +
  hexField(6, 30, 74, 80, 4, (i, j) => (Math.abs(i + j) % 2 ? f(C.g3) : f(C.sage))) + '</g>' +
  T(40, 58, 10, C.g1, 'scalex', 'bold', 'middle') +
  T(40, 70, 3, C.ink, 'Product description', 'normal', 'middle'));

add('18-id-badge-lanyard-54x86', 54, 86,
  R(0, 0, 54, 86, '#fff', `rx="3" stroke="${C.line}" stroke-width="0.3"`) +
  R(0, 0, 54, 26, C.g1, 'rx="3"') +
  hexField(0, 0, 54, 26, 3, () => `fill:none;stroke:${C.g2};stroke-width:0.3`) +
  `<circle cx="27" cy="4" r="1.4" fill="#E6E6E6"/>` +
  logo(27, 13, 2.3, { tc: '#fff', cols: ['#fff', C.g3, C.g2] }) +
  T(27, 42, 4, C.dark, 'Name Surname', 'bold', 'middle') +
  T(27, 49, 2.8, C.g1, 'Position', 'normal', 'middle') +
  qr(14, 56, 26, 21));

add('19-round-seal-60mm', 60, 60,
  R(0, 0, 60, 60, '#fff') +
  `<circle cx="30" cy="30" r="29" fill="${C.g1}"/>` +
  `<circle cx="30" cy="30" r="23" fill="none" stroke="#fff" stroke-width="0.6"/>` +
  cluster(28, 22, 4, ['#fff', C.g3, C.g2]) +
  T(30, 44, 4.6, '#fff', 'agricola.az', 'bold', 'middle'));

// ---------- Render ----------
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ deviceScaleFactor: 300 / 96, viewport: { width: 1600, height: 1200 } });
  const page = await ctx.newPage();
  for (const it of items) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${it.W}mm" height="${it.H}mm" viewBox="0 0 ${it.W} ${it.H}" style="display:block">${it.body}</svg>`;
    fs.writeFileSync(path.join(SVGD, it.name + '.svg'), svg);
    await page.setContent(`<!doctype html><html><head><style>html,body{margin:0;background:#fff}</style></head><body>${svg}</body></html>`);
    await page.locator('svg').first().screenshot({ path: path.join(PNGD, it.name + '.png') });
    console.log('ok', it.name);
  }
  await browser.close();
})();
