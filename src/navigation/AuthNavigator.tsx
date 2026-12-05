import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useState } from 'react';
import { AppButton } from '../theme/ui/Actions';
import { RouteFrame, RouteNotice, RouteText, RouteTitle } from './RouteFrame';
import type { AuthParams } from './routes';

const Auth = createNativeStackNavigator<AuthParams>();
const registrationNotice =
  'Demo registration complete. Use the demo account to sign in.';
type SimulateRegistration = () => Promise<'simulated' | 'failure'>;

function RegisterRoute({
  simulate,
  onComplete,
  isCurrent,
}: {
  simulate?: SimulateRegistration;
  onComplete: () => void;
  isCurrent: () => boolean;
}) {
  const [failed, setFailed] = useState(false);

  async function register() {
    if (!simulate) {
      return;
    }
    const result = await simulate().catch(() => 'failure');
    if (isCurrent()) {
      if (result === 'simulated') {
        onComplete();
      } else {
        setFailed(true);
      }
    }
  }

  return (
    <RouteFrame>
      <RouteTitle>Demo registration</RouteTitle>
      {simulate ? (
        <AppButton
          label={failed ? 'Retry registration' : 'Complete demo registration'}
          busyLabel="Submitting…"
          onPress={register}
        />
      ) : (
        <RouteText>Demo registration is not available yet.</RouteText>
      )}
    </RouteFrame>
  );
}

export function AuthNavigator({
  signIn,
  simulateRegistration,
  notice,
}: {
  signIn?: () => void;
  simulateRegistration?: SimulateRegistration;
  notice?: string;
}) {
  const [registered, setRegistered] = useState(false);
  const loginNotice = registered ? registrationNotice : notice;

  return (
    <Auth.Navigator>
      <Auth.Screen name="Login" options={{ headerShown: false }}>
        {({ navigation }: NativeStackScreenProps<AuthParams, 'Login'>) => (
          <RouteFrame fullScreen>
            <RouteTitle>Login</RouteTitle>
            {loginNotice && <RouteNotice message={loginNotice} />}
            {signIn ? (
              <AppButton label="Sign in" onPress={signIn} />
            ) : (
              <RouteText>Sign-in is not available yet.</RouteText>
            )}
            <AppButton
              label="Register"
              onPress={() => navigation.push('Register')}
            />
          </RouteFrame>
        )}
      </Auth.Screen>
      <Auth.Screen name="Register">
        {({ navigation }: NativeStackScreenProps<AuthParams, 'Register'>) => (
          <RegisterRoute
            simulate={simulateRegistration}
            isCurrent={navigation.isFocused}
            onComplete={() => {
              setRegistered(true);
              navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
            }}
          />
        )}
      </Auth.Screen>
    </Auth.Navigator>
  );
}
