import fs from 'node:fs';
import crypto from 'node:crypto';
import sharp from 'sharp';
import * as icons from 'simple-icons';
import subset from 'subset-font';

const at = p => new URL(p, import.meta.url);
const cfg = JSON.parse(fs.readFileSync(at('config.json')));
// hem eski (liste) hem yeni (nesne) config yapısını okur
cfg.about = (cfg.about || []).map(x => Array.isArray(x) ? [x[0], x[1], ''] : [x.title, x.date, x.description || '']);
cfg.stack = Array.isArray(cfg.stack) ? cfg.stack : Object.values(cfg.stack || {}).flat();
cfg.projects = (cfg.projects || []).map(x => Array.isArray(x) ? x : [x.name, x.description || '', x.language || '', x.tags || []]);
cfg.links = (cfg.links || []).map(x => Array.isArray(x) ? x : [x.title, x.url, x.icon || '']);
const wrap = (str, n) => String(str).split(' ').reduce((l, w) => { const t = l.length ? l[l.length - 1] + ' ' + w : w; if (l.length && t.length <= n) l[l.length - 1] = t; else l.push(w); return l; }, []);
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
 light: { bg: '#F3F8F4', line: '#B7D3BE', tx: '#06210F', mu: '#4C6B56', sq: ['#DFEDE2', '#A9DDB6', '#4FBF6E', '#128C3A', '#06551F'] },
 dark: { bg: '#020A05', line: '#14532D', tx: '#D8FFE4', mu: '#5E9C73', sq: ['#0A1C10', '#0B4A22', '#0F8A3A', '#19D45C', '#8CFFB0'] }
};
const brand = { 'Linux':'#FCC624','Kali Linux':'#557C94','Windows':'#0078D4','Wireshark':'#1679A7','Nmap':'#4682B4','Metasploit':'#2596CD','Burp Suite':'#FF6633','SQLmap':'#2E9E5B','Python':'#3776AB','Bash':'#4EAA25','PHP':'#777BB4','MySQL':'#4479A1','JavaScript':'#F7DF1E','Telegram':'#26A5E4','VirtualBox':'#2F61B4','VMware':'#8A9BA8','Shell':'#89E051','HTML':'#E34C26','CSS':'#663399' };
// terminal penceresi başlık çubuğu
const bar = (w, title, c) => `<path d="M2 44H${w - 2}" stroke="${c.line}" stroke-width="2"/>` + ['#FF5F56', '#FFBD2E', '#27C93F'].map((f, i) => `<circle cx="${24 + i * 22}" cy="23" r="6" fill="${f}"/>`).join('') + text(96, 29, title, c.mu, 16);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sq = (x, y, s, fill, delay, extra = '') => `<rect ${delay == null ? '' : `class="p" style="animation-delay:${delay.toFixed(2)}s"`} x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .2}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, fill, size = 20, anchor = 'start') => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`;
const icon = (slug, x, y, s, fill) => {
 const i = slug && icons['si' + slug[0].toUpperCase() + slug.slice(1)];
 return i ? `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${i.path}" fill="${fill}"/>`
  : `<path transform="translate(${x} ${y}) scale(${s / 24})" d="M3 4h18v16H3zM7 9l3 3-3 3M13 15h4" stroke="${fill}" stroke-width="2" fill="none"/>`;
};

const files = {};
async function card(name, w, h, c, body, usesData = false) {
 if (usesData && !real) body += text(w - 24, 30, 'Örnek veri', c.mu, 16, 'end');
 const chars = [...new Set(body.replace(/<[^>]*>/g, ' ') + ' &<>"\'')].join('');
 const f = (await subset(font, chars, { targetFormat: 'woff2' })).toString('base64');
 const css = `@font-face{font-family:J;src:url(data:font/woff2;base64,${f})}text{font-family:J,monospace}
.p{transform-box:fill-box;transform-origin:center;animation:p 12s ease-out infinite backwards}
@keyframes p{0%{opacity:0;transform:scale(.3)}6%,93%{opacity:1;transform:scale(1)}98%,100%{opacity:0}}
@keyframes fall{from{transform:translateY(-400px)}to{transform:translateY(460px)}}.rain{animation:fall 7s linear infinite}
@keyframes blink{50%{opacity:0}}.cur{animation:blink 1s step-end infinite}
@media(prefers-reduced-motion:reduce){.p,.rain,.cur{animation:none}}`;
 const svg = (`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${css}</style><clipPath id="k"><rect width="${w}" height="${h}" rx="18"/></clipPath><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="${c.bg}" stroke="${c.line}" stroke-width="2"/><g clip-path="url(#k)">${body}</g></svg>`);
 const file = `${name}-${crypto.createHash('sha1').update(svg).digest('hex').slice(0, 8)}.svg`;
 files[name] = file;
 fs.writeFileSync(at(`cards/${file}`), svg);
}

