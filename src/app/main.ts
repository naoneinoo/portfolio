import '../styles/main.css';

import { renderNavbar, initNavigation } from '../components/navigation/Navbar';
import { renderFooter } from '../sections/Footer/Footer';
import { renderHero } from '../sections/Hero/Hero';
import { renderAbout } from '../sections/About/About';
import { renderProjects } from '../sections/Projects/Projects';
import { renderSkills } from '../sections/Skills/Skills';
import { renderJourney } from '../sections/Journey/Journey';
import { renderContact } from '../sections/Contact/Contact';
import { renderHomePreview } from '../sections/Home/HomePreview';
import { renderNorthStar } from '../sections/NorthStar/NorthStar';
import { renderWorkbench } from '../sections/Workbench/Workbench';
import { initTerminal, initTerminalBoot } from '../sections/Workbench/terminal';
import { initReveal } from '../animations/reveal';
import { initTextSplit } from '../animations/textSplit';
import { initScrollProgress } from '../components/effects/ScrollProgress';
import { initBackToTop } from '../components/ui/BackToTop';
import { initHeroMotion } from '../animations/heroMotion';
import { initParallax } from '../animations/parallax';
import { initMagnetic } from '../animations/magnetic';
import { initCustomCursor } from '../components/effects/CustomCursor';
import { initAmbientParticles } from '../components/effects/AmbientParticles';
import { initCinematicIntro } from '../components/effects/CinematicIntro';
import { initTypewriter, stopTypewriter } from '../components/effects/Typewriter';
import { initPageTransitions } from '../animations/pageTransitions';
import { initLiquidMotion } from '../animations/liquidMotion';
import { initI18n, onLangChange, initLangToggle, t } from '../i18n';
import { initTheme } from '../theme';

function getPage(): string {
  return document.body.dataset.page || 'home';
}

function renderPage(page: string): string {
  switch (page) {
    case 'about': return renderAbout();
    case 'projects': return renderProjects();
    case 'skills': return renderSkills();
    case 'journey': return renderJourney();
    case 'workbench': return renderWorkbench();
    case 'contact': return renderContact();
    case 'home':
    default:
      return [renderHero(), renderNorthStar(), renderHomePreview()].join('\n');
  }
}

function mount(): void {
  const header = document.getElementById('site-header');
  const app = document.getElementById('app');
  const footer = document.getElementById('site-footer');
  const page = getPage();

  if (header) header.innerHTML = renderNavbar(page);
  if (app) {
    app.innerHTML = `<div class="page-shell page-shell--${page}" data-page-shell>${renderPage(page)}</div>`;
  }
  if (footer) footer.innerHTML = renderFooter(page);
}

function safe(name: string, fn: () => void): void {
  try { fn(); } catch (err) { console.error(`[init:${name}]`, err); }
}

function initAll(): void {
  safe('theme', initTheme);
  safe('langToggle', initLangToggle);
  safe('heroMotion', initHeroMotion);
  safe('navigation', initNavigation);
  safe('textSplit', initTextSplit);
  safe('liquidMotion', initLiquidMotion);
  safe('reveal', initReveal);
  safe('terminalBoot', initTerminalBoot);
  safe('terminal', initTerminal);
  safe('scrollProgress', initScrollProgress);
  safe('backToTop', initBackToTop);
  safe('parallax', initParallax);
  safe('magnetic', initMagnetic);
  safe('typewriter', initTypewriter);
}

function rerenderForLang(): void {
  const y = window.scrollY;
  stopTypewriter();
  mount();
  initAll();
  window.scrollTo({ top: y, behavior: 'auto' });
}

initI18n();
mount();
initAll();
safe('customCursor', initCustomCursor); // once
safe('ambientParticles', initAmbientParticles); // once
  safe('cinematicIntro', initCinematicIntro); // once
safe('pageTransitions', initPageTransitions); // once

onLangChange(() => {
  rerenderForLang();
});

function syncStaticText(): void {
  const tr = t();
  const page = getPage();
  const titles: Record<string, string> = {
    home: tr.meta.title,
    about: `${tr.nav.about} — Alvino Haviz Abqori`,
    projects: `${tr.nav.projects} — Alvino Haviz Abqori`,
    skills: `${tr.nav.skills} — Alvino Haviz Abqori`,
    journey: `${tr.nav.journey} — Alvino Haviz Abqori`,
    workbench: `${tr.nav.workbench} — Alvino Haviz Abqori`,
    contact: `${tr.nav.contact} — Alvino Haviz Abqori`,
  };
  document.title = titles[page] || tr.meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', tr.meta.description);
  const skip = document.querySelector('.skip-link');
  if (skip) skip.textContent = tr.skip;
}
// set initial meta for default lang
syncStaticText();
onLangChange(syncStaticText);
