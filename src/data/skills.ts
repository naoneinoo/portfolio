export type SkillGroup = {
  label: string;
  note: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    label: 'Using in practice',
    note: 'Tools and languages I actually use while learning and building.',
    items: ['Linux (Termux / Arch / Kali)', 'Python', 'HTML / CSS / JavaScript', 'Git & GitHub', 'Bash', 'VS Code'],
  },
  {
    label: 'Currently learning',
    note: 'Topics I am actively studying through notes and small labs.',
    items: ['Networking fundamentals', 'Web security fundamentals', 'Nmap / httpx / Nuclei / Subfinder', 'Ethical hacking labs', 'Kotlin (basics)'],
  },
  {
    label: 'Areas of interest',
    note: 'Directions I want to understand deeper over time.',
    items: ['Web development', 'Cybersecurity', 'Networking', 'Software development', 'Systems exploration'],
  },
];
