import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ResumeData } from '@/types/resume';
import { ConfirmDialog } from '@/components/resume/ConfirmDialog';
import {
  HeaderSectionEditor,
  SummarySectionEditor,
  SkillsSectionEditor,
  ExperienceSectionEditor,
} from './editor/PrimarySections';
import {
  ProjectsSectionEditor,
  EducationSectionEditor,
  CertificationsSectionEditor,
  AchievementsSectionEditor,
  CustomSectionsEditor,
  BioDataSectionEditor,
} from './editor/SecondarySections';

export type SectionTabKey =
  | 'header'
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'achievements'
  | 'custom'
  | 'biodata';

interface ResumeSectionEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  onDoneEditing?: () => void;
}

interface SectionTabMeta {
  key: SectionTabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const SECTION_TABS: SectionTabMeta[] = [
  { key: 'header', label: 'Header', icon: 'person-outline' },
  { key: 'summary', label: 'Summary', icon: 'document-text-outline' },
  { key: 'skills', label: 'Skills', icon: 'construct-outline' },
  { key: 'experience', label: 'Experience', icon: 'briefcase-outline' },
  { key: 'projects', label: 'Projects', icon: 'code-slash-outline' },
  { key: 'education', label: 'Education', icon: 'school-outline' },
  { key: 'certifications', label: 'Certs', icon: 'ribbon-outline' },
  { key: 'achievements', label: 'Awards', icon: 'trophy-outline' },
  { key: 'custom', label: 'Custom', icon: 'layers-outline' },
  { key: 'biodata', label: 'Bio-Data', icon: 'id-card-outline' },
];

const DEFAULT_ORDER = [
  'summary',
  'skills',
  'experience',
  'projects',
  'education',
  'certifications',
  'achievements',
];

function getTabStatus(data: ResumeData, key: SectionTabKey): { filled: boolean; count?: number } {
  switch (key) {
    case 'header':
      return {
        filled: Boolean(data.personal.fullName?.trim() && data.personal.phone?.trim()),
      };
    case 'summary':
      return { filled: Boolean(data.personal.objective?.trim()) };
    case 'skills': {
      const count = (data.skills?.length || 0) + (data.skillGroups?.length || 0);
      return { filled: count > 0, count: count > 0 ? count : undefined };
    }
    case 'experience': {
      const count = data.experience?.length || 0;
      return { filled: count > 0, count: count > 0 ? count : undefined };
    }
    case 'projects': {
      const count = data.projects?.length || 0;
      return { filled: count > 0, count: count > 0 ? count : undefined };
    }
    case 'education': {
      const count = data.education?.length || 0;
      return { filled: count > 0, count: count > 0 ? count : undefined };
    }
    case 'certifications': {
      const count = data.certifications?.length || 0;
      return { filled: count > 0, count: count > 0 ? count : undefined };
    }
    case 'achievements': {
      const count = data.achievements?.length || 0;
      return { filled: count > 0, count: count > 0 ? count : undefined };
    }
    case 'custom': {
      const count = data.customSections?.length || 0;
      return { filled: count > 0, count: count > 0 ? count : undefined };
    }
    case 'biodata':
      return {
        filled: Boolean(
          data.personal.fatherName?.trim() ||
            data.personal.dob?.trim() ||
            data.personal.languages?.trim()
        ),
      };
  }
}

export const ResumeSectionEditor: React.FC<ResumeSectionEditorProps> = ({
  data,
  onChange,
  onDoneEditing,
}) => {
  const [activeTab, setActiveTab] = useState<SectionTabKey>('header');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const tabScrollRef = useRef<ScrollView>(null);
  const tabPositionsRef = useRef<Record<string, number>>({});

  const visibility = data.visibility || {};
  const sectionOrder =
    data.sectionOrder && data.sectionOrder.length > 0 ? data.sectionOrder : DEFAULT_ORDER;

  const moveSection = (secKey: string, direction: 'up' | 'down') => {
    const baseOrder = sectionOrder.includes(secKey)
      ? sectionOrder
      : [...sectionOrder, secKey];
    const idx = baseOrder.indexOf(secKey);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= baseOrder.length) return;

    const newOrder = [...baseOrder];
    const [moved] = newOrder.splice(idx, 1);
    newOrder.splice(targetIdx, 0, moved);

    onChange({
      ...data,
      sectionOrder: newOrder,
    });
  };

