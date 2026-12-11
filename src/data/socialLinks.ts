export type SocialLink = {
  label: string;
  href: string;
  short: string;
  external: boolean;
};

export const socialLinks: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/naoneinoo', short: 'GH', external: true },
  { label: 'Email', href: 'mailto:naoneinoo404@gmail.com', short: 'EM', external: false },
];

export const githubProfile = 'https://github.com/naoneinoo';
export const contactEmail = 'naoneinoo404@gmail.com';
