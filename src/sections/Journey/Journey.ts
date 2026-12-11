import { t } from '../../i18n';

export function renderJourney(): string {
  const tr = t();
  const items = tr.journey.items.map((item: any, i: number) => `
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
        <span class="section-index">${tr.journey.index}</span>
        <div>
          <p class="label label-line">${tr.journey.label}</p>
          <h2 class="h2" id="journey-heading" style="margin-top:1rem;">${tr.journey.headingA}<br><span class="journey-heading-muted">${tr.journey.headingB}</span></h2>
          <p class="section-desc">${tr.journey.desc}</p>
        </div>
      </div>

      <div class="journey-list">
        ${items}
      </div>
    </div>
  </section>`;
}
