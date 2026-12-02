import type { StatusBarStyle, TextStyle } from 'react-native';

type ThemeColors = {
  background: string;
  surface: string;
  primaryText: string;
  secondaryText: string;
  accent: string;
  onAccent: string;
  border: string;
  focus: string;
  danger: string;
  success: string;
};

type Theme = {
  colors: ThemeColors;
  statusBarStyle: StatusBarStyle;
};

export const themes = {
  light: {
    colors: {
      background: '#ffffff',
      surface: '#f1f4fa',
      primaryText: '#172033',
      secondaryText: '#4e5a6b',
      accent: '#294b92',
      onAccent: '#ffffff',
      border: '#758196',
      focus: '#294b92',
      danger: '#9e282f',
      success: '#176342',
    },
    statusBarStyle: 'dark-content',
  },
  dark: {
    colors: {
      background: '#131a26',
      surface: '#202a3b',
      primaryText: '#f2f5fb',
      secondaryText: '#b8c4d7',
      accent: '#adc7ff',
      onAccent: '#131a26',
      border: '#8592a6',
      focus: '#adc7ff',
      danger: '#ffb3b8',
      success: '#9ce1be',
    },
    statusBarStyle: 'light-content',
  },
} as const satisfies Record<'light' | 'dark', Theme>;

export type ColorRole = keyof ThemeColors;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 4, md: 8, lg: 16 } as const;
export const iconSize = { sm: 16, md: 24, lg: 32 } as const;

// Omit fontFamily to use the platform system font with native text scaling.
export const typography = {
  screenTitle: { fontSize: 32, lineHeight: 40, fontWeight: '600' },
  heading: { fontSize: 24, lineHeight: 32, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
} as const satisfies Record<string, TextStyle>;
