import { apiClient, ApiResponse } from '@/utils/apiClient';
import { API_ENDPOINTS } from '@/config/api.config';
import { ResumeData, SkillItem, Experience } from '@/types/resume';

export interface ResumePaymentStatus {
  success: boolean;
  credits: number;
  isAdmin?: boolean;
  isFreeAdmin?: boolean;
  isPaid?: boolean;
  hasPaid?: boolean;
  isUnlocked?: boolean;
  paymentStatus?: string;
  unlockedResumeIds: string[];
  isCurrentResumeUnlocked?: boolean;
  plans: Array<{
    id: string;
    name: string;
    credits: number;
    priceRupees: number;
    pricePaise: number;
    perDownloadRupees: number;
    tag: string;
    badge?: string;
    description: string;
  }>;
  keyId?: string;
  user?: any;
}

export function convertMobileToBackend(resume: ResumeData): any {
  return {
    title: resume.title || `${resume.personal.fullName || 'My'}'s Resume`,
    headerTitle: resume.headerTitle || 'RESUME',
    jobTitle: resume.jobTitle || '',
    templateId: resume.templateId || 'classic_ats',
    templateVersion: resume.templateVersion || '1.0.0',
    personalInfo: {
      name: resume.personal.fullName || '',
      address: resume.personal.address || '',
      phone: resume.personal.phone || '',
      email: resume.personal.email || '',
      fatherName: resume.personal.fatherName || '',
      dob: resume.personal.dob || '',
      languages: resume.personal.languages || '',
      gender: resume.personal.gender || '',
      nationality: resume.personal.nationality || '',
      maritalStatus: resume.personal.maritalStatus || '',
      date: resume.personal.date || '',
      place: resume.personal.place || '',
      declaration: resume.personal.declaration || '',
      customLinks: resume.personal.customLinks || [],
    },
    visibility: resume.visibility || {},
    sectionOrder: resume.sectionOrder || [],
    objective: resume.personal.objective || '',
    skills: (resume.skills || []).map((s) => s.name),
    skillGroups: resume.skillGroups || [],
    experience: (resume.experience || []).map((e) => ({
      title: e.role || '',
      company: e.company || '',
      duration: e.duration || '',
      details: e.description || '',
      points: e.points || (e.description ? e.description.split('\n').filter(Boolean) : []),
      location: e.location || '',
    })),
    education: (resume.education || []).map((edu, idx) => ({
      sno: idx + 1,
      qualification: edu.qualification || '',
      board: edu.board || '',
      year: edu.year || '',
      percentage: edu.percentage || '',
      isPursuing: edu.isPursuing || false,
    })),
    projects: resume.projects || [],
    certifications: resume.certifications || [],
    achievements: resume.achievements || [],
    customSections: resume.customSections || [],
    clientRevision: resume.revision || 1,
  };
}

export function convertBackendToMobile(data: any): ResumeData {
  return {
    id: data._id || `resume_${Date.now()}`,
    _id: data._id,
    title: data.title || 'My Resume',
    headerTitle: data.headerTitle || 'RESUME',
    jobTitle: data.jobTitle || '',
    templateId: data.templateId || 'classic_ats',
    templateVersion: data.templateVersion || '1.0.0',
    revision: data.revision || 1,
    personal: {
      fullName: data.personalInfo?.name || '',
      address: data.personalInfo?.address || '',
      phone: data.personalInfo?.phone || '',
      email: data.personalInfo?.email || '',
      objective: data.objective || '',
      fatherName: data.personalInfo?.fatherName || '',
      dob: data.personalInfo?.dob || '',
      languages: data.personalInfo?.languages || '',
      gender: data.personalInfo?.gender || 'Male',
      nationality: data.personalInfo?.nationality || 'Indian',
      maritalStatus: data.personalInfo?.maritalStatus || 'Unmarried',
      declaration:
        data.personalInfo?.declaration ||
        'I hereby declare that the above information given by me is true to best of my Knowledge.',
      date: data.personalInfo?.date || '',
      place: data.personalInfo?.place || '',
      customLinks: data.personalInfo?.customLinks || [],
    },
    visibility: data.visibility || {},
    sectionOrder: data.sectionOrder || [],
    education: (data.education || []).map((edu: any, index: number) => ({
      id: edu._id || `edu_${index}`,
      qualification: edu.qualification || '',
      board: edu.board || '',
      year: edu.year || '',
      percentage: edu.percentage || '',
      isPursuing: edu.isPursuing || false,
    })),
    experience: (data.experience || []).map((exp: any, index: number) => ({
      id: exp._id || `exp_${index}`,
      role: exp.title || '',
      company: exp.company || '',
      duration: exp.duration || '',
      description: exp.details || '',
      points: exp.points || [],
      location: exp.location || '',
    })),
    projects: (data.projects || []).map((proj: any, index: number) => ({
      id: proj._id || proj.id || `proj_${index}`,
      title: proj.title || '',
      techStack: proj.techStack || '',
      link: proj.link || '',
      duration: proj.duration || '',
      points: proj.points || [],
    })),
    certifications: (data.certifications || []).map((c: any, index: number) => ({
      id: c._id || c.id || `cert_${index}`,
      name: c.name || '',
      issuer: c.issuer || '',
      date: c.date || '',
      link: c.link || '',
    })),
    achievements: (data.achievements || []).map((a: any, index: number) => ({
      id: a._id || a.id || `ach_${index}`,
      text: a.text || '',
    })),
    skills: (data.skills || []).map((s: string, index: number) => ({
      id: `skill_${index}`,
      name: s,
    })),
    skillGroups: data.skillGroups || [],
    customSections: (data.customSections || []).map((c: any, index: number) => ({
      id: c._id || c.id || `custom_${index}`,
      title: c.title || '',
      content: c.content || '',
    })),
    createdAt: data.createdAt ? new Date(data.createdAt).getTime() : Date.now(),
    updatedAt: data.updatedAt ? new Date(data.updatedAt).getTime() : Date.now(),
  };
}

