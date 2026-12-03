// Builds the profile images in linzaw.com's style. Run: node gen.mjs
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), 'assets');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const MONO = `ui-monospace, 'SFMono-Regular', 'SF Mono', Menlo, Monaco, Consolas, monospace`;
const themes = {
  light: { paper: '#faf8f5', raised: '#fffefd', ink: '#171714', muted: '#8a8984', faint: '#b9b8b3', line: '#e6e4e0', chip: '#f1efeb', blue: '#315fd6', chipBlue: '#e3e9f8' },
  dark:  { paper: '#11100e', raised: '#191815', ink: '#f2efe9', muted: '#8f8c85', faint: '#5d5a54', line: '#2a2925', chip: '#22211d', blue: '#7f9ef0', chipBlue: '#1e2740' },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${o.size || 16}"${o.weight ? ` font-weight="${o.weight}"` : ''} fill="${o.fill}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.style ? ` font-style="${o.style}"` : ''}>${s}</text>`;

function header(t) {
  const W = 1200, H = 520;
  const tree = [
    ['Building', null],
    ['Recallr', 'Founder · Product · Engineering', true],
    ['Rohingya Education', 'Founder · Community · Platform'],
    ['Bento', 'Open source · macOS'],
  ];
  let y = 168;
  const rows = [];
  rows.push(T(790, 128, 'Selected work', { size: 15, fill: t.muted }));
    rows.push(`<line x1="798" y1="${y - 5}" x2="812" y2="${y - 5}" stroke="${t.line}" stroke-width="1.5"/>`);
  rows.push(`<path d="M822 ${y - 14} h6 l2 2.5 h9 v12 h-17 z" fill="none" stroke="${t.blue}" stroke-width="1.6" stroke-linejoin="round"/>`);
  rows.push(T(848, y, 'Now', { size: 18, fill: t.blue }));
  tree.slice(1).forEach(([name, sub, building], i) => {
    y += i === 0 ? 54 : 66;
    rows.push(`<line x1="830" y1="${y - 6}" x2="842" y2="${y - 6}" stroke="${t.line}" stroke-width="1.5"/>`);
    rows.push(T(852, y, esc(name), { size: 19, weight: 700, fill: t.ink }));
    if (building) {
      rows.push(`<rect x="952" y="${y - 16}" width="64" height="20" rx="4" fill="${t.chipBlue}"/>`);
      rows.push(T(984, y - 2, 'Building', { size: 11.5, weight: 700, style: 'italic', fill: t.blue, anchor: 'middle' }));
    }
    rows.push(T(852, y + 25, `// ${esc(sub)}`, { size: 13.5, fill: t.muted }));
  });
  rows.splice(1, 0, `<line x1="798" y1="150" x2="798" y2="${y + 4}" stroke="${t.line}" stroke-width="1.5"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lin Zaw. I build Recallr, software that remembers the person, not just the prompt.">
  <rect width="${W}" height="${H}" rx="16" fill="${t.paper}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="15.5" fill="none" stroke="${t.line}" stroke-width="1.5"/>
  ${T(72, 84, 'Lin Zaw', { size: 21, weight: 700, fill: t.ink })}
  <circle cx="174" cy="78" r="4" fill="${t.blue}"/>
  ${T(72, 186, 'I build', { size: 38, weight: 700, fill: t.ink })}
  <rect x="244" y="146" width="226" height="58" rx="8" fill="${t.chip}" stroke="${t.line}" stroke-width="1.5"/>
  <rect x="258" y="160" width="30" height="30" rx="6" fill="#171714"/>
  <path d="M258 166 a6 6 0 0 1 6 -6 h18 a6 6 0 0 1 6 6 v8 h-30 z" fill="#315fd6"/>
  ${T(273, 181, 'R', { size: 15, weight: 700, fill: '#ffffff', anchor: 'middle' })}
  ${T(298, 188, 'Recallr', { size: 38, weight: 700, fill: t.ink })}
  ${T(478, 186, '—software', { size: 38, weight: 700, fill: t.ink })}
  ${T(72, 250, 'that remembers the person,', { size: 38, weight: 700, fill: t.ink })}
  ${T(72, 306, 'not just the prompt.', { size: 38, weight: 700, fill: t.ink })}
  ${T(72, 372, 'Founder and software builder working where AI,', { size: 18, fill: t.muted })}
  ${T(72, 400, 'product thinking, and human memory meet.', { size: 18, fill: t.muted })}
  ${rows.join('\n  ')}
  <line x1="72" y1="452" x2="${W - 72}" y2="452" stroke="${t.line}" stroke-width="1.5"/>
  ${T(72, 482, '<tspan font-weight="700" fill="' + t.ink + '">Queens</tspan>, New York City', { size: 14.5, fill: t.muted })}
  ${T(W / 2, 482, 'Shared fight against entropy.', { size: 14.5, fill: t.muted, anchor: 'middle' })}
  ${T(W - 72, 482, 'linzaw.com', { size: 14.5, fill: t.muted, anchor: 'end' })}
</svg>`;
}

