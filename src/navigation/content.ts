import type { ContentId } from '../shared/contracts/contentId';

type NavigationArticle = {
  articleId: ContentId;
  title: string;
  publisher: string;
};

export type NavigationContent = {
  articles: readonly NavigationArticle[];
  saved: readonly Pick<NavigationArticle, 'articleId' | 'title'>[];
};
