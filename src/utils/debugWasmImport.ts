// Debug script to inspect WASM module exports
export const debugWasmImport = async () => {
  console.log("🔍 Debugging WASM module import...");
  
  try {
    // Import the module
    const CardanoWasm = await import('@anastasia-labs/cardano-multiplatform-lib-browser');
    
    console.log("📦 Module imported. Type:", typeof CardanoWasm);
    console.log("📦 Module keys:", Object.keys(CardanoWasm).slice(0, 20));
    
    // Check for common exports
    console.log("Has default?", 'default' in CardanoWasm);
    console.log("Has __wasm?", '__wasm' in CardanoWasm);
    console.log("Has CostModels?", 'CostModels' in CardanoWasm);
    
    // Check window state
    console.log("Window.__wasm exists?", !!(window as any).__wasm);
    console.log("Window.CardanoWasm exists?", !!(window as any).CardanoWasm);
    
    // If __wasm exists in the module, check it
    if ('__wasm' in CardanoWasm) {
      console.log("__wasm type:", typeof (CardanoWasm as any).__wasm);
      console.log("__wasm keys:", Object.keys((CardanoWasm as any).__wasm || {}).slice(0, 10));
    }
    
    // Try to access the wasm bindings directly
    if ((CardanoWasm as any).__wbg_set_wasm) {
      console.log("Found __wbg_set_wasm function");
      
      // Check if wasm is already set
      if ((CardanoWasm as any).__wasm) {
        console.log("WASM already set in module");
      }
    }
    
    // Look for init functions
    const initFunctions = Object.keys(CardanoWasm).filter(key => 
      key.toLowerCase().includes('init') || 
      key.toLowerCase().includes('wasm')
    );
    console.log("Init-related functions:", initFunctions);
    
    return CardanoWasm;
  } catch (error) {
    console.error("❌ Failed to debug WASM import:", error);
    throw error;
  }
}; 