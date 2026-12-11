import { journey } from '../../data/journey';

export function renderJourney(): string {
  const items = journey.map((item, i) => `
    <article class="journey-item" data-reveal style="--reveal-delay:${i * 60}ms">
      <div class="journey-period">
        <span class="meta">${item.period}</span>
      </div>
      <div class="journey-body">
        <h3 class="journey-title">${item.title}</h3>
        <p class="journey-detail">${item.detail}</p>
      </div>
      <div class="journey-index meta">0${i + 1}</div>
    </article>`).join('');

  return `
  <section class="section journey" id="journey" aria-labelledby="journey-heading">
    <div class="container">
      <div class="section-header" data-reveal>
        <span class="section-index">04 / JOURNEY</span>
        <div>
          <p class="label label-line">Learning path</p>
          <h2 class="h2" id="journey-heading" style="margin-top:1rem;">Progress, not<br><span class="journey-heading-muted">performance.</span></h2>
          <p class="section-desc">A short record of what I've been learning and practicing. No inflated milestones — just the actual direction.</p>
        </div>
      </div>

      <div class="journey-list">
        ${items}
      </div>
    </div>
  </section>`;
}
