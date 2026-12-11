import { isAcademicContentId } from '../../shared/contracts/contentId';
import type {
  FavouriteEntry,
  FavouriteScope,
  FavouriteSnapshot,
  LibraryProblem,
} from './contracts';

export type LibraryRead =
  | { kind: 'loaded'; snapshot: FavouriteSnapshot; raw: string | null }
  | { kind: 'recovery'; problem: LibraryProblem };

export function favouriteKey(
  scope: FavouriteScope,
  library: 'favourites' | 'likes' = 'favourites',
) {
  const parts = [
    scope.buildNamespace,
    scope.environment,
    scope.provider,
    scope.subject,
  ];
  if (parts.some(part => typeof part !== 'string' || !part.length))
    return undefined;
  try {
    return (
      `orbit-pro/a/${library}/` +
      parts
        .map(part =>
          encodeURIComponent(part).replace(
            /[!'()*]/g,
            char => '%' + char.charCodeAt(0).toString(16).toUpperCase(),
          ),
        )
        .join('/')
    );
  } catch {
    return undefined; // A malformed Unicode surrogate has no canonical key.
  }
}

export function compareEntries(left: FavouriteEntry, right: FavouriteEntry) {
  if (left.savedAt !== right.savedAt)
    return left.savedAt > right.savedAt ? -1 : 1;
  if (left.articleId === right.articleId) return 0;
  return left.articleId < right.articleId ? -1 : 1;
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

export function isFavouriteTimestamp(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^(?!0000)\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)
  )
    return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

function validDisplay(value: unknown) {
  const display = record(value);
  if (!display) return false;
  const fields = Object.entries(display);
  return (
    fields.length > 0 &&
    fields.every(([key, field]) =>
      key === 'publishedAt'
        ? isFavouriteTimestamp(field)
        : (key === 'title' || key === 'publisher') && typeof field === 'string',
    )
  );
}

const corrupt = { kind: 'recovery', problem: 'corrupt' } as const;

export function decodeSnapshot(raw: string | null): LibraryRead {
  const snapshot: FavouriteSnapshot = { schemaVersion: 1, entries: [] };
  if (raw === null) return { kind: 'loaded', snapshot, raw };
  let data: ReturnType<typeof record>;
  try {
    data = record(JSON.parse(raw));
  } catch {
    return corrupt;
  }
  if (
    !data ||
    typeof data.schemaVersion !== 'number' ||
    !Number.isSafeInteger(data.schemaVersion) ||
    data.schemaVersion < 1
  )
    return corrupt;
  if (data.schemaVersion !== 1)
    return { kind: 'recovery', problem: 'unsupportedVersion' };
  if (Object.keys(data).length !== 2 || !Array.isArray(data.entries))
    return corrupt;

  const seen = new Set<string>();
  for (const value of data.entries) {
    const row = record(value);
    if (
      !row ||
      !isAcademicContentId(row.articleId) ||
      !isFavouriteTimestamp(row.savedAt) ||
      Object.keys(row).some(
        key => !['articleId', 'savedAt', 'display'].includes(key),
      ) ||
      ('display' in row && !validDisplay(row.display)) ||
      seen.has(row.articleId)
    )
      return corrupt;
    const entry = { articleId: row.articleId, savedAt: row.savedAt };
    const previous = snapshot.entries.at(-1);
    if (previous && compareEntries(previous, entry) >= 0) return corrupt;
    snapshot.entries.push(entry);
    seen.add(entry.articleId);
  }
  // The raw bytes let rejected native writes be reconciled without treating
  // disallowed display metadata as equivalent to the intended replacement.
  return { kind: 'loaded', snapshot, raw };
}
