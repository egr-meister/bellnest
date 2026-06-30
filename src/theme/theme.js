// BellNest "Soft Timer Panel" theme.
// Warm, cozy, calm household-utility palette. No neon, no gradients.

export const colors = {
  // Backgrounds
  background: '#F5EEE0', // warm cream
  surface: '#FBF7EF', // lighter cream card
  clay: '#EADFCF', // pale clay card
  clayDeep: '#E0C7B2', // deeper clay

  // Text
  text: '#33312F', // charcoal
  textMuted: '#7A736B', // soft brown-gray
  textOnAccent: '#FFFFFF',

  // Accents
  coral: '#E07A5F', // muted coral
  coralSoft: '#F0C2B5',
  teal: '#70A29C', // soft teal
  tealSoft: '#C3DAD6',
  butter: '#F3CF7A', // butter yellow bubbles
  butterSoft: '#FAE9C0',
  blueGray: '#9AAAB5', // soft blue-gray controls
  blueGraySoft: '#D6DEE3',

  // States
  border: '#E2D6C4',
  divider: '#EBE2D3',
  danger: '#C46A5A', // muted, NOT aggressive red
  success: '#70A29C',
  ring: '#E2D6C4', // progress track
};

// Accent keys used by presets / custom timers map to a color + soft shade.
export const accents = {
  coral: { main: colors.coral, soft: colors.coralSoft },
  teal: { main: colors.teal, soft: colors.tealSoft },
  butter: { main: colors.butter, soft: colors.butterSoft },
  blueGray: { main: colors.blueGray, soft: colors.blueGraySoft },
  clay: { main: colors.clayDeep, soft: colors.clay },
};

export function getAccent(key) {
  return accents[key] ?? accents.coral;
}

// Category -> default accent key
export const categoryAccent = {
  Cooking: 'coral',
  Laundry: 'teal',
  Cleaning: 'butter',
  Rest: 'blueGray',
  Custom: 'clay',
};

export function accentForCategory(category) {
  return categoryAccent[category] ?? 'coral';
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
};

export const typography = {
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text },
  subheading: { fontSize: 16, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, fontWeight: '400', color: colors.text },
  muted: { fontSize: 13, fontWeight: '400', color: colors.textMuted },
  chip: { fontSize: 14, fontWeight: '600' },
};

// Navigation theme — extend React Navigation DefaultTheme safely so
// theme.fonts.regular and friends are always defined.
import { DefaultTheme } from '@react-navigation/native';

export const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.coral,
    notification: colors.coral,
  },
  // Keep DefaultTheme.fonts intact to avoid "theme.fonts.regular is undefined".
  fonts: DefaultTheme.fonts,
};
