import { shellStarted } from '../src/app/bootstrap/state';
import { makeStore } from '../src/app/store';

test('stores have independent state and starting twice is harmless', () => {
  const first = makeStore();
  const second = makeStore();

  expect(first).not.toBe(second);
  expect(first.getState().bootstrap.phase).toBe('initial');

  first.dispatch(shellStarted());
  const startedState = first.getState();

  expect(startedState.bootstrap.phase).toBe('started');
  expect(second.getState().bootstrap.phase).toBe('initial');

  first.dispatch(shellStarted());

  expect(first.getState()).toBe(startedState);
});
