import { render, screen } from '@testing-library/react-native';
import { AppRegistry } from 'react-native';
import App from '../App';
import * as appStore from '../src/app/store';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

// The first native-preset render loads and transforms React Native modules.
jest.setTimeout(15_000);

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('registers and renders Orbit Pro with a store that survives re-render', async () => {
  const register = jest.spyOn(AppRegistry, 'registerComponent');
  const makeStore = jest.spyOn(appStore, 'makeStore');
  jest.requireActual('../index');
  const registration = register.mock.calls.find(([key]) => key === 'OrbitPro');
  if (!registration) {
    throw new Error('The product entry did not register OrbitPro');
  }
  const RegisteredApp = registration[1]();
  const app = await render(<RegisteredApp />);
  expect(makeStore).toHaveBeenCalledTimes(1);
  const store = makeStore.mock.results[0].value;
  const startedState = store.getState();

  expect(screen.getByRole('header', { name: 'Orbit Pro' })).toBeVisible();
  expect(startedState.bootstrap.phase).toBe('started');

  await app.rerender(<RegisteredApp />);

  expect(makeStore).toHaveBeenCalledTimes(1);
  expect(store.getState()).toBe(startedState);
});

test('starts the injected store and keeps it across a re-render', async () => {
  const store = appStore.makeStore();
  const replacement = appStore.makeStore();
  expect(store.getState().bootstrap.phase).toBe('initial');
  const app = await render(<App initialStore={store} />);
  const startedState = store.getState();

  expect(screen.getByRole('header', { name: 'Orbit Pro' })).toBeVisible();
  expect(startedState.bootstrap.phase).toBe('started');

  await app.rerender(<App initialStore={replacement} />);

  expect(store.getState()).toBe(startedState);
  expect(replacement.getState().bootstrap.phase).toBe('initial');
});
