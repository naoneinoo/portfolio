import { en } from './translations/en';
import { id } from './translations/id';

export type Lang = 'id' | 'en';
export type Translations = typeof en;

const KEY = 'portfolio-lang';
const dict: Record<Lang, Translations> = { en: en as unknown as Translations, id: id as unknown as Translations };

let current: Lang = 'id';
const listeners: Array<(lang: Lang) => void> = [];

export function getLang(): Lang { return current; }

export function t(): Translations { return dict[current]; }

export function getStoredLang(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'en' || v === 'id') return v;
  } catch {}
  return 'id'; // default Indonesian
}

export function initI18n(): void {
  current = getStoredLang();
  document.documentElement.lang = current;
}

export function setLang(lang: Lang): void {
  current = lang;
  try { localStorage.setItem(KEY, lang); } catch {}
  document.documentElement.lang = lang;
  syncLangToggle(lang);
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(fn: (lang: Lang) => void): void { listeners.push(fn); }

export function toggleLang(): void {
  setLang(current === 'id' ? 'en' : 'id');
}

export function syncLangToggle(lang?: Lang): void {
  const l = lang || current;
  const btn = document.getElementById('langToggle');
  if (!btn) return;
  const next = l === 'id' ? 'en' : 'id';
  btn.setAttribute('aria-label', l === 'id' ? 'Ganti bahasa / Change language' : 'Change language / Ganti bahasa');
  const label = btn.querySelector('.lang-toggle-label');
  if (label) label.textContent = l.toUpperCase();
  btn.setAttribute('title', next === 'en' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia');
}

export function initLangToggle(): void {
  syncLangToggle(current);
  const btn = document.getElementById('langToggle') as any;
  if (btn && !btn.__boundLang) {
    btn.__boundLang = true;
    btn.addEventListener('click', toggleLang);
  }
}
