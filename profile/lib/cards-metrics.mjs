import { escXml, sampleBadge, wrapCardSvg } from './svg.mjs';
import { mixColor } from './theme.mjs';

export async function renderStatsCard({ data, palette }) {
  const width = 630;
  const height = 340;
  const stats = data.stats;

  const items = [
    { label: 'Commits', value: stats.commits },
    { label: 'PRs', value: stats.prs },
    { label: 'Issues', value: stats.issues },
    { label: 'Stars', value: stats.stars },
    { label: 'Repos', value: stats.repos }
  ];

  // Log scale so small numbers still visibly stack
  const maxLog = Math.max(...items.map((x) => Math.log10(x.value + 1)), 1);
  const maxBlocks = 10;
  const blockW = 68;
  const blockH = 14;
  const blockGap = 4;
  const baseLineY = 276;
  const startX = 68;
  const colStep = 106;

  const towers = [];
  let corpus = `github.stats Followers: ${stats.followers} `;

  items.forEach((item, colIdx) => {
    const blocks =
      item.value === 0
        ? 1
        : Math.max(1, Math.min(maxBlocks, Math.round((Math.log10(item.value + 1) / maxLog) * maxBlocks)));
    const cx = startX + colIdx * colStep;
    corpus += `${item.label} ${item.value} `;

    // Draw background guide slots (10 faint squares)
    for (let b = 0; b < maxBlocks; b += 1) {
      const y = baseLineY - (b + 1) * (blockH + blockGap);
      towers.push(
        `<rect x="${cx}" y="${y}" width="${blockW}" height="${blockH}" rx="3" fill="${palette.squares[0]}" opacity="0.28"/>`
      );
    }

    // Active dropped blocks
    for (let b = 0; b < blocks; b += 1) {
      const y = baseLineY - (b + 1) * (blockH + blockGap);
      const shadeIdx = Math.min(4, 1 + Math.floor((b / maxBlocks) * 4));
      const color = item.value === 0 ? palette.squares[0] : palette.squares[shadeIdx];
      const delay = (0.15 + colIdx * 0.12 + b * 0.055).toFixed(2);
      towers.push(
        `<rect class="st-blk" style="animation-delay:${delay}s" x="${cx}" y="${y}" width="${blockW}" height="${blockH}" rx="3" fill="${color}"/>`
      );
    }

    const topY = baseLineY - blocks * (blockH + blockGap) - 10;
    const valDelay = (0.25 + colIdx * 0.12 + blocks * 0.055).toFixed(2);
    towers.push(`
      <text class="st-val" style="animation-delay:${valDelay}s" x="${cx + blockW / 2}" y="${topY}" text-anchor="middle" font-size="15" font-weight="700" fill="${palette.text}">${item.value}</text>
      <text x="${cx + blockW / 2}" y="${baseLineY + 22}" text-anchor="middle" font-size="12" font-weight="700" fill="${palette.textSecondary}">${item.label}</text>
    `);
  });

  const extraCss = `
    @keyframes dropBlock {
      0% { opacity: 0; transform: translateY(-18px); }
      10%, 88% { opacity: 1; transform: translateY(0); }
      95%, 100% { opacity: 0; transform: translateY(-18px); }
    }
    .st-blk {
      animation: dropBlock 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes fadeNum {
      0% { opacity: 0; }
      10%, 88% { opacity: 1; }
      95%, 100% { opacity: 0; }
    }
    .st-val {
      animation: fadeNum 12s ease-out infinite both;
    }
  `;

  const body = `
    <g transform="translate(26, 20)">
      <rect x="0" y="3" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <text x="20" y="13.5" font-size="14" font-weight="700" fill="${palette.text}">github.stats</text>
      <text x="578" y="13.5" text-anchor="end" font-size="11.5" fill="${palette.textSecondary}">Followers: ${stats.followers}</text>
    </g>
    ${sampleBadge(palette, 398, 17, data.isSample)}
    <line x1="26" y1="48" x2="604" y2="48" stroke="${palette.border}" stroke-width="1"/>
    ${towers.join('\n    ')}
  `;

  return wrapCardSvg({
    width,
    height,
    title: 'GitHub Stats Towers Card',
    palette,
    extraCss,
    textCorpus: corpus + (data.isSample ? 'Sample data' : ''),
    body
  });
}

