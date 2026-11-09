import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ResumeData, ResumeTemplateId } from '@/types/resume';
import { FormattedText } from './FormattedText';

interface TemplateRendererProps {
  data: ResumeData;
}

const DEFAULT_SECTION_ORDER = [
  'summary',
  'skills',
  'experience',
  'projects',
  'education',
  'certifications',
  'achievements',
  'volunteer',
];

/**
 * Bullet item renderer with bullet symbol and formatted text
 */
const BulletItem: React.FC<{
  text: string;
  bulletColor?: string;
  textColor?: string;
  fontSize?: number;
}> = ({ text, bulletColor = '#000000', textColor = '#111827', fontSize = 11.5 }) => {
  // Strip any existing bullet mark from text
  const clean = text.replace(/^(?:[•·-]\s*|\*(?!\*)\s*)/, '');
  return (
    <View style={styles.bulletRow}>
      <Text style={[styles.bulletSymbol, { color: bulletColor, fontSize: fontSize + 1 }]}>•</Text>
      <View style={{ flex: 1 }}>
        <FormattedText text={clean} style={{ fontSize, color: textColor, lineHeight: fontSize * 1.4 }} />
      </View>
    </View>
  );
};

/* =====================================================================
   TEMPLATE 1: CLASSIC ATS / LATEX SCHOLAR (Exact Web UI Match!)
   ===================================================================== */
