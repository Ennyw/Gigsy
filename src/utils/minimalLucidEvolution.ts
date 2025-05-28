// Minimal Lucid Evolution setup with aggressive WASM cleanup
import { Lucid, Blockfrost, generatePrivateKey } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Comprehensive WASM cleanup function
const cleanupAllWasm = () => {
  if (typeof window !== 'undefined') {
    console.log("🧹 Performing comprehensive WASM cleanup...");
    
    // Remove all known WASM-related globals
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
    
    wasmGlobals.forEach(global => {
      try {
        delete (window as any)[global];
      } catch (e) {
        // Ignore errors when deleting globals
      }
    });
    
    // Clear any cached modules
    if ((window as any).WebAssembly && (window as any).WebAssembly.Module) {
      try {
        // Force garbage collection of WASM modules if possible
        if ((window as any).gc) {
          (window as any).gc();
        }
      } catch (e) {
        // Ignore if gc is not available
      }
    }
    
    console.log("✅ WASM cleanup completed");
  }
};

// Simple Lucid initialization with WASM isolation
export const initMinimalLucid = async (): Promise<any> => {
  console.log("🚀 Initializing minimal Lucid Evolution with WASM isolation...");
  
  try {
    // Clean up any existing WASM state first
    cleanupAllWasm();
    
    // Wait a bit for cleanup to complete
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const lucid = await Lucid(
      new Blockfrost(
        `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
        BLOCKFROST_API_KEY
      ),
      NETWORK
    );
    
    console.log("✅ Minimal Lucid Evolution initialized successfully");
    return lucid;
  } catch (error) {
    console.error("❌ Error initializing minimal Lucid Evolution:", error);
    
    // If we get a WASM error, try one more time with more aggressive cleanup
    if (error instanceof Error && error.message.includes('wasm')) {
      console.log("🔄 WASM error detected, attempting recovery...");
      
      // More aggressive cleanup
      cleanupAllWasm();
      
      // Wait longer for cleanup
      await new Promise(resolve => setTimeout(resolve, 500));
      
      try {
        const lucid = await Lucid(
          new Blockfrost(
            `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
            BLOCKFROST_API_KEY
          ),
          NETWORK
        );
        
        console.log("✅ Lucid Evolution initialized successfully after recovery");
        return lucid;
      } catch (retryError) {
        console.error("❌ Recovery attempt failed:", retryError);
        throw retryError;
      }
    }
    
    throw error;
  }
};

// Simple wallet connection with WASM isolation
export const connectWalletMinimal = async (walletName: string) => {
  console.log(`🔗 Connecting to ${walletName} wallet (minimal with WASM isolation)...`);
  
  try {
    // Clean WASM state before wallet connection
    cleanupAllWasm();
    
    // Check if wallet is available
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Connect to wallet
    const walletApi = await window.cardano[walletName].enable();
    console.log(`✅ ${walletName} wallet connected successfully`);
    
    // Initialize Lucid with WASM isolation
    const lucid = await initMinimalLucid();
    
    // Select wallet
    await lucid.selectWallet.fromAPI(walletApi);
    
    // Get address
    const address = await lucid.wallet().address();
    console.log("📍 Wallet address:", address);
    
    return {
      lucid,
      walletApi,
      address
    };
  } catch (error) {
    console.error("❌ Error in minimal wallet connection:", error);
    throw error;
  }
};

// Test function with WASM isolation
export const testMinimalLucid = async () => {
  console.log("🧪 Testing minimal Lucid Evolution setup with WASM isolation...");
  
  try {
    // Clean WASM state before testing
    cleanupAllWasm();
    
    const lucid = await initMinimalLucid();
    
    // Test basic functionality
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters fetched successfully");
    
    // Test private key generation
    const privateKey = generatePrivateKey();
    console.log("✅ Private key generated:", privateKey.slice(0, 20) + "...");
    
    return true;
  } catch (error) {
    console.error("❌ Minimal Lucid test failed:", error);
    return false;
  }
};

// Export cleanup function for manual use
export const forceWasmCleanup = () => {
  cleanupAllWasm();
}; 