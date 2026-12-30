import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardState } from '@/hooks/useKeyboardState';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar } from '@/components/resume/ProgressBar';
import { Input } from '@/components/resume/Input';
import { Button } from '@/components/resume/Button';
import { DatePickerModal } from '@/components/resume/DatePickerModal';
import { useResume } from '@/hooks/useResume';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const MARITAL_OPTIONS = ['Unmarried', 'Married', 'Other'];

export default function ResumePersonalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const { keyboardVisible, keyboardHeight } = useKeyboardState();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { resume, updatePersonal } = useResume(id);

  // Contact & Header
  const [fullName, setFullName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [objective, setObjective] = useState('');

  // Bio-Data (Father's Name, DOB, Gender, etc.)
  const [showBioData, setShowBioData] = useState(false);
  const [fatherName, setFatherName] = useState('');
  const [dob, setDob] = useState('');
  const [languages, setLanguages] = useState('');
  const [gender, setGender] = useState('Male');
  const [nationality, setNationality] = useState('Indian');
  const [maritalStatus, setMaritalStatus] = useState('Unmarried');

  // Declaration, Date, Place
  const [declaration, setDeclaration] = useState('');
  const [date, setDate] = useState('');
  const [place, setPlace] = useState('');

  // Calendar Modal State
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Validation Error States
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    if (resume.personal) {
      setFullName(resume.personal.fullName || '');
      setJobTitle(resume.jobTitle || '');
      setAddress(resume.personal.address || '');
      setPhone(resume.personal.phone || '');
      setEmail(resume.personal.email || '');
      setObjective(
        resume.personal.objective !== undefined
          ? resume.personal.objective
          : 'To make contribution in the organization with best of my ability and also to Develop new skills during the interaction to achieve new heights.'
      );

      // Father & bio-data
      setFatherName(resume.personal.fatherName || '');
      setDob(resume.personal.dob || '');
      setLanguages(resume.personal.languages || '');
      setGender(resume.personal.gender || 'Male');
      setNationality(resume.personal.nationality || 'Indian');
      setMaritalStatus(resume.personal.maritalStatus || 'Unmarried');

      // Auto-open bio-data if already filled
      if (
        resume.personal.fatherName ||
        resume.visibility?.showFatherName ||
        resume.visibility?.showPersonalSection
      ) {
        setShowBioData(true);
      }

      setDeclaration(
        resume.personal.declaration !== undefined
          ? resume.personal.declaration
          : 'I hereby declare that the above information given by me is true to best of my Knowledge.'
      );
      setDate(resume.personal.date || '');
      setPlace(resume.personal.place || '');
    }
  }, [resume]);

  const validate = (): boolean => {
    let valid = true;

    if (!fullName.trim()) {
      setNameError('Full Name is required');
      valid = false;
    } else {
      setNameError('');
    }

    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      setPhoneError('Mobile Number is required');
      valid = false;
    } else if (!/^[0-9+\-\s]{7,15}$/.test(cleanPhone)) {
      setPhoneError('Please enter a valid mobile number');
      valid = false;
    } else {
      setPhoneError('');
    }

    return valid;
  };

  const handleNext = async () => {
    if (!validate()) return;

    await updatePersonal(
      {
        fullName: fullName.trim(),
        address: address.trim(),
        phone: phone.trim(),
        email: email.trim(),
        objective: objective.trim(),
        fatherName: showBioData ? fatherName.trim() : '',
        dob: showBioData ? dob.trim() : '',
        languages: languages.trim(),
        gender,
        nationality: nationality.trim(),
        maritalStatus,
        declaration: declaration.trim(),
        date: date.trim(),
        place: place.trim(),
      },
      {
        showFatherName: showBioData,
        showPersonalSection: showBioData,
        showDob: showBioData,
        showGender: showBioData,
        showMaritalStatus: showBioData,
      }
    );

    router.push('/resume/education' as any);
  };

  const handleJumpToPreview = async () => {
    await updatePersonal(
      {
        fullName: fullName.trim() || 'My Name',
        address: address.trim(),
        phone: phone.trim(),
        email: email.trim(),
        objective: objective.trim(),
        fatherName: showBioData ? fatherName.trim() : '',
        dob: showBioData ? dob.trim() : '',
        languages: languages.trim(),
        gender,
        nationality: nationality.trim(),
        maritalStatus,
        declaration: declaration.trim(),
        date: date.trim(),
        place: place.trim(),
      },
      {
        showFatherName: showBioData,
        showPersonalSection: showBioData,
      }
    );
    router.push({
      pathname: '/resume/preview' as any,
      params: { id: resume._id || resume.id },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.replace('/resume' as any)}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Personal & Contact</Text>
        <TouchableOpacity style={styles.previewHeaderBtn} onPress={handleJumpToPreview}>
          <Ionicons name="eye-outline" size={16} color={Colors.primary} />
          <Text style={styles.previewHeaderText}>Preview</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar currentStep={1} totalSteps={5} stepTitle="Personal Details & Verification" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top + 8 : 0}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scrollContent,
            keyboardVisible && { paddingBottom: Math.max(keyboardHeight * 0.25, 96) },
          ]}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Main Contact Section */}
          <Text style={styles.sectionHeader}>Contact Information</Text>

          <Input
            label="Full Name"
            placeholder="e.g. Rahul Sharma"
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              if (text.trim()) setNameError('');
            }}
            required
            error={nameError}
            autoCapitalize="words"
            icon={<Ionicons name="person-outline" size={18} color={Colors.textSecondary} />}
          />

          <Input
            label="Professional Job Title"
            placeholder="e.g. Full Stack Developer / Software Engineer"
            value={jobTitle}
            onChangeText={setJobTitle}
            optional
            autoCapitalize="words"
            icon={<Ionicons name="briefcase-outline" size={18} color={Colors.textSecondary} />}
          />

          <Input
            label="Address / Location"
            placeholder="City, State, Country"
            value={address}
            onChangeText={setAddress}
            optional
            icon={<Ionicons name="location-outline" size={18} color={Colors.textSecondary} />}
          />

          <Input
            label="Mobile Number"
            placeholder="+91 98765 43210"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (text.trim()) setPhoneError('');
            }}
            required
            error={phoneError}
            keyboardType="phone-pad"
            icon={<Ionicons name="call-outline" size={18} color={Colors.textSecondary} />}
          />

          <Input
            label="Email Address"
            placeholder="name@example.com"
            value={email}
            onChangeText={setEmail}
            optional
            keyboardType="email-address"
            autoCapitalize="none"
            icon={<Ionicons name="mail-outline" size={18} color={Colors.textSecondary} />}
          />

          <Input
            label="Career Objective / Summary"
            placeholder="Dedicated professional with proven skills in software development..."
            value={objective}
            onChangeText={setObjective}
            optional
            multiline
            numberOfLines={3}
          />

          {/* BIO-DATA & FATHER'S DETAILS VISIBILITY TOGGLE (MATCHING WEB) */}
          <View style={styles.bioToggleCard}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons
                  name={showBioData ? 'eye' : 'eye-off-outline'}
                  size={18}
                  color={showBioData ? Colors.primary : Colors.textSecondary}
                />
                <Text style={styles.bioToggleTitle}>
                  {showBioData ? "Bio-Data & Father's Name (Shown)" : "Bio-Data & Father's Name (Hidden)"}
                </Text>
              </View>
              <Text style={styles.bioToggleSub}>
                {showBioData
                  ? "Bio-data is active. Great for traditional academic & government resumes."
                  : "Hidden by default for modern ATS tech resumes. Tap to unhide if needed."}
              </Text>
            </View>
            <Switch
              value={showBioData}
              onValueChange={setShowBioData}
              trackColor={{ false: '#cbd5e1', true: Colors.primary }}
              thumbColor="#ffffff"
            />
          </View>

          {/* Collapsible / Expandable Father & Bio-Data fields */}
          {showBioData ? (
            <View style={styles.bioDataBox}>
              <Text style={[styles.sectionHeader, { color: '#1e3a8a' }]}>
                Personal Bio-Data Details
              </Text>

              <Input
                label="Father's Name"
                placeholder="e.g. Ramesh Sharma"
                value={fatherName}
                onChangeText={setFatherName}
                optional
                autoCapitalize="words"
                icon={<Ionicons name="people-outline" size={18} color={Colors.textSecondary} />}
              />

              <View style={styles.row}>
                {/* Calendar Date of Birth Input */}
                <View style={{ flex: 1 }}>
                  <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                    <View pointerEvents="none">
                      <Input
                        label="Date of Birth"
                        placeholder="YYYY-MM-DD"
                        value={dob}
                        optional
                        icon={<Ionicons name="calendar-outline" size={18} color={Colors.primary} />}
                      />
                    </View>
                  </TouchableOpacity>
                </View>

                <Input
                  label="Nationality"
                  placeholder="e.g. Indian"
                  value={nationality}
                  onChangeText={setNationality}
                  optional
                  containerStyle={{ flex: 1 }}
                />
              </View>

              {/* Gender Selector Dropdown */}
              <View style={styles.pickerContainer}>
                <Text style={styles.pickerLabel}>Gender</Text>
                <View style={styles.chipRow}>
                  {GENDER_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.chipBtn,
                        gender === option ? styles.activeChipBtn : null,
                      ]}
                      onPress={() => setGender(option)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          gender === option ? styles.activeChipText : null,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Marital Status Selector Dropdown */}
              <View style={styles.pickerContainer}>
                <Text style={styles.pickerLabel}>Marital Status</Text>
                <View style={styles.chipRow}>
                  {MARITAL_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.chipBtn,
                        maritalStatus === option ? styles.activeChipBtn : null,
                      ]}
                      onPress={() => setMaritalStatus(option)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          maritalStatus === option ? styles.activeChipText : null,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          ) : null}

          {/* Languages Known */}
          <Input
            label="Languages Known"
            placeholder="e.g. English, Hindi, Punjabi"
            value={languages}
            onChangeText={setLanguages}
            onFocus={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 140)}
            optional
            icon={<Ionicons name="language-outline" size={18} color={Colors.textSecondary} />}
          />

          <View style={styles.actionBtnRow}>
            <TouchableOpacity
              style={styles.previewBottomBtn}
              onPress={handleJumpToPreview}
              activeOpacity={0.8}
            >
              <Ionicons name="eye-outline" size={18} color={Colors.primary} />
              <Text style={styles.previewBottomBtnText}>Live Preview</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.continueBottomBtn}
              onPress={handleNext}
              activeOpacity={0.85}
            >
              <Text style={styles.continueBottomBtnText}>Continue</Text>
              <Ionicons name="arrow-forward" size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Picker Modal */}
      <DatePickerModal
        visible={showDatePicker}
        title="Select Date of Birth"
        initialDate={dob}
        onConfirm={(dateString: string) => {
          setDob(dateString);
          setShowDatePicker(false);
        }}
        onCancel={() => setShowDatePicker(false)}
      />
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    padding: 6,
  },
  navTitle: {
    ...Typography.h3,
    fontSize: 17,
  },
  previewHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryLight,
  },
  previewHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  sectionHeader: {
    ...Typography.h3,
    fontSize: 16,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  bioToggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: 14,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
    ...Shadows.xs,
  },
  bioToggleTitle: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.text,
  },
  bioToggleSub: {
    ...Typography.caption,
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  bioDataBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: BorderRadius.lg,
    padding: 14,
    marginBottom: Spacing.md,
  },
  pickerContainer: {
    marginBottom: Spacing.md,
  },
  pickerLabel: {
    ...Typography.subtext,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeChipBtn: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  chipText: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  activeChipText: {
    color: Colors.primary,
  },
  submitBtn: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  previewBottomBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  previewBottomBtnText: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
  continueBottomBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary,
    ...Shadows.sm,
  },
  continueBottomBtnText: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.white,
  },
});
