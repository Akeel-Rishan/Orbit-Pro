import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text } from 'react-native';
import { RouteTitle } from '../src/navigation/RouteFrame';
import { AppButton, FilterChip, IconButton } from '../src/theme/ui/Actions';
import { AppInput } from '../src/theme/ui/AppInput';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  OfflineBanner,
} from '../src/theme/ui/StatusViews';

jest.mock('@react-native-vector-icons/feather/static', () => {
  const { Text: NativeText } = jest.requireActual('react-native');
  return { Feather: () => <NativeText>Feather symbol</NativeText> };
});

afterEach(() => jest.restoreAllMocks());

test('keeps the field label visible and reads the current error on return', async () => {
  const change = jest.fn();
  const app = await render(
    <AppInput
      label="Username"
      value=""
      onChangeText={change}
      error="Enter your username."
    />,
  );
  expect(
    screen.getByText('Username', { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  expect(
    screen.getByText('Error: Enter your username.', {
      includeHiddenElements: true,
    }),
  ).toBeOnTheScreen();
  const input = screen.getByLabelText('Username. Error: Enter your username.');
  expect(input).toHaveProp('disableFullscreenUI', true);
  expect(
    StyleSheet.flatten(input.props.style).minHeight,
  ).toBeGreaterThanOrEqual(48);
  await fireEvent.changeText(input, 'demo');
  expect(change).toHaveBeenCalledWith('demo');

  await app.rerender(<AppInput label="Username" value="demo" disabled />);
  expect(screen.getByLabelText('Username')).toBeDisabled();
  expect(
    screen.queryByLabelText('Username. Error: Enter your username.'),
  ).toBeNull();
});

test('exposes actions, selection and busy/disabled states on the controls', async () => {
  const press = jest.fn();
  await render(
    <>
      <IconButton icon="user" label="Open profile" onPress={press} />
      <FilterChip label="SpaceNews" selected onPress={press} />
      <FilterChip label="All" selected={false} onPress={press} />
      <AppButton label="Sign in" busy busyLabel="Signing in…" onPress={press} />
    </>,
  );
  const profile = screen.getByRole('button', { name: 'Open profile' });
  const profileStyle = StyleSheet.flatten(profile.props.style);
  expect(profileStyle.minWidth).toBeGreaterThanOrEqual(48);
  expect(profileStyle.minHeight).toBeGreaterThanOrEqual(48);
  expect(screen.queryByText('Feather symbol')).toBeNull();
  expect(
    screen.getByRole('button', { name: 'SpaceNews', selected: true }),
  ).toBeVisible();
  expect(
    screen.getByRole('button', { name: 'All', selected: false }),
  ).toBeVisible();
  const signIn = screen.getByRole('button', {
    name: 'Signing in…',
    busy: true,
  });
  expect(signIn).toBeDisabled();
  await fireEvent.press(signIn);
  expect(press).not.toHaveBeenCalled();
  await fireEvent.press(profile);
  expect(press).toHaveBeenCalledTimes(1);
});

test('announces a meaningful loading change once and leaves usable content mounted', async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, 'announceForAccessibility')
    .mockImplementation(() => {});
  const refresh = (message: string) => (
    <>
      <LoadingState message={message} />
      <Text>
        How rounded pebbles helped Curiosity find an ancient stream on Mars
      </Text>
    </>
  );
  const view = await render(refresh('Refreshing articles…'));
  await view.rerender(refresh('Refreshing articles…'));
  expect(announce.mock.calls).toEqual([['Refreshing articles…']]);
  expect(screen.getByText(/How rounded pebbles/)).toBeVisible();
  expect(
    screen.getByText('Refreshing articles…').props.accessibilityState.busy,
  ).toBe(true);
  await view.rerender(refresh('Loading your saved articles…'));
  expect(announce.mock.calls).toEqual([
    ['Refreshing articles…'],
    ['Loading your saved articles…'],
  ]);
});

test('focuses a destination heading once when its loading title changes', async () => {
  jest
    .spyOn(AccessibilityInfo, 'isScreenReaderEnabled')
    .mockResolvedValue(true);
  const focus = jest
    .spyOn(AccessibilityInfo, 'sendAccessibilityEvent')
    .mockImplementation(() => {});
  const view = await render(
    <RouteTitle requestFocus>Article details</RouteTitle>,
  );
  await fireEvent.layout(
    screen.getByRole('header', { name: 'Article details' }),
    { width: 240, height: 48 },
  );
  await view.rerender(
    <RouteTitle requestFocus>Curiosity finds an ancient stream</RouteTitle>,
  );
  await fireEvent.layout(
    screen.getByRole('header', { name: 'Curiosity finds an ancient stream' }),
    { width: 240, height: 96 },
  );
  expect(focus).toHaveBeenCalledTimes(1);
  expect(focus).toHaveBeenCalledWith(expect.anything(), 'focus');
});

test('uses different explanations and actions for an empty library and a search with no matches', async () => {
  const goHome = jest.fn();
  const clearAll = jest.fn();
  const view = await render(
    <EmptyState
      title="No saved articles"
      description="Save an article to find it here later."
      action={{ label: 'Go to Home', onPress: goHome }}
    />,
  );
  expect(
    screen.getByRole('header', { name: 'No saved articles' }),
  ).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Go to Home' }));
  expect(goHome).toHaveBeenCalledTimes(1);
  await view.rerender(
    <EmptyState
      title="No matching articles"
      description="No articles match Mars from SpaceNews."
      action={{ label: 'Clear all', onPress: clearAll }}
    />,
  );
  expect(
    screen.getByText('No articles match Mars from SpaceNews.'),
  ).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Go to Home' })).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Clear all' }));
  expect(clearAll).toHaveBeenCalledTimes(1);
  await view.rerender(<EmptyState title="No articles available" />);
  expect(screen.queryByRole('button')).toBeNull();
});

