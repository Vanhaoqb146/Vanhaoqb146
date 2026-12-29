function pictureBlock(name, alt, widthAttr = 'width="100%"', forceTheme = 'dark') {
  if (forceTheme === 'dark' || forceTheme === 'light') {
    return `<img src="./profile/cards/${name}-${forceTheme}.svg" ${widthAttr} alt="${alt}" />`;
  }
  return `<picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${name}-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/${name}-light.svg" />
    <img src="./profile/cards/${name}-dark.svg" ${widthAttr} alt="${alt}" />
  </picture>`;
}

export function generateReadme(config) {
  const projects = config.projects || [];
  const links = config.links || [];
  const forceTheme = config.forceTheme || 'dark';

  const projectRows = [];
  for (let i = 0; i < projects.length; i += 2) {
    const left = projects[i];
    const right = projects[i + 1];
    const leftHtml = `<a href="${left.url}">${pictureBlock(`project-${i + 1}`, `Dự án ${left.name}`, 'width="49%"', forceTheme)}</a>`;
    const rightHtml = right
      ? `\n  <a href="${right.url}">${pictureBlock(`project-${i + 2}`, `Dự án ${right.name}`, 'width="49%"', forceTheme)}</a>`
      : '';
    projectRows.push(`<p align="center">\n  ${leftHtml}${rightHtml}\n</p>`);
  }

  const linksHtml = links
    .map(
      (link, idx) =>
        `  <a href="${link.url}">${pictureBlock(`link-${idx + 1}`, `${link.label} (${link.sublabel})`, 'width="23%"', forceTheme)}</a>`
    )
    .join('\n');

  return `<div align="center">

${pictureBlock('header', `${config.displayName} — Header`, 'width="100%"', forceTheme)}

${pictureBlock('about', `${config.displayName} — About Git Log`, 'width="100%"', forceTheme)}

${pictureBlock('stack', `${config.displayName} — Tech Stack`, 'width="100%"', forceTheme)}

<p align="center">
  ${pictureBlock('stats', `${config.displayName} — GitHub Stats`, 'width="49%"', forceTheme)}
  ${pictureBlock('languages', `${config.displayName} — Top Languages`, 'width="49%"', forceTheme)}
</p>

${pictureBlock('streak', `${config.displayName} — Contribution Streak`, 'width="100%"', forceTheme)}

${pictureBlock('projects-heading', 'Dự án tiêu biểu', 'width="100%"', forceTheme)}

${projectRows.join('\n\n')}

<p align="center">
${linksHtml}
</p>

${pictureBlock('footer', `${config.displayName} — Footer`, 'width="100%"', forceTheme)}

</div>
`;
}
