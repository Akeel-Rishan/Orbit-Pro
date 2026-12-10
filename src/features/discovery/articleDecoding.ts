import { isAcademicContentId } from '../../shared/contracts/contentId';
import type { AppFailure } from '../../shared/contracts/failure';
import {
  continuationOffset,
  maxArticleOffset,
  type ArticlePageQuery,
} from './articlePaging';
import type { Article, Page } from './contracts';
import { hasUnsafeUrlCharacters } from './providerUrl';

const invalidContinuation: AppFailure = {
  kind: 'invalidResponse',
  reason: 'continuation',
  retryable: false,
};

function object(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function text(value: unknown) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function timestamp(value: unknown) {
  if (typeof value !== 'string') return undefined;
  const parts =
    /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(
      value,
    );
  if (!parts || parts[0] !== value) return undefined;
  const day = new Date(`${parts[1]}T00:00:00Z`);
  const millis = Date.parse(value);
  if (
    !Number.isFinite(day.getTime()) ||
    !Number.isFinite(millis) ||
    !day.toISOString().startsWith(`${parts[1]}T`)
  )
    return undefined;
  return new Date(millis).toISOString();
}

function safeUrl(value: unknown) {
  if (typeof value !== 'string' || hasUnsafeUrlCharacters(value)) {
    return undefined;
  }
  const authority = /^https?:\/\/([^/?#]+)/i.exec(value)?.[1];
  const host = /^(?:[a-z\d\u00a1-\uffff.-]+|\[[a-f\d:.]+\])(?::(\d+))?$/i.exec(
    authority ?? '',
  );
  if (!host || (host[1] && (Number(host[1]) < 1 || Number(host[1]) > 65535))) {
    return undefined;
  }
  try {
    const url = new URL(
      value.replace(/^https?:/i, scheme => scheme.toLowerCase()),
    );
    return url.hostname && !url.username && !url.password ? value : undefined;
  } catch {
    return undefined;
  }
}

export function decodeArticle(body: unknown): Article | undefined {
  const row = object(body);
  if (typeof row?.id !== 'number' || !Number.isSafeInteger(row.id))
    return undefined;
  const id = `snapi:${row.id}`;
  const title = text(row.title);
  if (!isAcademicContentId(id) || !title) return undefined;

  const article: Article = { id, title };
  const optional = {
    summary: text(row.summary),
    publisher: text(row.news_site),
    publishedAt: timestamp(row.published_at),
    imageUrl: safeUrl(row.image_url),
    sourceUrl: safeUrl(row.url),
  };
  for (const key of Object.keys(optional) as (keyof typeof optional)[]) {
    if (optional[key] !== undefined) article[key] = optional[key];
  }
  return article;
}

export function decodeArticlePage(
  body: unknown,
  query: ArticlePageQuery,
): Page | undefined {
  const page = object(body);
  if (
    !page ||
    typeof page.count !== 'number' ||
    !Number.isSafeInteger(page.count) ||
    page.count < 0 ||
    !Array.isArray(page.results) ||
    page.results.length > query.limit ||
    (page.results.length
      ? query.offset + page.results.length > page.count
      : query.offset < page.count)
  ) {
    return undefined;
  }

  const items = page.results
    .map(decodeArticle)
    .filter(item => item !== undefined);
  const invalidItemCount = page.results.length - items.length;
  if (invalidItemCount && !items.length) return undefined;
  const result: Page = { items };
  if (invalidItemCount) result.invalidItemCount = invalidItemCount;

  if (page.next == null) return result;
  const next = continuationOffset(page.next, query);
  if (!items.length) return undefined;
  if (next !== query.offset + query.limit || next >= page.count) {
    result.continuationError = invalidContinuation;
  } else if (next <= maxArticleOffset && typeof page.next === 'string') {
    result.continuation = page.next;
  }
  return result;
}

export function decodePublishers(body: unknown): string[] | undefined {
  const info = object(body);
  if (!text(info?.version) || !Array.isArray(info?.news_sites))
    return undefined;
  const names = new Set<string>();
  for (const entry of info.news_sites) {
    const name = text(entry);
    if (!name || name.includes(',')) return undefined;
    names.add(name);
  }
  return [...names];
}
