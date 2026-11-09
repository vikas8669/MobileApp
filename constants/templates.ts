import { ResumeTemplateId } from '../types/resume';

export interface ResumeTemplateMeta {
  id: ResumeTemplateId;
  name: string;
  tag: string;
  badge?: string;
  description: string;
  version: string;
  isFree: boolean;
  accentColor: string;
  recommendedFor: string;
}

export const RESUME_TEMPLATES: ResumeTemplateMeta[] = [
  {
    id: 'classic_ats',
    name: 'Classic ATS (LaTeX)',
    tag: 'Recommended · ATS Optimized',
    badge: 'Rank 1',
    description: 'Clean monochrome LaTeX typography specifically engineered for maximum ATS parser compliance and recruiter clarity.',
    version: '1.0.0',
    isFree: true,
    accentColor: '#111827',
    recommendedFor: 'Software developers, engineering leads, tech specialists, and corporate roles',
  },
  {
    id: 'traditional',
    name: 'Traditional Standard',
    tag: 'Academic & Formal',
    badge: 'Standard',
    description: 'Classic format with structured qualification tables, bio-data details, and declaration suitable for traditional institutions.',
    version: '1.0.0',
    isFree: true,
    accentColor: '#1e3a8a',
    recommendedFor: 'Government, banking, academic, teaching, and formal applications',
  },
  {
    id: 'executive',
    name: 'Executive Corporate',
    tag: 'Senior & Management',
    badge: 'Executive',
    description: 'Distinctive navy headers with prominent leadership summaries, quantified achievements, and corporate structure.',
    version: '1.0.0',
    isFree: true,
    accentColor: '#0f172a',
    recommendedFor: 'Managers, team leads, consultants, directors, and experienced executives',
  },
  {
    id: 'minimal',
    name: 'Minimalist Clean',
    tag: 'Modern Swiss Design',
    badge: 'Clean',
    description: 'Generous whitespace with lightweight typography, focused content, and uncluttered layout.',
    version: '1.0.0',
    isFree: true,
    accentColor: '#374151',
    recommendedFor: 'Designers, creative professionals, writers, and modern startups',
  },
  {
    id: 'tech_compact',
    name: 'Tech Modern',
    tag: 'Software & DevOps',
    badge: 'Tech Pro',
    description: 'High-density technical layout highlighting categorized skill badges, project tech stacks, and GitHub/live links.',
    version: '1.0.0',
    isFree: true,
    accentColor: '#4f46e5',
    recommendedFor: 'Full-stack engineers, cloud architects, mobile developers, and DevOps engineers',
  },
];

export const getTemplateMeta = (id?: string): ResumeTemplateMeta => {
  return RESUME_TEMPLATES.find((t) => t.id === id) || RESUME_TEMPLATES[0];
};
