import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useState } from 'react';
import type { AuthController } from '../features/auth';
import { typography } from '../theme/tokens';
import { AuthForm } from './AuthForm';
import type { AuthParams } from './routes';

const Auth = createNativeStackNavigator<AuthParams>();
const registrationNotice =
  'Demo registration complete. These credentials can’t be used to sign in to DummyJSON. Use an existing demo account.';

export function AuthNavigator({
  auth,
  notice,
}: {
  auth: AuthController;
  notice?: string;
}) {
  const [registered, setRegistered] = useState(false);

  return (
    <Auth.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerTitleStyle: {
          fontSize: typography.action.fontSize,
          fontWeight: '600',
        },
      }}
    >
      <Auth.Screen name="Login" options={{ headerShown: false }}>
        {({ navigation }: NativeStackScreenProps<AuthParams, 'Login'>) => (
          <AuthForm
            mode="login"
            auth={auth}
            isCurrent={navigation.isFocused}
            notice={registered ? registrationNotice : notice}
            openRegister={() => navigation.push('Register')}
          />
        )}
      </Auth.Screen>
      <Auth.Screen name="Register">
        {({ navigation }: NativeStackScreenProps<AuthParams, 'Register'>) => (
          <AuthForm
            mode="registration"
            auth={auth}
            isCurrent={navigation.isFocused}
            onRegistered={() => {
              setRegistered(true);
              navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
            }}
          />
        )}
      </Auth.Screen>
    </Auth.Navigator>
  );
}
