import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ResumeTemplateMeta } from '@/constants/templates';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';

interface TemplateCardProps {
  template: ResumeTemplateMeta;
  isSelected?: boolean;
  onSelect: (template: ResumeTemplateMeta) => void;
  onPreview?: (template: ResumeTemplateMeta) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  isSelected,
  onSelect,
  onPreview,
}) => {
  const renderThumbnail = () => {
    switch (template.id) {
      case 'classic_ats':
        return (
          <View style={[styles.thumbnail, styles.atsThumbnail]}>
            {/* Centered LaTeX Header */}
            <View style={styles.atsHeader}>
              <View style={[styles.line, { width: 60, height: 5, backgroundColor: '#000', marginBottom: 3 }]} />
              <View style={[styles.line, { width: 110, height: 3, backgroundColor: '#555' }]} />
              <View style={styles.atsDivider} />
            </View>
            {/* Sections */}
            <View style={styles.thumbSection}>
              <View style={[styles.line, { width: 50, height: 3.5, backgroundColor: '#000', marginBottom: 2 }]} />
              <View style={styles.atsSubDivider} />
              <View style={[styles.line, { width: '90%', height: 2.5, backgroundColor: '#888', marginBottom: 2 }]} />
              <View style={[styles.line, { width: '75%', height: 2.5, backgroundColor: '#888', marginBottom: 4 }]} />
            </View>
            <View style={styles.thumbSection}>
              <View style={[styles.line, { width: 45, height: 3.5, backgroundColor: '#000', marginBottom: 2 }]} />
              <View style={styles.atsSubDivider} />
              <View style={[styles.line, { width: '85%', height: 2.5, backgroundColor: '#888', marginBottom: 2 }]} />
              <View style={[styles.line, { width: '60%', height: 2.5, backgroundColor: '#888' }]} />
            </View>
          </View>
        );

      case 'traditional':
        return (
          <View style={[styles.thumbnail, styles.traditionalThumbnail]}>
            {/* Traditional Bio Header */}
            <View style={{ marginBottom: 4 }}>
              <View style={[styles.line, { width: 70, height: 5, backgroundColor: '#1e3a8a', marginBottom: 3 }]} />
              <View style={[styles.line, { width: 95, height: 3, backgroundColor: '#475569' }]} />
            </View>
            {/* Mini Table */}
            <View style={styles.miniTable}>
              <View style={styles.miniTableRowHeader}>
                <View style={[styles.miniTableCell, { flex: 2 }]}><View style={[styles.line, { width: 25, height: 2, backgroundColor: '#fff' }]} /></View>
                <View style={[styles.miniTableCell, { flex: 2 }]}><View style={[styles.line, { width: 25, height: 2, backgroundColor: '#fff' }]} /></View>
                <View style={[styles.miniTableCell, { flex: 1 }]}><View style={[styles.line, { width: 15, height: 2, backgroundColor: '#fff' }]} /></View>
              </View>
              <View style={styles.miniTableRow}>
                <View style={[styles.miniTableCell, { flex: 2 }]}><View style={[styles.line, { width: 22, height: 2, backgroundColor: '#94a3b8' }]} /></View>
                <View style={[styles.miniTableCell, { flex: 2 }]}><View style={[styles.line, { width: 22, height: 2, backgroundColor: '#94a3b8' }]} /></View>
                <View style={[styles.miniTableCell, { flex: 1 }]}><View style={[styles.line, { width: 12, height: 2, backgroundColor: '#94a3b8' }]} /></View>
              </View>
              <View style={styles.miniTableRow}>
                <View style={[styles.miniTableCell, { flex: 2 }]}><View style={[styles.line, { width: 20, height: 2, backgroundColor: '#94a3b8' }]} /></View>
                <View style={[styles.miniTableCell, { flex: 2 }]}><View style={[styles.line, { width: 20, height: 2, backgroundColor: '#94a3b8' }]} /></View>
                <View style={[styles.miniTableCell, { flex: 1 }]}><View style={[styles.line, { width: 12, height: 2, backgroundColor: '#94a3b8' }]} /></View>
              </View>
            </View>
            {/* Bio data */}
            <View style={{ marginTop: 4 }}>
              <View style={[styles.line, { width: 40, height: 3, backgroundColor: '#1e3a8a', marginBottom: 2 }]} />
              <View style={[styles.line, { width: '70%', height: 2, backgroundColor: '#94a3b8', marginBottom: 1.5 }]} />
              <View style={[styles.line, { width: '60%', height: 2, backgroundColor: '#94a3b8' }]} />
            </View>
          </View>
        );

      case 'executive':
        return (
          <View style={[styles.thumbnail, styles.executiveThumbnail]}>
            {/* Executive White Header + Bottom Navy Border */}
            <View style={styles.execBanner}>
              <View style={[styles.line, { width: 65, height: 5, backgroundColor: '#0f172a', marginBottom: 2 }]} />
              <View style={[styles.line, { width: 85, height: 2.5, backgroundColor: '#475569' }]} />
            </View>
            {/* Content with Left-Bordered Navy Section Headers */}
            <View style={{ padding: 6 }}>
              <View style={{ borderLeftWidth: 2, borderLeftColor: '#0f172a', backgroundColor: '#f8fafc', paddingLeft: 3, paddingVertical: 1, marginBottom: 3 }}>
                <View style={[styles.line, { width: 42, height: 3, backgroundColor: '#0f172a' }]} />
              </View>
              <View style={[styles.line, { width: '85%', height: 2, backgroundColor: '#64748b', marginBottom: 1.5 }]} />
              <View style={[styles.line, { width: '70%', height: 2, backgroundColor: '#64748b', marginBottom: 5 }]} />

              <View style={{ borderLeftWidth: 2, borderLeftColor: '#0f172a', backgroundColor: '#f8fafc', paddingLeft: 3, paddingVertical: 1, marginBottom: 3 }}>
                <View style={[styles.line, { width: 48, height: 3, backgroundColor: '#0f172a' }]} />
              </View>
              <View style={[styles.line, { width: '80%', height: 2, backgroundColor: '#64748b' }]} />
            </View>
          </View>
        );

      case 'minimal':
        return (
          <View style={[styles.thumbnail, styles.minimalThumbnail]}>
            <View style={{ padding: 8 }}>
              {/* Clean Minimal Name */}
              <View style={[styles.line, { width: 55, height: 4.5, backgroundColor: '#374151', marginBottom: 3 }]} />
              <View style={[styles.line, { width: 75, height: 2.5, backgroundColor: '#9ca3af', marginBottom: 8 }]} />
              
              <View style={[styles.line, { width: 35, height: 3, backgroundColor: '#374151', marginBottom: 3 }]} />
              <View style={[styles.line, { width: '80%', height: 2, backgroundColor: '#d1d5db', marginBottom: 2 }]} />
              <View style={[styles.line, { width: '65%', height: 2, backgroundColor: '#d1d5db', marginBottom: 6 }]} />
              
              <View style={[styles.line, { width: 30, height: 3, backgroundColor: '#374151', marginBottom: 3 }]} />
              <View style={[styles.line, { width: '75%', height: 2, backgroundColor: '#d1d5db' }]} />
            </View>
          </View>
        );

      case 'tech_compact':
      default:
        return (
          <View style={[styles.thumbnail, styles.techThumbnail]}>
            <View style={{ padding: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <View style={[styles.line, { width: 55, height: 5, backgroundColor: '#4f46e5' }]} />
                <View style={{ flexDirection: 'row', gap: 2 }}>
                  <View style={[styles.dot, { backgroundColor: '#4f46e5' }]} />
                  <View style={[styles.dot, { backgroundColor: '#4f46e5' }]} />
                </View>
              </View>
              {/* Tech Skill Chips */}
              <View style={{ flexDirection: 'row', gap: 3, marginBottom: 5 }}>
                <View style={[styles.chip, { backgroundColor: '#e0e7ff', width: 22, height: 6 }]} />
                <View style={[styles.chip, { backgroundColor: '#e0e7ff', width: 28, height: 6 }]} />
                <View style={[styles.chip, { backgroundColor: '#e0e7ff', width: 18, height: 6 }]} />
              </View>
              <View style={[styles.line, { width: 40, height: 3, backgroundColor: '#4f46e5', marginBottom: 2 }]} />
              <View style={[styles.line, { width: '85%', height: 2, backgroundColor: '#64748b', marginBottom: 1.5 }]} />
              <View style={[styles.line, { width: '60%', height: 2, backgroundColor: '#64748b' }]} />
            </View>
          </View>
        );
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onSelect(template)}
      style={[
        styles.card,
        isSelected && styles.selectedCard,
      ]}
    >
      <View style={styles.cardContent}>
        {/* Left Side: Miniature Sheet Thumbnail */}
        <View style={styles.thumbnailWrapper}>
          {renderThumbnail()}
          {template.badge && (
            <View style={[styles.badgePill, { backgroundColor: template.accentColor }]}>
              <Text style={styles.badgeText}>{template.badge}</Text>
            </View>
          )}
        </View>

        {/* Right Side: Info & Description */}
        <View style={styles.infoWrapper}>
          <View style={styles.titleRow}>
            <Text style={styles.templateName}>{template.name}</Text>
            {isSelected && (
              <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
            )}
          </View>

          <Text style={styles.tagText}>{template.tag}</Text>
          <Text style={styles.descriptionText} numberOfLines={2}>
            {template.description}
          </Text>

          <View style={styles.footerRow}>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => (onPreview ? onPreview(template) : onSelect(template))}
              style={styles.previewBtn}
            >
              <Ionicons name="eye-outline" size={13} color={Colors.text} />
              <Text style={styles.previewBtnText}>View Output</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => onSelect(template)}
              style={styles.chooseBtn}
            >
              <Text style={styles.chooseBtnText}>Select</Text>
              <Ionicons name="arrow-forward" size={13} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.xs,
  },
  selectedCard: {
    borderColor: Colors.primary,
    backgroundColor: '#F0F7FF',
    ...Shadows.sm,
  },
  cardContent: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: 14,
  },
  thumbnailWrapper: {
    position: 'relative',
    width: 105,
    height: 135,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    width: 100,
    height: 130,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    ...Shadows.xs,
  },
  line: {
    borderRadius: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  chip: {
    borderRadius: 3,
  },
  // ATS styling
  atsThumbnail: {
    padding: 6,
  },
  atsHeader: {
    alignItems: 'center',
    marginBottom: 4,
  },
  atsDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#000',
    marginTop: 3,
  },
  atsSubDivider: {
    width: '100%',
    height: 0.5,
    backgroundColor: '#333',
    marginBottom: 2,
  },
  thumbSection: {
    marginTop: 2,
  },
  // Traditional
  traditionalThumbnail: {
    padding: 6,
  },
  miniTable: {
    borderWidth: 0.5,
    borderColor: '#cbd5e1',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  miniTableRowHeader: {
    flexDirection: 'row',
    backgroundColor: '#1e3a8a',
    paddingVertical: 1.5,
    paddingHorizontal: 2,
  },
  miniTableRow: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: '#e2e8f0',
    paddingVertical: 1.5,
    paddingHorizontal: 2,
  },
  miniTableCell: {
    paddingHorizontal: 1,
  },
  // Executive
  executiveThumbnail: {
    backgroundColor: '#ffffff',
  },
  execBanner: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1.5,
    borderBottomColor: '#0f172a',
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  // Minimal
  minimalThumbnail: {
    backgroundColor: '#ffffff',
  },
  // Tech
  techThumbnail: {
    backgroundColor: '#ffffff',
  },
  badgePill: {
    position: 'absolute',
    top: 4,
    right: 4,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  infoWrapper: {
    flex: 1,
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  templateName: {
    ...Typography.bodyBold,
    fontSize: 16,
    color: Colors.text,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 2,
  },
  descriptionText: {
    ...Typography.subtext,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4.5,
    borderRadius: 6,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.text,
  },
  chooseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  chooseBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
});
