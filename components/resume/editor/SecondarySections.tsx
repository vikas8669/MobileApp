import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ResumeData,
  Project,
  Education,
  Certification,
  CustomSection,
} from '@/types/resume';
import { DatePickerModal } from '@/components/resume/DatePickerModal';
import {
  SmallField,
  FieldRow,
  QuickChips,
  SectionControlBar,
  ItemCardShell,
  BulletPointsEditor,
  TagListEditor,
  moveArrayItem,
} from './EditorPrimitives';
import { OrderableSectionEditorProps, SectionEditorProps } from './PrimarySections';

/* =====================================================================
   5. PROJECTS SECTION
   ===================================================================== */

const TECH_STACK_CHIPS = ['React', 'React Native', 'TypeScript', 'Node.js', 'Python', 'MongoDB', 'SQL'];
const PROJECT_STARTERS = [
  'Designed and built responsive UI with ...',
  'Reduced load / API latency by **40%** using ...',
  'Integrated authentication, database, and PDF export',
];

export const ProjectsSectionEditor: React.FC<OrderableSectionEditorProps> = ({
  data,
  onChange,
  sectionOrder,
  onMoveSection,
  onToggleVisibility,
}) => {
  const visibility = data.visibility || {};
  const isVisible = visibility.showProjects !== false;
  const list = data.projects || [];

  const updateProject = (idx: number, patch: Partial<Project>) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, projects: next });
  };

  const addProject = () => {
    const newProj: Project = {
      id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      techStack: '',
      duration: '',
      link: '',
      points: [''],
    };
    onChange({ ...data, projects: [...list, newProj] });
  };

  const toggleTechChip = (idx: number, chip: string) => {
    const current = (list[idx].techStack || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((x) => x.toLowerCase() === chip.toLowerCase());
    const nextArr = exists
      ? current.filter((x) => x.toLowerCase() !== chip.toLowerCase())
      : [...current, chip];
    updateProject(idx, { techStack: nextArr.join(', ') });
  };

  return (
    <View>
      <SectionControlBar
        sectionKey="projects"
        title="Projects"
        isVisible={isVisible}
        sectionOrder={sectionOrder}
        onMove={onMoveSection}
        onToggleVisibility={() => onToggleVisibility('showProjects')}
      />

      {list.map((proj, idx) => {
        const currentTechList = (proj.techStack || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        return (
          <ItemCardShell
            key={proj.id || idx}
            title={proj.title || `Project #${idx + 1}`}
            subtitle={[proj.techStack, proj.duration].filter(Boolean).join(' • ')}
            index={idx}
            total={list.length}
            defaultExpanded={idx === 0 || !proj.title}
            onMoveUp={() =>
              onChange({ ...data, projects: moveArrayItem(list, idx, 'up') })
            }
            onMoveDown={() =>
              onChange({ ...data, projects: moveArrayItem(list, idx, 'down') })
            }
            onDelete={() =>
              onChange({ ...data, projects: list.filter((_, i) => i !== idx) })
            }
          >
            <SmallField
              label="Project Title"
              required
              value={proj.title}
              placeholder="e.g. AI Resume Builder"
              onChangeText={(v) => updateProject(idx, { title: v })}
            />

            <FieldRow>
              <SmallField
                label="Duration / Year"
                value={proj.duration || ''}
                placeholder="e.g. 2026 / 3 Months"
                containerStyle={{ flex: 0.9 }}
                onChangeText={(v) => updateProject(idx, { duration: v })}
              />
              <SmallField
                label="Project / GitHub Link"
                value={proj.link || ''}
                placeholder="https://github.com/..."
                autoCapitalize="none"
                keyboardType="url"
                containerStyle={{ flex: 1.3 }}
                onChangeText={(v) => updateProject(idx, { link: v })}
              />
            </FieldRow>

            <SmallField
              label="Tech Stack / Tools"
              value={proj.techStack || ''}
              placeholder="e.g. React Native, Node.js, MongoDB"
              onChangeText={(v) => updateProject(idx, { techStack: v })}
            />
            <QuickChips
              label="Tap to Add/Remove Tech:"
              options={TECH_STACK_CHIPS}
              selected={currentTechList}
              onSelect={(chip) => toggleTechChip(idx, chip)}
              prefixIcon="add-circle-outline"
            />

            <BulletPointsEditor
              title="Project Highlights (1 small field per point)"
              points={proj.points || []}
              placeholderPrefix="Highlight"
              addButtonLabel="Add Project Point"
              starterChips={PROJECT_STARTERS}
              onChange={(nextPoints) => updateProject(idx, { points: nextPoints })}
            />
          </ItemCardShell>
        );
      })}

      <TouchableOpacity style={styles.addBtn} onPress={addProject}>
        <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
        <Text style={styles.addBtnText}>Add Project</Text>
      </TouchableOpacity>
    </View>
  );
};

/* =====================================================================
   6. EDUCATION SECTION
   ===================================================================== */

const DEGREE_CHIPS = [
  '10th (High School)',
  '12th (Intermediate)',
  'Diploma',
  'B.Tech / B.E.',
  'B.Sc',
  'B.Com',
  'B.A',
  'M.Tech / MCA',
  'MBA',
];

export const EducationSectionEditor: React.FC<OrderableSectionEditorProps> = ({
  data,
  onChange,
  sectionOrder,
  onMoveSection,
  onToggleVisibility,
}) => {
  const visibility = data.visibility || {};
  const isVisible = visibility.showEducation !== false;
  const list = data.education || [];

  const updateEdu = (idx: number, patch: Partial<Education>) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, education: next });
  };

  const addEdu = () => {
    const newEdu: Education = {
      id: `edu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      qualification: '',
      board: '',
      year: '',
      percentage: '',
      isPursuing: false,
    };
    onChange({ ...data, education: [...list, newEdu] });
  };

  return (
    <View>
      <SectionControlBar
        sectionKey="education"
        title="Academic Qualifications"
        isVisible={isVisible}
        sectionOrder={sectionOrder}
        onMove={onMoveSection}
        onToggleVisibility={() => onToggleVisibility('showEducation')}
      />

      {list.map((edu, idx) => (
        <ItemCardShell
          key={edu.id || idx}
          title={edu.qualification || `Qualification #${idx + 1}`}
          subtitle={[edu.board, edu.year, edu.percentage].filter(Boolean).join(' • ')}
          index={idx}
          total={list.length}
          defaultExpanded={idx === 0 || !edu.qualification}
          onMoveUp={() =>
            onChange({ ...data, education: moveArrayItem(list, idx, 'up') })
          }
          onMoveDown={() =>
            onChange({ ...data, education: moveArrayItem(list, idx, 'down') })
          }
          onDelete={() =>
            onChange({ ...data, education: list.filter((_, i) => i !== idx) })
          }
        >
          <QuickChips
            label="Quick Select Degree / Class:"
            options={DEGREE_CHIPS}
            selected={edu.qualification}
            onSelect={(deg) => updateEdu(idx, { qualification: deg })}
          />

          <SmallField
            label="Course / Degree / Class"
            required
            value={edu.qualification}
            placeholder="e.g. B.Tech Computer Science / 12th"
            onChangeText={(v) => updateEdu(idx, { qualification: v })}
          />

          <SmallField
            label="School / College / University / Board"
            value={edu.board}
            placeholder="e.g. CBSE Board / AKTU"
            onChangeText={(v) => updateEdu(idx, { board: v })}
          />

          <FieldRow>
            <SmallField
              label="Passing Year"
              value={edu.year}
              placeholder={edu.isPursuing ? 'Expected 2026' : 'e.g. 2024'}
              containerStyle={{ flex: 1 }}
              onChangeText={(v) => updateEdu(idx, { year: v })}
            />
            <SmallField
              label="% / CGPA"
              value={edu.percentage}
              placeholder="e.g. 8.4 CGPA / 88%"
              containerStyle={{ flex: 1 }}
              onChangeText={(v) => updateEdu(idx, { percentage: v })}
            />
          </FieldRow>

          <View style={styles.switchRowCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchRowTitle}>Currently Pursuing</Text>
              <Text style={styles.switchRowSub}>
                Enable if you are still studying this course
              </Text>
            </View>
            <Switch
              value={Boolean(edu.isPursuing)}
              onValueChange={(val) =>
                updateEdu(idx, {
                  isPursuing: val,
                  year: val && !edu.year ? 'Pursuing' : edu.year === 'Pursuing' && !val ? '' : edu.year,
                })
              }
              trackColor={{ false: '#cbd5e1', true: '#2563eb' }}
              thumbColor="#ffffff"
            />
          </View>
        </ItemCardShell>
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={addEdu}>
        <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
        <Text style={styles.addBtnText}>Add Qualification</Text>
      </TouchableOpacity>
    </View>
  );
};

