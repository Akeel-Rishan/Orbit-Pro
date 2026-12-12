import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import { academicDevelopment } from '../src/config/academic';
import { discoveryApi } from '../src/features/discovery';
import type { AuthProvider } from '../src/features/auth/contracts';
import {
  fixtureRecord,
  fixtureRegistration,
  testProvider,
  testStorage,
} from '../tests/fixtures/auth-session';
import { makeFeedStore } from '../tests/fixtures/discovery-store';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

jest.setTimeout(30_000);
const stores: ReturnType<typeof makeFeedStore>[] = [];
afterEach(async () => {
  await cleanup();
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
  jest.restoreAllMocks();
});

async function openApp(provider: AuthProvider) {
  const Root = createAcademicRoot(academicDevelopment, {
    auth: { provider, storage: testStorage() },
  });
  const store = makeFeedStore();
  stores.push(store);
  await render(<Root orbitBuild={academicDevelopment} initialStore={store} />);
  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
}

function field(label: string) {
  return screen.getByLabelText(new RegExp(`^${label}(?:\\. Error:|$)`));
}

const change = (label: string, value: string) =>
  fireEvent.changeText(field(label), value);

test.each([
  ['invalidCredentials', 'Check your username and password, then try again.'],
  ['rateLimited', 'Too many attempts. Wait before trying again.'],
  ['timeout', 'The request took too long. Try again.'],
] as const)(
  'AC-03 keeps Login signed out with safe %s feedback',
  async (code, message) => {
    const login = jest.fn(async () => ({
      ok: false as const,
      failure: {
        code,
        retryAt: code === 'rateLimited' ? Date.now() + 60_000 : undefined,
      },
    }));
    await openApp(testProvider({ login }));
    await change('Username', 'fixture-user');
    await change('Password', 'inert-password');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText(message)).toBeVisible();
    expect(screen.getByRole('header', { name: 'Login' })).toBeVisible();
    expect(screen.queryByLabelText('Home')).toBeNull();
    expect(login).toHaveBeenCalledTimes(1);
    if (code === 'rateLimited') {
      expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
      await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
      expect(login).toHaveBeenCalledTimes(1);
    }
  },
);

test('Login validates on submit, focuses the first invalid field, and revalidates flagged entries', async () => {
  const login = jest.fn(testProvider().login);
  const focus = jest
    .spyOn(AccessibilityInfo, 'sendAccessibilityEvent')
    .mockImplementation(() => {});
  await openApp(testProvider({ login }));
  await change('Password', '   ');
  expect(field('Password').props.accessibilityLabel).toBe('Password');
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(field('Username').props.accessibilityLabel).toBe(
    'Username. Error: Enter your username.',
  );
  expect(field('Password').props.accessibilityLabel).toBe(
    'Password. Error: Enter your password.',
  );
  for (const error of ['Enter your username.', 'Enter your password.']) {
    expect(
      screen.getByText(`Error: ${error}`, { includeHiddenElements: true }),
    ).toBeOnTheScreen();
  }
  expect(focus).toHaveBeenCalledTimes(1);
  expect(focus).toHaveBeenCalledWith(
    expect.objectContaining({
      props: expect.objectContaining({
        accessibilityLabel: 'Username. Error: Enter your username.',
      }),
    }),
    'focus',
  );
  expect(login).not.toHaveBeenCalled();
  await change('Username', '  Demo.User  ');
  expect(field('Username').props.accessibilityLabel).toBe('Username');
  expect(field('Password').props.value).toBe('   ');
  await change('Password', 'a');
  expect(field('Password').props.accessibilityLabel).toBe('Password');
  expect(login).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(
    await screen.findByRole('header', { name: 'Discoveries' }),
  ).toBeVisible();
  expect(login).toHaveBeenCalledTimes(1);
  expect(login).toHaveBeenCalledWith(
    { username: 'Demo.User', password: 'a' },
    expect.objectContaining({ aborted: false }),
  );
});

test('Login masks the password, deduplicates keyboard and button submission, and retries a transient failure', async () => {
  let resolveFirst!: (
    value: Awaited<ReturnType<AuthProvider['login']>>,
  ) => void;
  const first = new Promise<Awaited<ReturnType<AuthProvider['login']>>>(
    resolve => {
      resolveFirst = resolve;
    },
  );
  const login = jest
    .fn()
    .mockReturnValueOnce(first)
    .mockResolvedValueOnce({ ok: true, value: fixtureRecord });
  const password = '  Pä$$ Phrase  ';
  await openApp(testProvider({ login }));
  await change('Username', '  Demo.User  ');
  await change('Password', password);
  expect(field('Username').props.autoComplete).toBe('username');
  expect(field('Password').props.secureTextEntry).toBe(true);
  await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
  expect(field('Password').props.secureTextEntry).toBe(false);
  await fireEvent.press(screen.getByRole('button', { name: 'Hide password' }));
  expect(field('Password').props.secureTextEntry).toBe(true);

  const keyboardSubmit = field('Password').props.onSubmitEditing;
  const buttonSubmit = screen.getByRole('button', { name: 'Sign in' }).props
    .onClick;
  await act(() => {
    keyboardSubmit({ nativeEvent: { text: password } });
    buttonSubmit({ stopPropagation: jest.fn() });
  });
  expect(
    screen.getByRole('button', { name: 'Signing in…', busy: true }),
  ).toBeDisabled();
  expect(login).toHaveBeenCalledTimes(1);
  expect(login).toHaveBeenCalledWith(
    { username: 'Demo.User', password },
    expect.objectContaining({ aborted: false }),
  );
  await act(() => resolveFirst({ ok: false, failure: { code: 'offline' } }));
  expect(
    await screen.findByText('You’re offline. Reconnect and try again.'),
  ).toBeVisible();
  expect(field('Password').props.value).toBe(password);
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(
    await screen.findByRole('header', { name: 'Discoveries' }),
  ).toBeVisible();
  expect(login).toHaveBeenCalledTimes(2);
  expect(login).toHaveBeenLastCalledWith(
    { username: 'Demo.User', password },
    expect.objectContaining({ aborted: false }),
  );
});

