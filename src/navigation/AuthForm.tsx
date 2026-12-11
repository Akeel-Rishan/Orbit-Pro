import { useFocusEffect } from '@react-navigation/native';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  Image,
  Keyboard,
  StyleSheet,
  Text,
  View,
  type ScrollView,
  type TextInput,
  type TextInputProps,
} from 'react-native';
import { useAppSelector } from '../app/hooks';
import {
  authFailureMessage,
  authFieldOrder,
  loginInput,
  registrationInput,
  validateAuthDraft,
  type AuthController,
  type AuthDraft,
  type AuthField,
} from '../features/auth';
import { OrbitMark } from '../theme/OrbitMark';
import { radius, spacing, themes, typography } from '../theme/tokens';
import { AppButton } from '../theme/ui/Actions';
import { AppInput } from '../theme/ui/AppInput';
import { RouteFrame, RouteNotice, RouteText, RouteTitle } from './RouteFrame';
import { useRetryWait } from './useRetryWait';

const blank: AuthDraft = {
  name: '',
  username: '',
  email: '',
  password: '',
  confirmation: '',
};

type FieldPresentation = Pick<
  TextInputProps,
  'autoComplete' | 'autoCapitalize' | 'keyboardType'
> & { label: string };
const fields: Record<AuthField, FieldPresentation> = {
  name: { label: 'Full name', autoComplete: 'name', autoCapitalize: 'words' },
  username: { label: 'Username', autoComplete: 'username' },
  email: {
    label: 'Email',
    autoComplete: 'email',
    keyboardType: 'email-address',
  },
  password: { label: 'Password', autoComplete: 'current-password' },
  confirmation: { label: 'Confirm password', autoComplete: 'off' },
};

type AuthFormProps = { auth: AuthController; isCurrent: () => boolean } & (
  | { mode: 'login'; notice?: string; openRegister: () => void }
  | { mode: 'registration'; onRegistered: () => void }
);

