import { escXml, shortHash, wrapCardSvg } from './svg.mjs';
import { getIconSvgMarkup } from './icons.mjs';

// 5x7 crisp pixel bitmap font for header name
const PIXEL_FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
  '-': ['000', '000', '000', '111', '000', '000', '000'],
  '.': ['0', '0', '0', '0', '0', '0', '1']
};

function seededRandom(seed) {
  let x = Math.sin(seed * 9973 + 17) * 10000;
  return x - Math.floor(x);
}

function buildNameMatrix(text) {
  const clean = String(text || 'VAN HAO').toUpperCase();
  const rows = Array.from({ length: 7 }, () => []);
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    for (let r = 0; r < 7; r += 1) {
      if (i > 0) rows[r].push(0);
      for (const bit of glyph[r]) {
        rows[r].push(bit === '1' ? 1 : 0);
      }
    }
  }
  return rows;
}

export async function renderHeaderCard({ config, palette, avatarGrid }) {
  const width = 1280;
  const height = 420;
  const cell = 8;
  const step = 9;
  const avatarX = 34;
  const avatarY = 30;

  // 40x40 portrait squares
  const avatarSquares = [];
  for (let r = 0; r < avatarGrid.length; r += 1) {
    for (let c = 0; c < avatarGrid[r].length; c += 1) {
      const shadeIdx = avatarGrid[r][c];
      const x = avatarX + c * step;
      const y = avatarY + r * step;
      if (shadeIdx === null) {
        avatarSquares.push(
          `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${palette.squares[0]}" opacity="0.22"/>`
        );
      } else {
        const delay = ((r + c) * 0.022).toFixed(2);
        avatarSquares.push(
          `<rect class="av-sq" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${palette.portraitShades[shadeIdx]}"/>`
        );
      }
    }
  }

  // Right-side contribution-grid name matrix (47 cols x 11 rows)
  const nameMatrix = buildNameMatrix(config.headerName);
  const nameCols = nameMatrix[0].length;
  const gridCols = Math.max(46, nameCols + 6);
  const gridRows = 11;
  const padLeft = Math.floor((gridCols - nameCols) / 2);
  const padTop = 2;
  const nCell = 14;
  const nStep = 16.5;
  const gridOriginX = 446;
  const gridOriginY = 48;

  const gridSquares = [];
  for (let r = 0; r < gridRows; r += 1) {
    for (let c = 0; c < gridCols; c += 1) {
      const nr = r - padTop;
      const nc = c - padLeft;
      const isLetter =
        nr >= 0 && nr < 7 && nc >= 0 && nc < nameCols && nameMatrix[nr][nc] === 1;
      const x = (gridOriginX + c * nStep).toFixed(1);
      const y = (gridOriginY + r * nStep).toFixed(1);
      const randLevel = Math.floor(seededRandom(r * 101 + c * 37) * 3);
      const baseColor = palette.squares[randLevel];

      if (isLetter) {
        const delay = (0.35 + c * 0.028).toFixed(2);
        const sweepDelay = (1.9 + c * 0.022).toFixed(2);
        gridSquares.push(
          `<rect x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${baseColor}" opacity="0.35"/>` +
            `<rect class="nm-lit" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${palette.accent}"/>` +
            `<rect class="nm-sweep" opacity="0" style="animation-delay:${sweepDelay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="#FFFFFF"/>`
        );
      } else {
        const bgDelay = (0.15 + (c % 9) * 0.04).toFixed(2);
        gridSquares.push(
          `<rect class="nm-bg" opacity="0.24" style="animation-delay:${bgDelay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${baseColor}"/>`
        );
      }
    }
  }

  const extraCss = `
    @keyframes avPop {
      0% { opacity: 0; transform: scale(0.5); }
      10%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.5); }
    }
    .av-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: avPop 13s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes nmBgDim {
      0%, 6% { opacity: 0.92; }
      16%, 86% { opacity: 0.22; }
      94%, 100% { opacity: 0.92; }
    }
    .nm-bg {
      animation: nmBgDim 13s ease-in-out infinite both;
    }
    @keyframes nmLightUp {
      0%, 4% { opacity: 0; transform: scale(0.6); }
      13%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.6); }
    }
    .nm-lit {
      transform-box: fill-box;
      transform-origin: center;
      animation: nmLightUp 13s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes nmSweepLight {
      0%, 10% { opacity: 0; }
      16% { opacity: 0.55; }
      24%, 100% { opacity: 0; }
    }
    .nm-sweep {
      animation: nmSweepLight 13s ease-in-out infinite both;
    }
  `;

  const displayName = escXml(config.displayName);
  const role = escXml(config.role);
  const location = escXml(config.location);
  const tagline = escXml(config.tagline);

  const body = `
    <rect x="24" y="20" width="380" height="380" rx="12" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
    ${avatarSquares.join('\n    ')}
    <g>
      <rect x="444" y="26" width="110" height="16" rx="4" fill="${palette.squares[0]}" stroke="${palette.border}" stroke-width="1"/>
      <text x="499" y="37.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${palette.accent}">@${escXml(config.username)}</text>
      <text x="1244" y="37.5" text-anchor="end" font-size="10.5" fill="${palette.textSecondary}">40×40 pixel portrait · contribution grid</text>
    </g>
    ${gridSquares.join('\n    ')}
    <line x1="446" y1="246" x2="1244" y2="246" stroke="${palette.border}" stroke-width="1"/>
    <text x="446" y="284" font-size="24" font-weight="700" fill="${palette.text}">${displayName}</text>
    <text x="446" y="316" font-size="15.5" font-weight="700" fill="${palette.accent}">${role}</text>
    <text x="446" y="346" font-size="13" fill="${palette.textSecondary}">“${tagline}”</text>
    <g transform="translate(446, 366)">
      <rect x="0" y="0" width="196" height="28" rx="6" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="10" y="9" width="10" height="10" rx="2" fill="${palette.accent}"/>
      <text x="28" y="18.5" font-size="12" font-weight="700" fill="${palette.text}">${location}</text>
      <rect x="208" y="0" width="176" height="28" rx="6" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="218" y="9" width="10" height="10" rx="2" fill="${palette.squares[3]}"/>
      <text x="236" y="18.5" font-size="12" font-weight="700" fill="${palette.text}">lepcodeai.com</text>
      <rect x="396" y="0" width="222" height="28" rx="6" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="406" y="9" width="10" height="10" rx="2" fill="${palette.squares[2]}"/>
      <text x="424" y="18.5" font-size="12" font-weight="700" fill="${palette.text}">TikTok @lepcodeai</text>
    </g>
  `;

  return wrapCardSvg({
    width,
    height,
    title: `${config.displayName} Header Card`,
    palette,
    extraCss,
    textCorpus: displayName + role + location + tagline + config.username + 'lepcodeai.com TikTok @lepcodeai 40×40 pixel portrait contribution grid',
    body
  });
}