test('Register validates all fields, retries, and submits only the approved normalized registration data', async () => {
  const simulateRegistration = jest
    .fn()
    .mockResolvedValueOnce({ ok: false, failure: { code: 'timeout' } })
    .mockResolvedValueOnce({ ok: true, value: 'simulated' });
  const login = jest.fn(testProvider().login);
  await openApp(testProvider({ simulateRegistration, login }));
  await fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  const submit = () =>
    fireEvent.press(
      screen.getByRole('button', { name: 'Submit demo registration' }),
    );
  await submit();
  for (const label of [
    'Full name',
    'Username',
    'Email',
    'Password',
    'Confirm password',
  ]) {
    expect(field(label).props.accessibilityLabel).toMatch(/Error:/);
  }
  expect(simulateRegistration).not.toHaveBeenCalled();

  await change('Full name', '  Élise  Vũ  ');
  await change('Username', '  Demo.User  ');
  await change('Email', 'élise@example');
  await change('Password', 'x ');
  await change('Confirm password', 'x');
  expect(field('Email').props.accessibilityLabel).toContain(
    'Enter a valid email address.',
  );
  expect(field('Confirm password').props.accessibilityLabel).toContain(
    'Enter the same password again.',
  );
  await change('Email', 'élise@Example.test ');
  expect(field('Email').props.accessibilityLabel).toContain(
    'Enter a valid email address.',
  );
  await submit();
  expect(simulateRegistration).not.toHaveBeenCalled();
  await change('Email', 'élise@Example.test');
  await change('Password', 'x');
  expect(field('Confirm password').props.accessibilityLabel).toBe(
    'Confirm password',
  );
  expect(field('Confirm password').props.secureTextEntry).toBe(true);
  await submit();
  expect(
    await screen.findByText('The request took too long. Try again.'),
  ).toBeVisible();
  expect(field('Email').props.value).toBe('élise@Example.test');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Retry registration' }),
  );
  expect(
    await screen.findByText(
      'Demo registration complete. These credentials can’t be used to sign in to DummyJSON. Use an existing demo account.',
    ),
  ).toBeVisible();
  expect(field('Password').props.value).toBe('');
  expect(screen.queryByLabelText('Favourites')).toBeNull();
  expect(simulateRegistration.mock.calls.map(([input]) => input)).toEqual([
    { name: 'Élise  Vũ', username: 'Demo.User', email: 'élise@Example.test' },
    { name: 'Élise  Vũ', username: 'Demo.User', email: 'élise@Example.test' },
  ]);
  expect(login).not.toHaveBeenCalled();
});

test('Register submits once when IME Done and the button race, then returns to signed-out Login', async () => {
  let finish!: (
    value: Awaited<ReturnType<AuthProvider['simulateRegistration']>>,
  ) => void;
  const pending = new Promise<
    Awaited<ReturnType<AuthProvider['simulateRegistration']>>
  >(resolve => {
    finish = resolve;
  });
  const simulateRegistration = jest.fn(() => pending);
  const login = jest.fn(testProvider().login);
  await openApp(testProvider({ simulateRegistration, login }));
  await fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  const submit = () =>
    screen.getByRole('button', { name: 'Submit demo registration' });
  await fireEvent.press(submit());
  expect(
    screen.getByText('Error: Confirm your password.', {
      includeHiddenElements: true,
    }),
  ).toBeOnTheScreen();
  expect(simulateRegistration).not.toHaveBeenCalled();

  await change('Full name', fixtureRegistration.name);
  await change('Username', fixtureRegistration.username);
  await change('Email', fixtureRegistration.email);
  await change('Password', '  exact fixture  ');
  await change('Confirm password', '  exact fixture  ');
  const done = field('Confirm password').props.onSubmitEditing;
  const activate = submit().props.onClick;
  await act(() => {
    done({ nativeEvent: { text: '  exact fixture  ' } });
    activate({ stopPropagation: jest.fn() });
  });

  expect(
    screen.getByRole('button', { name: 'Submitting…', busy: true }),
  ).toBeDisabled();
  expect(simulateRegistration).toHaveBeenCalledTimes(1);
  expect(simulateRegistration).toHaveBeenCalledWith(
    fixtureRegistration,
    expect.objectContaining({ aborted: false }),
  );
  await act(() => finish({ ok: true, value: 'simulated' }));
  expect(await screen.findByText(/Demo registration complete/)).toBeVisible();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
  expect(login).not.toHaveBeenCalled();
});
