import type { PortfolioData } from '@/types/portfolio';

/** Served from /public; saved under a friendlier name when downloaded. */
export const RESUME_FILE_HREF = '/koushiks-resume.pdf';
export const RESUME_DOWNLOAD_NAME = 'koushiks resume.pdf';

export const resumeData: PortfolioData = {
  profile: {
    name: 'Koushik Mondal',
    title: 'Senior Software Engineer | Frontend Architect',
    location: 'Pune, MH, India (Open to Relocation)',
    experienceYears: '4+ Years',
    summary:
      'Senior Frontend Engineer with 4+ years of experience architecting scalable React and Next.js applications for enterprise software products. Specialized in frontend system architecture, reusable component libraries, performance optimization, and modern TypeScript engineering. Proven track record establishing frontend platforms from scratch, mentoring through code reviews, and delivering production-grade mission-critical software.',
    socials: [
      {
        label: 'koushikm718@gmail.com',
        href: 'mailto:koushikm718@gmail.com',
        type: 'email',
      },
      {
        label: '+91 7003885674',
        href: 'tel:+917003885674',
        type: 'phone',
      },
      {
        label: 'LinkedIn',
        href: 'https://linkedin.com/in/koushik-mondal-0a299723b',
        type: 'linkedin',
      },
      {
        label: 'GitHub',
        href: 'https://github.com/flyingheart1997',
        type: 'github',
      },
      {
        label: 'Download Resume',
        href: RESUME_FILE_HREF,
        type: 'resume',
      },
    ],
  },
  skills: [
    {
      id: 'frontend',
      label: 'Frontend',
      items: [
        'React.js',
        'Next.js',
        'TypeScript',
        'JavaScript (ES6+)',
        'HTML5',
        'CSS3',
        'Tailwind CSS',
        'Redux & ShadCN UI',
      ],
      highlighted: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    },
    {
      id: 'architecture',
      label: 'Architecture',
      items: [
        'App Router',
        'SSR',
        'Component-Driven Development',
        'Code Splitting',
        'Lazy Loading',
        'Clean Architecture',
        'Performance Optimization',
      ],
      highlighted: [
        'App Router',
        'SSR',
        'Clean Architecture',
        'Performance Optimization',
      ],
    },
    {
      id: 'state',
      label: 'State Management',
      items: ['Zustand', 'Redux', 'React Context', 'TanStack Query'],
      highlighted: ['Zustand', 'Redux', 'React Context', 'TanStack Query'],
    },
    {
      id: 'backend',
      label: 'Backend & APIs',
      items: ['REST APIs', 'GraphQL', 'tRPC', 'Node.js', 'Express.js'],
      highlighted: ['GraphQL', 'tRPC', 'REST APIs'],
    },
    {
      id: 'viz-devops',
      label: 'Visualization & DevOps',
      items: [
        'Apache ECharts',
        'CesiumJS',
        'Three.js',
        'Mapbox GL',
        'Azure DevOps',
        'GitHub Actions',
        'CI/CD',
        'Git',
      ],
      highlighted: ['Apache ECharts', 'CesiumJS', 'Three.js', 'Azure DevOps'],
    },
  ],
  experience: [
    {
      id: 'antaris',
      role: 'Software Engineer',
      company: 'Antaris Space India Pvt. Ltd.',
      period: 'Feb 2023 – Present',
      location: 'Pune, India',
      bullets: [
        {
          title: 'Platform Frontend Architecture',
          description:
            'Core frontend engineer building scalable React and Next.js App Router architectures with TypeScript, tRPC, TanStack Query, and Keycloak session security.',
        },
        {
          title: 'Satellite Design & Catalog Systems',
          description:
            'Engineered interactive satellite design studios, hardware/bus catalog comparison workspaces, and payload configuration workflows.',
        },
        {
          title: 'Mission Design & Task Planning',
          description:
            'Built end-to-end mission modeling interfaces covering ground station configuration, orbital task planning, scheduling, and scenario authoring.',
        },
        {
          title: 'Simulation, Validation & Operations',
          description:
            'Delivered pre-simulation workflows, 3D orbital visualization with CesiumJS & Three.js, command center operations, and Apache ECharts telemetry analytics.',
        },
      ],
      techStack: [
        'React.js',
        'Next.js',
        'TypeScript',
        'tRPC',
        'TanStack Query',
        'Zustand',
        'CesiumJS',
        'Three.js',
        'Apache ECharts',
        'Azure DevOps',
      ],
    },
    {
      id: 'geminus',
      role: 'Software Engineer',
      company: 'Geminus Tech Pvt. Ltd.',
      period: 'Nov 2022 – Present',
      location: 'Pune, India',
      bullets: [
        {
          title: 'Static Corporate Website',
          description:
            'Built the official Geminus Tech static corporate website (geminustech.com) from scratch using Next.js App Router, React, TypeScript, and Tailwind CSS.',
        },
        {
          title: 'Interactive UI & Motion System',
          description:
            'Crafted reusable UI sections using Radix UI primitives, Framer Motion parallax & flip cards, Bento Grids, Mapbox GL views, and Nodemailer contact routing across Company, Services, Technology, Industry, Blogs, and Careers pages.',
        },
      ],
      techStack: [
        'Next.js',
        'React.js',
        'TypeScript',
        'Tailwind CSS',
        'Radix UI',
        'Framer Motion',
      ],
    },
  ],
  architectureHighlights: [
    'Designed scalable React component architecture for enterprise cloud platforms.',
    'Implemented resilient API integration patterns using TanStack Query & tRPC.',
    'Built shared UI systems & design token pipelines for cross-team consistency.',
    'Optimized runtime rendering & bundle efficiency through modular code splitting.',
    'Established modern project foundations using Next.js App Router & TypeScript.',
    'Contributed to automated production CI/CD pipelines via Azure DevOps.',
  ],
  recognition: [
    {
      id: 'perf-award',
      title: 'Performance Optimization Award',
      description:
        'Recognized for delivering optimized implementations & application speed.',
    },
    {
      id: 'ownership-award',
      title: 'Ownership Award',
      description:
        'Recognized for independently leading complex feature implementation end-to-end.',
    },
  ],
  education: {
    degree: 'B.Tech in Computer Science & Engineering',
    institution: 'Calcutta Institute of Technology (MAKAUT)',
    cgpa: '8.0 / 10.0',
    graduated: '2020',
  },
};
