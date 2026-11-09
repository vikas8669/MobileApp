import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { RESUME_TEMPLATES, ResumeTemplateMeta } from '@/constants/templates';
import { TemplateCard } from '@/components/resume/TemplateCard';
import { TemplateOutputModal } from '@/components/resume/TemplateOutputModal';
import { ConfirmDialog } from '@/components/resume/ConfirmDialog';
import {
  getAllResumes,
  getDraftResume,
  saveDraftResume,
  createEmptyResume,
  saveResume,
  deleteResume,
} from '@/utils/resumeStorage';
import { ResumeData } from '@/types/resume';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { resumeApiService } from '@/services/resume.service';
import { authService } from '@/services/auth.service';

export default function ResumeIndexScreen() {
  const router = useRouter();
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [draftResume, setDraftResume] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showMyResumes, setShowMyResumes] = useState<boolean>(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<ResumeTemplateMeta | null>(null);

  const fetchResumes = useCallback(async () => {
    try {
      setLoading(true);
      // 1. Check local draft
      const draft = await getDraftResume();
      setDraftResume(draft);

      // 2. Local list
      const localList = await getAllResumes();
      setResumes(localList);

      // 3. Fetch from backend if logged in
      const user = await authService.getUser();
      if (user) {
        const apiRes = await resumeApiService.getResumes();
        if (apiRes.success && Array.isArray(apiRes.data)) {
          setResumes(apiRes.data);
          for (const item of apiRes.data) {
            await saveResume(item);
          }
        }
      }
    } catch (err) {
      // Offline fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchResumes();
    }, [fetchResumes])
  );

  const handleSelectTemplate = async (template: ResumeTemplateMeta) => {
    // 1. Get or create draft
    let active = draftResume || (await getDraftResume());
    if (!active) {
      active = createEmptyResume();
    }

    // 2. Update with chosen template
    active.templateId = template.id;
    active.templateVersion = template.version;
    await saveDraftResume(active);

    // 3. Navigate straight to Resume Builder!
    router.push({
      pathname: '/resume/preview' as any,
      params: { id: active._id || active.id },
    });
  };

  const handleContinueDraft = async () => {
    if (!draftResume) return;
    router.push({
      pathname: '/resume/preview' as any,
      params: { id: draftResume._id || draftResume.id },
    });
  };

  const handleEditSaved = async (item: ResumeData) => {
    await saveDraftResume(item);
    router.push({
      pathname: '/resume/preview' as any,
      params: { id: item._id || item.id },
    });
  };

  const handlePreviewSaved = async (item: ResumeData) => {
    await saveDraftResume(item);
    router.push({
      pathname: '/resume/preview' as any,
      params: { id: item._id || item.id },
    });
  };

  const confirmDelete = async () => {
    if (deleteTargetId) {
      await deleteResume(deleteTargetId);
      try {
        await resumeApiService.deleteResume(deleteTargetId);
      } catch (e) {
        // offline
      }
      setDeleteTargetId(null);
      fetchResumes();
    }
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'Recent';
    const d = new Date(timestamp);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchResumes}
            colors={[Colors.primary]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerPill}>
            <Ionicons name="document-text" size={14} color={Colors.primary} />
            <Text style={styles.headerPillText}>PrintPix Resume Builder</Text>
          </View>
          <Text style={styles.title}>Choose a Template</Text>
          <Text style={styles.subtitle}>
            Select a verified ATS template below. You'll enter your details next, then preview and download your high-res PDF.
          </Text>
        </View>

        {/* Continue Recent Draft Pill (if user has a draft in progress) */}
        {draftResume && draftResume.personal?.fullName ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleContinueDraft}
            style={styles.draftCard}
          >
            <View style={styles.draftLeft}>
              <View style={styles.draftIconWrapper}>
                <Ionicons name="create-outline" size={20} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.draftTitle}>
                  Continue Editing: {draftResume.personal.fullName}
                </Text>
                <Text style={styles.draftSubtitle}>
                  Draft in progress · {formatDate(draftResume.updatedAt)}
                </Text>
              </View>
            </View>
            <View style={styles.draftBtn}>
              <Text style={styles.draftBtnText}>Resume</Text>
              <Ionicons name="chevron-forward" size={14} color={Colors.white} />
            </View>
          </TouchableOpacity>
        ) : null}

        {/* Toggle to view saved resumes if any exist */}
        {resumes.length > 0 && (
          <TouchableOpacity
            style={styles.myResumesToggle}
            onPress={() => setShowMyResumes(!showMyResumes)}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="folder-open-outline" size={18} color={Colors.text} />
              <Text style={styles.myResumesToggleText}>
                My Saved Resumes ({resumes.length})
              </Text>
            </View>
            <Ionicons
              name={showMyResumes ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        )}

        {/* Saved Resumes Accordion / List */}
        {showMyResumes && resumes.length > 0 && (
          <View style={styles.savedSection}>
            {resumes.map((item) => (
              <View key={item.id} style={styles.savedCard}>
                <View style={styles.savedCardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.savedTitle} numberOfLines={1}>
                      {item.title || item.personal.fullName || 'Untitled Resume'}
                    </Text>
                    <Text style={styles.savedSubtitle}>
                      {formatDate(item.updatedAt)} · {item.templateId || 'Classic ATS'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => setDeleteTargetId(item.id)}
                  >
                    <Ionicons name="trash-outline" size={16} color={Colors.error} />
                  </TouchableOpacity>
                </View>

                <View style={styles.savedCardActions}>
                  <TouchableOpacity
                    style={styles.savedActionBtn}
                    onPress={() => handlePreviewSaved(item)}
                  >
                    <Ionicons name="eye-outline" size={15} color={Colors.text} />
                    <Text style={styles.savedActionText}>Preview</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.savedActionBtn, styles.savedActionBtnPrimary]}
                    onPress={() => handleEditSaved(item)}
                  >
                    <Ionicons name="pencil" size={15} color={Colors.white} />
                    <Text style={[styles.savedActionText, { color: Colors.white }]}>
                      Edit Details
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Section Heading */}
        <View style={styles.templatesHeaderRow}>
          <Text style={styles.templatesSectionTitle}>Available Templates</Text>
          <Text style={styles.templatesCount}>{RESUME_TEMPLATES.length} Designs</Text>
        </View>

        {/* Template Gallery Cards */}
        {RESUME_TEMPLATES.map((tmpl) => (
          <TemplateCard
            key={tmpl.id}
            template={tmpl}
            isSelected={draftResume?.templateId === tmpl.id}
            onPreview={(t) => setPreviewTemplate(t)}
            onSelect={handleSelectTemplate}
          />
        ))}
      </ScrollView>

      {/* Realistic Template Output Preview Modal */}
      <TemplateOutputModal
        visible={!!previewTemplate}
        initialTemplateId={previewTemplate?.id || 'classic_ats'}
        onSelectTemplate={handleSelectTemplate}
        onClose={() => setPreviewTemplate(null)}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        visible={!!deleteTargetId}
        title="Delete Resume"
        message="Are you sure you want to permanently delete this resume? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        isDanger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    marginBottom: Spacing.md,
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xs,
  },
  headerPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  title: {
    ...Typography.h1,
    fontSize: 24,
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.subtext,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  draftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#eff6ff',
    borderWidth: 1.5,
    borderColor: '#93c5fd',
    borderRadius: BorderRadius.lg,
    padding: 12,
    marginBottom: Spacing.md,
    ...Shadows.xs,
  },
  draftLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  draftIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftTitle: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.text,
  },
  draftSubtitle: {
    ...Typography.caption,
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  draftBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
  },
  draftBtnText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  myResumesToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  myResumesToggleText: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.text,
  },
  savedSection: {
    marginBottom: Spacing.md,
    gap: 8,
  },
  savedCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  savedCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  savedTitle: {
    ...Typography.bodyBold,
    fontSize: 15,
    color: Colors.text,
  },
  savedSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 4,
  },
  savedCardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  savedActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSubtle,
  },
  savedActionBtnPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  savedActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  templatesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    marginTop: 4,
  },
  templatesSectionTitle: {
    ...Typography.h3,
    fontSize: 16,
    color: Colors.text,
  },
  templatesCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
});
