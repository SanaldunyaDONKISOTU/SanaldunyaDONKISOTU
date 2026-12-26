import fs from 'node:fs';
import crypto from 'node:crypto';
import sharp from 'sharp';
import * as icons from 'simple-icons';
import subset from 'subset-font';

const at = p => new URL(p, import.meta.url);
const cfg = JSON.parse(fs.readFileSync(at('config.json')));
const real = fs.existsSync(at('data/github.json'));
const sample = () => {
 const days = Array.from({ length: 364 }, (_, i) => {
  const h = (i * 7919) % 101;
  return [new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), h < 55 ? 0 : h % 9];
 });
 return { commits: 120, prs: 8, issues: 5, stars: 3, repos: 5, total: days.reduce((a, d) => a + d[1], 0), days, lang: { Python: 60, JavaScript: 35, Shell: 5 } };
};
const d = real ? JSON.parse(fs.readFileSync(at('data/github.json'))) : sample();
const font = fs.readFileSync(at('../node_modules/jetbrains-mono/fonts/webfonts/JetBrainsMono-Regular.woff2'));
const themes = {
 light: { bg: '#FBF3EC', line: '#EAD3CC', tx: '#1E0B0C', mu: '#7A5E5A', sq: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'] },
 dark: { bg: '#140A0B', line: '#2E1A1C', tx: '#FBF3EC', mu: '#A98F8B', sq: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'] }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sq = (x, y, s, fill, delay, extra = '') => `<rect ${delay == null ? '' : `class="p" style="animation-delay:${delay.toFixed(2)}s"`} x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .2}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, fill, size = 20, anchor = 'start') => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`;
const icon = (slug, x, y, s, fill) => {
 const i = slug && icons['si' + slug[0].toUpperCase() + slug.slice(1)];
 return i ? `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${i.path}" fill="${fill}"/>`
  : `<path transform="translate(${x} ${y}) scale(${s / 24})" d="M3 4h18v16H3zM7 9l3 3-3 3M13 15h4" stroke="${fill}" stroke-width="2" fill="none"/>`;
};

async function card(name, w, h, c, body, usesData = false) {
 if (usesData && !real) body += text(w - 24, 30, 'Örnek veri', c.mu, 16, 'end');
 const chars = [...new Set(body.replace(/<[^>]*>/g, ' ') + ' &<>"\'')].join('');
 const f = (await subset(font, chars, { targetFormat: 'woff2' })).toString('base64');
 const css = `@font-face{font-family:J;src:url(data:font/woff2;base64,${f})}text{font-family:J,monospace}
.p{transform-box:fill-box;transform-origin:center;animation:p 12s ease-out infinite backwards}
@keyframes p{0%{opacity:0;transform:scale(.3)}6%,93%{opacity:1;transform:scale(1)}98%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.p{animation:none}}`;
 fs.writeFileSync(at(`cards/${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${css}</style><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="${c.bg}" stroke="${c.line}" stroke-width="2"/>${body}</svg>`);
}

const glyphs = '7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543'.split(' ');
const avatarPath = at('avatar.jpg');
const face = fs.existsSync(avatarPath) ? await sharp(avatarPath.pathname).rotate().resize(40, 40, { fit: 'cover', position: 'attention' }).grayscale().raw().toBuffer({ resolveWithObject: true }) : null;

async function header(mode, c) {
 let b = '';
 for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) {
  let v = 0;
  if (face) {
   const g = face.data[(y * 40 + x) * face.info.channels];
   if (g < 225) v = mode === 'light' ? 1 + Math.round((224 - g) / 224 * 3) : 1 + Math.round(g / 224 * 3);
  } else { // fotoğraf yokken geçici desen
   const r = Math.hypot(x - 19.5, y - 19.5); if (r < 18) v = 1 + (Math.floor(r / 3) % 4);
  }
  b += sq(30 + x * 9, 30 + y * 9, 8, c.sq[v], (x + y) * .02);
 }
 const letters = [...cfg.name.toUpperCase()].slice(0, 8).map(ch => glyphs[ch.charCodeAt(0) - 65] || '0000000000');
 const cols = letters.length * 6 + 3, step = Math.min(26, Math.floor(820 / cols));
 for (let x = 0; x < cols; x++) for (let y = 0; y < 9; y++) {
  const i = x - 2, l = letters[Math.floor(i / 6)];
  const on = i >= 0 && l && i % 6 < 5 && y > 0 && y < 8 && (parseInt(l.substr((i % 6) * 2, 2), 16) >> (y - 1)) & 1;
  b += sq(430 + x * step, 50 + y * step, step - 4, c.sq[(x * 7 + y * 13) % 11 < 8 ? 0 : 1], null);
  if (on) b += sq(430 + x * step, 50 + y * step, step - 4, c.sq[3], .6 + x * .07);
 }
 b += text(430, 340, cfg.role, c.tx, 30) + text(430, 376, cfg.location, c.mu, 22);
 await card(`header-${mode}`, 1280, 420, c, b);
}

async function render(mode, c) {
 await header(mode, c);
 let b = text(40, 46, '$ git log --graph', c.mu);
 cfg.about.forEach(([m, date], i) => {
  const y = 96 + i * 52, hash = crypto.createHash('sha1').update(m).digest('hex').slice(0, 7);
  if (i < cfg.about.length - 1) b += `<rect class="p" style="animation-delay:${i * .5 + .2}s" x="47" y="${y}" width="4" height="40" fill="${c.sq[2]}"/>`;
  b += sq(40, y - 16, 18, c.sq[3], i * .5) + `<g class="p" style="animation-delay:${i * .5}s">` + text(80, y, hash, c.sq[3]) + text(190, y, (i ? '' : '(HEAD -> main) ') + m, c.tx) + text(1240, y, date, c.mu, 18, 'end') + '</g>';
 });
 await card(`about-${mode}`, 1280, 110 + cfg.about.length * 52, c, b);

 b = '';
 cfg.stack.forEach(([n, slug], i) => {
  const x = 30 + (i % 8) * 154, y = 24 + Math.floor(i / 8) * 154;
  b += `<g class="p" style="animation-delay:${i * .12}s">` + sq(x, y, 140, c.sq[0]) + icon(slug, x + 46, y + 30, 48, c.sq[3]) + text(x + 70, y + 116, n, c.tx, 17, 'middle') + '</g>';
 });
 await card(`stack-${mode}`, 1280, 40 + Math.ceil(cfg.stack.length / 8) * 154, c, b);

 b = text(24, 34, 'İstatistikler', c.tx);
 [['Commit', d.commits], ['PR', d.prs], ['Issue', d.issues], ['Yıldız', d.stars], ['Depo', d.repos]].forEach(([n, v], i) => {
  const x = 50 + i * 115, k = v ? Math.min(10, 1 + Math.round(Math.log2(v))) : 0;
  for (let j = 0; j < k; j++) b += sq(x + 18, 320 - j * 24, 22, c.sq[1 + Math.min(3, Math.floor(j / 2))], i * .2 + j * .12);
  b += text(x + 29, 320 - k * 24 + 12, v, c.tx, 22, 'middle') + text(x + 29, 372, n, c.mu, 17, 'middle');
 });
 await card(`stats-${mode}`, 630, 400, c, b, true);

 const entries = Object.entries(d.lang).sort((a, z) => z[1] - a[1]).slice(0, 5);
 const sum = entries.reduce((a, e) => a + e[1], 0) || 1;
 const exact = entries.map(e => e[1] / sum * 100), pct = exact.map(Math.floor);
 exact.map((v, i) => [v - pct[i], i]).sort((a, z) => z[0] - a[0]).slice(0, entries.length ? 100 - pct.reduce((a, v) => a + v, 0) : 0).forEach(([, i]) => pct[i]++);
 const colors = [c.sq[3], c.sq[2], c.sq[4], c.sq[1], c.mu], cells = pct.flatMap((n, i) => Array(n).fill(i));
 b = text(24, 34, 'Diller', c.tx);
 for (let i = 0; i < 100; i++) b += sq(30 + (i % 10) * 32, 56 + Math.floor(i / 10) * 32, 28, colors[cells[i]] || c.sq[0], i * .03);
 entries.forEach(([n], i) => b += sq(380, 80 + i * 40, 18, colors[i]) + text(410, 95 + i * 40, `${n} %${pct[i]}`, c.tx, 18));
 await card(`languages-${mode}`, 630, 400, c, b, true);

 let run = [], best = [];
 for (const day of d.days) { run = day[1] ? [...run, day] : []; if (run.length > best.length) best = run; }
 let cur = 0, i = d.days.length - 1; if (d.days[i]?.[1] === 0) i--; while (i >= 0 && d.days[i][1]) { cur++; i--; }
 const inBest = new Map(best.map((x, k) => [x[0], k])), offset = new Date(d.days[0][0]).getUTCDay();
 b = text(30, 40, 'Son bir yıl', c.tx);
 d.days.forEach(([date, n], k) => {
  const p = k + offset, x = 30 + Math.floor(p / 7) * 17, y = 64 + (p % 7) * 17;
  b += sq(x, y, 14, c.sq[n ? Math.min(4, Math.ceil(n / 2)) : 0]);
  if (inBest.has(date)) b += sq(x, y, 14, c.sq[4], 1 + inBest.get(date) * .25, `stroke="${c.tx}"`);
 });
 [[d.total, 'toplam katkı'], [cur, 'güncel seri (gün)'], [best.length, 'en uzun seri (gün)']].forEach(([v, n], k) => b += text(975, 70 + k * 56, v, c.sq[3], 34) + text(1070, 68 + k * 56, n, c.mu, 15));
 if (best.length) b += text(30, 214, `En uzun seri: ${best[0][0]} / ${best.at(-1)[0]}`, c.mu, 17);
 await card(`streak-${mode}`, 1280, 240, c, b, true);

 await card(`projects-${mode}`, 1280, 70, c, sq(30, 25, 20, c.sq[3], 0) + text(64, 43, 'Projeler', c.tx, 24));
 for (const [k, [n, desc, lang, tags]] of cfg.projects.entries())
  await card(`project${k}-${mode}`, 630, 200, c, sq(30, 30, 20, c.sq[3], 0) + text(64, 48, n, c.tx, 26) + text(30, 96, desc, c.mu, 19) + sq(30, 140, 16, c.sq[lang === 'Python' ? 3 : 2], .4) + text(56, 154, lang, c.tx, 17) + text(600, 154, tags.map(t => '#' + t).join(' '), c.mu, 17, 'end'));
 for (const [k, [n, , slug]] of cfg.links.entries())
  await card(`link${k}-${mode}`, 300, 90, c, icon(slug, 60, 29, 32, c.sq[3]) + text(112, 53, n, c.tx, 24));

 b = text(40, 46, '$ git push origin main', c.tx);
 for (let k = 0; k < 60; k++) b += sq(40 + k * 20, 66, 16, c.sq[1 + Math.floor(k / 15)], .5 + k * .06);
 b += `<g class="p" style="animation-delay:4.4s">${text(40, 122, 'Everything up-to-date', c.mu)}</g>`;
 await card(`footer-${mode}`, 1280, 148, c, b);
}

fs.mkdirSync(at('cards/'), { recursive: true });
for (const [mode, c] of Object.entries(themes)) await render(mode, c);
const pic = (n, alt, w) => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" width="${w}" alt="${esc(alt)}"></picture>`;
fs.writeFileSync(at('../README.md'), [
 pic('header', `${cfg.name}, ${cfg.role}`, '100%'),
 pic('about', cfg.about.map(a => a[0]).join('; '), '100%'),
 pic('stack', cfg.stack.map(s => s[0]).join(', '), '100%'),
 pic('stats', 'GitHub istatistikleri', '49%') + ' ' + pic('languages', 'Kullanılan diller', '49%'),
 pic('streak', 'Katkı grafiği ve seri', '100%'),
 pic('projects', 'Projeler', '100%'),
 cfg.projects.map((p, k) => `<a href="https://github.com/${cfg.username}/${p[0]}">${pic('project' + k, `${p[0]}: ${p[1]}`, '49%')}</a>`).join(' '),
 cfg.links.map((l, k) => `<a href="${l[1]}">${pic('link' + k, l[0], '23%')}</a>`).join(' '),
 pic('footer', 'git push origin main: Everything up-to-date', '100%')
].map(x => `<p align="center">${x}</p>`).join('\n') + '\n');