/* =====================================================================
   7. CERTIFICATIONS SECTION
   ===================================================================== */

export const CertificationsSectionEditor: React.FC<OrderableSectionEditorProps> = ({
  data,
  onChange,
  sectionOrder,
  onMoveSection,
  onToggleVisibility,
}) => {
  const visibility = data.visibility || {};
  const isVisible = visibility.showCertifications !== false;
  const list = data.certifications || [];

  const updateCert = (idx: number, patch: Partial<Certification>) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, certifications: next });
  };

  const addCert = () => {
    const newCert: Certification = {
      id: `cert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      issuer: '',
      date: '',
      link: '',
    };
    onChange({ ...data, certifications: [...list, newCert] });
  };

  return (
    <View>
      <SectionControlBar
        sectionKey="certifications"
        title="Certifications"
        isVisible={isVisible}
        sectionOrder={sectionOrder}
        onMove={onMoveSection}
        onToggleVisibility={() => onToggleVisibility('showCertifications')}
      />

      {list.map((cert, idx) => (
        <ItemCardShell
          key={cert.id || idx}
          title={cert.name || `Certification #${idx + 1}`}
          subtitle={[cert.issuer, cert.date].filter(Boolean).join(' • ')}
          index={idx}
          total={list.length}
          defaultExpanded={idx === 0 || !cert.name}
          onMoveUp={() =>
            onChange({ ...data, certifications: moveArrayItem(list, idx, 'up') })
          }
          onMoveDown={() =>
            onChange({ ...data, certifications: moveArrayItem(list, idx, 'down') })
          }
          onDelete={() =>
            onChange({ ...data, certifications: list.filter((_, i) => i !== idx) })
          }
        >
          <SmallField
            label="Certificate / Course Name"
            required
            value={cert.name}
            placeholder="e.g. AWS Certified Cloud Practitioner"
            onChangeText={(v) => updateCert(idx, { name: v })}
          />

          <FieldRow>
            <SmallField
              label="Issued By"
              value={cert.issuer || ''}
              placeholder="e.g. Coursera / AWS"
              containerStyle={{ flex: 1.4 }}
              onChangeText={(v) => updateCert(idx, { issuer: v })}
            />
            <SmallField
              label="Year / Date"
              value={cert.date || ''}
              placeholder="e.g. 2025"
              containerStyle={{ flex: 0.8 }}
              onChangeText={(v) => updateCert(idx, { date: v })}
            />
          </FieldRow>

          <SmallField
            label="Credential Link (Optional)"
            value={cert.link || ''}
            placeholder="https://..."
            autoCapitalize="none"
            keyboardType="url"
            onChangeText={(v) => updateCert(idx, { link: v })}
          />
        </ItemCardShell>
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={addCert}>
        <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
        <Text style={styles.addBtnText}>Add Certification</Text>
      </TouchableOpacity>
    </View>
  );
};

