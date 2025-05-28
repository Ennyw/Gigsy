// WASM Debugger utility to help identify conflicts
export const debugWasmState = () => {
  if (typeof window === 'undefined') {
    console.log("Not in browser environment");
    return;
  }

  console.log("🔍 WASM State Debug Report:");
  console.log("========================");

  // Check for known WASM globals
  const wasmGlobals = [
    'CardanoWasm',
    '__wasm',
    '__wbindgen_add_to_stack_pointer',
    '__wbindgen_malloc',
    '__wbindgen_free',
    '__wbindgen_realloc',
    '__wbindgen_export_0',
    '__wbindgen_export_1',
    '__wbindgen_export_2',
    '__wbindgen_export_3',
    '__wbindgen_start',
    '__wbindgen_describe',
    '__wbindgen_describe_closure',
    '__wbindgen_cb_drop',
    '__wbindgen_cb_forget',
    '__wbindgen_closure_wrapper',
    'wasm_bindgen'
  ];

  const foundGlobals: string[] = [];
  wasmGlobals.forEach(global => {
    if ((window as any)[global] !== undefined) {
      foundGlobals.push(global);
      console.log(`✅ Found: ${global} =`, typeof (window as any)[global]);
    }
  });

  if (foundGlobals.length === 0) {
    console.log("✅ No WASM globals found - clean state");
  } else {
    console.log(`⚠️  Found ${foundGlobals.length} WASM globals:`, foundGlobals);
  }

  // Check WebAssembly support
  if ((window as any).WebAssembly) {
    console.log("✅ WebAssembly supported");
    
    // Check for instantiated modules
    if ((window as any).WebAssembly.Module) {
      console.log("✅ WebAssembly.Module available");
    }
    
    if ((window as any).WebAssembly.Instance) {
      console.log("✅ WebAssembly.Instance available");
    }
  } else {
    console.log("❌ WebAssembly not supported");
  }

  // Check for Cardano-specific objects
  const cardanoObjects = ['cardano', 'CardanoWasm'];
  cardanoObjects.forEach(obj => {
    if ((window as any)[obj]) {
      console.log(`🔗 Found Cardano object: ${obj}`);
      if (obj === 'cardano') {
        const wallets = Object.keys((window as any)[obj] || {});
        console.log(`   Available wallets:`, wallets);
      }
    }
  });

  console.log("========================");
};

// Function to monitor WASM state changes
export const monitorWasmChanges = (intervalMs: number = 5000) => {
  console.log(`🔍 Starting WASM state monitoring (every ${intervalMs}ms)`);
  
  let previousState: string[] = [];
  
  const checkState = () => {
    const wasmGlobals = [
      'CardanoWasm',
      '__wasm',
      '__wbindgen_add_to_stack_pointer',
      '__wbindgen_malloc',
      '__wbindgen_free',
      '__wbindgen_realloc'
    ];

    const currentState = wasmGlobals.filter(global => 
      (window as any)[global] !== undefined
    );

    // Check for changes
    const added = currentState.filter(g => !previousState.includes(g));
    const removed = previousState.filter(g => !currentState.includes(g));

    if (added.length > 0) {
      console.log("🆕 WASM globals added:", added);
    }
    
    if (removed.length > 0) {
      console.log("🗑️ WASM globals removed:", removed);
    }

    previousState = [...currentState];
  };

  // Initial check
  checkState();
  
  // Set up monitoring
  const interval = setInterval(checkState, intervalMs);
  
  // Return cleanup function
  return () => {
    clearInterval(interval);
    console.log("🛑 WASM monitoring stopped");
  };
}; 