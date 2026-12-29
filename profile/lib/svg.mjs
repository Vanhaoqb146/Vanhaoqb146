import crypto from 'node:crypto';
import { buildEmbeddedFontCss } from './fonts.mjs';

export function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function shortHash(text) {
  return crypto.createHash('sha1').update(String(text)).digest('hex').slice(0, 7);
}

export function wrapLines(text, maxChars) {
  const words = String(text ?? '').trim().split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function sampleBadge(palette, x, y, isSample) {
  if (!isSample) return '';
  return `
    <g transform="translate(${x}, ${y})">
      <rect x="0" y="0" width="94" height="20" rx="5" fill="${palette.squares[0]}" stroke="${palette.border}" stroke-width="1"/>
      <text x="47" y="13.5" text-anchor="middle" font-size="10" font-weight="700" fill="${palette.textSecondary}">Sample data</text>
    </g>
  `;
}

/**
 * Wrap card body in a clean standalone SVG with embedded base64 JetBrains Mono,
 * reduced-motion fallback, and card border/background.
 */
export async function wrapCardSvg({ width, height, title, palette, extraCss = '', textCorpus = '', body }) {
  const fontCss = await buildEmbeddedFontCss(textCorpus + title);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escXml(title)}">
  <style>
    ${fontCss}
    svg {
      font-family: 'JetBrains Mono', monospace;
    }
    text {
      font-family: 'JetBrains Mono', monospace;
    }
    ${extraCss}
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
        transform: none !important;
        stroke-dashoffset: 0 !important;
      }
      *:not(.nm-sweep) {
        opacity: 1 !important;
      }
    }
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="${palette.card}" stroke="${palette.border}" stroke-width="1"/>
  ${body}
</svg>`;
}