export async function renderLanguagesCard({ data, palette }) {
  const width = 630;
  const height = 340;
  const langs = data.languages || [];

  // Build 100 squares in 10x10 grid (1 square = 1%)
  const cells = [];
  for (const lang of langs) {
    for (let k = 0; k < lang.percent && cells.length < 100; k += 1) {
      cells.push({ name: lang.name, color: lang.color });
    }
  }
  while (cells.length < 100) {
    cells.push({ name: 'Other', color: palette.squares[0] });
  }

  const sqSize = 20;
  const sqGap = 4;
  const gridX = 32;
  const gridY = 72;
  const gridMarkup = [];

  for (let i = 0; i < 100; i += 1) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = gridX + c * (sqSize + sqGap);
    const y = gridY + r * (sqSize + sqGap);
    const delay = (0.1 + i * 0.022).toFixed(2);
    gridMarkup.push(
      `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="3.5" fill="${palette.squares[0]}" opacity="0.35"/>` +
        `<rect class="lg-sq" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="3.5" fill="${cells[i].color}"/>`
    );
  }

  const legendMarkup = [];
  let corpus = 'languages.10x10 1 square = 1% ';
  const legendX = 304;
  const legendY = 76;
  langs.slice(0, 6).forEach((lang, idx) => {
    const y = legendY + idx * 40;
    const delay = (0.35 + idx * 0.14).toFixed(2);
    corpus += `${lang.name} ${lang.percent}% `;
    legendMarkup.push(`
      <g class="lg-row" style="animation-delay:${delay}s" transform="translate(${legendX}, ${y})">
        <rect x="0" y="2" width="14" height="14" rx="3" fill="${lang.color}"/>
        <text x="24" y="13.5" font-size="13.5" font-weight="700" fill="${palette.text}">${escXml(lang.name)}</text>
        <text x="294" y="13.5" text-anchor="end" font-size="13.5" font-weight="700" fill="${palette.accent}">${lang.percent}%</text>
        <rect x="0" y="23" width="294" height="5" rx="2.5" fill="${palette.squares[0]}"/>
        <rect x="0" y="23" width="${Math.max(6, Math.round((lang.percent / 100) * 294))}" height="5" rx="2.5" fill="${lang.color}"/>
      </g>
    `);
  });

  const extraCss = `
    @keyframes langFill {
      0% { opacity: 0; transform: scale(0.4); }
      8%, 88% { opacity: 1; transform: scale(1); }
      95%, 100% { opacity: 0; transform: scale(0.4); }
    }
    .lg-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: langFill 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes lgFade {
      0% { opacity: 0; transform: translateX(8px); }
      10%, 88% { opacity: 1; transform: translateX(0); }
      95%, 100% { opacity: 0; transform: translateX(8px); }
    }
    .lg-row {
      animation: lgFade 12s ease-out infinite both;
    }
  `;

  const body = `
    <g transform="translate(26, 20)">
      <rect x="0" y="3" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <text x="20" y="13.5" font-size="14" font-weight="700" fill="${palette.text}">languages.10x10</text>
      <text x="578" y="13.5" text-anchor="end" font-size="11.5" fill="${palette.textSecondary}">1 square = 1%</text>
    </g>
    ${sampleBadge(palette, 398, 17, data.isSample)}
    <line x1="26" y1="48" x2="604" y2="48" stroke="${palette.border}" stroke-width="1"/>
    ${gridMarkup.join('\n    ')}
    ${legendMarkup.join('\n    ')}
  `;

  return wrapCardSvg({
    width,
    height,
    title: 'Languages 10x10 Card',
    palette,
    extraCss,
    textCorpus: corpus + (data.isSample ? 'Sample data' : ''),
    body
  });
}

