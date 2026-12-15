// All site copy lives here. Source of truth: portfolio-plan/PLAN.md section 6.

export const site = {
  name: 'Kent Vincent Butaya',
  shortName: 'Kent Vincent',
  number: '07',
  role: 'Full-Stack Developer',
  location: 'Cagayan de Oro, PH',
  email: 'butaya.kentvincent07@gmail.com',
  github: 'https://github.com/Aguynamedkent7',
  tagline: 'Built for the fast lane.',
  intro:
    "I'm a CS student and full-stack developer building high-performance web apps. Driven by performance and deep customization, from the database schema to the last pixel.",
};

export const highlights = [
  { title: 'BS Computer Science', sub: 'USTP, 2023 to present' },
  { title: 'DOST-SEI Scholar', sub: "Consistent Dean's Lister" },
  { title: 'TOPCIT Level 3', sub: 'Certified' },
  { title: 'Open to remote', sub: 'Junior full-stack, frontend, backend', accent: true },
];

export type Project = {
  pos: string;
  name: string;
  category: string;
  body: string;
  tags: string[];
  url?: string;
  github?: string;
  image?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  { pos: 'P1', name: 'Karsayo', category: 'SaaS / Founder',
    body: "A multi-tenant car rental platform for vehicle owners in the Philippines. Each operator gets a branded booking portal, a calendar that can't double-book, and ID checks before a booking is confirmed.",
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'], url: 'https://karsayo.online',
    github: 'https://github.com/Aguynamedkent7/Karsayo', image: '/projects/karsayo.webp', featured: true },
  { pos: 'P2', name: 'GastoSayo', category: 'Mobile / Solo',
    body: 'An Android expense tracker for Filipinos that logs spending on its own from bank and e-wallet notifications, even with the app closed. About 10,000 lines of strict TypeScript, 67 unit tests, and a safe-to-spend-today budget built from fixed rules.',
    tags: ['React Native', 'Expo', 'TypeScript', 'Drizzle', 'Supabase', 'Kotlin'],
    github: 'https://github.com/Aguynamedkent7/GastoSayo-app', image: '/projects/gastosayo.webp' },
  { pos: 'P3', name: 'HRIS Platform', category: 'Client / Veent Apps',
    body: 'A human resources information system built during my internship, with permission-aware views for HR, payroll and department heads, and end-to-end tests covering the core flows.',
    tags: ['SvelteKit', 'Prisma', 'PostgreSQL', 'Playwright'],
    github: 'https://github.com/Aguynamedkent7/Veent_HRIS', image: '/projects/hris.webp' },
  { pos: 'P4', name: 'Wi-Fi Auth Portal', category: 'Client / Parasat Parafiber',
    body: 'A captive portal for paid Wi-Fi access, with Maya payment gateway integration so customers can pay and connect in one flow. 139 commits from me.',
    tags: ['SvelteKit', 'Drizzle', 'PostgreSQL', 'Maya API', 'Playwright'],
    github: 'https://github.com/HyuseCS/Veent_WifiPortal', image: '/projects/wifi-portal.webp' },
  { pos: 'P5', name: 'Booking System', category: 'Client / JRJC Rent a Car',
    body: 'A web-based booking system for a local car rental business, written in TypeScript.',
    tags: ['Next.js', 'TypeScript', 'Supabase'], url: 'https://jrjc.vercel.app',
    github: 'https://github.com/seodowa/JRJC' },
  { pos: 'P6', name: 'NaviSayo', category: 'Mobile / In the garage',
    body: 'A route-based fuel cost and gas station price estimator for Filipino drivers. Plan the trip, know the cost before you leave.',
    tags: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'PostGIS'] },
  { pos: 'P7', name: 'Deezcord', category: 'Team / Parallel and Distributed Computing',
    body: 'A real-time chat app with rooms and channels, built on WebSockets for full-duplex messaging over one persistent connection.',
    tags: ['React', 'Socket.IO', 'Express', 'Supabase'], url: 'https://talk.deezcord.online',
    github: 'https://github.com/seodowa/Deezcord' },
  { pos: 'P8', name: 'Happsay', category: 'Web app / Productivity',
    body: 'A time management platform designed to combat procrastination and improve productivity.',
    tags: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'], url: 'https://happsay-frontend.vercel.app',
    github: 'https://github.com/Aguynamedkent7/Happsay_frontend' },
];

export const experience = [
  { date: 'Nov 2026–Now', title: 'Software Developer (Contractor), Phloing Pty Ltd',
    body: 'About 300 commits across 19 repositories in the first four weeks, building client projects for an Australian software and AI agency. Built a mobile-first sales CRM on Cloudflare Workers and D1 with 53 automated tests, migrated a 131-URL WordPress site to Astro, and ported nine Excel diagnostics into a web app whose TypeScript engine matches the workbooks on all 23 recalculated scenarios.' },
  { date: 'Sep–Oct 2026', title: 'Full-Stack Developer (Team Lead), SPEC Business Solutions',
    body: "Developed SPECit, the company's core business platform, including a payroll system with integrated employee time-in. Led a small team of developers and worked directly with the CEO to turn business requirements into features." },
  { date: 'Jun–Jul 2026', title: 'Full-Stack Developer Intern, Veent Apps Inc.',
    body: 'Built an HRIS platform on SvelteKit, Prisma and PostgreSQL, and a Wi-Fi authentication portal with Maya payments for Parasat Parafiber, with 210 commits across the two. Helped build a CRM, including migrating customer data from a legacy database to a new schema.' },
  { date: '2025', title: 'Full-Stack Developer, JRJC Rent a Car',
    body: "Designed and built the company's web-based booking system with Next.js, TypeScript and Supabase." },
  { date: '2023–Now', title: 'BS Computer Science, USTP',
    body: "DOST-SEI Scholar and consistent Dean's Lister since first year. Level 3 TOPCIT certified." },
];

export const stack = [
  { group: 'Frontend', items: ['React', 'Next.js', 'Svelte', 'Astro', 'TypeScript'] },
  { group: 'Backend', items: ['Supabase', 'Cloudflare Workers', 'PHP', 'C++'] },
  { group: 'Data', items: ['PostgreSQL', 'MySQL', 'Cloudflare D1', 'Prisma', 'Drizzle', 'Zod'] },
  { group: 'Tooling', items: ['Playwright', 'Vitest', 'Arch Linux', 'Claude Code', 'OpenCode'] },
];
