import { prefersReducedMotion } from '../lib/utils';

/**
 * Split text content into span-wrapped words or characters for stagger animations.
 * Idempotent: marks elements with data-split-done.
 * Does NOT change the visible text content.
 */
function splitWords(el: HTMLElement): void {
  if (el.dataset.splitDone === 'words') return;
  // Walk text nodes to preserve nested elements (<br>, spans, etc.)
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

  let wordIndex = 0;
  textNodes.forEach((node) => {
    const text = node.nodeValue || '';
    if (!text.trim()) return;
    const parts = text.split(/(\s+)/);
    const frag = document.createDocumentFragment();
    parts.forEach((part) => {
      if (part === '') return;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
        return;
      }
      const outer = document.createElement('span');
      outer.className = 'split-word';
      outer.style.setProperty('--word-index', String(wordIndex));
      const inner = document.createElement('span');
      inner.className = 'split-word-inner';
      inner.textContent = part;
      outer.appendChild(inner);
      frag.appendChild(outer);
      wordIndex++;
    });
    node.parentNode?.replaceChild(frag, node);
  });

  el.dataset.splitDone = 'words';
  el.style.setProperty('--word-total', String(wordIndex));
}

function splitChars(el: HTMLElement): void {
  if (el.dataset.splitDone === 'chars') return;
  // Walk text nodes to preserve nested tags (like <span class="about-heading-muted">)
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

  let charIndex = 0;
  textNodes.forEach((node) => {
    const text = node.nodeValue || '';
    if (text === '') return;
    const frag = document.createDocumentFragment();
    for (const ch of Array.from(text)) {
      if (ch === '\n' || ch === '\r' || ch === '\t') {
        frag.appendChild(document.createTextNode(ch));
        continue;
      }
      if (ch === ' ') {
        const space = document.createElement('span');
        space.className = 'split-char split-char--space';
        space.setAttribute('aria-hidden', 'true');
        space.textContent = '\u00A0';
        frag.appendChild(space);
        continue;
      }
      const span = document.createElement('span');
      span.className = 'split-char';
      span.style.setProperty('--char-index', String(charIndex));
      span.textContent = ch;
      frag.appendChild(span);
      charIndex++;
    }
    node.parentNode?.replaceChild(frag, node);
  });

  // For accessibility: keep original text as aria-label on the element
  if (!el.getAttribute('aria-label')) {
    const label = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (label) el.setAttribute('aria-label', label);
  }
  el.dataset.splitDone = 'chars';
  el.style.setProperty('--char-total', String(charIndex));
}

export function initTextSplit(): void {
  const words = Array.from(document.querySelectorAll<HTMLElement>('[data-split="words"]'));
  const chars = Array.from(document.querySelectorAll<HTMLElement>('[data-split="chars"]'));

  // Even with reduced motion we split? No need; but aria-label/structure would change.
  // Better skip splitting when reduced motion to keep DOM simple and accessible.
  if (prefersReducedMotion()) return;

  words.forEach(splitWords);
  chars.forEach(splitChars);
}
