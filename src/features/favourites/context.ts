import { createContext } from 'react';
import type { FavouritesController } from './controller';

export const FavouritesContext = createContext<
  FavouritesController | undefined
>(undefined);
