import { useEffect, useRef, type ComponentProps } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FeatherIcon } from '../FeatherIcon';
import { radius, spacing, typography } from '../tokens';
import { useTheme } from '../useTheme';
import { AppButton } from './Actions';

type StatusCopy = { title: string; description?: string; announce?: boolean };
type EmptyStateProps = StatusCopy & {
  action?: ComponentProps<typeof AppButton>;
  icon?: ComponentProps<typeof FeatherIcon>['name'];
};
type ErrorStateProps = StatusCopy & {
  retry?: ComponentProps<typeof AppButton>;
  centered?: boolean;
};

function useStatusAnnouncement(message: string, enabled: boolean) {
  const previous = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (enabled && message !== previous.current) {
      AccessibilityInfo.announceForAccessibility(message);
    }
    previous.current = enabled ? message : undefined;
  }, [message, enabled]);
}

function StatusMessage({
  title,
  description,
  announce = true,
  centered,
}: StatusCopy & { centered?: boolean }) {
  const { colors } = useTheme();
  useStatusAnnouncement(
    description ? `${title}. ${description}` : title,
    announce,
  );

  return (
    <>
      <Text
        accessibilityRole="header"
        style={[
          styles.heading,
          { color: colors.primaryText },
          centered && styles.centered,
        ]}
      >
        {title}
      </Text>
      {description && (
        <Text
          style={[
            styles.body,
            { color: colors.secondaryText },
            centered && styles.centered,
          ]}
        >
          {description}
        </Text>
      )}
    </>
  );
}

// Mount beside any usable results during refresh. The screen owns the list.
export function LoadingState({
  message,
  announce = true,
}: {
  message: string;
  announce?: boolean;
}) {
  const { colors } = useTheme();
  useStatusAnnouncement(message, announce);

  return (
    <View
      style={[
        styles.loading,
        { backgroundColor: colors.surface, borderColor: colors.divider },
      ]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ActivityIndicator size="small" color={colors.accent} />
      </View>
      <Text
        accessibilityState={{ busy: true }}
        style={[styles.loadingText, { color: colors.primaryText }]}
      >
        {message}
      </Text>
    </View>
  );
}

export function EmptyState({
  action,
  icon = 'inbox',
  ...copy
}: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: colors.surface, borderColor: colors.divider },
      ]}
    >
      <FeatherIcon name={icon} color="secondaryText" />
      <StatusMessage {...copy} />
      {action && <AppButton tone="secondary" {...action} />}
    </View>
  );
}

export function ErrorState({ retry, ...copy }: ErrorStateProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.panel,
        copy.centered && styles.centeredPanel,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <FeatherIcon name="alert-circle" color="danger" />
      <StatusMessage {...copy} />
      {retry && <AppButton tone="secondary" busyLabel="Retrying…" {...retry} />}
    </View>
  );
}

// Show inside an admitted content screen. Session recovery has its own state.
export function OfflineBanner(
  props: Omit<ErrorStateProps, 'title' | 'centered'>,
) {
  return <ErrorState {...props} title="You’re offline" />;
}

const styles = StyleSheet.create({
  panel: {
    gap: spacing.ms,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    borderRadius: radius.md,
    padding: spacing.ms,
    borderWidth: 1,
  },
  loadingText: { ...typography.body, flex: 1 },
  heading: typography.heading,
  body: typography.body,
  centered: { textAlign: 'center' },
  centeredPanel: { alignItems: 'center' },
});
