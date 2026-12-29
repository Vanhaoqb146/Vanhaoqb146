import { escXml, shortHash, wrapCardSvg } from './svg.mjs';
import { getIconSvgMarkup } from './icons.mjs';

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
  const x = Math.sin(seed * 9973 + 17) * 10000;
  return x - Math.floor(x);
}

function buildNameMatrix(text) {
  const clean = String(text || 'VAN HAO').toUpperCase();
  const rows = Array.from({ length: 7 }, () => []);
  for (let i = 0; i < clean.length; i += 1) {
    const glyph = PIXEL_FONT[clean[i]] || PIXEL_FONT[' '];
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
  const height = 446;
  const cell = 8.5;
  const step = 9.3;
  const avatarX = 36;
  const avatarY = 34;

  const avatarSquares = [];
  for (let r = 0; r < avatarGrid.length; r += 1) {
    for (let c = 0; c < avatarGrid[r].length; c += 1) {
      const shadeIdx = avatarGrid[r][c];
      const x = (avatarX + c * step).toFixed(1);
      const y = (avatarY + r * step).toFixed(1);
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

  const nameMatrix = buildNameMatrix(config.headerName);
  const nameCols = nameMatrix[0].length;
  const gridCols = Math.max(45, nameCols + 4);
  const gridRows = 9;
  const padLeft = Math.floor((gridCols - nameCols) / 2);
  const padTop = 1;
  const nCell = 14.5;
  const nStep = 17.5;
  const gridOriginX = 448;
  const gridOriginY = 62;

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
        const delay = (0.15 + c * 0.018).toFixed(2);
        const sweepDelay = (1.15 + c * 0.015).toFixed(2);
        gridSquares.push(
          `<rect x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${baseColor}" opacity="0.35"/>` +
            `<rect class="nm-lit" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${palette.accent}"/>` +
            `<rect class="nm-sweep" opacity="0" style="animation-delay:${sweepDelay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="#FFFFFF"/>`
        );
      } else {
        const bgDelay = (0.15 + (c % 9) * 0.04).toFixed(2);
        gridSquares.push(
          `<rect class="nm-bg" opacity="0.22" style="animation-delay:${bgDelay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${baseColor}"/>`
        );
      }
    }
  }

  const extraCss = `
    @keyframes avPop {
      0%, 2% { opacity: 0.12; transform: scale(0.55); }
      14%, 84% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0.12; transform: scale(0.55); }
    }
    .av-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: avPop 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes nmBgDim {
      0%, 6% { opacity: 0.92; }
      18%, 84% { opacity: 0.22; }
      93%, 100% { opacity: 0.92; }
    }
    .nm-bg {
      animation: nmBgDim 11s ease-in-out infinite both;
    }
    @keyframes nmLightUp {
      0%, 4% { opacity: 0; transform: scale(0.55); }
      16%, 84% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.55); }
    }
    .nm-lit {
      transform-box: fill-box;
      transform-origin: center;
      animation: nmLightUp 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes nmSweepLight {
      0%, 14% { opacity: 0; }
      20% { opacity: 0.65; }
      28%, 100% { opacity: 0; }
    }
    .nm-sweep {
      animation: nmSweepLight 11s ease-in-out infinite both;
    }
  `;

  const displayName = escXml(config.displayName);
  const role = escXml(config.role);
  const location = escXml(config.location);
  const tagline = escXml(config.tagline);

  const body = `
    <rect x="24" y="24" width="396" height="398" rx="12" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
    ${avatarSquares.join('\n    ')}
    <g>
      <rect x="448" y="24" width="136" height="24" rx="5" fill="${palette.squares[0]}" stroke="${palette.border}" stroke-width="1"/>
      <text x="516" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="${palette.accent}">@${escXml(config.username)}</text>
      <text x="1246" y="40" text-anchor="end" font-size="13.5" fill="${palette.textSecondary}">40×40 pixel portrait · contribution grid</text>
    </g>
    ${gridSquares.join('\n    ')}
    <line x1="448" y1="234" x2="1246" y2="234" stroke="${palette.border}" stroke-width="1"/>
    <text x="448" y="278" font-size="30" font-weight="700" fill="${palette.text}">${displayName}</text>
    <text x="448" y="314" font-size="18.5" font-weight="700" fill="${palette.accent}">${role}</text>
    <text x="448" y="348" font-size="15.5" fill="${palette.textSecondary}">“${tagline}”</text>
    <g transform="translate(448, 374)">
      <rect x="0" y="0" width="224" height="36" rx="7" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="12" y="12" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <text x="32" y="23" font-size="14.5" font-weight="700" fill="${palette.text}">${location}</text>
      <rect x="238" y="0" width="184" height="36" rx="7" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="250" y="12" width="12" height="12" rx="2.5" fill="${palette.squares[3]}"/>
      <text x="270" y="23" font-size="14.5" font-weight="700" fill="${palette.text}">lepcodeai.com</text>
      <rect x="436" y="0" width="220" height="36" rx="7" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="448" y="12" width="12" height="12" rx="2.5" fill="${palette.squares[2]}"/>
      <text x="468" y="23" font-size="14.5" font-weight="700" fill="${palette.text}">TikTok @lepcodeai</text>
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
  const rowH = 62;
  const headerH = 74;
  const commits = config.about || [];
  const height = headerH + commits.length * rowH + 22;

  const lineStartY = headerH + 22;
  const lineEndY = headerH + (commits.length - 1) * rowH + 22;
  const lineLen = Math.max(10, lineEndY - lineStartY);

  const rowsMarkup = [];
  let corpus = 'git log --graph --oneline about.me ';

  for (let i = 0; i < commits.length; i += 1) {
    const c = commits[i];
    const hash = shortHash(c.message + c.date);
    const cy = headerH + i * rowH + 22;
    const delay = (0.25 + i * 0.28).toFixed(2);
    const headPill = c.branch
      ? `<rect x="164" y="${cy - 13}" width="136" height="26" rx="5" fill="${palette.squares[0]}" stroke="${palette.accent}" stroke-width="1"/>` +
        `<text x="232" y="${cy + 4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="${palette.accent}">${escXml(c.branch)}</text>`
      : '';
    const msgX = c.branch ? 314 : 164;
    corpus += hash + c.message + c.date + (c.branch || '');

    rowsMarkup.push(`
      <g class="commit-row" style="animation-delay:${delay}s">
        <rect x="44" y="${cy - 8}" width="16" height="16" rx="3.5" fill="${i === 0 ? palette.accent : palette.squares[3]}" stroke="${palette.card}" stroke-width="2"/>
        <text x="76" y="${cy + 5.5}" font-size="16" font-weight="700" fill="${palette.accent}">${hash}</text>
        ${headPill}
        <text x="${msgX}" y="${cy + 5.5}" font-size="16.5" fill="${palette.text}">${escXml(c.message)}</text>
        <text x="1246" y="${cy + 5.5}" text-anchor="end" font-size="15" fill="${palette.textSecondary}">${escXml(c.date)}</text>
      </g>
    `);
  }

  const extraCss = `
    @keyframes branchDraw {
      0% { stroke-dashoffset: ${lineLen}; }
      18%, 84% { stroke-dashoffset: 0; }
      93%, 100% { stroke-dashoffset: ${lineLen}; }
    }
    .branch-line {
      stroke-dasharray: ${lineLen};
      stroke-dashoffset: ${lineLen};
      animation: branchDraw 11s ease-in-out infinite both;
    }
    @keyframes rowIn {
      0% { opacity: 0; transform: translateX(-10px); }
      12%, 84% { opacity: 1; transform: translateX(0); }
      92%, 100% { opacity: 0; transform: translateX(-10px); }
    }
    .commit-row {
      animation: rowIn 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g transform="translate(32, 22)">
      <rect x="0" y="3" width="14" height="14" rx="3" fill="${palette.accent}"/>
      <rect x="18" y="3" width="14" height="14" rx="3" fill="${palette.squares[2]}"/>
      <text x="42" y="15.5" font-size="18" font-weight="700" fill="${palette.text}">$ git log --graph --oneline</text>
      <text x="1216" y="15.5" text-anchor="end" font-size="15" fill="${palette.textSecondary}">about.me</text>
    </g>
    <line x1="32" y1="58" x2="1248" y2="58" stroke="${palette.border}" stroke-width="1"/>
    <line x1="52" y1="${lineStartY}" x2="52" y2="${lineEndY}" stroke="${palette.squares[1]}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
    <line class="branch-line" x1="52" y1="${lineStartY}" x2="52" y2="${lineEndY}" stroke="${palette.squares[3]}" stroke-width="3" stroke-linecap="round"/>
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
  const tileH = 98;
  const gap = 12;
  const startX = 30;
  const startY = 76;
  const rowsCount = Math.ceil(tools.length / cols);
  const height = startY + rowsCount * (tileH + gap) + 18;

  const tiles = [];
  let corpus = `stack.grid(${tools.length}) Tech Stack & AI Toolkit `;
  for (let i = 0; i < tools.length; i += 1) {
    const t = tools[i];
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * (tileW + gap);
    const y = startY + r * (tileH + gap);
    const delay = (0.12 + i * 0.07).toFixed(2);
    corpus += t.name + ' ';

    const iconMarkup = getIconSvgMarkup(t.slug, 34, palette.accent, tileW / 2 - 17, 16);
    tiles.push(`
      <g transform="translate(${x}, ${y})">
        <g class="stack-tile" style="animation-delay:${delay}s">
          <rect x="0" y="0" width="${tileW}" height="${tileH}" rx="10" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
          <rect x="8" y="8" width="7" height="7" rx="2" fill="${palette.squares[(i % 3) + 2]}"/>
          ${iconMarkup}
          <text x="${tileW / 2}" y="78" text-anchor="middle" font-size="15" font-weight="700" fill="${palette.text}">${escXml(t.name)}</text>
        </g>
      </g>
    `);
  }

  const extraCss = `
    @keyframes tileFlip {
      0% { opacity: 0.1; transform: scaleY(0.15); }
      12%, 84% { opacity: 1; transform: scaleY(1); }
      92%, 100% { opacity: 0.1; transform: scaleY(0.15); }
    }
    .stack-tile {
      transform-box: fill-box;
      transform-origin: center;
      animation: tileFlip 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g transform="translate(32, 22)">
      <rect x="0" y="3" width="14" height="14" rx="3" fill="${palette.accent}"/>
      <rect x="18" y="3" width="14" height="14" rx="3" fill="${palette.squares[3]}"/>
      <text x="42" y="15.5" font-size="18" font-weight="700" fill="${palette.text}">stack.grid(${tools.length})</text>
      <text x="1216" y="15.5" text-anchor="end" font-size="15" fill="${palette.textSecondary}">Tech Stack &amp; AI Toolkit</text>
    </g>
    <line x1="32" y1="58" x2="1248" y2="58" stroke="${palette.border}" stroke-width="1"/>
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