// One row of the "Building" index: number, name, role chip, two lines, facts.
function project(t, p) {
  const W = 1200, H = 236;
  const facts = [];
  let x = 150;
  for (const f of p.facts) {
    const w = f.length * 8.6 + 26;
    facts.push(`<rect x="${x}" y="176" width="${w}" height="30" rx="6" fill="${f === p.facts[0] && p.highlight ? t.chipBlue : t.chip}"/>`);
    facts.push(T(x + w / 2, 196, esc(f), { size: 13.5, weight: f === p.facts[0] && p.highlight ? 700 : 400, fill: f === p.facts[0] && p.highlight ? t.blue : t.muted, anchor: 'middle' }));
    x += w + 10;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.name)}. ${esc(p.lines.join(' '))}">
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="${t.raised}" stroke="${t.line}" stroke-width="1.5"/>
  ${T(56, 74, p.n, { size: 15, fill: t.faint })}
  <rect x="88" y="46" width="40" height="40" rx="9" fill="${p.tile}"/>
  ${T(108, 73, esc(p.glyph), { size: 20, weight: 700, fill: '#ffffff', anchor: 'middle' })}
  ${T(150, 76, esc(p.name), { size: 30, weight: 700, fill: t.ink })}
  ${T(W - 56, 72, `${esc(p.url)} ↗`, { size: 15, fill: t.blue, anchor: 'end' })}
  ${T(150, 122, esc(p.lines[0]), { size: 17, fill: t.muted })}
  ${T(150, 148, esc(p.lines[1]), { size: 17, fill: t.muted })}
  ${facts.join('\n  ')}
  ${T(W - 56, 196, `// ${esc(p.role)}`, { size: 13.5, fill: t.muted, anchor: 'end' })}
</svg>`;
}

const projects = [
  { id: 'recallr', n: '01', name: 'Recallr', glyph: 'R', tile: '#315fd6', url: 'recallr-ai.org', highlight: true,
    lines: ['A living memory for everything you read, watch, save, and think.', 'Save it in two taps. Ask for it in plain words. Every answer cites your own saves.'],
    facts: ['740+ waitlist before beta', 'iPhone · iPad · Mac · Web', 'Chrome agent'], role: 'Founder · Product · Engineering' },
  { id: 'rohingya', n: '02', name: 'Rohingya Education', glyph: 'R', tile: '#b85d32', url: 'rohingyaeducation.org', highlight: true,
    lines: ['Helping Rohingya refugee children in Cox’s Bazar keep learning. One shared space for', 'verified research, camp data, scholarships, outreach, lessons, and the people doing it.'],
    facts: ['1.2M+ refugees, over half children', 'Rohingya-led', 'Live crisis map'], role: 'Founder · Community · Platform' },
  { id: 'bento', n: '03', name: 'Bento', glyph: 'B', tile: '#ff8a5b', url: 'takeitapart.app',
    lines: ['Ask anything, get a lesson you can run. Paste any GitHub repo, get its blueprint.', 'A free, open-source Mac app on the Claude, ChatGPT, Gemini or Copilot plan you have.'],
    facts: ['Product Hunt #12 of the day', 'MIT', 'macOS · Electron · WASM'], role: 'Solo · Open source' },
];

for (const [name, t] of Object.entries(themes)) {
  writeFileSync(join(out, `header-${name}.svg`), header(t));
  for (const p of projects) writeFileSync(join(out, `${p.id}-${name}.svg`), project(t, p));
}
console.log('ok');
