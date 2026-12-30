import React from 'react';
import { View, Text, StyleSheet, TextStyle, Alert } from 'react-native';
import * as Linking from 'expo-linking';
import { ResumeData } from '@/types/resume';
import {
  ResumeContactPart,
  buildHeaderContactParts,
  getLinkDisplayLabel,
  normalizeExternalUrl,
} from '@/utils/resumeLinks';
import { FormattedText } from './FormattedText';

interface TemplateRendererProps {
  data: ResumeData;
}

export const DEFAULT_SECTION_ORDER = [
  'summary',
  'skills',
  'experience',
  'projects',
  'education',
  'certifications',
  'achievements',
];

function getSectionOrder(sectionOrder?: string[]): string[] {
  return sectionOrder && sectionOrder.length > 0 ? sectionOrder : DEFAULT_SECTION_ORDER;
}

async function openResumeLink(rawUrl?: string): Promise<void> {
  const url = normalizeExternalUrl(rawUrl);
  if (!url) return;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Unable to Open Link', `Could not open ${url}`);
  }
}

const InlineContactLine: React.FC<{
  parts: ResumeContactPart[];
  separator: string;
  style?: TextStyle | TextStyle[];
  linkStyle?: TextStyle;
}> = ({ parts, separator, style, linkStyle }) => {
  if (parts.length === 0) return null;
  return (
    <Text style={style}>
      {parts.map((part, idx) => (
        <React.Fragment key={`${part.label}_${idx}`}>
          {idx > 0 ? separator : null}
          {part.kind === 'link' && part.url ? (
            <Text
              onPress={() => openResumeLink(part.url)}
              style={[styles.inlineLink, linkStyle]}
            >
              {part.label}
            </Text>
          ) : (
            part.label
          )}
        </React.Fragment>
      ))}
    </Text>
  );
};

const ProjectLinkBadge: React.FC<{
  url?: string;
  style?: TextStyle | TextStyle[];
}> = ({ url, style }) => {
  const normalized = normalizeExternalUrl(url);
  if (!normalized) return null;
  const label = getLinkDisplayLabel(normalized, undefined, 'View Project');
  return (
    <Text onPress={() => openResumeLink(normalized)} style={[style, styles.linkSubText]}>
      {label}
    </Text>
  );
};

/**
 * Bullet item renderer with bullet symbol, formatted text, and optional inline clickable link
 */
const BulletItem: React.FC<{
  text: string;
  bulletSymbol?: string;
  bulletColor?: string;
  textColor?: string;
  fontSize?: number;
  linkUrl?: string;
  linkLabel?: string;
}> = ({
  text,
  bulletSymbol = '•',
  bulletColor = '#000000',
  textColor = '#111827',
  fontSize = 11,
  linkUrl,
  linkLabel = 'Certificate',
}) => {
  if (!text || !text.trim()) return null;
  const clean = text.replace(/^(?:[•·▸—-]\s*|\*(?!\*)\s*)/, '');
  const normalizedLink = normalizeExternalUrl(linkUrl);

  return (
    <View style={styles.bulletRow}>
      <Text style={[styles.bulletSymbol, { color: bulletColor, fontSize: fontSize + 1 }]}>
        {bulletSymbol}
      </Text>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize, color: textColor, lineHeight: fontSize * 1.45 }}>
          <FormattedText text={clean} />
          {normalizedLink ? (
            <>
              {'  '}
              <Text
                onPress={() => openResumeLink(normalizedLink)}
                style={styles.inlineLink}
              >
                {getLinkDisplayLabel(normalizedLink, linkLabel, 'Certificate')}
              </Text>
            </>
          ) : null}
        </Text>
      </View>
    </View>
  );
};

/* =====================================================================
   TEMPLATE 1: CLASSIC ATS / LATEX SCHOLAR
   ===================================================================== */
