import type { NavigationState } from '@react-navigation/native';
import { createContext, type RefObject } from 'react';
import type { ContentId } from '../shared/contracts/contentId';

type CardPosition = { id: ContentId; offset: number };

// Kept only in process, for the session that handed this article to the OS.
export type BrowserReturn = {
  subject: string;
  routeKey: string;
  state: NavigationState;
  articleId: ContentId;
  detailOffset: number;
  homeCard?: CardPosition;
};

export const BrowserReturnContext = createContext<{
  homeCard: RefObject<CardPosition | undefined>;
  resume?: BrowserReturn;
  remember: (id: ContentId, detailOffset: number) => () => void;
} | null>(null);
