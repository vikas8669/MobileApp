import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardState } from '@/hooks/useKeyboardState';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar } from '@/components/resume/ProgressBar';
import { Button } from '@/components/resume/Button';
import { EmptyState } from '@/components/resume/EmptyState';
import { useResume } from '@/hooks/useResume';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

const POPULAR_SKILLS = [
  'MS Excel',
  'Tally Prime',
  'Basic Computer',
  'Data Entry',
  'Typing (40+ WPM)',
  'Communication',
  'Customer Support',
  'Accounting & Billing',
  'Vehicle Driver',
  'Store Management',
  'Problem Solving',
  'Time Management',
];

export default function ResumeSkillsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { keyboardVisible, keyboardHeight } = useKeyboardState();
  const { resume, addSkill, deleteSkill } = useResume();
  const [skillInput, setSkillInput] = useState('');

  const currentSkills = resume.skills || [];

  const handleAddCustom = async () => {
    if (skillInput.trim()) {
      await addSkill(skillInput.trim());
      setSkillInput('');
    }
  };

  const handleTogglePopular = async (name: string) => {
    const exists = currentSkills.some(
      (s) => s.name.toLowerCase() === name.toLowerCase()
    );
    if (exists) {
      const found = currentSkills.find(
        (s) => s.name.toLowerCase() === name.toLowerCase()
      );
      if (found) await deleteSkill(found.id);
    } else {
      await addSkill(name);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Skills (Optional)</Text>
        <TouchableOpacity style={styles.nextTextBtn} onPress={() => router.push('/resume/custom' as any)}>
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar currentStep={4} totalSteps={5} stepTitle="Skills & Computer Knowledge" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top + 8 : 0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            keyboardVisible && { paddingBottom: Math.max(keyboardHeight * 0.25, 72) },
          ]}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Custom Input */}
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Type a skill (e.g. MS Excel, Tally, Driving)..."
              placeholderTextColor={Colors.textMuted}
              value={skillInput}
              onChangeText={setSkillInput}
              onSubmitEditing={handleAddCustom}
              returnKeyType="done"
              style={styles.input}
            />
            <TouchableOpacity style={styles.addBtn} onPress={handleAddCustom}>
              <Ionicons name="add" size={22} color={Colors.white} />
            </TouchableOpacity>
          </View>

          {/* Selected Skills */}
          <Text style={styles.sectionHeader}>Selected Skills ({currentSkills.length})</Text>

          {currentSkills.length === 0 ? (
            <EmptyState
              icon="sparkles-outline"
              title="No skills added yet"
              subtitle="Tap any of the suggested popular skills below or type your own skills above."
            />
          ) : (
            <View style={styles.chipsContainer}>
              {currentSkills.map((item) => (
                <View key={item.id} style={styles.chip}>
                  <Text style={styles.chipText}>{item.name}</Text>
                  <TouchableOpacity
                    onPress={() => deleteSkill(item.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="close-circle" size={18} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Popular Quick Suggestions */}
          <View style={styles.suggestionsSection}>
            <Text style={styles.sectionHeader}>Quick Selective Skills (Tap to add)</Text>
            <View style={styles.chipsContainer}>
              {POPULAR_SKILLS.map((skillName) => {
                const isAdded = currentSkills.some(
                  (s) => s.name.toLowerCase() === skillName.toLowerCase()
                );
                return (
                  <TouchableOpacity
                    key={skillName}
                    onPress={() => handleTogglePopular(skillName)}
                    style={[styles.suggestedChip, isAdded ? styles.activeSuggestedChip : null]}
                  >
                    <Ionicons
                      name={isAdded ? 'checkmark-circle' : 'add-circle-outline'}
                      size={16}
                      color={isAdded ? Colors.white : Colors.primary}
                    />
                    <Text
                      style={[
                        styles.suggestedChipText,
                        isAdded ? styles.activeSuggestedText : null,
                      ]}
                    >
                      {skillName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.footerRow}>
            <Button
              title="Continue to Custom Sections"
              onPress={() => router.push('/resume/custom' as any)}
              icon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
              style={{ width: '100%' }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingLeft: Spacing.md,
    marginBottom: Spacing.lg,
  },
  input: {
    flex: 1,
    height: 48,
    ...Typography.body,
  },
  addBtn: {
    width: 44,
    height: 44,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md - 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 2,
  },
  sectionHeader: {
    ...Typography.bodyBold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderWidth: 1.5,
    borderColor: Colors.primaryBorder,
    borderRadius: BorderRadius.full,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 6,
  },
  chipText: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
  suggestionsSection: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  suggestedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primaryBorder,
    borderRadius: BorderRadius.full,
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 6,
  },
  activeSuggestedChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  suggestedChipText: {
    ...Typography.subtext,
    fontWeight: '600',
    color: Colors.primary,
  },
  activeSuggestedText: {
    color: Colors.white,
  },
  footerRow: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
});
