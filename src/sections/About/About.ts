import { profile } from '../../data/profile';

export function renderAbout(): string {
  const paragraphs = profile.intro.map((p) => `<p class="body about-p">${p}</p>`).join('');
  const focus = profile.currentFocus.map((item) => `<li>${item}</li>`).join('');

  return `
  <section class="section about" id="about" aria-labelledby="about-heading">
    <div class="container">
      <div class="section-header" data-reveal>
        <span class="section-index">01 / ABOUT</span>
        <div>
          <p class="label label-line">Introduction</p>
          <h2 class="h2" id="about-heading" style="margin-top:1rem;">Building understanding<br><span class="about-heading-muted">one small system at a time.</span></h2>
        </div>
      </div>

      <div class="about-layout">
        <div class="about-body" data-reveal>
          <div class="about-visual" data-reveal="mask" aria-hidden="true">
            <div class="about-visual-inner">
              <span class="about-visual-label">DS / 2026</span>
              <span class="about-visual-big" data-parallax="0.05">BUILD<br>LEARN<br>SECURE</span>
              <span class="about-visual-line"></span>
            </div>
          </div>
          ${paragraphs}
        </div>

        <aside class="about-aside" data-reveal style="--reveal-delay:100ms" aria-label="Profile details">
          <div class="about-card">
            <div class="about-card-top">
              <span class="label">Profile</span>
              <span class="meta">naoneinoo</span>
            </div>
            <div class="about-nameplate">
              <p class="about-name">${profile.name}</p>
              <p class="about-role">${profile.role}</p>
            </div>
            <div class="about-detail-list">
              <div class="about-detail">
                <span class="meta">Location</span>
                <span class="about-detail-value">${profile.location}</span>
              </div>
              <div class="about-detail">
                <span class="meta">School</span>
                <span class="about-detail-value">SMK Muhammadiyah 1 Sukoharjo</span>
              </div>
              <div class="about-detail">
                <span class="meta">Major</span>
                <span class="about-detail-value">RPL / PPLG</span>
              </div>
              <div class="about-detail">
                <span class="meta">Lab</span>
                <span class="about-detail-value">Termux on Android · Kali / Arch Linux</span>
              </div>
            </div>
          </div>

          <div class="about-focus">
            <p class="label">Current focus</p>
            <ul class="about-focus-list">${focus}</ul>
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}
