import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '../features/auth';
import { discoveryApi, type DiscoveryConfig } from '../features/discovery';
import { bootstrapReducer } from './bootstrap/state';

export function makeStore(discovery?: DiscoveryConfig) {
  const store = configureStore({
    reducer: {
      bootstrap: bootstrapReducer,
      auth: authReducer,
      [discoveryApi.reducerPath]: discoveryApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({ thunk: { extraArgument: discovery } }).concat(
        discoveryApi.middleware,
      ),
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
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
