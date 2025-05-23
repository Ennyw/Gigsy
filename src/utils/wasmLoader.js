/**
 * This file handles loading and initializing WASM modules for Lucid libraries.
 * It should be imported early in your application startup.
 */

// Make sure we're in a browser environment
if (typeof window !== 'undefined') {
  // Initialize Buffer for WASM
  window.Buffer = window.Buffer || require('buffer').Buffer;
  
  // Initialize process for WASM
  if (typeof window.process === 'undefined') {
    window.process = require('process');
  }
  
  // Add global for WASM
  if (typeof window.global === 'undefined') {
    window.global = window;
  }
  
  // Tell original Lucid that WebAssembly is available
  window.CardanoWasm = window.CardanoWasm || {
    isReady: true
  };
  
  console.log("WASM environment setup for legacy Lucid complete");
}

export default {
  isReady: true
}; 