export function AuthForm(props: AuthFormProps) {
  const { auth, mode, isCurrent } = props;
  const registering = mode === 'registration';
  const order: readonly AuthField[] = authFieldOrder[mode];
  const [draft, setDraft] = useState(blank);
  const current = useRef(draft);
  const [flagged, setFlagged] = useState<readonly AuthField[]>([]);
  const [target, setTarget] = useState<{ field: AuthField; error: string }>();
  const [visible, setVisible] = useState(false);
  const submitting = useRef(false);
  const inputs = useRef<
    Partial<Record<AuthField, ComponentRef<typeof TextInput>>>
  >({});
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const fieldOffsets = useRef<Partial<Record<AuthField, number>>>({});
  const submission = useAppSelector(state => state.auth[mode]);
  const failure =
    submission.status === 'failed' ? submission.failure : undefined;
  const waiting = useRetryWait(failure);
  const busy = submission.status === 'pending';
  const errors = validateAuthDraft(mode, draft);

  const clearSecrets = useCallback(() => {
    current.current = { ...current.current, password: '', confirmation: '' };
    setDraft(current.current);
    setVisible(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const back =
        !registering &&
        BackHandler.addEventListener('hardwareBackPress', () => {
          auth.cancelLogin();
          return false;
        });
      return () => {
        if (back) back.remove();
        if (registering) auth.cancelRegistration();
        else auth.cancelLogin();
        clearSecrets();
      };
    }, [auth, clearSecrets, registering]),
  );

  useEffect(() => {
    if (!target) return;
    const input = inputs.current[target.field];
    if (!input) return;
    const alreadyFocused = input.isFocused();
    const revealError = () => {
      const offset = fieldOffsets.current[target.field];
      if (offset !== undefined) {
        scroll.current?.scrollTo({
          y: Math.max(0, offset - spacing.md),
          animated: false,
        });
      }
    };
    const keyboardVisible = Keyboard.isVisible();
    const keyboard = keyboardVisible
      ? undefined
      : Keyboard.addListener('keyboardDidShow', revealError);
    input.focus();
    const frame = requestAnimationFrame(revealError);
    if (alreadyFocused) {
      AccessibilityInfo.announceForAccessibility(
        `${fields[target.field].label}. Error: ${target.error}`,
      );
    } else {
      AccessibilityInfo.sendAccessibilityEvent(input, 'focus');
    }
    return () => {
      cancelAnimationFrame(frame);
      keyboard?.remove();
    };
  }, [target]);

  function edit(field: AuthField, text: string) {
    current.current = { ...current.current, [field]: text };
    setDraft(current.current);
  }

  async function submit() {
    if (submitting.current || busy || waiting || !isCurrent()) return;
    const values = current.current;
    const issues = validateAuthDraft(mode, values);
    const invalid = order.filter(field => Boolean(issues[field]));
    setFlagged(invalid);
    const first = invalid[0];
    const error = first && issues[first];
    if (error) {
      setTarget({ field: first, error });
      return;
    }

    submitting.current = true;
    Keyboard.dismiss();
    try {
      if (props.mode === 'login') await auth.signIn(loginInput(values));
      else if (
        (await auth.register(registrationInput(values))) &&
        isCurrent()
      ) {
        clearSecrets();
        props.onRegistered();
      }
    } finally {
      submitting.current = false;
    }
  }

  return (
    <RouteFrame fullScreen={!registering} formScrollRef={scroll}>
      {!registering && <SignInMasthead />}
      <View style={styles.intro}>
        {!registering && (
          <RouteTitle requestFocus={Boolean(props.notice)}>Login</RouteTitle>
        )}
        <RouteText>
          {registering
            ? 'Try a simulated registration. Use the demo account to sign in afterward.'
            : 'Sign in with an existing DummyJSON demo account.'}
        </RouteText>
      </View>
      {props.mode === 'login' && props.notice && (
        <RouteNotice message={props.notice} />
      )}
      {order.map((field, index) => {
        const { label, autoComplete, autoCapitalize, keyboardType } =
          fields[field];
        const next = order[index + 1];
        const password = field === 'password';
        return (
          <View
            key={field}
            style={styles.field}
            onLayout={event => {
              fieldOffsets.current[field] = event.nativeEvent.layout.y;
            }}
          >
            <AppInput
              ref={input => {
                if (input) inputs.current[field] = input;
                else delete inputs.current[field];
              }}
              label={label}
              value={draft[field]}
              error={flagged.includes(field) ? errors[field] : undefined}
              onChangeText={text => edit(field, text)}
              autoComplete={registering && password ? 'off' : autoComplete}
              autoCapitalize={autoCapitalize ?? 'none'}
              autoCorrect={false}
              keyboardType={keyboardType}
              disabled={busy}
              secureTextEntry={
                field === 'confirmation' || (password && !visible)
              }
              returnKeyType={next ? 'next' : 'done'}
              submitBehavior="submit"
              trailingAction={
                password
                  ? {
                      icon: visible ? 'eye-off' : 'eye',
                      label: visible ? 'Hide password' : 'Show password',
                      disabled: busy,
                      onPress: () => setVisible(value => !value),
                    }
                  : undefined
              }
              onSubmitEditing={() => {
                if (next) inputs.current[next]?.focus();
                else submit();
              }}
            />
          </View>
        );
      })}
      {failure && (
        <RouteNotice
          message={
            failure.code === 'rateLimited' && failure.retryAt && !waiting
              ? 'You can retry now.'
              : authFailureMessage(failure, mode)
          }
        />
      )}
      <AppButton
        label={
          registering
            ? failure
              ? 'Retry registration'
              : 'Submit demo registration'
            : 'Sign in'
        }
        busyLabel={registering ? 'Submitting…' : 'Signing in…'}
        busy={busy}
        disabled={waiting}
        icon="arrow-right"
        onPress={submit}
      />
      {props.mode === 'login' && (
        <AppButton
          label="Register"
          tone="secondary"
          disabled={busy}
          onPress={props.openRegister}
        />
      )}
    </RouteFrame>
  );
}

const masthead = themes.dark.colors;

// The masthead uses NASA's Apollo 11 photograph AS11-44-6667.
function SignInMasthead() {
  return (
    <View style={styles.masthead}>
      <View
        style={styles.moon}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Image
          source={require('../theme/assets/apollo11-moon.jpg')}
          resizeMode="contain"
          style={styles.moonImage}
        />
      </View>
      <View style={styles.wordmark}>
        <OrbitMark color={masthead.accent} />
        <Text style={styles.brand}>Orbit Pro</Text>
      </View>
      <Text style={styles.credit}>Apollo 11 Moon photo · NASA</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
  field: { gap: spacing.sm },
  masthead: {
    backgroundColor: '#000000',
    borderRadius: radius.lg,
    overflow: 'hidden',
    minHeight: 164,
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.ms,
    paddingVertical: spacing.md,
  },
  moon: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: spacing.sm,
    width: '46%',
    justifyContent: 'center',
  },
  moonImage: { width: '100%', height: '100%', opacity: 0.88 },
  wordmark: { width: '57%', gap: spacing.ms },
  brand: { ...typography.screenTitle, color: masthead.primaryText },
  credit: {
    ...typography.caption,
    color: masthead.secondaryText,
    width: '55%',
  },
});
