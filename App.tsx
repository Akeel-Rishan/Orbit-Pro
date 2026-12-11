import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { AppShell } from './src/app/bootstrap/AppShell';
import type { AcademicDependencies } from './src/app/bootstrap/authConfiguration';
import { makeStore, type AppStore } from './src/app/store';
import { createAuthController } from './src/features/auth';
import {
  createFavouritesController,
  FavouritesContext,
  LikesContext,
} from './src/features/favourites';
import { AppearanceProvider } from './src/theme/AppearanceProvider';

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
  const [favourites] = useState(
    () =>
      dependencies?.favourites &&
      createFavouritesController(store, dependencies.favourites),
  );
  useEffect(() => favourites?.start(), [favourites]);
  const [likes] = useState(
    () =>
      dependencies?.likes &&
      createFavouritesController(store, dependencies.likes, 'likes'),
  );
  useEffect(() => likes?.start(), [likes]);
  const [discovery] = useState(() => {
    const config = dependencies?.discovery;
    return (
      config && { provider: config.provider, environment: config.environment }
    );
  });

  const [appearance] = useState(() => dependencies?.appearance);
  const shell = (
    <FavouritesContext.Provider value={favourites}>
      <LikesContext.Provider value={likes}>
        <AppShell auth={auth} fixtures={fixtures} discovery={discovery} />
      </LikesContext.Provider>
    </FavouritesContext.Provider>
  );
  return (
    <Provider store={store}>
      {appearance ? (
        <AppearanceProvider storage={appearance}>{shell}</AppearanceProvider>
      ) : (
        shell
      )}
    </Provider>
  );
}