/* =====================================================================
   8. ACHIEVEMENTS & HONORS SECTION
   ===================================================================== */

const ACHIEVEMENT_STARTERS = [
  'Winner - Hackathon / Competition 2025',
  'Awarded **Best Performer** for ...',
  'Ranked top **5%** among ... participants',
];

export const AchievementsSectionEditor: React.FC<OrderableSectionEditorProps> = ({
  data,
  onChange,
  sectionOrder,
  onMoveSection,
  onToggleVisibility,
}) => {
  const visibility = data.visibility || {};
  const isVisible = visibility.showAchievements !== false;
  const list = data.achievements || [];

  return (
    <View>
      <SectionControlBar
        sectionKey="achievements"
        title="Achievements &amp; Honors"
        isVisible={isVisible}
        sectionOrder={sectionOrder}
        onMove={onMoveSection}
        onToggleVisibility={() => onToggleVisibility('showAchievements')}
      />

      <BulletPointsEditor
        title="Achievements (1 small field per item)"
        points={list.map((a) => a.text)}
        placeholderPrefix="Achievement"
        addButtonLabel="Add Achievement"
        starterChips={ACHIEVEMENT_STARTERS}
        onChange={(nextTexts) =>
          onChange({
            ...data,
            achievements: nextTexts.map((text, i) => ({
              id: list[i]?.id || `ach_${Date.now()}_${i}`,
              text,
            })),
          })
        }
      />
    </View>
  );
};

