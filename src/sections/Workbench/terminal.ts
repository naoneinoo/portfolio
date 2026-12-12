import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { skillGroups } from '../../data/skills';
import { githubProfile, contactEmail } from '../../data/socialLinks';
import { t } from '../../i18n';

type Line = { text: string; kind?: 'cmd' | 'dim' | 'accent' | 'error' | 'plain' };

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const line = (text: string, kind: Line['kind'] = 'plain'): string => {
  const cls = kind === 'cmd' ? 'term-cmd'
    : kind === 'dim' ? 'term-dim'
    : kind === 'accent' ? 'term-accent'
    : kind === 'error' ? 'term-error'
    : 'term-plain';
  return `<div class="term-line"><span class="${cls}">${esc(text)}</span></div>`;
};
const multi = (lines: Line[]): string => lines.map((l) => line(l.text, l.kind)).join('');

const COMMANDS: Record<string, () => string> = {
  help: () => {
    const tr = t();
    return multi([
      { text: tr.workbench.helpTitle, kind: 'accent' },
      { text: `  whoami     ${tr.workbench.help.whoami}`, kind: 'plain' },
      { text: `  alias      ${tr.workbench.help.alias}`, kind: 'plain' },
      { text: `  about      ${tr.workbench.help.about}`, kind: 'plain' },
      { text: `  career     ${tr.workbench.help.career}`, kind: 'plain' },
      { text: `  skills     ${tr.workbench.help.skills}`, kind: 'plain' },
      { text: `  projects   ${tr.workbench.help.projects}`, kind: 'plain' },
      { text: `  journey    ${tr.workbench.help.journey}`, kind: 'plain' },
      { text: `  interests  ${tr.workbench.help.interests}`, kind: 'plain' },
      { text: `  github     ${tr.workbench.help.github}`, kind: 'plain' },
      { text: `  contact    ${tr.workbench.help.contact}`, kind: 'plain' },
      { text: `  clear      ${tr.workbench.help.clear}`, kind: 'plain' },
      { text: `  help       ${tr.workbench.help.help}`, kind: 'plain' },
    ]);
  },
  whoami: () => {
    const tr = t();
    return multi([
      { text: profile.name, kind: 'accent' },
      { text: `@${profile.handle} · ${profile.location}`, kind: 'plain' },
      { text: tr.hero.role, kind: 'dim' },
    ]);
  },
  alias: () => multi([
    { text: `alias: ${profile.alias}`, kind: 'accent' },
    { text: 'Daniel Stanley is a pseudonym / digital alias.', kind: 'dim' },
    { text: 'Primary identity: Alvino Haviz Abqori', kind: 'dim' },
  ]),
  about: () => {
    const tr = t();
    return multi([
      { text: profile.name, kind: 'accent' },
      { text: tr.hero.intro, kind: 'plain' },
    ]);
  },
  career: () => multi([
    { text: 'Career direction: Aspiring Cybersecurity Specialist', kind: 'accent' },
    { text: 'Focus: Cybersecurity, Offensive Security, Red Team Ops,', kind: 'plain' },
    { text: '       Penetration Testing, AppSec, Network Security, Linux', kind: 'plain' },
    { text: 'Status: learning & building (no fake certs/claims).', kind: 'dim' },
  ]),
  skills: () => {
    const tr = t();
    return multi(tr.skills.groups.flatMap((g: any) => [
      { text: g.label + ':', kind: 'accent' as const },
      ...g.items.map((item: string) => ({ text: `  - ${item}`, kind: 'plain' as const })),
    ]));
  },
  projects: () => {
    const tr = t();
    return multi([
      { text: `${tr.nav.projects}:`, kind: 'accent' },
      ...projects.map((p) => ({ text: `  - ${p.title}`, kind: 'plain' as const })),
      { text: '  Tip: open /projects page for details.', kind: 'dim' },
    ]);
  },
  journey: () => {
    const tr = t();
    const education = tr.journey.education;
    const learning = tr.journey.learning;
    return multi([
      { text: `${tr.nav.journey}:`, kind: 'accent' },
      { text: `  ${tr.journey.educationLabel || 'Education'}:`, kind: 'dim' },
      ...education.map((j: any) => ({ text: `    [${j.period}] ${j.title}`, kind: 'plain' as const })),
      { text: `  ${tr.journey.learningLabel || 'Learning'}:`, kind: 'dim' },
      ...learning.map((j: any) => ({ text: `    [${j.period}] ${j.title}`, kind: 'plain' as const })),
    ]);
  },
  interests: () => multi([
    { text: 'Technical interests:', kind: 'accent' },
    { text: '  - Cybersecurity & system security', kind: 'plain' },
    { text: '  - Offensive security / red team (legal labs)', kind: 'plain' },
    { text: '  - Linux & networking', kind: 'plain' },
    { text: '  - Web & software development', kind: 'plain' },
    { text: '  - Building small tools and notes', kind: 'plain' },
  ]),
  contact: () => {
    const tr = t();
    return multi([
      { text: `${tr.nav.contact}:`, kind: 'accent' },
      { text: `  GitHub: ${githubProfile}`, kind: 'plain' },
      { text: `  Email:  ${contactEmail}`, kind: 'plain' },
      { text: `  ${tr.workbench.contactSee}`, kind: 'dim' },
    ]);
  },
  github: () => {
    const tr = t();
    return multi([
      { text: `GitHub: ${githubProfile}`, kind: 'accent' },
      { text: tr.workbench.githubText, kind: 'dim' },
    ]);
  },
  clear: () => '__CLEAR__',
};

