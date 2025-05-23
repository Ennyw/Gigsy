import { extendTheme } from '@chakra-ui/react';

// Enhanced theme for the application
const enhancedTheme = extendTheme({
  // Enhanced colors
  colors: {
    black: '#111111',
    accent: {
      50: '#FFF9EB',
      100: '#FFF3D6',
      200: '#FFEAC0',
      300: '#FFE0A9',
      400: '#FFD793',
      500: '#FFCE7D',
      600: '#FFB94D',
      700: '#FFA41D',
      800: '#ED8B00',
      900: '#BD7000',
    },
  },
  
  // Global style overrides
  styles: {
    global: {
      body: {
        bg: 'gray.50',
        color: 'gray.900',
      },
    },
  },
  
  // Component style overrides
  components: {
    Button: {
      baseStyle: {
        fontWeight: 'semibold',
        borderRadius: 'md',
        _focus: {
          boxShadow: '0 0 0 3px rgba(0, 0, 0, 0.1)',
        },
      },
      variants: {
        solid: {
          bg: 'black',
          color: 'white',
          _hover: {
            bg: 'gray.800',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          },
          _active: {
            bg: 'gray.900',
            transform: 'translateY(0)',
            boxShadow: 'none',
          },
          transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        },
        outline: {
          border: '1px solid',
          borderColor: 'black',
          color: 'black',
          _hover: {
            bg: 'gray.50',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          },
          _active: {
            bg: 'gray.100',
            transform: 'translateY(0)',
            boxShadow: 'none',
          },
          transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        },
        ghost: {
          _hover: {
            bg: 'gray.50',
            transform: 'translateY(-1px)',
          },
          _active: {
            bg: 'gray.100',
            transform: 'translateY(0)',
          },
          transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        },
      },
    },
    Card: {
      baseStyle: {
        container: {
          borderRadius: 'lg',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          _hover: {
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          },
        }
      }
    },
    Input: {
      baseStyle: {
        field: {
          borderRadius: 'md',
          _focus: {
            borderColor: 'black',
            boxShadow: '0 0 0 1px black',
          },
          _hover: {
            borderColor: 'gray.400',
          },
          transition: 'all 0.2s ease',
        },
      },
      defaultProps: {
        focusBorderColor: 'black',
      },
    },
    Textarea: {
      baseStyle: {
        borderRadius: 'md',
        _focus: {
          borderColor: 'black',
          boxShadow: '0 0 0 1px black',
        },
        _hover: {
          borderColor: 'gray.400',
        },
        transition: 'all 0.2s ease',
      },
      defaultProps: {
        focusBorderColor: 'black',
      },
    },
    Select: {
      baseStyle: {
        field: {
          borderRadius: 'md',
          _focus: {
            borderColor: 'black',
            boxShadow: '0 0 0 1px black',
          },
          _hover: {
            borderColor: 'gray.400',
          },
          transition: 'all 0.2s ease',
        },
      },
      defaultProps: {
        focusBorderColor: 'black',
      },
    },
    Badge: {
      baseStyle: {
        borderRadius: 'full',
        px: 2,
        py: 1,
        fontWeight: 'medium',
        textTransform: 'capitalize',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
        transition: 'all 0.2s',
        _hover: {
          transform: 'translateY(-1px)',
          boxShadow: '0 2px 3px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    Avatar: {
      baseStyle: {
        container: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
        },
      },
    },
    Tabs: {
      variants: {
        line: {
          tab: {
            _selected: {
              color: 'black',
              borderColor: 'black',
            },
            _hover: {
              color: 'gray.800',
              borderColor: 'gray.300',
            },
            transition: 'all 0.2s ease',
          },
        },
      },
    },
  },
  
  // Typography enhancements 
  fonts: {
    heading: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'",
    body: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'",
  },
  
  // Rounded corners
  radii: {
    none: '0',
    sm: '0.125rem',
    base: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    '3xl': '1.5rem',
    full: '9999px',
  },
  
  // Shadows
  shadows: {
    xs: '0 0 0 1px rgba(0, 0, 0, 0.05)',
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    outline: '0 0 0 3px rgba(0, 0, 0, 0.6)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
    none: 'none',
  },
});

export default enhancedTheme; 