import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { Colors, BorderRadius, Spacing, Typography } from '../../constants/theme';

export interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  style,
  textStyle,
  disabled,
  ...rest
}) => {
  const getContainerStyle = (): ViewStyle => {
    let base: ViewStyle = { ...styles.container };

    if (size === 'sm') base = { ...base, ...styles.sizeSm };
    if (size === 'lg') base = { ...base, ...styles.sizeLg };

    switch (variant) {
      case 'secondary':
        base = { ...base, backgroundColor: Colors.surfaceSubtle, borderWidth: 0 };
        break;
      case 'outline':
        base = { ...base, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary };
        break;
      case 'danger':
        base = { ...base, backgroundColor: Colors.error, borderWidth: 0 };
        break;
      case 'ghost':
        base = { ...base, backgroundColor: 'transparent', borderWidth: 0 };
        break;
      case 'primary':
      default:
        base = { ...base, backgroundColor: Colors.primary, borderWidth: 0 };
        break;
    }

    if (disabled || loading) {
      base = { ...base, opacity: 0.6 };
    }

    return base;
  };

  const getTextStyle = (): TextStyle => {
    let baseText: TextStyle = { ...styles.text };

    if (size === 'sm') baseText = { ...baseText, fontSize: 13 };
    if (size === 'lg') baseText = { ...baseText, fontSize: 17 };

    switch (variant) {
      case 'secondary':
        return { ...baseText, color: Colors.text };
      case 'outline':
      case 'ghost':
        return { ...baseText, color: Colors.primary };
      case 'danger':
      case 'primary':
      default:
        return { ...baseText, color: Colors.white };
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? Colors.primary : Colors.white}
        />
      ) : (
        <>
          {icon}
          <Text style={[getTextStyle(), icon ? { marginLeft: 8 } : null, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  sizeSm: {
    paddingVertical: 8,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  sizeLg: {
    paddingVertical: 16,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
  },
  text: {
    ...Typography.bodyBold,
    textAlign: 'center',
  },
});
