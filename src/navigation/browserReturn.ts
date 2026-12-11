import type { NavigationState } from '@react-navigation/native';
import { createContext, type RefObject } from 'react';
import type { ContentId } from '../shared/contracts/contentId';

type HomeView = {
  input: string;
  search: string;
  publisher?: string;
  offset: number;
};

// Kept only in process, for the session that opened a browser or share sheet.
export type BrowserReturn = {
  subject: string;
  routeKey: string;
  state: NavigationState;
  detail?: { articleId: ContentId; detailOffset: number };
  homeCard?: ContentId;
  homeView?: HomeView;
};

export const BrowserReturnContext = createContext<{
  homeCard: RefObject<ContentId | undefined>;
  homeView: RefObject<HomeView | undefined>;
  resume?: BrowserReturn;
  remember: (detail?: BrowserReturn['detail']) => () => void;
} | null>(null);
