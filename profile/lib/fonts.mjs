import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, '..', 'fonts');

let regularBuf = null;
let boldBuf = null;

async function ensureFonts() {
  if (!regularBuf) {
    regularBuf = await fs.readFile(path.join(FONTS_DIR, 'JetBrainsMono-Regular.ttf'));
  }
  if (!boldBuf) {
    boldBuf = await fs.readFile(path.join(FONTS_DIR, 'JetBrainsMono-Bold.ttf'));
  }
}

const BASE_CHARS =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz .,:-_+/()[]{}@#&*!?·•→<>%\'"';

/**
 * Subset JetBrains Mono (400 & 700) to the exact characters used by a card
 * and return inline @font-face rules with base64 WOFF2 data URIs.
 */
export async function buildEmbeddedFontCss(textContent) {
  await ensureFonts();
  const uniqueChars = [...new Set((BASE_CHARS + (textContent || '')).split(''))].join('');

  const [regWoff2, boldWoff2] = await Promise.all([
    subsetFont(regularBuf, uniqueChars, { targetFormat: 'woff2' }),
    subsetFont(boldBuf, uniqueChars, { targetFormat: 'woff2' })
  ]);

  return `
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 400;
      src: url(data:font/woff2;base64,${regWoff2.toString('base64')}) format('woff2');
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      src: url(data:font/woff2;base64,${boldWoff2.toString('base64')}) format('woff2');
    }
  `;
}
