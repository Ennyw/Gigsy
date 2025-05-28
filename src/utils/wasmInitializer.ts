// Comprehensive WASM initialization for Lucid Evolution
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

let wasmModule: any = null;
let isInitializing = false;
let initializationPromise: Promise<any> | null = null;

// Check if WASM module is properly loaded
const isWasmReady = (): boolean => {
  try {
    // Check for the specific function that's failing
    const wasm = (window as any).__wasm;
    if (!wasm || typeof wasm.__wbindgen_add_to_stack_pointer !== 'function') {
      return false;
    }
    
    // Check for CardanoWasm global
    const CardanoWasm = (window as any).CardanoWasm;
    if (!CardanoWasm || !CardanoWasm.CostModels) {
      return false;
    }
    
    // Try to create a CostModels instance to verify it works
    try {
      // This is what fails in Lucid, so let's test it
      const testCostModels = CardanoWasm.CostModels.new();
      return true;
    } catch (e) {
      console.warn("CostModels test failed:", e);
      return false;
    }
  } catch (error) {
    return false;
  }
};

// Initialize WASM module
export const initializeWasm = async (): Promise<any> => {
  // Return existing promise if already initializing
  if (isInitializing && initializationPromise) {
    console.log("⏳ WASM initialization already in progress...");
    return initializationPromise;
  }
  
  // Return module if already initialized
  if (wasmModule && isWasmReady()) {
    console.log("✅ WASM already initialized and ready");
    return wasmModule;
  }
  
  isInitializing = true;
  
  initializationPromise = (async () => {
    try {
      console.log("🔧 Starting comprehensive WASM initialization...");
      
      // Clear any existing WASM state
      delete (window as any).__wasm;
      delete (window as any).CardanoWasm;
      
      // Import the WASM module
      const CardanoWasm = await import('@anastasia-labs/cardano-multiplatform-lib-browser');
      
      // The module is already initialized when imported
      console.log("📦 WASM module imported");
      
      // Store globally
      (window as any).CardanoWasm = CardanoWasm;
      wasmModule = CardanoWasm;
      
      // Wait for WASM to be fully ready
      let attempts = 0;
      while (!isWasmReady() && attempts < 20) {
        console.log(`⏳ Waiting for WASM to be ready (attempt ${attempts + 1}/20)...`);
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }
      
      if (!isWasmReady()) {
        throw new Error("WASM failed to initialize properly after 20 attempts");
      }
      
      console.log("✅ WASM fully initialized and verified!");
      return wasmModule;
    } catch (error) {
      console.error("❌ WASM initialization failed:", error);
      isInitializing = false;
      initializationPromise = null;
      throw error;
    }
  })();
  
  try {
    const result = await initializationPromise;
    isInitializing = false;
    return result;
  } catch (error) {
    isInitializing = false;
    initializationPromise = null;
    throw error;
  }
};

// Create Lucid instance with proper WASM initialization
export const createLucidInstance = async (
  network: "Mainnet" | "Preprod" | "Preview" = "Mainnet",
  blockfrostKey?: string
): Promise<any> => {
  console.log("🚀 Creating Lucid instance with WASM verification...");
  
  // Ensure WASM is initialized first
  await initializeWasm();
  
  // Double-check WASM is ready
  if (!isWasmReady()) {
    throw new Error("WASM is not ready after initialization");
  }
  
  // Create Blockfrost provider
  const apiKey = blockfrostKey || "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";
  const provider = new Blockfrost(
    `https://cardano-${network.toLowerCase()}.blockfrost.io/api/v0/`,
    apiKey
  );
  
  console.log("📡 Provider created, initializing Lucid...");
  
  try {
    // Create Lucid instance
    const lucid = await Lucid(provider, network);
    console.log("✅ Lucid instance created successfully!");
    return lucid;
  } catch (error) {
    console.error("❌ Failed to create Lucid instance:", error);
    
    // If it's the WASM error, provide more context
    if (error instanceof Error && error.message.includes('__wbindgen_add_to_stack_pointer')) {
      console.error("This is a WASM binding error. The module may not be properly initialized.");
      console.error("Current WASM state:", {
        hasWasm: !!(window as any).__wasm,
        hasCardanoWasm: !!(window as any).CardanoWasm,
        wasmFunctions: Object.keys((window as any).__wasm || {}).slice(0, 10)
      });
    }
    
    throw error;
  }
};

// Connect wallet with WASM verification
export const connectWalletWithWasm = async (walletName: string) => {
  console.log(`🔗 Connecting to ${walletName} with WASM verification...`);
  
  try {
    // Check wallet availability
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Enable wallet
    const walletApi = await window.cardano[walletName].enable();
    console.log("✅ Wallet API enabled");
    
    // Create Lucid instance with WASM verification
    const lucid = await createLucidInstance();
    
    // Select wallet
    await lucid.selectWallet.fromAPI(walletApi);
    console.log("✅ Wallet selected in Lucid");
    
    // Get address
    const address = await lucid.wallet().address();
    console.log("📍 Wallet address:", address);
    
    return {
      lucid,
      walletApi,
      address
    };
  } catch (error) {
    console.error("❌ Wallet connection failed:", error);
    throw error;
  }
};

// Test function
export const testWasmInitialization = async () => {
  console.log("🧪 Testing WASM initialization...");
  
  try {
    // Initialize WASM
    await initializeWasm();
    
    // Create Lucid instance
    const lucid = await createLucidInstance();
    
    // Test provider
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters retrieved:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ WASM test failed:", error);
    return false;
  }
}; 