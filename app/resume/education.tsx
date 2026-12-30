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
import { Education } from '@/types/resume';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';

export default function ResumeEducationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { keyboardHeight } = useKeyboardState();
  const { resume, addEducation, updateEducation, deleteEducation } = useResume();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Table Inputs
  const [qualification, setQualification] = useState('');
  const [board, setBoard] = useState('');
  const [year, setYear] = useState('');
  const [percentage, setPercentage] = useState('');
  const [qualError, setQualError] = useState('');

  const openAddModal = () => {
    setEditingId(null);
    setQualification('');
    setBoard('');
    setYear('');
    setPercentage('');
    setQualError('');
    setModalVisible(true);
  };

  const openEditModal = (item: Education) => {
    setEditingId(item.id);
    setQualification(item.qualification);
    setBoard(item.board);
    setYear(item.year);
    setPercentage(item.percentage);
    setQualError('');
    setModalVisible(true);
  };

  const handleSaveItem = async () => {
    if (!qualification.trim()) {
      setQualError('Qualification is required');
      return;
    }

    if (editingId) {
      await updateEducation({
        id: editingId,
        qualification: qualification.trim(),
        board: board.trim(),
        year: year.trim(),
        percentage: percentage.trim(),
      });
    } else {
      await addEducation({
        qualification: qualification.trim(),
        board: board.trim(),
        year: year.trim(),
        percentage: percentage.trim(),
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
        <Text style={styles.navTitle}>Academic Qualification</Text>
        <TouchableOpacity style={styles.nextTextBtn} onPress={() => router.push('/resume/experience' as any)}>
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar currentStep={2} totalSteps={5} stepTitle="Academic Qualification Table" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {resume.education.length === 0 ? (
          <EmptyState
            icon="school-outline"
            title="No academic qualification added"
            subtitle="Add your 10th, 12th, graduation, or diploma qualifications for the academic table."
            actionTitle="Add Qualification"
            onAction={openAddModal}
          />
        ) : (
          <>
            {resume.education.map((item, index) => (
              <SectionCard
                key={item.id}
                title={`${index + 1}. ${item.qualification}`}
                subtitle={`Board/University: ${item.board || 'N/A'}`}
                badge={`Year: ${item.year || 'N/A'} • ${item.percentage ? `${item.percentage}%` : ''}`}
                onEdit={() => openEditModal(item)}
                onDelete={() => deleteEducation(item.id)}
              />
            ))}

            <Button
              title="Add Qualification"
              variant="outline"
              onPress={openAddModal}
              icon={<Ionicons name="add-circle-outline" size={20} color={Colors.primary} />}
              style={styles.addBtn}
            />
          </>
        )}

        <View style={styles.footerRow}>
          <Button
            title="Continue to Experience"
            onPress={() => router.push('/resume/experience' as any)}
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
                {editingId ? 'Edit Qualification' : 'Add Qualification'}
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
                label="Qualification"
                placeholder="e.g. 10th / 12th / BA / B.Com / Diploma"
                value={qualification}
                onChangeText={(text) => {
                  setQualification(text);
                  if (text.trim()) setQualError('');
                }}
                required
                error={qualError}
              />

              <Input
                label="University / Board / School"
                placeholder="e.g. T.W.E.I. sen.sec.school / CBSE"
                value={board}
                onChangeText={setBoard}
                optional
              />

              <View style={styles.row}>
                <Input
                  label="Year"
                  placeholder="e.g. 2017"
                  value={year}
                  onChangeText={setYear}
                  keyboardType="numeric"
                  containerStyle={{ flex: 1 }}
                />
                <Input
                  label="Per % / Grade"
                  placeholder="e.g. 48.6"
                  value={percentage}
                  onChangeText={setPercentage}
                  containerStyle={{ flex: 1 }}
                />
              </View>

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
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
});
