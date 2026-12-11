import { createContext, useContext, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useAppSelector, useAppStore } from '../app/hooks';
import { useRetryDeadline } from './useRetryWait';

export const DiscoveryConnection = createContext<{
  offlineSince?: number;
  reconnect: number;
}>({ reconnect: 0 });

type Query = {
  isUninitialized: boolean;
  isFetching: boolean;
  fulfilledTimeStamp?: number;
  refetch: () => PromiseLike<unknown>;
};

export function useDiscoveryRecovery(
  query: Query,
  focused: boolean,
  retryAt = 0,
) {
  const { offlineSince, reconnect } = useContext(DiscoveryConnection);
  const observed = useRef(reconnect);
  const store = useAppStore();
  const generation = useAppSelector(state => state.auth.generation);
  const waiting = useRetryDeadline(retryAt);
  const { isUninitialized, isFetching, fulfilledTimeStamp, refetch } = query;

  useEffect(() => {
    if (observed.current === reconnect) return;
    observed.current = reconnect;
    const { auth } = store.getState();
    if (
      focused &&
      offlineSince === undefined &&
      auth.session.status === 'signedIn' &&
      auth.generation === generation &&
      AppState.currentState !== 'background' &&
      AppState.currentState !== 'inactive' &&
      !isUninitialized &&
      !isFetching &&
      Date.now() >= retryAt
    ) {
      // RTK Query also excludes an identical request already in flight, even
      // if a gesture or Retry arrived before the screen rendered the new state.
      refetch();
    }
  }, [
    focused,
    generation,
    isFetching,
    isUninitialized,
    offlineSince,
    reconnect,
    refetch,
    retryAt,
    store,
  ]);

  return {
    offline:
      offlineSince !== undefined &&
      (fulfilledTimeStamp === undefined || fulfilledTimeStamp <= offlineSince),
    waiting,
    refresh: async () => {
      if (!isUninitialized && !isFetching && Date.now() >= retryAt)
        await refetch();
    },
  };
}

export function lastUpdated(timestamp?: number) {
  return timestamp === undefined
    ? undefined
    : `Last updated ${new Date(timestamp).toLocaleString()}.`;
}
