import { useState } from 'react';
import { Provider } from 'react-redux';
import { AppShell } from './src/app/bootstrap/AppShell';
import type { AcademicDependencies } from './src/app/bootstrap/authConfiguration';
import { makeStore, type AppStore } from './src/app/store';
import { createAuthController } from './src/features/auth';

type AppProps = {
  initialStore?: AppStore;
  dependencies?: AcademicDependencies;
};

export default function App({ initialStore, dependencies }: AppProps) {
  const [store] = useState(
    () => initialStore ?? makeStore(dependencies?.discovery),
  );
  const [auth] = useState(() =>
    createAuthController(store, dependencies?.auth),
  );
  const [fixtures] = useState(() => dependencies?.fixtures);
  const [discovery] = useState(() => {
    const config = dependencies?.discovery;
    return (
      config && { provider: config.provider, environment: config.environment }
    );
  });

  return (
    <Provider store={store}>
      <AppShell auth={auth} fixtures={fixtures} discovery={discovery} />
    </Provider>
  );
}
