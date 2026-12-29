import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const OUT_DIR = path.join(__dirname, 'data');
const OUT_PATH = path.join(OUT_DIR, 'github.json');

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    name
    followers {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: { field: UPDATED_AT, direction: DESC }) {
      totalCount
      nodes {
        name
        description
        url
        stargazerCount
        forkCount
        primaryLanguage {
          name
          color
        }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
  }
}
`;

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4
};

function computeStreaks(days) {
  let longest = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;

  for (const d of days) {
    if (d.count > 0) {
      if (run === 0) runStart = d.date;
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = d.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
  }

  // Current streak: count backwards from latest day (allowing today to be 0 if yesterday > 0)
  let current = 0;
  let currentStart = null;
  let currentEnd = null;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && days[idx].count > 0) {
    if (current === 0) currentEnd = days[idx].date;
    currentStart = days[idx].date;
    current += 1;
    idx -= 1;
  }

  const longestSet = new Set();
  if (longest > 0 && longestStart && longestEnd) {
    for (const d of days) {
      if (d.date >= longestStart && d.date <= longestEnd) {
        longestSet.add(d.date);
      }
    }
  }

  return {
    current: { count: current, start: currentStart, end: currentEnd },
    longest: { count: longest, start: longestStart, end: longestEnd, dates: [...longestSet] }
  };
}

function aggregateLanguages(repos) {
  const totals = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      const prev = totals.get(name) || { name, color: edge.node.color || '#38BDF8', bytes: 0 };
      prev.bytes += edge.size || 0;
      totals.set(name, prev);
    }
  }

  const sorted = [...totals.values()].sort((a, b) => b.bytes - a.bytes);
  const totalBytes = sorted.reduce((s, x) => s + x.bytes, 0);
  if (totalBytes === 0) return [];

  const top = sorted.slice(0, 5);
  const otherBytes = sorted.slice(5).reduce((s, x) => s + x.bytes, 0);
  if (otherBytes > 0) {
    top.push({ name: 'Other', color: '#64748B', bytes: otherBytes });
  }

  // Largest-remainder rounding so percentages sum to exactly 100
  const raw = top.map((item) => {
    const exact = (item.bytes / totalBytes) * 100;
    return { ...item, floor: Math.floor(exact), rem: exact - Math.floor(exact) };
  });
  let remaining = 100 - raw.reduce((s, x) => s + x.floor, 0);
  const byRem = [...raw].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < remaining; i += 1) {
    byRem[i % byRem.length].floor += 1;
  }

  return raw
    .filter((x) => x.floor > 0)
    .map((x) => ({ name: x.name, color: x.color, percent: x.floor, bytes: x.bytes }));
}

async function main() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) {
    console.log('No GITHUB_TOKEN found; skipping GitHub GraphQL fetch.');
    return;
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const username = config.username;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${username}-profile-cards`
    },
    body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: username } })
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub GraphQL error ${res.status}: ${body}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  const user = json.data?.user;
  if (!user) {
    throw new Error(`GitHub user "${username}" not found.`);
  }

  const contrib = user.contributionsCollection;
  const repoNodes = user.repositories?.nodes || [];
  const totalStars = repoNodes.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

  const days = [];
  for (const week of contrib.contributionCalendar.weeks || []) {
    for (const day of week.contributionDays || []) {
      days.push({
        date: day.date,
        count: day.contributionCount,
        level: LEVEL_MAP[day.contributionLevel] ?? 0
      });
    }
  }

  const streaks = computeStreaks(days);
  const repoDetails = {};
  for (const r of repoNodes) {
    repoDetails[r.name] = {
      stars: r.stargazerCount || 0,
      forks: r.forkCount || 0,
      language: r.primaryLanguage?.name || null,
      languageColor: r.primaryLanguage?.color || null,
      description: r.description || null
    };
  }

  const payload = {
    isSample: false,
    fetchedAt: new Date().toISOString(),
    username,
    stats: {
      commits: (contrib.totalCommitContributions || 0) + (contrib.restrictedContributionsCount || 0),
      prs: contrib.totalPullRequestContributions || 0,
      issues: contrib.totalIssueContributions || 0,
      stars: totalStars,
      repos: user.repositories?.totalCount || repoNodes.length,
      followers: user.followers?.totalCount || 0
    },
    languages: aggregateLanguages(repoNodes),
    calendar: {
      totalContributions: contrib.contributionCalendar.totalContributions || 0,
      startDate: days[0]?.date || null,
      endDate: days[days.length - 1]?.date || null,
      days,
      streaks
    },
    repoDetails
  };

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Saved GitHub metrics for ${username} to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
