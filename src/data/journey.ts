export type JourneyItem = {
  period: string;
  title: string;
  detail: string;
};

export const journey: JourneyItem[] = [
  {
    period: 'Foundation',
    title: 'Linux & the terminal',
    detail: 'Learning commands, permissions, processes, and the habit of working close to the system.',
  },
  {
    period: 'Foundation',
    title: 'Networking basics',
    detail: 'Understanding IP, DNS, HTTP, and ports — how things talk before testing how they break.',
  },
  {
    period: 'In practice',
    title: 'Web security fundamentals',
    detail: 'Reading requests/responses, learning core web concepts, and documenting findings in small labs.',
  },
  {
    period: 'In practice',
    title: 'Tools & small builds',
    detail: 'Using recon tools hands-on and writing small Python CLI utilities to make the learning concrete.',
  },
  {
    period: 'Ongoing',
    title: 'Public notes & experiments',
    detail: 'Keeping notes, repos, and experiments public so progress is visible and easy to revisit.',
  },
];