export async function renderAboutCard({ config, palette }) {
  const width = 1280;
  const rowH = 52;
  const headerH = 66;
  const commits = config.about || [];
  const height = headerH + commits.length * rowH + 24;

  const lineStartY = headerH + 20;
  const lineEndY = headerH + (commits.length - 1) * rowH + 20;
  const lineLen = Math.max(10, lineEndY - lineStartY);

  const rowsMarkup = [];
  let corpus = 'git log --graph --oneline about me ';

  for (let i = 0; i < commits.length; i += 1) {
    const c = commits[i];
    const hash = shortHash(c.message + c.date);
    const cy = headerH + i * rowH + 20;
    const delay = (0.25 + i * 0.28).toFixed(2);
    const headPill = c.branch
      ? `<rect x="190" y="${cy - 11}" width="112" height="22" rx="5" fill="${palette.squares[0]}" stroke="${palette.accent}" stroke-width="1"/>` +
        `<text x="246" y="${cy + 3.5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${palette.accent}">${escXml(c.branch)}</text>`
      : '';
    const msgX = c.branch ? 316 : 190;
    corpus += hash + c.message + c.date + (c.branch || '');

    rowsMarkup.push(`
      <g class="commit-row" style="animation-delay:${delay}s">
        <rect x="44" y="${cy - 7}" width="14" height="14" rx="3" fill="${i === 0 ? palette.accent : palette.squares[3]}" stroke="${palette.card}" stroke-width="2"/>
        <text x="80" y="${cy + 4.5}" font-size="13.5" font-weight="700" fill="${palette.accent}">${hash}</text>
        ${headPill}
        <text x="${msgX}" y="${cy + 4.5}" font-size="14" fill="${palette.text}">${escXml(c.message)}</text>
        <text x="1236" y="${cy + 4.5}" text-anchor="end" font-size="12.5" fill="${palette.textSecondary}">${escXml(c.date)}</text>
      </g>
    `);
  }

  const extraCss = `
    @keyframes branchDraw {
      0% { stroke-dashoffset: ${lineLen}; }
      18%, 88% { stroke-dashoffset: 0; }
      95%, 100% { stroke-dashoffset: ${lineLen}; }
    }
    .branch-line {
      stroke-dasharray: ${lineLen};
      stroke-dashoffset: ${lineLen};
      animation: branchDraw 12s ease-in-out infinite both;
    }
    @keyframes rowIn {
      0% { opacity: 0; transform: translateX(-8px); }
      10%, 88% { opacity: 1; transform: translateX(0); }
      95%, 100% { opacity: 0; transform: translateX(-8px); }
    }
    .commit-row {
      animation: rowIn 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g transform="translate(32, 22)">
      <rect x="0" y="3" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <rect x="16" y="3" width="12" height="12" rx="2.5" fill="${palette.squares[2]}"/>
      <text x="38" y="13.5" font-size="14" font-weight="700" fill="${palette.text}">$ git log --graph --oneline</text>
      <text x="1216" y="13.5" text-anchor="end" font-size="12" fill="${palette.textSecondary}">about.me</text>
    </g>
    <line x1="32" y1="52" x2="1248" y2="52" stroke="${palette.border}" stroke-width="1"/>
    <line x1="51" y1="${lineStartY}" x2="51" y2="${lineEndY}" stroke="${palette.squares[1]}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
    <line class="branch-line" x1="51" y1="${lineStartY}" x2="51" y2="${lineEndY}" stroke="${palette.squares[3]}" stroke-width="3" stroke-linecap="round"/>
    ${rowsMarkup.join('\n    ')}
  `;

  return wrapCardSvg({
    width,
    height,
    title: 'About Me Git Log Card',
    palette,
    extraCss,
    textCorpus: corpus,
    body
  });
}

