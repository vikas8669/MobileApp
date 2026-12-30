import React, { useState, useRef } from 'react';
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
  Experience,
  SkillGroup,
  CustomLink,
} from '@/types/resume';
import {
  SmallField,
  FieldRow,
  QuickChips,
  SectionControlBar,
  ItemCardShell,
  BulletPointsEditor,
  TagListEditor,
  useSyncedSplitPair,
  splitAddress,
  joinAddress,
  splitDuration,
  joinDuration,
  applyBoldFormatting,
  moveArrayItem,
} from './EditorPrimitives';

export interface SectionEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
}

export interface OrderableSectionEditorProps extends SectionEditorProps {
  sectionOrder: string[];
  onMoveSection: (secKey: string, direction: 'up' | 'down') => void;
  onToggleVisibility: (visKey: string) => void;
}

/* =====================================================================
   1. HEADER & CONTACT SECTION
   ===================================================================== */

const HEADING_OPTIONS = ['RESUME', 'CURRICULUM VITAE', 'BIO-DATA'];
const ROLE_SUGGESTIONS = [
  'Software Engineer',
  'Full Stack Developer',
  'Data Entry Operator',
  'Accountant',
  'Sales Executive',
  'Office Assistant',
];

export const HeaderSectionEditor: React.FC<SectionEditorProps> = ({ data, onChange }) => {
  const visibility = data.visibility || {};
  const links = data.personal.customLinks || [];

  const addressPair = useSyncedSplitPair(
    data.personal.address || '',
    (val) => {
      const { city, region } = splitAddress(val);
      return [city, region];
    },
    joinAddress
  );

  const updatePersonal = (field: keyof ResumeData['personal'], value: string) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        [field]: value,
      },
    });
  };

  const toggleContactVis = (visKey: 'showPhone' | 'showEmail' | 'showAddress') => {
    const current = visibility[visKey] !== false;
    onChange({
      ...data,
      visibility: {
        ...visibility,
        [visKey]: !current,
      },
    });
  };

  const addLink = (label = '', url = '') => {
    const nextLink: CustomLink = {
      id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label,
      url,
    };
    onChange({
      ...data,
      personal: {
        ...data.personal,
        customLinks: [...links, nextLink],
      },
    });
  };

  const updateLink = (idx: number, patch: Partial<CustomLink>) => {
    const next = [...links];
    next[idx] = { ...next[idx], ...patch };
    onChange({
      ...data,
      personal: {
        ...data.personal,
        customLinks: next,
      },
    });
  };

  const removeLink = (idx: number) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        customLinks: links.filter((_, i) => i !== idx),
      },
    });
  };

  return (
    <View>
      <Text style={styles.sectionHeading}>Contact &amp; Header Info</Text>

      <QuickChips
        label="Document Heading (Traditional Layout)"
        options={HEADING_OPTIONS}
        selected={data.headerTitle || 'RESUME'}
        onSelect={(opt) => onChange({ ...data, headerTitle: opt })}
      />

      <SmallField
        label="Full Name"
        required
        value={data.personal.fullName}
        placeholder="e.g. Vikas Kumar"
        autoCapitalize="words"
        allowClear
        onChangeText={(v) => updatePersonal('fullName', v)}
      />

      <SmallField
        label="Target Job Title / Headline"
        value={data.jobTitle || ''}
        placeholder="e.g. Software Engineer / Accounts Executive"
        autoCapitalize="words"
        allowClear
        onChangeText={(v) => onChange({ ...data, jobTitle: v })}
      />
      <QuickChips
        options={ROLE_SUGGESTIONS}
        selected={data.jobTitle || ''}
        onSelect={(role) => onChange({ ...data, jobTitle: role })}
      />

      <SmallField
        label="Mobile Phone"
        required
        value={data.personal.phone}
        placeholder="+91 98765 43210"
        keyboardType="phone-pad"
        allowClear
        showVisibilityToggle
        isVisible={visibility.showPhone !== false}
        onToggleVisibility={() => toggleContactVis('showPhone')}
        onChangeText={(v) => updatePersonal('phone', v)}
      />

      <SmallField
        label="Email Address"
        value={data.personal.email}
        placeholder="youremail@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        allowClear
        showVisibilityToggle
        isVisible={visibility.showEmail !== false}
        onToggleVisibility={() => toggleContactVis('showEmail')}
        onChangeText={(v) => updatePersonal('email', v)}
      />

      <FieldRow>
        <SmallField
          label="City / Town"
          value={addressPair.first}
          placeholder="e.g. Noida"
          containerStyle={{ flex: 1 }}
          onFocus={addressPair.handleFocus}
          onBlur={addressPair.handleBlur}
          onChangeText={(nextCity) => {
            addressPair.setFirst(nextCity);
            updatePersonal('address', joinAddress(nextCity, addressPair.second));
          }}
        />
        <SmallField
          label="State / Country"
          value={addressPair.second}
          placeholder="e.g. UP, India"
          containerStyle={{ flex: 1 }}
          showVisibilityToggle
          isVisible={visibility.showAddress !== false}
          onToggleVisibility={() => toggleContactVis('showAddress')}
          onFocus={addressPair.handleFocus}
          onBlur={addressPair.handleBlur}
          onChangeText={(nextRegion) => {
            addressPair.setSecond(nextRegion);
            updatePersonal('address', joinAddress(addressPair.first, nextRegion));
          }}
        />
      </FieldRow>

      {/* Profile & Portfolio Links */}
      <View style={styles.subBlock}>
        <View style={styles.subBlockHeader}>
          <Text style={styles.subBlockTitle}>Profile &amp; Portfolio Links</Text>
          <View style={styles.quickLinkActions}>
            {!links.some((l) => l.label.toLowerCase() === 'linkedin') ? (
              <TouchableOpacity
                style={styles.miniActionPill}
                onPress={() => addLink('LinkedIn', 'https://linkedin.com/in/')}
              >
                <Text style={styles.miniActionText}>+ LinkedIn</Text>
              </TouchableOpacity>
            ) : null}
            {!links.some((l) => l.label.toLowerCase() === 'github') ? (
              <TouchableOpacity
                style={styles.miniActionPill}
                onPress={() => addLink('GitHub', 'https://github.com/')}
              >
                <Text style={styles.miniActionText}>+ GitHub</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {links.map((link, idx) => (
          <View key={link.id || idx} style={styles.linkCard}>
            <FieldRow style={{ alignItems: 'flex-end' }}>
              <SmallField
                label="Platform"
                value={link.label}
                placeholder="LinkedIn"
                containerStyle={{ flex: 0.85, marginTop: 0 }}
                onChangeText={(v) => updateLink(idx, { label: v })}
              />
              <SmallField
                label="URL / Handle"
                value={link.url}
                placeholder="https://..."
                autoCapitalize="none"
                keyboardType="url"
                containerStyle={{ flex: 1.5, marginTop: 0 }}
                onChangeText={(v) => updateLink(idx, { url: v })}
              />
              <TouchableOpacity
                style={styles.linkDeleteBtn}
                onPress={() => removeLink(idx)}
              >
                <Ionicons name="trash-outline" size={16} color="#ef4444" />
              </TouchableOpacity>
            </FieldRow>
          </View>
        ))}

        <TouchableOpacity style={styles.addBtn} onPress={() => addLink('Portfolio', '')}>
          <Ionicons name="link-outline" size={16} color="#2563eb" />
          <Text style={styles.addBtnText}>Add Link (LinkedIn, Portfolio, GitHub)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/* =====================================================================
   2. SUMMARY SECTION (Includes 3-Small-Field Quick Summary Builder)
   ===================================================================== */

const SUMMARY_TEMPLATES: { label: string; text: string }[] = [
  {
    label: 'Fresher',
    text: 'Motivated graduate with **strong analytical and communication skills**. Eager to apply academic knowledge, learn quickly, and contribute effectively to team goals.',
  },
  {
    label: 'Tech / IT',
    text: 'Detail-oriented developer experienced in building **scalable web and mobile applications**. Skilled in modern frameworks, clean architecture, and optimizing performance.',
  },
  {
    label: 'Office / Admin',
    text: 'Organized professional skilled in **MS Excel, data entry, and office coordination**. Known for accurate record keeping, time management, and reliable daily support.',
  },
  {
    label: 'Sales / Support',
    text: 'Customer-focused executive with strong **client communication and problem-solving skills**. Proven track record in achieving targets and ensuring high customer satisfaction.',
  },
];

export const SummarySectionEditor: React.FC<OrderableSectionEditorProps> = ({
  data,
  onChange,
  sectionOrder,
  onMoveSection,
  onToggleVisibility,
}) => {
  const visibility = data.visibility || {};
  const isVisible = visibility.showObjective !== false;
  const objective = data.personal.objective || '';

  const [builderOpen, setBuilderOpen] = useState(!objective.trim());
  const [roleDraft, setRoleDraft] = useState(data.jobTitle || '');
  const [expDraft, setExpDraft] = useState('');
  const [skillsDraft, setSkillsDraft] = useState('');
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });

  const updateObjective = (text: string) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        objective: text,
      },
    });
  };

  const handleBuildSummary = () => {
    const role = (roleDraft || data.jobTitle || 'professional').trim();
    const exp = expDraft.trim();
    const skills = skillsDraft.trim();
    const isFresher = /fresher|entry|student|intern/i.test(exp);

    const expPhrase = exp
      ? isFresher
        ? 'seeking an entry-level opportunity'
        : `with **${exp}** of hands-on experience`
      : 'focused on delivering quality work';
    const skillsPhrase = skills
      ? ` Proficient in **${skills}**.`
      : '';

    const generated = `Dedicated **${role}** ${expPhrase}.${skillsPhrase} Committed to continuous learning, accuracy, and driving measurable results.`;
    updateObjective(generated);
    setBuilderOpen(false);
  };

  const handleBoldSelection = () => {
    updateObjective(applyBoldFormatting(objective, selectionRef.current));
  };

  return (
    <View>
      <SectionControlBar
        sectionKey="summary"
        title="Professional Summary"
        isVisible={isVisible}
        sectionOrder={sectionOrder}
        onMove={onMoveSection}
        onToggleVisibility={() => onToggleVisibility('showObjective')}
      />

      {/* Toggleable Small-Field Quick Summary Builder */}
      <TouchableOpacity
        style={styles.helperToggleBar}
        onPress={() => setBuilderOpen((prev) => !prev)}
        activeOpacity={0.8}
      >
        <View style={styles.helperToggleLeft}>
          <Ionicons name="sparkles-outline" size={16} color="#2563eb" />
          <Text style={styles.helperToggleText}>Quick Summary Maker (Fill 3 Small Fields)</Text>
        </View>
        <Ionicons
          name={builderOpen ? 'chevron-up' : 'chevron-down'}
          size={16}
          color="#2563eb"
        />
      </TouchableOpacity>

      {builderOpen ? (
        <View style={styles.helperBox}>
          <FieldRow>
            <SmallField
              label="Target Role"
              value={roleDraft}
              placeholder="e.g. Accountant"
              containerStyle={{ flex: 1.2, marginTop: 0 }}
              onChangeText={setRoleDraft}
            />
            <SmallField
              label="Experience"
              value={expDraft}
              placeholder="e.g. 2 years / Fresher"
              containerStyle={{ flex: 1, marginTop: 0 }}
              onChangeText={setExpDraft}
            />
          </FieldRow>
          <SmallField
            label="Top 2–3 Skills / Strengths"
            value={skillsDraft}
            placeholder="e.g. Tally, MS Excel, GST Billing"
            onChangeText={setSkillsDraft}
          />
          <TouchableOpacity style={styles.buildSummaryBtn} onPress={handleBuildSummary}>
            <Ionicons name="flash" size={15} color="#ffffff" />
            <Text style={styles.buildSummaryBtnText}>Auto-Fill Summary</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <QuickChips
        label="Or Tap a Ready Starter:"
        options={SUMMARY_TEMPLATES.map((t) => t.label)}
        onSelect={(lbl) => {
          const found = SUMMARY_TEMPLATES.find((t) => t.label === lbl);
          if (found) updateObjective(found.text);
        }}
      />

      <SmallField
        label="Summary / Career Objective"
        value={objective}
        placeholder="Write or generate a concise 2–3 line career summary..."
        multiline
        numberOfLines={4}
        rightActionLabel="Bold Selected [B]"
        onRightAction={handleBoldSelection}
        onSelectionChange={(e) => {
          selectionRef.current = e.nativeEvent.selection;
        }}
        onChangeText={updateObjective}
        hint="Tip: Select any word above and tap Bold Selected [B] to highlight it."
      />
    </View>
  );
};

/* =====================================================================
   3. SKILLS SECTION (Tag Adder + Category Presets)
   ===================================================================== */

const POPULAR_SKILLS = [
  'MS Excel',
  'MS Word',
  'Tally Prime',
  'Data Entry',
  'Communication',
  'React',
  'TypeScript',
  'Node.js',
  'Python',
  'SQL',
  'Git',
  'Customer Support',
];

const CATEGORY_PRESETS: { category: string; skills: string }[] = [
  { category: 'Programming Languages', skills: 'TypeScript, JavaScript, Python, SQL' },
  { category: 'Frameworks & Tools', skills: 'React, React Native, Node.js, Git' },
  { category: 'Office & Software', skills: 'MS Excel, MS Word, Tally Prime, Google Sheets' },
  { category: 'Soft Skills', skills: 'Communication, Time Management, Teamwork' },
];

export const SkillsSectionEditor: React.FC<OrderableSectionEditorProps> = ({
  data,
  onChange,
  sectionOrder,
  onMoveSection,
  onToggleVisibility,
}) => {
  const visibility = data.visibility || {};
  const isVisible = visibility.showSkills !== false;
  const skillGroups = data.skillGroups || [];
  const individualSkillNames = (data.skills || []).map((s) => s.name);

  const handleIndividualSkillsChange = (names: string[]) => {
    onChange({
      ...data,
      skills: names.map((name, i) => ({ id: `skill_${i}_${name}`, name })),
    });
  };

  const addSkillGroup = (category = '', skills = '') => {
    const nextGroup: SkillGroup = {
      id: `sg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      skills,
    };
    onChange({ ...data, skillGroups: [...skillGroups, nextGroup] });
  };

  const updateGroup = (idx: number, patch: Partial<SkillGroup>) => {
    const next = [...skillGroups];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, skillGroups: next });
  };

  return (
    <View>
      <SectionControlBar
        sectionKey="skills"
        title="Skills &amp; Proficiencies"
        isVisible={isVisible}
        sectionOrder={sectionOrder}
        onMove={onMoveSection}
        onToggleVisibility={() => onToggleVisibility('showSkills')}
      />

      <View style={styles.infoBanner}>
        <Ionicons name="information-circle-outline" size={16} color="#2563eb" />
        <Text style={styles.infoBannerText}>
          Add quick skill tags below or group them by category (e.g. Languages, Tools).
        </Text>
      </View>

      {/* Individual Skill Tags */}
      <View style={styles.subBlock}>
        <Text style={styles.subBlockTitle}>Quick Skill Tags ({individualSkillNames.length})</Text>
        <TagListEditor
          items={individualSkillNames}
          placeholder="Type one skill (e.g. Excel) and tap Add"
          suggestions={POPULAR_SKILLS}
          onChange={handleIndividualSkillsChange}
        />
      </View>

      {/* Grouped Skill Categories */}
      <View style={styles.subBlock}>
        <Text style={styles.subBlockTitle}>Skill Categories ({skillGroups.length})</Text>
        <QuickChips
          label="Quick Add Category:"
          options={CATEGORY_PRESETS.map((p) => p.category)}
          onSelect={(cat) => {
            const preset = CATEGORY_PRESETS.find((p) => p.category === cat);
            addSkillGroup(preset?.category || cat, preset?.skills || '');
          }}
          prefixIcon="add-circle-outline"
        />

        <View style={{ marginTop: 10 }}>
          {skillGroups.map((sg, idx) => {
            const groupItems = (sg.skills || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);

            return (
              <ItemCardShell
                key={sg.id || idx}
                title={sg.category || `Category #${idx + 1}`}
                subtitle={groupItems.length > 0 ? `${groupItems.length} skills` : 'No skills yet'}
                index={idx}
                total={skillGroups.length}
                defaultExpanded={idx === 0 || !sg.category}
                onMoveUp={() =>
                  onChange({ ...data, skillGroups: moveArrayItem(skillGroups, idx, 'up') })
                }
                onMoveDown={() =>
                  onChange({ ...data, skillGroups: moveArrayItem(skillGroups, idx, 'down') })
                }
                onDelete={() =>
                  onChange({ ...data, skillGroups: skillGroups.filter((_, i) => i !== idx) })
                }
              >
                <SmallField
                  label="Category Name"
                  value={sg.category}
                  placeholder="e.g. Languages / Tools / Office"
                  onChangeText={(cat) => updateGroup(idx, { category: cat })}
                />
                <View style={{ marginTop: 8 }}>
                  <TagListEditor
                    label="Skills in this Category"
                    items={groupItems}
                    placeholder="Add skill to category..."
                    onChange={(nextItems) => updateGroup(idx, { skills: nextItems.join(', ') })}
                  />
                </View>
              </ItemCardShell>
            );
          })}
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => addSkillGroup('', '')}
        >
          <Ionicons name="add-circle-outline" size={17} color="#2563eb" />
          <Text style={styles.addBtnText}>Add Custom Skill Category</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/* =====================================================================
   4. WORK EXPERIENCE SECTION (Split From / To + Location + Bullet Points)
   ===================================================================== */

