import { useEffect } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { FeatherIcon } from '../../shared/ui/FeatherIcon';
import { spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../hooks';
import { shellStarted } from './state';

export function AppShell() {
  const { colors, statusBarStyle } = useTheme();
  const dispatch = useAppDispatch();
  const phase = useAppSelector(state => state.bootstrap.phase);

  useEffect(() => {
    if (phase === 'initial') {
      dispatch(shellStarted());
    }
  }, [dispatch, phase]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={statusBarStyle} />
      <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <FeatherIcon name="star" size="lg" color="accent" />
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: colors.primaryText }]}
          >
            Orbit Pro
          </Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  title: {
    ...typography.screenTitle,
    textAlign: 'center',
  },
});