const glyphs = '7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543'.split(' ');
const avatarPath = at('avatar.jpg');
const COLS = 66, ROWS = 46;
let art = null;
if (fs.existsSync(avatarPath)) {
 const img = sharp(avatarPath.pathname).rotate();
 const { width, height } = await sharp(avatarPath.pathname).metadata();
 const cw = Math.min(width, Math.round(height * .86));
 const { data, info } = await img.extract({ left: Math.floor((width - cw) / 2), top: 0, width: cw, height }).resize(COLS, ROWS, { fit: 'fill' }).grayscale().raw().toBuffer({ resolveWithObject: true });
 const g = Array.from({ length: COLS * ROWS }, (_, i) => data[i * info.channels]);
 // kenara bağlı açık alanlar arka plan sayılır
 const bg = new Set(), q = g.map((_, i) => i).filter(i => i < COLS || i % COLS === 0 || i % COLS === COLS - 1 || i >= COLS * (ROWS - 1));
 while (q.length) {
  const i = q.pop();
  if (i < 0 || i >= COLS * ROWS || bg.has(i) || g[i] < 232) continue;
  bg.add(i); q.push(i - COLS, i + COLS); if (i % COLS) q.push(i - 1); if (i % COLS < COLS - 1) q.push(i + 1);
 }
 art = { g, bg };
}
const ascii = mode => Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => {
 const i = y * COLS + x;
 if (art.bg.has(i)) return ' ';
 const ramp = '.:-=+*ox#%@', v = Math.pow(art.g[i] / 255, 1.7);
 return ramp[Math.round((mode === 'dark' ? v : 1 - v) * (ramp.length - 1))];
}).join(''));

async function header(mode, c) {
 const accent = mode === 'dark' ? '#FFA657' : '#953800', val = mode === 'dark' ? '#A5D6FF' : '#0A3069';
 let b = bar(1280, 'trj@github: ~$ neofetch', c);
 if (art) ascii(mode).forEach((line, y) => b += `<text class="p" style="animation-delay:${(y * .04).toFixed(2)}s" x="30" y="${72 + y * 11}" font-size="11" fill="${c.tx}" textLength="435" xml:space="preserve">${esc(line)}</text>`);
 const months = Math.floor((Date.now() - Date.UTC(2020, 10, 17)) / 2629746000);
 const rows = [
  ['# Profil'],
  ['Ad', 'TRJ'],
  ['Rol', 'SOC Analyst Adayı, Güvenlik Aracı Geliştiricisi'],
  ['Hedef', 'Profesyonel SOC Analyst olmak'],
  ['# Uzmanlık alanları'],
  ['Sistemler', 'Linux, Kali Linux, Windows'],
  ['Ağ', 'TCP/IP, DNS, HTTP/S, ARP, DHCP, VLAN'],
  ['Güvenlik', 'Wireshark, Nmap, Burp Suite, Metasploit, SQLmap'],
  ['Geliştirme', 'Python, Bash, PHP, MySQL'],
  ['# Şu an öğreniyorum'],
  ['SIEM', 'Wazuh, Security Onion, ELK Stack'],
  ['Savunma', 'Incident Response, Threat Hunting, Log analizi'],
  ['# İletişim'],
  ['Instagram', 'furkankinalix'],
  ['Blog', 'trj-blog.yazilimburada.com.tr'],
  ['Forum', 'trjflarum.yazilimburada.com.tr']
 ];
 let y = 58;
 rows.forEach(([k, v], i) => {
  const head = v === undefined;
  y += head ? 34 : 25;
  b += `<g class="p" style="animation-delay:${(.4 + i * .14).toFixed(2)}s">`;
  if (head) b += text(510, y, k.slice(2), accent, 18) + `<path d="M510 ${y + 9}H1250" stroke="${c.line}" stroke-width="1"/>`;
  else b += text(510, y + 4, k, c.mu, 16) + text(660, y + 4, v, c.tx, 16);
  b += '</g>';
 });
 b += text(30, 610, `GitHub'da ${Math.floor(months / 12)} yıl ${months % 12} ay`, c.mu, 16) + text(1250, 610, `${d.repos} depo   ${d.commits} commit (son 1 yıl)   ${d.stars} yıldız`, val, 16, 'end');
 await card(`header-${mode}`, 1280, 630, c, b, true);
}

