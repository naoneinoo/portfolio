import { prefersReducedMotion } from '../../lib/utils';

export function initCinematicIntro(): void {
  if (document.body.dataset.page !== 'home') return;
  if (sessionStorage.getItem('introSeen') === '1') return;
  if (prefersReducedMotion()) { sessionStorage.setItem('introSeen','1'); return; }

  const overlay = document.createElement('div');
  overlay.className = 'cinematic-intro';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Site introduction');
  overlay.innerHTML = `
    <div class="intro-loader" data-intro-loader>
      <div class="intro-corner intro-corner--tl" aria-hidden="true"></div>
      <div class="intro-corner intro-corner--br" aria-hidden="true"></div>
      <div class="intro-scanline" aria-hidden="true"></div>
      <div class="intro-loader__top">
        <span>DIGITAL INITIALIZATION</span>
        <span class="intro-loader__top-right">SYSTEM READY</span>
      </div>
      <div class="intro-loader__center">
        <p class="intro-loader__label">DIGITAL INITIALIZATION</p>
        <div class="intro-loader__brand">
          <span class="intro-loader__mono">AH</span>
          <span class="intro-loader__slash" aria-hidden="true">/</span>
          <span class="intro-loader__identity">DIGITAL IDENTITY</span>
        </div>
        <p class="intro-loader__name">Alvino Haviz Abqori</p>
        <p class="intro-loader__sub">Portfolio 2026</p>
        <div class="intro-loader__progress">
          <div class="intro-loader__progress-row">
            <span class="intro-loader__percent" id="introPercent">00%</span>
            <span class="intro-loader__mono-small" aria-hidden="true">AH</span>
          </div>
          <div class="intro-loader__bar" aria-hidden="true"><span class="intro-loader__bar-fill" id="introBar"></span></div>
          <div class="intro-loader__meta">
            <span><span id="introStatus">LOADING</span> <span class="intro-loader__slash" aria-hidden="true">/</span> <span id="introCount">00/06</span></span>
          </div>
          <div class="intro-loader__bar sr-only" role="progressbar" aria-label="Loading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="introAria"></div>
        </div>
      </div>
      <div class="intro-loader__bottom">
        <span>ALVINO HAVIZ ABQORI</span>
        <span>PORTFOLIO 2026</span>
      </div>
    </div>
    <div class="intro-welcome" data-intro-welcome aria-hidden="true">
      <div class="intro-welcome__inner">
        <p class="intro-welcome__kicker">PERSONAL PORTFOLIO · 2026</p>
        <h1 class="intro-welcome__title">
          <span class="intro-welcome__line"><span class="intro-welcome__line-inner">WELCOME</span></span>
          <span class="intro-welcome__line"><span class="intro-welcome__line-inner">TO MY</span></span>
          <span class="intro-welcome__line"><span class="intro-welcome__line-inner intro-welcome__line-inner--outline">PORTFOLIO.</span></span>
        </h1>
        <p class="intro-welcome__name">ALVINO HAVIZ ABQORI</p>
        <p class="intro-welcome__meta">CYBERSECURITY · DEVELOPMENT · DIGITAL IDENTITY</p>
      </div>
    </div>
    <button class="cinematic-intro__skip" type="button" aria-label="Skip intro">Skip intro</button>
  `;
  document.body.appendChild(overlay);
  document.documentElement.classList.add('intro-active');

  const percentEl = overlay.querySelector('#introPercent') as HTMLElement;
  const bar = overlay.querySelector('#introBar') as HTMLElement;
  const countEl = overlay.querySelector('#introCount') as HTMLElement;
  const statusEl = overlay.querySelector('#introStatus') as HTMLElement;
  const aria = overlay.querySelector('#introAria') as HTMLElement;
  const loader = overlay.querySelector('[data-intro-loader]') as HTMLElement;
  const welcome = overlay.querySelector('[data-intro-welcome]') as HTMLElement;

  let p = 0;
  let done = false;
  const steps = 6;
  const tick = () => {
    if (done) return;
    p = Math.min(100, p + Math.max(1, Math.round((100 - p) * 0.18)));
    if (p > 96) p = 100;
    percentEl.textContent = String(p).padStart(2,'0') + '%';
    bar.style.transform = `scaleX(${p/100})`;
    const step = Math.min(steps, Math.ceil((p/100)*steps));
    countEl.textContent = `0${step}/0${steps}`;
    aria.setAttribute('aria-valuenow', String(p));
    if (p >= 100) {
      statusEl.textContent = 'READY';
      window.setTimeout(showWelcome, 350);
      return;
    }
    window.setTimeout(tick, 90);
  };

  const showWelcome = () => {
    loader.classList.add('is-hidden');
    welcome.classList.add('is-visible');
    welcome.setAttribute('aria-hidden','false');
    window.setTimeout(finish, 1800);
  };

  const finish = () => {
    if (overlay.classList.contains('is-leaving')) return;
    done = true;
    overlay.classList.add('is-leaving');
    sessionStorage.setItem('introSeen', '1');
    window.setTimeout(() => {
      overlay.remove();
      document.documentElement.classList.remove('intro-active');
    }, 900);
  };

  overlay.querySelector('.cinematic-intro__skip')?.addEventListener('click', finish);
  window.setTimeout(tick, 250);
}
