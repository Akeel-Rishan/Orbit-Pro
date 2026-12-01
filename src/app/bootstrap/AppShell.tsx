import { useEffect } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../hooks';
import { shellStarted } from './state';

export function AppShell() {
  const dispatch = useAppDispatch();
  const phase = useAppSelector(state => state.bootstrap.phase);

  useEffect(() => {
    if (phase === 'initial') {
      dispatch(shellStarted());
    }
  }, [dispatch, phase]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.page}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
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
    backgroundColor: '#ffffff',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#172033',
    fontSize: 32,
    fontWeight: '600',
    textAlign: 'center',
  },
});
