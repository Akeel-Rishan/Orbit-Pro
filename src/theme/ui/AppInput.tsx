import { useState, type ComponentProps } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { radius, spacing, typography } from '../tokens';
import { useTheme } from '../useTheme';
import { minimumTouchTarget } from './controlMetrics';

type AppInputProps = Pick<
  TextInputProps,
  | 'value'
  | 'onChangeText'
  | 'onSubmitEditing'
  | 'submitBehavior'
  | 'returnKeyType'
  | 'secureTextEntry'
  | 'autoComplete'
  | 'autoCapitalize'
  | 'autoCorrect'
  | 'keyboardType'
  | 'onFocus'
  | 'onBlur'
> & {
  label: string;
  error?: string;
  disabled?: boolean;
  ref?: ComponentProps<typeof TextInput>['ref'];
};

export function AppInput({
  label,
  error,
  disabled,
  onFocus,
  onBlur,
  ...inputProps
}: AppInputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = focused
    ? colors.focus
    : error
    ? colors.danger
    : colors.border;

  return (
    <View style={styles.field}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        collapsable={false}
      >
        <Text style={[styles.label, { color: colors.primaryText }]}>
          {label}
        </Text>
      </View>
      <TextInput
        {...inputProps}
        accessibilityLabel={error ? `${label}. Error: ${error}` : label}
        accessibilityState={{ disabled }}
        editable={!disabled}
        onFocus={event => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={event => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            borderColor,
            color: colors.primaryText,
            backgroundColor: disabled ? colors.surface : colors.background,
          },
          focused && styles.focused,
        ]}
      />
      {error && (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          collapsable={false}
        >
          <Text style={[styles.error, { color: colors.danger }]}>
            Error: {error}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: typography.body,
  input: {
    ...typography.body,
    minHeight: minimumTouchTarget,
    minWidth: minimumTouchTarget,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  focused: { borderWidth: 2, padding: spacing.sm - 1 },
  error: typography.caption,
});
