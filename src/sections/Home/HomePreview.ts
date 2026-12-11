import { projects } from '../../data/projects';
import { t, getLang } from '../../i18n';

export function renderHomePreview(): string {
  const tr = t();
  const lang = getLang();
  const base = './';
  const featured = projects.slice(0, 2).map((p, i) => {
    const localized = (tr.projects.items as any)[i] || {};
    return `
      <article class="home-project" data-reveal style="--reveal-delay:${i * 80}ms">
        <div class="home-project-top">
          <span class="meta">0${i + 1}</span>
          <span class="label">${localized.category || p.category}</span>
        </div>
        <h3 class="home-project-title">${p.title}</h3>
        <p class="home-project-desc">${localized.description || p.description}</p>
      </article>`;
  }).join('');

  const links = [
    { href: `${base}about.html`, label: tr.nav.about, index: '01', note: tr.about.label },
    { href: `${base}skills.html`, label: tr.nav.skills, index: '03', note: tr.skills.label },
    { href: `${base}journey.html`, label: tr.nav.journey, index: '04', note: tr.journey.label },
    { href: `${base}contact.html`, label: tr.nav.contact, index: '06', note: tr.contact.label },
  ].map((l, i) => `
    <a class="home-link-row" href="${l.href}" data-reveal style="--reveal-delay:${i*50}ms">
      <span class="meta">${l.index}</span>
      <span class="home-link-label">${l.label}</span>
      <span class="home-link-note meta">${l.note}</span>
      <span class="home-link-arrow" aria-hidden="true">&rarr;</span>
    </a>`).join('');

  const headingA = lang === 'id' ? 'Karya pilihan,' : 'Selected work,';
  const headingB = lang === 'id' ? 'bukti nyata.' : 'real evidence.';
  const allProjects = lang === 'id' ? 'Semua proyek' : 'All projects';
  const explore = lang === 'id' ? 'Jelajahi' : 'Explore';
  const exploreHeadA = lang === 'id' ? 'Kenali lebih' : 'Know more,';
  const exploreHeadB = lang === 'id' ? 'dekat.' : 'go deeper.';

  return `
  <section class="section home-preview" aria-labelledby="home-projects-heading">
    <div class="container">
      <div class="section-header" data-reveal>
        <span class="section-index">${tr.projects.index}</span>
        <div>
          <p class="label label-line">${tr.projects.label}</p>
          <h2 class="h2" id="home-projects-heading" style="margin-top:1rem;">${headingA}<br><span class="projects-heading-muted">${headingB}</span></h2>
        </div>
      </div>
      <div class="home-projects-grid">
        ${featured}
      </div>
      <div class="home-preview-cta" data-reveal>
        <a class="btn" href="./projects.html" data-magnetic>
          <span>${allProjects}</span>
          <span class="btn-arrow" aria-hidden="true">&rarr;</span>
        </a>
      </div>
    </div>
  </section>

  <section class="section home-explore" aria-labelledby="home-explore-heading">
    <div class="container">
      <div class="section-header" data-reveal>
        <span class="section-index">/ ${explore}</span>
        <div>
          <p class="label label-line">${lang === 'id' ? 'Navigasi' : 'Navigation'}</p>
          <h2 class="h2" id="home-explore-heading" style="margin-top:1rem;">${exploreHeadA}<br><span class="projects-heading-muted">${exploreHeadB}</span></h2>
        </div>
      </div>
      <div class="home-links">
        ${links}
      </div>
    </div>
  </section>`;
}
