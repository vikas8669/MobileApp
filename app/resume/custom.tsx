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
import { CustomSection } from '@/types/resume';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';

const SECTION_TITLE_SUGGESTIONS = [
  'KEY STRENGTHS',
  'CERTIFICATIONS',
  'REFERENCES',
  'HOBBIES',
  'PROJECTS & ACHIEVEMENTS',
];

export default function ResumeCustomSectionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { keyboardHeight } = useKeyboardState();
  const { resume, addCustomSection, updateCustomSection, deleteCustomSection } = useResume();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [titleError, setTitleError] = useState('');

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setTitleError('');
    setModalVisible(true);
  };

  const openEditModal = (item: CustomSection) => {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setTitleError('');
    setModalVisible(true);
  };

  const handleSaveItem = async () => {
    if (!title.trim()) {
      setTitleError('Section Title is required');
      return;
    }

    if (editingId) {
      await updateCustomSection({
        id: editingId,
        title: title.trim(),
        content: content.trim(),
      });
    } else {
      await addCustomSection({
        title: title.trim(),
        content: content.trim(),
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
        <Text style={styles.navTitle}>Custom Sections (Optional)</Text>
        <TouchableOpacity style={styles.nextTextBtn} onPress={() => router.push('/resume/preview' as any)}>
          <Text style={styles.nextText}>Preview</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar currentStep={5} totalSteps={5} stepTitle="Custom Sections" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {(resume.customSections || []).length === 0 ? (
          <EmptyState
            icon="add-circle-outline"
            title="No custom sections added"
            subtitle="Add any extra custom section (e.g. References, Hobbies, Certifications, Strengths) to your resume."
            actionTitle="Add Custom Section"
            onAction={openAddModal}
          />
        ) : (
          <>
            {(resume.customSections || []).map((item) => (
              <SectionCard
                key={item.id}
                title={item.title.toUpperCase()}
                onEdit={() => openEditModal(item)}
                onDelete={() => deleteCustomSection(item.id)}
              >
                <Text style={styles.cardContent}>{item.content}</Text>
              </SectionCard>
            ))}

            <Button
              title="Add Another Custom Section"
              variant="outline"
              onPress={openAddModal}
              icon={<Ionicons name="add-circle-outline" size={20} color={Colors.primary} />}
              style={styles.addBtn}
            />
          </>
        )}

        <View style={styles.footerRow}>
          <Button
            title="Preview Resume"
            onPress={() => router.push('/resume/preview' as any)}
            icon={<Ionicons name="eye-outline" size={18} color={Colors.white} />}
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
                {editingId ? 'Edit Custom Section' : 'Add Custom Section'}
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
                label="Section Title"
                placeholder="e.g. KEY STRENGTHS / REFERENCES / HOBBIES"
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (text.trim()) setTitleError('');
                }}
                required
                error={titleError}
              />

              {/* Suggestions */}
              <Text style={styles.suggestionLabel}>Suggestions:</Text>
              <View style={styles.suggestionContainer}>
                {SECTION_TITLE_SUGGESTIONS.map((sug) => (
                  <TouchableOpacity
                    key={sug}
                    style={styles.sugChip}
                    onPress={() => {
                      setTitle(sug);
                      setTitleError('');
                    }}
                  >
                    <Text style={styles.sugText}>+ {sug}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input
                label="Section Details / Text"
                placeholder="Enter details, bullet points, or description for this section..."
                value={content}
                onChangeText={setContent}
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
  cardContent: {
    ...Typography.subtext,
    color: Colors.text,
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
  suggestionLabel: {
    ...Typography.caption,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  suggestionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: Spacing.md,
  },
  sugChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sugText: {
    ...Typography.caption,
    color: Colors.primary,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
});
