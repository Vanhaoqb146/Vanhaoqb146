import { escXml, wrapCardSvg, wrapLines } from './svg.mjs';
import { getIconSvgMarkup } from './icons.mjs';

export async function renderProjectsHeadingCard({ palette }) {
  const width = 1280;
  const height = 74;
  const sqs = [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `<rect class="hd-sq" style="animation-delay:${(i * 0.12).toFixed(2)}s" x="${1140 + i * 20}" y="29" width="14" height="14" rx="3" fill="${palette.squares[i]}"/>`
    )
    .join('');

  const extraCss = `
    @keyframes pulseSq {
      0% { opacity: 0.25; }
      15%, 85% { opacity: 1; }
      95%, 100% { opacity: 0.25; }
    }
    .hd-sq {
      animation: pulseSq 10s ease-in-out infinite both;
    }
  `;

  const body = `
    <g transform="translate(32, 29)">
      <rect x="0" y="1" width="14" height="14" rx="3" fill="${palette.accent}"/>
      <text x="24" y="13" font-size="15.5" font-weight="700" fill="${palette.text}">featured.projects</text>
      <text x="220" y="13" font-size="12.5" fill="${palette.textSecondary}">Dự án thực chiến · Click từng thẻ để mở Repository</text>
    </g>
    ${sqs}
  `;

  return wrapCardSvg({
    width,
    height,
    title: 'Featured Projects Heading',
    palette,
    extraCss,
    textCorpus: 'featured.projects Dự án thực chiến Click từng thẻ để mở Repository',
    body
  });
}

export async function renderProjectCard({ project, repoDetail, index, palette }) {
  const width = 630;
  const height = 220;
  const stars = repoDetail?.stars ?? null;
  const langName = repoDetail?.language || project.language;
  const langColor = repoDetail?.languageColor || project.languageColor || palette.accent;
  const descLines = wrapLines(project.description, 52).slice(0, 2);

  // Corner 3x3 square cluster animation
  const cornerSquares = [];
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const delay = (0.15 + index * 0.14 + (r + c) * 0.08).toFixed(2);
      const shade = palette.squares[Math.min(4, 1 + r + c)];
      cornerSquares.push(
        `<rect class="pj-sq" style="animation-delay:${delay}s" x="${546 + c * 18}" y="${22 + r * 18}" width="13" height="13" rx="2.5" fill="${shade}"/>`
      );
    }
  }

  // Tags
  let tagX = 28;
  const tagsMarkup = (project.tags || []).slice(0, 3).map((tag) => {
    const w = Math.max(66, tag.length * 8.2 + 22);
    const out = `
      <g transform="translate(${tagX}, 168)">
        <rect x="0" y="0" width="${w}" height="24" rx="6" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${w / 2}" y="15.5" text-anchor="middle" font-size="11" font-weight="700" fill="${palette.textSecondary}">#${escXml(tag)}</text>
      </g>
    `;
    tagX += w + 8;
    return out;
  });

  const starBadge =
    stars !== null
      ? `<g transform="translate(464, 24)">
           <rect x="0" y="0" width="66" height="24" rx="6" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
           <text x="33" y="15.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="${palette.accent}">★ ${stars}</text>
         </g>`
      : '';

  const extraCss = `
    @keyframes pjSqIn {
      0% { opacity: 0; transform: scale(0.5); }
      10%, 88% { opacity: 1; transform: scale(1); }
      95%, 100% { opacity: 0; transform: scale(0.5); }
    }
    .pj-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: pjSqIn 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g class="pj-body">
      <rect x="28" y="26" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <text x="48" y="37" font-size="18" font-weight="700" fill="${palette.text}">${escXml(project.name)}</text>
      ${starBadge}
      ${cornerSquares.join('\n      ')}
      <text x="28" y="86" font-size="13.5" fill="${palette.textSecondary}">${escXml(descLines[0] || '')}</text>
      ${descLines[1] ? `<text x="28" y="108" font-size="13.5" fill="${palette.textSecondary}">${escXml(descLines[1])}</text>` : ''}
      <line x1="28" y1="142" x2="602" y2="142" stroke="${palette.border}" stroke-width="1"/>
      <circle cx="512" cy="180" r="6" fill="${langColor}"/>
      <text x="526" y="184.5" font-size="12.5" font-weight="700" fill="${palette.text}">${escXml(langName)}</text>
      ${tagsMarkup.join('\n      ')}
    </g>
  `;

  const corpus = `${project.name} ${project.description} ${langName} ${(project.tags || []).join(' ')} ★ ${stars ?? ''}`;

  return wrapCardSvg({
    width,
    height,
    title: `Project Card ${project.name}`,
    palette,
    extraCss,
    textCorpus: corpus,
    body
  });
}

