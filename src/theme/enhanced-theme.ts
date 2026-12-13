import { extendTheme, type ThemeConfig } from '@chakra-ui/react';

// Gigsy "Pinboard": a pale-blue board with bright bounty cards pinned to it.
//   board  page background        cardano  primary actions and headlines
//   navy   body text              sun/sky/blush/mint  card colours
export const tokens = {
  board: '#EEF1FB',
  surface: '#FFFFFF',
  cardano: '#0033AD',
  navy: '#0B1B4D',
  muted: '#4D5B86',
  line: '#D5DBF0',
  sun: '#FFD66B',
  sky: '#B9E4FF',
  blush: '#FFC2D4',
  mint: '#C8F2C2',
};

/** The four card colours, picked per post so the board stays varied. */
export const CARD_COLOURS = [tokens.sun, tokens.sky, tokens.blush, tokens.mint];
export const cardColour = (id: string) => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return CARD_COLOURS[h % CARD_COLOURS.length];
};

const config: ThemeConfig = { initialColorMode: 'light', useSystemColorMode: false };

const theme = extendTheme({
  config,
  colors: {
    // Many older pages use color="black" / bg="black": map that to navy.
    black: tokens.navy,
    navy: tokens.navy,
    cardano: tokens.cardano,
    board: tokens.board,
    line: tokens.line,
    muted: tokens.muted,
    sun: tokens.sun,
    sky: tokens.sky,
    blush: tokens.blush,
    mint: tokens.mint,
    brand: {
      50: '#EBF0FD',
      100: '#D3DEFA',
      200: '#A7BDF4',
      300: '#6F93EA',
      400: '#3A68D6',
      500: '#1447C2',
      600: tokens.cardano,
      700: '#002A8F',
      800: '#002070',
      900: '#001650',
    },
  },
  fonts: {
    heading: `'Unbounded', system-ui, sans-serif`,
    body: `'Inter', system-ui, sans-serif`,
  },
  radii: { sm: '6px', base: '8px', md: '12px', lg: '16px', xl: '18px', '2xl': '24px', '3xl': '32px' },
  shadows: {
    card: '0 18px 40px -20px rgba(11, 27, 77, 0.45)',
    lift: '0 28px 50px -18px rgba(11, 27, 77, 0.55)',
    outline: '0 0 0 3px rgba(0, 51, 173, 0.35)',
  },
  styles: {
    global: {
      body: { bg: 'board', color: 'navy', WebkitFontSmoothing: 'antialiased' },
      '::selection': { background: tokens.sun, color: tokens.navy },
      ':focus-visible': { outline: `3px solid ${tokens.cardano}`, outlineOffset: '2px' },
      '@media (prefers-reduced-motion: reduce)': {
        '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
      },
    },
  },
  components: {
    Heading: {
      baseStyle: { color: 'cardano', fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1 },
    },
    Button: {
      defaultProps: { colorScheme: 'brand' },
      baseStyle: { fontWeight: 600, borderRadius: 'full' },
      sizes: { lg: { h: '52px', px: 7, fontSize: 'md' } },
      variants: {
        solid: (p: any) =>
          p.colorScheme !== 'brand' ? {} : { bg: 'navy', color: 'white', _hover: { bg: 'cardano', _disabled: { bg: 'navy' } }, _active: { bg: 'brand.800' } },
        outline: (p: any) =>
          p.colorScheme !== 'brand' ? {} : { bg: 'white', borderColor: 'line', color: 'navy', _hover: { borderColor: 'navy', bg: 'white' } },
        ghost: (p: any) => (p.colorScheme !== 'brand' ? {} : { color: 'navy', _hover: { bg: 'brand.50' } }),
      },
    },
    Card: {
      baseStyle: { container: { bg: 'white', border: 'none', boxShadow: 'none', borderRadius: 'xl' } },
    },
    Input: {
      variants: { outline: { field: { bg: 'white', borderColor: 'line', borderRadius: 'full', _hover: { borderColor: 'brand.300' } } } },
      defaultProps: { focusBorderColor: 'brand.600' },
    },
    Select: {
      variants: { outline: { field: { bg: 'white', borderColor: 'line', borderRadius: 'full' } } },
      defaultProps: { focusBorderColor: 'brand.600' },
    },
    Textarea: {
      variants: { outline: { bg: 'white', borderColor: 'line', borderRadius: 'lg' } },
      defaultProps: { focusBorderColor: 'brand.600' },
    },
    Link: { baseStyle: { color: 'cardano', fontWeight: 500 } },
    Menu: { baseStyle: { list: { borderColor: 'line', borderRadius: 'lg', boxShadow: 'card', p: 2 }, item: { borderRadius: 'md' } } },
    Popover: { baseStyle: { content: { borderColor: 'line', borderRadius: 'lg', boxShadow: 'card' } } },
  },
});

export default theme;
