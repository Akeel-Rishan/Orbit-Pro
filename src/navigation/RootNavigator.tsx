import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useContext, useEffect, useMemo } from 'react';
import type { AcademicNavigationFixtures } from '../app/bootstrap/authConfiguration';
import { useAppSelector } from '../app/hooks';
import { authFailureMessage, type AuthController } from '../features/auth';
import type { DiscoveryScope } from '../features/discovery';
import { OrbitMark } from '../theme/OrbitMark';
import { useTheme } from '../theme/useTheme';
import { AppButton } from '../theme/ui/Actions';
import { ErrorState, LoadingState } from '../theme/ui/StatusViews';
import { AuthNavigator } from './AuthNavigator';
import { BrowserReturnContext, type BrowserReturn } from './browserReturn';
import { DiscoveryConnection } from './discoveryRecovery';
import { PrivateNavigator } from './PrivateNavigator';
import { RouteFrame, RouteTitle } from './RouteFrame';
import type { NavigationContent } from './content';
import type { RootParams } from './routes';
import { useRetryWait } from './useRetryWait';

const Root = createNativeStackNavigator<RootParams>();
const emptyContent: NavigationContent = { articles: [], saved: [] };

export function RootNavigator({
  auth,
  fixtures,
  discovery,
}: {
  auth: AuthController;
  fixtures?: AcademicNavigationFixtures;
  discovery?: DiscoveryScope;
}) {
  const session = useAppSelector(state => state.auth.session);
  const generation = useAppSelector(state => state.auth.generation);
  const { offlineSince } = useContext(DiscoveryConnection);
  const navigation = useNavigationContainerRef<RootParams>();
  const reading = useMemo<{
    generation: number;
    bookmark?: BrowserReturn;
    homeCard: { current: BrowserReturn['homeCard'] };
    homeView: { current: BrowserReturn['homeView'] };
  }>(
    () => ({
      generation,
      homeCard: { current: undefined },
      homeView: { current: undefined },
    }),
    [generation],
  );
  const resume =
    session.status === 'signedIn' &&
    reading.bookmark?.subject === session.identity.subject
      ? reading.bookmark
      : undefined;
  useEffect(() => {
    if (session.status !== 'restoring' && !resume) {
      reading.bookmark = undefined;
    }
  }, [reading, resume, session.status]);

  function remember(detail?: BrowserReturn['detail']) {
    const route = navigation.getCurrentRoute();
    const state = navigation.getRootState();
    if (
      !state ||
      session.status !== 'signedIn' ||
      route?.name !== (detail ? 'Details' : 'Home')
    )
      return () => {};
    const bookmark: BrowserReturn = {
      subject: session.identity.subject,
      routeKey: route.key,
      state,
      detail,
      homeCard: reading.homeCard.current,
      homeView: reading.homeView.current && { ...reading.homeView.current },
    };
    reading.bookmark = bookmark;
    return () => {
      if (reading.bookmark === bookmark) reading.bookmark = undefined;
    };
  }
  const history =
    session.status === 'signedIn'
      ? `private-${generation}`
      : session.status === 'signedOut'
      ? 'auth'
      : 'session-gate';
  const waiting = useRetryWait(
    session.status === 'recovery' ? session.failure : undefined,
  );
  const { colors, statusBarStyle } = useTheme();
  const base = statusBarStyle === 'light-content' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      background: colors.background,
      card: colors.background,
      text: colors.primaryText,
      border: colors.divider,
      primary: colors.accent,
      notification: colors.danger,
    },
  };

  return (
    <NavigationContainer
      key={history}
      ref={navigation}
      theme={theme}
      initialState={resume?.state}
      onStateChange={() => {
        if (
          session.status === 'signedIn' &&
          navigation.getCurrentRoute()?.key !== reading.bookmark?.routeKey
        )
          reading.bookmark = undefined;
      }}
    >
      <Root.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'none',
          gestureEnabled: false,
        }}
      >
        {(session.status === 'restoring' ||
          session.status === 'signingOut') && (
          <Root.Screen name="Launch">
            {() => {
              const signingOut = session.status === 'signingOut';
              return (
                <RouteFrame fullScreen>
                  <OrbitMark />
                  <RouteTitle>
                    {signingOut ? 'Signing out' : 'Orbit Pro'}
                  </RouteTitle>
                  <LoadingState
                    message={
                      signingOut
                        ? 'Checking local clearance…'
                        : 'Checking your session…'
                    }
                  />
                </RouteFrame>
              );
            }}
          </Root.Screen>
        )}
        {session.status === 'recovery' && (
          <Root.Screen name="SessionRecovery">
            {() => {
              const clearing = session.operation === 'clear';
              const offlineRestore =
                !clearing &&
                offlineSince !== undefined &&
                (session.failure.code === 'network' ||
                  session.failure.code === 'timeout' ||
                  session.failure.code === 'offline');
              return (
                <RouteFrame fullScreen>
                  <ErrorState
                    title={
                      clearing
                        ? 'Couldn’t finish signing out'
                        : 'Couldn’t verify your session'
                    }
                    description={
                      offlineRestore
                        ? 'Reconnect and retry to verify your session.'
                        : authFailureMessage(session.failure, session.operation)
                    }
                    retry={{
                      label: clearing ? 'Retry sign-out' : 'Retry',
                      disabled: waiting,
                      onPress: () => auth.retry(generation),
                    }}
                  />
                  {!clearing && (
                    <AppButton
                      label="Use another account"
                      onPress={() => auth.useAnotherAccount(generation)}
                    />
                  )}
                </RouteFrame>
              );
            }}
          </Root.Screen>
        )}
        {session.status === 'signedOut' && (
          <Root.Screen name="Auth">
            {() => (
              <AuthNavigator
                notice={
                  session.localSignOut ? 'Signed out on this device' : undefined
                }
                auth={auth}
              />
            )}
          </Root.Screen>
        )}
        {session.status === 'signedIn' && (
          <Root.Screen name="Private">
            {() => (
              <BrowserReturnContext.Provider
                value={{
                  homeCard: reading.homeCard,
                  homeView: reading.homeView,
                  remember,
                  resume,
                }}
              >
                <PrivateNavigator
                  content={
                    fixtures?.contentFor?.(session.identity.subject) ??
                    emptyContent
                  }
                  name={session.identity.name}
                  discovery={discovery}
                  fixtureHome={Boolean(fixtures?.contentFor)}
                  signOut={() => auth.signOut(generation)}
                />
              </BrowserReturnContext.Provider>
            )}
          </Root.Screen>
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
