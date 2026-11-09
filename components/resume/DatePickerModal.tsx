import React, { useState, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../constants/theme';

export interface DatePickerModalProps {
  visible: boolean;
  title?: string;
  initialDate?: string; // YYYY-MM-DD
  onConfirm: (formattedDate: string) => void;
  onCancel: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  visible,
  title = 'Select Date of Birth',
  initialDate,
  onConfirm,
  onCancel,
}) => {
  // Parse initial date
  const parsedDate = useMemo(() => {
    if (initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)) {
      const parts = initialDate.split('-');
      return {
        year: parseInt(parts[0], 10),
        month: parseInt(parts[1], 10) - 1,
        day: parseInt(parts[2], 10),
      };
    }
    return {
      year: 2002,
      month: 7, // August
      day: 15,
    };
  }, [initialDate]);

  const [selectedYear, setSelectedYear] = useState<number>(parsedDate.year);
  const [selectedMonth, setSelectedMonth] = useState<number>(parsedDate.month);
  const [selectedDay, setSelectedDay] = useState<number>(parsedDate.day);
  const [viewMode, setViewMode] = useState<'calendar' | 'years'>('calendar');

  // Days in selected month
  const daysInMonth = useMemo(() => {
    return new Date(selectedYear, selectedMonth + 1, 0).getDate();
  }, [selectedYear, selectedMonth]);

  // First day of month offset
  const startDayOffset = useMemo(() => {
    return new Date(selectedYear, selectedMonth, 1).getDay();
  }, [selectedYear, selectedMonth]);

  // Years array (1960 to 2026)
  const yearsList = useMemo(() => {
    const years: number[] = [];
    for (let y = 2026; y >= 1960; y--) {
      years.push(y);
    }
    return years;
  }, []);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
  };

  const handleDone = () => {
    const clampedDay = Math.min(selectedDay, daysInMonth);
    const mStr = String(selectedMonth + 1).padStart(2, '0');
    const dStr = String(clampedDay).padStart(2, '0');
    onConfirm(`${selectedYear}-${mStr}-${dStr}`);
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          {/* Title Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onCancel}>
              <Ionicons name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          {/* Selected Date Summary Display */}
          <View style={styles.selectedDisplay}>
            <TouchableOpacity
              style={styles.yearToggleBtn}
              onPress={() => setViewMode(viewMode === 'years' ? 'calendar' : 'years')}
            >
              <Text style={styles.selectedYearText}>{selectedYear}</Text>
              <Ionicons
                name={viewMode === 'years' ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={Colors.primary}
              />
            </TouchableOpacity>
            <Text style={styles.selectedDateText}>
              {MONTH_NAMES[selectedMonth]} {Math.min(selectedDay, daysInMonth)}
            </Text>
          </View>

          {viewMode === 'years' ? (
            /* Year Picker Scroll Grid */
            <ScrollView style={styles.yearScrollView} contentContainerStyle={styles.yearGrid}>
              {yearsList.map((y) => (
                <TouchableOpacity
                  key={y}
                  style={[
                    styles.yearChip,
                    selectedYear === y ? styles.activeYearChip : null,
                  ]}
                  onPress={() => {
                    setSelectedYear(y);
                    setViewMode('calendar');
                  }}
                >
                  <Text
                    style={[
                      styles.yearText,
                      selectedYear === y ? styles.activeYearText : null,
                    ]}
                  >
                    {y}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            /* Calendar View */
            <View>
              {/* Month Selector Bar */}
              <View style={styles.monthHeader}>
                <TouchableOpacity onPress={handlePrevMonth} style={styles.arrowBtn}>
                  <Ionicons name="chevron-back" size={20} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.monthText}>
                  {MONTH_NAMES[selectedMonth]} {selectedYear}
                </Text>
                <TouchableOpacity onPress={handleNextMonth} style={styles.arrowBtn}>
                  <Ionicons name="chevron-forward" size={20} color={Colors.text} />
                </TouchableOpacity>
              </View>

              {/* Day Headers (Sun - Sat) */}
              <View style={styles.weekDaysRow}>
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <Text key={d} style={styles.weekDayText}>
                    {d}
                  </Text>
                ))}
              </View>

              {/* Days Grid */}
              <View style={styles.daysGrid}>
                {/* Offset blanks */}
                {Array.from({ length: startDayOffset }).map((_, i) => (
                  <View key={`blank_${i}`} style={styles.dayCell} />
                ))}

                {/* Days */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const isSelected = dayNum === Math.min(selectedDay, daysInMonth);
                  return (
                    <TouchableOpacity
                      key={`day_${dayNum}`}
                      style={[styles.dayCell, isSelected ? styles.activeDayCell : null]}
                      onPress={() => handleSelectDay(dayNum)}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isSelected ? styles.activeDayText : null,
                        ]}
                      >
                        {dayNum}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <Button
              title="Cancel"
              variant="secondary"
              onPress={onCancel}
              style={{ flex: 1 }}
            />
            <Button
              title="Set Date"
              onPress={handleDone}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  dialog: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.large,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h3,
    fontSize: 18,
  },
  selectedDisplay: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  yearToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  selectedYearText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.primary,
  },
  selectedDateText: {
    ...Typography.h2,
    fontSize: 20,
    color: Colors.text,
    marginTop: 2,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  monthText: {
    ...Typography.bodyBold,
    color: Colors.text,
  },
  arrowBtn: {
    padding: 6,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 6,
  },
  weekDayText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.textMuted,
    width: 38,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.md,
  },
  dayCell: {
    width: '14.28%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },
  activeDayCell: {
    backgroundColor: Colors.primary,
  },
  dayText: {
    ...Typography.subtext,
    fontWeight: '600',
    color: Colors.text,
  },
  activeDayText: {
    color: Colors.white,
  },
  yearScrollView: {
    maxHeight: 220,
    marginBottom: Spacing.md,
  },
  yearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  yearChip: {
    width: 65,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceSubtle,
    alignItems: 'center',
  },
  activeYearChip: {
    backgroundColor: Colors.primary,
  },
  yearText: {
    ...Typography.subtext,
    fontWeight: '600',
    color: Colors.text,
  },
  activeYearText: {
    color: Colors.white,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
});
