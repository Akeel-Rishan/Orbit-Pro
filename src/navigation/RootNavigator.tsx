import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AcademicNavigationFixtures } from '../app/bootstrap/authConfiguration';
import { useAppSelector } from '../app/hooks';
import { authFailureMessage, type AuthController } from '../features/auth';
import type { DiscoveryScope } from '../features/discovery';
import { FeatherIcon } from '../theme/FeatherIcon';
import { useTheme } from '../theme/useTheme';
import { AppButton } from '../theme/ui/Actions';
import { ErrorState, LoadingState } from '../theme/ui/StatusViews';
import { AuthNavigator } from './AuthNavigator';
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
      card: colors.surface,
      text: colors.primaryText,
      border: colors.border,
      primary: colors.accent,
      notification: colors.danger,
    },
  };

  return (
    <NavigationContainer key={history} theme={theme}>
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
                  <FeatherIcon name="star" size="lg" color="accent" />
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
              return (
                <RouteFrame fullScreen>
                  <ErrorState
                    title={
                      clearing
                        ? 'Couldn’t finish signing out'
                        : 'Couldn’t verify your session'
                    }
                    description={authFailureMessage(
                      session.failure,
                      session.operation,
                    )}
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
            )}
          </Root.Screen>
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
