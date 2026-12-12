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
      <div class="section-header" data-reveal>
        <span class="section-index">${tr.skills.index}</span>
        <div>
          <p class="label label-line">${tr.skills.label}</p>
          <h2 class="h2" id="skills-heading" data-split="chars" style="margin-top:1rem;">${tr.skills.headingA}<br><span class="skills-heading-muted">${tr.skills.headingB}</span></h2>
          <p class="section-desc">${tr.skills.desc}</p>
        </div>
      </div>

      <div class="skills-grid">
        ${groups}
      </div>
    </div>
  </section>`;
}
