/** Design tokens from DESIGN.md (Mercoto Core) */
export const colors = {
  surface: '#ffffff',
  onSurface: '#0b1c30',
  onSurfaceVariant: '#414755',
  primary: '#070738',
  primaryContainer: '#12125e',
  onPrimary: '#ffffff',
  secondary: '#565e74',
  secondaryContainer: '#f3f4f6',
  outline: '#717786',
  outlineVariant: '#c1c6d7',
  surfaceContainerLow: '#ffffff',
  surfaceContainer: '#e5e7eb',
  error: '#ba1a1a',
  background: '#ffffff',
} as const

export const brand = {
  black: '#0b1c30',
  white: '#ffffff',
  gray: {
    50: '#ffffff',
    100: '#ffffff',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#c1c6d7',
    500: '#717786',
    600: '#565e74',
    700: '#414755',
    800: '#213145',
    900: '#0b1c30',
  },
  primary: '#070738',
  accent: '#12125e',
} as const

export const spacing = {
  containerMax: '1280px',
  gutter: '24px',
  unitXs: '4px',
  unitSm: '8px',
  unitMd: '16px',
  unitLg: '24px',
  unitXl: '48px',
} as const

export const fontFamily = {
  sans: '"Roobert", "Manrope", ui-sans-serif, system-ui, sans-serif',
} as const

export const typography = {
  displayLg: {
    fontSize: '48px',
    lineHeight: '56px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
  },
  headlineMd: {
    fontSize: '24px',
    lineHeight: '32px',
    fontWeight: 600,
  },
  bodyMd: {
    fontSize: '16px',
    lineHeight: '24px',
    fontWeight: 400,
  },
  labelMd: {
    fontSize: '14px',
    lineHeight: '20px',
    fontWeight: 600,
    letterSpacing: '0.01em',
  },
} as const
