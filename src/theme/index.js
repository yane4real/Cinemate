export const palette = {
  background: '#050505',
  surface: '#0B0B10',
  elevated: '#111118',
  accent: '#E50914',
  accentSoft: '#F02D3A',
  textPrimary: '#F5F6F8',
  textSecondary: '#A1A1AA',
  border: '#1F1F27',
  success: '#22C55E',
  danger: '#EF4444',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

export const fonts = {
  regular: 'Urbanist_400Regular',
  medium: 'Urbanist_500Medium',
  semiBold: 'Urbanist_600SemiBold',
  bold: 'Urbanist_700Bold',
  extraBold: 'Urbanist_800ExtraBold',
};

export const typography = {
  heading: {
    fontSize: 26,
    fontFamily: fonts.extraBold,
    color: palette.textPrimary,
  },
  subheading: {
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: palette.textPrimary,
  },
  body: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: palette.textSecondary,
  },
};
