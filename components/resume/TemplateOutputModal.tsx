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
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { ResumeData, ResumeTemplateId } from '@/types/resume';

interface TemplateOutputModalProps {
  visible: boolean;
  initialTemplateId?: ResumeTemplateId;
  onSelectTemplate: (template: ResumeTemplateMeta) => void;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Canonical sample resume data matching web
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

  // Sync initial selection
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

  const renderTemplatePaper = () => {
    switch (selectedId) {
      case 'classic_ats':
        // CLASSIC ATS / LATEX SCHOLAR
        return (
          <View style={[styles.paper, styles.atsPaper]}>
            {/* Centered LaTeX Header */}
            <View style={styles.atsHeaderBox}>
              <Text style={styles.atsName}>HARSH JINDAL</Text>
              <Text style={styles.atsContact}>
                +91 70559 64293  •  edumate.contact@gmail.com  •  Uttar Pradesh, India
              </Text>
              <Text style={styles.atsLinks}>
                linkedin.com/in/harshjindal  |  github.com/harshjindal
              </Text>
              <View style={styles.atsHeaderDivider} />
            </View>

            {/* Summary */}
            <View style={styles.atsSection}>
              <Text style={styles.atsSectionTitle}>PROFESSIONAL SUMMARY</Text>
              <Text style={styles.atsBodyText}>{SAMPLE_RESUME.personal.objective}</Text>
            </View>

            {/* Skills */}
            <View style={styles.atsSection}>
              <Text style={styles.atsSectionTitle}>TECHNICAL SKILLS</Text>
              <Text style={styles.atsBodyText}>
                <Text style={{ fontWeight: '700' }}>Languages & Core: </Text>
                TypeScript, Python, JavaScript, SQL, HTML5, CSS3{'\n'}
                <Text style={{ fontWeight: '700' }}>Frameworks & Libraries: </Text>
                React.js, Next.js, Express.js, Node.js, Tailwind CSS{'\n'}
                <Text style={{ fontWeight: '700' }}>Databases & Cloud: </Text>
                MongoDB, PostgreSQL, Redis, AWS (S3, EC2), Docker, Git
              </Text>
            </View>

            {/* Experience */}
            <View style={styles.atsSection}>
              <Text style={styles.atsSectionTitle}>WORK EXPERIENCE</Text>
              {SAMPLE_RESUME.experience.map((exp) => (
                <View key={exp.id} style={{ marginBottom: 6 }}>
                  <View style={styles.atsRowBetween}>
                    <Text style={styles.atsItemBold}>{exp.company}</Text>
                    <Text style={styles.atsItemRegular}>{exp.duration}</Text>
                  </View>
                  <View style={styles.atsRowBetween}>
                    <Text style={styles.atsItemItalic}>{exp.role}</Text>
                    <Text style={styles.atsItemItalic}>{exp.location}</Text>
                  </View>
                  {exp.points?.map((pt, i) => (
                    <Text key={i} style={styles.atsBullet}>
                      •  {pt}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            {/* Projects */}
            <View style={styles.atsSection}>
              <Text style={styles.atsSectionTitle}>PROJECTS</Text>
              {(SAMPLE_RESUME.projects || []).map((proj) => (
                <View key={proj.id} style={{ marginBottom: 5 }}>
                  <View style={styles.atsRowBetween}>
                    <Text style={styles.atsItemBold}>{proj.title}</Text>
                    <Text style={styles.atsItemRegular}>{proj.duration}</Text>
                  </View>
                  <Text style={styles.atsTechText}>Technologies: {proj.techStack}</Text>
                  {proj.points?.map((pt, i) => (
                    <Text key={i} style={styles.atsBullet}>
                      •  {pt}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            {/* Education */}
            <View style={styles.atsSection}>
              <Text style={styles.atsSectionTitle}>EDUCATION</Text>
              {SAMPLE_RESUME.education.map((edu) => (
                <View key={edu.id} style={{ marginBottom: 4 }}>
                  <View style={styles.atsRowBetween}>
                    <Text style={styles.atsItemBold}>{edu.qualification}</Text>
                    <Text style={styles.atsItemRegular}>{edu.year}</Text>
                  </View>
                  <View style={styles.atsRowBetween}>
                    <Text style={styles.atsItemItalic}>{edu.board}</Text>
                    <Text style={{ fontSize: 9.5, fontWeight: '700' }}>{edu.percentage}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        );

      case 'traditional':
        // TRADITIONAL STANDARD / FORMAL BIO-DATA
        return (
          <View style={[styles.paper, styles.traditionalPaper]}>
            <Text style={styles.tradDocTitle}>CURRICULUM VITAE</Text>

            {/* Header Box */}
            <View style={styles.tradHeaderBox}>
              <Text style={styles.tradName}>HARSH JINDAL</Text>
              <Text style={styles.tradSub}>
                Address: Uttar Pradesh, India{'\n'}
                Contact: +91 70559 64293  |  Email: edumate.contact@gmail.com
              </Text>
            </View>

            {/* Objective Banner */}
            <View style={styles.tradBanner}>
              <Text style={styles.tradBannerText}>CAREER OBJECTIVE</Text>
            </View>
            <Text style={styles.tradBodyText}>{SAMPLE_RESUME.personal.objective}</Text>

            {/* Academic Qualification Table */}
            <View style={styles.tradBanner}>
              <Text style={styles.tradBannerText}>ACADEMIC QUALIFICATIONS</Text>
            </View>
            <View style={styles.tradTable}>
              <View style={styles.tradTableHeader}>
                <Text style={[styles.tradCellH, { flex: 2 }]}>Course / Degree</Text>
                <Text style={[styles.tradCellH, { flex: 2.2 }]}>Board / University</Text>
                <Text style={[styles.tradCellH, { flex: 1 }]}>Year</Text>
                <Text style={[styles.tradCellH, { flex: 1.2 }]}>Score</Text>
              </View>
              {SAMPLE_RESUME.education.map((edu, idx) => (
                <View key={idx} style={styles.tradTableRow}>
                  <Text style={[styles.tradCell, { flex: 2, fontWeight: '600' }]}>{edu.qualification}</Text>
                  <Text style={[styles.tradCell, { flex: 2.2 }]}>{edu.board}</Text>
                  <Text style={[styles.tradCell, { flex: 1 }]}>{edu.year}</Text>
                  <Text style={[styles.tradCell, { flex: 1.2, fontWeight: '700' }]}>{edu.percentage}</Text>
                </View>
              ))}
            </View>

            {/* Work Experience */}
            <View style={styles.tradBanner}>
              <Text style={styles.tradBannerText}>WORK EXPERIENCE</Text>
            </View>
            {SAMPLE_RESUME.experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: 6 }}>
                <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#1e3a8a' }}>
                  {exp.company} – {exp.role} ({exp.duration})
                </Text>
                {exp.points?.map((pt, i) => (
                  <Text key={i} style={styles.tradBullet}>
                    •  {pt}
                  </Text>
                ))}
              </View>
            ))}

            {/* Personal Details / Bio Data */}
            <View style={styles.tradBanner}>
              <Text style={styles.tradBannerText}>PERSONAL DETAILS (BIO-DATA)</Text>
            </View>
            <View style={styles.tradBioGrid}>
              <Text style={styles.tradBioRow}>Father's Name :  {SAMPLE_RESUME.personal.fatherName}</Text>
              <Text style={styles.tradBioRow}>Date of Birth :  15-Aug-1999</Text>
              <Text style={styles.tradBioRow}>Gender / Status:  Male / Unmarried</Text>
              <Text style={styles.tradBioRow}>Nationality    :  Indian</Text>
              <Text style={styles.tradBioRow}>Languages Known:  English, Hindi</Text>
            </View>

            {/* Declaration */}
            <View style={styles.tradBanner}>
              <Text style={styles.tradBannerText}>DECLARATION</Text>
            </View>
            <Text style={[styles.tradBodyText, { fontStyle: 'italic', marginBottom: 10 }]}>
              {SAMPLE_RESUME.personal.declaration}
            </Text>
            <View style={styles.tradFooterRow}>
              <Text style={{ fontSize: 9 }}>Date: 15-Jan-2026{'\n'}Place: Noida, India</Text>
              <Text style={{ fontSize: 9.5, fontWeight: '700' }}>(Harsh Jindal)</Text>
            </View>
          </View>
        );

      case 'executive':
        // EXECUTIVE CORPORATE
        return (
          <View style={[styles.paper, styles.executivePaper]}>
            {/* Navy Full Width Banner */}
            <View style={styles.execNavyHeader}>
              <Text style={styles.execName}>HARSH JINDAL</Text>
              <Text style={styles.execTitleBadge}>SOFTWARE ENGINEER & CLOUD ARCHITECT</Text>
              <Text style={styles.execContactText}>
                +91 70559 64293  |  edumate.contact@gmail.com  |  Noida, UP
              </Text>
            </View>

            <View style={styles.execContent}>
              <View style={styles.execSectionBox}>
                <Text style={styles.execSectionHeader}>EXECUTIVE SUMMARY</Text>
                <Text style={styles.execBodyText}>{SAMPLE_RESUME.personal.objective}</Text>
              </View>

              <View style={styles.execSectionBox}>
                <Text style={styles.execSectionHeader}>PROFESSIONAL LEADERSHIP & EXPERIENCE</Text>
                {SAMPLE_RESUME.experience.map((exp) => (
                  <View key={exp.id} style={{ marginBottom: 8 }}>
                    <View style={styles.atsRowBetween}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#0f172a' }}>
                        {exp.role}
                      </Text>
                      <Text style={{ fontSize: 9.5, color: '#475569', fontWeight: '600' }}>
                        {exp.duration}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 10, color: '#2563eb', fontWeight: '600', marginBottom: 3 }}>
                      {exp.company} • {exp.location}
                    </Text>
                    {exp.points?.map((pt, i) => (
                      <Text key={i} style={styles.execBullet}>
                        ▪  {pt}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>

              <View style={styles.execSectionBox}>
                <Text style={styles.execSectionHeader}>KEY TECHNICAL EXPERTISE</Text>
                <View style={styles.execSkillsWrap}>
                  {SAMPLE_RESUME.skills.map((s) => (
                    <View key={s.id} style={styles.execSkillBadge}>
                      <Text style={styles.execSkillText}>{s.name}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.execSectionBox}>
                <Text style={styles.execSectionHeader}>EDUCATION & CREDENTIALS</Text>
                {SAMPLE_RESUME.education.map((edu) => (
                  <View key={edu.id} style={{ marginBottom: 4 }}>
                    <View style={styles.atsRowBetween}>
                      <Text style={{ fontSize: 10, fontWeight: '700' }}>{edu.qualification}</Text>
                      <Text style={{ fontSize: 9.5, color: '#64748b' }}>{edu.year}</Text>
                    </View>
                    <Text style={{ fontSize: 9.5, color: '#475569' }}>
                      {edu.board}  •  {edu.percentage}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        );

      case 'minimal':
        // MINIMALIST CLEAN / SWISS DESIGN
        return (
          <View style={[styles.paper, styles.minimalPaper]}>
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.minimalName}>Harsh Jindal</Text>
              <Text style={styles.minimalRole}>Software Engineer</Text>
              <Text style={styles.minimalContact}>
                +91 70559 64293   •   edumate.contact@gmail.com   •   Uttar Pradesh
              </Text>
              <View style={styles.minimalThinDivider} />
            </View>

            <View style={styles.minimalSection}>
              <Text style={styles.minimalTitle}>Overview</Text>
              <Text style={styles.minimalBody}>{SAMPLE_RESUME.personal.objective}</Text>
            </View>

            <View style={styles.minimalSection}>
              <Text style={styles.minimalTitle}>Experience</Text>
              {SAMPLE_RESUME.experience.map((exp) => (
                <View key={exp.id} style={{ marginBottom: 8 }}>
                  <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#111827' }}>
                    {exp.role} <Text style={{ color: '#6b7280', fontWeight: '400' }}>— {exp.company}</Text>
                  </Text>
                  <Text style={{ fontSize: 9, color: '#9ca3af', marginBottom: 2 }}>{exp.duration}</Text>
                  {exp.points?.map((pt, i) => (
                    <Text key={i} style={styles.minimalBullet}>
                      —  {pt}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            <View style={styles.minimalSection}>
              <Text style={styles.minimalTitle}>Core Skills</Text>
              <Text style={styles.minimalBody}>
                TypeScript, React, Node.js, Python, MongoDB, PostgreSQL, AWS, Docker, Git, REST APIs
              </Text>
            </View>

            <View style={styles.minimalSection}>
              <Text style={styles.minimalTitle}>Education</Text>
              {SAMPLE_RESUME.education.map((edu) => (
                <View key={edu.id} style={{ marginBottom: 4 }}>
                  <Text style={{ fontSize: 10, fontWeight: '600', color: '#111827' }}>
                    {edu.qualification}
                  </Text>
                  <Text style={{ fontSize: 9, color: '#6b7280' }}>
                    {edu.board}  ({edu.year})  •  {edu.percentage}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        );

      case 'tech_compact':
      default:
        // TECH MODERN / HIGH DENSITY
        return (
          <View style={[styles.paper, styles.techPaper]}>
            {/* Tech Header */}
            <View style={styles.techHeader}>
              <View>
                <Text style={styles.techName}>HARSH JINDAL</Text>
                <Text style={styles.techRoleBadge}>FULL-STACK SOFTWARE ENGINEER</Text>
              </View>
              <View style={styles.techContactBox}>
                <Text style={styles.techContactLine}>✉ edumate.contact@gmail.com</Text>
                <Text style={styles.techContactLine}>☎ +91 70559 64293</Text>
                <Text style={styles.techContactLine}>🌐 github.com/harshjindal</Text>
              </View>
            </View>

            {/* Categorized Skills */}
            <View style={styles.techSection}>
              <Text style={styles.techSecTitle}>SKILLS & TECH STACK</Text>
              <View style={styles.techSkillChipsRow}>
                {SAMPLE_RESUME.skills.map((s) => (
                  <View key={s.id} style={styles.techChip}>
                    <Text style={styles.techChipText}>{s.name}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Experience */}
            <View style={styles.techSection}>
              <Text style={styles.techSecTitle}>ENGINEERING EXPERIENCE</Text>
              {SAMPLE_RESUME.experience.map((exp) => (
                <View key={exp.id} style={styles.techExpCard}>
                  <View style={styles.atsRowBetween}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#1e1b4b' }}>
                      {exp.role} @ {exp.company}
                    </Text>
                    <Text style={{ fontSize: 9.5, color: '#4f46e5', fontWeight: '700' }}>
                      {exp.duration}
                    </Text>
                  </View>
                  {exp.points?.map((pt, i) => (
                    <Text key={i} style={styles.techBullet}>
                      ▸  {pt}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            {/* Projects */}
            <View style={styles.techSection}>
              <Text style={styles.techSecTitle}>FEATURED PROJECTS</Text>
              {(SAMPLE_RESUME.projects || []).map((proj) => (
                <View key={proj.id} style={{ marginBottom: 5 }}>
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#111827' }}>
                    {proj.title}
                  </Text>
                  <Text style={{ fontSize: 9, color: '#4f46e5', fontWeight: '600', marginBottom: 2 }}>
                    [{proj.techStack}]
                  </Text>
                  {proj.points?.map((pt, i) => (
                    <Text key={i} style={styles.techBullet}>
                      ▸  {pt}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            {/* Education */}
            <View style={styles.techSection}>
              <Text style={styles.techSecTitle}>EDUCATION</Text>
              {SAMPLE_RESUME.education.map((edu) => (
                <Text key={edu.id} style={{ fontSize: 9.5, color: '#374151', marginBottom: 2 }}>
                  <Text style={{ fontWeight: '700' }}>{edu.qualification}</Text> — {edu.board} ({edu.year}) • {edu.percentage}
                </Text>
              ))}
            </View>
          </View>
        );
    }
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
            This is the exact layout of <Text style={{ fontWeight: '700' }}>{currentMeta.name}</Text>. When you fill in your details, your resume will generate in this format.
          </Text>
        </View>

        {/* Realistic A4 Paper Scroll Canvas */}
        <ScrollView
          style={styles.canvasScroll}
          contentContainerStyle={styles.canvasContainer}
          showsVerticalScrollIndicator={true}
        >
          {renderTemplatePaper()}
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
    backgroundColor: '#0f172a', // Dark backdrop for realistic sheet contrast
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
  // A4 Sheet container
  paper: {
    width: Math.min(SCREEN_WIDTH - 24, 480),
    minHeight: 680,
    backgroundColor: '#ffffff',
    borderRadius: 4,
    padding: 18,
    ...Shadows.md,
  },
  // ATS styling
  atsPaper: {},
  atsHeaderBox: {
    alignItems: 'center',
    marginBottom: 10,
  },
  atsName: {
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    color: '#000000',
    textTransform: 'uppercase',
  },
  atsContact: {
    fontSize: 9,
    color: '#27272a',
    marginTop: 2,
    textAlign: 'center',
  },
  atsLinks: {
    fontSize: 8.5,
    color: '#3b82f6',
    marginTop: 2,
  },
  atsHeaderDivider: {
    width: '100%',
    height: 1.5,
    backgroundColor: '#000000',
    marginTop: 6,
  },
  atsSection: {
    marginBottom: 8,
  },
  atsSectionTitle: {
    fontSize: 10.5,
    fontWeight: 'bold',
    color: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    paddingBottom: 1.5,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  atsBodyText: {
    fontSize: 9.5,
    lineHeight: 13.5,
    color: '#18181b',
  },
  atsRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  atsItemBold: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000000',
  },
  atsItemRegular: {
    fontSize: 9.5,
    color: '#27272a',
  },
  atsItemItalic: {
    fontSize: 9,
    fontStyle: 'italic',
    color: '#3f3f46',
  },
  atsBullet: {
    fontSize: 9,
    lineHeight: 13,
    color: '#27272a',
    marginLeft: 4,
    marginTop: 1,
  },
  atsTechText: {
    fontSize: 8.5,
    color: '#4f46e5',
    fontWeight: '500',
    marginTop: 1,
  },
  // Traditional styling
  traditionalPaper: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  tradDocTitle: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#1e3a8a',
    marginBottom: 6,
  },
  tradHeaderBox: {
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#1e3a8a',
  },
  tradName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  tradSub: {
    fontSize: 9,
    color: '#334155',
    marginTop: 2,
    lineHeight: 13,
  },
  tradBanner: {
    backgroundColor: '#eff6ff',
    borderLeftWidth: 3.5,
    borderLeftColor: '#1e3a8a',
    paddingVertical: 2.5,
    paddingHorizontal: 6,
    marginTop: 6,
    marginBottom: 4,
  },
  tradBannerText: {
    fontSize: 9.5,
    fontWeight: 'bold',
    color: '#1e3a8a',
    letterSpacing: 0.5,
  },
  tradBodyText: {
    fontSize: 9,
    lineHeight: 13,
    color: '#334155',
  },
  tradTable: {
    borderWidth: 0.8,
    borderColor: '#94a3b8',
    borderRadius: 2,
    marginVertical: 4,
    overflow: 'hidden',
  },
  tradTableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1e3a8a',
    paddingVertical: 3,
    paddingHorizontal: 4,
  },
  tradCellH: {
    fontSize: 8.5,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  tradTableRow: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: '#cbd5e1',
    paddingVertical: 3,
    paddingHorizontal: 4,
  },
  tradCell: {
    fontSize: 8.5,
    color: '#1e293b',
  },
  tradBullet: {
    fontSize: 9,
    lineHeight: 13,
    color: '#334155',
    marginLeft: 4,
  },
  tradBioGrid: {
    padding: 4,
    backgroundColor: '#f8fafc',
    borderRadius: 3,
    borderWidth: 0.5,
    borderColor: '#e2e8f0',
  },
  tradBioRow: {
    fontSize: 9,
    color: '#334155',
    marginBottom: 2,
    fontFamily: 'monospace',
  },
  tradFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: '#e2e8f0',
  },
  // Executive styling
  executivePaper: {
    padding: 0,
    overflow: 'hidden',
  },
  execNavyHeader: {
    backgroundColor: '#0f172a',
    padding: 16,
    alignItems: 'center',
  },
  execName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
  },
  execTitleBadge: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#60a5fa',
    letterSpacing: 1,
    marginTop: 2,
  },
  execContactText: {
    fontSize: 8.5,
    color: '#cbd5e1',
    marginTop: 4,
  },
  execContent: {
    padding: 14,
  },
  execSectionBox: {
    marginBottom: 8,
  },
  execSectionHeader: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0f172a',
    borderBottomWidth: 1.5,
    borderBottomColor: '#0f172a',
    paddingBottom: 2,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  execBodyText: {
    fontSize: 9,
    lineHeight: 13,
    color: '#334155',
  },
  execBullet: {
    fontSize: 9,
    lineHeight: 13,
    color: '#334155',
    marginLeft: 4,
  },
  execSkillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  execSkillBadge: {
    backgroundColor: '#f1f5f9',
    borderWidth: 0.5,
    borderColor: '#cbd5e1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  execSkillText: {
    fontSize: 8.5,
    fontWeight: '600',
    color: '#0f172a',
  },
  // Minimal styling
  minimalPaper: {
    padding: 22,
  },
  minimalName: {
    fontSize: 20,
    fontWeight: '300',
    color: '#111827',
  },
  minimalRole: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6b7280',
    marginTop: 1,
  },
  minimalContact: {
    fontSize: 8.5,
    color: '#9ca3af',
    marginTop: 3,
  },
  minimalThinDivider: {
    height: 0.8,
    backgroundColor: '#e5e7eb',
    marginTop: 8,
  },
  minimalSection: {
    marginBottom: 8,
  },
  minimalTitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  minimalBody: {
    fontSize: 9,
    lineHeight: 13.5,
    color: '#4b5563',
  },
  minimalBullet: {
    fontSize: 9,
    lineHeight: 13,
    color: '#4b5563',
    marginLeft: 4,
  },
  // Tech styling
  techPaper: {
    padding: 14,
  },
  techHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 2,
    borderBottomColor: '#4f46e5',
    paddingBottom: 8,
    marginBottom: 8,
  },
  techName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e1b4b',
  },
  techRoleBadge: {
    fontSize: 9,
    fontWeight: '700',
    color: '#4f46e5',
    marginTop: 1,
  },
  techContactBox: {
    alignItems: 'flex-end',
  },
  techContactLine: {
    fontSize: 8.5,
    color: '#475569',
    lineHeight: 12,
  },
  techSection: {
    marginBottom: 8,
  },
  techSecTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4f46e5',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  techSkillChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  techChip: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  techChipText: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#4338ca',
  },
  techExpCard: {
    marginBottom: 6,
  },
  techBullet: {
    fontSize: 9,
    lineHeight: 13,
    color: '#334155',
    marginLeft: 4,
  },
  // Bottom Bar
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