export const resumeApiService = {
  async getResumes(): Promise<ApiResponse<ResumeData[]>> {
    const res = await apiClient.get<any[]>(API_ENDPOINTS.RESUMES.BASE);
    if (res.success && Array.isArray(res.data)) {
      return {
        ...res,
        data: res.data.map(convertBackendToMobile),
      };
    }
    return { success: false, message: res.message || 'Failed to fetch resumes' };
  },

  async getResumeById(id: string): Promise<ApiResponse<ResumeData>> {
    const res = await apiClient.get<any>(API_ENDPOINTS.RESUMES.BY_ID(id));
    if (res.success && res.data) {
      return {
        ...res,
        data: convertBackendToMobile(res.data),
      };
    }
    return { success: false, message: res.message || 'Failed to fetch resume' };
  },

  async saveResume(resume: ResumeData): Promise<ApiResponse<ResumeData>> {
    const payload = convertMobileToBackend(resume);
    let res: ApiResponse<any>;

    const hasMongoId = resume._id && !resume._id.startsWith('draft_') && !resume._id.startsWith('resume_');
    if (hasMongoId) {
      res = await apiClient.put(API_ENDPOINTS.RESUMES.BY_ID(resume._id!), payload);
    } else {
      res = await apiClient.post(API_ENDPOINTS.RESUMES.BASE, payload);
    }

    const rawData = res.data || (res as any).resume || (res as any);
    if (res.success && rawData && (rawData._id || rawData.id)) {
      return {
        ...res,
        data: convertBackendToMobile(rawData),
      };
    }

    return {
      success: false,
      message: res.message || 'Failed to save resume to backend',
      error: res.error,
    };
  },

  async deleteResume(id: string): Promise<ApiResponse<any>> {
    return apiClient.delete(API_ENDPOINTS.RESUMES.BY_ID(id));
  },

  async getPaymentStatus(resumeId?: string, timeoutMs?: number): Promise<ApiResponse<ResumePaymentStatus>> {
    const res = await apiClient.get<any>(API_ENDPOINTS.RESUMES.PAYMENT_STATUS(resumeId), { timeoutMs });
    if (res.success) {
      const raw = (res.data || res) as any;
      const rawPlans = Array.isArray(raw.plans)
        ? raw.plans
        : Array.isArray(raw.data?.plans)
        ? raw.data.plans
        : [];

      const normalizedPlans = rawPlans.map((p: any) => {
        const credits = typeof p.credits === 'number' ? p.credits : 1;
        const priceRupees =
          typeof p.priceRupees === 'number'
            ? p.priceRupees
            : typeof p.price === 'number'
            ? p.price
            : typeof p.pricePaise === 'number'
            ? Math.round(p.pricePaise / 100)
            : typeof p.amount === 'number'
            ? Math.round(p.amount / 100)
            : 0;
        const pricePaise =
          typeof p.pricePaise === 'number'
            ? p.pricePaise
            : typeof p.amount === 'number'
            ? p.amount
            : priceRupees * 100;
        const perDownloadRupees =
          typeof p.perDownloadRupees === 'number'
            ? p.perDownloadRupees
            : credits > 0 && priceRupees > 0
            ? Math.round((priceRupees / credits) * 10) / 10
            : priceRupees;

        return {
          id: String(p.id || p._id || p.packId || `pack_${credits}`),
          name: p.name || p.title || `${credits} Download${credits > 1 ? 's' : ''}`,
          credits,
          priceRupees,
          pricePaise,
          perDownloadRupees,
          tag: p.tag || (credits > 1 ? `₹${perDownloadRupees} per download` : 'Best for freshers'),
          badge: p.badge || (credits >= 10 ? 'Best Value' : credits >= 5 ? 'Popular' : undefined),
          description: p.description || `${credits} high-quality PDF downloads & lifetime edits`,
        };
      });

      // Robust extraction of credits across any backend structure
      const credits =
        typeof raw.credits === 'number'
          ? raw.credits
          : typeof raw.data?.credits === 'number'
          ? raw.data.credits
          : typeof raw.user?.credits === 'number'
          ? raw.user.credits
          : typeof raw.data?.user?.credits === 'number'
          ? raw.data.user.credits
          : typeof raw.downloadCredits === 'number'
          ? raw.downloadCredits
          : typeof raw.data?.downloadCredits === 'number'
          ? raw.data.downloadCredits
          : typeof raw.resumeCredits === 'number'
          ? raw.resumeCredits
          : 0;

      // Robust extraction of isPaid flag across any backend structure
      const isPaid = !!(
        raw.isPaid ||
        raw.data?.isPaid ||
        raw.hasPaid ||
        raw.data?.hasPaid ||
        raw.paid ||
        raw.data?.paid ||
        raw.user?.isPaid ||
        raw.data?.user?.isPaid ||
        raw.user?.hasPaid ||
        raw.data?.user?.hasPaid ||
        raw.paymentStatus === 'paid' ||
        raw.data?.paymentStatus === 'paid' ||
        raw.status === 'paid' ||
        raw.data?.status === 'paid' ||
        raw.isUnlocked ||
        raw.data?.isUnlocked ||
        raw.unlocked ||
        raw.data?.unlocked
      );

      const rawUnlockedList = Array.isArray(raw.unlockedResumeIds)
        ? raw.unlockedResumeIds
        : Array.isArray(raw.data?.unlockedResumeIds)
        ? raw.data.unlockedResumeIds
        : Array.isArray(raw.unlockedResumes)
        ? raw.unlockedResumes
        : Array.isArray(raw.data?.unlockedResumes)
        ? raw.data.unlockedResumes
        : [];

      const normalizedUnlockedIds = rawUnlockedList
        .map((item: any) => {
          if (typeof item === 'string') return item;
          if (item && typeof item === 'object') {
            return String(item._id || item.id || item.resumeId || item.resume || '');
          }
          return '';
        })
        .filter(Boolean);

      const isCurrentUnlocked = !!(
        raw.isCurrentResumeUnlocked ||
        raw.data?.isCurrentResumeUnlocked ||
        raw.isUnlocked ||
        raw.data?.isUnlocked
      );

      const normalizedData: ResumePaymentStatus = {
        success: true,
        credits,
        isPaid,
        hasPaid: isPaid,
        isUnlocked: isCurrentUnlocked,
        isAdmin: Boolean(raw.isAdmin || raw.data?.isAdmin || raw.user?.role === 'admin'),
        isFreeAdmin: Boolean(raw.isFreeAdmin || raw.data?.isFreeAdmin),
        unlockedResumeIds: normalizedUnlockedIds,
        isCurrentResumeUnlocked: isCurrentUnlocked,
        plans: normalizedPlans,
        keyId: raw.keyId || raw.data?.keyId || raw.razorpayKeyId || raw.data?.razorpayKeyId,
        user: raw.user || raw.data?.user,
      };

      return {
        ...res,
        data: normalizedData,
      };
    }
    return res;
  },

  async consumeCredit(resumeId: string): Promise<ApiResponse<any>> {
    return apiClient.post(API_ENDPOINTS.RESUMES.CONSUME_CREDIT, {
      resumeId,
      id: resumeId,
      _id: resumeId,
    });
  },

  async createPaymentOrder(packId: string, resumeId?: string): Promise<ApiResponse<any>> {
    const res = await apiClient.post(API_ENDPOINTS.RESUMES.PAYMENT_ORDER, {
      packId,
      planId: packId,
      ...(resumeId ? { resumeId } : {}),
    });
    if (res.success) {
      const raw = (res.data || res) as any;
      const orderId = raw.orderId || raw.data?.orderId || raw.id || raw.data?.id;
      const amount = raw.amount ?? raw.data?.amount ?? raw.pricePaise ?? raw.data?.pricePaise;
      const keyId = raw.keyId || raw.data?.keyId || raw.razorpayKeyId || raw.data?.razorpayKeyId;
      const currency = raw.currency || raw.data?.currency || 'INR';

      return {
        ...res,
        data: {
          ...(raw.data || {}),
          orderId,
          amount,
          keyId,
          currency,
        },
      };
    }
    return res;
  },

  async getPaymentOrderStatus(orderId: string, timeoutMs?: number): Promise<ApiResponse<{
    orderId: string;
    status: 'created' | 'authorized' | 'captured' | 'paid' | 'pending' | 'failed' | 'refunded';
    paymentStatus?: string;
    paymentId?: string;
  }>> {
    const res = await apiClient.get<any>(API_ENDPOINTS.RESUMES.PAYMENT_ORDER_STATUS(orderId), { timeoutMs });
    if (res.success) {
      const raw = (res.data || res) as any;
      return {
        ...res,
        data: {
          orderId: raw.orderId || orderId,
          status: raw.status || raw.paymentStatus || 'created',
          paymentStatus: raw.paymentStatus,
          paymentId: raw.paymentId,
        },
      };
    }
    return res;
  },

  async verifyPayment(
    orderId: string,
    paymentId: string,
    signature: string,
    resumeId?: string
  ): Promise<ApiResponse<any>> {
    return apiClient.post(API_ENDPOINTS.RESUMES.PAYMENT_VERIFY, {
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
      orderId,
      paymentId,
      signature,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      ...(resumeId ? { resumeId } : {}),
    });
  },
};
