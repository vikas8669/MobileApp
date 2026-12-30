import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ResumeData,
  ResumeTemplateId,
  PersonalInfo,
  Education,
  Experience,
  Project,
  Certification,
  SkillItem,
  CustomSection,
} from '../types/resume';
import {
  getDraftResume,
  saveDraftResume,
  createEmptyResume,
  getResumeById,
  saveResume,
} from '../utils/resumeStorage';
import { resumeApiService } from '../services/resume.service';
import { authService } from '../services/auth.service';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'offline';

export function useResume(initialResumeId?: string, initialTemplateId?: ResumeTemplateId) {
  const [resume, setResume] = useState<ResumeData>(createEmptyResume());
  const [loading, setLoading] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');

  const resumeRef = useRef<ResumeData>(resume);
  resumeRef.current = resume;

  const saveTimerRef = useRef<any>(null);

  // Load resume data on mount
  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      try {
        let loadedResume: ResumeData | null = null;
        const draft = await getDraftResume();

        if (initialResumeId) {
          const saved = await getResumeById(initialResumeId);
          if (saved && draft && (draft.id === initialResumeId || draft._id === initialResumeId)) {
            loadedResume = (draft.updatedAt || 0) >= (saved.updatedAt || 0) ? draft : saved;
          } else {
            loadedResume = saved || draft;
          }
        } else {
          loadedResume = draft;
        }

        if (!loadedResume) {
          loadedResume = createEmptyResume();
          await saveDraftResume(loadedResume);
        }

        if (initialTemplateId && loadedResume.templateId !== initialTemplateId) {
          loadedResume = {
            ...loadedResume,
            templateId: initialTemplateId,
            updatedAt: Date.now(),
            isUnsynced: true,
          };
          await saveDraftResume(loadedResume);
          const existingSaved = await getResumeById(loadedResume._id || loadedResume.id);
          if (existingSaved) {
            await saveResume(loadedResume);
          }
        }

        if (isMounted && loadedResume) {
          setResume(loadedResume);
          setSaveStatus('saved');
        }

        // Sync with backend without overwriting newer unsynced local edits
        try {
          const user = await authService.getUser();
          if (user && loadedResume?._id) {
            if (loadedResume.isUnsynced) {
              const pushRes = await resumeApiService.saveResume(loadedResume);
              if (pushRes.success && pushRes.data && isMounted) {
                const synced: ResumeData = {
                  ...loadedResume,
                  _id: pushRes.data._id || loadedResume._id,
                  revision: pushRes.data.revision || loadedResume.revision,
                  isUnsynced: false,
                };
                setResume(synced);
                await saveDraftResume(synced);
                await saveResume(synced);
              }
            } else {
              const apiRes = await resumeApiService.getResumeById(loadedResume._id);
              if (
                apiRes.success &&
                apiRes.data &&
                isMounted &&
                (!loadedResume.updatedAt || apiRes.data.updatedAt >= loadedResume.updatedAt)
              ) {
                setResume(apiRes.data);
                await saveResume(apiRes.data);
              }
            }
          }
          } catch {
          // offline
        }
      } catch (err) {
        console.error('Error loading resume:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [initialResumeId, initialTemplateId]);

  // Persist locally + debounce save to backend
  const persist = useCallback(async (nextResume: ResumeData) => {
    const updatedWithTimestamp: ResumeData = {
      ...nextResume,
      updatedAt: Date.now(),
      isUnsynced: true,
    };

    setResume(updatedWithTimestamp);
    setSaveStatus('saving');

    // 1. Instant local persistence
    await saveDraftResume(updatedWithTimestamp);
    if (updatedWithTimestamp.id) {
      await saveResume(updatedWithTimestamp);
    }

    // 2. Debounced backend synchronization (1500ms)
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = setTimeout(async () => {
      try {
        const user = await authService.getUser();
        if (!user) {
          setSaveStatus('saved');
          return;
        }

        const res = await resumeApiService.saveResume(updatedWithTimestamp);
        if (res.success && res.data) {
          const synced: ResumeData = {
            ...updatedWithTimestamp,
            _id: res.data._id,
            revision: res.data.revision || (updatedWithTimestamp.revision || 1) + 1,
            isUnsynced: false,
          };
          setResume(synced);
          await saveDraftResume(synced);
          await saveResume(synced);
          setSaveStatus('saved');
        } else {
          setSaveStatus('offline');
        }
      } catch (err) {
        console.warn('Backend autosave deferred (offline):', err);
        setSaveStatus('offline');
      }
    }, 1500);
  }, []);

  const setTemplate = useCallback(
    async (templateId: ResumeTemplateId) => {
      const updated: ResumeData = {
        ...resume,
        templateId,
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const updatePersonal = useCallback(
    async (
      personalPartial: Partial<PersonalInfo>,
      visibilityPartial?: Record<string, boolean>
    ) => {
      const updated: ResumeData = {
        ...resume,
        personal: {
          ...resume.personal,
          ...personalPartial,
        },
        visibility: visibilityPartial
          ? { ...(resume.visibility || {}), ...visibilityPartial }
          : resume.visibility,
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const updateVisibility = useCallback(
    async (visibilityPartial: Record<string, boolean>) => {
      const updated: ResumeData = {
        ...resume,
        visibility: {
          ...(resume.visibility || {}),
          ...visibilityPartial,
        },
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const addEducation = useCallback(
    async (edu: Omit<Education, 'id'>) => {
      const newEntry: Education = {
        ...edu,
        id: `edu_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      const updated: ResumeData = {
        ...resume,
        education: [...resume.education, newEntry],
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const updateEducation = useCallback(
    async (edu: Education) => {
      const updatedList = resume.education.map((item) =>
        item.id === edu.id ? edu : item
      );
      await persist({ ...resume, education: updatedList });
    },
    [resume, persist]
  );

  const deleteEducation = useCallback(
    async (id: string) => {
      const updatedList = resume.education.filter((item) => item.id !== id);
      await persist({ ...resume, education: updatedList });
    },
    [resume, persist]
  );

  const addExperience = useCallback(
    async (exp: Omit<Experience, 'id'>) => {
      const newEntry: Experience = {
        ...exp,
        id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      const updated: ResumeData = {
        ...resume,
        experience: [...resume.experience, newEntry],
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const updateExperience = useCallback(
    async (exp: Experience) => {
      const updatedList = resume.experience.map((item) =>
        item.id === exp.id ? exp : item
      );
      await persist({ ...resume, experience: updatedList });
    },
    [resume, persist]
  );

  const deleteExperience = useCallback(
    async (id: string) => {
      const updatedList = resume.experience.filter((item) => item.id !== id);
      await persist({ ...resume, experience: updatedList });
    },
    [resume, persist]
  );

  const addProject = useCallback(
    async (proj: Omit<Project, 'id'>) => {
      const newEntry: Project = {
        ...proj,
        id: `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      const updated: ResumeData = {
        ...resume,
        projects: [...(resume.projects || []), newEntry],
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const updateProject = useCallback(
    async (id: string, proj: Partial<Project>) => {
      const updatedList = (resume.projects || []).map((item) =>
        item.id === id ? { ...item, ...proj } : item
      );
      await persist({ ...resume, projects: updatedList });
    },
    [resume, persist]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      const updatedList = (resume.projects || []).filter((item) => item.id !== id);
      await persist({ ...resume, projects: updatedList });
    },
    [resume, persist]
  );

  const addCertification = useCallback(
    async (cert: Omit<Certification, 'id'>) => {
      const newEntry: Certification = {
        ...cert,
        id: `cert_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      const updated: ResumeData = {
        ...resume,
        certifications: [...(resume.certifications || []), newEntry],
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const deleteCertification = useCallback(
    async (id: string) => {
      const updatedList = (resume.certifications || []).filter(
        (item) => item.id !== id
      );
      await persist({ ...resume, certifications: updatedList });
    },
    [resume, persist]
  );

  const addSkill = useCallback(
    async (skillName: string) => {
      if (!skillName.trim()) return;
      const newEntry: SkillItem = {
        id: `sk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: skillName.trim(),
      };
      const updated: ResumeData = {
        ...resume,
        skills: [...(resume.skills || []), newEntry],
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const deleteSkill = useCallback(
    async (id: string) => {
      const updatedList = (resume.skills || []).filter((item) => item.id !== id);
      await persist({ ...resume, skills: updatedList });
    },
    [resume, persist]
  );

  const addCustomSection = useCallback(
    async (sec: Omit<CustomSection, 'id'>) => {
      const newEntry: CustomSection = {
        ...sec,
        id: `csec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      const updated: ResumeData = {
        ...resume,
        customSections: [...(resume.customSections || []), newEntry],
      };
      await persist(updated);
    },
    [resume, persist]
  );

  const updateCustomSection = useCallback(
    async (sec: CustomSection) => {
      const updatedList = (resume.customSections || []).map((item) =>
        item.id === sec.id ? sec : item
      );
      await persist({ ...resume, customSections: updatedList });
    },
    [resume, persist]
  );

  const deleteCustomSection = useCallback(
    async (id: string) => {
      const updatedList = (resume.customSections || []).filter(
        (item) => item.id !== id
      );
      await persist({ ...resume, customSections: updatedList });
    },
    [resume, persist]
  );

  const resetResume = useCallback(async () => {
    const empty = createEmptyResume();
    await saveDraftResume(empty);
    setResume(empty);
  }, []);

  const syncWithBackend = useCallback(async () => {
    try {
      const user = await authService.getUser();
      if (!user) return;
      const res = await resumeApiService.saveResume(resume);
      if (res.success && res.data) {
        const synced = { ...resume, _id: res.data._id, isUnsynced: false };
        setResume(synced);
        await saveDraftResume(synced);
      }
    } catch (e) {
      console.warn('Sync failed:', e);
    }
  }, [resume]);

  return {
    resume,
    loading,
    saveStatus,
    updateResume: persist,
    setResume: persist,
    setTemplate,
    updatePersonal,
    updateVisibility,
    addEducation,
    updateEducation,
    deleteEducation,
    addExperience,
    updateExperience,
    deleteExperience,
    addProject,
    updateProject,
    deleteProject,
    addCertification,
    deleteCertification,
    addSkill,
    deleteSkill,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
    resetResume,
    syncWithBackend,
  };
}
