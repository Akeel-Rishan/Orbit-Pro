import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import { authReducer } from '../features/auth';
import {
  discoveryApi,
  normalizeDiscoveryError,
  type DiscoveryConfig,
} from '../features/discovery';
import {
  favouritesReducer,
  libraryActions,
  likesReducer,
} from '../features/favourites';
import { bootstrapReducer } from './bootstrap/state';

export function makeStore(discovery?: DiscoveryConfig) {
  const listener = createListenerMiddleware();
  const store = configureStore({
    reducer: {
      bootstrap: bootstrapReducer,
      auth: authReducer,
      favourites: favouritesReducer,
      likes: likesReducer,
      [discoveryApi.reducerPath]: discoveryApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({ thunk: { extraArgument: discovery } })
        .prepend(listener.middleware)
        .concat(discoveryApi.middleware),
  });

  let admittedGeneration: number | undefined;
  store.subscribe(() => {
    const { generation, session } = store.getState().auth;
    const previous = admittedGeneration;
    admittedGeneration = session.status === 'signedIn' ? generation : undefined;
    if (previous !== undefined && previous !== admittedGeneration) {
      store.dispatch(discoveryApi.util.resetApiState());
    }
  });
  const detail = discoveryApi.endpoints.articleDetail;
  listener.startListening({
    matcher: isAnyOf(detail.matchFulfilled, detail.matchRejected),
    effect(action) {
      if (!detail.matchFulfilled(action) && !detail.matchRejected(action))
        return;
      const state = store.getState();
      if (state.auth.session.status !== 'signedIn') return;
      const {
        requestId,
        arg: { originalArgs },
      } = action.meta;
      const result = detail.select(originalArgs)(state);
      // The session gate clears the query cache. A response from a retired
      // request cannot match the current cache entry, even for the same ID.
      if (result.requestId !== requestId) return;
      const unavailable =
        normalizeDiscoveryError(result.error)?.kind === 'notFound';
      if (result.isSuccess || unavailable)
        store.dispatch(
          libraryActions.articleAvailabilityChanged({
            id: originalArgs.id,
            unavailable,
          }),
        );
    },
  });
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
