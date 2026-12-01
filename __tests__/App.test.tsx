import { render, screen } from '@testing-library/react-native';
import App from '../App';
import * as appStore from '../src/app/store';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

afterEach(() => {
  jest.restoreAllMocks();
});

test('starts and retains the store created by the default app entry', async () => {
  const makeStore = jest.spyOn(appStore, 'makeStore');
  const app = await render(<App />);
  expect(makeStore).toHaveBeenCalledTimes(1);
  const store = makeStore.mock.results[0].value;
  const startedState = store.getState();

  expect(screen.getByRole('header', { name: 'Orbit Pro' })).toBeOnTheScreen();
  expect(startedState.bootstrap.phase).toBe('started');

  await app.rerender(<App />);

  expect(makeStore).toHaveBeenCalledTimes(1);
  expect(store.getState()).toBe(startedState);
});

test('starts the injected store and keeps it across a re-render', async () => {
  const store = appStore.makeStore();
  const replacement = appStore.makeStore();
  const app = await render(<App initialStore={store} />);
  const startedState = store.getState();

  expect(screen.getByRole('header', { name: 'Orbit Pro' })).toBeOnTheScreen();
  expect(startedState.bootstrap.phase).toBe('started');

  await app.rerender(<App initialStore={replacement} />);

  expect(store.getState()).toBe(startedState);
  expect(replacement.getState().bootstrap.phase).toBe('initial');
});
