export type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  year: string;
  status: string;
  technologies: string[];
  repoUrl: string;
  liveUrl: string;
  note: string;
};

export const projects: Project[] = [
  {
    id: 'cybersec-notes',
    title: 'Cybersec Notes',
    description: 'Public learning notes on Linux, networking, web security, and recon tools — written to be revisited and improved over time.',
    category: 'Notes / Security',
    year: '2026',
    status: 'Active',
    technologies: ['Markdown', 'Linux', 'Networking', 'Web Security'],
    repoUrl: 'https://github.com/naoneinoo/cybersec-notes',
    liveUrl: '',
    note: 'Structured notes, kept honest: only what I actually understand.',
  },
  {
    id: 'mini-tools',
    title: 'mini-tools',
    description: 'Small Python command-line utilities built for practice: a password generator, text hashing (MD5/SHA256), and base64 encode/decode.',
    category: 'CLI / Python',
    year: '2026',
    status: 'Active',
    technologies: ['Python', 'CLI'],
    repoUrl: 'https://github.com/naoneinoo/mini-tools',
    liveUrl: '',
    note: 'Small tools, real input/output and error-handling problems.',
  },
  {
    id: 'arsip-notfound404',
    title: 'Arsip / Not Found 404',
    description: 'A glitch-void web experiment exploring broken-page aesthetics, visual noise, and controlled chaos as a static site.',
    category: 'Web Experiment',
    year: '2026',
    status: 'Live',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    repoUrl: 'https://github.com/naoneinoo/arsip-notfound404',
    liveUrl: 'https://naoneinoo.github.io/arsip-notfound404/',
    note: 'A creative front-end exercise without a framework.',
  },
  {
    id: 'opencode-setup',
    title: 'OpenCode Setup',
    description: 'A documented snapshot of my OpenCode environment for Termux/Android — config, agents, skills, workflows, and memory templates.',
    category: 'Tooling / Config',
    year: '2026',
    status: 'Active',
    technologies: ['OpenCode', 'Termux', 'Bash'],
    repoUrl: 'https://github.com/naoneinoo/opencode-setup',
    liveUrl: '',
    note: 'Setup treated like code: versioned, documented, secrets kept out.',
  },
  {
    id: 'portfolio',
    title: 'Portfolio',
    description: 'This personal Developer Hub portfolio — built to document my learning journey and projects.',
    category: 'Portfolio / Web',
    year: '2026',
    status: 'Live',
    technologies: ['Vite', 'TypeScript', 'Tailwind CSS'],
    repoUrl: 'https://github.com/naoneinoo/portfolio',
    liveUrl: 'https://naoneinoo.github.io/portfolio/',
    note: 'The site you are viewing now.',
  },
];
