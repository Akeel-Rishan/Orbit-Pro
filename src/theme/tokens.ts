import { Platform, type StatusBarStyle, type TextStyle } from 'react-native';

type ThemeColors = {
  background: string;
  surface: string;
  field: string;
  divider: string;
  pressed: string;
  primaryPressed: string;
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
      surface: '#f4f4f4',
      field: '#fafafa',
      divider: '#dedede',
      pressed: '#e8e8e8',
      primaryPressed: '#373737',
      primaryText: '#101010',
      secondaryText: '#555555',
      accent: '#101010',
      onAccent: '#ffffff',
      border: '#767676',
      focus: '#101010',
      danger: '#242424',
      success: '#242424',
    },
    statusBarStyle: 'dark-content',
  },
  dark: {
    colors: {
      background: '#080808',
      surface: '#151515',
      field: '#101010',
      divider: '#303030',
      pressed: '#262626',
      primaryPressed: '#d1d1d1',
      primaryText: '#fafafa',
      secondaryText: '#b5b5b5',
      accent: '#fafafa',
      onAccent: '#080808',
      border: '#7f7f7f',
      focus: '#fafafa',
      danger: '#e0e0e0',
      success: '#e0e0e0',
    },
    statusBarStyle: 'light-content',
  },
} as const satisfies Record<'light' | 'dark', Theme>;

export type ColorRole = keyof ThemeColors;

export const spacing = {
  xs: 4,
  sm: 8,
  ms: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
export const radius = { sm: 8, md: 12, lg: 20, round: 999 } as const;
export const iconSize = { sm: 16, md: 24, lg: 32 } as const;
export const contentWidth = 600;

const serif = Platform.select({ android: 'serif', ios: 'Georgia' });

// Native serif for editorial headings. Controls and reading copy use system sans.
export const typography = {
  screenTitle: {
    fontFamily: serif,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '400',
    letterSpacing: -0.8,
  },
  articleTitle: {
    fontFamily: serif,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '400',
  },
  heading: { fontSize: 24, lineHeight: 30, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  action: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 18, fontWeight: '400' },
  label: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
    letterSpacing: 0.9,
  },
} as const satisfies Record<string, TextStyle>;
