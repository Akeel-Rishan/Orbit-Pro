import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Appearance } from 'react-native';
import {
  createAppearanceSettings,
  type AppearanceStorage,
} from './appearanceSettings';
import { AppearanceSettingsContext } from './useTheme';

export function AppearanceProvider({
  storage,
  children,
}: {
  storage: AppearanceStorage;
  children: ReactNode;
}) {
  const [settings] = useState(() => createAppearanceSettings(storage));
  const state = useSyncExternalStore(settings.subscribe, settings.getSnapshot);

  useEffect(() => settings.start(), [settings]);
  useEffect(() => {
    Appearance.setColorScheme(
      state.preference === 'system' ? 'auto' : state.preference,
    );
  }, [state.preference]);

  return (
    <AppearanceSettingsContext.Provider
      value={{ ...state, choose: settings.choose, retry: settings.retry }}
    >
      {children}
    </AppearanceSettingsContext.Provider>
  );
}
