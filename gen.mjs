// Builds the profile images and README in linzaw.com's folder-tree style.
// Usage: node gen.mjs   (reads calendar.json: GitHub GraphQL contributionCalendar.weeks)
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'assets');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const W = 880;
const MONO = `ui-monospace, 'SFMono-Regular', 'SF Mono', Menlo, Monaco, Consolas, monospace`;
const CH = 0.6; // monospace advance, in em
const themes = {
  light: { ink: '#1f2328', muted: '#656d76', faint: '#8c959f', line: '#d8dee4', empty: '#eef1f4', bg: '#ffffff', dark: false },
  dark:  { ink: '#f0f6fc', muted: '#9198a1', faint: '#6e7681', line: '#30363d', empty: '#161b22', bg: '#0d1117', dark: true },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const T = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${o.size}"${o.weight ? ` font-weight="${o.weight}"` : ''}${o.italic ? ' font-style="italic"' : ''} fill="${o.fill}">${s}</text>`;
const svg = (h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">\n${body}\n</svg>\n`;
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const accent = (t, c) => (t.dark ? mix(c, '#ffffff', 0.3) : c);
function wrap(s, max) {
  const lines = []; let cur = '';
  for (const w of s.split(' ')) {
    if ((cur + ' ' + w).trim().length > max) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  return cur ? [...lines, cur] : lines;
}

// ---- header: like the top of linzaw.com ----
function header(t, weeks) {
  const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => counts[Math.floor(p * (counts.length - 1))] || 1;
  const cuts = [q(0.25), q(0.5), q(0.8)];
  const blue = '#315fd6', strength = [0.3, 0.5, 0.75, 1];
  const cell = 12.5, gap = 3.5, gy = 146;
  const cells = [];
  weeks.forEach((w, i) => w.contributionDays.forEach((d) => {
    const c = d.contributionCount, j = d.weekday;
    const lvl = c === 0 ? -1 : c <= cuts[0] ? 0 : c <= cuts[1] ? 1 : c <= cuts[2] ? 2 : 3;
    const fill = lvl < 0 ? t.empty : mix(t.bg, t.dark ? mix(blue, '#ffffff', 0.2) : blue, strength[lvl]);
    cells.push(`<rect x="${i * (cell + gap)}" y="${gy + j * (cell + gap)}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}"/>`);
  }));
  const H = gy + 7 * (cell + gap) + 40;
  return svg(H, 'Lin Zaw. Shared fight against entropy. Founder of Recallr and Rohingya Education, Queens, New York City.', [
    T(0, 34, 'Lin Zaw', { size: 24, weight: 700, fill: t.ink }),
    `<circle cx="${7 * 24 * CH + 13}" cy="28" r="4.5" fill="${accent(t, blue)}"/>`,
    T(0, 90, 'Shared fight against entropy.', { size: 22, fill: t.ink }),
    T(0, 122, 'Founder of Recallr and Rohingya Education · Queens, New York City', { size: 16, fill: t.muted }),
    ...cells,
    T(0, H - 10, '3,164+ contributions across accounts', { size: 14, fill: t.faint }),
  ].join('\n'));
}

// ---- a folder: icon, name, count ----
const ICON = {
  building: '<path d="M5 18.5h14M7 18.5v-5h5v5M12 18.5V9h5v9.5M9.5 9V5.5h5V9"/>',
  substack: '<path stroke="none" fill="currentColor" d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" transform="translate(3 3) scale(0.75)"/>',
  folder: '<path d="M3.5 6.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/><path d="M3.5 10h17"/>',
  path: '<path d="M6 18c1.2-4.1 3.1-6.2 6-6s4.8-2.1 6-6"/><circle cx="6" cy="18" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="6" r="1.5"/>',
  pillar: '<path d="M5 18.5h14M7 15.5h10M9 8.5h6v7H9zM7 8.5 12 5l5 3.5"/>',
};
function folder(t, g) {
  const c = accent(t, g.color);
  return svg(56, `${g.name}, ${g.rows.length}`, [
    `<g transform="translate(0 16)" color="${c}" stroke="${c}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON[g.icon]}</g>`,
    T(36, 36, esc(g.name), { size: 21, weight: 700, fill: t.ink }),
    T(36 + g.name.length * 21 * CH + 10, 36, String(g.rows.length).padStart(2, '0'), { size: 14, fill: t.faint }),
  ].join('\n'));
}

// ---- a row in a folder: title, tag, link, description, meta ----
function row(t, g, r, last) {
  const X = 40, lines = wrap(r.desc, 84);
  const H = 46 + lines.length * 25 + 34;
  const c = accent(t, g.color);
  const parts = [
    `<line x1="12" y1="0" x2="12" y2="${last ? 25 : H}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<line x1="12" y1="25" x2="28" y2="25" stroke="${t.line}" stroke-width="1.5"/>`,
    T(X, 31, esc(r.title), { size: 19, weight: 700, fill: t.ink }),
  ];
  let x = X + r.title.length * 19 * CH + 14;
  if (r.tag) {
    const w = r.tag.length * 12 * CH + 30;
    parts.push(`<rect x="${x}" y="13" width="${w}" height="23" rx="5" fill="${g.color}" fill-opacity="${t.dark ? 0.22 : 0.1}"/>`);
    parts.push(`<circle cx="${x + 11}" cy="24.5" r="3" fill="${c}"/>`);
    parts.push(T(x + 20, 29, esc(r.tag), { size: 12, weight: 700, italic: true, fill: c }));
    x += w + 14;
  }
  if (r.link) parts.push(T(x, 30, `${esc(r.link)} ↗`, { size: 15, fill: c }));
  lines.forEach((l, i) => parts.push(T(X, 66 + i * 25, esc(l), { size: 16, fill: t.muted })));
  parts.push(T(X, 66 + lines.length * 25 + 4, `// ${esc(r.meta)}`, { size: 13.5, fill: t.faint }));
  return svg(H, `${r.title}. ${r.desc} ${r.meta}`, parts.join('\n'));
}

const groups = [
  { id: 'building', name: 'Building', icon: 'building', color: '#315fd6', rows: [
    { id: 'recallr', title: 'Recallr', tag: 'Building', link: 'recallr-ai.org', href: 'https://recallr-ai.org',
      desc: 'A living memory for everything you read, watch, save, and think. Save it in two taps, ask for it in plain words, and every answer cites your own saves. 740+ on the waitlist before beta.',
      meta: 'Founder · Product · Engineering' },
    { id: 'rohingya', title: 'Rohingya Education', link: 'rohingyaeducation.org', href: 'https://rohingyaeducation.org',
      desc: 'A private coordination platform built to strengthen Rohingya-led education, bringing verified research, camp data, scholarships, outreach, lessons, and the people doing the work into one shared space.',
      meta: 'Founder · Community · Platform' },
    { id: 'bento', title: 'Bento', link: 'takeitapart.app', href: 'https://takeitapart.app',
      desc: 'An open-source Mac app that turns software questions into animated lessons with code you can run locally. Paste a GitHub link to explore the codebase as an interactive map.',
      meta: 'macOS · Electron · WebAssembly' },
  ] },
  { id: 'writing', name: 'Writing', icon: 'substack', color: '#ff6719', rows: [
    { id: 'waves', title: 'Waves of our own making', tag: 'Start here', href: 'https://lhzsksk.substack.com/p/waves-of-our-own-making',
      desc: 'On humanity, creation, and the age of artificial intelligence.', meta: 'Humanity · AI' },
    { id: 'forgot', title: 'The People Progress Forgot', href: 'https://lhzsksk.substack.com/p/the-people-progress-forgot',
      desc: "Why modern progress leaves millions behind, and why our solutions still aren't built to win.", meta: 'Progress · Inequality' },
    { id: 'after', title: 'What comes after the systems we inherited?', href: 'https://lhzsksk.substack.com/p/what-comes-after-the-systems-we-inherited',
      desc: 'The system is still operating. The foundation is not.', meta: 'Systems · Society' },
    { id: 'enough', title: 'Are we actually doing enough?', href: 'https://lhzsksk.substack.com/p/are-we-actually-doing-enough',
      desc: "You won't notice when the guardrails disappear.", meta: 'Risk · Responsibility' },
  ] },
  { id: 'shipped', name: 'Shipped', icon: 'folder', color: '#2f7a55', rows: [
    { id: 'signal', title: 'Signal Studio',
      desc: 'An agent-ready writing system that turns messy thoughts, links, and saves into publishable work through routed specialists, human review, and feedback loops.',
      meta: 'Agent orchestration · Python · Content systems · Jun 2026' },
    { id: 'b2b', title: 'B2B Inventory & Quote Platform',
      desc: 'A full-stack storefront with searchable inventory, cart, image uploads, a protected admin dashboard, and a server-side quote API with email delivery.',
      meta: 'Next.js · Supabase · Tailwind · Oct 2025' },
    { id: 'orbital', title: 'Orbital Mechanics Simulator',
      desc: 'A solar-system simulation modeling gravitational attraction, planetary velocity, and orbit paths, with both a Python model and an interactive 3D browser version.',
      meta: 'Python · Pygame · p5.js · WebGL · Jan 2025' },
  ] },
  { id: 'experience', name: 'Experience', icon: 'path', color: '#b85d32', rows: [
    { id: 'ummah', title: 'Ummah', tag: 'Now',
      desc: 'QA across production workflows for a community platform serving 30,000+ active users in 3,000+ communities.', meta: 'QA · 2026 – now' },
    { id: 'maxx', title: 'MAXX Potential',
      desc: 'A software internship: building a site from scratch with a team, across front-end, back-end, and features, against real deadlines.', meta: 'Software developer intern · 2025' },
  ] },
  { id: 'foundations', name: 'Foundations', icon: 'pillar', color: '#7d7466', rows: [
    { id: 'cuny', title: 'CUNY', desc: 'Systems, structures, patience, and the discipline to understand before decorating.', meta: 'Computer science' },
    { id: 'wmtc', title: 'World Mathematics Team Championship',
      desc: 'An international mathematics competition between countries: hard problems, a clock, and a team that has to think as one.', meta: 'Mathematics · 2016' },
  ] },
  { id: 'more', name: 'More Projects', icon: 'folder', color: '#6657c8', rows: [
    { id: 'buddy', title: 'Recallr Buddy',
      desc: 'Recallr living inside the browser: one memory-aware conversation across every tab, page understanding, one-click saves, and a supervised agent that can click, type, navigate, and verify its work in your real session.',
      meta: 'Chrome extension · Browser agents · 2026' },
    { id: 'hermes', title: 'Hermes State',
      desc: 'A persistent state layer for personal AI agents: research pipelines, long-running memory, scheduled intelligence, and recoverable context across tools.',
      meta: 'Agent infrastructure · Python · 2026' },
    { id: 'chat', title: 'Java Chat System',
      desc: 'A multi-client desktop chat system built directly on TCP sockets, with concurrent server threads, named users, private message routing, and a Swing interface.',
      meta: 'Java · TCP sockets · Concurrency · 2025' },
    { id: 'solar', title: 'Solar Sizing Calculator',
      desc: 'An interactive calculator that turns a year of electricity use, regional sun exposure, and panel output into a complete home solar recommendation.',
      meta: 'JavaScript · Energy modeling · 2024' },
  ] },
];

const calPath = join(here, 'calendar.json');
const weeks = existsSync(calPath) ? JSON.parse(readFileSync(calPath, 'utf8')) : [];

for (const [name, t] of Object.entries(themes)) {
  writeFileSync(join(out, `header-${name}.svg`), header(t, weeks));
  for (const g of groups) {
    writeFileSync(join(out, `${g.id}-${name}.svg`), folder(t, g));
    g.rows.forEach((r, i) => writeFileSync(join(out, `${g.id}-${r.id}-${name}.svg`), row(t, g, r, i === g.rows.length - 1)));
  }
}

// README: every block is a <picture>, so it follows the viewer's GitHub theme.
const pic = (file, alt, href) => {
  const p = `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${file}-dark.svg"><img src="assets/${file}-light.svg" width="100%" alt="${esc(alt)}"></picture>`;
  return href ? `<a href="${href}">${p}</a>` : p;
};
const md = [pic('header', 'Lin Zaw. Shared fight against entropy. Founder of Recallr and Rohingya Education, Queens, New York City.', 'https://linzaw.com'), ''];
for (const g of groups) {
  md.push('<br>', '', pic(g.id, `${g.name} ${String(g.rows.length).padStart(2, '0')}`) + '<br>');
  md.push(g.rows.map((r) => pic(`${g.id}-${r.id}`, `${r.title}. ${r.desc}`, r.href)).join('<br>'), '');
}
md.push('<br>', '',
  '<a href="https://linzaw.com"><img src="https://img.shields.io/badge/linzaw.com-1f2328?style=flat-square" alt="linzaw.com"></a>',
  '<a href="https://lhzsksk.substack.com"><img src="https://img.shields.io/badge/Substack-ff6719?style=flat-square&logo=substack&logoColor=white" alt="Substack"></a>',
  '<a href="https://x.com/lhzzhzhz"><img src="https://img.shields.io/badge/X-1f2328?style=flat-square&logo=x&logoColor=white" alt="X"></a>', '');
writeFileSync(join(here, 'README.md'), md.join('\n'));
console.log('ok');