async function render(mode, c) {
 await header(mode, c);
 let b = bar(1280, '$ git log --graph', c);
 cfg.about.forEach(([m, date, desc], i) => {
  const y = 100 + i * 70, hash = crypto.createHash('sha1').update(m).digest('hex').slice(0, 7);
  if (i < cfg.about.length - 1) b += `<rect class="p" style="animation-delay:${i * .5 + .2}s" x="47" y="${y}" width="4" height="56" fill="${c.sq[2]}"/>`;
  b += sq(40, y - 16, 18, c.sq[3], i * .5) + `<g class="p" style="animation-delay:${i * .5}s">` + text(80, y, hash, c.sq[3]) + text(190, y, (i ? '' : '(HEAD -> main) ') + m, c.tx) + text(190, y + 26, desc, c.mu, 16) + text(1240, y, date, c.mu, 18, 'end') + '</g>';
 });
 await card(`about-${mode}`, 1280, 90 + cfg.about.length * 70, c, b);

 const goal = cfg.career_goal, focus = cfg.focus || [];
 if (goal || focus.length) {
  b = bar(1280, '$ cat focus.md', c);
  focus.forEach((f, i) => b += `<g class="p" style="animation-delay:${i * .15}s">` + sq(40 + (i % 2) * 620, 72 + Math.floor(i / 2) * 36, 16, c.sq[3]) + text(68 + (i % 2) * 620, 86 + Math.floor(i / 2) * 36, f, c.tx, 19) + '</g>');
  let y = 90 + Math.ceil(focus.length / 2) * 36;
  if (goal) {
   b += text(40, y + 16, '> ' + goal.title, c.sq[3], 22);
   for (const line of wrap(goal.description, 110)) b += text(40, (y += 27) + 22, line, c.mu, 17);
   b += text(40, y += 62, (goal.interests || []).join('  /  '), c.tx, 17);
  }
  await card(`focus-${mode}`, 1280, y + 30, c, b);
 }

 b = '';
 cfg.stack.forEach(([n, slug], i) => {
  const x = 30 + (i % 8) * 154, y = 24 + Math.floor(i / 8) * 154;
  b += `<g class="p" style="animation-delay:${i * .12}s">` + sq(x, y, 140, c.sq[0]) + icon(slug, x + 46, y + 30, 48, brand[n] || c.sq[3]) + text(x + 70, y + 116, n, c.tx, 17, 'middle') + '</g>';
 });
 await card(`stack-${mode}`, 1280, 40 + Math.ceil(cfg.stack.length / 8) * 154, c, b);

 b = bar(630, '$ ./stats.sh', c);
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
 const colors = entries.map(([n]) => brand[n] || c.mu), cells = pct.flatMap((n, i) => Array(n).fill(i));
 b = bar(630, '$ cloc --by-language .', c);
 for (let i = 0; i < 100; i++) b += sq(30 + (i % 10) * 32, 62 + Math.floor(i / 10) * 32, 28, colors[cells[i]] || c.sq[0], i * .03);
 entries.forEach(([n], i) => b += sq(380, 80 + i * 40, 18, colors[i]) + text(410, 95 + i * 40, `${n} %${pct[i]}`, c.tx, 18));
 await card(`languages-${mode}`, 630, 400, c, b, true);

 let run = [], best = [];
 for (const day of d.days) { run = day[1] ? [...run, day] : []; if (run.length > best.length) best = run; }
 let cur = 0, i = d.days.length - 1; if (d.days[i]?.[1] === 0) i--; while (i >= 0 && d.days[i][1]) { cur++; i--; }
 const inBest = new Map(best.map((x, k) => [x[0], k])), offset = new Date(d.days[0][0]).getUTCDay();
 b = text(30, 40, '$ tail -f activity.log', c.tx);
 d.days.forEach(([date, n], k) => {
  const p = k + offset, x = 30 + Math.floor(p / 7) * 17, y = 64 + (p % 7) * 17;
  b += sq(x, y, 14, c.sq[n ? Math.min(4, Math.ceil(n / 2)) : 0]);
  if (inBest.has(date)) b += sq(x, y, 14, c.sq[4], 1 + inBest.get(date) * .25, `stroke="${c.tx}"`);
 });
 [[d.total, 'toplam katkı'], [cur, 'güncel seri (gün)'], [best.length, 'en uzun seri (gün)']].forEach(([v, n], k) => b += text(975, 70 + k * 56, v, c.sq[3], 34) + text(1070, 68 + k * 56, n, c.mu, 15));
 if (best.length) b += text(30, 214, `En uzun seri: ${best[0][0]} / ${best.at(-1)[0]}`, c.mu, 17);
 await card(`streak-${mode}`, 1280, 240, c, b, true);

 await card(`projects-${mode}`, 1280, 70, c, sq(30, 25, 20, c.sq[3], 0) + text(64, 43, '$ ls -la ~/projeler', c.tx, 24));
 for (const [k, [n, desc, lang, tags]] of cfg.projects.entries())
  await card(`project${k}-${mode}`, 630, 206, c, sq(30, 30, 20, c.sq[3], 0) + text(64, 48, n, c.tx, 26) + wrap(desc, 52).slice(0, 3).map((line, j) => text(30, 90 + j * 24, line, c.mu, 18)).join('') + sq(30, 164, 16, c.sq[lang === 'Python' ? 3 : 2], .4) + text(56, 178, lang, c.tx, 17) + text(600, 178, tags.map(t => '#' + t).join(' '), c.mu, 17, 'end'));
 for (const [k, [n, , slug]] of cfg.links.entries())
  await card(`link${k}-${mode}`, 300, 90, c, icon(slug, 60, 29, 32, c.sq[3]) + text(112, 53, n, c.tx, 24));

 b = text(40, 46, '$ git push origin main', c.tx);
 for (let k = 0; k < 60; k++) b += sq(40 + k * 20, 66, 16, c.sq[1 + Math.floor(k / 15)], .5 + k * .06);
 b += `<g class="p" style="animation-delay:4.4s">${text(40, 122, 'Everything up-to-date. Connection closed.', c.mu)}</g>`;
 await card(`footer-${mode}`, 1280, 148, c, b);
}