export async function renderLinkCard({ link, index, palette }) {
  const width = 300;
  const height = 114;
  const iconMarkup = getIconSvgMarkup(link.slug, 28, palette.accent, 24, 30);

  const squares = [0, 1, 2]
    .map((s) => {
      const delay = (0.2 + index * 0.14 + s * 0.1).toFixed(2);
      return `<rect class="lk-sq" style="animation-delay:${delay}s" x="${232 + s * 16}" y="22" width="11" height="11" rx="2" fill="${palette.squares[s + 2]}"/>`;
    })
    .join('');

  const extraCss = `
    @keyframes lkPop {
      0% { opacity: 0.25; transform: scale(0.7); }
      12%, 86% { opacity: 1; transform: scale(1); }
      95%, 100% { opacity: 0.25; transform: scale(0.7); }
    }
    .lk-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: lkPop 11s ease-in-out infinite both;
    }
  `;

  const body = `
    <rect x="14" y="18" width="48" height="48" rx="10" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
    ${iconMarkup}
    ${squares}
    <text x="76" y="42" font-size="16" font-weight="700" fill="${palette.text}">${escXml(link.label)}</text>
    <text x="76" y="64" font-size="12" fill="${palette.accent}">${escXml(link.sublabel)}</text>
    <text x="276" y="96" text-anchor="end" font-size="11" fill="${palette.textSecondary}">open →</text>
  `;

  return wrapCardSvg({
    width,
    height,
    title: `Link ${link.label}`,
    palette,
    extraCss,
    textCorpus: `${link.label} ${link.sublabel} open →`,
    body
  });
}

export async function renderFooterCard({ config, palette }) {
  const width = 1280;
  const height = 118;
  const totalSquares = 37;
  const barX = 34;
  const barY = 52;
  const sqW = 24;
  const sqGap = 9;

  const progressSquares = [];
  for (let i = 0; i < totalSquares; i += 1) {
    const x = barX + i * (sqW + sqGap);
    const delay = (0.15 + i * 0.05).toFixed(2);
    const shade = palette.squares[Math.min(4, 1 + Math.floor((i / totalSquares) * 4))];
    progressSquares.push(
      `<rect x="${x}" y="${barY}" width="${sqW}" height="14" rx="3" fill="${palette.squares[0]}" opacity="0.45"/>` +
        `<rect class="ft-sq" style="animation-delay:${delay}s" x="${x}" y="${barY}" width="${sqW}" height="14" rx="3" fill="${shade}"/>`
    );
  }

  const extraCss = `
    @keyframes ftBar {
      0% { opacity: 0; transform: scale(0.6); }
      6%, 88% { opacity: 1; transform: scale(1); }
      95%, 100% { opacity: 0; transform: scale(0.6); }
    }
    .ft-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: ftBar 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes ftDone {
      0%, 16% { opacity: 0; }
      24%, 88% { opacity: 1; }
      95%, 100% { opacity: 0; }
    }
    .ft-done {
      animation: ftDone 12s ease-out infinite both;
    }
  `;

  const body = `
    <text x="34" y="34" font-size="14" font-weight="700" fill="${palette.text}">$ git push origin main</text>
    <text x="1246" y="34" text-anchor="end" font-size="12" fill="${palette.textSecondary}">vanhaoqb146@gmail.com</text>
    ${progressSquares.join('\n    ')}
    <g class="ft-done">
      <rect x="34" y="82" width="10" height="10" rx="2" fill="${palette.accent}"/>
      <text x="52" y="91.5" font-size="13" font-weight="700" fill="${palette.accent}">Everything up-to-date</text>
      <text x="1246" y="91.5" text-anchor="end" font-size="12" fill="${palette.textSecondary}">${escXml(config.displayName)} · Built from contribution squares</text>
    </g>
  `;

  return wrapCardSvg({
    width,
    height,
    title: 'Footer Push Card',
    palette,
    extraCss,
    textCorpus: `$ git push origin main Everything up-to-date ${config.displayName} vanhaoqb146@gmail.com Built from contribution squares`,
    body
  });
}
