import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export function RouteFrame({
  children,
  fullScreen = false,
  insideTabs = false,
}: {
  children: ReactNode;
  fullScreen?: boolean;
  insideTabs?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={
        fullScreen
          ? ['top', 'bottom', 'left', 'right']
          : insideTabs
          ? ['left', 'right']
          : ['bottom', 'left', 'right']
      }
      style={[styles.page, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[styles.body, fullScreen && styles.centered]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function RouteTitle({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={[styles.title, { color: colors.primaryText }]}
    >
      {children}
    </Text>
  );
}

export function RouteText({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.text, { color: colors.secondaryText }]}>
      {children}
    </Text>
  );
}

export function RouteNotice({ message }: { message: string }) {
  const previous = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (previous.current !== message) {
      previous.current = message;
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message]);
  return <RouteText>{message}</RouteText>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { flexGrow: 1, padding: spacing.lg, gap: spacing.md },
  centered: { justifyContent: 'center' },
  title: typography.screenTitle,
  text: typography.body,
});
