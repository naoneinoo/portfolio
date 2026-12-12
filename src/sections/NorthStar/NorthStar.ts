import { profile } from '../../data/profile';
import { getLang } from '../../i18n';

export function renderNorthStar(): string {
  const lang = getLang();
  const copy = lang === 'id'
    ? {
        label: 'Manifesto Pribadi / 01',
        motto: 'Moto Saya',
        destination: 'Tujuan Utama Saya',
        eyebrow: 'Aspirasi jangka panjang',
        desc: 'Aspirasi jangka panjang untuk memahami, membangun, dan melindungi sistem digital.',
        small: 'Arah, bukan klaim kredensial saat ini.',
      }
    : {
        label: 'Personal Manifesto / 01',
        motto: 'My Motto',
        destination: 'My Ultimate Destination',
        eyebrow: 'Long-term aspiration',
        desc: 'A long-term aspiration to understand, build, and protect digital systems.',
        small: 'Direction, not a claim of current credentials.',
      };

  return `
  <section class="section northstar" id="north-star" aria-labelledby="northstar-heading">
    <div class="container">
      <div class="northstar-head" data-reveal>
        <p class="label label-line">${copy.label}</p>
        <h2 class="h2 northstar-title" id="northstar-heading">
          <span class="northstar-title-solid">The North</span>
          <span class="northstar-title-outline">Star</span>
        </h2>
      </div>

      <div class="northstar-grid">
        <div class="northstar-motto" data-reveal="mask">
          <p class="meta northstar-card-label">${copy.motto}</p>
          <blockquote class="northstar-motto-text">
            <span class="northstar-motto-line northstar-motto-line--serif">Stay curious.</span>
            <span class="northstar-motto-line northstar-motto-line--solid">Build with <em>purpose.</em></span>
            <span class="northstar-motto-line northstar-motto-line--outline">Protect what matters.</span>
          </blockquote>
          <p class="northstar-motto-note meta">${profile.mottoNote}</p>
        </div>

        <div class="northstar-destination" data-reveal="scale">
          <div class="northstar-destination__inner">
            <p class="meta northstar-card-label">${copy.destination}</p>
            <div class="northstar-orbit" aria-hidden="true">
              <span class="northstar-orbit__ring northstar-orbit__ring--a"></span>
              <span class="northstar-orbit__ring northstar-orbit__ring--b"></span>
              <span class="northstar-orbit__star"></span>
              <span class="northstar-orbit__line"></span>
            </div>
            <p class="northstar-destination__eyebrow">${copy.eyebrow}</p>
            <h3 class="northstar-destination__title">
              <span class="northstar-destination__title-top"><em>Cyber Security</em></span>
              <span class="northstar-destination__title-bottom"><em>Expert</em></span>
            </h3>
            <p class="northstar-destination__desc">${copy.desc}</p>
            <div class="northstar-destination__rule" aria-hidden="true"></div>
            <p class="northstar-destination__small meta">${copy.small}</p>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}
