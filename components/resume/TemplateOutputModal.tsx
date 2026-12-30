import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RESUME_TEMPLATES, ResumeTemplateMeta, getTemplateMeta } from '@/constants/templates';
import { Colors, Typography, BorderRadius, Shadows } from '@/constants/theme';
import { ResumeData, ResumeTemplateId } from '@/types/resume';
import { MasterResumePreview } from './TemplateRenderers';

interface TemplateOutputModalProps {
  visible: boolean;
  initialTemplateId?: ResumeTemplateId;
  onSelectTemplate: (template: ResumeTemplateMeta) => void;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Canonical sample resume data matching builder preview
const SAMPLE_RESUME: ResumeData = {
  id: 'sample_resume',
  title: 'Harsh Jindal Resume',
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
    declaration:
      'I hereby declare that the details furnished above are true and correct to the best of my knowledge.',
    date: '2026-01-15',
    place: 'Noida, India',
    customLinks: [
      { id: '1', label: 'GitHub', url: 'https://github.com/harshjindal' },
      { id: '2', label: 'LinkedIn', url: 'https://linkedin.com/in/harshjindal' },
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
  experience: [
    {
      id: 'exp-1',
      company: 'Single Mind Infotech',
      role: 'Full Stack Engineer',
      duration: '2023 – Present',
      location: 'Noida, India',
      description:
        'Architected and deployed high-concurrency microservices processing 15,000+ daily transactions with 99.9% uptime.',
      points: [
        'Architected and deployed high-concurrency microservices processing 15,000+ daily transactions with 99.9% uptime.',
        'Engineered responsive web applications using React, Next.js, and TypeScript, improving user retention by 28%.',
        'Implemented Redis caching layer and optimized MongoDB indexes, cutting backend API response times by 45%.',
      ],
    },
    {
      id: 'exp-2',
      company: 'Apex Tech Labs',
      role: 'Software Developer Intern',
      duration: '2022 – 2023',
      location: 'Delhi, India',
      description:
        'Developed RESTful API endpoints in Express.js and automated testing suites with Jest.',
      points: [
        'Developed RESTful API endpoints in Express.js and automated testing suites with Jest.',
        'Collaborated with design and QA teams to deliver accessible, cross-browser frontend components.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      qualification: 'B.Tech in Computer Science & Engineering',
      board: 'APJ Abdul Kalam Technical University',
      year: '2023',
      percentage: '8.4 CGPA',
    },
    {
      id: 'edu-2',
      qualification: 'Senior Secondary High School (Class XII)',
      board: 'CBSE Board',
      year: '2019',
      percentage: '88%',
    },
  ],
  skills: [
    { id: '1', name: 'TypeScript' },
    { id: '2', name: 'React.js' },
    { id: '3', name: 'Node.js' },
    { id: '4', name: 'Python' },
    { id: '5', name: 'MongoDB' },
    { id: '6', name: 'PostgreSQL' },
    { id: '7', name: 'Docker' },
    { id: '8', name: 'AWS' },
    { id: '9', name: 'Tailwind CSS' },
    { id: '10', name: 'Git & CI/CD' },
  ],
  skillGroups: [
    {
      id: 'sg-1',
      category: 'Languages & Core',
      skills: 'TypeScript, Python, JavaScript, SQL, HTML5, CSS3',
    },
    {
      id: 'sg-2',
      category: 'Frameworks & Cloud',
      skills: 'React.js, Next.js, Node.js, Express.js, MongoDB, PostgreSQL, Redis, AWS, Docker',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'AI Resume & Document Pipeline',
      techStack: 'React, Node.js, Express, MongoDB, OpenAI API',
      link: 'https://github.com/project-one',
      duration: '2024',
      points: [
        'Built automated document generation workflow supporting real-time live preview and multi-template export.',
        'Secured webhook and payment verification with cryptographic HMAC SHA256 signatures.',
      ],
    },
    {
      id: 'proj-2',
      title: 'Real-Time Collaboration Platform',
      techStack: 'Next.js, WebSockets, Redis, Canvas',
      link: 'https://github.com/project-two',
      duration: '2023',
      points: [
        'Engineered collaborative whiteboard with sub-50ms synchronized state across concurrent active users.',
      ],
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      date: '2024',
    },
    {
      id: 'cert-2',
      name: 'Meta Front-End Developer Specialization',
      issuer: 'Coursera / Meta',
      date: '2023',
    },
  ],
  customSections: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const TemplateOutputModal: React.FC<TemplateOutputModalProps> = ({
  visible,
  initialTemplateId = 'classic_ats',
  onSelectTemplate,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<ResumeTemplateId>(initialTemplateId);

  React.useEffect(() => {
    if (initialTemplateId) {
      setSelectedId(initialTemplateId);
    }
  }, [initialTemplateId, visible]);

  const currentMeta = getTemplateMeta(selectedId);

  const handleConfirmSelect = () => {
    onSelectTemplate(currentMeta);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* Modal Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1, paddingHorizontal: 10 }}>
            <Text style={styles.topBarTitle} numberOfLines={1}>
              {currentMeta.name} Output
            </Text>
            <Text style={styles.topBarSub}>
              {currentMeta.tag} · {currentMeta.badge || 'Verified'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleConfirmSelect}
            style={styles.topSelectBtn}
          >
            <Text style={styles.topSelectText}>Use Template</Text>
          </TouchableOpacity>
        </View>

        {/* 5 Template Switcher Chips */}
        <View style={styles.switcherBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.switcherScroll}
          >
            {RESUME_TEMPLATES.map((tmpl) => {
              const active = selectedId === tmpl.id;
              return (
                <TouchableOpacity
                  key={tmpl.id}
                  onPress={() => setSelectedId(tmpl.id)}
                  style={[
                    styles.switcherChip,
                    active && styles.switcherChipActive,
                  ]}
                >
                  <Ionicons
                    name={active ? 'checkmark-circle' : 'document-outline'}
                    size={13}
                    color={active ? '#ffffff' : Colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.switcherText,
                      active && styles.switcherTextActive,
                    ]}
                  >
                    {tmpl.name.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Informational Guidance Banner */}
        <View style={styles.helpBanner}>
          <Ionicons name="eye-outline" size={16} color={Colors.primary} />
          <Text style={styles.helpText}>
            This is the exact layout of <Text style={{ fontWeight: '700' }}>{currentMeta.name}</Text>. When you fill in your details, your resume will preview and download in this exact format.
          </Text>
        </View>

        {/* Realistic A4 Paper Scroll Canvas using the exact MasterResumePreview */}
        <ScrollView
          style={styles.canvasScroll}
          contentContainerStyle={styles.canvasContainer}
          showsVerticalScrollIndicator={true}
        >
          <View style={styles.paperWrapper}>
            <MasterResumePreview data={{ ...SAMPLE_RESUME, templateId: selectedId }} />
          </View>
        </ScrollView>

        {/* Bottom Sticky Confirmation Bar */}
        <View style={styles.bottomBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.selectedTitle} numberOfLines={1}>
              {currentMeta.name}
            </Text>
            <Text style={styles.selectedSub}>
              {currentMeta.isFree ? 'FREE to customize' : 'Included'}
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleConfirmSelect}
            style={styles.bottomSelectBtn}
          >
            <Text style={styles.bottomSelectText}>Use This Template</Text>
            <Ionicons name="arrow-forward" size={16} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  closeBtn: {
    padding: 6,
  },
  topBarTitle: {
    ...Typography.bodyBold,
    fontSize: 16,
    color: Colors.text,
  },
  topBarSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontSize: 11,
  },
  topSelectBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  topSelectText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  switcherBar: {
    backgroundColor: '#1e293b',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  switcherScroll: {
    paddingHorizontal: 12,
    gap: 8,
  },
  switcherChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: '#334155',
  },
  switcherChipActive: {
    backgroundColor: Colors.primary,
  },
  switcherText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  switcherTextActive: {
    color: '#ffffff',
  },
  helpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#bfdbfe',
  },
  helpText: {
    ...Typography.caption,
    fontSize: 11,
    color: '#1e40af',
    flex: 1,
    lineHeight: 15,
  },
  canvasScroll: {
    flex: 1,
    backgroundColor: '#334155',
  },
  canvasContainer: {
    padding: 16,
    alignItems: 'center',
    paddingBottom: 40,
  },
  paperWrapper: {
    width: Math.min(SCREEN_WIDTH - 24, 480),
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  selectedTitle: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.text,
  },
  selectedSub: {
    ...Typography.caption,
    fontSize: 11,
    color: '#10b981',
    fontWeight: '600',
  },
  bottomSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    ...Shadows.xs,
  },
  bottomSelectText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