fs.rmSync(at('cards/'), { recursive: true, force: true });
fs.mkdirSync(at('cards/'), { recursive: true });
for (const [mode, c] of Object.entries(themes)) await render(mode, c);
const pic = (n, alt, w) => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${files[n + '-dark']}"><img src="profile/cards/${files[n + '-light']}" width="${w}" alt="${esc(alt)}"></picture>`;
fs.writeFileSync(at('../README.md'), [
 pic('header', `${cfg.name}, ${cfg.role}`, '100%'),
 pic('about', cfg.about.map(a => a[0]).join('; '), '100%'),
 ...(cfg.focus || cfg.career_goal ? [pic('focus', 'Odak alanları ve kariyer hedefi', '100%')] : []),
 pic('stack', cfg.stack.map(s => s[0]).join(', '), '100%'),
 pic('stats', 'GitHub istatistikleri', '49%') + ' ' + pic('languages', 'Kullanılan diller', '49%'),
 pic('streak', 'Katkı grafiği ve seri', '100%'),
 pic('projects', 'Projeler', '100%'),
 cfg.projects.map((p, k) => `<a href="https://github.com/${cfg.username}/${p[0]}">${pic('project' + k, `${p[0]}: ${p[1]}`, '49%')}</a>`).join(' '),
 cfg.links.map((l, k) => `<a href="${l[1]}">${pic('link' + k, l[0], '23%')}</a>`).join(' '),
 pic('footer', 'git push origin main: Everything up-to-date', '100%')
].map(x => `<p align="center">${x}</p>`).join('\n') + '\n');
