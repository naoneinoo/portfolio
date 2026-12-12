import { t } from '../../i18n';

type JourneyEntry = { readonly period: string; readonly title: string; readonly detail: string };

function renderItems(items: readonly JourneyEntry[], offset = 0): string {
  return items.map((item, i) => {
    const n = offset + i + 1;
    return `
    <article class="journey-item" data-reveal style="--reveal-delay:${i * 60}ms">
      <div class="journey-period">
        <span class="meta">${item.period}</span>
      </div>
      <div class="journey-body">
        <h3 class="journey-title">${item.title}</h3>
        <p class="journey-detail">${item.detail}</p>
      </div>
      <div class="journey-index meta">0${n}</div>
    </article>`;
  }).join('');
}

export function renderJourney(): string {
  const tr = t();
  const education = tr.journey.education;
  const learning = tr.journey.learning;

  return `
  <section class="section journey" id="journey" aria-labelledby="journey-heading">
    <div class="container">
      <div class="section-header section-header--split" data-reveal>
        <div>
          <span class="section-index">${tr.journey.index}</span>
          <p class="label label-line" style="margin-top:1rem;">${tr.journey.label}</p>
          <h1 class="h2" id="journey-heading" style="margin-top:1rem;">${tr.journey.headingA}<br><span class="journey-heading-muted">${tr.journey.headingB}</span></h1>
        </div>
        <p class="section-desc section-desc--right">${tr.journey.desc}</p>
      </div>

      <div class="journey-group">
        <p class="label label-line journey-group-label" data-reveal="fade">${tr.journey.educationLabel || 'Education'}</p>
        <div class="journey-list">
          ${renderItems(education, 0)}
        </div>
      </div>

      <div class="journey-group">
        <p class="label label-line journey-group-label" data-reveal="fade">${tr.journey.learningLabel || 'Learning'}</p>
        <div class="journey-list">
          ${renderItems(learning, education.length)}
        </div>
      </div>
    </div>
  </section>`;
}
