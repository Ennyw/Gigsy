// Import everything at the top to satisfy ESLint
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import './index.css';
import reportWebVitals from './reportWebVitals';
import './utils/wasmLoader';
import { initBufferGlobal } from './utils/preloadLucid';
import App from './App';

// Initialize Buffer and other globals needed by Lucid
initBufferGlobal();

// Theme customization
const theme = extendTheme({
  colors: {
    brand: {
      50: '#f2f2f2',
      100: '#e6e6e6',
      200: '#cccccc',
      300: '#b3b3b3',
      400: '#999999',
      500: '#666666',
      600: '#4d4d4d',
      700: '#333333',
      800: '#1a1a1a',
      900: '#0a0a0a',
    },
    secondary: {
      50: '#f5f5f5',
      100: '#ebebeb',
      200: '#d6d6d6',
      300: '#c2c2c2',
      400: '#adadad',
      500: '#8c8c8c',
      600: '#6e6e6e',
      700: '#505050',
      800: '#323232',
      900: '#121212',
    },
    accent: {
      50: '#f0f4fe',
      100: '#d9e2fc',
      200: '#b6c8f9',
      300: '#8fa6f5',
      400: '#627dee',
      500: '#4055e8',
      600: '#2d42d3',
      700: '#2335af',
      800: '#192a8a',
      900: '#10206c',
    },
    background: {
      primary: '#FFFFFF',
      secondary: '#F9FAFB',
      accent: '#F5F7FA',
      card: '#FFFFFF',
    }
  },
  fonts: {
    heading: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif',
    body: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  styles: {
    global: {
      body: {
        bg: 'background.secondary',
        color: 'gray.800',
      }
    }
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: '600',
        fontFamily: 'Poppins',
        borderRadius: 'md',
      },
      variants: {
        solid: {
          bg: 'black',
          color: 'white',
          _hover: {
            bg: 'gray.800',
            transform: 'translateY(-2px)',
            boxShadow: 'lg',
          },
          _active: {
            bg: 'gray.700',
          },
        },
        outline: {
          borderColor: 'black',
          color: 'black',
          _hover: {
            bg: 'gray.50',
            transform: 'translateY(-2px)',
            boxShadow: 'md',
          },
        },
        secondary: {
          bg: 'accent.500',
          color: 'white',
          _hover: {
            bg: 'accent.600',
            transform: 'translateY(-2px)',
            boxShadow: 'lg',
          },
          _active: {
            bg: 'accent.700',
          },
        },
      },
    },
    Heading: {
      baseStyle: {
        fontFamily: 'Poppins',
        fontWeight: '700',
      },
      sizes: {
        xl: { 
          fontSize: ['3xl', '4xl'],
          letterSpacing: '-0.02em',
        },
        lg: { 
          fontSize: ['2xl', '3xl'],
          letterSpacing: '-0.02em',
        },
        md: { 
          fontSize: ['xl', '2xl'],
          letterSpacing: '-0.01em',
        },
        sm: { 
          fontSize: ['lg', 'xl'],
        },
      },
    },
    Text: {
      variants: {
        subtitle: {
          fontFamily: 'Poppins',
          fontWeight: '500',
          fontSize: 'lg',
          color: 'gray.600',
        },
        body: {
          fontFamily: 'Poppins',
          fontWeight: '400',
          fontSize: 'md',
        },
        caption: {
          fontFamily: 'Poppins',
          fontWeight: '400',
          fontSize: 'sm',
          color: 'gray.500',
        },
      },
    },
    Link: {
      baseStyle: {
        fontFamily: 'Poppins',
        fontWeight: '500',
      },
    },
    Badge: {
      baseStyle: {
        borderRadius: 'full',
        px: 2,
        py: 1,
        fontWeight: '500',
        textTransform: 'none',
      },
      variants: {
        subtle: {
          bg: 'gray.100',
          color: 'gray.800',
        },
      },
    },
  },
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <ChakraProvider theme={theme}>
    <App />
    </ChakraProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
