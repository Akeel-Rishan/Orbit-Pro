import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthFailure, VerifiedIdentity } from './contracts';

export type SessionStatus =
  | { status: 'restoring' }
  | { status: 'signedOut'; localSignOut?: true }
  | { status: 'signedIn'; identity: VerifiedIdentity }
  | { status: 'signingOut'; reportSignOut: boolean }
  | { status: 'recovery'; operation: 'restore'; failure: AuthFailure }
  | {
      status: 'recovery';
      operation: 'clear';
      failure: AuthFailure;
      reportSignOut: boolean;
    };

export type Submission =
  | { status: 'idle' | 'pending' | 'simulated' }
  | { status: 'failed'; failure: AuthFailure };

export type AuthState = {
  generation: number;
  session: SessionStatus;
  login: Submission;
  registration: Submission;
};

const initialState: AuthState = {
  generation: 0,
  session: { status: 'restoring' },
  login: { status: 'idle' },
  registration: { status: 'idle' },
};

const auth = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    startGeneration(
      state,
      {
        payload,
      }: PayloadAction<{ session: SessionStatus; loginPending: boolean }>,
    ) {
      state.generation++;
      state.session = payload.session;
      state.login = { status: payload.loginPending ? 'pending' : 'idle' };
      state.registration = { status: 'idle' };
    },
    sessionChanged(
      state,
      {
        payload,
      }: PayloadAction<{ generation: number; session: SessionStatus }>,
    ) {
      if (state.generation === payload.generation) {
        state.session = payload.session;
        state.login = { status: 'idle' };
        state.registration = { status: 'idle' };
      }
    },
    submissionChanged(
      state,
      {
        payload,
      }: PayloadAction<{
        generation: number;
        form: 'login' | 'registration';
        submission: Submission;
      }>,
    ) {
      if (
        state.generation === payload.generation &&
        state.session.status === 'signedOut'
      ) {
        state[payload.form] = payload.submission;
      }
    },
  },
});

export const authActions = auth.actions;
export const authReducer = auth.reducer;
