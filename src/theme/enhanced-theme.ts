import { extendTheme, type ThemeConfig } from '@chakra-ui/react';

// Gigsy: work orders on carbon-copy paper.
//   paper   page background          ink     headings, actions (ballpoint blue)
//   canary  locked funds only        rose    deadlines and refunds
//   rule    hairlines                graphite body text
export const tokens = {
  paper: '#F4F5F7',
  surface: '#FFFFFF',
  ink: '#1D2B6F',
  graphite: '#2E323C',
  muted: '#5B6070',
  canary: '#FFE27A',
  rose: '#F3B9C4',
  rule: '#D9DCE3',
};

const config: ThemeConfig = { initialColorMode: 'light', useSystemColorMode: false };

const theme = extendTheme({
  config,
  colors: {
    // Many pages use color="black" / bg="black": map that to ink.
    black: tokens.ink,
    ink: tokens.ink,
    // Scale for colorScheme props and hover shades.
    brand: {
      50: '#EEF0F8',
      100: '#D6DBEF',
      200: '#AEB7DE',
      300: '#8090C9',
      400: '#5468B2',
      500: '#34489A',
      600: tokens.ink,
      700: '#172258',
      800: '#111A43',
      900: '#0C122F',
    },
    canary: {
      DEFAULT: tokens.canary,
      50: '#FFFBE8',
      100: '#FFF4C2',
      200: '#FFEB99',
      300: tokens.canary,
      400: '#F5D04A',
      500: '#E0B822',
      600: '#B38F0E',
      700: '#846907',
      800: '#5A4704',
      900: '#332802',
    },
    rose: { 100: '#FBE3E8', 300: tokens.rose, 600: '#A33A52' },
    paper: tokens.paper,
    rule: tokens.rule,
    graphite: tokens.graphite,
    muted: tokens.muted,
  },
  fonts: {
    heading: `'Archivo', system-ui, sans-serif`,
    body: `'Archivo', system-ui, sans-serif`,
  },
  // Scale on a 1.25 ratio from a 16px base.
  fontSizes: {
    xs: '0.8rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.25rem',
    xl: '1.5625rem',
    '2xl': '1.953rem',
    '3xl': '2.441rem',
    '4xl': '3.052rem',
    '5xl': '3.815rem',
    '6xl': '4.768rem',
  },
  radii: { sm: '2px', base: '3px', md: '4px', lg: '6px', xl: '8px', '2xl': '10px' },
  shadows: {
    sm: '0 1px 0 rgba(29, 43, 111, 0.08)',
    md: '0 1px 0 rgba(29, 43, 111, 0.08)',
    lg: '0 1px 0 rgba(29, 43, 111, 0.10)',
    xl: '0 1px 0 rgba(29, 43, 111, 0.10)',
    outline: `0 0 0 3px ${tokens.canary}`,
  },
  styles: {
    global: {
      body: {
        bg: 'paper',
        color: 'graphite',
        fontFeatureSettings: '"tnum" 1',
        textRendering: 'optimizeLegibility',
      },
      '::selection': { background: tokens.canary, color: tokens.ink },
      ':focus-visible': { outline: `2px solid ${tokens.ink}`, outlineOffset: '2px' },
      '@media (prefers-reduced-motion: reduce)': {
        '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
      },
    },
  },
  components: {
    Heading: {
      baseStyle: { color: 'ink', fontWeight: 800, letterSpacing: '-0.01em', fontStretch: '112%' },
    },
    Button: {
      defaultProps: { colorScheme: 'brand' },
      baseStyle: { fontWeight: 600, borderRadius: 'md' },
      variants: {
        solid: (props: any) =>
          props.colorScheme !== 'brand'
            ? {}
            : { bg: 'ink', color: 'white', _hover: { bg: 'brand.700', _disabled: { bg: 'ink' } }, _active: { bg: 'brand.800' } },
        outline: (props: any) => (props.colorScheme === 'brand' ? { borderColor: 'ink', color: 'ink', _hover: { bg: 'brand.50' } } : {}),
        ghost: (props: any) => (props.colorScheme === 'brand' ? { color: 'ink', _hover: { bg: 'brand.50' } } : {}),
      },
    },
    Card: {
      baseStyle: {
        container: { bg: 'white', borderWidth: '1px', borderColor: 'rule', boxShadow: 'none', borderRadius: 'md' },
      },
    },
    Input: { defaultProps: { focusBorderColor: 'brand.600' } },
    Textarea: { defaultProps: { focusBorderColor: 'brand.600' } },
    Select: { defaultProps: { focusBorderColor: 'brand.600' } },
    Link: { baseStyle: { color: 'ink', textUnderlineOffset: '3px' } },
  },
});

export default theme;
