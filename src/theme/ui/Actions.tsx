import { useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { FeatherIcon } from '../FeatherIcon';
import { radius, spacing, typography } from '../tokens';
import { useTheme } from '../useTheme';
import { minimumTouchTarget } from './controlMetrics';

type ActionProps = {
  label: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  busy?: boolean;
};

type AppButtonProps = ActionProps & {
  busyLabel?: string;
  ref?: ComponentProps<typeof Pressable>['ref'];
};
type IconButtonProps = ActionProps & {
  icon: ComponentProps<typeof FeatherIcon>['name'];
};
type FilterChipProps = ActionProps & { selected: boolean };

type ActionViewProps = ActionProps & {
  variant: 'primary' | 'icon' | 'chip';
  selected?: boolean;
  children?: ReactNode;
  busyLabel?: string;
  ref?: AppButtonProps['ref'];
};

function ActionView({
  label,
  onPress,
  disabled,
  busy,
  variant,
  selected,
  children,
  busyLabel,
  ref,
}: ActionViewProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(false);
  const activation = useRef(false);
  const pending = Boolean(busy || active);
  const blocked = Boolean(disabled || pending);
  const filled = variant === 'primary' && !blocked;
  const textColor = filled ? colors.onAccent : colors.primaryText;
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
      accessibilityLabel={visibleLabel}
      accessibilityState={{ disabled: blocked, busy: pending, selected }}
      disabled={blocked}
      onPress={activate}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.target,
        variant === 'icon' && styles.iconTarget,
        {
          backgroundColor: filled ? colors.accent : colors.surface,
          borderColor:
            filled && (pressed || focused)
              ? colors.onAccent
              : focused || selected || filled
              ? colors.focus
              : colors.border,
        },
        (pressed || focused || selected) && styles.emphasis,
        blocked && styles.blocked,
      ]}
    >
      {children}
      {variant !== 'icon' && (
        <Text
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.label, { color: textColor }]}
        >
          {visibleLabel}
        </Text>
      )}
    </Pressable>
  );
}

export function AppButton(props: AppButtonProps) {
  return <ActionView {...props} variant="primary" />;
}

export function IconButton({ icon, ...props }: IconButtonProps) {
  return (
    <ActionView {...props} variant="icon">
      <FeatherIcon name={icon} color="accent" />
    </ActionView>
  );
}

export function FilterChip(props: FilterChipProps) {
  return (
    <ActionView {...props} variant="chip">
      {props.selected && <FeatherIcon name="check" size="sm" color="accent" />}
    </ActionView>
  );
}

const styles = StyleSheet.create({
  target: {
    minWidth: minimumTouchTarget,
    minHeight: minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.sm,
  },
  iconTarget: { alignSelf: 'flex-start' },
  emphasis: { borderWidth: 2, padding: spacing.sm - 1 },
  blocked: { borderStyle: 'dashed' },
  label: { ...typography.body, flexShrink: 1, textAlign: 'center' },
});