/* =====================================================================
   9. CUSTOM / EXTRA SECTIONS (Hobbies, Strengths, References, etc.)
   ===================================================================== */

const CUSTOM_SECTION_PRESETS: { title: string; content: string }[] = [
  { title: 'KEY STRENGTHS', content: 'Quick learner and adaptable\nStrong problem-solving skills\nTeam player' },
  { title: 'HOBBIES & INTERESTS', content: 'Reading tech blogs\nPlaying chess\nVolunteering' },
  { title: 'VOLUNTEERING', content: 'Organized college tech workshop for 100+ students' },
  { title: 'REFERENCES', content: 'Available upon request' },
];

export const CustomSectionsEditor: React.FC<SectionEditorProps> = ({ data, onChange }) => {
  const list = data.customSections || [];

  const updateCustom = (idx: number, patch: Partial<CustomSection>) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, customSections: next });
  };

  const addCustom = (title = '', content = '') => {
    const newSec: CustomSection = {
      id: `csec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      content,
    };
    onChange({ ...data, customSections: [...list, newSec] });
  };

  return (
    <View>
      <Text style={styles.sectionHeading}>Extra / Custom Sections</Text>
      <Text style={styles.sectionSub}>
        Add Strengths, Hobbies, Volunteering, or References with easy line-by-line fields.
      </Text>

      <QuickChips
        label="Quick Add Section:"
        options={CUSTOM_SECTION_PRESETS.map((p) => p.title)}
        onSelect={(title) => {
          const preset = CUSTOM_SECTION_PRESETS.find((p) => p.title === title);
          addCustom(preset?.title || title, preset?.content || '');
        }}
        prefixIcon="add-circle-outline"
      />

      <View style={{ marginTop: 10 }}>
        {list.map((sec, idx) => {
          const lines = sec.content ? sec.content.split('\n') : [];

          return (
            <ItemCardShell
              key={sec.id || idx}
              title={sec.title || `Custom Section #${idx + 1}`}
              subtitle={lines.filter(Boolean).length > 0 ? `${lines.filter(Boolean).length} lines` : 'Empty'}
              index={idx}
              total={list.length}
              defaultExpanded={idx === 0 || !sec.title}
              onMoveUp={() =>
                onChange({ ...data, customSections: moveArrayItem(list, idx, 'up') })
              }
              onMoveDown={() =>
                onChange({ ...data, customSections: moveArrayItem(list, idx, 'down') })
              }
              onDelete={() =>
                onChange({ ...data, customSections: list.filter((_, i) => i !== idx) })
              }
            >
              <SmallField
                label="Section Heading"
                required
                value={sec.title}
                placeholder="e.g. KEY STRENGTHS / HOBBIES"
                onChangeText={(v) => updateCustom(idx, { title: v })}
              />

              <BulletPointsEditor
                title="Section Lines / Points (1 small field per line)"
                points={lines}
                placeholderPrefix="Line"
                addButtonLabel="Add Line"
                onChange={(nextLines) => updateCustom(idx, { content: nextLines.join('\n') })}
              />
            </ItemCardShell>
          );
        })}
      </View>

      <TouchableOpacity style={styles.addBtn} onPress={() => addCustom('', '')}>
        <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
        <Text style={styles.addBtnText}>Add Blank Custom Section</Text>
      </TouchableOpacity>
    </View>
  );
};

/* =====================================================================
   10. BIO-DATA & DECLARATION SECTION (Calendar DOB + Chips + Languages)
   ===================================================================== */

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const MARITAL_OPTIONS = ['Unmarried', 'Married', 'Other'];
const NATIONALITY_OPTIONS = ['Indian', 'Other'];
const POPULAR_LANGUAGES = ['English', 'Hindi', 'Punjabi', 'Marathi', 'Tamil', 'Telugu', 'Bengali', 'Gujarati'];
const STANDARD_DECLARATION =
  'I hereby declare that the above information given by me is true to best of my Knowledge.';