function typeText(el: HTMLElement, text: string, speed: number): Promise<void> {
  return new Promise((resolve) => {
    let i = 0;
    el.textContent = '';
    const tick = () => {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i < text.length) {
        window.setTimeout(tick, speed);
      } else {
        resolve();
      }
    };
    tick();
  });
}

export function initTerminalBoot(): void {
  const frame = document.querySelector<HTMLElement>('.terminal-frame[data-terminal-animate]');
  if (!frame) return;
  if ((frame as any).__bootBound) return;
  (frame as any).__bootBound = true;

  const target = frame.querySelector<HTMLElement>('[data-term-type]');
  const delayed = frame.querySelector<HTMLElement>('[data-term-reveal]');
  if (!target) return;

  const fullText = target.textContent || '';
  const speed = Math.max(18, parseInt(target.dataset.termSpeed || '28', 10) || 28);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Prepare: hide delayed line until typing completes
  if (delayed) {
    delayed.style.opacity = '0';
    delayed.style.transform = 'translateX(-6px)';
    delayed.style.transition = 'opacity 350ms cubic-bezier(0.22,1,0.36,1), transform 350ms cubic-bezier(0.22,1,0.36,1)';
  }

  if (reduced) {
    target.textContent = fullText;
    if (delayed) { delayed.style.opacity = '1'; delayed.style.transform = 'none'; }
    return;
  }

  target.textContent = '';
  let started = false;

  const run = async () => {
    if (started) return;
    started = true;
    // small delay so frame reveal settles
    await new Promise((r) => window.setTimeout(r, 300));
    await typeText(target, fullText, speed);
    if (delayed) {
      delayed.style.opacity = '1';
      delayed.style.transform = 'translateX(0)';
    }
  };

  // Trigger when frame becomes visible (reveal adds .is-visible)
  if (frame.classList.contains('is-visible')) {
    void run();
    return;
  }

  const obs = new MutationObserver(() => {
    if (frame.classList.contains('is-visible')) {
      obs.disconnect();
      void run();
    }
  });
  obs.observe(frame, { attributes: true, attributeFilter: ['class'] });

  // Fallback: if already in view but reveal hasn't toggled yet
  window.setTimeout(() => {
    if (!started && frame.classList.contains('is-visible')) { obs.disconnect(); void run(); }
  }, 1200);
}

export function initTerminal(): void {
  const input = document.getElementById('terminalInput') as HTMLInputElement | null;
  const output = document.getElementById('terminalOutput');
  const body = document.getElementById('terminalBody');
  if (!input || !output || !body) return;
  if ((input as any).__boundTerminal) return;
  (input as any).__boundTerminal = true;

  const history: string[] = [];
  let historyIndex = -1;

  const append = (html: string) => {
    output.insertAdjacentHTML('beforeend', html);
    body.scrollTop = body.scrollHeight;
  };
  const appendPrompt = (cmd: string) => {
    append(`<div class="term-line term-line--cmd"><span class="term-prompt-user">alvino</span><span class="term-prompt-at">@</span><span class="term-prompt-host">portfolio</span><span class="term-prompt-colon">:</span><span class="term-prompt-path">~</span><span class="term-prompt-sign">$</span> <span class="term-cmd">${esc(cmd)}</span></div>`);
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    history.push(cmd);
    historyIndex = history.length;
    appendPrompt(cmd);
    const key = cmd.toLowerCase();
    const handler = COMMANDS[key];
    if (!handler) {
      const tr = t();
      const names = Object.keys(COMMANDS);
      const hint = names.find((n) => n.startsWith(key.slice(0, 2))) || 'help';
      append(multi([
        { text: `${tr.workbench.notFound} ${cmd}`, kind: 'error' },
        { text: tr.workbench.tryHelp.replace('{hint}', hint), kind: 'dim' },
      ]));
      append('<div class="term-line term-line--spacer"></div>');
      return;
    }
    const result = handler();
    if (result === '__CLEAR__') { output.innerHTML = ''; return; }
    append(result);
    append('<div class="term-line term-line--spacer"></div>');
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = input.value;
      input.value = '';
      run(value);
      return;
    }
    if (e.key === 'ArrowUp') {
      if (history.length === 0) return;
      e.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] ?? '';
      return;
    }
    if (e.key === 'ArrowDown') {
      if (history.length === 0) return;
      e.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] ?? '';
    }
  });

  body.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input')) return;
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) return;
    input.focus();
  });
}
