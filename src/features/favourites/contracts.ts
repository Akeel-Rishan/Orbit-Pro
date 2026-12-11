import type { ContentId } from '../../shared/contracts/contentId';

export type FavouriteNamespace = {
  buildNamespace: string;
  environment: string;
  provider: string;
};

export type FavouriteScope = FavouriteNamespace & { subject: string };

export type FavouriteStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

export type FavouriteEntry = { articleId: ContentId; savedAt: string };
export type FavouriteSnapshot = { schemaVersion: 1; entries: FavouriteEntry[] };
export type LibraryProblem =
  | 'read'
  | 'corrupt'
  | 'unsupportedVersion'
  | 'unconfirmedWrite';

export type FavouriteIntent = {
  articleId: ContentId;
  desired: boolean;
  savedAt: string;
};
