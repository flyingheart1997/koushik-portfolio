export type ThemeId =
  | 'obsidian-emerald'
  | 'graphite-amber'
  | 'zinc-violet'
  | 'midnight-sapphire'
  | 'crimson-rose'
  | 'mono-silver'
  | 'lime-terminal'
  | 'aqua-teal';

export interface SocialLink {
  label: string;
  href: string;
  type: 'email' | 'phone' | 'linkedin' | 'github' | 'resume';
}

export interface SkillCategory {
  id: string;
  label: string;
  items: string[];
  highlighted?: string[];
}

export interface ExperienceBullet {
  title: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: ExperienceBullet[];
  techStack: string[];
}

export interface RecognitionItem {
  id: string;
  title: string;
  description: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  cgpa: string;
  graduated: string;
}

export interface ProfileData {
  name: string;
  title: string;
  location: string;
  experienceYears: string;
  summary: string;
  socials: SocialLink[];
}

export interface PortfolioData {
  profile: ProfileData;
  skills: SkillCategory[];
  experience: ExperienceItem[];
  architectureHighlights: string[];
  recognition: RecognitionItem[];
  education: EducationItem;
}
