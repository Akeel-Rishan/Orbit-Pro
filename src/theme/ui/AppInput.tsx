import { useState, type ComponentProps } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { FeatherIcon } from '../FeatherIcon';
import { radius, spacing, typography } from '../tokens';
import { useTheme } from '../useTheme';
import { IconButton } from './Actions';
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
  | 'placeholder'
> & {
  label: string;
  error?: string;
  disabled?: boolean;
  leadingIcon?: ComponentProps<typeof FeatherIcon>['name'];
  trailingAction?: ComponentProps<typeof IconButton>;
  ref?: ComponentProps<typeof TextInput>['ref'];
};

export function AppInput({
  label,
  error,
  disabled,
  leadingIcon,
  trailingAction,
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
      <View
        style={[
          styles.control,
          {
            borderColor,
            backgroundColor: disabled ? colors.surface : colors.field,
          },
          focused && styles.focused,
        ]}
      >
        {leadingIcon && (
          <FeatherIcon name={leadingIcon} size="sm" color="secondaryText" />
        )}
        <TextInput
          {...inputProps}
          disableFullscreenUI
          accessibilityLabel={error ? `${label}. Error: ${error}` : label}
          accessibilityState={{ disabled }}
          editable={!disabled}
          placeholderTextColor={colors.secondaryText}
          cursorColor={colors.accent}
          selectionColor={colors.pressed}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: colors.primaryText }]}
        />
        {trailingAction && <IconButton {...trailingAction} />}
      </View>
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
  label: typography.label,
  control: {
    borderWidth: 1,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingStart: spacing.ms,
  },
  input: {
    ...typography.body,
    flex: 1,
    minHeight: minimumTouchTarget,
    minWidth: 0,
    paddingVertical: spacing.sm,
    paddingEnd: spacing.ms,
  },
  focused: { borderWidth: 2, paddingStart: spacing.ms - 1 },
  error: typography.caption,
});
