// All site copy lives here.

export const site = {
  name: 'Kent Vincent Butaya',
  masthead: 'Butaya',
  role: 'Full-stack developer, Cagayan de Oro',
  email: 'butaya.kentvincent07@gmail.com',
  github: 'https://github.com/Aguynamedkent7',
  resume: '/resume.pdf',
  contact: "I'm looking for junior full-stack, frontend or backend roles, remote first. Based in Cagayan de Oro, Philippines (UTC+8).",
};

export type Project = {
  name: string;
  body: string;
  tags: string[];
  url?: string;
  github?: string;
  /** Screenshot in public/projects. The leads play theirs inside the helmet visor. */
  image?: { src: string; width: number; height: number };
  /** Leads get a full page and their own livery: keep LIV in app/scene/helmet.js in the same order. */
  lead?: boolean;
};

export const projects: Project[] = [
  { name: 'Karsayo', lead: true, image: { src: '/projects/karsayo.webp', width: 1280, height: 739 },
    body: "A multi-tenant car rental platform for vehicle owners in the Philippines. Each operator gets a branded booking portal, a calendar that can't double-book, and ID checks before a booking is confirmed.",
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'], url: 'https://karsayo.online',
    github: 'https://github.com/Aguynamedkent7/Karsayo' },
  { name: 'NaviSayo', lead: true, image: { src: '/projects/navisayo.webp', width: 1280, height: 800 },
    body: 'A trip planner for Filipino drivers that shows the fuel cost before you leave, for your own vehicle, using weekly Department of Energy prices. It finds the cheapest station on the way, keeps motorcycles off expressways and gives voice directions. In development.',
    tags: ['React Native', 'Expo', 'TypeScript', 'PostGIS', 'Supabase', 'MapLibre'] },
  { name: 'GastoSayo', lead: true, image: { src: '/projects/gastosayo.webp', width: 1280, height: 800 },
    body: 'An Android expense tracker for Filipinos that logs spending on its own from bank and e-wallet notifications, even with the app closed. About 10,000 lines of strict TypeScript, 67 unit tests, and a safe-to-spend-today budget built from fixed rules.',
    tags: ['React Native', 'Expo', 'TypeScript', 'Drizzle', 'Supabase', 'Kotlin'],
    github: 'https://github.com/Aguynamedkent7/GastoSayo-app' },
  { name: 'HRIS', lead: true, image: { src: '/projects/hris.webp', width: 1280, height: 590 },
    body: 'A human resources information system built during my internship, with permission-aware views for HR, payroll and department heads, and end-to-end tests covering the core flows.',
    tags: ['SvelteKit', 'Prisma', 'PostgreSQL', 'Playwright'],
    github: 'https://github.com/Aguynamedkent7/Veent_HRIS' },
  { name: 'Wi-Fi Portal', lead: true, image: { src: '/projects/wifi.webp', width: 1280, height: 522 },
    body: 'A captive portal for paid Wi-Fi access, with Maya payment gateway integration so customers can pay and connect in one flow. 139 commits from me.',
    tags: ['SvelteKit', 'Drizzle', 'PostgreSQL', 'Maya API', 'Playwright'],
    github: 'https://github.com/HyuseCS/Veent_WifiPortal' },
  { name: 'Booking System', image: { src: '/projects/jrjc.webp', width: 1280, height: 739 },
    body: 'A web-based booking system for a local car rental business, written in TypeScript.',
    tags: ['Next.js', 'TypeScript', 'Supabase'], url: 'https://jrjc.vercel.app',
    github: 'https://github.com/seodowa/JRJC' },
  { name: 'Deezcord', lead: true, image: { src: '/projects/deezcord.webp', width: 1280, height: 674 },
    body: 'A real-time chat app with rooms and channels, built on WebSockets for full-duplex messaging over one persistent connection.',
    tags: ['React', 'Socket.IO', 'Express', 'Supabase'], url: 'https://talk.deezcord.online',
    github: 'https://github.com/seodowa/Deezcord' },
  { name: 'Happsay', image: { src: '/projects/happsay.webp', width: 1280, height: 731 },
    body: 'A time management platform designed to combat procrastination and improve productivity.',
    tags: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'], url: 'https://happsay-frontend.vercel.app',
    github: 'https://github.com/Aguynamedkent7/Happsay_frontend' },
];

/** `figures` are shown large; whole numbers count up when the role opens. */
export const experience = [
  { name: 'Phloing', role: 'Software Developer (Contractor)', date: 'Nov 2026 to now',
    body: 'Client projects for an Australian software and AI agency. Built a mobile-first sales CRM on Cloudflare Workers and D1, migrated a 131-URL WordPress site to Astro, and ported nine Excel diagnostics into a web app whose TypeScript engine matches the workbooks on all 23 recalculated scenarios.',
    figures: [['~300', 'commits in the first four weeks'], ['19', 'repositories'], ['53', 'automated tests on the CRM']] },
  { name: 'SPEC', role: 'Full-Stack Developer (Team Lead)', date: 'Sep to Oct 2026',
    body: "Developed SPECit, the company's core business platform at SPEC Business Solutions. Worked directly with the CEO to turn business requirements into features.",
    figures: [['Lead', 'of a small team of developers'], ['Payroll', 'with employee time-in built in']] },
  { name: 'Veent', role: 'Full-Stack Developer Intern', date: 'Jun to Jul 2026',
    body: 'Built an HRIS platform on SvelteKit, Prisma and PostgreSQL, and a Wi-Fi authentication portal for Parasat Parafiber. Helped build a CRM, including migrating customer data from a legacy database to a new schema.',
    figures: [['210', 'commits across the HRIS and portal'], ['Maya', 'payments integrated in the portal']] },
  { name: 'JRJC', role: 'Full-Stack Developer', date: '2025',
    body: 'Designed and built the JRJC Rent a Car booking system with Next.js, TypeScript and Supabase.',
    figures: [['Live', 'at jrjc.vercel.app']] },
  { name: 'USTP', role: 'BS Computer Science', date: '2023 to now',
    body: 'University of Science and Technology of Southern Philippines, Cagayan de Oro.',
    figures: [['DOST', 'SEI scholar'], ['Level 3', 'TOPCIT certified'], ["Dean's List", 'consistently since first year']] },
];

export const stack = [
  { group: 'Frontend', items: ['React', 'Next.js', 'Svelte', 'Astro', 'TypeScript'] },
  { group: 'Backend', items: ['Supabase', 'Cloudflare Workers', 'PHP', 'C++'] },
  { group: 'Data', items: ['PostgreSQL', 'MySQL', 'Cloudflare D1', 'Prisma', 'Drizzle', 'Zod'] },
  { group: 'Tooling', items: ['Playwright', 'Vitest', 'Arch Linux', 'Claude Code', 'OpenCode'] },
];
