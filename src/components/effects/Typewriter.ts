import { getLang } from '../../i18n';
import { prefersReducedMotion } from '../../lib/utils';

const PHRASES = {
  en: [
    'Student Developer',
    'Web Development Learner',
    'Cybersecurity Enthusiast',
    'Linux & Terminal Explorer',
    'Always Learning, Always Building',
  ],
  id: [
    'Pelajar Developer',
    'Pembelajar Web Development',
    'Penggemar Cybersecurity',
    'Penjelajah Linux & Terminal',
    'Selalu Belajar, Selalu Membangun',
  ],
};

let timer: number | null = null;
let active = false;

function clearTimer() {
  if (timer !== null) { window.clearTimeout(timer); timer = null; }
}

export function stopTypewriter(): void {
  active = false;
  clearTimer();
}

export function initTypewriter(): void {
  stopTypewriter();
  const el = document.getElementById('heroTypewriter') as HTMLElement | null;
  if (!el) return;

  const lang = getLang();
  const phrases = PHRASES[lang] || PHRASES.id;
  const reduced = prefersReducedMotion();

  // Reserve width to reduce layout shift
  const longest = phrases.reduce((a, b) => (a.length > b.length ? a : b), '');
  el.style.minWidth = '0';
  el.dataset.longest = longest;

  if (reduced) {
    el.textContent = phrases[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  active = true;

  const tick = () => {
    if (!active || !document.getElementById('heroTypewriter')) return;
    const current = phrases[phraseIndex];

    if (!deleting) {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        deleting = true;
        timer = window.setTimeout(tick, 1500);
        return;
      }
      timer = window.setTimeout(tick, 72 + Math.random() * 28);
      return;
    }

    // deleting
    charIndex--;
    el.textContent = current.slice(0, Math.max(0, charIndex));
    if (charIndex <= 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      timer = window.setTimeout(tick, 380);
      return;
    }
    timer = window.setTimeout(tick, 42);
  };

  // Start
  el.textContent = '';
  timer = window.setTimeout(tick, 500);
}
