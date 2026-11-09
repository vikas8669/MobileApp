import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ResumeData, Experience, Education, Project, Certification, SkillGroup } from '@/types/resume';
import { Colors } from '@/constants/theme';

export type SectionTabKey =
  | 'header'
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'biodata';

interface ResumeSectionEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
}

const SECTION_TABS: Array<{ key: SectionTabKey; label: string; icon: any }> = [
  { key: 'header', label: 'Header', icon: 'person-outline' },
  { key: 'summary', label: 'Summary', icon: 'document-text-outline' },
  { key: 'skills', label: 'Skills', icon: 'construct-outline' },
  { key: 'experience', label: 'Experience', icon: 'briefcase-outline' },
  { key: 'projects', label: 'Projects', icon: 'code-slash-outline' },
  { key: 'education', label: 'Education', icon: 'school-outline' },
  { key: 'certifications', label: 'Certs', icon: 'ribbon-outline' },
  { key: 'biodata', label: 'Bio-Data', icon: 'id-card-outline' },
];

const DEFAULT_ORDER = [
  'summary',
  'skills',
  'experience',
  'projects',
  'education',
  'certifications',
];

export const ResumeSectionEditor: React.FC<ResumeSectionEditorProps> = ({ data, onChange }) => {
  const [activeTab, setActiveTab] = useState<SectionTabKey>('header');

  const visibility = data.visibility || {};
  const sectionOrder = data.sectionOrder && data.sectionOrder.length > 0 ? data.sectionOrder : DEFAULT_ORDER;

  // Helpers to update personal info
  const updatePersonal = (field: string, val: string) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        [field]: val,
      },
    });
  };

  // Reorder section Up / Down
  const moveSection = (secKey: string, direction: 'up' | 'down') => {
    const idx = sectionOrder.indexOf(secKey);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sectionOrder.length) return;

    const newOrder = [...sectionOrder];
    const [moved] = newOrder.splice(idx, 1);
    newOrder.splice(targetIdx, 0, moved);

    onChange({
      ...data,
      sectionOrder: newOrder,
    });
  };

  // Toggle section visibility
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

  const toggleBold = (text: string): string => {
    if (!text || text.trim() === '') return '**keyword**';
    const trimmed = text.trim();
    if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length >= 4) {
      return trimmed.slice(2, -2);
    }
    return `**${trimmed}**`;
  };

  // Render top Section Control bar (Up/Down/Hide)
  const renderSectionControl = (secKey: string, visKey: string, title: string) => {
    const isVisible = visibility[visKey] !== false;
    const orderIndex = sectionOrder.indexOf(secKey);
    const posNum = orderIndex !== -1 ? orderIndex + 1 : 1;
    const totalSecs = sectionOrder.length;
    const isFirst = orderIndex === 0;
    const isLast = orderIndex === totalSecs - 1;

    return (
      <View style={styles.controlBox}>
        <View style={styles.controlInfoRow}>
          <View style={[styles.controlIconWrap, { backgroundColor: isVisible ? '#ecfdf5' : '#f1f5f9' }]}>
            <Ionicons
              name={isVisible ? 'eye-outline' : 'eye-off-outline'}
              size={18}
              color={isVisible ? '#059669' : '#94a3b8'}
            />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Text style={styles.controlTitle}>{title}</Text>
              <View style={[styles.statusBadge, { backgroundColor: isVisible ? '#d1fae5' : '#f1f5f9' }]}>
                <Text style={[styles.statusBadgeText, { color: isVisible ? '#065f46' : '#64748b' }]}>
                  {isVisible ? 'Visible' : 'Hidden'}
                </Text>
              </View>
              {orderIndex !== -1 ? (
                <View style={styles.posBadge}>
                  <Text style={styles.posBadgeText}>
                    #{posNum} of {totalSecs}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.controlActionsRow}>
          {orderIndex !== -1 ? (
            <View style={styles.moveGroup}>
              <TouchableOpacity
                style={[styles.moveBtn, isFirst && styles.btnDisabled]}
                disabled={isFirst}
                onPress={() => moveSection(secKey, 'up')}
              >
                <Ionicons name="arrow-up" size={14} color={isFirst ? '#cbd5e1' : '#334155'} />
                <Text style={[styles.moveBtnText, isFirst && styles.textDisabled]}>Up</Text>
              </TouchableOpacity>
              <View style={styles.moveDivider} />
              <TouchableOpacity
                style={[styles.moveBtn, isLast && styles.btnDisabled]}
                disabled={isLast}
                onPress={() => moveSection(secKey, 'down')}
              >
                <Ionicons name="arrow-down" size={14} color={isLast ? '#cbd5e1' : '#334155'} />
                <Text style={[styles.moveBtnText, isLast && styles.textDisabled]}>Down</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.toggleBtn, { backgroundColor: isVisible ? '#f8fafc' : '#059669' }]}
            onPress={() => toggleVisibility(visKey)}
          >
            <Text style={[styles.toggleBtnText, { color: isVisible ? '#dc2626' : '#ffffff' }]}>
              {isVisible ? 'Hide Section' : 'Show Section'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Horizontal Tab Navigation Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabScroll}
      >
        {SECTION_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={isActive ? '#ffffff' : '#64748b'}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Tab Form Content */}
      <View style={styles.formContainer}>
        {/* 1. HEADER / PERSONAL INFO */}
        {activeTab === 'header' && (
          <View>
            <Text style={styles.sectionHeading}>Contact & Header Info</Text>

            <Text style={styles.inputLabel}>Full Name *</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.fullName}
              placeholder="e.g. Vikas Kumar"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('fullName', v)}
            />

            <Text style={styles.inputLabel}>Job Title / Headline</Text>
            <TextInput
              style={styles.textInput}
              value={data.jobTitle || ''}
              placeholder="e.g. Full Stack Developer / Accounts Executive"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => onChange({ ...data, jobTitle: v })}
            />

            <Text style={styles.inputLabel}>Mobile Phone *</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.phone}
              placeholder="+91 98765 43210"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              onChangeText={(v) => updatePersonal('phone', v)}
            />

            <Text style={styles.inputLabel}>Email Address *</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.email}
              placeholder="youremail@example.com"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={(v) => updatePersonal('email', v)}
            />

            <Text style={styles.inputLabel}>Address / Location</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.address}
              placeholder="Phagwara, Punjab, India"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('address', v)}
            />
          </View>
        )}

        {/* 2. PROFESSIONAL SUMMARY */}
        {activeTab === 'summary' && (
          <View>
            {renderSectionControl('summary', 'showObjective', 'Professional Summary')}
            <View style={styles.formattingTip}>
              <Ionicons name="information-circle-outline" size={16} color="#2563eb" />
              <Text style={styles.formattingTipText}>
                Use <Text style={{ fontWeight: '700' }}>**bold words**</Text> to highlight achievements, metrics, or keywords.
              </Text>
            </View>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={data.personal.objective}
              placeholder="Write a concise career summary or objective..."
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              onChangeText={(v) => updatePersonal('objective', v)}
            />
          </View>
        )}

        {/* 3. TECHNICAL SKILLS */}
        {activeTab === 'skills' && (
          <View>
            {renderSectionControl('skills', 'showSkills', 'Technical Skills')}

            {/* Categorized Skill Groups (LaTeX & Web style) */}
            <Text style={styles.subSectionTitle}>Skill Categories (e.g. Languages, Tools)</Text>
            {(data.skillGroups || []).map((sg, idx) => (
              <View key={sg.id || idx} style={styles.cardItem}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.cardItemTitle}>Category #{idx + 1}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      const next = (data.skillGroups || []).filter((_, i) => i !== idx);
                      onChange({ ...data, skillGroups: next });
                    }}
                  >
                    <Ionicons name="trash-outline" size={18} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={[styles.textInput, { marginTop: 6 }]}
                  value={sg.category}
                  placeholder="Category: e.g. Frontend, Backend, Tools"
                  placeholderTextColor="#94a3b8"
                  onChangeText={(cat) => {
                    const next = [...(data.skillGroups || [])];
                    next[idx] = { ...next[idx], category: cat };
                    onChange({ ...data, skillGroups: next });
                  }}
                />
                <TextInput
                  style={[styles.textInput, { marginTop: 6 }]}
                  value={sg.skills}
                  placeholder="Skills (comma separated): React, TypeScript, Node.js"
                  placeholderTextColor="#94a3b8"
                  onChangeText={(sk) => {
                    const next = [...(data.skillGroups || [])];
                    next[idx] = { ...next[idx], skills: sk };
                    onChange({ ...data, skillGroups: next });
                  }}
                />
              </View>
            ))}

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                const next: SkillGroup[] = [
                  ...(data.skillGroups || []),
                  { id: `sg_${Date.now()}`, category: 'Tools & Technologies', skills: 'Git, VS Code, MS Office' },
                ];
                onChange({ ...data, skillGroups: next });
              }}
            >
              <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
              <Text style={styles.addBtnText}>Add Skill Category</Text>
            </TouchableOpacity>

            {/* Standard Skill List */}
            <Text style={[styles.subSectionTitle, { marginTop: 16 }]}>Individual Skills (Comma-Separated)</Text>
            <TextInput
              style={styles.textInput}
              value={data.skills.map((s) => s.name).join(', ')}
              placeholder="e.g. Python, SQL, Excel, Management"
              placeholderTextColor="#94a3b8"
              onChangeText={(txt) => {
                const arr = txt.split(',').map((s) => s.trim()).filter(Boolean);
                onChange({
                  ...data,
                  skills: arr.map((name, i) => ({ id: `skill_${i}`, name })),
                });
              }}
            />
          </View>
        )}

        {/* 4. WORK EXPERIENCE */}
        {activeTab === 'experience' && (
          <View>
            {renderSectionControl('experience', 'showExperience', 'Work Experience')}
            <View style={styles.formattingTip}>
              <Ionicons name="information-circle-outline" size={16} color="#2563eb" />
              <Text style={styles.formattingTipText}>
                Bullet points support bold formatting with <Text style={{ fontWeight: '700' }}>**bold text**</Text>.
              </Text>
            </View>

            {data.experience.map((exp, idx) => {
              const expPoints =
                exp.points && exp.points.length > 0
                  ? exp.points
                  : exp.description
                  ? exp.description.split('\n').filter(Boolean)
                  : [''];

              return (
                <View key={exp.id || idx} style={styles.cardItem}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.cardItemTitle}>Job #{idx + 1}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        const next = data.experience.filter((_, i) => i !== idx);
                        onChange({ ...data, experience: next });
                      }}
                    >
                      <Ionicons name="trash-outline" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>

                  <TextInput
                    style={[styles.textInput, { marginTop: 6 }]}
                    value={exp.company}
                    placeholder="Company Name (e.g. Tata Consultancy Services)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...data.experience];
                      next[idx] = { ...next[idx], company: v };
                      onChange({ ...data, experience: next });
                    }}
                  />

                  <TextInput
                    style={[styles.textInput, { marginTop: 6 }]}
                    value={exp.role}
                    placeholder="Job Title / Role (e.g. Senior Software Engineer)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...data.experience];
                      next[idx] = { ...next[idx], role: v };
                      onChange({ ...data, experience: next });
                    }}
                  />

                  <TextInput
                    style={[styles.textInput, { marginTop: 6 }]}
                    value={exp.duration}
                    placeholder="Duration (e.g. Jan 2022 – Present)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...data.experience];
                      next[idx] = { ...next[idx], duration: v };
                      onChange({ ...data, experience: next });
                    }}
                  />

                  {/* Individual Bullet Points */}
                  <View style={styles.bulletSectionContainer}>
                    <View style={styles.bulletHeaderRow}>
                      <Text style={styles.inputLabel}>Bullet Points (1 per field):</Text>
                      <View style={styles.bulletTipBadge}>
                        <Text style={styles.bulletTipBadgeText}>Tap [B] to make text bold</Text>
                      </View>
                    </View>

                    {expPoints.map((pt, pIdx) => (
                      <View key={pIdx} style={styles.bulletItemRow}>
                        <Text style={styles.bulletPrefix}>•</Text>
                        <TextInput
                          style={styles.bulletInput}
                          value={pt}
                          placeholder={`Point ${pIdx + 1} (e.g. Built high-speed REST APIs)`}
                          placeholderTextColor="#94a3b8"
                          onChangeText={(val) => {
                            const nextPoints = [...expPoints];
                            nextPoints[pIdx] = val;
                            const nextExp = [...data.experience];
                            nextExp[idx] = {
                              ...nextExp[idx],
                              points: nextPoints,
                              description: nextPoints.join('\n'),
                            };
                            onChange({ ...data, experience: nextExp });
                          }}
                        />
                        <TouchableOpacity
                          style={styles.boldButton}
                          onPress={() => {
                            const nextPoints = [...expPoints];
                            nextPoints[pIdx] = toggleBold(nextPoints[pIdx]);
                            const nextExp = [...data.experience];
                            nextExp[idx] = {
                              ...nextExp[idx],
                              points: nextPoints,
                              description: nextPoints.join('\n'),
                            };
                            onChange({ ...data, experience: nextExp });
                          }}
                        >
                          <Text style={styles.boldButtonText}>B</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.deleteBulletButton}
                          onPress={() => {
                            const nextPoints = expPoints.filter((_, i) => i !== pIdx);
                            const nextExp = [...data.experience];
                            nextExp[idx] = {
                              ...nextExp[idx],
                              points: nextPoints.length > 0 ? nextPoints : [''],
                              description: nextPoints.join('\n'),
                            };
                            onChange({ ...data, experience: nextExp });
                          }}
                        >
                          <Ionicons name="trash-outline" size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    ))}

                    <TouchableOpacity
                      style={styles.addPointBtn}
                      onPress={() => {
                        const nextPoints = [...expPoints, ''];
                        const nextExp = [...data.experience];
                        nextExp[idx] = {
                          ...nextExp[idx],
                          points: nextPoints,
                          description: nextPoints.join('\n'),
                        };
                        onChange({ ...data, experience: nextExp });
                      }}
                    >
                      <Ionicons name="add" size={15} color="#2563eb" />
                      <Text style={styles.addPointBtnText}>Add Another Bullet Point</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                const newExp: Experience = {
                  id: `exp_${Date.now()}`,
                  company: '',
                  role: '',
                  duration: '',
                  description: '',
                  points: [''],
                };
                onChange({ ...data, experience: [...data.experience, newExp] });
              }}
            >
              <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
              <Text style={styles.addBtnText}>Add Work Experience</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 5. PROJECTS */}
        {activeTab === 'projects' && (
          <View>
            {renderSectionControl('projects', 'showProjects', 'Projects')}

            {(data.projects || []).map((proj, idx) => {
              const projPoints =
                proj.points && proj.points.length > 0
                  ? proj.points
                  : [''];

              return (
                <View key={proj.id || idx} style={styles.cardItem}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.cardItemTitle}>Project #{idx + 1}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        const next = (data.projects || []).filter((_, i) => i !== idx);
                        onChange({ ...data, projects: next });
                      }}
                    >
                      <Ionicons name="trash-outline" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>

                  <TextInput
                    style={[styles.textInput, { marginTop: 6 }]}
                    value={proj.title}
                    placeholder="Project Title (e.g. AI Resume Builder)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...(data.projects || [])];
                      next[idx] = { ...next[idx], title: v };
                      onChange({ ...data, projects: next });
                    }}
                  />

                  <TextInput
                    style={[styles.textInput, { marginTop: 6 }]}
                    value={proj.techStack || ''}
                    placeholder="Tech Stack (e.g. React Native, Node.js, MongoDB)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...(data.projects || [])];
                      next[idx] = { ...next[idx], techStack: v };
                      onChange({ ...data, projects: next });
                    }}
                  />

                  <TextInput
                    style={[styles.textInput, { marginTop: 6 }]}
                    value={proj.duration || ''}
                    placeholder="Duration (e.g. 3 Months)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...(data.projects || [])];
                      next[idx] = { ...next[idx], duration: v };
                      onChange({ ...data, projects: next });
                    }}
                  />

                  {/* Individual Project Bullet Points */}
                  <View style={styles.bulletSectionContainer}>
                    <View style={styles.bulletHeaderRow}>
                      <Text style={styles.inputLabel}>Project Highlights (1 per field):</Text>
                      <View style={styles.bulletTipBadge}>
                        <Text style={styles.bulletTipBadgeText}>Tap [B] to make text bold</Text>
                      </View>
                    </View>

                    {projPoints.map((pt, pIdx) => (
                      <View key={pIdx} style={styles.bulletItemRow}>
                        <Text style={styles.bulletPrefix}>•</Text>
                        <TextInput
                          style={styles.bulletInput}
                          value={pt}
                          placeholder={`Point ${pIdx + 1} (e.g. Reduced database latency by 45%)`}
                          placeholderTextColor="#94a3b8"
                          onChangeText={(val) => {
                            const nextPoints = [...projPoints];
                            nextPoints[pIdx] = val;
                            const nextProj = [...(data.projects || [])];
                            nextProj[idx] = { ...nextProj[idx], points: nextPoints };
                            onChange({ ...data, projects: nextProj });
                          }}
                        />
                        <TouchableOpacity
                          style={styles.boldButton}
                          onPress={() => {
                            const nextPoints = [...projPoints];
                            nextPoints[pIdx] = toggleBold(nextPoints[pIdx]);
                            const nextProj = [...(data.projects || [])];
                            nextProj[idx] = { ...nextProj[idx], points: nextPoints };
                            onChange({ ...data, projects: nextProj });
                          }}
                        >
                          <Text style={styles.boldButtonText}>B</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.deleteBulletButton}
                          onPress={() => {
                            const nextPoints = projPoints.filter((_, i) => i !== pIdx);
                            const nextProj = [...(data.projects || [])];
                            nextProj[idx] = {
                              ...nextProj[idx],
                              points: nextPoints.length > 0 ? nextPoints : [''],
                            };
                            onChange({ ...data, projects: nextProj });
                          }}
                        >
                          <Ionicons name="trash-outline" size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    ))}

                    <TouchableOpacity
                      style={styles.addPointBtn}
                      onPress={() => {
                        const nextPoints = [...projPoints, ''];
                        const nextProj = [...(data.projects || [])];
                        nextProj[idx] = { ...nextProj[idx], points: nextPoints };
                        onChange({ ...data, projects: nextProj });
                      }}
                    >
                      <Ionicons name="add" size={15} color="#2563eb" />
                      <Text style={styles.addPointBtnText}>Add Another Point</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                const newProj: Project = {
                  id: `proj_${Date.now()}`,
                  title: '',
                  techStack: '',
                  duration: '',
                  points: [''],
                };
                onChange({ ...data, projects: [...(data.projects || []), newProj] });
              }}
            >
              <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
              <Text style={styles.addBtnText}>Add Project</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 6. EDUCATION */}
        {activeTab === 'education' && (
          <View>
            {renderSectionControl('education', 'showEducation', 'Academic Qualifications')}

            {data.education.map((edu, idx) => (
              <View key={edu.id || idx} style={styles.cardItem}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.cardItemTitle}>Qualification #{idx + 1}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      const next = data.education.filter((_, i) => i !== idx);
                      onChange({ ...data, education: next });
                    }}
                  >
                    <Ionicons name="trash-outline" size={18} color="#ef4444" />
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={[styles.textInput, { marginTop: 6 }]}
                  value={edu.qualification}
                  placeholder="Course / Degree (e.g. B.Tech Computer Science)"
                  placeholderTextColor="#94a3b8"
                  onChangeText={(v) => {
                    const next = [...data.education];
                    next[idx] = { ...next[idx], qualification: v };
                    onChange({ ...data, education: next });
                  }}
                />

                <TextInput
                  style={[styles.textInput, { marginTop: 6 }]}
                  value={edu.board}
                  placeholder="University / Board (e.g. PTU Jalandhar)"
                  placeholderTextColor="#94a3b8"
                  onChangeText={(v) => {
                    const next = [...data.education];
                    next[idx] = { ...next[idx], board: v };
                    onChange({ ...data, education: next });
                  }}
                />

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    value={edu.year}
                    placeholder="Year (e.g. 2024)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], year: v };
                      onChange({ ...data, education: next });
                    }}
                  />
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    value={edu.percentage}
                    placeholder="% / CGPA (e.g. 8.2)"
                    placeholderTextColor="#94a3b8"
                    onChangeText={(v) => {
                      const next = [...data.education];
                      next[idx] = { ...next[idx], percentage: v };
                      onChange({ ...data, education: next });
                    }}
                  />
                </View>
              </View>
            ))}

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                const newEdu: Education = {
                  id: `edu_${Date.now()}`,
                  qualification: '',
                  board: '',
                  year: '',
                  percentage: '',
                };
                onChange({ ...data, education: [...data.education, newEdu] });
              }}
            >
              <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
              <Text style={styles.addBtnText}>Add Qualification</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 7. CERTIFICATIONS */}
        {activeTab === 'certifications' && (
          <View>
            {renderSectionControl('certifications', 'showCertifications', 'Certifications')}

            {(data.certifications || []).map((cert, idx) => (
              <View key={cert.id || idx} style={styles.cardItem}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.cardItemTitle}>Certification #{idx + 1}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      const next = (data.certifications || []).filter((_, i) => i !== idx);
                      onChange({ ...data, certifications: next });
                    }}
                  >
                    <Ionicons name="trash-outline" size={18} color="#ef4444" />
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={[styles.textInput, { marginTop: 6 }]}
                  value={cert.name}
                  placeholder="Certification Name (e.g. AWS Certified Solutions Architect)"
                  placeholderTextColor="#94a3b8"
                  onChangeText={(v) => {
                    const next = [...(data.certifications || [])];
                    next[idx] = { ...next[idx], name: v };
                    onChange({ ...data, certifications: next });
                  }}
                />

                <TextInput
                  style={[styles.textInput, { marginTop: 6 }]}
                  value={cert.issuer || ''}
                  placeholder="Issuer (e.g. Amazon Web Services / Coursera)"
                  placeholderTextColor="#94a3b8"
                  onChangeText={(v) => {
                    const next = [...(data.certifications || [])];
                    next[idx] = { ...next[idx], issuer: v };
                    onChange({ ...data, certifications: next });
                  }}
                />
              </View>
            ))}

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                const newCert: Certification = {
                  id: `cert_${Date.now()}`,
                  name: '',
                  issuer: '',
                };
                onChange({ ...data, certifications: [...(data.certifications || []), newCert] });
              }}
            >
              <Ionicons name="add-circle-outline" size={18} color="#2563eb" />
              <Text style={styles.addBtnText}>Add Certification</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 8. BIO-DATA & DECLARATION (For Traditional Standard Template) */}
        {activeTab === 'biodata' && (
          <View>
            <View style={styles.formattingTip}>
              <Ionicons name="shield-checkmark-outline" size={16} color="#059669" />
              <Text style={styles.formattingTipText}>
                Essential for <Text style={{ fontWeight: '700' }}>Traditional Standard</Text> format, government, and formal job applications.
              </Text>
            </View>

            <Text style={styles.inputLabel}>Father's Name</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.fatherName || ''}
              placeholder="e.g. Shri Rajesh Kumar"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('fatherName', v)}
            />

            <Text style={styles.inputLabel}>Date of Birth</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.dob || ''}
              placeholder="e.g. 15-08-1998"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('dob', v)}
            />

            <Text style={styles.inputLabel}>Gender</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.gender || ''}
              placeholder="Male / Female / Other"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('gender', v)}
            />

            <Text style={styles.inputLabel}>Nationality</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.nationality || 'Indian'}
              placeholder="Indian"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('nationality', v)}
            />

            <Text style={styles.inputLabel}>Marital Status</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.maritalStatus || 'Unmarried'}
              placeholder="Unmarried / Married"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('maritalStatus', v)}
            />

            <Text style={styles.inputLabel}>Languages Known</Text>
            <TextInput
              style={styles.textInput}
              value={data.personal.languages || ''}
              placeholder="English, Hindi, Punjabi"
              placeholderTextColor="#94a3b8"
              onChangeText={(v) => updatePersonal('languages', v)}
            />

            <Text style={styles.inputLabel}>Place & Date</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                style={[styles.textInput, { flex: 1 }]}
                value={data.personal.place || ''}
                placeholder="Place: Phagwara"
                placeholderTextColor="#94a3b8"
                onChangeText={(v) => updatePersonal('place', v)}
              />
              <TextInput
                style={[styles.textInput, { flex: 1 }]}
                value={data.personal.date || ''}
                placeholder="Date: 29-10-2026"
                placeholderTextColor="#94a3b8"
                onChangeText={(v) => updatePersonal('date', v)}
              />
            </View>

            <Text style={styles.inputLabel}>Declaration</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={data.personal.declaration || 'I hereby declare that the above information given by me is true to best of my Knowledge.'}
              placeholder="Declaration text..."
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              onChangeText={(v) => updatePersonal('declaration', v)}
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabScroll: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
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
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748b',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  formContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  subSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginTop: 10,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0f172a',
  },
  textArea: {
    minHeight: 80,
  },
  formattingTip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  formattingTipText: {
    fontSize: 11.5,
    color: '#1e40af',
    flex: 1,
    lineHeight: 16,
  },
  cardItem: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  cardItemTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1e293b',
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
    fontSize: 13,
    fontWeight: '600',
    color: '#2563eb',
  },

  // Section control bar
  controlBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  controlInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  controlIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  posBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  posBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#2563eb',
  },
  controlActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  moveGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    overflow: 'hidden',
  },
  moveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  moveDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#e2e8f0',
  },
  moveBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
  },
  btnDisabled: {
    opacity: 0.4,
  },
  textDisabled: {
    color: '#94a3b8',
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  toggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },

  // Individual Bullet Points
  bulletSectionContainer: {
    marginTop: 10,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    padding: 8,
  },
  bulletHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  bulletTipBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  bulletTipBadgeText: {
    fontSize: 10,
    color: '#2563eb',
    fontWeight: '600',
  },
  bulletItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  bulletPrefix: {
    fontSize: 16,
    color: '#64748b',
    lineHeight: 18,
    paddingLeft: 2,
  },
  bulletInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 12,
    color: '#0f172a',
  },
  boldButton: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boldButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  deleteBulletButton: {
    padding: 4,
  },
  addPointBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#bfdbfe',
    borderRadius: 6,
    backgroundColor: '#f0f9ff',
    marginTop: 4,
  },
  addPointBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2563eb',
  },
});
