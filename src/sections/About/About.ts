import { profile } from '../../data/profile';
import { t } from '../../i18n';

export function renderAbout(): string {
  const tr = t();
  const paragraphs = tr.about.paragraphs
    .map((p, i) => `<p class="body about-p" data-reveal="blur" style="--reveal-delay:${120 + i * 100}ms">${p}</p>`)
    .join('');
  const focus = tr.about.focus.map((item) => `<li>${item}</li>`).join('');

  return `
  <section class="section about" id="about" aria-labelledby="about-heading">
    <div class="container">
      <div class="section-header section-header--split" data-reveal>
        <div>
          <span class="section-index">${tr.about.index}</span>
          <p class="label label-line" style="margin-top:1rem;">${tr.about.label}</p>
          <h1 class="h2" id="about-heading" data-split="words" style="margin-top:1rem;">${tr.about.headingA}<br><span class="about-heading-muted">${tr.about.headingB}</span></h1>
        </div>
        <p class="section-desc section-desc--right">${tr.about.paragraphs[0]}</p>
      </div>

      <div class="about-layout">
        <div class="about-body">
          <div class="about-visual" data-reveal="mask" aria-hidden="true">
            <div class="about-visual-inner">
              <span class="about-visual-label">PROFILE / ${new Date().getFullYear()}</span>
              <span class="about-visual-big" data-parallax="0.05">BUILD<br><span class="about-visual-outline">LEARN</span><br>SECURE</span>
              <span class="about-visual-note meta"><em>Cybersecurity direction</em></span>
            </div>
          </div>
          ${paragraphs}
        </div>

        <aside class="about-aside" data-reveal style="--reveal-delay:150ms" aria-label="${tr.about.profileLabel}">
          <div class="about-card">
            <div class="about-card-top">
              <span class="label">${tr.about.profileLabel}</span>
              <span class="meta">${profile.handle}</span>
            </div>
            <div class="about-nameplate">
              <p class="about-name">${tr.about.name}</p>
              <p class="about-role">${tr.about.role}</p>
            </div>
            <div class="about-detail-list">
              <div class="about-detail">
                <span class="meta">${tr.about.location}</span>
                <span class="about-detail-value">${tr.about.locationValue}</span>
              </div>
              <div class="about-detail">
                <span class="meta">${tr.about.school}</span>
                <span class="about-detail-value">${tr.about.schoolValue}</span>
              </div>
              <div class="about-detail">
                <span class="meta">${tr.about.major}</span>
                <span class="about-detail-value">${tr.about.majorValue}</span>
              </div>
              <div class="about-detail">
                <span class="meta">${tr.about.lab}</span>
                <span class="about-detail-value">${tr.about.labValue}</span>
              </div>
            </div>
          </div>

          <div class="about-focus">
            <p class="label">${tr.about.focusLabel}</p>
            <ul class="about-focus-list">${focus}</ul>
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}
