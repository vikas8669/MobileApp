import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardState } from '@/hooks/useKeyboardState';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useResume } from '@/hooks/useResume';
import { RESUME_TEMPLATES, getTemplateMeta } from '@/constants/templates';
import { ResumeTemplateId } from '@/types/resume';
import { Colors } from '@/constants/theme';
import { downloadResumePdf } from '@/utils/resumePdf';
import { authService } from '@/services/auth.service';
import { resumeApiService } from '@/services/resume.service';
import { markResumeUnlockedLocally, isResumeUnlockedLocally, saveDraftResume, saveResume } from '@/utils/resumeStorage';
import { MasterResumePreview } from '@/components/resume/TemplateRenderers';
import { ResumeSectionEditor } from '@/components/resume/ResumeSectionEditor';

export default function ResumePreviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { keyboardVisible, keyboardHeight } = useKeyboardState();
  const { id, mode, templateId } = useLocalSearchParams<{
    id?: string;
    mode?: string;
    templateId?: ResumeTemplateId;
  }>();
  const { resume, updateResume, setTemplate, saveStatus } = useResume(id, templateId);
  const [downloading, setDownloading] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'editor'>(
    mode === 'editor' ? 'editor' : 'preview'
  );

  // Dynamic Payment & Price Status
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [credits, setCredits] = useState(0);
  const [starterPrice, setStarterPrice] = useState<number | null>(null);

  React.useEffect(() => {
    if (mode === 'editor' || mode === 'preview') {
      setViewMode(mode);
    }
  }, [mode]);

  const loadStatus = useCallback(async () => {
    try {
      const targetId = resume._id || resume.id;
      const [isAuth, isLocal, res] = await Promise.all([
        authService.isAuthenticated(),
        Promise.all([
          isResumeUnlockedLocally(targetId),
          resume._id ? isResumeUnlockedLocally(resume._id) : Promise.resolve(false),
          resume.id ? isResumeUnlockedLocally(resume.id) : Promise.resolve(false),
        ]).then((flags) => flags.some(Boolean)),
        resumeApiService.getPaymentStatus(targetId),
      ]);

      const statusData = res.data || (res as any);
      if (res.success && statusData) {
        const serverUnlocked = Boolean(
          isAuth &&
            (statusData.isFreeAdmin ||
              statusData.isAdmin ||
              statusData.isCurrentResumeUnlocked ||
              (statusData.unlockedResumeIds || []).includes(targetId) ||
              (resume._id && (statusData.unlockedResumeIds || []).includes(resume._id)))
        );

        setIsUnlocked(serverUnlocked);
        if (serverUnlocked) {
          await markResumeUnlockedLocally(targetId);
          if (resume._id) await markResumeUnlockedLocally(resume._id);
        }
        setCredits(isAuth ? statusData.credits || 0 : 0);

        if (Array.isArray(statusData.plans) && statusData.plans.length > 0) {
          const prices = statusData.plans
            .map((p: any) => p.priceRupees)
            .filter((p: any) => typeof p === 'number' && p > 0);
          if (prices.length > 0) {
            setStarterPrice(Math.min(...prices));
          }
        }
      } else if (isAuth && isLocal) {
        // Offline fallback only when authenticated
        setIsUnlocked(true);
      }
    } catch {
      // Offline fallback
    }
  }, [resume._id, resume.id]);

  useFocusEffect(
    useCallback(() => {
      loadStatus();
    }, [loadStatus])
  );

  const currentTemplate = getTemplateMeta(resume.templateId);

  const handleDownload = async () => {
    // 1. Check if user is logged in
    const isAuth = await authService.isAuthenticated();
    const currentId = resume._id || resume.id;

    if (!isAuth) {
      router.push({
        pathname: '/resume/export' as any,
        params: { id: currentId },
      });
      return;
    }

    try {
      setDownloading(true);

      // 2. Ensure latest resume version is persisted on backend so Mongo _id & version match web
      let effectiveId = resume._id;
      let effectiveResume = resume;
      if (
        !effectiveId ||
        effectiveId.startsWith('draft_') ||
        effectiveId.startsWith('resume_') ||
        resume.isUnsynced
      ) {
        try {
          const saveRes = await resumeApiService.saveResume(resume);
          if (saveRes.success && saveRes.data?._id) {
            effectiveId = saveRes.data._id;
            effectiveResume = {
              ...resume,
              _id: effectiveId,
              revision: saveRes.data.revision || resume.revision,
              isUnsynced: false,
            };
            await saveDraftResume(effectiveResume);
            await saveResume(effectiveResume);
          }
        } catch (saveErr) {
          console.warn('Backend sync prior to preview download:', saveErr);
        }
      }

      const targetId = effectiveId || resume.id;
      const isLocal =
        (await isResumeUnlockedLocally(targetId)) ||
        (effectiveId ? await isResumeUnlockedLocally(effectiveId) : false) ||
        (resume.id ? await isResumeUnlockedLocally(resume.id) : false);

      // 3. Always query authoritative backend status when online (matches web PrintPix)
      const statusRes = await resumeApiService.getPaymentStatus(targetId);
      const statusData = statusRes.data || (statusRes as any);

      if (!statusRes.success) {
        if (
          statusRes.message?.includes('Unauthorized') ||
          statusRes.message?.includes('token') ||
          statusRes.message?.includes('Authentication')
        ) {
          Alert.alert(
            'Session Expired',
            'Your session has expired. Please sign in again to download your resume.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign In', onPress: () => router.push('/login' as any) },
            ]
          );
          return;
        }

        if (isLocal) {
          setIsUnlocked(true);
          await downloadResumePdf(effectiveResume);
          return;
        }

        Alert.alert(
          'Notice',
          statusRes.message || 'Unable to verify resume status. Please check your internet connection.'
        );
        return;
      }

      const isServerUnlocked = Boolean(
        statusData?.isFreeAdmin ||
          statusData?.isAdmin ||
          statusData?.isCurrentResumeUnlocked ||
          (statusData?.unlockedResumeIds || []).includes(targetId) ||
          (effectiveId && (statusData?.unlockedResumeIds || []).includes(effectiveId))
      );

      if (isServerUnlocked) {
        setIsUnlocked(true);
        await markResumeUnlockedLocally(targetId);
        if (effectiveId) await markResumeUnlockedLocally(effectiveId);
        await downloadResumePdf(effectiveResume);
        return;
      }

      if ((statusData?.credits || 0) > 0) {
        const consumeRes = await resumeApiService.consumeCredit(targetId);
        if (!consumeRes.success) {
          if (
            consumeRes.message?.includes('Unauthorized') ||
            consumeRes.message?.includes('token') ||
            consumeRes.message?.includes('Authentication')
          ) {
            Alert.alert('Session Expired', 'Please sign in again to apply your credit.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign In', onPress: () => router.push('/login' as any) },
            ]);
            return;
          }
          Alert.alert(
            'Credit Error',
            consumeRes.message || 'Could not apply your download credit. Please try again.'
          );
          return;
        }

        setCredits(Math.max(0, (statusData?.credits || 1) - 1));
        setIsUnlocked(true);
        await markResumeUnlockedLocally(targetId);
        if (effectiveId) await markResumeUnlockedLocally(effectiveId);
        await downloadResumePdf(effectiveResume);
        return;
      }

      // 4. Not unlocked and 0 credits -> open Export / Payment Packs screen
      router.push({
        pathname: '/resume/export' as any,
        params: { id: targetId },
      });
    } catch (e: any) {
      Alert.alert('Download Error', e?.message || 'Failed to prepare resume download.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.navTitle}>Resume Builder</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    saveStatus === 'saved'
                      ? Colors.success
                      : saveStatus === 'saving'
                      ? Colors.primary
                      : Colors.warning,
                },
              ]}
            />
            <Text style={styles.statusText}>
              {saveStatus === 'saved'
                ? 'All changes saved'
                : saveStatus === 'saving'
                ? 'Saving draft...'
                : 'Offline buffer'}
            </Text>
          </View>
        </View>

        {/* Export / Download Button in Nav Header */}
        <TouchableOpacity style={styles.exportTextBtn} onPress={handleDownload} disabled={downloading}>
          {downloading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Ionicons name="download-outline" size={17} color="#ffffff" />
              <Text style={styles.exportText}>Export</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Segmented Mode Switcher: [Live Preview] | [Edit Details & Sections] */}
      <View style={styles.segmentedContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, viewMode === 'preview' && styles.segmentBtnActive]}
          onPress={() => setViewMode('preview')}
        >
          <Ionicons
            name="eye-outline"
            size={16}
            color={viewMode === 'preview' ? '#2563eb' : '#64748b'}
          />
          <Text
            style={[styles.segmentBtnText, viewMode === 'preview' && styles.segmentBtnTextActive]}
          >
            Live Preview
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, viewMode === 'editor' && styles.segmentBtnActive]}
          onPress={() => setViewMode('editor')}
        >
          <Ionicons
            name="create-outline"
            size={16}
            color={viewMode === 'editor' ? '#2563eb' : '#64748b'}
          />
          <Text
            style={[styles.segmentBtnText, viewMode === 'editor' && styles.segmentBtnTextActive]}
          >
            Edit Details & Sections
          </Text>
        </TouchableOpacity>
      </View>

      {/* Horizontal Template Selector Bar (Preview Mode) */}
      {viewMode === 'preview' ? (
        <View style={styles.templateBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.templateScroll}
          >
            {RESUME_TEMPLATES.map((tpl) => {
              const isSelected = (resume.templateId || 'classic_ats') === tpl.id;
              return (
                <TouchableOpacity
                  key={tpl.id}
                  style={[styles.templateChip, isSelected && styles.templateChipSelected]}
                  onPress={() => setTemplate(tpl.id as ResumeTemplateId)}
                >
                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={15} color="#2563eb" style={{ marginRight: 4 }} />
                  ) : (
                    <Ionicons name="document-text-outline" size={14} color="#64748b" style={{ marginRight: 4 }} />
                  )}
                  <Text style={[styles.templateChipText, isSelected && styles.templateChipTextSelected]}>
                    {tpl.name}
                  </Text>
                  {tpl.badge ? (
                    <View style={[styles.tplBadge, isSelected && styles.tplBadgeSelected]}>
                      <Text style={[styles.tplBadgeText, isSelected && styles.tplBadgeTextSelected]}>
                        {tpl.badge}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Main Body */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top + 8 : 0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            viewMode === 'editor' && styles.editorScrollContent,
            keyboardVisible && { paddingBottom: Math.max(keyboardHeight * 0.25, 36) },
          ]}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {viewMode === 'preview' ? (
            <>
              {/* Template Info Card */}
              <View style={styles.templateInfoCard}>
                <Ionicons name="sparkles" size={16} color={Colors.primary} />
                <Text style={styles.templateInfoText} numberOfLines={1}>
                  Active: <Text style={{ fontWeight: '700' }}>{currentTemplate.name}</Text> • {currentTemplate.tag}
                </Text>
              </View>

              {/* Master Template Preview Engine */}
              <MasterResumePreview data={resume} />
            </>
          ) : (
            /* Real-Time Tabbed Section Editor */
            <ResumeSectionEditor
              data={resume}
              onChange={updateResume}
              onDoneEditing={() => setViewMode('preview')}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Sticky Action Bar (hidden while typing so fields stay clear) */}
      {!keyboardVisible ? (
        <View style={styles.bottomBar}>
          {viewMode === 'preview' ? (
            <TouchableOpacity
              style={styles.bottomEditBtn}
              onPress={() => setViewMode('editor')}
            >
              <Ionicons name="create-outline" size={18} color="#2563eb" />
              <Text style={styles.bottomEditBtnText}>Edit Details</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.bottomEditBtn}
              onPress={() => setViewMode('preview')}
            >
              <Ionicons name="eye-outline" size={18} color="#2563eb" />
              <Text style={styles.bottomEditBtnText}>View Preview</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.bottomDownloadBtn}
            onPress={handleDownload}
            disabled={downloading}
          >
            {downloading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Ionicons
                  name={
                    isUnlocked
                      ? 'checkmark-circle-outline'
                      : credits > 0
                      ? 'wallet-outline'
                      : 'download-outline'
                  }
                  size={18}
                  color="#ffffff"
                />
                <Text style={styles.bottomDownloadBtnText}>
                  {isUnlocked
                    ? 'Download PDF (Free)'
                    : credits > 0
                    ? `Download PDF (${credits} Cr)`
                    : starterPrice !== null
                    ? `Download PDF • ₹${starterPrice}`
                    : 'Download PDF'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  statusText: {
    fontSize: 11,
    color: '#64748b',
  },
  exportTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  exportText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },

  // Segmented view toggle
  segmentedContainer: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 10,
    padding: 3,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748b',
  },
  segmentBtnTextActive: {
    color: '#2563eb',
    fontWeight: '700',
  },

  // Template Pills Bar
  templateBar: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 8,
  },
  templateScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  templateChipSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  templateChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  templateChipTextSelected: {
    color: '#2563eb',
    fontWeight: '700',
  },
  tplBadge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
  },
  tplBadgeSelected: {
    backgroundColor: '#2563eb',
  },
  tplBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#475569',
  },
  tplBadgeTextSelected: {
    color: '#ffffff',
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 90,
  },
  editorScrollContent: {
    paddingHorizontal: 0,
    paddingTop: 6,
    paddingBottom: 90,
  },
  templateInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    gap: 8,
  },
  templateInfoText: {
    fontSize: 12,
    color: '#1e40af',
    flex: 1,
  },

  // Bottom action bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 12,
  },
  bottomEditBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
    gap: 6,
  },
  bottomEditBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563eb',
  },
  bottomDownloadBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    gap: 6,
  },
  bottomDownloadBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
