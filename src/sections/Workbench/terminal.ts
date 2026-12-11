import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { skillGroups } from '../../data/skills';
import { journey } from '../../data/journey';
import { githubProfile } from '../../data/socialLinks';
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

const helpText = (): string => {
  const tr = t();
  return multi([
    { text: tr.workbench.helpTitle, kind: 'accent' },
    { text: `  about      ${tr.workbench.help.about}`, kind: 'plain' },
    { text: `  whoami     ${tr.workbench.help.whoami}`, kind: 'plain' },
    { text: `  projects   ${tr.workbench.help.projects}`, kind: 'plain' },
    { text: `  skills     ${tr.workbench.help.skills}`, kind: 'plain' },
    { text: `  journey    ${tr.workbench.help.journey}`, kind: 'plain' },
    { text: `  contact    ${tr.workbench.help.contact}`, kind: 'plain' },
    { text: `  github     ${tr.workbench.help.github}`, kind: 'plain' },
    { text: `  neofetch   ${tr.workbench.help.neofetch}`, kind: 'plain' },
    { text: `  date       ${tr.workbench.help.date}`, kind: 'plain' },
    { text: `  version    ${tr.workbench.help.version}`, kind: 'plain' },
    { text: `  clear      ${tr.workbench.help.clear}`, kind: 'plain' },
    { text: `  help       ${tr.workbench.help.help}`, kind: 'plain' },
  ]);
};

const aboutText = (): string => {
  const tr = t();
  return multi([
    { text: `${profile.name} (${profile.handle})`, kind: 'accent' },
    { text: tr.hero.role, kind: 'plain' },
    { text: tr.hero.tagline, kind: 'dim' },
  ]);
};

const whoamiText = (): string => {
  const tr = t();
  return multi([
    { text: `${profile.handle}`, kind: 'accent' },
    { text: `${profile.name} — ${profile.location}`, kind: 'plain' },
    { text: tr.hero.role, kind: 'dim' },
  ]);
};

const projectsText = (): string => {
  const tr = t();
  return multi([
    { text: `${tr.nav.projects}:`, kind: 'accent' },
    ...projects.map((p) => ({ text: `  - ${p.title}  [${p.category}]`, kind: 'plain' as const })),
    { text: `  Tip: #projects`, kind: 'dim' },
  ]);
};

const skillsText = (): string => multi(
  skillGroups.flatMap((g) => [
    { text: g.label + ':', kind: 'accent' as const },
    ...g.items.map((item) => ({ text: `  - ${item}`, kind: 'plain' as const })),
  ])
);

const journeyText = (): string => {
  const tr = t();
  return multi([
    { text: `${tr.nav.journey}:`, kind: 'accent' },
    ...journey.map((j) => ({ text: `  [${j.period}] ${j.title}`, kind: 'plain' as const })),
  ]);
};

const contactText = (): string => {
  const tr = t();
  const lines: Line[] = [
    { text: `${tr.nav.contact}:`, kind: 'accent' },
    { text: `  GitHub: ${githubProfile}`, kind: 'plain' },
  ];
  if (profile.email) lines.push({ text: `  Email:  ${profile.email}`, kind: 'plain' });
  else lines.push({ text: `  ${tr.workbench.contactEmail}`, kind: 'dim' });
  lines.push({ text: `  ${tr.workbench.contactSee}`, kind: 'dim' });
  return multi(lines);
};

const neofetchText = (): string => {
  const tr = t();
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
    `role:    ${tr.hero.role}`,
    `focus:   linux, web, security`,
    `stack:   python, html/css/js, bash`,
    `lab:     termux / arch / kali`,
    `shell:   portfolio-sh (simulated)`,
    `status:  ${tr.hero.status.toLowerCase()}`,
  ];
  const out: Line[] = [{ text: 'neofetch --portfolio', kind: 'dim' }];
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
    const tr = t();
    return multi([
      { text: `GitHub: ${githubProfile}`, kind: 'accent' },
      { text: tr.workbench.githubText, kind: 'dim' },
    ]);
  },
  neofetch: neofetchText,
  date: () => multi([{ text: new Date().toString(), kind: 'plain' }]),
  version: () => multi([{ text: t().workbench.versionText, kind: 'plain' }]),
};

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

    const tr = t();
    const names = Object.keys(COMMANDS).concat(['clear', 'help']);
    const hint = names.find((n) => n.startsWith(key.slice(0, 2))) || 'help';
    append(multi([
      { text: `${tr.workbench.notFound} ${cmd}`, kind: 'error' },
      { text: tr.workbench.tryHelp.replace('{hint}', hint), kind: 'dim' },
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

  body.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input')) return;
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) return;
    input.focus();
  });
}
