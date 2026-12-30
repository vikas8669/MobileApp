import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/* =====================================================================
   PURE FORMAT / SPLIT HELPERS (Lossless round-tripping for small fields)
   ===================================================================== */

export function splitAddress(address?: string): { city: string; region: string } {
  const raw = address || '';
  const commaIdx = raw.indexOf(',');
  if (commaIdx === -1) {
    return { city: raw, region: '' };
  }
  return {
    city: raw.slice(0, commaIdx),
    region: raw.slice(commaIdx + 1).replace(/^\s+/, ''),
  };
}

export function joinAddress(city: string, region: string): string {
  const hasCity = city.trim().length > 0;
  const hasRegion = region.trim().length > 0;
  if (hasCity && hasRegion) return `${city}, ${region}`;
  if (hasCity) return city;
  if (hasRegion) return region;
  return '';
}

export function splitDuration(duration?: string): {
  from: string;
  to: string;
  isCurrent: boolean;
} {
  const raw = (duration || '').trim();
  if (!raw) return { from: '', to: '', isCurrent: false };

  const sepMatch = raw.match(/\s*(?:–|—|-|\bto\b)\s*/i);
  if (!sepMatch || sepMatch.index === undefined) {
    const isPresentOnly = /^present$/i.test(raw);
    return {
      from: isPresentOnly ? '' : raw,
      to: isPresentOnly ? 'Present' : '',
      isCurrent: isPresentOnly,
    };
  }

  const from = raw.slice(0, sepMatch.index);
  const to = raw.slice(sepMatch.index + sepMatch[0].length);
  const isCurrent = /^(present|current|ongoing|till date|now)$/i.test(to.trim());
  return { from, to, isCurrent };
}

export function joinDuration(from: string, to: string, isCurrent: boolean): string {
  const cleanFrom = from.trim();
  const cleanTo = isCurrent ? 'Present' : to.trim();
  if (cleanFrom && cleanTo) return `${from} – ${cleanTo}`;
  if (cleanFrom) return from;
  if (cleanTo) return cleanTo;
  return '';
}

export function applyBoldFormatting(
  text: string,
  selection?: { start: number; end: number }
): string {
  if (selection && selection.end > selection.start && selection.end <= text.length) {
    const before = text.slice(0, selection.start);
    const selected = text.slice(selection.start, selection.end);
    const after = text.slice(selection.end);

    if (selected.startsWith('**') && selected.endsWith('**') && selected.length >= 4) {
      return `${before}${selected.slice(2, -2)}${after}`;
    }
    if (before.endsWith('**') && after.startsWith('**')) {
      return `${before.slice(0, -2)}${selected}${after.slice(2)}`;
    }
    return `${before}**${selected}**${after}`;
  }

  if (!text || text.trim() === '') return '**keyword**';
  const trimmed = text.trim();
  if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length >= 4) {
    return trimmed.slice(2, -2);
  }
  return `**${trimmed}**`;
}

