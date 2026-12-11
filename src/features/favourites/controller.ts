import type { AppStore } from '../../app/store';
import {
  isAcademicContentId,
  type ContentId,
} from '../../shared/contracts/contentId';
import type {
  FavouriteIntent,
  FavouriteNamespace,
  FavouriteStorage,
} from './contracts';
import { createFavouriteRepository } from './repository';
import { libraryActions, likeActions } from './state';

export type FavouriteDependencies = FavouriteNamespace & {
  storage: FavouriteStorage;
};

type PendingIntent = FavouriteIntent & { sequence: number };
type LibraryActions = {
  setSaved: (id: ContentId, desired: boolean) => void;
  retryWrite: (id: ContentId, sequence: number) => void;
  retryRead: () => Promise<void>;
};

export function createFavouritesController(
  store: AppStore,
  config: FavouriteDependencies,
  library: 'favourites' | 'likes' = 'favourites',
) {
  const repository = createFavouriteRepository(config.storage, library);
  const updates = library === 'likes' ? likeActions : libraryActions;
  let active:
    | { generation: number; subject: string; actions?: LibraryActions }
    | undefined;

  function synchronize() {
    const { generation, session } = store.getState().auth;
    if (session.status !== 'signedIn') {
      if (active) {
        active = undefined;
        store.dispatch(updates.reset());
      }
      return;
    }
    const { subject } = session.identity;
    if (active?.generation === generation && active.subject === subject) return;

    const owner: NonNullable<typeof active> = { generation, subject };
    active = owner;
    const isCurrent = () => {
      const auth = store.getState().auth;
      return (
        active === owner &&
        auth.generation === generation &&
        auth.session.status === 'signedIn' &&
        auth.session.identity.subject === subject
      );
    };
    const bound = repository.bind(configScope(config, subject), isCurrent);
    store.dispatch(updates.reset());
    if (!bound) {
      store.dispatch(updates.recovery('read'));
      return;
    }
    const boundLibrary = bound;
    const latest = new Map<ContentId, PendingIntent>();
    let sequence = 0;

    async function load() {
      store.dispatch(updates.loading());
      const result = await boundLibrary.load();
      if (!isCurrent() || result.kind === 'ignored') return;
      if (result.kind === 'loaded')
        store.dispatch(updates.loaded(result.snapshot.entries));
      else store.dispatch(updates.recovery(result.problem));
    }

    function write(intent: PendingIntent) {
      latest.set(intent.articleId, intent);
      // Enqueue before dispatch. A subscriber reacting to the pending status
      // can accept another intention without reversing their storage order.
      const result = boundLibrary.setSaved(intent);
      store.dispatch(
        updates.started({
          articleId: intent.articleId,
          desired: intent.desired,
          sequence: intent.sequence,
        }),
      );
      result.then(outcome => {
        if (!isCurrent() || outcome.kind === 'ignored') return;
        if (outcome.kind === 'recovery') {
          latest.clear();
          store.dispatch(updates.recovery(outcome.problem));
          return;
        }
        if (
          outcome.kind === 'confirmed' &&
          latest.get(intent.articleId) === intent
        )
          latest.delete(intent.articleId);
        store.dispatch(
          updates.settled({
            articleId: intent.articleId,
            sequence: intent.sequence,
            entries: outcome.snapshot.entries,
            failed: outcome.kind === 'failed',
          }),
        );
      });
    }

    owner.actions = {
      setSaved(articleId, desired) {
        if (!isCurrent() || !isAcademicContentId(articleId)) return;
        const { status, operations } = store.getState()[library];
        const pending = operations[articleId];
        if (
          status !== 'ready' ||
          (pending?.status === 'pending' && pending.desired === desired)
        )
          return;
        write({
          articleId,
          desired,
          savedAt: new Date().toISOString(),
          sequence: ++sequence,
        });
      },
      retryWrite(articleId, requestedSequence) {
        if (!isCurrent()) return;
        const { status, operations } = store.getState()[library];
        const failure = operations[articleId];
        const intent = latest.get(articleId);
        if (
          status === 'ready' &&
          failure?.status === 'failed' &&
          failure.sequence === requestedSequence &&
          intent?.sequence === requestedSequence
        )
          write(intent);
      },
      retryRead() {
        return isCurrent() && store.getState()[library].status === 'recovery'
          ? load()
          : Promise.resolve();
      },
    };
    load();
  }

  return {
    actions: () => active?.actions,
    start() {
      const unsubscribe = store.subscribe(synchronize);
      synchronize();
      return () => {
        unsubscribe();
        active = undefined;
        store.dispatch(updates.reset());
      };
    },
  };
}

function configScope(
  { buildNamespace, environment, provider }: FavouriteNamespace,
  subject: string,
) {
  return { buildNamespace, environment, provider, subject };
}

export type FavouritesController = ReturnType<
  typeof createFavouritesController
>;
