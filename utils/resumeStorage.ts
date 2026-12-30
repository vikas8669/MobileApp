import AsyncStorage from '@react-native-async-storage/async-storage';
import { ResumeData } from '../types/resume';

const ONBOARDING_KEY = '@resume_maker:onboarding_completed';
const RESUMES_KEY = '@resume_maker:resumes';
const ACTIVE_DRAFT_KEY = '@resume_maker:active_draft';
const UNSYNCED_CHANGES_KEY = '@resume_maker:unsynced_changes';

export const createEmptyResume = (customTitle?: string): ResumeData => {
  const timestamp = Date.now();
  return {
    id: `resume_${timestamp}_${Math.random().toString(36).substring(2, 7)}`,
    title: customTitle || 'My Professional Resume',
    headerTitle: 'RESUME',
    jobTitle: 'Software Engineer',
    templateId: 'classic_ats',
    templateVersion: '1.0.0',
    revision: 1,
    personal: {
      fullName: 'Harsh Jindal',
      address: 'Uttar Pradesh, India',
      phone: '+91 70559 64293',
      email: 'edumate.contact@gmail.com',
      objective:
        'Dedicated Software Engineer with 2+ years of experience building scalable full-stack platforms and AI automation tools. Proficient in TypeScript, React, Node.js, and cloud systems with a focus on code quality and clean architecture.',
      fatherName: 'Mr. R. K. Jindal',
      dob: '1999-08-15',
      languages: 'English, Hindi',
      gender: 'Male',
      nationality: 'Indian',
      maritalStatus: 'Unmarried',
      declaration: 'I hereby declare that the above information given by me is true to best of my Knowledge.',
      date: new Date().toISOString().split('T')[0],
      place: 'Noida, India',
      photoUri: '',
      customLinks: [
        { id: 'link-1', label: 'GitHub', url: 'https://github.com/harshjindal' },
        { id: 'link-2', label: 'LinkedIn', url: 'https://linkedin.com/in/harshjindal' },
      ],
    },
    visibility: {
      showObjective: true,
      showExperience: true,
      showEducation: true,
      showSkills: true,
      showProjects: true,
      showCertifications: true,
    },
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
    education: [
      {
        id: 'edu_1',
        qualification: 'B.Tech in Computer Science & Engineering',
        board: 'APJ Abdul Kalam Technical University',
        year: '2023',
        percentage: '8.4 CGPA',
        isPursuing: false,
      },
      {
        id: 'edu_2',
        qualification: 'Senior Secondary (12th)',
        board: 'CBSE Board',
        year: '2019',
        percentage: '88%',
        isPursuing: false,
      },
    ],
    experience: [
      {
        id: 'exp_1',
        role: 'Full Stack Engineer',
        company: 'Single Mind Infotech',
        duration: '2023 – Present',
        location: 'Noida, India',
        description:
          'Architected high-concurrency microservices processing 15,000+ daily transactions. Engineered responsive apps using React, Next.js, and TypeScript.',
        points: [
          'Architected high-concurrency microservices processing 15,000+ daily transactions with 99.9% uptime.',
          'Engineered responsive apps using React and TypeScript, improving user retention by 28%.',
          'Implemented Redis caching layer and optimized MongoDB indexes, cutting API latency by 45%.',
        ],
      },
    ],
    projects: [
      {
        id: 'proj_1',
        title: 'PrintPix Studio Platform',
        techStack: 'React Native, Expo, TypeScript, Node.js',
        duration: '2026',
        points: [
          'Designed high-resolution 600 DPI print generation and automated passport sheet layout engine.',
        ],
      },
    ],
    certifications: [
      {
        id: 'cert_1',
        name: 'AWS Certified Cloud Practitioner',
        issuer: 'Amazon Web Services',
        date: '2024',
      },
    ],
    achievements: [
      {
        id: 'ach_1',
        text: 'Winner - National Smart Hackathon 2023 for AI automation prototype.',
      },
    ],
    skills: [
      { id: 'sk_1', name: 'TypeScript' },
      { id: 'sk_2', name: 'React Native' },
      { id: 'sk_3', name: 'React.js' },
      { id: 'sk_4', name: 'Node.js' },
      { id: 'sk_5', name: 'Python' },
      { id: 'sk_6', name: 'MongoDB' },
      { id: 'sk_7', name: 'PostgreSQL' },
      { id: 'sk_8', name: 'Docker & AWS' },
      { id: 'sk_9', name: 'Git' },
    ],
    skillGroups: [
      {
        id: 'sg_1',
        category: 'Core Technologies',
        skills: 'TypeScript, JavaScript, React Native, React.js, Node.js, Python, MongoDB, SQL',
      },
    ],
    customSections: [],
    createdAt: timestamp,
    updatedAt: timestamp,
    isUnsynced: false,
  };
};