export async function renderStreakCard({ data, palette }) {
  const width = 1280;
  const height = 344;
  const cal = data.calendar;
  const days = cal.days || [];
  const longestDates = new Set(cal.streaks?.longest?.dates || []);

  // Align weeks cleanly into 53 columns x 7 rows across the full card width
  const totalWeeks = 53;
  const recentDays = days.slice(-totalWeeks * 7);
  const cell = 15;
  const step = 20.6;
  const gridX = 0;
  const gridY = 66;

  // Pad leading offset if first day isn't Sunday
  const firstDow = recentDays[0] ? new Date(recentDays[0].date + 'T00:00:00Z').getUTCDay() : 0;
  const squares = [];
  let streakStep = 0;

  for (let i = 0; i < recentDays.length; i += 1) {
    const d = recentDays[i];
    const slot = i + firstDow;
    const col = Math.floor(slot / 7);
    const row = slot % 7;
    if (col >= totalWeeks) continue;

    const x = (gridX + col * step).toFixed(1);
    const y = (gridY + row * step).toFixed(1);
    const baseDelay = (0.05 + col * 0.015).toFixed(2);
    const fill = palette.squares[d.level ?? 0];

    if (longestDates.has(d.date)) {
      const glowDelay = (1.1 + streakStep * 0.06).toFixed(2);
      streakStep += 1;
      const highlight = mixColor(palette.accent, '#FFFFFF', palette.mode === 'dark' ? 0.35 : 0.0);
      squares.push(
        `<rect class="cal-sq" style="animation-delay:${baseDelay}s" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}"/>` +
          `<rect class="streak-lit" style="animation-delay:${glowDelay}s" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${highlight}" stroke="${palette.accent}" stroke-width="1"/>`
      );
    } else {
      squares.push(
        `<rect class="cal-sq" style="animation-delay:${baseDelay}s" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}"/>`
      );
    }
  }

  const fmtRange = (s, e) => (s && e ? `${s} → ${e}` : 'No active streak');
  const cur = cal.streaks?.current || { count: 0, start: null, end: null };
  const lng = cal.streaks?.longest || { count: 0, start: null, end: null };

  const statBlocks = [
    {
      title: 'TOTAL CONTRIBUTIONS',
      value: String(cal.totalContributions),
      sub: fmtRange(cal.startDate, cal.endDate),
      x: 34
    },
    {
      title: 'CURRENT STREAK',
      value: `${cur.count} days`,
      sub: fmtRange(cur.start, cur.end),
      x: 446
    },
    {
      title: 'LONGEST STREAK',
      value: `${lng.count} days`,
      sub: fmtRange(lng.start, lng.end),
      x: 858,
      highlight: true
    }
  ];

  const blocksMarkup = statBlocks
    .map(
      (b) => `
      <g transform="translate(${b.x}, 230)">
        <rect x="0" y="0" width="388" height="92" rx="10" fill="${palette.cardInner}" stroke="${b.highlight ? palette.accent : palette.border}" stroke-width="1"/>
        <rect x="18" y="16" width="10" height="10" rx="2" fill="${b.highlight ? palette.accent : palette.squares[3]}"/>
        <text x="36" y="25" font-size="11.5" font-weight="700" fill="${palette.textSecondary}">${b.title}</text>
        <text x="18" y="56" font-size="24" font-weight="700" fill="${b.highlight ? palette.accent : palette.text}">${escXml(b.value)}</text>
        <text x="18" y="77" font-size="11.5" fill="${palette.textSecondary}">${escXml(b.sub)}</text>
      </g>
    `
    )
    .join('\n    ');

  const extraCss = `
    @keyframes calIn {
      0% { opacity: 0; }
      8%, 88% { opacity: 1; }
      95%, 100% { opacity: 0; }
    }
    .cal-sq {
      animation: calIn 13s ease-out infinite both;
    }
    @keyframes streakGlow {
      0%, 6% { opacity: 0; transform: scale(0.75); }
      14%, 88% { opacity: 1; transform: scale(1); }
      95%, 100% { opacity: 0; transform: scale(0.75); }
    }
    .streak-lit {
      transform-box: fill-box;
      transform-origin: center;
      animation: streakGlow 13s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g transform="translate(32, 20)">
      <rect x="0" y="3" width="12" height="12" rx="2.5" fill="${palette.accent}"/>
      <text x="20" y="13.5" font-size="14" font-weight="700" fill="${palette.text}">contributions.streak</text>
      <text x="1216" y="13.5" text-anchor="end" font-size="11.5" fill="${palette.textSecondary}">52-week square graph · longest streak highlighted</text>
    </g>
    ${sampleBadge(palette, 800, 17, data.isSample)}
    <line x1="32" y1="50" x2="1248" y2="50" stroke="${palette.border}" stroke-width="1"/>
    <g transform="translate(152, 0)">
      ${squares.join('\n      ')}
    </g>
    <g transform="translate(34, 66)">
      <text x="0" y="16" font-size="11" fill="${palette.textSecondary}">Mon</text>
      <text x="0" y="57" font-size="11" fill="${palette.textSecondary}">Wed</text>
      <text x="0" y="98" font-size="11" fill="${palette.textSecondary}">Fri</text>
      <text x="0" y="136" font-size="11" fill="${palette.accent}" font-weight="700">1 yr activity</text>
    </g>
    <g transform="translate(1098, 212)">
      <text x="0" y="10" font-size="10.5" fill="${palette.textSecondary}">Less</text>
      <rect x="34" y="0" width="11" height="11" rx="2" fill="${palette.squares[0]}"/>
      <rect x="49" y="0" width="11" height="11" rx="2" fill="${palette.squares[1]}"/>
      <rect x="64" y="0" width="11" height="11" rx="2" fill="${palette.squares[2]}"/>
      <rect x="79" y="0" width="11" height="11" rx="2" fill="${palette.squares[3]}"/>
      <rect x="94" y="0" width="11" height="11" rx="2" fill="${palette.squares[4]}"/>
      <text x="112" y="10" font-size="10.5" fill="${palette.textSecondary}">More</text>
    </g>
    ${blocksMarkup}
  `;

  const corpus =
    `contributions.streak TOTAL CONTRIBUTIONS CURRENT STREAK LONGEST STREAK ${cal.totalContributions} ${cur.count} ${lng.count} days Mon Wed Fri Less More 1 yr activity ` +
    `${cal.startDate || ''} ${cal.endDate || ''} ${cur.start || ''} ${cur.end || ''} ${lng.start || ''} ${lng.end || ''}` +
    (data.isSample ? ' Sample data' : '');

  return wrapCardSvg({
    width,
    height,
    title: 'GitHub Contribution Streak Card',
    palette,
    extraCss,
    textCorpus: corpus,
    body
  });
}
