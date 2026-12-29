import * as simpleIcons from 'simple-icons';

const FALLBACK_LINE_PATH =
  'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5zm4 4l3 3-3 3m5 0h3';

const bySlug = new Map();
for (const value of Object.values(simpleIcons)) {
  if (value && typeof value === 'object' && value.slug && value.path) {
    bySlug.set(value.slug, value);
  }
}

export function getIconSvgMarkup(slug, size, color, x = 0, y = 0) {
  const icon = bySlug.get(slug);
  if (!icon) {
    const scale = size / 24;
    return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})"><path d="${FALLBACK_LINE_PATH}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  const scale = size / 24;
  return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="${color}"/></g>`;
}