export async function renderStackCard({ config, palette }) {
  const width = 1280;
  const tools = (config.stack || []).slice(0, 16);
  const cols = 8;
  const tileW = 142;
  const tileH = 86;
  const gap = 12;
  const startX = 30;
  const startY = 66;
  const rowsCount = Math.ceil(tools.length / cols);
  const height = startY + rowsCount * (tileH + gap) + 18;

  const tiles = [];
  let corpus = 'stack.grid(16) Tech Stack & AI Toolkit ';
  for (let i = 0; i < tools.length; i += 1) {
    const t = tools[i];
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * (tileW + gap);
    const y = startY + r * (tileH + gap);
    const delay = (0.15 + i * 0.08).toFixed(2);
    corpus += t.name;

    const iconMarkup = getIconSvgMarkup(t.slug, 28, palette.accent, tileW / 2 - 14, 16);
    tiles.push(`
      <g class="stack-tile" style="animation-delay:${delay}s" transform="translate(${x}, ${y})">
        <rect x="0" y="0" width="${tileW}" height="${tileH}" rx="10" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="8" y="8" width="6" height="6" rx="1.5" fill="${palette.squares[(i % 3) + 2]}"/>
        ${iconMarkup}
        <text x="${tileW / 2}" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="${palette.text}">${escXml(t.name)}</text>
      </g>
    `);
  }

  const extraCss = `
    @keyframes tileFlip {
      0% { opacity: 0; transform: scaleY(0.15); }
      10%, 87% { opacity: 1; transform: scaleY(1); }
      94%, 100% { opacity: 0; transform: scaleY(0.15); }
    }
    .stack-tile {
      transform-box: fill-box;
      transform-origin: center;
      animation: tileFlip 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g transform="translate(32, 22)">
      <rect x="0" y="3" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <rect x="16" y="3" width="12" height="12" rx="2.5" fill="${palette.squares[3]}"/>
      <text x="38" y="13.5" font-size="14" font-weight="700" fill="${palette.text}">stack.grid(${tools.length})</text>
      <text x="1216" y="13.5" text-anchor="end" font-size="12" fill="${palette.textSecondary}">Tech Stack &amp; AI Toolkit</text>
    </g>
    <line x1="32" y1="50" x2="1248" y2="50" stroke="${palette.border}" stroke-width="1"/>
    ${tiles.join('\n    ')}
  `;

  return wrapCardSvg({
    width,
    height,
    title: 'Tech Stack Grid Card',
    palette,
    extraCss,
    textCorpus: corpus,
    body
  });
}
