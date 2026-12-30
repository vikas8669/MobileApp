import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardState } from '@/hooks/useKeyboardState';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar } from '@/components/resume/ProgressBar';
import { SectionCard } from '@/components/resume/SectionCard';
import { Input } from '@/components/resume/Input';
import { Button } from '@/components/resume/Button';
import { EmptyState } from '@/components/resume/EmptyState';
import { useResume } from '@/hooks/useResume';
import { Experience } from '@/types/resume';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';

const DURATION_PRESETS = ['1 Month', '2 Months', '3 Months', '6 Months', '1 Year', '2 Years', '3 Years+'];

export default function ResumeExperienceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { keyboardHeight } = useKeyboardState();
  const { resume, addExperience, updateExperience, deleteExperience } = useResume();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [duration, setDuration] = useState('');
  const [description, setDescription] = useState('');
  const [roleError, setRoleError] = useState('');

  const openAddModal = () => {
    setEditingId(null);
    setRole('');
    setCompany('');
    setDuration('2 Months');
    setDescription('');
    setRoleError('');
    setModalVisible(true);
  };

  const openEditModal = (item: Experience) => {
    setEditingId(item.id);
    setRole(item.role);
    setCompany(item.company);
    setDuration(item.duration || '');
    setDescription(item.description || '');
    setRoleError('');
    setModalVisible(true);
  };

  const handleSaveItem = async () => {
    if (!role.trim()) {
      setRoleError('Job Role is required');
      return;
    }

    if (editingId) {
      await updateExperience({
        id: editingId,
        role: role.trim(),
        company: company.trim(),
        duration: duration.trim(),
        description: description.trim(),
      });
    } else {
      await addExperience({
        role: role.trim(),
        company: company.trim(),
        duration: duration.trim(),
        description: description.trim(),
      });
    }
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Work Experience</Text>
        <TouchableOpacity style={styles.nextTextBtn} onPress={() => router.push('/resume/custom' as any)}>
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar currentStep={3} totalSteps={5} stepTitle="Work Experience" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {resume.experience.length === 0 ? (
          <EmptyState
            icon="briefcase-outline"
            title="No work experience added"
            subtitle="Add your work experience (e.g. Security Guard, Sales, Driver, Office Staff - even 1 or 2 months!)."
            actionTitle="Add Experience"
            onAction={openAddModal}
          />
        ) : (
          <>
            {resume.experience.map((item) => (
              <SectionCard
                key={item.id}
                title={`${item.role}${item.company ? ` – ${item.company}` : ''}`}
                badge={`Experience: ${item.duration || 'N/A'}`}
                onEdit={() => openEditModal(item)}
                onDelete={() => deleteExperience(item.id)}
              >
                {item.description ? (
                  <Text style={styles.cardDesc}>{item.description}</Text>
                ) : null}
              </SectionCard>
            ))}

            <Button
              title="Add Experience"
              variant="outline"
              onPress={openAddModal}
              icon={<Ionicons name="add-circle-outline" size={20} color={Colors.primary} />}
              style={styles.addBtn}
            />
          </>
        )}

        <View style={styles.footerRow}>
          <Button
            title="Continue to Custom Sections"
            onPress={() => router.push('/resume/custom' as any)}
            icon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
            style={{ width: '100%' }}
          />
        </View>
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={[
            styles.modalOverlay,
            Platform.OS === 'android' && keyboardHeight > 0
              ? { paddingBottom: Math.max(keyboardHeight - insets.bottom, 0) }
              : null,
          ]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => {
              Keyboard.dismiss();
              setModalVisible(false);
            }}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Experience' : 'Add Experience'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              automaticallyAdjustKeyboardInsets
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{ paddingBottom: 16 }}
            >
              <Input
                label="Job Role / Position"
                placeholder="e.g. Security Guard / Cashier / Sales Executive"
                value={role}
                onChangeText={(text) => {
                  setRole(text);
                  if (text.trim()) setRoleError('');
                }}
                required
                error={roleError}
              />

              <Input
                label="Company / Workplace"
                placeholder="e.g. D-Mart / Supermarket"
                value={company}
                onChangeText={setCompany}
                optional
              />

              <Input
                label="Experience Duration (Months or Years)"
                placeholder="e.g. 2 Months / 6 Months / 1 Year"
                value={duration}
                onChangeText={setDuration}
                optional
              />

              {/* Quick Presets for Month/Year */}
              <Text style={styles.presetLabel}>Quick Select Duration:</Text>
              <View style={styles.presetContainer}>
                {DURATION_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    style={[
                      styles.presetChip,
                      duration === preset ? styles.activePresetChip : null,
                    ]}
                    onPress={() => setDuration(preset)}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        duration === preset ? styles.activePresetText : null,
                      ]}
                    >
                      {preset}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input
                label="Work Responsibilities / Duties"
                placeholder="Monitored store premises and ensured safety of customers, staff, and property. Checked entry and exit points..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                optional
              />

              <View style={styles.modalActions}>
                <Button
                  title="Cancel"
                  variant="secondary"
                  onPress={() => setModalVisible(false)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Save"
                  onPress={handleSaveItem}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  backBtn: {
    padding: 6,
  },
  navTitle: {
    ...Typography.h3,
    fontSize: 17,
  },
  nextTextBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  nextText: {
    ...Typography.bodyBold,
    color: Colors.primary,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  cardDesc: {
    ...Typography.subtext,
    color: Colors.textSecondary,
  },
  addBtn: {
    marginVertical: Spacing.md,
  },
  footerRow: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '85%',
    width: '100%',
    ...Shadows.large,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    ...Typography.h2,
    fontSize: 20,
  },
  presetLabel: {
    ...Typography.caption,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  presetContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activePresetChip: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  presetText: {
    ...Typography.caption,
    fontWeight: '600',
    color: Colors.text,
  },
  activePresetText: {
    color: Colors.primary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
});
