import { escXml, sampleBadge, wrapCardSvg } from './svg.mjs';
import { mixColor } from './theme.mjs';

export async function renderStatsCard({ data, palette }) {
  const width = 630;
  const height = 368;
  const stats = data.stats;

  const items = [
    { label: 'Commits', value: stats.commits },
    { label: 'PRs', value: stats.prs },
    { label: 'Issues', value: stats.issues },
    { label: 'Stars', value: stats.stars },
    { label: 'Repos', value: stats.repos }
  ];

  const maxLog = Math.max(...items.map((x) => Math.log10(x.value + 1)), 1);
  const maxBlocks = 10;
  const blockW = 74;
  const blockH = 15;
  const blockGap = 4;
  const baseLineY = 308;
  const startX = 56;
  const colStep = 110;

  const towers = [];
  let corpus = `github.stats Followers: ${stats.followers} `;

  items.forEach((item, colIdx) => {
    const blocks =
      item.value === 0
        ? 1
        : Math.max(1, Math.min(maxBlocks, Math.round((Math.log10(item.value + 1) / maxLog) * maxBlocks)));
    const cx = startX + colIdx * colStep;
    corpus += `${item.label} ${item.value} `;

    for (let b = 0; b < maxBlocks; b += 1) {
      const y = baseLineY - (b + 1) * (blockH + blockGap);
      towers.push(
        `<rect x="${cx}" y="${y}" width="${blockW}" height="${blockH}" rx="3" fill="${palette.squares[0]}" opacity="0.28"/>`
      );
    }

    for (let b = 0; b < blocks; b += 1) {
      const y = baseLineY - (b + 1) * (blockH + blockGap);
      const shadeIdx = Math.min(4, 1 + Math.floor((b / maxBlocks) * 4));
      const color = item.value === 0 ? palette.squares[0] : palette.squares[shadeIdx];
      const delay = (0.15 + colIdx * 0.12 + b * 0.055).toFixed(2);
      towers.push(
        `<rect class="st-blk" style="animation-delay:${delay}s" x="${cx}" y="${y}" width="${blockW}" height="${blockH}" rx="3" fill="${color}"/>`
      );
    }

    const topY = baseLineY - blocks * (blockH + blockGap) - 12;
    const valDelay = (0.25 + colIdx * 0.12 + blocks * 0.055).toFixed(2);
    towers.push(`
      <text class="st-val" style="animation-delay:${valDelay}s" x="${cx + blockW / 2}" y="${topY}" text-anchor="middle" font-size="21" font-weight="700" fill="${palette.text}">${item.value}</text>
      <text x="${cx + blockW / 2}" y="${baseLineY + 28}" text-anchor="middle" font-size="16" font-weight="700" fill="${palette.textSecondary}">${item.label}</text>
    `);
  });

  const extraCss = `
    @keyframes dropBlock {
      0%, 74% { opacity: 1; transform: translateY(0); }
      79%, 83% { opacity: 0; transform: translateY(-16px); }
      90%, 100% { opacity: 1; transform: translateY(0); }
    }
    .st-blk {
      animation: dropBlock 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes fadeNum {
      0%, 74% { opacity: 1; }
      79%, 83% { opacity: 0; }
      90%, 100% { opacity: 1; }
    }
    .st-val {
      animation: fadeNum 12s ease-out infinite both;
    }
  `;

  const body = `
    <g transform="translate(26, 20)">
      <rect x="0" y="3" width="14" height="14" rx="3" fill="${palette.accent}"/>
      <text x="24" y="15.5" font-size="19" font-weight="700" fill="${palette.text}">github.stats</text>
      <text x="578" y="15.5" text-anchor="end" font-size="15" fill="${palette.textSecondary}">Followers: ${stats.followers}</text>
    </g>
    ${sampleBadge(palette, 360, 19, data.isSample)}
    <line x1="26" y1="54" x2="604" y2="54" stroke="${palette.border}" stroke-width="1"/>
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
  const height = 368;
  const langs = data.languages || [];

  const cells = [];
  for (const lang of langs) {
    for (let k = 0; k < lang.percent && cells.length < 100; k += 1) {
      cells.push({ name: lang.name, color: lang.color });
    }
  }
  while (cells.length < 100) {
    cells.push({ name: 'Other', color: palette.squares[0] });
  }

  const sqSize = 22;
  const sqGap = 4;
  const gridX = 28;
  const gridY = 78;
  const gridMarkup = [];

  for (let i = 0; i < 100; i += 1) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = gridX + c * (sqSize + sqGap);
    const y = gridY + r * (sqSize + sqGap);
    const delay = (0.1 + i * 0.022).toFixed(2);
    gridMarkup.push(
      `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="4" fill="${palette.squares[0]}" opacity="0.35"/>` +
        `<rect class="lg-sq" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="4" fill="${cells[i].color}"/>`
    );
  }

  const legendMarkup = [];
  let corpus = 'languages.10x10 1 square = 1% ';
  const legendX = 310;
  const legendY = 82;
  langs.slice(0, 6).forEach((lang, idx) => {
    const y = legendY + idx * 45;
    const delay = (0.35 + idx * 0.14).toFixed(2);
    corpus += `${lang.name} ${lang.percent}% `;
    legendMarkup.push(`
      <g transform="translate(${legendX}, ${y})">
        <g class="lg-row" style="animation-delay:${delay}s">
          <rect x="0" y="1" width="16" height="16" rx="3.5" fill="${lang.color}"/>
          <text x="26" y="14.5" font-size="17" font-weight="700" fill="${palette.text}">${escXml(lang.name)}</text>
          <text x="290" y="14.5" text-anchor="end" font-size="17" font-weight="700" fill="${palette.accent}">${lang.percent}%</text>
          <rect x="0" y="25" width="290" height="6" rx="3" fill="${palette.squares[0]}"/>
          <rect x="0" y="25" width="${Math.max(8, Math.round((lang.percent / 100) * 290))}" height="6" rx="3" fill="${lang.color}"/>
        </g>
      </g>
    `);
  });

  const extraCss = `
    @keyframes langFill {
      0%, 74% { opacity: 1; transform: scale(1); }
      79%, 83% { opacity: 0; transform: scale(0.4); }
      89%, 100% { opacity: 1; transform: scale(1); }
    }
    .lg-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: langFill 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
    @keyframes lgFade {
      0%, 74% { opacity: 1; transform: translateX(0); }
      79%, 83% { opacity: 0; transform: translateX(8px); }
      90%, 100% { opacity: 1; transform: translateX(0); }
    }
    .lg-row {
      animation: lgFade 12s ease-out infinite both;
    }
  `;

  const body = `
    <g transform="translate(26, 20)">
      <rect x="0" y="3" width="14" height="14" rx="3" fill="${palette.accent}"/>
      <text x="24" y="15.5" font-size="19" font-weight="700" fill="${palette.text}">languages.10x10</text>
      <text x="578" y="15.5" text-anchor="end" font-size="15" fill="${palette.textSecondary}">1 square = 1%</text>
    </g>
    ${sampleBadge(palette, 360, 19, data.isSample)}
    <line x1="26" y1="54" x2="604" y2="54" stroke="${palette.border}" stroke-width="1"/>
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
  const height = 368;
  const cal = data.calendar;
  const days = cal.days || [];
  const longestDates = new Set(cal.streaks?.longest?.dates || []);

  const totalWeeks = 53;
  const recentDays = days.slice(-totalWeeks * 7);
  const cell = 15;
  const step = 20.6;
  const gridX = 0;
  const gridY = 72;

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
      <g transform="translate(${b.x}, 248)">
        <rect x="0" y="0" width="388" height="98" rx="10" fill="${palette.cardInner}" stroke="${b.highlight ? palette.accent : palette.border}" stroke-width="1"/>
        <rect x="18" y="16" width="11" height="11" rx="2.5" fill="${b.highlight ? palette.accent : palette.squares[3]}"/>
        <text x="38" y="26.5" font-size="13.5" font-weight="700" fill="${palette.textSecondary}">${b.title}</text>
        <text x="18" y="61" font-size="30" font-weight="700" fill="${b.highlight ? palette.accent : palette.text}">${escXml(b.value)}</text>
        <text x="18" y="84" font-size="13.5" fill="${palette.textSecondary}">${escXml(b.sub)}</text>
      </g>
    `
    )
    .join('\n    ');

  const extraCss = `
    @keyframes calIn {
      0%, 74% { opacity: 1; }
      79%, 83% { opacity: 0.15; }
      89%, 100% { opacity: 1; }
    }
    .cal-sq {
      animation: calIn 12s ease-out infinite both;
    }
    @keyframes streakGlow {
      0%, 74% { opacity: 1; transform: scale(1); }
      79%, 85% { opacity: 0; transform: scale(0.75); }
      92%, 100% { opacity: 1; transform: scale(1); }
    }
    .streak-lit {
      transform-box: fill-box;
      transform-origin: center;
      animation: streakGlow 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }
  `;

  const body = `
    <g transform="translate(32, 20)">
      <rect x="0" y="3" width="14" height="14" rx="3" fill="${palette.accent}"/>
      <text x="24" y="15.5" font-size="18" font-weight="700" fill="${palette.text}">contributions.streak</text>
      <text x="1216" y="15.5" text-anchor="end" font-size="14.5" fill="${palette.textSecondary}">52-week square graph · longest streak highlighted</text>
    </g>
    ${sampleBadge(palette, 710, 19, data.isSample)}
    <line x1="32" y1="56" x2="1248" y2="56" stroke="${palette.border}" stroke-width="1"/>
    <g transform="translate(154, 0)">
      ${squares.join('\n      ')}
    </g>
    <g transform="translate(34, 72)">
      <text x="0" y="16" font-size="14" fill="${palette.textSecondary}">Mon</text>
      <text x="0" y="57" font-size="14" fill="${palette.textSecondary}">Wed</text>
      <text x="0" y="98" font-size="14" fill="${palette.textSecondary}">Fri</text>
      <text x="0" y="136" font-size="14" fill="${palette.accent}" font-weight="700">1 yr activity</text>
    </g>
    <g transform="translate(1078, 220)">
      <text x="0" y="11" font-size="13" fill="${palette.textSecondary}">Less</text>
      <rect x="42" y="0" width="12" height="12" rx="2.5" fill="${palette.squares[0]}"/>
      <rect x="58" y="0" width="12" height="12" rx="2.5" fill="${palette.squares[1]}"/>
      <rect x="74" y="0" width="12" height="12" rx="2.5" fill="${palette.squares[2]}"/>
      <rect x="90" y="0" width="12" height="12" rx="2.5" fill="${palette.squares[3]}"/>
      <rect x="106" y="0" width="12" height="12" rx="2.5" fill="${palette.squares[4]}"/>
      <text x="126" y="11" font-size="13" fill="${palette.textSecondary}">More</text>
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
