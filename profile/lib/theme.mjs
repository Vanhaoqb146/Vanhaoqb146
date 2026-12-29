function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function mixColor(hexA, hexB, t) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/**
 * Build 7 portrait shades from light-to-dark or dark-to-bright so the face
 * always reads naturally against both light and dark card backgrounds.
 */
export function buildPortraitShades(palette, mode) {
  const sq = palette.squares;
  if (mode === 'light') {
    // Index 0 = brightest skin highlight, Index 6 = darkest hair/collar
    return [
      mixColor(sq[0], sq[1], 0.5),
      sq[1],
      mixColor(sq[1], sq[2], 0.55),
      sq[2],
      sq[3],
      sq[4],
      mixColor(sq[4], '#062033', 0.45)
    ];
  }
  // Dark mode: positive luminance mapping so skin highlights glow bright cyan
  // while darker hair/eyes/collar stay deep teal-navy above the dark card.
  return [
    mixColor(sq[4], '#E0F7FF', 0.48),
    sq[4],
    sq[3],
    sq[2],
    mixColor(sq[1], sq[2], 0.45),
    sq[1],
    mixColor('#0B111B', sq[1], 0.55)
  ];
}

export function getPalette(config, mode) {
  const base = config.theme[mode];
  return {
    ...base,
    mode,
    portraitShades: buildPortraitShades(base, mode)
  };
}
