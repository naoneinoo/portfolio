export type JourneyItem = {
  period: string;
  title: string;
  detail: string;
};

export const journey: JourneyItem[] = [
  {
    period: 'Pendidikan',
    title: 'SDIT Mutiara Insan',
    detail: 'Sekolah dasar.',
  },
  {
    period: 'Pendidikan',
    title: 'SMPN 1 Sukoharjo',
    detail: 'Sekolah menengah pertama.',
  },
  {
    period: 'Pendidikan',
    title: 'SMK Muhammadiyah 1 Sukoharjo',
    detail: 'Sekolah menengah kejuruan — siswa kelas 10 (saat ini).',
  },
  {
    period: '01 — Foundation',
    title: 'Technical Foundation',
    detail: 'Linux, networking, programming, and operating system understanding.',
  },
  {
    period: '02 — Development',
    title: 'Software Development',
    detail: 'Building applications and understanding how websites and backends work.',
  },
  {
    period: '03 — Security',
    title: 'Cybersecurity Fundamentals',
    detail: 'Learning network security, web security, and vulnerability concepts.',
  },
  {
    period: '04 — Offensive',
    title: 'Offensive Security',
    detail: 'Exploring red team methodology and penetration testing through legal labs.',
  },
  {
    period: '05 — Growth',
    title: 'Professional Growth',
    detail: 'Developing analysis, documentation, reporting, and system security understanding.',
  },
];
