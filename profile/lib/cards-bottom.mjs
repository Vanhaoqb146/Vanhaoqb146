import { escXml, wrapCardSvg, wrapLines } from './svg.mjs';
import { getIconSvgMarkup } from './icons.mjs';

export async function renderProjectsHeadingCard({ palette }) {
  const width = 1280;
  const height = 80;
  const sqs = [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `<rect class="hd-sq" style="animation-delay:${(i * 0.12).toFixed(2)}s" x="${1136 + i * 22}" y="31" width="16" height="16" rx="3" fill="${palette.squares[i]}"/>`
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
    <g transform="translate(32, 30)">
      <rect x="0" y="2" width="15" height="15" rx="3" fill="${palette.accent}"/>
      <text x="26" y="16" font-size="19" font-weight="700" fill="${palette.text}">featured.projects</text>
      <text x="260" y="16" font-size="15" fill="${palette.textSecondary}">Dự án thực chiến · Click từng thẻ để mở Repository</text>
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
  const height = 248;
  const stars = repoDetail?.stars ?? null;
  const langName = repoDetail?.language || project.language;
  const langColor = repoDetail?.languageColor || project.languageColor || palette.accent;
  const descLines = wrapLines(project.description, 44).slice(0, 2);

  const cornerSquares = [];
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const delay = (0.15 + index * 0.14 + (r + c) * 0.08).toFixed(2);
      const shade = palette.squares[Math.min(4, 1 + r + c)];
      cornerSquares.push(
        `<rect class="pj-sq" style="animation-delay:${delay}s" x="${544 + c * 19}" y="${22 + r * 19}" width="14" height="14" rx="2.5" fill="${shade}"/>`
      );
    }
  }

  const langTextWidth = langName.length * 9.5;
  const dotX = Math.round(602 - langTextWidth - 14);
  const maxTagsRight = dotX - 18;

  let titleFontSize = 22;
  let titleText = project.name;
  if (titleText.length > 36) {
    titleFontSize = 16;
    if (titleText.length > 39) titleText = titleText.slice(0, 38) + '…';
  } else if (titleText.length > 28) {
    titleFontSize = 17.5;
  }

  let tagX = 28;
  const tagsMarkup = (project.tags || []).slice(0, 3).map((tag) => {
    const w = Math.max(72, Math.round(tag.length * 9 + 26));
    if (tagX + w > maxTagsRight) return '';
    const out = `
      <g transform="translate(${tagX}, 188)">
        <rect x="0" y="0" width="${w}" height="30" rx="6" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${w / 2}" y="19.5" text-anchor="middle" font-size="13.5" font-weight="700" fill="${palette.textSecondary}">#${escXml(tag)}</text>
      </g>
    `;
    tagX += w + 10;
    return out;
  });

  const starBadge =
    stars !== null
      ? `<g transform="translate(454, 24)">
           <rect x="0" y="0" width="76" height="28" rx="6" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
           <text x="38" y="19" text-anchor="middle" font-size="14.5" font-weight="700" fill="${palette.accent}">★ ${stars}</text>
         </g>`
      : '';

  const extraCss = `
    @keyframes pjSqIn {
      0% { opacity: 0.15; transform: scale(0.5); }
      12%, 84% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0.15; transform: scale(0.5); }
    }
    .pj-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: pjSqIn 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g class="pj-body">
      <rect x="28" y="28" width="14" height="14" rx="3" fill="${palette.accent}"/>
      <text x="50" y="42" font-size="${titleFontSize}" font-weight="700" fill="${palette.text}">${escXml(titleText)}</text>
      ${starBadge}
      ${cornerSquares.join('\n      ')}
      <text x="28" y="96" font-size="17" fill="${palette.textSecondary}">${escXml(descLines[0] || '')}</text>
      ${descLines[1] ? `<text x="28" y="122" font-size="17" fill="${palette.textSecondary}">${escXml(descLines[1])}</text>` : ''}
      <line x1="28" y1="162" x2="602" y2="162" stroke="${palette.border}" stroke-width="1"/>
      <circle cx="${dotX}" cy="203" r="6.5" fill="${langColor}"/>
      <text x="602" y="208" text-anchor="end" font-size="15.5" font-weight="700" fill="${palette.text}">${escXml(langName)}</text>
      ${tagsMarkup.join('\n      ')}
    </g>
  `;

  const corpus = `${titleText} ${project.description} ${langName} ${(project.tags || []).join(' ')} ★ ${stars ?? ''}`;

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
  const width = 308;
  const height = 132;
  const iconMarkup = getIconSvgMarkup(link.slug, 30, palette.accent, 25, 31);

  const squares = [0, 1, 2]
    .map((s) => {
      const delay = (0.2 + index * 0.14 + s * 0.1).toFixed(2);
      return `<rect class="lk-sq" style="animation-delay:${delay}s" x="${242 + s * 16}" y="16" width="11" height="11" rx="2" fill="${palette.squares[s + 2]}"/>`;
    })
    .join('');

  const extraCss = `
    @keyframes lkPop {
      0% { opacity: 0.2; transform: scale(0.6); }
      12%, 84% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0.2; transform: scale(0.6); }
    }
    .lk-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: lkPop 11s ease-in-out infinite both;
    }
  `;

  const body = `
    <rect x="14" y="18" width="52" height="56" rx="10" fill="${palette.cardInner}" stroke="${palette.border}" stroke-width="1"/>
    ${iconMarkup}
    ${squares}
    <text x="78" y="54" font-size="19" font-weight="700" fill="${palette.text}">${escXml(link.label)}</text>
    <text x="78" y="80" font-size="14" fill="${palette.accent}">${escXml(link.sublabel)}</text>
    <text x="288" y="114" text-anchor="end" font-size="13.5" fill="${palette.textSecondary}">open →</text>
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
  const height = 128;
  const totalSquares = 37;
  const barX = 34;
  const barY = 56;
  const sqW = 24;
  const sqGap = 9;

  const progressSquares = [];
  for (let i = 0; i < totalSquares; i += 1) {
    const x = barX + i * (sqW + sqGap);
    const delay = (0.15 + i * 0.05).toFixed(2);
    const shade = palette.squares[Math.min(4, 1 + Math.floor((i / totalSquares) * 4))];
    progressSquares.push(
      `<rect x="${x}" y="${barY}" width="${sqW}" height="16" rx="3" fill="${palette.squares[0]}" opacity="0.45"/>` +
        `<rect class="ft-sq" style="animation-delay:${delay}s" x="${x}" y="${barY}" width="${sqW}" height="16" rx="3" fill="${shade}"/>`
    );
  }

  const extraCss = `
    @keyframes ftBar {
      0% { opacity: 0; transform: scale(0.55); }
      8%, 84% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.55); }
    }
    .ft-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: ftBar 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes ftDone {
      0%, 16% { opacity: 0; }
      24%, 84% { opacity: 1; }
      92%, 100% { opacity: 0; }
    }
    .ft-done {
      animation: ftDone 11s ease-out infinite both;
    }
  `;

  const body = `
    <text x="34" y="36" font-size="18" font-weight="700" fill="${palette.text}">$ git push origin main</text>
    <text x="1246" y="36" text-anchor="end" font-size="15" fill="${palette.textSecondary}">vanhaoqb146@gmail.com</text>
    ${progressSquares.join('\n    ')}
    <g class="ft-done">
      <rect x="34" y="88" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <text x="54" y="99" font-size="16.5" font-weight="700" fill="${palette.accent}">Everything up-to-date</text>
      <text x="1246" y="99" text-anchor="end" font-size="14.5" fill="${palette.textSecondary}">${escXml(config.displayName)} · Built from contribution squares</text>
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
