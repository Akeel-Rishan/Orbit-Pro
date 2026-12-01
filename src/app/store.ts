import { configureStore } from '@reduxjs/toolkit';
import { bootstrapReducer } from './bootstrap/state';

export function makeStore() {
  return configureStore({
    reducer: {
      bootstrap: bootstrapReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