export const ClassicAtsTemplate: React.FC<TemplateRendererProps> = ({ data }) => {
  const {
    personal,
    visibility = {},
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
    customSections = [],
  } = data;

  const order = getSectionOrder(sectionOrder);
  const contactParts = buildHeaderContactParts(data, true);

  const renderSectionHeader = (title: string) => (
    <View style={styles.atsHeaderContainer}>
      <Text style={styles.atsSectionTitle}>{title}</Text>
      <View style={styles.atsHeaderLine} />
    </View>
  );

  const renderSection = (secKey: string) => {
    switch (secKey) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective ? (
          <View key="summary" style={styles.atsSection}>
            {renderSectionHeader('Professional Summary')}
            <FormattedText text={personal.objective} style={styles.atsBodyText} />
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
                {(exp.role || exp.location) ? (
                  <Text style={styles.atsRoleText}>
                    {exp.role || ''}
                    {exp.location ? ` – ${exp.location}` : ''}
                  </Text>
                ) : null}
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
                <ProjectLinkBadge url={proj.link} />
                {proj.points && proj.points.length > 0
                  ? proj.points.map((pt, idx) => (
                      <BulletItem key={idx} text={pt} fontSize={11} textColor="#1f2937" />
                    ))
                  : null}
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
                linkUrl={c.link}
                linkLabel="Certificate"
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
      <View style={styles.atsHeader}>
        <Text style={styles.atsName}>{personal.fullName || 'Candidate Name'}</Text>
        {data.jobTitle ? <Text style={styles.atsJobTitle}>{data.jobTitle}</Text> : null}
        <InlineContactLine
          parts={contactParts}
          separator="  |  "
          style={styles.atsContactLine}
        />
      </View>

      {order.map((key) => renderSection(key))}

      {customSections.map((sec) =>
        sec.title || sec.content ? (
          <View key={sec.id} style={styles.atsSection}>
            {renderSectionHeader(sec.title || 'Additional Information')}
            <FormattedText text={sec.content} style={styles.atsBodyText} />
          </View>
        ) : null
      )}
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
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
    customSections = [],
  } = data;

  const order = getSectionOrder(sectionOrder);

  const renderSectionHeader = (title: string) => (
    <View style={styles.tradHeaderContainer}>
      <Text style={styles.tradSectionTitle}>{title}</Text>
      <View style={styles.tradHeaderLine} />
    </View>
  );

  const bioRows =
    visibility.showPersonalSection !== false
      ? [
          visibility.showFatherName !== false
            ? { label: "Father's Name", value: personal.fatherName }
            : { label: '', value: '' },
          { label: 'Date of Birth', value: personal.dob },
          { label: 'Gender', value: personal.gender },
          { label: 'Nationality', value: personal.nationality },
          { label: 'Marital Status', value: personal.maritalStatus },
          { label: 'Languages Known', value: personal.languages },
        ].filter((row) => row.label && row.value)
      : [];

  const renderSection = (secKey: string) => {
    switch (secKey) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective ? (
          <View key="summary" style={styles.tradSection}>
            {renderSectionHeader('CAREER OBJECTIVE')}
            <FormattedText text={personal.objective} style={styles.tradBodyText} />
          </View>
        ) : null;

      case 'education':
        return visibility.showEducation !== false && education.length > 0 ? (
          <View key="education" style={styles.tradSection}>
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
                  <Text style={[styles.tableCell, { flex: 1.4, fontWeight: '600' }]}>
                    {item.qualification}
                  </Text>
                  <Text style={[styles.tableCell, { flex: 1.8 }]}>{item.board}</Text>
                  <Text style={[styles.tableCell, { width: 44, textAlign: 'center' }]}>{item.year}</Text>
                  <Text style={[styles.tableCell, { width: 52, textAlign: 'center' }]}>
                    {item.percentage}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null;

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0 ? (
          <View key="experience" style={styles.tradSection}>
            {renderSectionHeader('WORK EXPERIENCE')}
            {experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: 8 }}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.tradItemTitle}>{exp.company || exp.role}</Text>
                  {exp.duration ? <Text style={styles.tradDuration}>{exp.duration}</Text> : null}
                </View>
                {exp.role && exp.company ? (
                  <Text style={styles.tradRoleText}>
                    {exp.role}
                    {exp.location ? ` – ${exp.location}` : ''}
                  </Text>
                ) : null}
                {exp.points && exp.points.length > 0 ? (
                  exp.points.map((p, idx) => <BulletItem key={idx} text={p} fontSize={11} />)
                ) : exp.description ? (
                  <FormattedText text={exp.description} style={styles.tradBodyText} />
                ) : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0 ? (
          <View key="projects" style={styles.tradSection}>
            {renderSectionHeader('PROJECTS')}
            {projects.map((proj) => (
              <View key={proj.id} style={{ marginBottom: 7 }}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.tradItemTitle}>
                    {proj.title}
                    {proj.techStack ? ` (${proj.techStack})` : ''}
                  </Text>
                  {proj.duration ? <Text style={styles.tradDuration}>{proj.duration}</Text> : null}
                </View>
                <ProjectLinkBadge url={proj.link} />
                {proj.points && proj.points.length > 0
                  ? proj.points.map((p, idx) => <BulletItem key={idx} text={p} fontSize={11} />)
                  : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'skills':
        return visibility.showSkills !== false && (skillGroups.length > 0 || skills.length > 0) ? (
          <View key="skills" style={styles.tradSection}>
            {renderSectionHeader('SKILLS & PROFICIENCIES')}
            {skillGroups.length > 0 ? (
              skillGroups.map((sg) => (
                <View key={sg.id} style={styles.atsSkillGroupRow}>
                  <Text style={styles.atsSkillCategory}>{sg.category}: </Text>
                  <Text style={styles.tradBodyText}>{sg.skills}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.tradBodyText}>• {skills.map((s) => s.name).join('   • ')}</Text>
            )}
          </View>
        ) : null;

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0 ? (
          <View key="certifications" style={styles.tradSection}>
            {renderSectionHeader('CERTIFICATIONS')}
            {certifications.map((c) => (
              <BulletItem
                key={c.id}
                text={`**${c.name}**${c.issuer ? ` – ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`}
                fontSize={11}
                linkUrl={c.link}
                linkLabel="Certificate"
              />
            ))}
          </View>
        ) : null;

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0 ? (
          <View key="achievements" style={styles.tradSection}>
            {renderSectionHeader('ACHIEVEMENTS & HONORS')}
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
          <Text style={styles.tradInfoLine}>
            Email Id :{' '}
            <Text
              onPress={() => openResumeLink(`mailto:${personal.email.trim()}`)}
              style={styles.inlineLink}
            >
              {personal.email}
            </Text>
          </Text>
        ) : null}
        {(personal.customLinks || []).length > 0 ? (
          <InlineContactLine
            parts={(personal.customLinks || [])
              .map((l): ResumeContactPart | null => {
                const url = normalizeExternalUrl(l.url);
                const label = getLinkDisplayLabel(l.url, l.label, 'Website');
                if (url) return { kind: 'link', label, url };
                if (l.label?.trim()) return { kind: 'text', label: l.label.trim() };
                return null;
              })
              .filter((p): p is ResumeContactPart => p !== null)}
            separator="  |  "
            style={styles.tradInfoLine}
          />
        ) : null}
      </View>

      <View style={styles.tradDivider} />

      {order.map((key) => renderSection(key))}

      {customSections.map((sec) =>
        sec.title || sec.content ? (
          <View key={sec.id} style={styles.tradSection}>
            {renderSectionHeader((sec.title || 'ADDITIONAL DETAILS').toUpperCase())}
            <FormattedText text={sec.content} style={styles.tradBodyText} />
          </View>
        ) : null
      )}

      {bioRows.length > 0 ? (
        <View style={styles.tradSection}>
          {renderSectionHeader('PERSONAL DETAILS')}
          <View style={styles.bioTable}>
            {bioRows.map((row) => (
              <View key={row.label} style={styles.bioRow}>
                <Text style={styles.bioLabel}>{row.label}</Text>
                <Text style={styles.bioColon}>:</Text>
                <Text style={styles.bioValue}>{row.value}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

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
  const {
    personal,
    visibility = {},
    sectionOrder,
    experience = [],
    projects = [],
    education = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
    customSections = [],
  } = data;

  const order = getSectionOrder(sectionOrder);
  const contactParts = buildHeaderContactParts(data, false);

  const renderSectionHeader = (title: string) => (
    <View style={styles.execHeaderContainer}>
      <Text style={styles.execSectionTitle}>{title}</Text>
    </View>
  );

  const renderSection = (secKey: string) => {
    switch (secKey) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective ? (
          <View key="summary" style={styles.atsSection}>
            {renderSectionHeader('EXECUTIVE PROFILE')}
            <FormattedText text={personal.objective} style={styles.atsBodyText} />
          </View>
        ) : null;

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0 ? (
          <View key="experience" style={styles.atsSection}>
            {renderSectionHeader('LEADERSHIP EXPERIENCE')}
            {experience.map((exp) => (
              <View key={exp.id} style={styles.atsExpItem}>
                <View style={styles.itemHeaderRow}>
                  <Text style={[styles.atsCompanyName, { color: '#0f172a' }]}>
                    {exp.role || exp.company}
                  </Text>
                  <Text style={styles.atsDuration}>{exp.duration}</Text>
                </View>
                {exp.company ? (
                  <Text style={[styles.atsRoleText, { fontStyle: 'normal', fontWeight: '600' }]}>
                    {exp.company}
                    {exp.location ? ` • ${exp.location}` : ''}
                  </Text>
                ) : null}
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
        ) : null;

      case 'skills':
        return visibility.showSkills !== false && (skillGroups.length > 0 || skills.length > 0) ? (
          <View key="skills" style={styles.atsSection}>
            {renderSectionHeader('CORE COMPETENCIES')}
            {skillGroups.length > 0 ? (
              <View style={{ marginBottom: skills.length > 0 ? 6 : 0 }}>
                {skillGroups.map((sg) => (
                  <View key={sg.id} style={styles.atsSkillGroupRow}>
                    <Text style={[styles.atsSkillCategory, { color: '#0f172a' }]}>
                      {sg.category}:{' '}
                    </Text>
                    <Text style={styles.atsSkillList}>{sg.skills}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            {skills.length > 0 ? (
              <View style={styles.skillsChipRow}>
                {skills.map((s) => (
                  <View key={s.id} style={styles.execSkillChip}>
                    <Text style={styles.execSkillChipText}>{s.name}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null;

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0 ? (
          <View key="projects" style={styles.atsSection}>
            {renderSectionHeader('STRATEGIC INITIATIVES & PROJECTS')}
            {projects.map((proj) => (
              <View key={proj.id} style={styles.atsExpItem}>
                <View style={styles.itemHeaderRow}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', flex: 1 }}>
                    <Text style={[styles.atsProjectTitle, { color: '#0f172a' }]}>{proj.title}</Text>
                    {proj.techStack ? (
                      <Text style={styles.atsProjectTech}> | {proj.techStack}</Text>
                    ) : null}
                  </View>
                  {proj.duration ? <Text style={styles.atsDuration}>{proj.duration}</Text> : null}
                </View>
                <ProjectLinkBadge url={proj.link} />
                {proj.points && proj.points.length > 0
                  ? proj.points.map((pt, idx) => (
                      <BulletItem key={idx} text={pt} bulletColor="#0f172a" fontSize={11} />
                    ))
                  : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'education':
        return visibility.showEducation !== false && education.length > 0 ? (
          <View key="education" style={styles.atsSection}>
            {renderSectionHeader('EDUCATION')}
            {education.map((edu, idx) => (
              <View key={edu.id || idx} style={styles.atsEduItem}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.atsDegreeName}>{edu.qualification}</Text>
                  <Text style={styles.atsDuration}>{edu.year}</Text>
                </View>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.atsBoardName}>{edu.board}</Text>
                  {edu.percentage ? (
                    <Text style={styles.atsGradeText}>{edu.percentage}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        ) : null;

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0 ? (
          <View key="certifications" style={styles.atsSection}>
            {renderSectionHeader('CREDENTIALS & CERTIFICATIONS')}
            {certifications.map((c) => (
              <BulletItem
                key={c.id}
                text={`**${c.name}**${c.issuer ? ` – ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`}
                bulletColor="#0f172a"
                fontSize={11}
                linkUrl={c.link}
                linkLabel="Certificate"
              />
            ))}
          </View>
        ) : null;

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0 ? (
          <View key="achievements" style={styles.atsSection}>
            {renderSectionHeader('KEY ACHIEVEMENTS')}
            {achievements.map((a) => (
              <BulletItem key={a.id} text={a.text} bulletColor="#0f172a" fontSize={11} />
            ))}
          </View>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <View style={styles.paperSheet}>
      <View style={styles.execHeader}>
        <Text style={styles.execName}>{personal.fullName || 'Executive Candidate'}</Text>
        {data.jobTitle ? <Text style={styles.execJobTitle}>{data.jobTitle}</Text> : null}
        {contactParts.length > 0 ? (
          <View style={styles.execContactRow}>
            {contactParts.map((part, idx) => (
              <Text key={`${part.label}_${idx}`} style={styles.execContactItem}>
                {idx > 0 ? '•  ' : ''}
                {part.kind === 'link' && part.url ? (
                  <Text
                    onPress={() => openResumeLink(part.url)}
                    style={styles.inlineLink}
                  >
                    {part.label}
                  </Text>
                ) : (
                  part.label
                )}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      {order.map((key) => renderSection(key))}

      {customSections.map((sec) =>
        sec.title || sec.content ? (
          <View key={sec.id} style={styles.atsSection}>
            {renderSectionHeader((sec.title || 'ADDITIONAL DETAILS').toUpperCase())}
            <FormattedText text={sec.content} style={styles.atsBodyText} />
          </View>
        ) : null
      )}
    </View>
  );
};

/* =====================================================================
   TEMPLATE 4: MINIMALIST CLEAN (Modern Swiss Design)
   ===================================================================== */
export const MinimalTemplate: React.FC<TemplateRendererProps> = ({ data }) => {
  const {
    personal,
    visibility = {},
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
    customSections = [],
  } = data;

  const order = getSectionOrder(sectionOrder);
  const contactParts = buildHeaderContactParts(data, false);

  const renderSection = (secKey: string) => {
    switch (secKey) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective ? (
          <View key="summary" style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>OVERVIEW</Text>
            <FormattedText text={personal.objective} style={styles.minimalBody} />
          </View>
        ) : null;

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0 ? (
          <View key="experience" style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>EXPERIENCE</Text>
            {experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: 9 }}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.minimalItemRole}>
                    {exp.role || ''}
                    {exp.company ? (
                      <Text style={styles.minimalItemCompany}> — {exp.company}</Text>
                    ) : null}
                  </Text>
                  {exp.duration ? (
                    <Text style={styles.minimalDuration}>{exp.duration}</Text>
                  ) : null}
                </View>
                {exp.location ? (
                  <Text style={styles.minimalSubMeta}>{exp.location}</Text>
                ) : null}
                {exp.points && exp.points.length > 0 ? (
                  exp.points.map((pt, idx) => (
                    <BulletItem
                      key={idx}
                      text={pt}
                      bulletSymbol="—"
                      bulletColor="#71717a"
                      textColor="#3f3f46"
                      fontSize={10.5}
                    />
                  ))
                ) : exp.description ? (
                  <FormattedText text={exp.description} style={styles.minimalBody} />
                ) : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0 ? (
          <View key="projects" style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>PROJECTS</Text>
            {projects.map((proj) => (
              <View key={proj.id} style={{ marginBottom: 8 }}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.minimalItemRole}>
                    {proj.title}
                    {proj.techStack ? (
                      <Text style={styles.minimalItemCompany}> · {proj.techStack}</Text>
                    ) : null}
                  </Text>
                  {proj.duration ? (
                    <Text style={styles.minimalDuration}>{proj.duration}</Text>
                  ) : null}
                </View>
                <ProjectLinkBadge url={proj.link} style={styles.minimalSubMeta} />
                {proj.points && proj.points.length > 0
                  ? proj.points.map((pt, idx) => (
                      <BulletItem
                        key={idx}
                        text={pt}
                        bulletSymbol="—"
                        bulletColor="#71717a"
                        textColor="#3f3f46"
                        fontSize={10.5}
                      />
                    ))
                  : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'skills':
        return visibility.showSkills !== false && (skillGroups.length > 0 || skills.length > 0) ? (
          <View key="skills" style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>CORE SKILLS</Text>
            {skillGroups.length > 0 ? (
              skillGroups.map((sg) => (
                <View key={sg.id} style={styles.atsSkillGroupRow}>
                  <Text style={[styles.atsSkillCategory, { color: '#18181b', fontSize: 10.5 }]}>
                    {sg.category}:{' '}
                  </Text>
                  <Text style={[styles.minimalBody, { flex: 1 }]}>{sg.skills}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.minimalBody}>{skills.map((s) => s.name).join(', ')}</Text>
            )}
          </View>
        ) : null;

      case 'education':
        return visibility.showEducation !== false && education.length > 0 ? (
          <View key="education" style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>EDUCATION</Text>
            {education.map((edu, idx) => (
              <View key={edu.id || idx} style={{ marginBottom: 6 }}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.minimalItemRole}>{edu.qualification}</Text>
                  <Text style={styles.minimalDuration}>{edu.year}</Text>
                </View>
                <Text style={styles.minimalSubMeta}>
                  {edu.board}
                  {edu.percentage ? `  •  ${edu.percentage}` : ''}
                </Text>
              </View>
            ))}
          </View>
        ) : null;

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0 ? (
          <View key="certifications" style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>CERTIFICATIONS</Text>
            {certifications.map((c) => (
              <BulletItem
                key={c.id}
                text={`**${c.name}**${c.issuer ? ` – ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`}
                bulletSymbol="—"
                bulletColor="#71717a"
                textColor="#3f3f46"
                fontSize={10.5}
                linkUrl={c.link}
                linkLabel="Certificate"
              />
            ))}
          </View>
        ) : null;

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0 ? (
          <View key="achievements" style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>ACHIEVEMENTS</Text>
            {achievements.map((a) => (
              <BulletItem
                key={a.id}
                text={a.text}
                bulletSymbol="—"
                bulletColor="#71717a"
                textColor="#3f3f46"
                fontSize={10.5}
              />
            ))}
          </View>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <View style={styles.paperSheet}>
      <View style={styles.minimalHeader}>
        <Text style={styles.minimalName}>{personal.fullName || 'Candidate Name'}</Text>
        {data.jobTitle ? <Text style={styles.minimalRole}>{data.jobTitle}</Text> : null}
        <InlineContactLine
          parts={contactParts}
          separator="   •   "
          style={styles.minimalContact}
        />
        <View style={styles.minimalThinDivider} />
      </View>

      {order.map((key) => renderSection(key))}

      {customSections.map((sec) =>
        sec.title || sec.content ? (
          <View key={sec.id} style={styles.minimalSection}>
            <Text style={styles.minimalTitle}>
              {(sec.title || 'ADDITIONAL').toUpperCase()}
            </Text>
            <FormattedText text={sec.content} style={styles.minimalBody} />
          </View>
        ) : null
      )}
    </View>
  );
};

/* =====================================================================
   TEMPLATE 5: TECH MODERN (Software & DevOps)
   ===================================================================== */
export const TechCompactTemplate: React.FC<TemplateRendererProps> = ({ data }) => {
  const {
    personal,
    visibility = {},
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
    customSections = [],
  } = data;

  const order = getSectionOrder(sectionOrder);
  const contactParts = buildHeaderContactParts(data, false);

  const renderSectionHeader = (title: string) => (
    <View style={styles.techSecHeaderWrap}>
      <Text style={styles.techSecTitle}>{title}</Text>
    </View>
  );

  const renderSection = (secKey: string) => {
    switch (secKey) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective ? (
          <View key="summary" style={styles.techSection}>
            {renderSectionHeader('SUMMARY')}
            <FormattedText text={personal.objective} style={styles.techBodyText} />
          </View>
        ) : null;

      case 'skills':
        return visibility.showSkills !== false && (skillGroups.length > 0 || skills.length > 0) ? (
          <View key="skills" style={styles.techSection}>
            {renderSectionHeader('SKILLS & TECH STACK')}
            {skillGroups.length > 0 ? (
              <View style={{ marginBottom: skills.length > 0 ? 6 : 0 }}>
                {skillGroups.map((sg) => (
                  <View key={sg.id} style={styles.atsSkillGroupRow}>
                    <Text style={[styles.atsSkillCategory, { color: '#1e1b4b', fontSize: 10.5 }]}>
                      {sg.category}:{' '}
                    </Text>
                    <Text style={[styles.atsSkillList, { fontSize: 10.5 }]}>{sg.skills}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            {skills.length > 0 ? (
              <View style={styles.techSkillChipsRow}>
                {skills.map((s) => (
                  <View key={s.id} style={styles.techChip}>
                    <Text style={styles.techChipText}>{s.name}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null;

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0 ? (
          <View key="experience" style={styles.techSection}>
            {renderSectionHeader('ENGINEERING EXPERIENCE')}
            {experience.map((exp) => (
              <View key={exp.id} style={styles.techExpCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.techItemTitle}>
                    {exp.role || ''}
                    {exp.company ? ` @ ${exp.company}` : ''}
                  </Text>
                  {exp.duration ? (
                    <Text style={styles.techDuration}>{exp.duration}</Text>
                  ) : null}
                </View>
                {exp.location ? <Text style={styles.techMetaLine}>{exp.location}</Text> : null}
                {exp.points && exp.points.length > 0 ? (
                  exp.points.map((pt, idx) => (
                    <BulletItem
                      key={idx}
                      text={pt}
                      bulletSymbol="▸"
                      bulletColor="#4f46e5"
                      textColor="#1f2937"
                      fontSize={10.5}
                    />
                  ))
                ) : exp.description ? (
                  <FormattedText text={exp.description} style={styles.techBodyText} />
                ) : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0 ? (
          <View key="projects" style={styles.techSection}>
            {renderSectionHeader('TECHNICAL PROJECTS')}
            {projects.map((proj) => (
              <View key={proj.id} style={styles.techExpCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={[styles.techItemTitle, { color: '#111827' }]}>{proj.title}</Text>
                  {proj.duration ? (
                    <Text style={styles.techDuration}>{proj.duration}</Text>
                  ) : null}
                </View>
                {proj.techStack ? (
                  <Text style={styles.techStackLine}>[{proj.techStack}]</Text>
                ) : null}
                <ProjectLinkBadge url={proj.link} />
                {proj.points && proj.points.length > 0
                  ? proj.points.map((pt, idx) => (
                      <BulletItem
                        key={idx}
                        text={pt}
                        bulletSymbol="▸"
                        bulletColor="#4f46e5"
                        textColor="#1f2937"
                        fontSize={10.5}
                      />
                    ))
                  : null}
              </View>
            ))}
          </View>
        ) : null;

      case 'education':
        return visibility.showEducation !== false && education.length > 0 ? (
          <View key="education" style={styles.techSection}>
            {renderSectionHeader('EDUCATION')}
            {education.map((edu, idx) => (
              <View key={edu.id || idx} style={{ marginBottom: 5 }}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.techEduDegree}>{edu.qualification}</Text>
                  <Text style={styles.techDuration}>{edu.year}</Text>
                </View>
                <Text style={styles.techMetaLine}>
                  {edu.board}
                  {edu.percentage ? `  •  ${edu.percentage}` : ''}
                </Text>
              </View>
            ))}
          </View>
        ) : null;

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0 ? (
          <View key="certifications" style={styles.techSection}>
            {renderSectionHeader('CERTIFICATIONS')}
            {certifications.map((c) => (
              <BulletItem
                key={c.id}
                text={`**${c.name}**${c.issuer ? ` – ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`}
                bulletSymbol="▸"
                bulletColor="#4f46e5"
                textColor="#1f2937"
                fontSize={10.5}
                linkUrl={c.link}
                linkLabel="Certificate"
              />
            ))}
          </View>
        ) : null;

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0 ? (
          <View key="achievements" style={styles.techSection}>
            {renderSectionHeader('ACHIEVEMENTS')}
            {achievements.map((a) => (
              <BulletItem
                key={a.id}
                text={a.text}
                bulletSymbol="▸"
                bulletColor="#4f46e5"
                textColor="#1f2937"
                fontSize={10.5}
              />
            ))}
          </View>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <View style={styles.paperSheet}>
      <View style={styles.techHeader}>
        <Text style={styles.techName}>{personal.fullName || 'Candidate Name'}</Text>
        {data.jobTitle ? <Text style={styles.techRoleBadge}>{data.jobTitle}</Text> : null}
        <InlineContactLine
          parts={contactParts}
          separator="  |  "
          style={styles.techContactLine}
        />
      </View>

      {order.map((key) => renderSection(key))}

      {customSections.map((sec) =>
        sec.title || sec.content ? (
          <View key={sec.id} style={styles.techSection}>
            {renderSectionHeader((sec.title || 'ADDITIONAL').toUpperCase())}
            <FormattedText text={sec.content} style={styles.techBodyText} />
          </View>
        ) : null
      )}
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
      return <MinimalTemplate data={data} />;
    case 'tech_compact':
      return <TechCompactTemplate data={data} />;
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
    gap: 8,
  },
  linkSubText: {
    fontSize: 9.5,
    color: '#2563eb',
    textDecorationLine: 'underline',
    fontWeight: '600',
    marginBottom: 2,
  },
  inlineLink: {
    color: '#2563eb',
    textDecorationLine: 'underline',
    fontWeight: '600',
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
    textAlign: 'center',
  },
  atsJobTitle: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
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
    flex: 1,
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
    flex: 1,
  },
  atsBoardName: {
    fontSize: 10.5,
    fontStyle: 'italic',
    color: '#374151',
    flex: 1,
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
    flex: 1,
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

  // Minimalist Clean
  minimalHeader: {
    marginBottom: 12,
  },
  minimalName: {
    fontSize: 23,
    fontWeight: '300',
    color: '#09090b',
    letterSpacing: -0.4,
  },
  minimalRole: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#52525b',
    marginTop: 2,
  },
  minimalContact: {
    fontSize: 9.5,
    color: '#71717a',
    marginTop: 5,
  },
  minimalThinDivider: {
    height: 1,
    backgroundColor: '#e4e4e7',
    marginTop: 10,
  },
  minimalSection: {
    marginBottom: 12,
  },
  minimalTitle: {
    fontSize: 9.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: '#71717a',
    marginBottom: 5,
  },
  minimalBody: {
    fontSize: 10.5,
    color: '#3f3f46',
    lineHeight: 16,
  },
  minimalItemRole: {
    fontSize: 11,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  minimalItemCompany: {
    fontWeight: '400',
    color: '#6b7280',
  },
  minimalDuration: {
    fontSize: 9.5,
    color: '#9ca3af',
  },
  minimalSubMeta: {
    fontSize: 9.5,
    color: '#6b7280',
    marginTop: 1,
    marginBottom: 2,
  },

  // Tech Modern
  techHeader: {
    borderLeftWidth: 4,
    borderLeftColor: '#4f46e5',
    paddingLeft: 12,
    marginBottom: 14,
  },
  techName: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1e1b4b',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  techRoleBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4f46e5',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  techContactLine: {
    fontSize: 9.5,
    color: '#4b5563',
    marginTop: 4,
  },
  techSection: {
    marginBottom: 11,
  },
  techSecHeaderWrap: {
    borderBottomWidth: 1.5,
    borderBottomColor: '#e0e7ff',
    paddingBottom: 2,
    marginBottom: 6,
  },
  techSecTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#4f46e5',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  techBodyText: {
    fontSize: 10.5,
    color: '#1f2937',
    lineHeight: 15.5,
  },
  techSkillChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  techChip: {
    backgroundColor: '#eef2ff',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  techChipText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#4338ca',
  },
  techExpCard: {
    marginBottom: 8,
  },
  techItemTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1e1b4b',
    flex: 1,
  },
  techDuration: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#4f46e5',
  },
  techStackLine: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#4f46e5',
    marginTop: 1,
    marginBottom: 2,
  },
  techEduDegree: {
    fontSize: 11,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  techMetaLine: {
    fontSize: 9.5,
    color: '#4b5563',
    marginTop: 1,
  },
});
