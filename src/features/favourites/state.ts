import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ContentId } from '../../shared/contracts/contentId';
import type { FavouriteEntry, LibraryProblem } from './contracts';

type Operation = {
  sequence: number;
  desired: boolean;
  status: 'pending' | 'failed';
};

type LibraryState = {
  status: 'inactive' | 'loading' | 'ready' | 'recovery';
  problem?: LibraryProblem;
  entries: FavouriteEntry[];
  operations: Partial<Record<ContentId, Operation>>;
  unavailable: Partial<Record<ContentId, true>>;
};

const initialState: LibraryState = {
  status: 'inactive',
  entries: [],
  operations: {},
  unavailable: {},
};

function createLibrarySlice(name: 'favourites' | 'likes') {
  return createSlice({
    name,
    initialState,
    reducers: {
      reset: () => initialState,
      loading(state) {
        state.status = 'loading';
        delete state.problem;
        state.operations = {};
      },
      loaded(state, { payload }: PayloadAction<FavouriteEntry[]>) {
        state.status = 'ready';
        state.entries = payload;
        pruneAvailability(state);
      },
      recovery(state, { payload }: PayloadAction<LibraryProblem>) {
        state.status = 'recovery';
        state.problem = payload;
        state.operations = {};
      },
      started(
        state,
        {
          payload,
        }: PayloadAction<{
          articleId: ContentId;
          sequence: number;
          desired: boolean;
        }>,
      ) {
        state.operations[payload.articleId] = {
          sequence: payload.sequence,
          desired: payload.desired,
          status: 'pending',
        };
      },
      settled(
        state,
        {
          payload,
        }: PayloadAction<{
          articleId: ContentId;
          sequence: number;
          entries: FavouriteEntry[];
          failed: boolean;
        }>,
      ) {
        state.entries = payload.entries;
        pruneAvailability(state);
        const active = state.operations[payload.articleId];
        if (active?.sequence !== payload.sequence) return;
        if (payload.failed) active.status = 'failed';
        else delete state.operations[payload.articleId];
      },
      articleAvailabilityChanged(
        state,
        { payload }: PayloadAction<{ id: ContentId; unavailable: boolean }>,
      ) {
        if (!payload.unavailable) delete state.unavailable[payload.id];
        else if (
          state.status === 'loading' ||
          state.entries.some(entry => entry.articleId === payload.id)
        )
          state.unavailable[payload.id] = true;
      },
    },
  });
}

export const { actions: libraryActions, reducer: favouritesReducer } =
  createLibrarySlice('favourites');
export const { actions: likeActions, reducer: likesReducer } =
  createLibrarySlice('likes');

function pruneAvailability(state: LibraryState) {
  const saved = new Set(state.entries.map(entry => entry.articleId));
  for (const id of Object.keys(state.unavailable) as ContentId[]) {
    if (!saved.has(id)) delete state.unavailable[id];
  }
}

export function selectSaved(state: LibraryState, id: ContentId) {
  return state.entries.some(entry => entry.articleId === id);
}

export function selectFavouriteOperation(state: LibraryState, id: ContentId) {
  return state.operations[id];
}
