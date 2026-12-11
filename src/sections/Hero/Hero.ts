import { profile } from '../../data/profile';
import { githubProfile } from '../../data/socialLinks';
import { t } from '../../i18n';

export function renderHero(): string {
  const tr = t();
  const year = new Date().getFullYear();
  return `
  <section class="hero" id="top" aria-label="${tr.nav.homeAria}">
    <div class="hero-ambient" aria-hidden="true">
      <span class="hero-ambient-line hero-ambient-line--v"></span>
      <span class="hero-ambient-line hero-ambient-line--h"></span>
      <span class="hero-ambient-orb"></span>
    </div>
    <div class="hero-inner container">
      <div class="hero-top meta" data-hero-reveal style="--hero-delay:900ms">
        <span class="hero-top-left">
          <span class="label-line">${tr.hero.label} / ${year}</span>
        </span>
        <span class="hero-top-right">${tr.hero.role}</span>
      </div>

      <div class="hero-main">
        <p class="hero-kicker label" data-hero-reveal style="--hero-delay:350ms">
          <span class="hero-kicker-rule" aria-hidden="true"></span>
          ${profile.handle} — ${profile.location}
        </p>

        <h1 class="hero-title display" aria-label="Alvino Haviz Abqori">
          <span class="hero-line-reveal">
            <span class="hero-line-reveal-inner" style="--line-delay:120ms">
              <span class="hero-title-line" data-parallax="0.06">Alvino Haviz</span>
            </span>
          </span>
          <span class="hero-line-reveal">
            <span class="hero-line-reveal-inner" style="--line-delay:240ms">
              <span class="hero-title-line hero-title-line--indent text-outline" data-parallax="0.1">Abqori<span class="hero-title-dot">.</span></span>
            </span>
          </span>
        </h1>

        <div class="hero-bottom">
          <div class="hero-intro" data-hero-reveal style="--hero-delay:650ms">
            <p class="hero-tagline">${tr.hero.tagline}</p>
            <p class="hero-typing" aria-label="${tr.hero.role}">
              <span class="hero-typing-prefix" aria-hidden="true">&gt; </span>
              <span class="typewriter" id="heroTypewriter" data-typewriter></span>
              <span class="typewriter-cursor" aria-hidden="true"></span>
            </p>
            <p class="hero-lead">${tr.hero.intro}</p>
            <div class="hero-actions">
              <a class="btn" href="./projects.html" data-magnetic>
                <span>${tr.hero.ctaProjects}</span>
                <span class="btn-arrow" aria-hidden="true">&rarr;</span>
              </a>
              <a class="btn btn-ghost" href="${githubProfile}" target="_blank" rel="noopener noreferrer" data-magnetic>
                <span>${tr.hero.ctaGithub}</span>
                <span class="btn-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </div>

          <div class="hero-aside" data-hero-reveal style="--hero-delay:800ms">
            <div class="hero-aside-block">
              <p class="label">${tr.hero.focusLabel}</p>
              <ul class="hero-focus-list">
                ${tr.hero.focus.map((item) => `<li>${item}</li>`).join('')}
              </ul>
            </div>
            <div class="hero-aside-block">
              <p class="label">${tr.hero.statusLabel}</p>
              <p class="hero-status"><span class="hero-status-dot" aria-hidden="true"></span>${tr.hero.status}</p>
            </div>
            <div class="hero-aside-block">
              <p class="label">Alias</p>
              <p class="hero-status">${profile.alias}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-foot meta" data-hero-reveal style="--hero-delay:1050ms">
        <span>${tr.hero.scroll}</span>
        <span class="hero-foot-line" aria-hidden="true"></span>
        <span>${tr.hero.label}</span>
      </div>
    </div>
  </section>`;
}
