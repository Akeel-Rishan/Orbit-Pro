import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { Appearance, StyleSheet } from 'react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import { academicDevelopment } from '../src/config/academic';
import { discoveryApi } from '../src/features/discovery';
import type {
  AppearanceChoice,
  AppearanceStorage,
} from '../src/theme/appearanceSettings';
import { themes } from '../src/theme/tokens';
import {
  fixtureIdentity,
  fixtureRecord,
  testProvider,
  testStorage,
} from '../tests/fixtures/auth-session';
import { makeFeedStore } from '../tests/fixtures/discovery-store';
import catalogue from '../tests/fixtures/providers/spaceflight-news/info.json';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));
let mockSystemScheme = 'light';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  default: () => mockSystemScheme,
}));

const stores: ReturnType<typeof makeFeedStore>[] = [];

async function launch(appearance: AppearanceStorage) {
  const Root = createAcademicRoot(academicDevelopment, {
    auth: {
      provider: testProvider(),
      storage: testStorage({
        read: async () => ({ status: 'present', record: fixtureRecord }),
      }),
    },
    appearance,
  });
  const article = { id: 1001, title: 'Martian meteorites' };
  const store = makeFeedStore(async input => {
    const path = new URL(String(input)).pathname;
    const body = path.endsWith('/info/')
      ? catalogue
      : path.endsWith('/articles/')
      ? { count: 1, next: null, results: [article] }
      : article;
    return new Response(JSON.stringify(body));
  });
  stores.push(store);
  await render(<Root orbitBuild={academicDevelopment} initialStore={store} />);
  await screen.findByText('Martian meteorites');
}

async function press(name: string | RegExp) {
  await fireEvent.press(await screen.findByRole('button', { name }));
}

function selected(name: string) {
  return screen.getByRole('button', { name }).props.accessibilityState.selected;
}

function headingColor(name: string) {
  return StyleSheet.flatten(screen.getByRole('header', { name }).props.style)
    .color;
}

afterEach(async () => {
  await cleanup();
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
  mockSystemScheme = 'light';
  jest.restoreAllMocks();
});

test('follows the system first, updates the existing navigation tree and restores an explicit choice in a fresh root', async () => {
  mockSystemScheme = 'dark';
  const setNativeScheme = jest
    .spyOn(Appearance, 'setColorScheme')
    .mockImplementation(() => {});
  let saved: AppearanceChoice | null = null;
  const storage = {
    read: jest.fn(async () => saved),
    write: jest.fn(async (choice: AppearanceChoice) => {
      saved = choice;
    }),
  };
  await launch(storage);
  expect(headingColor('Discoveries')).toBe(themes.dark.colors.primaryText);
  await fireEvent.changeText(screen.getByLabelText('Search articles'), 'Mars');
  await press(/^Open article Martian meteorites/);
  await screen.findByText('Publisher’s summary');
  await fireEvent.press(screen.getByLabelText('Profile'));
  expect(await screen.findByText(fixtureIdentity.name)).toBeVisible();
  expect(selected('System')).toBe(true);
  expect(storage.write).not.toHaveBeenCalled();

  await press('Light');
  await waitFor(() => expect(selected('Light')).toBe(true));
  expect(headingColor(fixtureIdentity.name)).toBe(
    themes.light.colors.primaryText,
  );
  await fireEvent.press(screen.getByLabelText('Home'));
  expect(await screen.findByText('Publisher’s summary')).toBeVisible();
  await press('Back');
  expect(await screen.findByLabelText('Search articles')).toHaveProp(
    'value',
    'Mars',
  );
  expect(headingColor('Discoveries')).toBe(themes.light.colors.primaryText);

  await fireEvent.press(screen.getByLabelText('Profile'));
  await press('Dark');
  await waitFor(() => expect(selected('Dark')).toBe(true));
  expect(setNativeScheme).toHaveBeenLastCalledWith('dark');
  await cleanup();
  mockSystemScheme = 'light';
  await launch(storage);
  expect(headingColor('Discoveries')).toBe(themes.dark.colors.primaryText);
  await fireEvent.press(screen.getByLabelText('Profile'));
  expect(selected('Dark')).toBe(true);
  await press('System');
  await waitFor(() => expect(selected('System')).toBe(true));
  expect(setNativeScheme).toHaveBeenLastCalledWith('auto');
  expect(headingColor(fixtureIdentity.name)).toBe(
    themes.light.colors.primaryText,
  );
});

test('serializes rapid selections, retains confirmed appearance on write failure, and retries the latest choice', async () => {
  let finishFirst!: () => void;
  const firstWrite = new Promise<void>(resolve => {
    finishFirst = resolve;
  });
  let saved: AppearanceChoice = 'system';
  const write = jest.fn(async (choice: AppearanceChoice) => {
    saved = choice;
  });
  write.mockImplementationOnce(async choice => {
    await firstWrite;
    saved = choice;
  });
  write.mockRejectedValueOnce(new Error('Storage unavailable'));
  await launch({ read: async () => saved, write });
  await fireEvent.press(screen.getByLabelText('Profile'));
  await press('Dark');
  expect(await screen.findByText('Saving theme preference')).toBeVisible();
  await press('Dark');
  await press('Light');
  expect(selected('System')).toBe(true);
  expect(write.mock.calls).toEqual([['dark']]);
  await act(async () => finishFirst());
  expect(await screen.findByText('Couldn’t retain this theme')).toBeVisible();
  expect(selected('Dark')).toBe(true);
  expect(saved).toBe('dark');
  await press('Retry theme');
  await waitFor(() => expect(selected('Light')).toBe(true));
  expect(saved).toBe('light');
  expect(write.mock.calls).toEqual([['dark'], ['light'], ['light']]);
});

test('an unreadable preference does not block the session or library and Retry reads without replacing the preference', async () => {
  const read = jest.fn(async () => 'dark').mockResolvedValueOnce('unsupported');
  const write = jest.fn(async () => {});
  await launch({ read, write });
  await fireEvent.press(await screen.findByLabelText('Favourites'));
  expect(
    await screen.findByRole('button', { name: 'Explore articles' }),
  ).toBeVisible();
  await fireEvent.press(screen.getByLabelText('Profile'));
  expect(await screen.findByText('Couldn’t load your theme')).toBeVisible();
  expect(screen.getByText(fixtureIdentity.name)).toBeVisible();
  await press('Retry theme');
  await waitFor(() => expect(selected('Dark')).toBe(true));
  expect(read).toHaveBeenCalledTimes(2);
  expect(write).not.toHaveBeenCalled();
});

test('a lost appearance write acknowledgement is confirmed by readback without a second write', async () => {
  let value: AppearanceChoice | null = null;
  const read = jest.fn(async () => value);
  const write = jest.fn(async (choice: AppearanceChoice) => {
    value = choice;
    throw new Error('Controlled lost acknowledgement');
  });
  await launch({ read, write });
  await fireEvent.press(screen.getByLabelText('Profile'));
  await press('Dark');
  await waitFor(() => expect(selected('Dark')).toBe(true));
  expect(headingColor(fixtureIdentity.name)).toBe(
    themes.dark.colors.primaryText,
  );
  expect(screen.queryByText('Couldn’t retain this theme')).toBeNull();
  expect(read).toHaveBeenCalledTimes(2);
  expect(write.mock.calls).toEqual([['dark']]);
  expect(value).toBe('dark');
});