export const getHasCompletedOnboarding = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === 'true';
  } catch (e) {
    console.error('Error reading onboarding status:', e);
    return false;
  }
};

export const setHasCompletedOnboarding = async (completed: boolean): Promise<void> => {
  try {
    await AsyncStorage.setItem(ONBOARDING_KEY, completed ? 'true' : 'false');
  } catch (e) {
    console.error('Error saving onboarding status:', e);
  }
};

export const getAllResumes = async (): Promise<ResumeData[]> => {
  try {
    const json = await AsyncStorage.getItem(RESUMES_KEY);
    if (!json) return [];
    const list: ResumeData[] = JSON.parse(json);
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (e) {
    console.error('Error loading resumes:', e);
    return [];
  }
};

export const getResumeById = async (id: string): Promise<ResumeData | null> => {
  try {
    const resumes = await getAllResumes();
    return resumes.find((r) => r.id === id || r._id === id) || null;
  } catch (e) {
    console.error('Error getting resume by ID:', e);
    return null;
  }
};

export const saveResume = async (resume: ResumeData): Promise<void> => {
  try {
    const resumes = await getAllResumes();
    const index = resumes.findIndex((r) => r.id === resume.id || (r._id && r._id === resume._id));
    const updatedResume: ResumeData = {
      ...resume,
      updatedAt: Date.now(),
    };

    if (index >= 0) {
      resumes[index] = updatedResume;
    } else {
      resumes.push(updatedResume);
    }

    await AsyncStorage.setItem(RESUMES_KEY, JSON.stringify(resumes));
  } catch (e) {
    console.error('Error saving resume:', e);
  }
};

export const deleteResume = async (id: string): Promise<void> => {
  try {
    const resumes = await getAllResumes();
    const filtered = resumes.filter((r) => r.id !== id && r._id !== id);
    await AsyncStorage.setItem(RESUMES_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Error deleting resume:', e);
  }
};

export const saveDraftResume = async (resume: ResumeData): Promise<void> => {
  try {
    await AsyncStorage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(resume));
  } catch (e) {
    console.error('Error saving active draft:', e);
  }
};

export const getDraftResume = async (): Promise<ResumeData | null> => {
  try {
    const json = await AsyncStorage.getItem(ACTIVE_DRAFT_KEY);
    return json ? JSON.parse(json) : null;
  } catch (e) {
    console.error('Error getting draft resume:', e);
    return null;
  }
};

export const clearDraftResume = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(ACTIVE_DRAFT_KEY);
  } catch (e) {
    console.error('Error clearing draft resume:', e);
  }
};

export const markUnsyncedChanges = async (hasUnsynced: boolean): Promise<void> => {
  try {
    if (hasUnsynced) {
      await AsyncStorage.setItem(UNSYNCED_CHANGES_KEY, 'true');
    } else {
      await AsyncStorage.removeItem(UNSYNCED_CHANGES_KEY);
    }
  } catch (e) {
    console.error('Error saving unsynced status:', e);
  }
};

export const getHasUnsyncedChanges = async (): Promise<boolean> => {
  try {
    const val = await AsyncStorage.getItem(UNSYNCED_CHANGES_KEY);
    return val === 'true';
  } catch (e) {
    return false;
  }
};

const UNLOCKED_RESUMES_KEY = '@resume_maker:unlocked_resumes';

export const markResumeUnlockedLocally = async (resumeId: string): Promise<void> => {
  if (!resumeId) return;
  try {
    const raw = await AsyncStorage.getItem(UNLOCKED_RESUMES_KEY);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    if (!ids.includes(resumeId)) {
      ids.push(resumeId);
      await AsyncStorage.setItem(UNLOCKED_RESUMES_KEY, JSON.stringify(ids));
    }
  } catch (e) {
    console.warn('Error marking resume unlocked locally:', e);
  }
};

export const isResumeUnlockedLocally = async (resumeId: string): Promise<boolean> => {
  if (!resumeId) return false;
  try {
    const raw = await AsyncStorage.getItem(UNLOCKED_RESUMES_KEY);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    return ids.includes(resumeId);
  } catch (e) {
    return false;
  }
};

export const clearLocalUnlockedResumes = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(UNLOCKED_RESUMES_KEY);
  } catch (e) {
    console.warn('Error clearing local unlocked resumes:', e);
  }
};