export function moveArrayItem<T>(items: T[], index: number, direction: 'up' | 'down'): T[] {
  const targetIdx = direction === 'up' ? index - 1 : index + 1;
  if (targetIdx < 0 || targetIdx >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(targetIdx, 0, moved);
  return next;
}

/* =====================================================================
   SMALL FIELD & TWO-COLUMN ROW PRIMITIVES
   ===================================================================== */

export interface SmallFieldProps extends TextInputProps {
  label: string;
  required?: boolean;
  hint?: string;
  containerStyle?: ViewStyle;
  rightActionLabel?: string;
  onRightAction?: () => void;
  showVisibilityToggle?: boolean;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  allowClear?: boolean;
}

export const SmallField: React.FC<SmallFieldProps> = ({
  label,
  required,
  hint,
  containerStyle,
  rightActionLabel,
  onRightAction,
  showVisibilityToggle,
  isVisible = true,
  onToggleVisibility,
  allowClear,
  value,
  onChangeText,
  multiline,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.fieldWrap, containerStyle]}>
      <View style={styles.fieldLabelRow}>
        <Text style={styles.fieldLabel} numberOfLines={1}>
          {label}
          {required ? <Text style={styles.requiredMark}> *</Text> : null}
        </Text>

        <View style={styles.fieldLabelActions}>
          {rightActionLabel && onRightAction ? (
            <TouchableOpacity onPress={onRightAction} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
              <Text style={styles.rightActionText}>{rightActionLabel}</Text>
            </TouchableOpacity>
          ) : null}

          {showVisibilityToggle && onToggleVisibility ? (
            <TouchableOpacity
              onPress={onToggleVisibility}
              style={[
                styles.visChip,
                !isVisible && styles.visChipHidden,
              ]}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Ionicons
                name={isVisible ? 'eye-outline' : 'eye-off-outline'}
                size={12}
                color={isVisible ? '#059669' : '#64748b'}
              />
              <Text style={[styles.visChipText, !isVisible && styles.visChipTextHidden]}>
                {isVisible ? 'Shown' : 'Hidden'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View
        style={[
          styles.inputBox,
          focused && styles.inputBoxFocused,
          multiline && styles.inputBoxMultiline,
          !isVisible && styles.inputBoxDimmed,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          multiline={multiline}
          placeholderTextColor="#94a3b8"
          textAlignVertical={multiline ? 'top' : 'center'}
          style={[
            styles.inputControl,
            multiline && styles.inputControlMultiline,
            style,
          ]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />

        {allowClear && !!value && onChangeText ? (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            style={styles.clearBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close-circle" size={16} color="#94a3b8" />
          </TouchableOpacity>
        ) : null}
      </View>

      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
};

export const FieldRow: React.FC<{ children: React.ReactNode; style?: ViewStyle }> = ({
  children,
  style,
}) => <View style={[styles.fieldRow, style]}>{children}</View>;

/* =====================================================================
   QUICK CHIPS BAR
   ===================================================================== */

export interface QuickChipsProps {
  label?: string;
  options: string[];
  selected?: string | string[];
  onSelect: (option: string) => void;
  prefixIcon?: keyof typeof Ionicons.glyphMap;
}

export const QuickChips: React.FC<QuickChipsProps> = ({
  label,
  options,
  selected,
  onSelect,
  prefixIcon,
}) => {
  const isSelected = (opt: string) => {
    if (Array.isArray(selected)) {
      return selected.some((s) => s.toLowerCase() === opt.toLowerCase());
    }
    return typeof selected === 'string' && selected.toLowerCase() === opt.toLowerCase();
  };

  return (
    <View style={styles.chipsBlock}>
      {label ? <Text style={styles.chipsLabel}>{label}</Text> : null}
      <View style={styles.chipsWrap}>
        {options.map((opt) => {
          const active = isSelected(opt);
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.quickChip, active && styles.quickChipActive]}
              onPress={() => onSelect(opt)}
              activeOpacity={0.75}
            >
              {prefixIcon ? (
                <Ionicons
                  name={active ? 'checkmark' : prefixIcon}
                  size={12}
                  color={active ? '#ffffff' : '#2563eb'}
                />
              ) : null}
              <Text style={[styles.quickChipText, active && styles.quickChipTextActive]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

/* =====================================================================
   SECTION CONTROL BAR (Order + Show/Hide)
   ===================================================================== */

export interface SectionControlBarProps {
  sectionKey: string;
  title: string;
  isVisible: boolean;
  sectionOrder: string[];
  onMove: (secKey: string, direction: 'up' | 'down') => void;
  onToggleVisibility: () => void;
}

export const SectionControlBar: React.FC<SectionControlBarProps> = ({
  sectionKey,
  title,
  isVisible,
  sectionOrder,
  onMove,
  onToggleVisibility,
}) => {
  const orderIndex = sectionOrder.indexOf(sectionKey);
  const posNum = orderIndex !== -1 ? orderIndex + 1 : 1;
  const totalSecs = sectionOrder.length;
  const isFirst = orderIndex <= 0;
  const isLast = orderIndex === -1 || orderIndex >= totalSecs - 1;

  return (
    <View style={styles.controlBox}>
      <View style={styles.controlInfoRow}>
        <View
          style={[
            styles.controlIconWrap,
            { backgroundColor: isVisible ? '#ecfdf5' : '#f1f5f9' },
          ]}
        >
          <Ionicons
            name={isVisible ? 'eye-outline' : 'eye-off-outline'}
            size={17}
            color={isVisible ? '#059669' : '#94a3b8'}
          />
        </View>
        <View style={styles.controlTitleCol}>
          <View style={styles.controlBadgeRow}>
            <Text style={styles.controlTitle}>{title}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: isVisible ? '#d1fae5' : '#f1f5f9' },
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  { color: isVisible ? '#065f46' : '#64748b' },
                ]}
              >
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
              onPress={() => onMove(sectionKey, 'up')}
            >
              <Ionicons name="arrow-up" size={14} color={isFirst ? '#cbd5e1' : '#334155'} />
              <Text style={[styles.moveBtnText, isFirst && styles.textDisabled]}>Up</Text>
            </TouchableOpacity>
            <View style={styles.moveDivider} />
            <TouchableOpacity
              style={[styles.moveBtn, isLast && styles.btnDisabled]}
              disabled={isLast}
              onPress={() => onMove(sectionKey, 'down')}
            >
              <Ionicons name="arrow-down" size={14} color={isLast ? '#cbd5e1' : '#334155'} />
              <Text style={[styles.moveBtnText, isLast && styles.textDisabled]}>Down</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View />
        )}

        <TouchableOpacity
          style={[
            styles.toggleBtn,
            { backgroundColor: isVisible ? '#f8fafc' : '#059669' },
          ]}
          onPress={onToggleVisibility}
        >
          <Text
            style={[
              styles.toggleBtnText,
              { color: isVisible ? '#dc2626' : '#ffffff' },
            ]}
          >
            {isVisible ? 'Hide Section' : 'Show Section'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/* =====================================================================
   COLLAPSIBLE & REORDERABLE ITEM CARD SHELL
   ===================================================================== */

export interface ItemCardShellProps {
  title: string;
  subtitle?: string;
  index: number;
  total: number;
  defaultExpanded?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}

export const ItemCardShell: React.FC<ItemCardShellProps> = ({
  title,
  subtitle,
  index,
  total,
  defaultExpanded = true,
  onMoveUp,
  onMoveDown,
  onDelete,
  children,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <View style={styles.cardShell}>
      <TouchableOpacity
        style={styles.cardShellHeader}
        onPress={() => setExpanded((prev) => !prev)}
        activeOpacity={0.75}
      >
        <View style={styles.cardIndexPill}>
          <Text style={styles.cardIndexText}>{index + 1}</Text>
        </View>

        <View style={styles.cardTitleWrap}>
          <Text style={styles.cardShellTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.cardShellSub} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.cardHeaderActions}>
          {total > 1 && onMoveUp ? (
            <TouchableOpacity
              onPress={onMoveUp}
              disabled={index === 0}
              style={[styles.iconSquareBtn, index === 0 && styles.btnDisabled]}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            >
              <Ionicons name="chevron-up" size={15} color="#475569" />
            </TouchableOpacity>
          ) : null}
          {total > 1 && onMoveDown ? (
            <TouchableOpacity
              onPress={onMoveDown}
              disabled={index === total - 1}
              style={[styles.iconSquareBtn, index === total - 1 && styles.btnDisabled]}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            >
              <Ionicons name="chevron-down" size={15} color="#475569" />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity
            onPress={onDelete}
            style={styles.iconSquareBtn}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
          >
            <Ionicons name="trash-outline" size={15} color="#ef4444" />
          </TouchableOpacity>
          <Ionicons
            name={expanded ? 'chevron-up-circle-outline' : 'chevron-down-circle-outline'}
            size={18}
            color="#2563eb"
          />
        </View>
      </TouchableOpacity>

      {expanded ? <View style={styles.cardShellBody}>{children}</View> : null}
    </View>
  );
};

/* =====================================================================
   SHARED BULLET POINTS EDITOR (1 small field per point + selection bold)
   ===================================================================== */

export interface BulletPointsEditorProps {
  title: string;
  points: string[];
  placeholderPrefix?: string;
  addButtonLabel?: string;
  starterChips?: string[];
  onChange: (nextPoints: string[]) => void;
}

export const BulletPointsEditor: React.FC<BulletPointsEditorProps> = ({
  title,
  points,
  placeholderPrefix = 'Point',
  addButtonLabel = 'Add Point',
  starterChips,
  onChange,
}) => {
  const selectionsRef = useRef<Record<number, { start: number; end: number }>>({});

  const handlePointChange = (pIdx: number, val: string) => {
    const next = [...points];
    next[pIdx] = val;
    onChange(next);
  };

  const handleToggleBold = (pIdx: number) => {
    const next = [...points];
    next[pIdx] = applyBoldFormatting(next[pIdx] || '', selectionsRef.current[pIdx]);
    onChange(next);
  };

  const handleDeletePoint = (pIdx: number) => {
    const next = points.filter((_, i) => i !== pIdx);
    onChange(next);
  };

  const handleAddPoint = (preset = '') => {
    if (
      preset &&
      points.length > 0 &&
      points[points.length - 1].trim() === ''
    ) {
      const next = [...points];
      next[next.length - 1] = preset;
      onChange(next);
      return;
    }
    onChange([...points, preset]);
  };

  return (
    <View style={styles.bulletSectionContainer}>
      <View style={styles.bulletHeaderRow}>
        <Text style={styles.bulletTitle}>{title}</Text>
        <View style={styles.bulletTipBadge}>
          <Text style={styles.bulletTipBadgeText}>Select text + tap [B] for bold</Text>
        </View>
      </View>

      {points.length === 0 ? (
        <Text style={styles.emptyPointsHint}>
          No points yet. Tap below or use a starter phrase.
        </Text>
      ) : (
        points.map((pt, pIdx) => (
          <View key={`pt_${pIdx}`} style={styles.bulletItemRow}>
            <View style={styles.bulletNumBadge}>
              <Text style={styles.bulletNumText}>{pIdx + 1}</Text>
            </View>
            <TextInput
              style={styles.bulletInput}
              value={pt}
              multiline
              placeholder={`${placeholderPrefix} ${pIdx + 1}...`}
              placeholderTextColor="#94a3b8"
              textAlignVertical="top"
              onSelectionChange={(e) => {
                selectionsRef.current[pIdx] = e.nativeEvent.selection;
              }}
              onChangeText={(val) => handlePointChange(pIdx, val)}
            />
            <View style={styles.bulletBtnCol}>
              <TouchableOpacity
                style={styles.boldButton}
                onPress={() => handleToggleBold(pIdx)}
              >
                <Text style={styles.boldButtonText}>B</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBulletButton}
                onPress={() => handleDeletePoint(pIdx)}
              >
                <Ionicons name="trash-outline" size={14} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      {starterChips && starterChips.length > 0 ? (
        <View style={styles.starterChipsRow}>
          {starterChips.map((chip) => (
            <TouchableOpacity
              key={chip}
              style={styles.starterChip}
              onPress={() => handleAddPoint(chip)}
            >
              <Ionicons name="flash-outline" size={11} color="#2563eb" />
              <Text style={styles.starterChipText}>{chip}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      <TouchableOpacity style={styles.addPointBtn} onPress={() => handleAddPoint('')}>
        <Ionicons name="add" size={15} color="#2563eb" />
        <Text style={styles.addPointBtnText}>{addButtonLabel}</Text>
      </TouchableOpacity>
    </View>
  );
};

/* =====================================================================
   SHARED TAG LIST ADDER (Fixes comma-typing bug for Skills & Languages)
   ===================================================================== */

export interface TagListEditorProps {
  label?: string;
  items: string[];
  placeholder?: string;
  suggestions?: string[];
  onChange: (nextItems: string[]) => void;
}

export const TagListEditor: React.FC<TagListEditorProps> = ({
  label,
  items,
  placeholder = 'Type item and tap Add...',
  suggestions,
  onChange,
}) => {
  const [draft, setDraft] = useState('');

  const addValues = (rawText: string) => {
    const incoming = rawText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    const existingLower = new Set(items.map((x) => x.toLowerCase()));
    const merged = [...items];
    for (const val of incoming) {
      if (!existingLower.has(val.toLowerCase())) {
        existingLower.add(val.toLowerCase());
        merged.push(val);
      }
    }
    onChange(merged);
    setDraft('');
  };

  const toggleItem = (val: string) => {
    const exists = items.some((x) => x.toLowerCase() === val.toLowerCase());
    if (exists) {
      onChange(items.filter((x) => x.toLowerCase() !== val.toLowerCase()));
    } else {
      onChange([...items, val]);
    }
  };

  return (
    <View style={styles.tagEditorWrap}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}

      <View style={styles.tagInputRow}>
        <TextInput
          style={styles.tagTextInput}
          value={draft}
          onChangeText={setDraft}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          returnKeyType="done"
          onSubmitEditing={() => addValues(draft)}
        />
        <TouchableOpacity
          style={[styles.tagAddBtn, !draft.trim() && styles.tagAddBtnMuted]}
          onPress={() => addValues(draft)}
          disabled={!draft.trim()}
        >
          <Ionicons name="add" size={16} color="#ffffff" />
          <Text style={styles.tagAddBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {items.length > 0 ? (
        <View style={styles.selectedTagsWrap}>
          {items.map((item, idx) => (
            <View key={`${item}_${idx}`} style={styles.selectedTagChip}>
              <Text style={styles.selectedTagText}>{item}</Text>
              <TouchableOpacity
                onPress={() => onChange(items.filter((_, i) => i !== idx))}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Ionicons name="close-circle" size={15} color="#2563eb" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ) : null}

      {suggestions && suggestions.length > 0 ? (
        <QuickChips
          label="Quick Add (Tap to toggle):"
          options={suggestions}
          selected={items}
          onSelect={toggleItem}
          prefixIcon="add-circle-outline"
        />
      ) : null}
    </View>
  );
};

/* =====================================================================
   FOCUS-GUARDED SPLIT FIELD PAIR HOOK (Zero cursor jumps or eaten spaces)
   ===================================================================== */

export function useSyncedSplitPair<T>(
  externalValue: T,
  splitFn: (val: T) => [string, string],
  joinFn: (a: string, b: string) => T
) {
  const initial = splitFn(externalValue);
  const [first, setFirst] = useState(initial[0]);
  const [second, setSecond] = useState(initial[1]);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (isFocusedRef.current) return;
    const joined = joinFn(first, second);
    if (joined !== externalValue) {
      const next = splitFn(externalValue);
      setFirst(next[0]);
      setSecond(next[1]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalValue]);

  const handleFocus = () => {
    isFocusedRef.current = true;
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
  };

  return {
    first,
    second,
    setFirst,
    setSecond,
    handleFocus,
    handleBlur,
  };
}

const styles = StyleSheet.create({
  fieldWrap: {
    marginTop: 8,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
    flexShrink: 1,
  },
  requiredMark: {
    color: '#ef4444',
  },
  fieldLabelActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rightActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
  },
  visChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 10,
  },
  visChipHidden: {
    backgroundColor: '#f1f5f9',
    borderColor: '#cbd5e1',
  },
  visChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  visChipTextHidden: {
    color: '#64748b',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  inputBoxFocused: {
    borderColor: '#2563eb',
    backgroundColor: '#ffffff',
  },
  inputBoxMultiline: {
    alignItems: 'flex-start',
    paddingVertical: 6,
  },
  inputBoxDimmed: {
    opacity: 0.65,
  },
  inputControl: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
    paddingVertical: 8,
    minHeight: 38,
  },
  inputControlMultiline: {
    minHeight: 74,
    paddingVertical: 4,
  },
  clearBtn: {
    paddingLeft: 6,
  },
  fieldHint: {
    fontSize: 10.5,
    color: '#64748b',
    marginTop: 3,
  },

  // Quick chips
  chipsBlock: {
    marginTop: 8,
  },
  chipsLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 5,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  quickChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  quickChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  quickChipTextActive: {
    color: '#ffffff',
  },

  // Section control bar
  controlBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  controlInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  controlIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlTitleCol: {
    flex: 1,
  },
  controlBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  controlTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  posBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  posBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#2563eb',
  },
  controlActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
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
    paddingVertical: 5,
  },
  moveDivider: {
    width: 1,
    height: 15,
    backgroundColor: '#e2e8f0',
  },
  moveBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
  },
  btnDisabled: {
    opacity: 0.35,
  },
  textDisabled: {
    color: '#94a3b8',
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  toggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },

  // Item card shell
  cardShell: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden',
  },
  cardShellHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  cardIndexPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIndexText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1d4ed8',
  },
  cardTitleWrap: {
    flex: 1,
  },
  cardShellTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardShellSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  cardHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconSquareBtn: {
    padding: 4,
    borderRadius: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardShellBody: {
    padding: 10,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },

  // Bullet editor
  bulletSectionContainer: {
    marginTop: 10,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 8,
  },
  bulletHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 6,
  },
  bulletTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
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
  emptyPointsHint: {
    fontSize: 11.5,
    color: '#64748b',
    fontStyle: 'italic',
    marginBottom: 6,
  },
  bulletItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 7,
  },
  bulletNumBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  bulletNumText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  bulletInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 12.5,
    color: '#0f172a',
    minHeight: 38,
  },
  bulletBtnCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  boldButton: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boldButtonText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  deleteBulletButton: {
    padding: 5,
    borderRadius: 6,
    backgroundColor: '#fef2f2',
  },
  starterChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 6,
  },
  starterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  starterChipText: {
    fontSize: 10.5,
    color: '#2563eb',
    fontWeight: '600',
  },
  addPointBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 7,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#93c5fd',
    borderRadius: 6,
    backgroundColor: '#eff6ff',
    marginTop: 2,
  },
  addPointBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2563eb',
  },

  // Tag list editor
  tagEditorWrap: {
    marginTop: 4,
  },
  tagInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  tagTextInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
    color: '#0f172a',
    minHeight: 38,
  },
  tagAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 38,
    justifyContent: 'center',
  },
  tagAddBtnMuted: {
    backgroundColor: '#94a3b8',
  },
  tagAddBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  selectedTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  selectedTagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#93c5fd',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  selectedTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e40af',
  },
});
