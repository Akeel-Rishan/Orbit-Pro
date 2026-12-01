import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { ConfigFailureReason } from '../../config/publicEndpoints';

export function StartupUnavailable({
  reason,
}: {
  reason: ConfigFailureReason;
}) {
  useEffect(() => {
    console.info('Orbit Pro startup unavailable', reason);
  }, [reason]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.page}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
            Orbit Pro is unavailable
          </Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#ffffff' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: {
    color: '#172033',
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
  },
});
