import { createSlice } from '@reduxjs/toolkit';

type BootstrapState = {
  phase: 'initial' | 'started';
};

const initialState: BootstrapState = {
  phase: 'initial',
};

const bootstrap = createSlice({
  name: 'bootstrap',
  initialState,
  reducers: {
    shellStarted(state) {
      state.phase = 'started';
    },
  },
});

export const { shellStarted } = bootstrap.actions;
export const bootstrapReducer = bootstrap.reducer;
