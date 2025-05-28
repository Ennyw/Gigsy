// Clean Lucid Evolution implementation without any legacy dependencies
import { Lucid, Blockfrost, Data, Constr } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Comprehensive WASM cleanup function
const cleanupWasmState = () => {
  if (typeof window !== 'undefined') {
    console.log("Cleaning up WASM state...");
    
    // Remove any existing Cardano WASM references
    delete (window as any).CardanoWasm;
    delete (window as any).__wasm;
    delete (window as any).__wbindgen_add_to_stack_pointer;
    delete (window as any).__wbindgen_malloc;
    delete (window as any).__wbindgen_free;
    delete (window as any).__wbindgen_realloc;
    
    // Clear any cached WASM modules
    if ((window as any).WebAssembly && (window as any).WebAssembly.Module) {
      // Clear module cache if it exists
      try {
        delete (window as any).WebAssembly._moduleCache;
      } catch (e) {
        // Ignore errors
      }
    }
    
    // Force garbage collection if available
    if ((window as any).gc) {
      (window as any).gc();
    }
    
    console.log("WASM state cleanup complete");
  }
};

// Clean initialization function with retry logic
export const initCleanLucid = async (retryCount = 0): Promise<any> => {
  const maxRetries = 3;
  
  try {
    console.log(`Initializing clean Lucid Evolution (attempt ${retryCount + 1})...`);
    
    // Clean up any existing WASM state
    cleanupWasmState();
    
    // Wait a bit for cleanup to complete
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Initialize Lucid Evolution with fresh state
    const lucid = await Lucid(
      new Blockfrost(
        `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
        BLOCKFROST_API_KEY
      ),
      NETWORK
    );
    
    console.log("Clean Lucid Evolution initialized successfully");
    return lucid;
  } catch (error) {
    console.error(`Error initializing clean Lucid Evolution (attempt ${retryCount + 1}):`, error);
    
    if (retryCount < maxRetries) {
      console.log(`Retrying initialization in 1 second...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return initCleanLucid(retryCount + 1);
    }
    
    throw error;
  }
};

// Clean wallet connection function
export const connectWalletClean = async (walletName: string) => {
  try {
    console.log(`Connecting to ${walletName} wallet (clean)...`);
    
    // Check if wallet is available
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Connect to wallet
    const walletApi = await window.cardano[walletName].enable();
    console.log(`${walletName} wallet connected successfully`);
    
    // Initialize clean Lucid
    const lucid = await initCleanLucid();
    
    // Connect Lucid to wallet
    console.log("Connecting clean Lucid to wallet...");
    await lucid.selectWallet.fromAPI(walletApi);
    
    // Get wallet address
    const address = await lucid.wallet().address();
    console.log("Wallet address:", address);
    
    return {
      lucid,
      walletApi,
      address
    };
  } catch (error) {
    console.error("Error in clean wallet connection:", error);
    throw error;
  }
};

// Test function to verify clean setup
export const testCleanLucid = async () => {
  try {
    console.log("Testing clean Lucid Evolution setup...");
    
    const lucid = await initCleanLucid();
    
    // Test script address generation
    const script = {
      type: "PlutusV3" as const,
      script: "59013101010029800aba2aba1aab9faab9eaab9dab9a48888896600264653001300700198039804000cc01c0092225980099b8748008c01cdd500144c8cc8a60022b30013001300a375400519800980698059baa002980698059baa0049180718079807980798079807980798079807800c88c8cc00400400c896600200314a115980099b8f375c602200200714a3133002002301200140348081222259800980298071baa00a8998009bac3002300f37540066eb8c044c03cdd500244cc004dd6180118079baa003375c6022601e6ea801100d22c804a60146ea801a601a0069112cc004c01000a2b3001300e37540130038b201e8acc004cdc3a400400515980098071baa009801c5900f45900c2018180598060009b8748000c020dd50014528200c180380098019baa0078a4d13656400401"
    };
    
    const address = lucid.utils.validatorToAddress(script);
    console.log("✅ Clean script address generated:", address);
    
    // Test datum creation
    const datum = Data.to(new Constr(0, ["test", new Constr(1, [])]));
    console.log("✅ Clean datum created:", datum);
    
    // Test basic Lucid functions
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters fetched:", !!protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Clean Lucid test failed:", error);
    return false;
  }
};

// Force cleanup function for manual use
export const forceCleanupWasm = () => {
  cleanupWasmState();
  console.log("Manual WASM cleanup completed");
};

export { Data, Constr }; 