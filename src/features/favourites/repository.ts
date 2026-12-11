import { isAcademicContentId } from '../../shared/contracts/contentId';
import type {
  FavouriteIntent,
  FavouriteScope,
  FavouriteSnapshot,
  FavouriteStorage,
} from './contracts';
import {
  compareEntries,
  decodeSnapshot,
  favouriteKey,
  isFavouriteTimestamp,
  type LibraryRead,
} from './snapshot';

type Ignored = { kind: 'ignored' };
type LibraryWrite =
  | { kind: 'confirmed' | 'failed'; snapshot: FavouriteSnapshot }
  | Extract<LibraryRead, { kind: 'recovery' }>
  | Ignored;
const ignored: Ignored = { kind: 'ignored' };

export function createFavouriteRepository(
  storage: FavouriteStorage,
  library: 'favourites' | 'likes' = 'favourites',
) {
  const queues = new Map<string, Promise<unknown>>();

  function enqueue<T>(key: string, run: () => Promise<T>) {
    const operation = (queues.get(key) ?? Promise.resolve()).then(run);
    queues.set(key, operation);
    function release() {
      if (queues.get(key) === operation) queues.delete(key);
    }
    operation.then(release, release);
    return operation;
  }

  async function read(key: string): Promise<LibraryRead> {
    try {
      return decodeSnapshot(await storage.getItem(key));
    } catch {
      return { kind: 'recovery', problem: 'read' };
    }
  }

  function bind(scope: FavouriteScope, isCurrent: () => boolean) {
    const key = favouriteKey(scope, library);
    if (!key) return undefined;
    let blocked = false;

    return {
      load: () =>
        enqueue(key, async (): Promise<LibraryRead | Ignored> => {
          if (!isCurrent()) return ignored;
          const result = await read(key);
          if (!isCurrent()) return ignored;
          blocked = result.kind !== 'loaded';
          return result;
        }),
      setSaved: (intent: FavouriteIntent) =>
        enqueue(key, async (): Promise<LibraryWrite> => {
          if (
            !isCurrent() ||
            blocked ||
            !isAcademicContentId(intent.articleId) ||
            typeof intent.desired !== 'boolean' ||
            !isFavouriteTimestamp(intent.savedAt)
          )
            return ignored;
          const previous = await read(key);
          if (!isCurrent()) return ignored;
          if (previous.kind !== 'loaded') {
            blocked = true;
            return previous;
          }

          const { snapshot } = previous;
          const exists = snapshot.entries.some(
            entry => entry.articleId === intent.articleId,
          );
          if (exists === intent.desired) return { kind: 'confirmed', snapshot };
          const entries = intent.desired
            ? [
                ...snapshot.entries,
                { articleId: intent.articleId, savedAt: intent.savedAt },
              ].sort(compareEntries)
            : snapshot.entries.filter(
                entry => entry.articleId !== intent.articleId,
              );
          const target: FavouriteSnapshot = { schemaVersion: 1, entries };
          const serialized = JSON.stringify(target);

          try {
            await storage.setItem(key, serialized);
            return { kind: 'confirmed', snapshot: target };
          } catch {
            // The native promise has settled. A rejection can still conceal a
            // commit, so compare the exact scoped value before allowing retry.
            if (!isCurrent()) return ignored;
            const actual = await read(key);
            if (!isCurrent()) return ignored;
            if (actual.kind === 'loaded') {
              if (actual.raw === serialized)
                return { kind: 'confirmed', snapshot: target };
              if (actual.raw === previous.raw)
                return { kind: 'failed', snapshot };
            }
            blocked = true;
            return actual.kind === 'recovery'
              ? actual
              : { kind: 'recovery', problem: 'unconfirmedWrite' };
          }
        }),
    };
  }
  return { bind };
}
