import { projects } from '../../data/projects';

function projectLinks(repoUrl: string, liveUrl: string): string {
  const repo = repoUrl
    ? `<a class="project-link" href="${repoUrl}" target="_blank" rel="noopener noreferrer">Repository <span aria-hidden="true">&#8599;</span></a>`
    : '';
  const live = liveUrl
    ? `<a class="project-link" href="${liveUrl}" target="_blank" rel="noopener noreferrer">Live demo <span aria-hidden="true">&#8599;</span></a>`
    : '';
  return `<div class="project-links">${repo}${live}</div>`;
}

export function renderProjects(): string {
  const rows = projects.map((p, i) => {
    const num = String(i + 1).padStart(2, '0');
    const tech = p.technologies.map((t) => `<span class="project-tag">${t}</span>`).join('');
    return `
      <article class="project-row" data-reveal style="--reveal-delay:${Math.min(i * 60, 240)}ms">
        <div class="project-row-index">
          <span class="meta">${num}</span>
        </div>
        <div class="project-row-main">
          <div class="project-row-top">
            <p class="project-category label">${p.category}</p>
            <h3 class="project-title">${p.title}</h3>
          </div>
          <p class="project-desc">${p.description}</p>
          <p class="project-note meta">${p.note}</p>
        </div>
        <div class="project-row-meta">
          <div class="project-meta-block">
            <span class="meta">Year</span>
            <span class="project-meta-value">${p.year}</span>
          </div>
          <div class="project-meta-block">
            <span class="meta">Status</span>
            <span class="project-meta-value">${p.status}</span>
          </div>
          <div class="project-meta-block project-meta-block--tags">
            <span class="meta">Stack</span>
            <div class="project-tags">${tech}</div>
          </div>
          ${projectLinks(p.repoUrl, p.liveUrl)}
        </div>
      </article>`;
  }).join('\n');

  return `
  <section class="section projects" id="projects" aria-labelledby="projects-heading">
    <div class="container">
      <div class="section-header" data-reveal>
        <span class="section-index">02 / PROJECTS</span>
        <div>
          <p class="label label-line">Selected work</p>
          <h2 class="h2" id="projects-heading" style="margin-top:1rem;">Small projects,<br><span class="projects-heading-muted">real evidence.</span></h2>
          <p class="section-desc">Public repos and experiments built while learning. No filler projects — only work that actually exists.</p>
        </div>
      </div>

      <div class="projects-list">
        ${rows}
      </div>
    </div>
  </section>`;
}