export const BioDataSectionEditor: React.FC<SectionEditorProps> = ({ data, onChange }) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const visibility = data.visibility || {};
  const showPersonalSection = visibility.showPersonalSection !== false;

  const updatePersonal = (field: keyof ResumeData['personal'], value: string) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        [field]: value,
      },
    });
  };

  const toggleBioSection = (val: boolean) => {
    onChange({
      ...data,
      visibility: {
        ...visibility,
        showPersonalSection: val,
        showFatherName: val,
      },
    });
  };

  const languageItems = (data.personal.languages || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <View>
      <View style={styles.switchRowCard}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={styles.switchRowTitle}>Show Personal Bio-Data</Text>
          <Text style={styles.switchRowSub}>
            Included in Traditional Standard format for government &amp; formal applications.
          </Text>
        </View>
        <Switch
          value={showPersonalSection}
          onValueChange={toggleBioSection}
          trackColor={{ false: '#cbd5e1', true: '#2563eb' }}
          thumbColor="#ffffff"
        />
      </View>

      <SmallField
        label="Father's Name"
        value={data.personal.fatherName || ''}
        placeholder="e.g. Shri Rajesh Kumar"
        autoCapitalize="words"
        allowClear
        onChangeText={(v) => updatePersonal('fatherName', v)}
      />

      <FieldRow>
        <SmallField
          label="Date of Birth"
          value={data.personal.dob || ''}
          placeholder="YYYY-MM-DD"
          rightActionLabel="Pick Date"
          onRightAction={() => setShowDatePicker(true)}
          containerStyle={{ flex: 1.15 }}
          onChangeText={(v) => updatePersonal('dob', v)}
        />
        <SmallField
          label="Nationality"
          value={data.personal.nationality || ''}
          placeholder="Indian"
          containerStyle={{ flex: 0.85 }}
          onChangeText={(v) => updatePersonal('nationality', v)}
        />
      </FieldRow>

      <QuickChips
        options={NATIONALITY_OPTIONS}
        selected={data.personal.nationality || ''}
        onSelect={(nat) => updatePersonal('nationality', nat)}
      />

      <QuickChips
        label="Gender"
        options={GENDER_OPTIONS}
        selected={data.personal.gender || ''}
        onSelect={(g) => updatePersonal('gender', g)}
      />

      <QuickChips
        label="Marital Status"
        options={MARITAL_OPTIONS}
        selected={data.personal.maritalStatus || ''}
        onSelect={(m) => updatePersonal('maritalStatus', m)}
      />

      <View style={styles.subBlock}>
        <TagListEditor
          label="Languages Known"
          items={languageItems}
          placeholder="Type language (e.g. English) & Add"
          suggestions={POPULAR_LANGUAGES}
          onChange={(nextLangs) => updatePersonal('languages', nextLangs.join(', '))}
        />
      </View>

      <FieldRow style={{ marginTop: 6 }}>
        <SmallField
          label="Place"
          value={data.personal.place || ''}
          placeholder="e.g. Noida"
          containerStyle={{ flex: 1 }}
          onChangeText={(v) => updatePersonal('place', v)}
        />
        <SmallField
          label="Date"
          value={data.personal.date || ''}
          placeholder="YYYY-MM-DD"
          rightActionLabel="Today"
          onRightAction={() =>
            updatePersonal('date', new Date().toISOString().split('T')[0])
          }
          containerStyle={{ flex: 1 }}
          onChangeText={(v) => updatePersonal('date', v)}
        />
      </FieldRow>

      <SmallField
        label="Declaration"
        value={data.personal.declaration ?? ''}
        placeholder="I hereby declare that the above information..."
        multiline
        numberOfLines={3}
        rightActionLabel="Use Standard"
        onRightAction={() => updatePersonal('declaration', STANDARD_DECLARATION)}
        onChangeText={(v) => updatePersonal('declaration', v)}
      />

      {showDatePicker ? (
        <DatePickerModal
          visible
          title="Select Date of Birth"
          initialDate={data.personal.dob}
          onConfirm={(dateString: string) => {
            updatePersonal('dob', dateString);
            setShowDatePicker(false);
          }}
          onCancel={() => setShowDatePicker(false)}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  sectionSub: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 17,
    marginBottom: 4,
  },
  subBlock: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#93c5fd',
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    paddingVertical: 10,
    marginTop: 6,
  },
  addBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2563eb',
  },
  switchRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10,
    marginBottom: 4,
  },
  switchRowTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  switchRowSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
    lineHeight: 15,
  },
});
