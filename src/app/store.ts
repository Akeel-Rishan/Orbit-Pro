import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '../features/auth';
import { bootstrapReducer } from './bootstrap/state';

export function makeStore() {
  return configureStore({
    reducer: {
      bootstrap: bootstrapReducer,
      auth: authReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
