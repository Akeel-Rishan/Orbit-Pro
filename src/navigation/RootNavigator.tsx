import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  type NavigationContent,
  type SessionDriver,
  useSessionGate,
} from '../app/bootstrap/useSessionGate';
import { FeatherIcon } from '../theme/FeatherIcon';
import { useTheme } from '../theme/useTheme';
import { AppButton } from '../theme/ui/Actions';
import { ErrorState, LoadingState } from '../theme/ui/StatusViews';
import { AuthNavigator } from './AuthNavigator';
import { PrivateNavigator } from './PrivateNavigator';
import { RouteFrame, RouteTitle } from './RouteFrame';
import type { RootParams } from './routes';

const Root = createNativeStackNavigator<RootParams>();
const emptyContent: NavigationContent = { articles: [], saved: [] };

export type NavigationDependencies = { session?: SessionDriver };

export function RootNavigator({ session }: NavigationDependencies) {
  const { gate, begin, canSignIn, simulateRegistration } =
    useSessionGate(session);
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
    <NavigationContainer theme={theme}>
      <Root.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
        {gate.phase === 'checking' && (
          <Root.Screen name="Launch">
            {() => {
              const signingOut =
                gate.check === 'signOut' || gate.check === 'switchAccount';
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
        {gate.phase === 'recovery' && (
          <Root.Screen name="SessionRecovery">
            {() => {
              const clearing =
                gate.check === 'signOut' || gate.check === 'switchAccount';
              return (
                <RouteFrame fullScreen>
                  <ErrorState
                    title={
                      clearing
                        ? 'Couldn’t finish signing out'
                        : 'Couldn’t verify your session'
                    }
                    retry={{
                      label: clearing ? 'Retry sign-out' : 'Retry',
                      onPress: () => begin(gate.check),
                    }}
                  />
                  {!clearing && (
                    <AppButton
                      label="Use another account"
                      onPress={() => begin('switchAccount')}
                    />
                  )}
                </RouteFrame>
              );
            }}
          </Root.Screen>
        )}
        {gate.phase === 'signedOut' && (
          <Root.Screen name="Auth">
            {() => (
              <AuthNavigator
                notice={gate.notice}
                signIn={canSignIn ? () => begin('signIn') : undefined}
                simulateRegistration={simulateRegistration}
              />
            )}
          </Root.Screen>
        )}
        {gate.phase === 'private' && (
          <Root.Screen name="Private">
            {() => (
              <PrivateNavigator
                content={gate.preview ?? emptyContent}
                name={gate.name}
                signOut={() => begin('signOut')}
              />
            )}
          </Root.Screen>
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
