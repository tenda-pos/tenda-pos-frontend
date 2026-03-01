export const COLORS = {
  PRIMARY: '#FF622A',
  SECONDARY: '#356C30',
  THIRD: '#ACBA56',
  FOURTH: '#339EA5',
  PRIMARY_TEXT: '#2a2a2a',
  SECONDARY_TEXT: '#4a4a4a',
  BRAND_ORANGE: '#FE4E10',
} as const;

export const COLOR_VARIABLES = {
  '--color-primary': COLORS.PRIMARY,
  '--color-secondary': COLORS.SECONDARY,
  '--color-third': COLORS.THIRD,
  '--color-fourth': COLORS.FOURTH,
  '--color-text-primary': COLORS.PRIMARY_TEXT,
  '--color-text-secondary': COLORS.SECONDARY_TEXT,
} as const;
