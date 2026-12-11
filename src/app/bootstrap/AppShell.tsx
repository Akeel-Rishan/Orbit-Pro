import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';
import { AppState, Platform, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { AuthController } from '../../features/auth';
import type { DiscoveryScope } from '../../features/discovery';
import { RootNavigator } from '../../navigation/RootNavigator';
import { DiscoveryConnection } from '../../navigation/discoveryRecovery';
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
  const watchConnection = discovery !== undefined;
  const [connection, setConnection] = useState({
    offlineSince: undefined as number | undefined,
    reconnect: 0,
  });
  useEffect(() => {
    dispatch(shellStarted());
    auth.bootstrap();
    let needsRevalidation = false;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') needsRevalidation = true;
      if (state === 'active' && needsRevalidation) {
        needsRevalidation = false;
        auth.revalidate();
        if (watchConnection) NetInfo.refresh().catch(() => undefined);
      }
    });
    return () => subscription.remove();
  }, [auth, dispatch, watchConnection]);

  useEffect(() => {
    if (!watchConnection) return;
    // Use OS reachability only. The app's own requests determine whether its
    // providers are reachable, without a separate third-party probe.
    NetInfo.configure({ reachabilityShouldRun: () => false });
    let subscribed = true;
    const unsubscribe = NetInfo.addEventListener(state => {
      if (!subscribed || state.type === 'unknown' || state.isConnected === null)
        return;
      const offline =
        !state.isConnected ||
        // iOS reports the active interface. Android also validates internet.
        (Platform.OS === 'android' && state.isInternetReachable === false);
      const observedAt = Date.now();
      setConnection(previous => {
        if (offline && previous.offlineSince === undefined)
          return { ...previous, offlineSince: observedAt };
        if (!offline && previous.offlineSince !== undefined)
          return { offlineSince: undefined, reconnect: previous.reconnect + 1 };
        return previous;
      });
    });
    return () => {
      subscribed = false;
      unsubscribe();
    };
  }, [watchConnection]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={statusBarStyle} />
      <DiscoveryConnection.Provider value={connection}>
        <RootNavigator auth={auth} fixtures={fixtures} discovery={discovery} />
      </DiscoveryConnection.Provider>
    </SafeAreaProvider>
  );
}
