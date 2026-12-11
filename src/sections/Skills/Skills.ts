import { skillGroups } from '../../data/skills';

export function renderSkills(): string {
  const groups = skillGroups.map((g, i) => {
    const items = g.items.map((item) => `<li class="skill-item">${item}</li>`).join('');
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
        <span class="section-index">03 / SKILLS</span>
        <div>
          <p class="label label-line">Tools & learning</p>
          <h2 class="h2" id="skills-heading" style="margin-top:1rem;">What I use,<br><span class="skills-heading-muted">what I'm learning.</span></h2>
          <p class="section-desc">A straightforward map of tools I practice with and areas I'm actively exploring. No inflated proficiency claims.</p>
        </div>
      </div>

      <div class="skills-grid">
        ${groups}
      </div>
    </div>
  </section>`;
}
