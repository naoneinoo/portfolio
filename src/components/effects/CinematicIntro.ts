import { prefersReducedMotion } from '../../lib/utils';

export function initCinematicIntro(): void {
  if (document.body.dataset.page !== 'home') return;
  if (sessionStorage.getItem('introSeen') === '1') return;
  if (prefersReducedMotion()) { sessionStorage.setItem('introSeen','1'); return; }

  const overlay = document.createElement('div');
  overlay.className = 'cinematic-intro';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Intro');
  overlay.innerHTML = `
    <div class="cinematic-intro__bg">
      <div class="cinematic-intro__panel cinematic-intro__panel--a"></div>
      <div class="cinematic-intro__panel cinematic-intro__panel--b"></div>
    </div>
    <div class="cinematic-intro__inner">
      <p class="cinematic-intro__eyebrow">
        <span class="ci-word" style="--d:0ms">WELCOME</span>
        <span class="ci-word" style="--d:120ms">TO</span>
        <span class="ci-word" style="--d:220ms">MY</span>
        <span class="ci-word" style="--d:340ms">PORTFOLIO</span>
      </p>
      <div class="cinematic-intro__mark" aria-hidden="true">
        <span class="cinematic-intro__mark-line cinematic-intro__mark-line--l"></span>
        <span class="cinematic-intro__monogram">AH</span>
        <span class="cinematic-intro__mark-line cinematic-intro__mark-line--r"></span>
      </div>
      <p class="cinematic-intro__name">
        <span class="cinematic-intro__name-main">ALVINO HAVIZ</span>
        <span class="cinematic-intro__name-sub">ABQORI</span>
      </p>
      <p class="cinematic-intro__role">Aspiring Cybersecurity Specialist</p>
    </div>
    <button class="cinematic-intro__skip" type="button" aria-label="Skip intro">Skip intro</button>
  `;
  document.body.appendChild(overlay);
  document.documentElement.classList.add('intro-active');

  const finish = () => {
    if (overlay.classList.contains('is-leaving')) return;
    overlay.classList.add('is-leaving');
    sessionStorage.setItem('introSeen', '1');
    window.setTimeout(() => {
      overlay.remove();
      document.documentElement.classList.remove('intro-active');
    }, 900);
  };

  overlay.querySelector('.cinematic-intro__skip')?.addEventListener('click', finish);
  window.setTimeout(finish, 3200);
}