const DURATION_CHIPS = ['3 Months', '6 Months', '1 Year', '2 Years', '3+ Years'];
const EXP_STARTERS = [
  'Managed daily operations and team workflow',
  'Built and optimized key features using ...',
  'Improved efficiency by **20%** through ...',
];

interface ExperienceCardBodyProps {
  exp: Experience;
  onUpdate: (patch: Partial<Experience>) => void;
}

const ExperienceCardBody: React.FC<ExperienceCardBodyProps> = ({ exp, onUpdate }) => {
  const durationSync = useSyncedSplitPair(
    exp.duration || '',
    (val) => {
      const parsed = splitDuration(val);
      return [parsed.from, parsed.to];
    },
    (a, b) => {
      const isCur = /^(present|current|ongoing|till date|now)$/i.test(b.trim());
      return joinDuration(a, b, isCur);
    }
  );

  const isCurrentlyWorking = /^(present|current|ongoing|till date|now)$/i.test(
    durationSync.second.trim()
  );

  const expPoints =
    exp.points && exp.points.length > 0
      ? exp.points
      : exp.description
      ? exp.description.split('\n').filter(Boolean)
      : [];

  return (
    <View>
      <FieldRow>
        <SmallField
          label="Job Role / Title"
          required
          value={exp.role}
          placeholder="e.g. Sales Executive"
          containerStyle={{ flex: 1 }}
          onChangeText={(v) => onUpdate({ role: v })}
        />
        <SmallField
          label="Company / Workplace"
          value={exp.company}
          placeholder="e.g. TCS / D-Mart"
          containerStyle={{ flex: 1 }}
          onChangeText={(v) => onUpdate({ company: v })}
        />
      </FieldRow>

      <FieldRow>
        <SmallField
          label="From (Start)"
          value={durationSync.first}
          placeholder="e.g. Jan 2023"
          containerStyle={{ flex: 1 }}
          onFocus={durationSync.handleFocus}
          onBlur={durationSync.handleBlur}
          onChangeText={(fromVal) => {
            durationSync.setFirst(fromVal);
            onUpdate({
              duration: joinDuration(fromVal, durationSync.second, isCurrentlyWorking),
            });
          }}
        />
        <SmallField
          label="To (End)"
          value={isCurrentlyWorking ? 'Present' : durationSync.second}
          placeholder="e.g. Dec 2025"
          editable={!isCurrentlyWorking}
          containerStyle={{ flex: 1 }}
          onFocus={durationSync.handleFocus}
          onBlur={durationSync.handleBlur}
          onChangeText={(toVal) => {
            durationSync.setSecond(toVal);
            onUpdate({
              duration: joinDuration(durationSync.first, toVal, false),
            });
          }}
        />
      </FieldRow>

      <View style={styles.inlineSwitchRow}>
        <SmallField
          label="Work Location"
          value={exp.location || ''}
          placeholder="e.g. Noida / Remote"
          containerStyle={{ flex: 1, marginTop: 0 }}
          onChangeText={(v) => onUpdate({ location: v })}
        />
        <View style={styles.currentToggleWrap}>
          <Text style={styles.currentToggleLabel}>Currently Working</Text>
          <Switch
            value={isCurrentlyWorking}
            onValueChange={(checked) => {
              const nextTo = checked ? 'Present' : '';
              durationSync.setSecond(nextTo);
              onUpdate({
                duration: joinDuration(durationSync.first, nextTo, checked),
              });
            }}
            trackColor={{ false: '#cbd5e1', true: '#2563eb' }}
            thumbColor="#ffffff"
          />
        </View>
      </View>

      <QuickChips
        label="Or Quick Duration:"
        options={DURATION_CHIPS}
        selected={exp.duration || ''}
        onSelect={(chip) => {
          durationSync.setFirst(chip);
          durationSync.setSecond('');
          onUpdate({ duration: chip });
        }}
      />

      <BulletPointsEditor
        title="Key Responsibilities (1 small field per point)"
        points={expPoints}
        placeholderPrefix="Responsibility"
        addButtonLabel="Add Bullet Point"
        starterChips={EXP_STARTERS}
        onChange={(nextPoints) =>
          onUpdate({
            points: nextPoints,
            description: nextPoints.filter((p) => p.trim()).join('\n'),
          })
        }
      />
    </View>
  );
};

