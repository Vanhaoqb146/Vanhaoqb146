import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { getPalette } from './lib/theme.mjs';
import { renderHeaderCard, renderAboutCard, renderStackCard } from './lib/cards-top.mjs';
import { renderStatsCard, renderLanguagesCard, renderStreakCard } from './lib/cards-metrics.mjs';
import {
  renderProjectsHeadingCard,
  renderProjectCard,
  renderLinkCard,
  renderFooterCard
} from './lib/cards-bottom.mjs';
import { generateReadme } from './lib/readme.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const AVATAR_PATH = path.join(__dirname, 'avatar.jpg');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');

async function buildAvatarGrid() {
  const size = 40;
  const { data } = await sharp(AVATAR_PATH)
    .resize(size, size, { fit: 'cover' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const grid = [];
  for (let r = 0; r < size; r += 1) {
    const row = [];
    for (let c = 0; c < size; c += 1) {
      const idx = (r * size + c) * 4;
      const red = data[idx];
      const green = data[idx + 1];
      const blue = data[idx + 2];
      const alpha = data[idx + 3];
      const lum = 0.299 * red + 0.587 * green + 0.114 * blue;

      // Plain bright white background becomes empty square (null)
      if (alpha < 128 || lum > 240) {
        row.push(null);
      } else {
        // Quantize non-background pixel luminance into 7 shades (0 = lightest, 6 = darkest)
        const normalized = Math.max(0, Math.min(1, 1 - lum / 240));
        const shade = Math.min(6, Math.floor(normalized * 7));
        row.push(shade);
      }
    }
    grid.push(row);
  }
  return grid;
}

function buildSampleData(config) {
  const today = new Date();
  const days = [];
  for (let i = 364; i >= 0; i -= 1) {
    const d = new Date(today.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const wave = (i * 7 + (i % 5) * 3) % 11;
    const level = wave >= 9 ? 4 : wave >= 7 ? 3 : wave >= 4 ? 2 : wave >= 2 ? 1 : 0;
    const count = level * 2;
    days.push({ date: iso, count, level });
  }
  const startDate = days[0].date;
  const endDate = days[days.length - 1].date;
  const longestDates = days.slice(210, 224).map((d) => d.date);

  return {
    isSample: true,
    username: config.username,
    stats: {
      commits: 120,
      prs: 8,
      issues: 5,
      stars: 9,
      repos: 10,
      followers: 3
    },
    languages: [
      { name: 'TypeScript', color: '#3178C6', percent: 45 },
      { name: 'Python', color: '#3572A5', percent: 35 },
      { name: 'JavaScript', color: '#F1E05A', percent: 13 },
      { name: 'HTML', color: '#E34C26', percent: 4 },
      { name: 'CSS', color: '#563D7C', percent: 3 }
    ],
    calendar: {
      totalContributions: 120,
      startDate,
      endDate,
      days,
      streaks: {
        current: { count: 4, start: days[days.length - 4].date, end: endDate },
        longest: {
          count: longestDates.length,
          start: longestDates[0],
          end: longestDates[longestDates.length - 1],
          dates: longestDates
        }
      }
    },
    repoDetails: {}
  };
}

async function loadData(config) {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return buildSampleData(config);
  }
}

function selectFeaturedProjects(config, data) {
  if (!Array.isArray(data.publicRepos) || data.publicRepos.length === 0) {
    return config.projects || [];
  }

  const excluded = new Set([
    config.username,
    ...(config.excludeRepos || [])
  ].map((s) => String(s).toLowerCase()));
  const pinnedSet = new Set(data.pinnedRepoNames || []);
  const overrides = config.projectOverrides || {};

  const eligible = data.publicRepos.filter(
    (r) => r && !excluded.has(String(r.name).toLowerCase()) && !r.isArchived
  );

  const ranked = [...eligible].sort((a, b) => {
    const aPin = pinnedSet.has(a.name) ? 1 : 0;
    const bPin = pinnedSet.has(b.name) ? 1 : 0;
    if (aPin !== bPin) return bPin - aPin;

    const aHasContent = a.codeBytes > 0 || Boolean(a.description) || Boolean(overrides[a.name]?.description) ? 1 : 0;
    const bHasContent = b.codeBytes > 0 || Boolean(b.description) || Boolean(overrides[b.name]?.description) ? 1 : 0;
    if (aHasContent !== bHasContent) return bHasContent - aHasContent;

    if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);

    return String(b.pushedAt || '').localeCompare(String(a.pushedAt || ''));
  });

  return ranked.slice(0, 4).map((repo) => {
    const ov = overrides[repo.name] || {};
    const language = ov.language || repo.language || 'Code';
    const languageColor = ov.languageColor || repo.languageColor || '#38BDF8';
    const fallbackDesc = `Public ${language === 'Code' ? 'GitHub' : language} repository by @${config.username}.`;
    const description = ov.description || repo.description || fallbackDesc;
    const fallbackTags =
      repo.topics?.length > 0
        ? repo.topics.slice(0, 3)
        : repo.topLanguages?.length > 0
          ? repo.topLanguages.slice(0, 3)
          : ['public', 'github'];
    const tags = ov.tags?.length ? ov.tags : fallbackTags;

    return {
      name: repo.name,
      url: repo.url,
      description,
      language,
      languageColor,
      tags
    };
  });
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const data = await loadData(config);
  const avatarGrid = await buildAvatarGrid();
  const featuredProjects = selectFeaturedProjects(config, data);
  const effectiveConfig = { ...config, projects: featuredProjects };

  await fs.mkdir(CARDS_DIR, { recursive: true });

  const modes = ['light', 'dark'];
  const writes = [];
  const hashes = {};

  for (const mode of modes) {
    const palette = getPalette(effectiveConfig, mode);
    const cardJobs = [
      ['header', renderHeaderCard({ config: effectiveConfig, palette, avatarGrid })],
      ['about', renderAboutCard({ config: effectiveConfig, palette })],
      ['stack', renderStackCard({ config: effectiveConfig, palette })],
      ['stats', renderStatsCard({ config: effectiveConfig, data, palette })],
      ['languages', renderLanguagesCard({ config: effectiveConfig, data, palette })],
      ['streak', renderStreakCard({ config: effectiveConfig, data, palette })],
      ['projects-heading', renderProjectsHeadingCard({ config: effectiveConfig, palette })],
      ['footer', renderFooterCard({ config: effectiveConfig, palette })]
    ];

    featuredProjects.forEach((project, idx) => {
      const repoDetail = data.repoDetails?.[project.name] || null;
      cardJobs.push([`project-${idx + 1}`, renderProjectCard({ project, repoDetail, index: idx, palette })]);
    });

    (effectiveConfig.links || []).forEach((link, idx) => {
      cardJobs.push([`link-${idx + 1}`, renderLinkCard({ link, index: idx, palette })]);
    });

    for (const [name, promise] of cardJobs) {
      writes.push(
        promise.then(async (svg) => {
          const filename = `${name}-${mode}.svg`;
          hashes[filename] = crypto.createHash('sha1').update(svg).digest('hex').slice(0, 8);
          await fs.writeFile(path.join(CARDS_DIR, filename), svg, 'utf8');
        })
      );
    }
  }

  await Promise.all(writes);
  const readme = generateReadme(effectiveConfig, hashes);
  await fs.writeFile(path.join(ROOT_DIR, 'README.md'), readme, 'utf8');

  console.log(
    `Rendered ${writes.length} SVG cards (${data.isSample ? 'sample data' : 'live GitHub data'}, projects: ${featuredProjects.map((p) => p.name).join(', ')}) and updated README.md`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
