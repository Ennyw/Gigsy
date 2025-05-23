import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Global flag to track if WASM is loaded
let wasmLoaded = false;

/**
 * Preloads the WASM modules for Lucid Evolution.
 * This function should be called early in your application startup,
 * preferably in the root component's useEffect or during app initialization.
 */
export const preloadLucidWasm = async (): Promise<void> => {
  if (wasmLoaded) {
    console.log("WASM modules already loaded, skipping preload");
    return;
  }

  try {
    console.log("Preloading Lucid Evolution WASM modules...");

    // Make sure we're in a browser environment
    if (typeof window === 'undefined') {
      console.warn("Not in browser environment, skipping WASM preload");
      return;
    }

    // Initialize global polyfills first
    initBufferGlobal();

    // Try to explicitly load WASM using dynamic import
    try {
      const wasmModule = await import("@lucid-evolution/lucid");
      if (wasmModule && typeof wasmModule.Lucid === 'function') {
        console.log("Successfully imported Lucid WASM module");
      }
    } catch (importError) {
      console.warn("Dynamic import of WASM module failed:", importError);
      // Continue anyway as the next steps might still work
    }

    // Try to initialize Lucid with minimal settings to force WASM loading
    await Lucid(
      undefined, // No provider needed for WASM initialization
      "Preprod" // Using Preprod to avoid actual network calls
    );
    
    console.log("Lucid Evolution WASM modules preloaded successfully");
    wasmLoaded = true;
    
    // Display API key setup information
    console.info(`
    -----------------------------------------------------------------
    SETUP INFORMATION:
    
    To connect to the Cardano blockchain, you need a Blockfrost API key.
    
    1. Create a free account at https://blockfrost.io
    2. Generate an API key for the Cardano network you want to use
    3. Create a .env.local file in your project root with:
       REACT_APP_BLOCKFROST_API_KEY=your_api_key_here
       REACT_APP_CARDANO_NETWORK=Mainnet (or Preprod/Preview)
    4. Restart your development server
    
    Without a valid API key, blockchain operations will not work.
    -----------------------------------------------------------------
    `);
  } catch (error) {
    console.warn("Failed to preload Lucid Evolution WASM modules:", error);
    console.error("WASM initialization error details:", error);
  }
};

/**
 * Initializes the Buffer global object, which is required by some Cardano libraries.
 * This should be called once at application startup.
 */
export const initBufferGlobal = (): void => {
  try {
    // Make Buffer available globally
    window.Buffer = window.Buffer || require('buffer').Buffer;
    
    // Ensure process is available globally
    if (typeof window.process === 'undefined') {
      window.process = require('process');
    }

    // Add other required globals
    if (typeof window.global === 'undefined') {
      window.global = window;
    }
  } catch (error) {
    console.warn("Failed to initialize global polyfills:", error);
  }
}; 