export const ExperienceSectionEditor: React.FC<OrderableSectionEditorProps> = ({
  data,
  onChange,
  sectionOrder,
  onMoveSection,
  onToggleVisibility,
}) => {
  const visibility = data.visibility || {};
  const isVisible = visibility.showExperience !== false;
  const list = data.experience || [];

  const updateExperience = (idx: number, patch: Partial<Experience>) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, experience: next });
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      company: '',
      role: '',
      duration: '',
      location: '',
      description: '',
      points: [''],
    };
    onChange({ ...data, experience: [...list, newExp] });
  };

  return (
    <View>
      <SectionControlBar
        sectionKey="experience"
        title="Work Experience"
        isVisible={isVisible}
        sectionOrder={sectionOrder}
        onMove={onMoveSection}
        onToggleVisibility={() => onToggleVisibility('showExperience')}
      />

      {list.map((exp, idx) => (
        <ItemCardShell
          key={exp.id || idx}
          title={exp.role || exp.company || `Job #${idx + 1}`}
          subtitle={[exp.company && exp.role ? exp.company : '', exp.duration]
            .filter(Boolean)
            .join(' • ')}
          index={idx}
          total={list.length}
          defaultExpanded={idx === 0 || (!exp.role && !exp.company)}
          onMoveUp={() =>
            onChange({ ...data, experience: moveArrayItem(list, idx, 'up') })
          }
          onMoveDown={() =>
            onChange({ ...data, experience: moveArrayItem(list, idx, 'down') })
          }
          onDelete={() =>
            onChange({ ...data, experience: list.filter((_, i) => i !== idx) })
          }
        >
          <ExperienceCardBody
            exp={exp}
            onUpdate={(patch) => updateExperience(idx, patch)}
          />
        </ItemCardShell>
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={addExperience}>
        <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
        <Text style={styles.addBtnText}>Add Work Experience</Text>
      </TouchableOpacity>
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
  subBlock: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  subBlockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  subBlockTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b',
  },
  quickLinkActions: {
    flexDirection: 'row',
    gap: 6,
  },
  miniActionPill: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  miniActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
  },
  linkCard: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  linkDeleteBtn: {
    height: 38,
    width: 34,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    alignItems: 'center',
    justifyContent: 'center',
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
    marginTop: 8,
  },
  addBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2563eb',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 8,
    padding: 9,
    marginBottom: 8,
  },
  infoBannerText: {
    fontSize: 11.5,
    color: '#1e40af',
    flex: 1,
    lineHeight: 16,
  },
  helperToggleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 6,
  },
  helperToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helperToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1d4ed8',
  },
  helperBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  buildSummaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 9,
    marginTop: 10,
  },
  buildSummaryBtnText: {
    color: '#ffffff',
    fontSize: 12.5,
    fontWeight: '700',
  },
  inlineSwitchRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  currentToggleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    minHeight: 38,
  },
  currentToggleLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 2,
  },
});
