import { projects } from '../../data/projects';
import { t } from '../../i18n';

function projectLinks(repoUrl: string, liveUrl: string): string {
  const tr = t();
  const repo = repoUrl
    ? `<a class="project-link" href="${repoUrl}" target="_blank" rel="noopener noreferrer">${tr.projects.repo} <span aria-hidden="true">&#8599;</span></a>`
    : '';
  const live = liveUrl
    ? `<a class="project-link" href="${liveUrl}" target="_blank" rel="noopener noreferrer">${tr.projects.live} <span aria-hidden="true">&#8599;</span></a>`
    : '';
  return `<div class="project-links">${repo}${live}</div>`;
}

export function renderProjects(): string {
  const tr = t();
  const rows = projects.map((p, i) => {
    const num = String(i + 1).padStart(2, '0');
    const localized = (tr.projects.items as any)[i] || {};
    const desc = localized.description || p.description;
    const category = localized.category || p.category;
    const status = localized.status || p.status;
    const note = localized.note || p.note;
    const tech = p.technologies.map((techName) => `<span class="project-tag">${techName}</span>`).join('');
    return `
      <article class="project-row" data-reveal style="--reveal-delay:${Math.min(i * 60, 240)}ms">
        <div class="project-row-index">
          <span class="meta">${num}</span>
        </div>
        <div class="project-row-main">
          <div class="project-row-top">
            <p class="project-category label">${category}</p>
            <h3 class="project-title">${p.title}</h3>
          </div>
          <p class="project-desc">${desc}</p>
          <p class="project-note meta">${note}</p>
        </div>
        <div class="project-row-meta">
          <div class="project-meta-block">
            <span class="meta">${tr.projects.year}</span>
            <span class="project-meta-value">${p.year}</span>
          </div>
          <div class="project-meta-block">
            <span class="meta">${tr.projects.status}</span>
            <span class="project-meta-value">${status}</span>
          </div>
          <div class="project-meta-block project-meta-block--tags">
            <span class="meta">${tr.projects.stack}</span>
            <div class="project-tags">${tech}</div>
          </div>
          ${projectLinks(p.repoUrl, p.liveUrl)}
        </div>
      </article>`;
  }).join('\n');

  return `
  <section class="section projects" id="projects" aria-labelledby="projects-heading">
    <div class="container">
      <div class="section-header section-header--split" data-reveal>
        <div>
          <span class="section-index">${tr.projects.index}</span>
          <p class="label label-line" style="margin-top:1rem;">${tr.projects.label}</p>
          <h1 class="h2" id="projects-heading" style="margin-top:1rem;">${tr.projects.headingA}<br><span class="projects-heading-muted">${tr.projects.headingB}</span></h1>
        </div>
        <p class="section-desc section-desc--right">${tr.projects.desc}</p>
      </div>

      <div class="projects-list">
        ${rows}
      </div>
    </div>
  </section>`;
}