  const toggleVisibility = (visKey: string) => {
    const current = visibility[visKey] !== false;
    onChange({
      ...data,
      visibility: {
        ...visibility,
        [visKey]: !current,
      },
    });
  };

  const selectTab = (key: SectionTabKey) => {
    setActiveTab(key);
    const xPos = tabPositionsRef.current[key];
    if (typeof xPos === 'number') {
      tabScrollRef.current?.scrollTo({ x: Math.max(0, xPos - 48), animated: true });
    }
  };

  const handleClearAll = () => {
    onChange({
      ...data,
      jobTitle: '',
      headerTitle: 'RESUME',
      personal: {
        fullName: '',
        address: '',
        phone: '',
        email: '',
        objective: '',
        fatherName: '',
        dob: '',
        languages: '',
        gender: '',
        nationality: '',
        maritalStatus: '',
        declaration:
          'I hereby declare that the above information given by me is true to best of my Knowledge.',
        date: '',
        place: '',
        photoUri: '',
        customLinks: [],
      },
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      achievements: [],
      skills: [],
      skillGroups: [],
      customSections: [],
    });
    setConfirmClearOpen(false);
    selectTab('header');
  };

  const activeIdx = SECTION_TABS.findIndex((t) => t.key === activeTab);
  const prevTab = activeIdx > 0 ? SECTION_TABS[activeIdx - 1] : null;
  const nextTab = activeIdx < SECTION_TABS.length - 1 ? SECTION_TABS[activeIdx + 1] : null;
  const filledSectionsCount = SECTION_TABS.filter((t) => getTabStatus(data, t.key).filled).length;

