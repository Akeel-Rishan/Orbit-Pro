import { render, screen } from '@testing-library/react-native';
import App from '../App';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

test('shows Orbit Pro as the launch heading', async () => {
  await render(<App />);

  expect(screen.getByRole('header', { name: 'Orbit Pro' })).toBeOnTheScreen();
});
