import { useState } from 'react';
import { Provider } from 'react-redux';
import { AppShell } from './src/app/bootstrap/AppShell';
import { makeStore, type AppStore } from './src/app/store';
import type { NavigationDependencies } from './src/navigation/RootNavigator';

type AppProps = {
  initialStore?: AppStore;
  navigation?: NavigationDependencies;
};

export default function App({ initialStore, navigation }: AppProps) {
  const [store] = useState(() => initialStore ?? makeStore());
  const [dependencies] = useState(() => navigation);

  return (
    <Provider store={store}>
      <AppShell {...dependencies} />
    </Provider>
  );
}
