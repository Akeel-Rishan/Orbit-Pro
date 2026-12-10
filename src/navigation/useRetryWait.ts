import { useEffect, useState } from 'react';
import type { AuthFailure } from '../features/auth/contracts';
import { retryAt } from '../features/auth';

export function useRetryWait(failure?: AuthFailure) {
  return useRetryDeadline(retryAt(failure));
}

export function useRetryDeadline(deadline = 0) {
  const [revision, update] = useState(0);
  const delay = deadline - Date.now();
  useEffect(() => {
    if (delay > 0) {
      const timer = setTimeout(
        () => update(revision + 1),
        Math.min(delay, 2_147_483_647),
      );
      return () => clearTimeout(timer);
    }
  }, [delay, revision]);
  return delay > 0;
}
