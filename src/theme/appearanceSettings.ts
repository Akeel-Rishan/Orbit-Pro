export type AppearanceChoice = 'system' | 'light' | 'dark';

export type AppearanceStorage = {
  read: () => Promise<string | null>;
  write: (choice: AppearanceChoice) => Promise<void>;
};

type AppearanceOperation =
  | { kind: 'loading' | 'ready' | 'readError' }
  | { kind: 'saving' | 'writeError'; choice: AppearanceChoice };

export type AppearanceState = {
  preference: AppearanceChoice;
  operation: AppearanceOperation;
};

function decodePreference(value: string | null): AppearanceChoice {
  if (value === null || value === 'system') return 'system';
  if (value === 'light' || value === 'dark') return value;
  throw new Error('Invalid appearance preference');
}

export function createAppearanceSettings(storage: AppearanceStorage) {
  let state: AppearanceState = {
    preference: 'system',
    operation: { kind: 'loading' },
  };
  let started = false;
  let latestWrite = 0;
  let writes = Promise.resolve();
  const listeners = new Set<() => void>();

  function publish(next: AppearanceState) {
    state = next;
    listeners.forEach(listener => listener());
  }

  async function load() {
    publish({ ...state, operation: { kind: 'loading' } });
    try {
      const preference = decodePreference(await storage.read());
      publish({ preference, operation: { kind: 'ready' } });
    } catch {
      publish({ ...state, operation: { kind: 'readError' } });
    }
  }

  async function persist(choice: AppearanceChoice) {
    try {
      await storage.write(choice);
      return true;
    } catch {
      // A rejected native acknowledgement can follow a successful write.
      try {
        return (await storage.read()) === choice;
      } catch {
        return false;
      }
    }
  }

  function choose(choice: AppearanceChoice) {
    const operation = state.operation;
    if (
      operation.kind === 'loading' ||
      (operation.kind === 'saving' && operation.choice === choice) ||
      (operation.kind === 'ready' && state.preference === choice)
    )
      return;

    const sequence = ++latestWrite;
    writes = writes.then(async () => {
      const saved = await persist(choice);
      const preference = saved ? choice : state.preference;
      if (sequence === latestWrite) {
        publish({
          preference,
          operation: saved ? { kind: 'ready' } : { kind: 'writeError', choice },
        });
      } else if (saved) {
        // Keep the confirmed fallback while the latest choice is still queued.
        publish({ ...state, preference });
      }
    });
    publish({ ...state, operation: { kind: 'saving', choice } });
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      if (started) return;
      started = true;
      load();
    },
    choose,
    retry() {
      const operation = state.operation;
      if (operation.kind === 'readError') load();
      if (operation.kind === 'writeError') choose(operation.choice);
    },
  };
}
