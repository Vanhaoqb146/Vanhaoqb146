function imgUrl(username, name, mode, hashes) {
  const file = `${name}-${mode}.svg`;
  const v = hashes?.[file] ? `?v=${hashes[file]}` : '';
  return `https://raw.githubusercontent.com/${username}/${username}/main/profile/cards/${file}${v}`;
}

function pictureBlock(username, name, alt, widthAttr = 'width="100%"', forceTheme = 'dark', hashes = {}) {
  if (forceTheme === 'dark' || forceTheme === 'light') {
    return `<img src="${imgUrl(username, name, forceTheme, hashes)}" ${widthAttr} alt="${alt}" />`;
  }
  return `<picture>
    <source media="(prefers-color-scheme: dark)" srcset="${imgUrl(username, name, 'dark', hashes)}" />
    <source media="(prefers-color-scheme: light)" srcset="${imgUrl(username, name, 'light', hashes)}" />
    <img src="${imgUrl(username, name, 'dark', hashes)}" ${widthAttr} alt="${alt}" />
  </picture>`;
}

export function generateReadme(config, hashes = {}) {
  const username = config.username;
  const projects = config.projects || [];
  const links = config.links || [];
  const forceTheme = config.forceTheme || 'dark';

  const projectRows = [];
  for (let i = 0; i < projects.length; i += 2) {
    const left = projects[i];
    const right = projects[i + 1];
    const leftHtml = `<a href="${left.url}">${pictureBlock(username, `project-${i + 1}`, `Dự án ${left.name}`, 'width="49%"', forceTheme, hashes)}</a>`;
    const rightHtml = right
      ? `\n  <a href="${right.url}">${pictureBlock(username, `project-${i + 2}`, `Dự án ${right.name}`, 'width="49%"', forceTheme, hashes)}</a>`
      : '';
    projectRows.push(`<p align="center">\n  ${leftHtml}${rightHtml}\n</p>`);
  }

  const linksHtml = links
    .map(
      (link, idx) =>
        `  <a href="${link.url}">${pictureBlock(username, `link-${idx + 1}`, `${link.label} (${link.sublabel})`, 'width="23%"', forceTheme, hashes)}</a>`
    )
    .join('\n');

  return `<div align="center">

${pictureBlock(username, 'header', `${config.displayName} — Header`, 'width="100%"', forceTheme, hashes)}

${pictureBlock(username, 'about', `${config.displayName} — About Git Log`, 'width="100%"', forceTheme, hashes)}

${pictureBlock(username, 'stack', `${config.displayName} — Tech Stack`, 'width="100%"', forceTheme, hashes)}

<p align="center">
  ${pictureBlock(username, 'stats', `${config.displayName} — GitHub Stats`, 'width="49%"', forceTheme, hashes)}
  ${pictureBlock(username, 'languages', `${config.displayName} — Top Languages`, 'width="49%"', forceTheme, hashes)}
</p>

${pictureBlock(username, 'streak', `${config.displayName} — Contribution Streak`, 'width="100%"', forceTheme, hashes)}

${pictureBlock(username, 'projects-heading', 'Dự án tiêu biểu', 'width="100%"', forceTheme, hashes)}

${projectRows.join('\n\n')}

<p align="center">
${linksHtml}
</p>

${pictureBlock(username, 'footer', `${config.displayName} — Footer`, 'width="100%"', forceTheme, hashes)}

</div>
`;
}
