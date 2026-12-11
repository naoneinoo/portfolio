import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { skillGroups } from '../../data/skills';
import { journey } from '../../data/journey';
import { githubProfile } from '../../data/socialLinks';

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

const helpText = (): string => multi([
  { text: 'Available commands:', kind: 'accent' },
  { text: '  about      Short introduction', kind: 'plain' },
  { text: '  whoami     Profile identity', kind: 'plain' },
  { text: '  projects   List projects', kind: 'plain' },
  { text: '  skills     Skills & learning', kind: 'plain' },
  { text: '  journey    Learning path', kind: 'plain' },
  { text: '  contact    Contact information', kind: 'plain' },
  { text: '  github     Open GitHub profile', kind: 'plain' },
  { text: '  neofetch   Portfolio system summary', kind: 'plain' },
  { text: '  date       Current date/time', kind: 'plain' },
  { text: '  version    Terminal version', kind: 'plain' },
  { text: '  clear      Clear the screen', kind: 'plain' },
  { text: '  help       Show this message', kind: 'plain' },
]);

const aboutText = (): string => multi([
  { text: `${profile.name} (${profile.handle})`, kind: 'accent' },
  { text: profile.role, kind: 'plain' },
  { text: profile.tagline, kind: 'dim' },
]);

const whoamiText = (): string => multi([
  { text: `${profile.handle}`, kind: 'accent' },
  { text: `${profile.name} — ${profile.location}`, kind: 'plain' },
  { text: 'student developer / cybersecurity learner', kind: 'dim' },
]);

const projectsText = (): string => multi([
  { text: 'Projects:', kind: 'accent' },
  ...projects.map((p) => ({ text: `  - ${p.title}  [${p.category}]`, kind: 'plain' as const })),
  { text: '  Tip: open #projects for details and links.', kind: 'dim' },
]);

const skillsText = (): string => multi(
  skillGroups.flatMap((g) => [
    { text: g.label + ':', kind: 'accent' as const },
    ...g.items.map((item) => ({ text: `  - ${item}`, kind: 'plain' as const })),
  ])
);

const journeyText = (): string => multi([
  { text: 'Learning journey:', kind: 'accent' },
  ...journey.map((j) => ({ text: `  [${j.period}] ${j.title}`, kind: 'plain' as const })),
]);

const contactText = (): string => {
  const lines: Line[] = [
    { text: 'Contact:', kind: 'accent' },
    { text: `  GitHub: ${githubProfile}`, kind: 'plain' },
  ];
  if (profile.email) lines.push({ text: `  Email:  ${profile.email}`, kind: 'plain' });
  else lines.push({ text: '  Email:  (not public yet)', kind: 'dim' });
  lines.push({ text: '  See #contact section for links.', kind: 'dim' });
  return multi(lines);
};

const neofetchText = (): string => {
  const art = [
    '  ____  ____  ',
    ' |  _ \\/ ___| ',
    ' | | | \\___ \\ ',
    ' | |_| |___) |',
    ' |____/|____/ ',
  ];
  const info = [
    `user:    ${profile.handle}`,
    `name:    ${profile.name}`,
    `role:    ${profile.role}`,
    `focus:   linux, web, security`,
    `stack:   python, html/css/js, bash`,
    `lab:     termux / arch / kali`,
    `shell:   portfolio-sh (simulated)`,
    `status:  learning in public`,
  ];
  const out: Line[] = [{ text: 'neofetch --portfolio (fictional summary)', kind: 'dim' }];
  const max = Math.max(art.length, info.length);
  for (let i = 0; i < max; i++) {
    const left = (art[i] || '').padEnd(16, ' ');
    const right = info[i] || '';
    out.push({ text: left + '  ' + right, kind: i < art.length ? 'accent' : 'plain' });
  }
  return multi(out);
};

const COMMANDS: Record<string, () => string> = {
  help: helpText,
  about: aboutText,
  whoami: whoamiText,
  projects: projectsText,
  skills: skillsText,
  journey: journeyText,
  contact: contactText,
  github: () => {
    // Safe: just show the link; actual opening is a user click on the real link in page.
    return multi([
      { text: `GitHub: ${githubProfile}`, kind: 'accent' },
      { text: 'Open it from the navigation or contact section.', kind: 'dim' },
    ]);
  },
  neofetch: neofetchText,
  date: () => multi([{ text: new Date().toString(), kind: 'plain' }]),
  version: () => multi([{ text: 'portfolio-terminal v1.0.0 (simulated, safe)', kind: 'plain' }]),
};

export function initTerminal(): void {
  const input = document.getElementById('terminalInput') as HTMLInputElement | null;
  const output = document.getElementById('terminalOutput');
  const body = document.getElementById('terminalBody');
  if (!input || !output || !body) return;

  const history: string[] = [];
  let historyIndex = -1;

  const append = (html: string) => {
    output.insertAdjacentHTML('beforeend', html);
    body.scrollTop = body.scrollHeight;
  };

  const appendPrompt = (cmd: string) => {
    append(`<div class="term-line term-line--cmd"><span class="term-prompt-user">daniel</span><span class="term-prompt-at">@</span><span class="term-prompt-host">portfolio</span><span class="term-prompt-colon">:</span><span class="term-prompt-path">~</span><span class="term-prompt-sign">$</span> <span class="term-cmd">${esc(cmd)}</span></div>`);
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    history.push(cmd);
    historyIndex = history.length;
    appendPrompt(cmd);

    const key = cmd.toLowerCase();
    if (key === 'clear') {
      output.innerHTML = '';
      return;
    }

    const handler = COMMANDS[key];
    if (handler) {
      append(handler());
      append('<div class="term-line term-line--spacer"></div>');
      return;
    }

    // Helpful suggestion for near-misses
    const names = Object.keys(COMMANDS).concat(['clear', 'help']);
    const hint = names.find((n) => n.startsWith(key.slice(0, 2))) || 'help';
    append(multi([
      { text: `command not found: ${cmd}`, kind: 'error' },
      { text: `Try "${hint}" or type "help".`, kind: 'dim' },
    ]));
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

  // Focus input when clicking terminal body (but not when selecting text)
  body.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input')) return;
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) return;
    input.focus();
  });
}
