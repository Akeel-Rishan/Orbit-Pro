import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';
import {
  createDiagnosticStore,
  diagnosticApi,
  FormProbe,
  QueryProbe,
} from '../App';

jest.mock('@react-native-async-storage/async-storage', () => ({
  createAsyncStorage: jest.fn(() => ({})),
}));
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));
jest.mock('react-native-keychain', () => ({}));

let queryStore: ReturnType<typeof createDiagnosticStore> | undefined;

afterEach(async () => {
  await cleanup();
  queryStore?.dispatch(diagnosticApi.util.resetApiState());
  queryStore = undefined;
});

test('rejects a blank label and accepts a valid label', async () => {
  await render(<FormProbe />);

  await fireEvent.press(screen.getByRole('button', { name: 'Validate label' }));
  expect(await screen.findByText('Enter a diagnostic label')).toBeOnTheScreen();

  await fireEvent.changeText(
    screen.getByLabelText('Diagnostic label'),
    'Orbit',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Validate label' }));

  expect(await screen.findByText('Valid submission passed')).toBeOnTheScreen();
  expect(screen.queryByText('Enter a diagnostic label')).toBeNull();
});

function renderQuery() {
  queryStore = createDiagnosticStore();
  return render(
    <Provider store={queryStore}>
      <QueryProbe />
    </Provider>,
  );
}

test('renders data from the Redux Toolkit query', async () => {
  await renderQuery();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Run mock success' }),
  );

  expect(await screen.findByText('Mock query passed')).toBeOnTheScreen();
});

test('exposes a controlled query error and recovers by retrying the same query', async () => {
  await renderQuery();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Run mock failure' }),
  );
  expect(await screen.findByText('Mock query failed')).toBeOnTheScreen();
  expect(screen.queryByText('Mock query passed')).toBeNull();

  await fireEvent.press(
    screen.getByRole('button', { name: 'Retry mock query' }),
  );

  expect(await screen.findByText('Mock query passed')).toBeOnTheScreen();
  expect(screen.queryByText('Mock query failed')).toBeNull();
});
