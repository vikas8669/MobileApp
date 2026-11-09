export type ResumeTemplateId =
  | "classic_ats"
  | "traditional"
  | "executive"
  | "minimal"
  | "tech_compact";

export interface CustomLink {
  id: string;
  label: string;
  url: string;
}

export interface PersonalInfo {
  fullName: string;
  address: string;
  phone: string;
  email: string;
  objective: string;
  fatherName: string;
  dob: string;
  languages: string;
  gender: string;
  nationality: string;
  maritalStatus: string;
  declaration: string;
  date: string;
  place: string;
  photoUri?: string;
  customLinks?: CustomLink[];
}

export interface Education {
  id: string;
  qualification: string;
  board: string;
  year: string;
  percentage: string;
  isPursuing?: boolean;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  duration: string;
  description: string;
  points?: string[];
  location?: string;
}

export interface Project {
  id: string;
  title: string;
  techStack?: string;
  link?: string;
  duration?: string;
  points: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer?: string;
  date?: string;
  link?: string;
}

export interface Achievement {
  id: string;
  text: string;
}

export interface SkillItem {
  id: string;
  name: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  skills: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
}

export interface ResumeData {
  id: string;
  _id?: string;
  title: string;
  headerTitle?: string;
  jobTitle?: string;
  templateId: ResumeTemplateId;
  templateVersion?: string;
  revision?: number;
  personal: PersonalInfo;
  visibility?: Record<string, boolean>;
  sectionOrder?: string[];
  education: Education[];
  experience: Experience[];
  projects?: Project[];
  certifications?: Certification[];
  achievements?: Achievement[];
  skills: SkillItem[];
  skillGroups?: SkillGroup[];
  customSections: CustomSection[];
  createdAt: number;
  updatedAt: number;
  isUnsynced?: boolean;
}
