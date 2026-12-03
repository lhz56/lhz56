// Generates the profile header and project cards, light and dark.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), 'assets');
mkdirSync(out, { recursive: true });

const FONT = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, 'SF Mono', Menlo, Consolas, monospace`;
const C = { coral: '#ff8a5b', violet: '#9b7bff', green: '#2fbf86', blue: '#3b8cff', amber: '#f5b83d' };

const themes = {
  light: { bg: '#ffffff', panel: '#faf8f6', line: '#ebe7e3', ink: '#121212', soft: '#5c5752', faint: '#9a948e' },
  dark:  { bg: '#0d1117', panel: '#151b23', line: '#262d36', ink: '#f2efeb', soft: '#a9a39c', faint: '#6f6a64' },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function header(t) {
  const W = 1200, H = 340;
  // Bento-style 2x2 tile mark, then a loose grid of tiles fading to the right.
  const tiles = [];
  const cols = [C.coral, C.violet, C.green, C.blue, C.amber];
  let k = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 780 + c * 44, y = 52 + r * 50;
      const on = ((r * 7 + c * 3) % 5 === 0) || (r === 2 && c === 4);
      const op = Math.max(0.12, 1 - Math.abs(c - 4) * 0.17 - Math.abs(r - 2) * 0.16);
      tiles.push(on
        ? `<rect x="${x}" y="${y}" width="34" height="34" rx="9" fill="${cols[k++ % cols.length]}" opacity="${op.toFixed(2)}"/>`
        : `<rect x="${x}" y="${y}" width="34" height="34" rx="9" fill="none" stroke="${t.line}" stroke-width="1.5" opacity="${(op + 0.2).toFixed(2)}"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lin Zaw. I build free Mac apps that teach and listen.">
  <rect width="${W}" height="${H}" rx="22" fill="${t.panel}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="21.5" fill="none" stroke="${t.line}" stroke-width="1.5"/>
  ${tiles.join('\n  ')}
  <g transform="translate(64 70)">
    <rect width="20" height="20" rx="5" fill="${C.coral}"/>
    <rect x="24" width="20" height="20" rx="5" fill="${C.green}"/>
    <rect y="24" width="20" height="20" rx="5" fill="${C.violet}"/>
    <rect x="24" y="24" width="20" height="20" rx="5" fill="${C.blue}"/>
  </g>
  <text x="124" y="104" font-family="${MONO}" font-size="17" fill="${t.faint}" letter-spacing="1">github.com/lhz56</text>
  <text x="60" y="196" font-family="${FONT}" font-size="86" font-weight="700" letter-spacing="-3.5" fill="${t.ink}">Lin Zaw</text>
  <text x="64" y="246" font-family="${FONT}" font-size="27" fill="${t.soft}">I build free Mac apps that teach and listen,</text>
  <text x="64" y="282" font-family="${FONT}" font-size="27" fill="${t.soft}">and run on the AI you already have.</text>
</svg>`;
}

function card(t, p) {
  const W = 600, H = 210;
  const tags = [];
  let x = 32;
  for (const tag of p.tags) {
    const w = tag.length * 7.6 + 22;
    tags.push(`<rect x="${x}" y="158" width="${w}" height="26" rx="13" fill="none" stroke="${t.line}" stroke-width="1.5"/><text x="${x + w / 2}" y="175.5" text-anchor="middle" font-family="${MONO}" font-size="12.5" fill="${t.soft}">${esc(tag)}</text>`);
    x += w + 8;
  }
  const lines = p.blurb.map((l, i) => `<text x="32" y="${110 + i * 25}" font-family="${FONT}" font-size="17.5" fill="${t.soft}">${esc(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.name)}: ${esc(p.blurb.join(' '))}">
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>
  <rect x="32" y="30" width="40" height="40" rx="11" fill="${p.color}"/>
  <text x="52" y="57.5" text-anchor="middle" font-family="${FONT}" font-size="${p.glyphSize || 21}" font-weight="700" fill="#ffffff">${esc(p.glyph)}</text>
  <text x="88" y="58" font-family="${FONT}" font-size="26" font-weight="700" letter-spacing="-0.6" fill="${t.ink}">${esc(p.name)}</text>
  <text x="${W - 32}" y="57" text-anchor="end" font-family="${MONO}" font-size="13" fill="${p.color}">${esc(p.status)}</text>
  ${lines}
  ${tags.join('\n  ')}
</svg>`;
}

const projects = [
  { id: 'lemma', name: 'Lemma', glyph: "∴", glyphSize: 28, color: C.violet, status: 'v0.1.7 · Mac',
    blurb: ['Math, shown as logic. Every step carries the', 'reason it is allowed, and a calculator checks it.'],
    tags: ['electron', 'math', 'claude', 'codex'] },
  { id: 'murmur', name: 'Murmur', glyph: '◉', color: C.green, status: 'open source · Mac',
    blurb: ['Hold Control, talk, and it types. Private', 'dictation that never leaves your Mac.'],
    tags: ['swift', 'swiftui', 'on-device', 'speech'] },
  { id: 'relay', name: 'Relay', glyph: '↯', color: C.blue, status: 'dev preview',
    blurb: ['Hold Space and tell your Mac what to do.', 'A voice-controlled computer agent.'],
    tags: ['swift', 'agents', 'accessibility'] },
  { id: 'atlas', name: 'Atlas Canvas', glyph: '✦', color: C.amber, status: 'web · MCP',
    blurb: ['A research canvas that people and AI agents', 'build together, outside a chat thread.'],
    tags: ['typescript', 'mcp', 'netlify'] },
];

for (const [name, t] of Object.entries(themes)) {
  writeFileSync(join(out, `header-${name}.svg`), header(t));
  for (const p of projects) writeFileSync(join(out, `${p.id}-${name}.svg`), card(t, p));
}
console.log('ok');
