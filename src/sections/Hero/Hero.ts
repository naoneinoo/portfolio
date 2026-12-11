import { profile } from '../../data/profile';
import { githubProfile } from '../../data/socialLinks';

export function renderHero(): string {
  const year = new Date().getFullYear();
  return `
  <section class="hero" id="top" aria-label="Introduction">
    <div class="hero-ambient" aria-hidden="true">
      <span class="hero-ambient-line hero-ambient-line--v"></span>
      <span class="hero-ambient-line hero-ambient-line--h"></span>
      <span class="hero-ambient-orb"></span>
    </div>
    <div class="hero-inner container">
      <div class="hero-top meta" data-hero-reveal style="--hero-delay:900ms">
        <span class="hero-top-left">
          <span class="label-line">Portfolio / ${year}</span>
        </span>
        <span class="hero-top-right">${profile.role}</span>
      </div>

      <div class="hero-main">
        <p class="hero-kicker label" data-hero-reveal style="--hero-delay:350ms">
          <span class="hero-kicker-rule" aria-hidden="true"></span>
          ${profile.handle} — ${profile.location}
        </p>

        <h1 class="hero-title display" aria-label="Daniel Stanley">
          <span class="hero-line-reveal">
            <span class="hero-line-reveal-inner" style="--line-delay:120ms">
              <span class="hero-title-line" data-parallax="0.06">Daniel</span>
            </span>
          </span>
          <span class="hero-line-reveal">
            <span class="hero-line-reveal-inner" style="--line-delay:240ms">
              <span class="hero-title-line hero-title-line--indent" data-parallax="0.1">Stanley<span class="hero-title-dot">.</span></span>
            </span>
          </span>
        </h1>

        <div class="hero-bottom">
          <div class="hero-intro" data-hero-reveal style="--hero-delay:650ms">
            <p class="hero-tagline">${profile.tagline}</p>
            <p class="hero-lead">${profile.intro[0]}</p>
            <div class="hero-actions">
              <a class="btn" href="#projects" data-magnetic>
                <span>View projects</span>
                <span class="btn-arrow" aria-hidden="true">&rarr;</span>
              </a>
              <a class="btn btn-ghost" href="${githubProfile}" target="_blank" rel="noopener noreferrer" data-magnetic>
                <span>GitHub</span>
                <span class="btn-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </div>

          <div class="hero-aside" data-hero-reveal style="--hero-delay:800ms">
            <div class="hero-aside-block">
              <p class="label">Current focus</p>
              <ul class="hero-focus-list">
                ${profile.currentFocus.map((item) => `<li>${item}</li>`).join('')}
              </ul>
            </div>
            <div class="hero-aside-block">
              <p class="label">Status</p>
              <p class="hero-status"><span class="hero-status-dot" aria-hidden="true"></span>${profile.status}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-foot meta" data-hero-reveal style="--hero-delay:1050ms">
        <span>Scroll</span>
        <span class="hero-foot-line" aria-hidden="true"></span>
        <span>01 / 06</span>
      </div>
    </div>
  </section>`;
}
