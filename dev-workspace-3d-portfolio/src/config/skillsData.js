export const SKILL_CATEGORIES = [
  {
    id: 'frontend',
    label: 'Frontend Development',
    shortLabel: 'Frontend',
    summary: 'Component-driven interfaces, accessible design systems, and 60fps interactive 3D web experiences.',
    items: [
      { id: 'react', name: 'React', badge: 'Re', color: '#38bdf8', level: 92, desc: 'Modular architecture, custom hooks, state management & performance tuning.' },
      { id: 'nextjs', name: 'Next.js', badge: 'N', color: '#e2e8f0', level: 84, desc: 'App Router, SSR/SSG optimization, and full-stack web delivery.' },
      { id: 'tailwind', name: 'Tailwind CSS', badge: 'TW', color: '#22d3ee', level: 92, desc: 'Tokenized dark-mode UI systems with disciplined whitespace and typography.' },
      { id: 'threejs', name: 'Three.js', badge: '3D', color: '#fbbf24', level: 85, desc: 'Procedural PBR geometry, custom lighting rigs, shaders & scroll choreography.' },
      { id: 'html', name: 'HTML5', badge: '5', color: '#f97316', level: 95, desc: 'Semantic document structure, ARIA accessibility & SEO foundations.' },
      { id: 'css', name: 'CSS3', badge: '3', color: '#3b82f6', level: 91, desc: 'Responsive Grid/Flexbox layouts, fluid typography & micro-interactions.' }
    ],
    proficiencies: [
      { name: 'React', value: 92 },
      { name: 'Tailwind CSS', value: 92 },
      { name: 'HTML / CSS', value: 94 },
      { name: 'Three.js', value: 85 },
      { name: 'Next.js', value: 84 }
    ]
  },
  {
    id: 'languages',
    label: 'Programming Languages',
    shortLabel: 'Languages',
    summary: 'Type-safe frontend engineering paired with solid backend and algorithmic problem-solving fundamentals.',
    items: [
      { id: 'ts', name: 'TypeScript', badge: 'TS', color: '#3b82f6', level: 88, desc: 'Strict interfaces, generics, discriminated unions & scalable front-end codebases.' },
      { id: 'js', name: 'JavaScript', badge: 'JS', color: '#facc15', level: 90, desc: 'ES2024+, async concurrency, browser APIs, event loop & DOM optimization.' },
      { id: 'csharp', name: 'C#', badge: 'C#', color: '#a855f7', level: 80, desc: 'Object-oriented enterprise backend services and LINQ data querying.' },
      { id: 'python', name: 'Python', badge: 'Py', color: '#38bdf8', level: 78, desc: 'Algorithmic problem solving, automation scripts & data utilities.' },
      { id: 'sql', name: 'SQL', badge: 'SQL', color: '#f59e0b', level: 82, desc: 'Relational schema design, indexing, joins & query performance.' },
      { id: 'glsl', name: 'GLSL', badge: 'FX', color: '#34d399', level: 72, desc: 'Custom vertex/fragment effects for interactive 3D surfaces.' }
    ],
    proficiencies: [
      { name: 'JavaScript (ES+)', value: 90 },
      { name: 'TypeScript', value: 88 },
      { name: 'SQL', value: 82 },
      { name: 'C#', value: 80 },
      { name: 'Python', value: 78 }
    ]
  },
  {
    id: 'design',
    label: 'UI/UX & Design',
    shortLabel: 'Design',
    summary: 'Minimalist enterprise visual craft bridging Figma specifications directly into pixel-accurate production code.',
    items: [
      { id: 'figma', name: 'Figma', badge: 'Fg', color: '#f472b6', level: 88, desc: 'Auto-layout design systems, interactive prototypes & Figma-to-code workflows.' },
      { id: 'systems', name: 'Design Systems', badge: 'DS', color: '#fbbf24', level: 86, desc: 'Consistent spacing scales, color tokens, and reusable component specs.' },
      { id: 'motion', name: 'Motion UI', badge: 'Mo', color: '#38bdf8', level: 84, desc: 'Physics-damped transitions, scroll choreography & restrained easing curves.' },
      { id: 'a11y', name: 'Accessibility', badge: 'A11y', color: '#34d399', level: 85, desc: 'WCAG contrast discipline, keyboard navigation & reduced-motion support.' },
      { id: 'responsive', name: 'Responsive UX', badge: 'Rx', color: '#a78bfa', level: 92, desc: 'Graceful desktop-to-mobile adaptation and touch-first ergonomics.' },
      { id: 'proto', name: 'Prototyping', badge: 'Pr', color: '#fb923c', level: 87, desc: 'Rapid interactive validation before committing to full engineering builds.' }
    ],
    proficiencies: [
      { name: 'Responsive UX', value: 92 },
      { name: 'Figma', value: 88 },
      { name: 'Design Systems', value: 86 },
      { name: 'Accessibility', value: 85 },
      { name: 'Motion UI', value: 84 }
    ]
  },
  {
    id: 'backend',
    label: 'Backend & Database',
    shortLabel: 'Backend',
    summary: 'Clean REST APIs, real-time sockets, cloud deployment, and reliable relational data layers.',
    items: [
      { id: 'dotnet', name: '.NET Core', badge: '.N', color: '#818cf8', level: 80, desc: 'ASP.NET Core Web API, MVC architecture & Entity Framework Core.' },
      { id: 'node', name: 'Node.js', badge: 'Nd', color: '#4ade80', level: 82, desc: 'REST services, build tooling & real-time event servers.' },
      { id: 'sqlserver', name: 'SQL Server', badge: 'DB', color: '#f87171', level: 82, desc: 'Stored procedures, migrations, and relational modeling.' },
      { id: 'firebase', name: 'Firebase', badge: 'Fb', color: '#fbbf24', level: 84, desc: 'Realtime Firestore sync, authentication & static edge hosting.' },
      { id: 'rest', name: 'REST & Sockets', badge: 'API', color: '#38bdf8', level: 86, desc: 'Axios, TanStack Query caching & Socket.IO real-time messaging.' },
      { id: 'azure', name: 'Azure Cloud', badge: 'Az', color: '#60a5fa', level: 78, desc: 'App Service hosting, CI/CD pipelines & cloud resource management.' }
    ],
    proficiencies: [
      { name: 'REST & Sockets', value: 86 },
      { name: 'Firebase', value: 84 },
      { name: 'Node.js', value: 82 },
      { name: 'SQL Server', value: 82 },
      { name: '.NET / Azure', value: 80 }
    ]
  },
  {
    id: 'tools',
    label: 'Development Tools',
    shortLabel: 'Tools',
    summary: 'Modern build tooling, disciplined version control, API verification, and streamlined developer workflows.',
    items: [
      { id: 'git', name: 'Git', badge: 'Gt', color: '#f97316', level: 90, desc: 'Clean branching strategies, interactive rebasing & conflict resolution.' },
      { id: 'github', name: 'GitHub', badge: 'GH', color: '#e2e8f0', level: 90, desc: 'Pull request reviews, GitHub Actions CI & release management.' },
      { id: 'vite', name: 'Vite', badge: 'Vt', color: '#a855f7', level: 92, desc: 'Instant HMR, manual vendor chunking & lean production bundles.' },
      { id: 'postman', name: 'Postman', badge: 'Pm', color: '#fb923c', level: 86, desc: 'API endpoint validation, automated collections & environment testing.' },
      { id: 'zustand', name: 'Zustand & RQ', badge: 'ZQ', color: '#facc15', level: 88, desc: 'Lightweight client stores paired with TanStack Query server state.' },
      { id: 'linux', name: 'Linux & CLI', badge: 'Sh', color: '#34d399', level: 84, desc: 'Ubuntu workstation productivity, shell scripting & build automation.' }
    ],
    proficiencies: [
      { name: 'Vite', value: 92 },
      { name: 'Git & GitHub', value: 90 },
      { name: 'Zustand & Query', value: 88 },
      { name: 'Postman', value: 86 },
      { name: 'Linux & CLI', value: 84 }
    ]
  }
];
