import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import type { AppearanceChoice, AppearanceState } from './appearanceSettings';
import { themes } from './tokens';

export const AppearanceSettingsContext = createContext<
  | (AppearanceState & {
      choose: (choice: AppearanceChoice) => void;
      retry: () => void;
    })
  | undefined
>(undefined);

export const useAppearanceSettings = () =>
  useContext(AppearanceSettingsContext);

export function useTheme() {
  const preference = useAppearanceSettings()?.preference;
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  return themes[preference && preference !== 'system' ? preference : system];
}
