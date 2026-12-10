import type { ContentId } from '../../shared/contracts/contentId';
import type { AppFailure } from '../../shared/contracts/failure';

export type Article = {
  id: ContentId;
  title: string;
  summary?: string;
  publisher?: string;
  publishedAt?: string;
  imageUrl?: string;
  sourceUrl?: string;
};

export type ArticleQuery = { search: string; publisher?: string };

export type Page = {
  items: Article[];
  continuation?: string;
  continuationError?: AppFailure;
  invalidItemCount?: number;
};
