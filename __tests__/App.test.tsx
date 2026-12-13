import { render, screen } from '@testing-library/react-native';
import { AppRegistry } from 'react-native';
import App from '../App';
import { academicDevelopment, academicRelease } from '../src/config/academic';
import { commercialLocal } from '../src/config/commercial';
import * as appStore from '../src/app/store';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));
jest.mock('react-native-keychain', () => ({
  getGenericPassword: async () => false,
}));

// The first native-preset render loads and transforms React Native modules.
jest.setTimeout(30_000);

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function loadRegisteredRoot(entry: string) {
  const register = jest.spyOn(AppRegistry, 'registerComponent');
  jest.requireActual(entry);
  const registration = register.mock.calls.find(([key]) => key === 'OrbitPro');
  register.mockRestore();
  if (!registration) {
    throw new Error('The product entry did not register OrbitPro');
  }
  return registration[1]();
}

test('starts and retains the store from the academic development entry', async () => {
  const makeStore = jest.spyOn(appStore, 'makeStore');
  const RegisteredApp = loadRegisteredRoot('../index');
  const app = await render(<RegisteredApp orbitBuild={academicDevelopment} />);
  expect(makeStore).toHaveBeenCalledTimes(1);
  const store = makeStore.mock.results[0].value;
  const startedState = store.getState();

  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
  expect(startedState.bootstrap.phase).toBe('started');

  await app.rerender(<RegisteredApp orbitBuild={academicDevelopment} />);

  expect(makeStore).toHaveBeenCalledTimes(1);
  expect(store.getState()).toBe(startedState);
});

test('academic release blocks mismatched metadata and starts with its own row', async () => {
  const RegisteredApp = loadRegisteredRoot('../index.academic-release');
  const makeStore = jest.spyOn(appStore, 'makeStore');
  const request = jest
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('Unexpected request'));
  const diagnostic = jest.spyOn(console, 'info').mockImplementation(() => {});
  const app = await render(<RegisteredApp orbitBuild={academicDevelopment} />);

  expect(
    screen.getByRole('header', { name: 'Orbit Pro is unavailable' }),
  ).toBeVisible();
  expect(screen.queryByRole('header', { name: 'Orbit Pro' })).toBeNull();
  expect(makeStore).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
  expect(diagnostic).toHaveBeenCalledWith(
    'Orbit Pro startup unavailable',
    'build-mismatch',
  );

  await app.rerender(<RegisteredApp orbitBuild={academicRelease} />);

  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
  expect(makeStore.mock.results[0].value.getState().bootstrap.phase).toBe(
    'started',
  );
  expect(request).not.toHaveBeenCalled();
});

test('commercial local stays unavailable and rejects academic metadata', async () => {
  const RegisteredApp = loadRegisteredRoot('../index.commercial');
  const makeStore = jest.spyOn(appStore, 'makeStore');
  const request = jest
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('Unexpected request'));
  const diagnostic = jest.spyOn(console, 'info').mockImplementation(() => {});
  const app = await render(<RegisteredApp orbitBuild={commercialLocal} />);

  expect(
    screen.getByRole('header', { name: 'Orbit Pro is unavailable' }),
  ).toBeVisible();
  expect(diagnostic).toHaveBeenCalledWith(
    'Orbit Pro startup unavailable',
    'commercial-unconfigured',
  );

  await app.rerender(<RegisteredApp orbitBuild={academicDevelopment} />);

  expect(
    screen.getByRole('header', { name: 'Orbit Pro is unavailable' }),
  ).toBeVisible();
  expect(diagnostic).toHaveBeenLastCalledWith(
    'Orbit Pro startup unavailable',
    'build-mismatch',
  );

  await app.rerender(<RegisteredApp orbitBuild={commercialLocal} />);
  await app.rerender(
    <RegisteredApp
      orbitBuild={{
        ...commercialLocal,
        environment: 'staging',
        buildType: 'release',
        credentials: 'synthetic-staging-marker',
        email: 'sample@example.invalid',
        search: 'synthetic keyword',
        body: { field: 'synthetic request payload' },
      }}
    />,
  );
  expect(
    screen.getByRole('header', { name: 'Orbit Pro is unavailable' }),
  ).toBeVisible();
  expect(diagnostic.mock.calls).toEqual([
    ['Orbit Pro startup unavailable', 'commercial-unconfigured'],
    ['Orbit Pro startup unavailable', 'build-mismatch'],
    ['Orbit Pro startup unavailable', 'commercial-unconfigured'],
    ['Orbit Pro startup unavailable', 'build-mismatch'],
  ]);
  expect(screen.queryByRole('header', { name: 'Orbit Pro' })).toBeNull();
  expect(makeStore).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
});

test('starts the injected store and keeps it across a re-render', async () => {
  const store = appStore.makeStore();
  const replacement = appStore.makeStore();
  expect(store.getState().bootstrap.phase).toBe('initial');
  const app = await render(<App initialStore={store} />);
  const startedState = store.getState();

  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
  expect(startedState.bootstrap.phase).toBe('started');

  await app.rerender(<App initialStore={replacement} />);

  expect(store.getState()).toBe(startedState);
  expect(replacement.getState().bootstrap.phase).toBe('initial');
});
