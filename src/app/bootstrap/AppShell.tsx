import { useEffect } from 'react';
import { AppState, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { AuthController } from '../../features/auth';
import type { DiscoveryScope } from '../../features/discovery';
import { RootNavigator } from '../../navigation/RootNavigator';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch } from '../hooks';
import { shellStarted } from './state';
import type { AcademicNavigationFixtures } from './authConfiguration';

export function AppShell({
  auth,
  fixtures,
  discovery,
}: {
  auth: AuthController;
  fixtures?: AcademicNavigationFixtures;
  discovery?: DiscoveryScope;
}) {
  const { statusBarStyle } = useTheme();
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(shellStarted());
    auth.bootstrap();
    let needsRevalidation = false;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') needsRevalidation = true;
      if (state === 'active' && needsRevalidation) {
        needsRevalidation = false;
        auth.revalidate();
      }
    });
    return () => subscription.remove();
  }, [auth, dispatch]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={statusBarStyle} />
      <RootNavigator auth={auth} fixtures={fixtures} discovery={discovery} />
    </SafeAreaProvider>
  );
}