  return (
    <View style={styles.container}>
      {/* Compact Overview + Quick Clear Action */}
      <View style={styles.overviewBar}>
        <View style={styles.overviewLeft}>
          <Ionicons name="checkmark-done-circle-outline" size={16} color="#2563eb" />
          <Text style={styles.overviewText}>
            Easy Step Editor · <Text style={styles.overviewCount}>{filledSectionsCount}/{SECTION_TABS.length}</Text> sections filled
          </Text>
        </View>
        <TouchableOpacity
          style={styles.clearAllBtn}
          onPress={() => setConfirmClearOpen(true)}
        >
          <Ionicons name="refresh-outline" size={13} color="#dc2626" />
          <Text style={styles.clearAllText}>Start Blank</Text>
        </TouchableOpacity>
      </View>

      {/* Horizontal Tab Navigation Bar */}
      <ScrollView
        ref={tabScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabScroll}
      >
        {SECTION_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const status = getTabStatus(data, tab.key);

          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => selectTab(tab.key)}
              onLayout={(e) => {
                tabPositionsRef.current[tab.key] = e.nativeEvent.layout.x;
              }}
            >
              <Ionicons
                name={tab.icon}
                size={15}
                color={isActive ? '#ffffff' : '#64748b'}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}
              </Text>
              {typeof status.count === 'number' ? (
                <View style={[styles.tabBadge, isActive && styles.tabBadgeActive]}>
                  <Text style={[styles.tabBadgeText, isActive && styles.tabBadgeTextActive]}>
                    {status.count}
                  </Text>
                </View>
              ) : status.filled ? (
                <View style={[styles.tabDot, isActive && styles.tabDotActive]} />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Active Section Card */}
      <View style={styles.formContainer}>
        {activeTab === 'header' && <HeaderSectionEditor data={data} onChange={onChange} />}

        {activeTab === 'summary' && (
          <SummarySectionEditor
            data={data}
            onChange={onChange}
            sectionOrder={sectionOrder}
            onMoveSection={moveSection}
            onToggleVisibility={toggleVisibility}
          />
        )}

        {activeTab === 'skills' && (
          <SkillsSectionEditor
            data={data}
            onChange={onChange}
            sectionOrder={sectionOrder}
            onMoveSection={moveSection}
            onToggleVisibility={toggleVisibility}
          />
        )}

        {activeTab === 'experience' && (
          <ExperienceSectionEditor
            data={data}
            onChange={onChange}
            sectionOrder={sectionOrder}
            onMoveSection={moveSection}
            onToggleVisibility={toggleVisibility}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsSectionEditor
            data={data}
            onChange={onChange}
            sectionOrder={sectionOrder}
            onMoveSection={moveSection}
            onToggleVisibility={toggleVisibility}
          />
        )}

        {activeTab === 'education' && (
          <EducationSectionEditor
            data={data}
            onChange={onChange}
            sectionOrder={sectionOrder}
            onMoveSection={moveSection}
            onToggleVisibility={toggleVisibility}
          />
        )}

        {activeTab === 'certifications' && (
          <CertificationsSectionEditor
            data={data}
            onChange={onChange}
            sectionOrder={sectionOrder}
            onMoveSection={moveSection}
            onToggleVisibility={toggleVisibility}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsSectionEditor
            data={data}
            onChange={onChange}
            sectionOrder={sectionOrder}
            onMoveSection={moveSection}
            onToggleVisibility={toggleVisibility}
          />
        )}

        {activeTab === 'custom' && <CustomSectionsEditor data={data} onChange={onChange} />}

        {activeTab === 'biodata' && <BioDataSectionEditor data={data} onChange={onChange} />}

        {/* In-Form Prev / Next Section Stepper */}
        <View style={styles.stepperRow}>
          {prevTab ? (
            <TouchableOpacity
              style={styles.stepperPrevBtn}
              onPress={() => selectTab(prevTab.key)}
            >
              <Ionicons name="arrow-back" size={15} color="#334155" />
              <Text style={styles.stepperPrevText}>{prevTab.label}</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          {nextTab ? (
            <TouchableOpacity
              style={styles.stepperNextBtn}
              onPress={() => selectTab(nextTab.key)}
            >
              <Text style={styles.stepperNextText}>Next: {nextTab.label}</Text>
              <Ionicons name="arrow-forward" size={15} color="#ffffff" />
            </TouchableOpacity>
          ) : onDoneEditing ? (
            <TouchableOpacity style={styles.stepperNextBtn} onPress={onDoneEditing}>
              <Ionicons name="eye-outline" size={15} color="#ffffff" />
              <Text style={styles.stepperNextText}>Live Preview</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ConfirmDialog
        visible={confirmClearOpen}
        title="Start Blank Resume?"
        message="This will clear all pre-filled sample details so you can enter your own information from scratch."
        confirmText="Clear All"
        cancelText="Keep"
        isDanger
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overviewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 14,
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 10,
  },
  overviewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  overviewText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#1e3a8a',
  },
  overviewCount: {
    fontWeight: '800',
    color: '#2563eb',
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearAllText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
  tabScroll: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tabItemActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  tabBadge: {
    backgroundColor: '#e2e8f0',
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  tabBadgeTextActive: {
    color: '#ffffff',
  },
  tabDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10b981',
  },
  tabDotActive: {
    backgroundColor: '#86efac',
  },
  formContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginHorizontal: 14,
    marginBottom: 24,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  stepperPrevBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  stepperPrevText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
  },
  stepperNextBtn: {
    flex: 1.35,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#2563eb',
  },
  stepperNextText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ffffff',
  },
});
