// Everything the page says lives here, so the wording can be changed without touching the layout.
// Each project is a constellation in the sky (constellations.ts, keyed by `id`); `pos` places it on the
// sky map in percent, and `art` names the pixel picture (pixel-art.ts) its stars fly into.

export interface Shot {
  src: string;
  alt: string;
  caption?: string;
  link?: string;
}

export interface WorkItem {
  id: string;
  art: string;
  pos: { x: number; y: number };
  year: string;
  title: string;
  meta: string;
  summary: string;
  myPart: string;
  stack: string[];
  links?: { label: string; href: string }[];
  phoneShots?: Shot[];
  siteShots?: Shot[];
  note?: string;
}

export const person = {
  name: 'Gokulakannan A',
  role: 'Software Engineer',
  city: 'Chennai, India',
  email: 'kannan231600@gmail.com',
  phone: '+91 91501 52227',
  phoneHref: 'tel:+919150152227',
  linkedin: 'https://www.linkedin.com/in/gokulakannan03/',
  github: 'https://github.com/Kannan-Dev-01',
  resume: 'assets/document/Gokulakannan_A_Software_Engineer_Resume.pdf',
  status: 'Open to frontend roles. Immediate joiner, open to relocation.',
};

export const sections = [
  { id: 'home', label: 'Sky' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export const work: WorkItem[] = [
  {
    id: 'clinic',
    art: 'clinic',
    pos: { x: 14, y: 4 },
    year: '2025 – 26',
    title: 'Clinic Management Suite',
    meta: '2025 – 2026 · Muoooum Software',
    summary:
      'Eight connected apps that run a clinic day to day: staff, patients, consultations, appointments, billing, pharmacy, store and reports. They share one data model, so a change made by one person shows up for everyone at once.',
    myPart:
      'I build the Angular screens and the shared components by hand. The database and server parts are written with Claude Code; I plan them, review them and test every migration on a copy of the database first.',
    stack: ['Angular', 'TypeScript', 'RxJS', 'Signals', 'SCSS', 'PostgreSQL'],
    note: 'This is a company product, so the screens are not public.',
  },
  {
    id: 'kanakx',
    art: 'coin',
    pos: { x: 60, y: 0 },
    year: '2026',
    title: 'KanakX',
    meta: '2026 · Personal · Android',
    summary:
      'A budget tracker that also splits bills with friends. It works fully offline, exports to Excel, CSV, PDF and image, and keeps encrypted backups. I check the totals to the paisa against 116 test records.',
    myPart: 'My own project, from idea to signed APK.',
    stack: ['Angular', 'Standalone Components', 'Signals', 'Capacitor', 'Vitest'],
    links: [
      { label: 'Source code', href: 'https://github.com/Kannan-Dev-01/kanakx' },
      { label: 'Download APK', href: 'https://github.com/Kannan-Dev-01/kanakx/releases/latest' },
    ],
    phoneShots: [
      { src: 'assets/images/shots/kanakx-dashboard.jpg', alt: 'KanakX home screen with monthly spending' },
      { src: 'assets/images/shots/kanakx-budget.jpg', alt: 'KanakX budget screen' },
      { src: 'assets/images/shots/kanakx-friends.jpg', alt: 'KanakX friends and bill splits' },
    ],
  },
  {
    id: 'nenai',
    art: 'drops',
    pos: { x: 36, y: 42 },
    year: '2026',
    title: 'Nenai',
    meta: '2026 · Personal · Android',
    summary:
      'I made this after my eye surgery, when I had four eye drops on four different schedules. Each medicine gets its own tapering plan and cap colour, and the alarm keeps ringing until you answer it, even in Do Not Disturb.',
    myPart: 'My own project. The alarm is native Android code written with Claude Code.',
    stack: ['React', 'TypeScript', 'Capacitor', 'Java'],
    links: [
      { label: 'Source code', href: 'https://github.com/Kannan-Dev-01/nenai' },
      { label: 'Download APK', href: 'https://github.com/Kannan-Dev-01/nenai/releases/latest' },
    ],
    phoneShots: [
      { src: 'assets/images/shots/nenai-today.jpg', alt: 'Nenai today screen with doses due' },
      { src: 'assets/images/shots/nenai-plan.jpg', alt: 'Nenai tapering plan for one medicine' },
      { src: 'assets/images/shots/nenai-drops.jpg', alt: 'Nenai list of eye drops by cap colour' },
    ],
  },
  {
    id: 'viyu',
    art: 'chat',
    pos: { x: 70, y: 50 },
    year: '2026',
    title: 'VIYU',
    meta: '2026 · Muoooum Software · macOS, iOS, Android, Windows',
    summary:
      "The company's main app: chat, notifications and a built-in store where business apps like the clinic suite are installed.",
    myPart:
      'I build features and test them on all four platforms. The native code is written with Claude Code.',
    stack: ['Native code with Claude Code', 'Angular apps inside it'],
    note: 'Company product, not public.',
  },
  {
    id: 'sites',
    art: 'browser',
    pos: { x: 6, y: 64 },
    year: '2025',
    title: 'Company websites',
    meta: '2025 · Triyom',
    summary: 'Three marketing sites, each built from a Figma design and checked from phone to desktop.',
    myPart: 'Built by hand with Angular and SCSS.',
    stack: ['Angular', 'SCSS', 'HTML'],
    siteShots: [
      {
        src: 'assets/images/projects/software.webp',
        alt: 'Triyom Software home page',
        caption: 'Triyom Software',
        link: 'https://triyomsoftware.com',
      },
      {
        src: 'assets/images/projects/media.webp',
        alt: 'Triyom Media home page',
        caption: 'Triyom Media',
        link: 'https://triyommedia.com',
      },
      {
        src: 'assets/images/projects/sara-preschool.webp',
        alt: 'Sara Preschool home page',
        caption: 'Sara Preschool',
        link: 'https://sarapreschool.com',
      },
    ],
  },
];

export const smallerWork = [
  {
    title: 'UI component library',
    text: '20+ Angular form controls, uploaders and other shared pieces, with labelled controls and keyboard support.',
  },
  {
    title: 'Niral platform',
    text: 'Angular screens for managing users, content and apps, with role-based routes and lazy-loaded modules.',
  },
  {
    title: 'Payslip and leave emails',
    text: 'Single-file HTML emails that look the same in Outlook, Gmail, Apple Mail and on paper.',
  },
];

export const job = {
  when: 'Mar 2025 – Dec 2026',
  title: 'Software Engineer',
  where: 'Muoooum Software, Chennai',
  points: [
    'Built Angular and TypeScript screens by hand: reusable components, reactive forms, routing with guards and REST API calls.',
    'Turned Figma designs into responsive SCSS screens and tested them from 360 to 1440 px wide.',
    'Sped up page loads with lazy loading and code splitting.',
    'Planned and reviewed database and server changes made with Claude Code, and ran each migration twice on a copy before release.',
    'Shipped through pull requests with CI, and worked in Agile sprints with product owners, designers and QA.',
  ],
};

export const education = {
  when: '2020 – 2024',
  title: 'B.E., Electronics and Communication Engineering',
  where: 'University College of Engineering, Ramanathapuram (Anna University) · CGPA 7.77',
};

export const skills = [
  {
    heading: 'Every day',
    items: ['Angular (v17+)', 'TypeScript', 'RxJS', 'Signals', 'NgRx', 'Reactive Forms', 'HTML and SCSS', 'Git and pull requests'],
  },
  {
    heading: 'Comfortable with',
    items: ['React', 'REST APIs', 'PostgreSQL and SQL basics', 'Java basics', 'Vitest', 'Figma', 'Jira'],
  },
  {
    heading: 'With Claude Code',
    items: ['Server APIs', 'Database migrations', 'Native iOS, macOS, Android and Windows code'],
    note: 'I plan, review and test this work. Claude Code writes most of it.',
  },
];