test.each([
  ['Couldn’t load articles', 'Mars · SpaceNews'],
  ['Couldn’t load saved articles', 'Existing saved reference: snapi:42'],
])('retries %s without discarding caller state', async (title, retained) => {
  const fail: (() => void)[] = [];
  const attempt = jest.fn(
    () =>
      new Promise<void>((_resolve, reject) => {
        fail.push(() => reject(new Error('Fixture failure')));
      }),
  );

  function Example() {
    const [description, setDescription] = useState('Try again.');
    return (
      <>
        <Text>{retained}</Text>
        <ErrorState
          title={title}
          description={description}
          retry={{
            label: 'Retry',
            onPress: async () => {
              try {
                await attempt();
              } catch {
                setDescription('Still couldn’t load. Try again.');
              }
            },
          }}
        />
      </>
    );
  }

  await render(<Example />);
  const retry = screen.getByRole('button', { name: 'Retry' });
  // Call twice before React commits the disabled update.
  const activate = retry.props.onClick;
  await act(() => {
    activate({ stopPropagation: jest.fn() });
    activate({ stopPropagation: jest.fn() });
  });
  expect(attempt).toHaveBeenCalledTimes(1);
  const pending = screen.getByRole('button', { name: 'Retrying…', busy: true });
  expect(pending).toBeDisabled();
  await fireEvent.press(pending);
  expect(attempt).toHaveBeenCalledTimes(1);
  await act(() => fail[0]());
  expect(screen.getByText('Still couldn’t load. Try again.')).toBeVisible();
  expect(screen.getByText(retained)).toBeVisible();
  await act(() => {
    screen.getByRole('button', { name: 'Retry' }).props.onClick({
      stopPropagation: jest.fn(),
    });
  });
  expect(attempt).toHaveBeenCalledTimes(2);
  await act(() => fail[1]());
});

test('offers an offline retry only when the admitted caller supplies one', async () => {
  await render(<OfflineBanner description="Reconnect to load articles." />);
  expect(screen.getByRole('header', { name: 'You’re offline' })).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
});
