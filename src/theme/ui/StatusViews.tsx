import { useEffect, useRef, type ComponentProps } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../tokens';
import { useTheme } from '../useTheme';
import { AppButton } from './Actions';

type StatusCopy = { title: string; description?: string; announce?: boolean };
type EmptyStateProps = StatusCopy & {
  action?: ComponentProps<typeof AppButton>;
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
        <Text style={[styles.body, { color: colors.secondaryText }]}>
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
      style={[styles.panel, styles.inset, { backgroundColor: colors.surface }]}
    >
      <Text
        accessibilityState={{ busy: true }}
        style={[styles.body, { color: colors.primaryText }]}
      >
        {message}
      </Text>
    </View>
  );
}

export function EmptyState({ action, ...copy }: EmptyStateProps) {
  return (
    <View style={styles.panel}>
      <StatusMessage {...copy} />
      {action && <AppButton {...action} />}
    </View>
  );
}

export function ErrorState({ retry, ...copy }: ErrorStateProps) {
  return (
    <View style={styles.panel}>
      <StatusMessage {...copy} />
      {retry && <AppButton busyLabel="Retrying…" {...retry} />}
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
  panel: { gap: spacing.sm, borderRadius: radius.md },
  inset: { padding: spacing.sm },
  heading: typography.heading,
  body: typography.body,
  centered: { textAlign: 'center' },
});
