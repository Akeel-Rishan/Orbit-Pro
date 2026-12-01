import { useState } from 'react';
import { Provider } from 'react-redux';
import { AppShell } from './src/app/bootstrap/AppShell';
import { makeStore, type AppStore } from './src/app/store';

type AppProps = {
  initialStore?: AppStore;
};

export default function App({ initialStore }: AppProps) {
  const [store] = useState(() => initialStore ?? makeStore());

  return (
    <Provider store={store}>
      <AppShell />
    </Provider>
  );
}
