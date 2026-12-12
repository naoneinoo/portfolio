import { t } from '../../i18n';

export function renderSkills(): string {
  const tr = t();
  const groups = tr.skills.groups.map((g: any, i: number) => {
    const items = g.items.map((item: string) => `<li class="skill-item">${item}</li>`).join('');
    return `
      <div class="skill-group" data-reveal style="--reveal-delay:${i * 80}ms">
        <div class="skill-group-head">
          <span class="meta">0${i + 1}</span>
          <h3 class="skill-group-title">${g.label}</h3>
        </div>
        <p class="skill-group-note">${g.note}</p>
        <ul class="skill-list">${items}</ul>
      </div>`;
  }).join('');

  return `
  <section class="section skills" id="skills" aria-labelledby="skills-heading">
    <div class="container">
      <div class="section-header section-header--split" data-reveal>
        <div>
          <span class="section-index">${tr.skills.index}</span>
          <p class="label label-line" style="margin-top:1rem;">${tr.skills.label}</p>
          <h1 class="h2" id="skills-heading" style="margin-top:1rem;">${tr.skills.headingA}<br><span class="skills-heading-muted">${tr.skills.headingB}</span></h1>
        </div>
        <p class="section-desc section-desc--right">${tr.skills.desc}</p>
      </div>

      <div class="skills-grid">
        ${groups}
      </div>
    </div>
  </section>`;
}
