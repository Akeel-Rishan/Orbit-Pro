import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  RootNavigator,
  type NavigationDependencies,
} from '../../navigation/RootNavigator';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../hooks';
import { shellStarted } from './state';

export function AppShell(dependencies: NavigationDependencies) {
  const { statusBarStyle } = useTheme();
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
      <RootNavigator {...dependencies} />
    </SafeAreaProvider>
  );
}
