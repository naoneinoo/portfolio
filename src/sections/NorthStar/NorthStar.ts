import { profile } from '../../data/profile';

export function renderNorthStar(): string {
  return `
  <section class="section northstar" id="north-star" aria-labelledby="northstar-heading">
    <div class="container">
      <div class="northstar-head" data-reveal>
        <p class="label label-line">Personal Manifesto / 01</p>
        <h2 class="h2 northstar-title" id="northstar-heading">
          <span class="northstar-title-solid">THE NORTH</span>
          <span class="northstar-title-outline">STAR</span>
        </h2>
      </div>

      <div class="northstar-grid">
        <div class="northstar-motto" data-reveal="mask">
          <p class="meta northstar-card-label">My Motto</p>
          <blockquote class="northstar-motto-text">
            <span class="northstar-motto-line northstar-motto-line--serif">Stay curious.</span>
            <span class="northstar-motto-line northstar-motto-line--solid">Build with <em>purpose.</em></span>
            <span class="northstar-motto-line northstar-motto-line--outline">Protect what matters.</span>
          </blockquote>
          <p class="northstar-motto-note meta">Editable motto — <code>${profile.mottoNote.replace('Personal motto — ','')}</code></p>
        </div>

        <div class="northstar-destination" data-reveal="scale">
          <div class="northstar-destination__inner">
            <p class="meta northstar-card-label">My Ultimate Destination</p>
            <div class="northstar-orbit" aria-hidden="true">
              <span class="northstar-orbit__ring northstar-orbit__ring--a"></span>
              <span class="northstar-orbit__ring northstar-orbit__ring--b"></span>
              <span class="northstar-orbit__star"></span>
              <span class="northstar-orbit__line"></span>
            </div>
            <p class="northstar-destination__eyebrow">Long-term aspiration</p>
            <h3 class="northstar-destination__title">
              <span class="northstar-destination__title-top">CYBERSECURITY</span>
              <span class="northstar-destination__title-bottom">EXPERT</span>
            </h3>
            <p class="northstar-destination__desc">A long-term aspiration to understand, build, and protect digital systems.</p>
            <div class="northstar-destination__rule" aria-hidden="true"></div>
            <p class="northstar-destination__small meta">Direction, not a claim of current credentials.</p>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}
