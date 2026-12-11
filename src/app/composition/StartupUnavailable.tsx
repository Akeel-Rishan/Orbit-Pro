import { useEffect } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { ConfigFailureReason } from '../../config/publicEndpoints';
import { OrbitMark } from '../../theme/OrbitMark';
import { contentWidth, spacing } from '../../theme/tokens';
import { ErrorState } from '../../theme/ui/StatusViews';
import { useTheme } from '../../theme/useTheme';

export function StartupUnavailable({
  reason,
}: {
  reason: ConfigFailureReason;
}) {
  const { colors, statusBarStyle } = useTheme();

  useEffect(() => {
    console.info('Orbit Pro startup unavailable', reason);
  }, [reason]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={statusBarStyle} />
      <SafeAreaView
        style={[styles.page, { backgroundColor: colors.background }]}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.mark}>
            <OrbitMark />
          </View>
          <ErrorState
            title="Orbit Pro is unavailable"
            centered
            announce={false}
          />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: contentWidth,
    alignSelf: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  mark: { alignSelf: 'center' },
});
