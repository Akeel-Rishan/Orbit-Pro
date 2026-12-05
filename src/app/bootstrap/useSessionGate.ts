import { useEffect, useRef, useState } from 'react';
import type { ContentId } from '../../shared/contracts/contentId';

type RouteArticle = { articleId: ContentId; title: string; publisher: string };

export type NavigationContent = {
  articles: readonly RouteArticle[];
  saved: readonly Pick<RouteArticle, 'articleId' | 'title'>[];
};

type SessionOutcome =
  | { kind: 'signedOut' }
  | { kind: 'verified'; name: string; preview?: NavigationContent }
  | { kind: 'recovery' };

export type SessionDriver = {
  restore: () => Promise<SessionOutcome>;
  clearLocalSession: () => Promise<'cleared' | 'recovery'>;
  signIn?: () => Promise<SessionOutcome>;
  simulateRegistration?: () => Promise<'simulated' | 'failure'>;
};

type Check = 'restore' | 'signIn' | 'signOut' | 'switchAccount';
type Gate =
  | { phase: 'checking'; check: Check }
  | { phase: 'recovery'; check: Check }
  | { phase: 'signedOut'; notice?: string }
  | { phase: 'private'; name: string; preview?: NavigationContent };

// The foundation does not yet create or read credentials. This default can
// only open the signed-out flow. A session adapter must supply verified outcomes.
const navigationOnlyDriver: SessionDriver = {
  restore: async () => ({ kind: 'signedOut' }),
  clearLocalSession: async () => 'recovery',
};

async function resolveGate(driver: SessionDriver, check: Check): Promise<Gate> {
  if (check === 'signOut' || check === 'switchAccount') {
    if ((await driver.clearLocalSession()) === 'cleared') {
      return {
        phase: 'signedOut',
        notice: check === 'signOut' ? 'Signed out on this device' : undefined,
      };
    }
    return { phase: 'recovery', check };
  }

  const outcome =
    check === 'restore' ? await driver.restore() : await driver.signIn?.();
  if (outcome?.kind === 'verified') {
    return { phase: 'private', name: outcome.name, preview: outcome.preview };
  }
  if (outcome?.kind === 'signedOut') {
    return { phase: 'signedOut' };
  }
  return { phase: 'recovery', check };
}

export function useSessionGate(driver = navigationOnlyDriver) {
  const [gate, setGate] = useState<Gate>({
    phase: 'checking',
    check: 'restore',
  });
  const pending = useRef<{ gate: Gate; outcome: Promise<Gate> } | undefined>(
    undefined,
  );

  useEffect(() => {
    if (gate.phase !== 'checking') {
      return;
    }
    const { check } = gate;
    let current = true;
    function commit(next: Gate) {
      if (current) {
        setGate(next);
      }
    }
    // Reuse an in-flight check if React replays this effect for the same gate.
    if (pending.current?.gate !== gate) {
      pending.current = { gate, outcome: resolveGate(driver, check) };
    }
    pending.current.outcome.then(commit, () =>
      commit({ phase: 'recovery', check }),
    );
    return () => {
      current = false;
    };
  }, [driver, gate]);

  function begin(check: Check) {
    setGate(previous => {
      const allowed =
        (previous.phase === 'private' && check === 'signOut') ||
        (previous.phase === 'signedOut' &&
          check === 'signIn' &&
          driver.signIn) ||
        (previous.phase === 'recovery' &&
          (check === previous.check || check === 'switchAccount'));
      return allowed ? { phase: 'checking', check } : previous;
    });
  }

  return {
    gate,
    begin,
    canSignIn: Boolean(driver.signIn),
    simulateRegistration: driver.simulateRegistration,
  };
}
