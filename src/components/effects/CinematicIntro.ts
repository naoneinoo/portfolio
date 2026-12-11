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
    <div class="cinematic-intro__bg" aria-hidden="true">
      <div class="cinematic-intro__slash cinematic-intro__slash--a"></div>
      <div class="cinematic-intro__slash cinematic-intro__slash--b"></div>
      <div class="cinematic-intro__slash cinematic-intro__slash--c"></div>
      <div class="cinematic-intro__flash"></div>
      <div class="cinematic-intro__flash cinematic-intro__flash--red"></div>
      <div class="cinematic-intro__grid"></div>
      <div class="cinematic-intro__scan"></div>
      <div class="cinematic-intro__noise"></div>
    </div>
    <div class="cinematic-intro__inner">
      <p class="cinematic-intro__eyebrow">
        <span class="ci-word" style="--d:60ms">WELCOME</span>
        <span class="ci-word" style="--d:120ms">TO</span>
        <span class="ci-word" style="--d:180ms">MY</span>
        <span class="ci-word ci-word--hot" style="--d:260ms">PORTFOLIO</span>
      </p>
      <div class="cinematic-intro__impact">
        <p class="cinematic-intro__big" aria-label="Portfolio">
          <span class="cinematic-intro__big-line cinematic-intro__big-line--solid">PORT</span>
          <span class="cinematic-intro__big-line cinematic-intro__big-line--outline">FOLIO</span>
          <span class="cinematic-intro__big-line cinematic-intro__big-line--ghost" aria-hidden="true">PORTFOLIO</span>
        </p>
      </div>
      <div class="cinematic-intro__meta">
        <span class="cinematic-intro__rule"></span>
        <span class="cinematic-intro__monogram">AH</span>
        <span class="cinematic-intro__meta-text">ALVINO HAVIZ ABQORI / NAONEINOO</span>
      </div>
      <div class="cinematic-intro__ticker" aria-hidden="true">
        <span>CYBERSECURITY</span><span class="t-dot"></span><span>DEVELOPER</span><span class="t-dot"></span><span>INDONESIA</span><span class="t-dot"></span><span>2026</span>
      </div>
    </div>
    <button class="cinematic-intro__skip" type="button" aria-label="Skip intro">SKIP <span aria-hidden="true">↗</span></button>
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
    }, 1100);
  };

  overlay.querySelector('.cinematic-intro__skip')?.addEventListener('click', finish);
  window.setTimeout(finish, 3800);
}
