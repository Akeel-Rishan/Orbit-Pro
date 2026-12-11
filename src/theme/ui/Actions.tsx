import { useRef, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FeatherIcon } from '../FeatherIcon';
import { iconSize, radius, spacing, typography } from '../tokens';
import { useTheme } from '../useTheme';
import { minimumTouchTarget } from './controlMetrics';

type ActionProps = {
  label: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  busy?: boolean;
};

type AppButtonProps = ActionProps & {
  accessibilityLabel?: string;
  accessibilityHint?: string;
  busyLabel?: string;
  tone?: 'primary' | 'secondary' | 'quiet';
  selected?: boolean;
  icon?: ComponentProps<typeof FeatherIcon>['name'];
  ref?: ComponentProps<typeof Pressable>['ref'];
};
type IconButtonProps = ActionProps & {
  icon: ComponentProps<typeof FeatherIcon>['name'];
};
type FilterChipProps = ActionProps & { selected: boolean };

type ActionViewProps = ActionProps & {
  accessibilityLabel?: string;
  accessibilityHint?: string;
  variant: 'primary' | 'secondary' | 'quiet' | 'icon' | 'chip';
  selected?: boolean;
  busyLabel?: string;
  icon?: ComponentProps<typeof FeatherIcon>['name'];
  ref?: AppButtonProps['ref'];
};

function ActionView({
  label,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  disabled,
  busy,
  variant,
  selected,
  busyLabel,
  icon,
  ref,
}: ActionViewProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(false);
  const activation = useRef(false);
  const pending = Boolean(busy || active);
  const blocked = Boolean(disabled || pending);
  const quiet = variant === 'quiet';
  const filled = (variant === 'primary' || (selected && !quiet)) && !disabled;
  const textColor = filled
    ? 'onAccent'
    : blocked
    ? 'secondaryText'
    : 'primaryText';
  const visibleLabel = pending && busyLabel ? busyLabel : label;

  async function activate() {
    if (blocked || activation.current) {
      return;
    }

    // Close the gap before React commits the pending state. The caller owns
    // request failures and resolves its promise after updating the screen.
    activation.current = true;
    try {
      const completion = onPress();
      if (completion) {
        setActive(true);
        await completion;
      }
    } finally {
      activation.current = false;
      setActive(false);
    }
  }

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={
        pending && busyLabel ? busyLabel : accessibilityLabel ?? label
      }
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: blocked, busy: pending, selected }}
      disabled={blocked}
      onPress={activate}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.target,
        variant === 'icon' && styles.iconTarget,
        variant === 'chip' && styles.chip,
        quiet && styles.quiet,
        {
          backgroundColor: pressed
            ? filled
              ? colors.primaryPressed
              : colors.pressed
            : filled
            ? colors.accent
            : quiet && selected
            ? colors.pressed
            : variant === 'icon' || quiet
            ? 'transparent'
            : colors.surface,
          borderColor:
            filled && focused
              ? colors.onAccent
              : focused || filled || (quiet && selected)
              ? colors.focus
              : variant === 'icon' || quiet
              ? 'transparent'
              : colors.border,
        },
      ]}
    >
      {icon && (
        <FeatherIcon
          name={icon}
          size={variant === 'icon' ? 'md' : 'sm'}
          color={textColor}
        />
      )}
      {variant === 'chip' && !selected && <View style={styles.chipIndicator} />}
      {variant !== 'icon' && (
        <Text
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.label,
            quiet && styles.quietLabel,
            { color: colors[textColor] },
          ]}
        >
          {visibleLabel}
        </Text>
      )}
    </Pressable>
  );
}

export function AppButton({ tone = 'primary', ...props }: AppButtonProps) {
  return <ActionView {...props} variant={tone} />;
}

export function IconButton({ icon, ...props }: IconButtonProps) {
  return <ActionView {...props} variant="icon" icon={icon} />;
}

export function FilterChip(props: FilterChipProps) {
  return (
    <ActionView
      {...props}
      variant="chip"
      icon={props.selected ? 'check' : undefined}
    />
  );
}

const styles = StyleSheet.create({
  target: {
    minWidth: minimumTouchTarget,
    minHeight: minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.ms,
  },
  iconTarget: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.round,
  },
  chip: { borderRadius: radius.round },
  chipIndicator: { width: iconSize.sm },
  quiet: {
    flexGrow: 1,
    flexDirection: 'column',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  quietLabel: { ...typography.caption, fontWeight: '600' },
  label: { ...typography.action, flexShrink: 1, textAlign: 'center' },
});