export const ClassicAtsTemplate: React.FC<TemplateRendererProps> = ({ data }) => {
  const {
    personal,
    visibility = {},
    sectionOrder = DEFAULT_SECTION_ORDER,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
  } = data;

  const order = sectionOrder.length > 0 ? sectionOrder : DEFAULT_SECTION_ORDER;

  const renderSectionHeader = (title: string) => (
    <View style={styles.atsHeaderContainer}>
      <Text style={styles.atsSectionTitle}>{title}</Text>
      <View style={styles.atsHeaderLine} />
    </View>
  );

  const contactItems = [
    personal.phone ? `Mob: ${personal.phone}` : '',
    personal.email || '',
    personal.address || '',
    ...(personal.customLinks || []).map((l) => l.label ? `${l.label}: ${l.url}` : l.url),
  ].filter(Boolean);

  const renderSection = (secKey: string) => {
    switch (secKey) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective ? (
          <View key="summary" style={styles.atsSection}>
            {renderSectionHeader('Professional Summary')}
            <FormattedText
              text={personal.objective}
              style={styles.atsBodyText}
            />
          </View>
        ) : null;

      case 'skills':
        return visibility.showSkills !== false && (skillGroups.length > 0 || skills.length > 0) ? (
          <View key="skills" style={styles.atsSection}>
            {renderSectionHeader('Technical Skills')}
            {skillGroups.length > 0 ? (
              skillGroups.map((sg) => (
                <View key={sg.id} style={styles.atsSkillGroupRow}>
                  <Text style={styles.atsSkillCategory}>{sg.category}: </Text>
                  <Text style={styles.atsSkillList}>{sg.skills}</Text>
                </View>
              ))
            ) : (
              <View style={styles.atsSkillGroupRow}>
                <Text style={styles.atsSkillCategory}>Skills: </Text>
                <Text style={styles.atsSkillList}>{skills.map((s) => s.name).join(', ')}</Text>
              </View>
            )}
          </View>
        ) : null;

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0 ? (
          <View key="experience" style={styles.atsSection}>
            {renderSectionHeader('Professional Experience')}
            {experience.map((exp) => (
              <View key={exp.id} style={styles.atsExpItem}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.atsCompanyName}>{exp.company || 'Company'}</Text>
                  <Text style={styles.atsDuration}>{exp.duration || ''}</Text>
                </View>
                <Text style={styles.atsRoleText}>
                  {exp.role || ''}
                  {exp.location ? ` – ${exp.location}` : ''}
                </Text>
                {exp.points && exp.points.length > 0 ? (
                  exp.points.map((pt, idx) => (
                    <BulletItem key={idx} text={pt} fontSize={11} textColor="#1f2937" />
                  ))
                ) : exp.description ? (
                  <FormattedText text={exp.description} style={styles.atsBodyText} />
                ) : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0 ? (
          <View key="projects" style={styles.atsSection}>
            {renderSectionHeader('Projects')}
            {projects.map((proj) => (
              <View key={proj.id} style={styles.atsExpItem}>
                <View style={styles.itemHeaderRow}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', flex: 1 }}>
                    <Text style={styles.atsProjectTitle}>{proj.title}</Text>
                    {proj.techStack ? (
                      <Text style={styles.atsProjectTech}> | {proj.techStack}</Text>
                    ) : null}
                  </View>
                  {proj.duration ? <Text style={styles.atsDuration}>{proj.duration}</Text> : null}
                </View>
                {proj.points && proj.points.length > 0 ? (
                  proj.points.map((pt, idx) => (
                    <BulletItem key={idx} text={pt} fontSize={11} textColor="#1f2937" />
                  ))
                ) : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'education':
        return visibility.showEducation !== false && education.length > 0 ? (
          <View key="education" style={styles.atsSection}>
            {renderSectionHeader('Education')}
            {education.map((edu, idx) => (
              <View key={edu.id || idx} style={styles.atsEduItem}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.atsDegreeName}>{edu.qualification}</Text>
                  <Text style={styles.atsDuration}>{edu.year}</Text>
                </View>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.atsBoardName}>{edu.board}</Text>
                  {edu.percentage ? (
                    <Text style={styles.atsGradeText}>Score / CGPA: {edu.percentage}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        ) : null;

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0 ? (
          <View key="certifications" style={styles.atsSection}>
            {renderSectionHeader('Certifications')}
            {certifications.map((c) => (
              <BulletItem
                key={c.id}
                text={`**${c.name}**${c.issuer ? ` – ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`}
                fontSize={11}
              />
            ))}
          </View>
        ) : null;

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0 ? (
          <View key="achievements" style={styles.atsSection}>
            {renderSectionHeader('Achievements & Honors')}
            {achievements.map((a) => (
              <BulletItem key={a.id} text={a.text} fontSize={11} />
            ))}
          </View>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <View style={styles.paperSheet}>
      {/* Centered LaTeX Candidate Header */}
      <View style={styles.atsHeader}>
        <Text style={styles.atsName}>{personal.fullName || 'Candidate Name'}</Text>
        {data.jobTitle ? <Text style={styles.atsJobTitle}>{data.jobTitle}</Text> : null}
        <Text style={styles.atsContactLine}>{contactItems.join('  |  ')}</Text>
      </View>

      {/* Ordered Sections */}
      {order.map((key) => renderSection(key))}
    </View>
  );
};

/* =====================================================================
   TEMPLATE 2: TRADITIONAL STANDARD (Academic Table + Bio-Data + Declaration)
   ===================================================================== */
export const TraditionalTemplate: React.FC<TemplateRendererProps> = ({ data }) => {
  const {
    personal,
    visibility = {},
    education = [],
    experience = [],
    projects = [],
    skills = [],
  } = data;

  const renderSectionHeader = (title: string) => (
    <View style={styles.tradHeaderContainer}>
      <Text style={styles.tradSectionTitle}>{title}</Text>
      <View style={styles.tradHeaderLine} />
    </View>
  );

  return (
    <View style={styles.paperSheet}>
      {/* Formal Left-Aligned Header */}
      <View style={styles.tradHeader}>
        <Text style={styles.tradName}>{personal.fullName || 'Your Name'}</Text>
        {data.jobTitle ? <Text style={styles.tradJobTitle}>{data.jobTitle}</Text> : null}
        {visibility.showAddress !== false && personal.address ? (
          <Text style={styles.tradInfoLine}>{personal.address}</Text>
        ) : null}
        {visibility.showPhone !== false && personal.phone ? (
          <Text style={styles.tradInfoLine}>Mob No. : {personal.phone}</Text>
        ) : null}
        {visibility.showEmail !== false && personal.email ? (
          <Text style={styles.tradInfoLine}>Email Id : {personal.email}</Text>
        ) : null}
      </View>

      <View style={styles.tradDivider} />

      {/* Career Objective */}
      {visibility.showObjective !== false && personal.objective ? (
        <View style={styles.tradSection}>
          {renderSectionHeader('CAREER OBJECTIVE')}
          <FormattedText text={personal.objective} style={styles.tradBodyText} />
        </View>
      ) : null}

      {/* Academic Qualifications Table */}
      {visibility.showEducation !== false && education.length > 0 ? (
        <View style={styles.tradSection}>
          {renderSectionHeader('ACADEMIC QUALIFICATION')}
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeaderRow]}>
              <Text style={[styles.tableCellHeader, { width: 34, textAlign: 'center' }]}>#</Text>
              <Text style={[styles.tableCellHeader, { flex: 1.4 }]}>Qualification</Text>
              <Text style={[styles.tableCellHeader, { flex: 1.8 }]}>Board / University</Text>
              <Text style={[styles.tableCellHeader, { width: 44, textAlign: 'center' }]}>Year</Text>
              <Text style={[styles.tableCellHeader, { width: 52, textAlign: 'center' }]}>% / CGPA</Text>
            </View>
            {education.map((item, idx) => (
              <View key={item.id || idx} style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: 34, textAlign: 'center' }]}>{idx + 1}</Text>
                <Text style={[styles.tableCell, { flex: 1.4, fontWeight: '600' }]}>{item.qualification}</Text>
                <Text style={[styles.tableCell, { flex: 1.8 }]}>{item.board}</Text>
                <Text style={[styles.tableCell, { width: 44, textAlign: 'center' }]}>{item.year}</Text>
                <Text style={[styles.tableCell, { width: 52, textAlign: 'center' }]}>{item.percentage}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Work Experience */}
      {visibility.showExperience !== false && experience.length > 0 ? (
        <View style={styles.tradSection}>
          {renderSectionHeader('WORK EXPERIENCE')}
          {experience.map((exp) => (
            <View key={exp.id} style={{ marginBottom: 8 }}>
              <View style={styles.itemHeaderRow}>
                <Text style={styles.tradItemTitle}>{exp.company || exp.role}</Text>
                {exp.duration ? <Text style={styles.tradDuration}>{exp.duration}</Text> : null}
              </View>
              {exp.role && exp.company ? (
                <Text style={styles.tradRoleText}>{exp.role}</Text>
              ) : null}
              {exp.points && exp.points.length > 0 ? (
                exp.points.map((p, idx) => <BulletItem key={idx} text={p} fontSize={11} />)
              ) : exp.description ? (
                <FormattedText text={exp.description} style={styles.tradBodyText} />
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {/* Technical Skills */}
      {visibility.showSkills !== false && skills.length > 0 ? (
        <View style={styles.tradSection}>
          {renderSectionHeader('SKILLS & PROFICIENCIES')}
          <Text style={styles.tradBodyText}>
            • {skills.map((s) => s.name).join('   • ')}
          </Text>
        </View>
      ) : null}

      {/* Bio-Data Attributes Section */}
      <View style={styles.tradSection}>
        {renderSectionHeader('PERSONAL DETAILS')}
        <View style={styles.bioTable}>
          {personal.fatherName ? (
            <View style={styles.bioRow}>
              <Text style={styles.bioLabel}>Father's Name</Text>
              <Text style={styles.bioColon}>:</Text>
              <Text style={styles.bioValue}>{personal.fatherName}</Text>
            </View>
          ) : null}
          {personal.dob ? (
            <View style={styles.bioRow}>
              <Text style={styles.bioLabel}>Date of Birth</Text>
              <Text style={styles.bioColon}>:</Text>
              <Text style={styles.bioValue}>{personal.dob}</Text>
            </View>
          ) : null}
          {personal.gender ? (
            <View style={styles.bioRow}>
              <Text style={styles.bioLabel}>Gender</Text>
              <Text style={styles.bioColon}>:</Text>
              <Text style={styles.bioValue}>{personal.gender}</Text>
            </View>
          ) : null}
          {personal.nationality ? (
            <View style={styles.bioRow}>
              <Text style={styles.bioLabel}>Nationality</Text>
              <Text style={styles.bioColon}>:</Text>
              <Text style={styles.bioValue}>{personal.nationality}</Text>
            </View>
          ) : null}
          {personal.maritalStatus ? (
            <View style={styles.bioRow}>
              <Text style={styles.bioLabel}>Marital Status</Text>
              <Text style={styles.bioColon}>:</Text>
              <Text style={styles.bioValue}>{personal.maritalStatus}</Text>
            </View>
          ) : null}
          {personal.languages ? (
            <View style={styles.bioRow}>
              <Text style={styles.bioLabel}>Languages Known</Text>
              <Text style={styles.bioColon}>:</Text>
              <Text style={styles.bioValue}>{personal.languages}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Declaration & Signature */}
      <View style={[styles.tradSection, { marginTop: 12 }]}>
        <Text style={styles.declarationText}>
          {personal.declaration ||
            'I hereby declare that the above information given by me is true to best of my Knowledge.'}
        </Text>
        <View style={styles.tradFooterRow}>
          <View>
            <Text style={styles.tradFooterText}>Date: {personal.date || ''}</Text>
            <Text style={styles.tradFooterText}>Place: {personal.place || ''}</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.tradSignName}>{personal.fullName || 'Candidate Signature'}</Text>
            <Text style={styles.tradSignLabel}>(Signature)</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

/* =====================================================================
   TEMPLATE 3: EXECUTIVE CORPORATE
   ===================================================================== */
export const ExecutiveTemplate: React.FC<TemplateRendererProps> = ({ data }) => {
  const { personal, visibility = {}, experience = [], education = [], skills = [] } = data;

  const renderSectionHeader = (title: string) => (
    <View style={styles.execHeaderContainer}>
      <Text style={styles.execSectionTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={styles.paperSheet}>
      <View style={styles.execHeader}>
        <Text style={styles.execName}>{personal.fullName || 'Executive Candidate'}</Text>
        {data.jobTitle ? <Text style={styles.execJobTitle}>{data.jobTitle}</Text> : null}
        <View style={styles.execContactRow}>
          {[personal.phone, personal.email, personal.address].filter(Boolean).map((info, idx) => (
            <Text key={idx} style={styles.execContactItem}>
              {info}
            </Text>
          ))}
        </View>
      </View>

      {visibility.showObjective !== false && personal.objective ? (
        <View style={styles.atsSection}>
          {renderSectionHeader('EXECUTIVE PROFILE')}
          <FormattedText text={personal.objective} style={styles.atsBodyText} />
        </View>
      ) : null}

      {visibility.showExperience !== false && experience.length > 0 ? (
        <View style={styles.atsSection}>
          {renderSectionHeader('LEADERSHIP EXPERIENCE')}
          {experience.map((exp) => (
            <View key={exp.id} style={styles.atsExpItem}>
              <View style={styles.itemHeaderRow}>
                <Text style={[styles.atsCompanyName, { color: '#0f172a' }]}>{exp.role}</Text>
                <Text style={styles.atsDuration}>{exp.duration}</Text>
              </View>
              <Text style={[styles.atsRoleText, { fontStyle: 'normal', fontWeight: '600' }]}>
                {exp.company}
              </Text>
              {exp.points && exp.points.length > 0 ? (
                exp.points.map((pt, idx) => (
                  <BulletItem key={idx} text={pt} bulletColor="#0f172a" fontSize={11} />
                ))
              ) : exp.description ? (
                <FormattedText text={exp.description} style={styles.atsBodyText} />
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {visibility.showSkills !== false && skills.length > 0 ? (
        <View style={styles.atsSection}>
          {renderSectionHeader('CORE COMPETENCIES')}
          <View style={styles.skillsChipRow}>
            {skills.map((s) => (
              <View key={s.id} style={styles.execSkillChip}>
                <Text style={styles.execSkillChipText}>{s.name}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {visibility.showEducation !== false && education.length > 0 ? (
        <View style={styles.atsSection}>
          {renderSectionHeader('EDUCATION')}
          {education.map((edu, idx) => (
            <View key={edu.id || idx} style={styles.atsEduItem}>
              <View style={styles.itemHeaderRow}>
                <Text style={styles.atsDegreeName}>{edu.qualification}</Text>
                <Text style={styles.atsDuration}>{edu.year}</Text>
              </View>
              <Text style={styles.atsBoardName}>{edu.board}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

/* =====================================================================
   MASTER RESUME PREVIEW ROUTER
   ===================================================================== */
export const MasterResumePreview: React.FC<TemplateRendererProps> = ({ data }) => {
  const tplId = data.templateId || 'classic_ats';

  switch (tplId) {
    case 'classic_ats':
      return <ClassicAtsTemplate data={data} />;
    case 'traditional':
      return <TraditionalTemplate data={data} />;
    case 'executive':
      return <ExecutiveTemplate data={data} />;
    case 'minimal':
    case 'tech_compact':
    default:
      return <ClassicAtsTemplate data={data} />;
  }
};

const styles = StyleSheet.create({
  paperSheet: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 22,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minHeight: 520,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 2,
  },
  bulletSymbol: {
    marginRight: 6,
    lineHeight: 16,
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },

  // Classic ATS
  atsHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  atsName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  atsJobTitle: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  atsContactLine: {
    fontSize: 10,
    color: '#27272a',
    marginTop: 4,
    textAlign: 'center',
  },
  atsHeaderContainer: {
    marginBottom: 6,
    marginTop: 8,
  },
  atsSectionTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: '#000000',
    letterSpacing: 0.5,
  },
  atsHeaderLine: {
    height: 1,
    backgroundColor: '#000000',
    marginTop: 2,
  },
  atsSection: {
    marginBottom: 10,
  },
  atsBodyText: {
    fontSize: 11,
    color: '#111827',
    lineHeight: 16,
    textAlign: 'justify',
  },
  atsSkillGroupRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  atsSkillCategory: {
    fontSize: 11,
    fontWeight: '700',
    color: '#000000',
  },
  atsSkillList: {
    fontSize: 11,
    color: '#1f2937',
    flex: 1,
  },
  atsExpItem: {
    marginBottom: 8,
  },
  atsCompanyName: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#000000',
  },
  atsDuration: {
    fontSize: 10.5,
    fontStyle: 'italic',
    color: '#374151',
  },
  atsRoleText: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#374151',
    marginBottom: 2,
  },
  atsProjectTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#000000',
  },
  atsProjectTech: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#4b5563',
  },
  atsEduItem: {
    marginBottom: 6,
  },
  atsDegreeName: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#000000',
  },
  atsBoardName: {
    fontSize: 10.5,
    fontStyle: 'italic',
    color: '#374151',
  },
  atsGradeText: {
    fontSize: 10.5,
    color: '#374151',
    fontWeight: '600',
  },

  // Traditional Standard
  tradHeader: {
    marginBottom: 8,
  },
  tradName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
  },
  tradJobTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#4b5563',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  tradInfoLine: {
    fontSize: 11,
    color: '#111827',
    marginTop: 1,
  },
  tradDivider: {
    height: 1.5,
    backgroundColor: '#1f2937',
    marginVertical: 8,
  },
  tradSection: {
    marginBottom: 10,
  },
  tradHeaderContainer: {
    marginBottom: 6,
  },
  tradSectionTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#1e3a8a',
    letterSpacing: 0.5,
  },
  tradHeaderLine: {
    height: 1,
    backgroundColor: '#93c5fd',
    marginTop: 2,
  },
  tradBodyText: {
    fontSize: 11,
    color: '#111827',
    lineHeight: 16,
  },
  tradItemTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#000000',
  },
  tradDuration: {
    fontSize: 10.5,
    fontStyle: 'italic',
    color: '#4b5563',
  },
  tradRoleText: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#374151',
  },
  table: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 4,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  tableHeaderRow: {
    backgroundColor: '#f1f5f9',
  },
  tableCellHeader: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  tableCell: {
    fontSize: 9.5,
    color: '#1e293b',
  },
  bioTable: {
    marginTop: 4,
  },
  bioRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  bioLabel: {
    width: 110,
    fontSize: 10.5,
    fontWeight: '600',
    color: '#334155',
  },
  bioColon: {
    width: 14,
    fontSize: 10.5,
    color: '#334155',
  },
  bioValue: {
    flex: 1,
    fontSize: 10.5,
    color: '#0f172a',
  },
  declarationText: {
    fontSize: 10,
    fontStyle: 'italic',
    color: '#475569',
    lineHeight: 14,
  },
  tradFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 14,
  },
  tradFooterText: {
    fontSize: 10,
    color: '#334155',
  },
  tradSignName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#000000',
  },
  tradSignLabel: {
    fontSize: 9,
    fontStyle: 'italic',
    color: '#64748b',
  },

  // Executive
  execHeader: {
    borderBottomWidth: 2,
    borderBottomColor: '#0f172a',
    paddingBottom: 8,
    marginBottom: 10,
  },
  execName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  execJobTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginTop: 2,
  },
  execContactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  execContactItem: {
    fontSize: 10,
    color: '#334155',
  },
  execHeaderContainer: {
    backgroundColor: '#f8fafc',
    borderLeftWidth: 3,
    borderLeftColor: '#0f172a',
    paddingVertical: 3,
    paddingHorizontal: 6,
    marginBottom: 6,
  },
  execSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: 0.5,
  },
  skillsChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  execSkillChip: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  execSkillChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1e293b',
  },
});
